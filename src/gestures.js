(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  var WORDS = _.table({
    fr: { undo: "Annuler", redo: "Rétablir", noUndo: "Rien à annuler", noRedo: "Rien à rétablir", undoing: "Annulation…",
      redoing: "Rétablissement…", undone: "annulé", redone: "rétabli", undoFailed: "Annulation impossible : réessaie",
      redoFailed: "Rétablissement impossible : réessaie", notSaved: "Pas enregistré : réessaie.", copied: "Copié",
      notCopied: "Copie impossible : sélectionne le texte et copie-le toi-même.",
      tabs: function (n) { return "Ouvrir " + ds.count(n, "onglet") + " ?"; }, openThem: function (n) { return ds.plural(n, "Ouvrir", "Ouvrir les " + n); },
      blocked: function (n) { return "Le navigateur a bloqué " + (n > 1 ? n + " onglets" : "un onglet") +
        " : autorise les fenêtres pop-up pour ce site (l’icône au bout de la barre d’adresse), puis clique encore."; } },
    en: { undo: "Undo", redo: "Redo", noUndo: "Nothing to undo", noRedo: "Nothing to redo", undoing: "Undoing…",
      redoing: "Redoing…", undone: "undone", redone: "redone", undoFailed: "Could not undo: try again",
      redoFailed: "Could not redo: try again", notSaved: "Not saved: try again.", copied: "Copied",
      notCopied: "Could not copy: select the text and copy it yourself.",
      tabs: function (n) { return "Open " + ds.count(n, "tab") + "?"; }, openThem: function (n) { return ds.plural(n, "Open", "Open all " + n); },
      blocked: function (n) { return "The browser blocked " + (n > 1 ? n + " tabs" : "a tab") +
        ": allow pop-up windows for this site (the icon at the end of the address bar), then click again."; } }
  });
  function list(x) {
    if (x == null) return [];
    if (typeof x === "string") return [].slice.call(document.querySelectorAll(x));
    return x.nodeType ? [x] : [].slice.call(x);
  }

  function undo(o) {
    o = o || {};
    var back = [], again = [], busy = false, key = o.key || "ds-undo";
    var bUndo = _.find(o.undo), bRedo = _.find(o.redo);
    function name(step) { return step.label || step.what || ""; }
    function say(x) { return ds.toast(Object.assign({ key: key }, x)); }
    function buttons() {
      var w = _.words(WORDS);
      [[bUndo, back, w.undo, w.noUndo, "Ctrl+Z"], [bRedo, again, w.redo, w.noRedo, "Ctrl+Y"]].forEach(function (x) {
        var b = x[0], step = x[1][x[1].length - 1];
        if (!b) return;
        b.disabled = !step;
        var t = step ? x[2] + " : " + name(step) + " (" + x[4] + ")" : x[3];
        b.setAttribute("aria-label", t);
        b.title = t;
      });
    }
    function go(redo) {
      var w = _.words(WORDS);
      if (busy) return Promise.resolve(false);
      var from = redo ? again : back, to = redo ? back : again, step = from.pop();
      if (!step) { say({ type: "info", text: redo ? w.noRedo : w.noUndo }); return Promise.resolve(false); }
      busy = true;
      buttons();
      say({ type: "busy", text: redo ? w.redoing : w.undoing });
      return Promise.resolve().then(function () { return o.run(step, !!redo); }).then(function (text) {
        busy = false;
        to.push(step);
        buttons();
        say({ type: "good", text: text || name(step) + " · " + (redo ? w.redone : w.undone),
          action: { label: redo ? w.undo : w.redo, run: function () { go(!redo); } } });
        return true;
      }, function () {
        busy = false;
        from.push(step);
        buttons();
        say({ type: "bad", text: redo ? w.redoFailed : w.undoFailed });
        return false;
      });
    }
    if (bUndo) bUndo.addEventListener("click", function () { go(false); });
    if (bRedo) bRedo.addEventListener("click", function () { go(true); });
    if (o.keys !== false) document.addEventListener("keydown", function (e) {
      var k = (e.key || "").toLowerCase();
      if (!(e.ctrlKey || e.metaKey) || e.altKey || (k !== "z" && k !== "y")) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      go(k === "y" || e.shiftKey);
    });
    buttons();
    return {
      remember: function (step) {
        if (!step) return null;
        back.push(step);
        again.length = 0;
        buttons();
        return { label: _.words(WORDS).undo, run: function () { go(false); } };
      },
      undo: function () { return go(false); },
      redo: function () { return go(true); },
      clear: function () { back.length = 0; again.length = 0; buttons(); }
    };
  }

  var pending = {};
  function optimistic(id, o) {
    o = o || {};
    if (id != null && pending[id]) return null;
    if (id != null) pending[id] = true;
    if (o.change) o.change();
    if (o.after) o.after();
    return Promise.resolve().then(o.save).then(function (v) {
      if (id != null) delete pending[id];
      if (o.done) o.done(v);
      if (o.after) o.after();
      return true;
    }, function (e) {
      if (id != null) delete pending[id];
      if (o.revert) o.revert(e);
      if (o.fail) o.fail(e);
      else ds.toast({ type: "bad", text: (e && e.message) || _.words(WORDS).notSaved });
      if (o.after) o.after();
      return false;
    });
  }
  optimistic.busy = function (id) { return !!pending[id]; };

  function copy(text, o) {
    o = o || {};
    var w = _.words(WORDS);
    text = String(text == null ? "" : text);
    if (!text.trim()) return Promise.resolve(false);
    function old() {
      // without the clipboard's API (or https), a hidden field selected and copied
      var f = _.el("textarea");
      f.value = text;
      f.setAttribute("readonly", "");
      f.style.position = "fixed";
      f.style.opacity = "0";
      document.body.appendChild(f);
      f.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      f.remove();
      if (!ok) throw new Error("copy");
    }
    var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).catch(old) : Promise.resolve().then(old);
    return p.then(function () {
      ds.toast({ type: "good", text: o.said || w.copied });
      return true;
    }, function () {
      ds.toast({ type: "bad", text: w.notCopied });
      return false;
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (!b) return;
    var v = b.getAttribute("data-copy"), src = /^#/.test(v) ? document.querySelector(v) : null;
    copy(src ? ("value" in src ? src.value : src.textContent) : v, { said: b.getAttribute("data-copy-said") || null });
  });

  function openAll(urls, o) {
    o = o || {};
    urls = (urls || []).filter(Boolean);
    var w = _.words(WORDS), ask = o.ask == null ? 10 : o.ask;
    if (!urls.length) return Promise.resolve({ opened: 0, blocked: 0 });
    var asked = urls.length > ask ? ds.confirm({ title: o.title || w.tabs(urls.length), text: o.text || "", ok: o.ok || w.openThem(urls.length) }) : Promise.resolve(true);
    return Promise.resolve(asked).then(function (yes) {
      if (!yes) return { opened: 0, blocked: 0 };
      var tabs = urls.map(function (u) {
        var t = window.open(u, "_blank");
        // the page opened gets no hold on this one
        if (t) { try { t.opener = null; } catch (e) {  } }
        return t;
      });
      var shut = tabs.filter(function (t) { return !t; }).length;
      // back on the first tab, where the browser lets a page choose
      if (tabs[0] && tabs.length > 1) { try { tabs[0].focus(); } catch (e) { /* the browser keeps the last one */ } }
      if (shut) ds.toast({ type: "bad", text: w.blocked(shut) });
      return { opened: tabs.length - shut, blocked: shut };
    });
  }

  function pop(button, panel, o) {
    button = _.find(button);
    panel = _.find(panel);
    if (!button || !panel) return null;
    if (panel._dsPop) return panel._dsPop;
    o = o || {};
    var layer = null;
    function isOpen() { return !panel.hidden; }
    // never ends flush between two lines, which reads as the end of the list: it stops halfway through the last line, a
    // fade saying there is more
    function lists() { return [].filter.call(panel.children, function (box) { return !box.matches(".pop-head, .pop-foot"); }); }
    function ends() {
      if (!isOpen()) return;
      lists().forEach(function (box) {
        var more = box.scrollHeight - box.clientHeight;
        box.classList.toggle("has-more-above", more > 1 && box.scrollTop > 1);
        box.classList.toggle("has-more-below", more > 1 && box.scrollTop < more - 1);
      });
    }
    function fit() {
      if (!isOpen()) return;
      lists().forEach(function (box) {
        var was = box.scrollTop, cut = 0;
        box.style.maxHeight = "";
        var room = box.clientHeight;
        if (box.scrollHeight - room > 1) {
          var top = box.getBoundingClientRect().top + box.clientTop - box.scrollTop;
          [].forEach.call(box.children, function (row) {
            var r = row.getBoundingClientRect(), middle = r.top - top + r.height / 2;
            if (r.height && middle <= room) cut = Math.max(cut, middle);
          });
        }
        if (cut) {
          var cs = getComputedStyle(box), num = parseFloat;
          box.style.maxHeight = Math.floor(cs.boxSizing === "border-box" ? cut + num(cs.borderTopWidth) + num(cs.borderBottomWidth)
            : cut - num(cs.paddingTop) - num(cs.paddingBottom)) + "px";
        }
        box.scrollTop = was;
      });
      ends();
    }
    function place() {
      if (!isOpen()) return;
      panel.style.setProperty("--pop-top", Math.max(0, Math.round(panel.getBoundingClientRect().top)) + "px");
      fit();
    }
    function close(back) {
      if (!isOpen()) return;
      panel.hidden = true;
      button.setAttribute("aria-expanded", "false");
      if (layer) { _.unlayer(layer); layer = null; }
      if (back) button.focus();
      if (o.onClose) o.onClose();
    }
    function open() {
      if (isOpen()) return;
      panel.hidden = false;
      button.setAttribute("aria-expanded", "true");
      place();
      layer = _.layer({ el: panel, close: function () { close(true); }, trap: false });
      if (o.onOpen) o.onOpen();
    }
    button.setAttribute("aria-expanded", isOpen() ? "true" : "false");
    // a scroll does not bubble: caught on its way down
    panel.addEventListener("scroll", ends, true);
    window.addEventListener("resize", place);
    if (window.MutationObserver) new MutationObserver(fit).observe(panel, { childList: true, subtree: true, characterData: true });
    if (window.ResizeObserver) new ResizeObserver(fit).observe(panel);
    place();
    button.addEventListener("click", function () { if (isOpen()) close(); else open(); });
    _.aroundClick(document, function (t) { return !panel.contains(t) && !button.contains(t); }, function () { close(); });
    return (panel._dsPop = { open: open, close: close, toggle: function () { if (isOpen()) close(); else open(); }, isOpen: isOpen });
  }
  pop.count = function (el, n) {
    el = _.find(el);
    if (!el) return;
    n = Math.max(0, n | 0);
    el.textContent = n > 99 ? "99+" : String(n);
    el.hidden = n === 0;
  };

  function frames(kind, root) {
    if (kind === "fade") return [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }];
    var d = root.getPropertyValue("--s-8").trim() || "8px";
    return [{ opacity: 0, transform: "translateY(-" + d + ")" }, { opacity: 1, transform: "none" }];
  }
  function move(els, kind, out) {
    var root = getComputedStyle(document.documentElement);
    var ms = _.ms(root.getPropertyValue(kind === "fade" ? "--t-mid" : "--t-fast").trim() || "0s");
    return Promise.all(els.map(function (el) {
      if (!ms || _.reduced() || !el.animate) return null;
      var f = frames(kind, root);
      if (out) f = f.slice().reverse();
      var a = el.animate(f, { duration: ms, easing: out ? "ease-in" : "cubic-bezier(0.22, 1, 0.36, 1)", fill: out ? "forwards" : "none" });
      return new Promise(function (ok) { a.onfinish = ok; a.oncancel = ok; });
    }));
  }
  function enter(el, o) { o = o || {}; return move(list(el), o.kind || "slide", false); }
  function leave(el, o) {
    o = o || {};
    var els = list(el);
    return move(els, o.kind || "slide", true).then(function () {
      if (o.remove !== false) els.forEach(function (x) { x.remove(); });
    });
  }

  function redraw(holder, sig, build, o) {
    holder = _.find(holder);
    o = o || {};
    if (!holder) return false;
    var key = o.key == null ? "" : String(o.key), drawn = key + "\u0000" + sig;
    if (holder._dsDrawn === drawn) return false;
    var scroller = _.find(o.scroll) || holder, top = holder._dsKey === key ? scroller.scrollTop : 0;
    var was = document.activeElement, inside = !!was && was !== document.body && holder.contains(was);
    build(holder);
    holder._dsDrawn = drawn;
    holder._dsKey = key;
    scroller.scrollTop = top;
    if (inside && !holder.contains(was)) {
      var f = o.focus ? o.focus(holder, was) : was.id ? document.getElementById(was.id) : null;
      if (f && f.focus) f.focus({ preventScroll: true });
    }
    return true;
  }
  redraw.reset = function (holder) { holder = _.find(holder); if (holder) { holder._dsDrawn = null; holder._dsKey = null; } };

  var KEEP_ROWS = "li, tr, h2, h3, h4, p, [data-day], [data-key]";
  function holderOf(el) { return el.closest("[data-key], [data-day]"); }
  function holderSel(k) { return k.hasAttribute("data-key") ? '[data-key="' + CSS.escape(k.getAttribute("data-key")) + '"]' : '[data-day="' + CSS.escape(k.getAttribute("data-day")) + '"]'; }
  function wordsOf(el) { return (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120); }
  function keepPlace(fn, o) {
    o = o || {};
    var root = _.find(o.root) || document.body, y = Math.round(window.innerHeight * (o.line == null ? 0.33 : o.line));
    var hit = window.scrollY > 0 ? document.elementFromPoint(window.innerWidth / 2, y) : null;
    var row = hit && root.contains(hit) ? hit.closest(KEEP_ROWS) : null;
    if (!row || !root.contains(row)) return fn();
    var hold = holderOf(row), sel = hold && root.contains(hold) ? holderSel(hold) : null, tag = row.tagName, words = wordsOf(row);
    // a day may hold several places (its square in a month and its panel under it): the one of the same rank
    var nth = sel ? [].indexOf.call(root.querySelectorAll(sel), hold) : -1;
    var rowTop = row.getBoundingClientRect().top, holdTop = sel ? hold.getBoundingClientRect().top : null;
    var out = fn();
    var scope = sel ? root.querySelectorAll(sel)[nth] : root, again = null, was = rowTop;
    if (!scope) return out;
    if (scope.tagName === tag && wordsOf(scope) === words) again = scope;
    else again = [].find.call(scope.getElementsByTagName(tag), function (e) { return wordsOf(e) === words; }) || null;
    if (!again && sel) { again = scope; was = holdTop; }
    if (!again) return out;
    var moved = Math.round(again.getBoundingClientRect().top - was);
    if (moved) window.scrollBy(0, moved);
    return out;
  }

  var escape = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  function exact(phrase) {
    var words = String(phrase || "").split(/\s+/).filter(Boolean);
    return words.length ? new RegExp("(?<![\\p{L}\\p{N}_])" + words.map(escape).join("\\s+") + "(?![\\p{L}\\p{N}_])", "iu") : null;
  }
  function highlight(root, selector, terms) {
    root = _.find(root);
    var fold = ds.text.fold;
    terms = (terms || []).map(function (t) { return typeof t === "string" ? { t: "word", v: t } : t; }).filter(function (t) { return t && String(t.v || "").trim(); });
    if (!root || !terms.length) return;
    [].forEach.call(root.querySelectorAll(selector), function (el) {
      var text = el.textContent, spans = [], at = [], folded = "";
      for (var i = 0; i < text.length; i++) { var c = fold(text[i]); for (var j = 0; j < c.length; j++) { folded += c[j]; at.push(i); } }
      at.push(text.length);
      terms.forEach(function (w) {
        if (w.t === "phrase") {
          var rx = exact(w.v), m, g;
          if (!rx) return;
          g = new RegExp(rx.source, "giu");
          while ((m = g.exec(text))) { spans.push([m.index, m.index + m[0].length]); if (!m[0].length) g.lastIndex++; }
          return;
        }
        var v = fold(w.v);
        for (var k = v ? folded.indexOf(v) : -1; k >= 0; k = folded.indexOf(v, k + v.length)) spans.push([at[k], at[k + v.length - 1] + 1]);
      });
      if (!spans.length) return;
      spans.sort(function (a, b) { return a[0] - b[0]; });
      var merged = [];
      spans.forEach(function (s) { var last = merged[merged.length - 1]; if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]); else merged.push(s.slice()); });
      var html = "", pos = 0;
      merged.forEach(function (s) { html += ds.esc(text.slice(pos, s[0])) + '<mark class="hit">' + ds.esc(text.slice(s[0], s[1])) + "</mark>"; pos = s[1]; });
      el.innerHTML = html + ds.esc(text.slice(pos));
    });
  }
  function distance(a, b, most) {
    var row = [], i, j;
    for (j = 0; j <= b.length; j++) row.push(j);
    for (i = 1; i <= a.length; i++) {
      var next = [i], low = i;
      for (j = 1; j <= b.length; j++) {
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        low = Math.min(low, next[j]);
      }
      if (low > most) return most + 1;
      row = next;
    }
    return row[b.length];
  }
  function suggest(word, vocabulary, o) {
    o = o || {};
    var v = ds.text.fold(word);
    if (v.length < 3 || !vocabulary) return null;
    var room = o.room != null ? o.room : v.length <= 4 ? 1 : v.length <= 8 ? 2 : 3, best = null;
    var entries = vocabulary instanceof Map ? Array.from(vocabulary) : Array.from(vocabulary, function (x) { return [x, 1]; });
    entries.forEach(function (e) {
      var w = ds.text.fold(e[0]), n = e[1];
      if (w === v || Math.abs(w.length - v.length) > room) return;
      var d = distance(v, w, room);
      if (d <= room && (!best || d < best[1] || (d === best[1] && n > best[2]))) best = [e[0], d, n];
    });
    return best ? best[0] : null;
  }
  suggest.vocabulary = function (texts) {
    var out = new Map();
    (texts || []).forEach(function (t) {
      ds.text.fold(t || "").split(/[^\p{L}\p{N}]+/u).forEach(function (w) { if (w.length >= 3) out.set(w, (out.get(w) || 0) + 1); });
    });
    return out;
  };
  suggest.distance = distance;

  var alphabets = [], ALL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split(""), handed = null;
  // the grid's sheet, its cells kept as the list changes: what the focus is on stays
  function letterGrid(en) {
    var goTo = en ? "Go to a letter" : "Aller à une lettre", cells = ds.h("div", { class: "alphabet-grid" }, ALL.map(function (l) {
      return ds.h("button", { type: "button", class: "alphabet-cell", "data-letter": l,
        "aria-label": l === "#" ? (en ? "Go to the others (#)" : "Aller aux autres (#)") : (en ? "Go to " : "Aller à la lettre ") + l, text: l });
    }));
    var el = ds.h("div", { class: "sheet is-fit alphabet-sheet", hidden: true }, [ds.h("div", { class: "sheet-panel", role: "dialog", "aria-modal": "true", "aria-label": goTo }, [
      ds.h("button", { type: "button", class: "sheet-close" }, [ds.ico("close")]), cells])]);
    document.body.append(el);
    var g = { el: el, cells: cells, owner: null };
    g.sheet = ds.sheet(el, { onClose: function () { if (g.owner) g.owner.closed(); } });
    cells.addEventListener("click", function (e) {
      var b = e.target.closest("button.alphabet-cell");
      if (!b || b.disabled || !g.owner) return;
      g.sheet.close();
      g.owner.go(b.getAttribute("data-letter"));
    });
    return g;
  }
  function alphabet(list, o) {
    list = _.find(list);
    if (!list) return null;
    // a list drawn again out of sight left its letters behind: no observer says it went (Studio had three, 9.0.1)
    alphabets.slice().forEach(function (x) { if (!x.list.isConnected) x.destroy(); });
    if (list._dsAlphabet) { if (o) Object.assign(list._dsAlphabet.o, o); list._dsAlphabet.draw(); return list._dsAlphabet; }
    // a list drawn again in the same task takes over what its old letters had going: the open grid closed a second after
    // it opened, as Studio drew its page again when its syncs came in (10.1.1)
    var left = handed;
    if (left) { handed = null; clearTimeout(left.timer); }
    var en = _.english(), a = { list: list, o: Object.assign({ min: 20 }, o || {}) };
    var nav = ds.h("nav", { class: "alphabet", "aria-label": a.o.label || (en ? "Letters" : "Lettres"), hidden: true });
    var shown = left && left.slide ? left.slide.shown : ds.h("div", { class: "alphabet-shown", "aria-hidden": "true", hidden: true });
    // on a phone, a button in the thumb's reach and a grid of big letters: 27 at the screen's edge, beside the rows' icons,
    // asked the thumb for a precision it did not have (Studio, 10.1.0)
    var narrow = window.matchMedia("(max-width: 768px)");
    var opener = ds.h("button", { type: "button", class: "alphabet-open", hidden: true, "aria-haspopup": "dialog", "aria-expanded": "false", "aria-label": en ? "Go to a letter" : "Aller à une lettre", text: "A–Z" });
    var g = left && left.grid || letterGrid(en), grid = g.sheet;
    g.owner = { go: function (l) { go(l); }, closed: function () { opener.setAttribute("aria-expanded", "false"); } };
    if (grid.isOpen) { opener.setAttribute("aria-expanded", "true"); grid.before = opener; }
    document.body.append(nav, shown, opener);
    a.el = nav; a.opener = opener; a.grid = grid;
    var heads = {}, letters = [], busy = false, at = 0, grew = 0, slots = "", sight = { above: false, below: false }, sights = [], rims = "";
    function onGrow() { if (!grew) grew = requestAnimationFrame(function () { grew = 0; place(); }); }
    function name(li) {
      if (a.o.key) return a.o.key(li);
      var t = li.querySelector(".row-title");
      return (t ? t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent : li.textContent).trim();
    }
    function letter(li) { var c = ds.text.fold(name(li)).charAt(0).toUpperCase(); return c >= "A" && c <= "Z" ? c : "#"; }
    // set once, never on a scroll, in the thumb's reach: a column that followed the list lagged behind the finger on an
    // iPhone, slid under it when it touched a letter, and went at the end's bounce (Studio, 10.0.3)
    function place() {
      if (!list.isConnected) return a.destroy();
      if (!list.classList.contains("has-alphabet") || !list.getClientRects().length) { watchSight(null); if (grid.isOpen) grid.close(); return; }
      var bar = [].filter.call(document.querySelectorAll(".tabs.is-bar"), function (t) { return t.getClientRects().length && getComputedStyle(t).position === "fixed"; })[0];
      var br = bar && bar.getBoundingClientRect(), width = document.documentElement.clientWidth, cs = getComputedStyle(nav), px = function (k) { return parseFloat(cs.getPropertyValue(k)) || 0; };
      list.style.removeProperty("--alphabet-room");
      if (narrow.matches) {
        opener.style.setProperty("--alphabet-bottom", br ? Math.max(0, window.innerHeight - br.top) + "px" : "");
        opener.style.setProperty("--alphabet-right", br ? Math.max(0, width - br.right) + "px" : "");
        var shut = opener.hidden;
        opener.hidden = false;
        var o = opener.getBoundingClientRect(), clear = below(list.getBoundingClientRect(), o.left, o.right, o.height) - px("--alphabet-gap");
        opener.hidden = shut;
        return watchSight({ el: opener, above: o.top, below: o.bottom - clear });
      }
      if (grid.isOpen) grid.close();
      var was = nav.hidden;
      nav.hidden = false;
      nav.style.removeProperty("--alphabet-pitch");
      var r = list.getBoundingClientRect(), gap = px("--alphabet-gap"), reach = px("--alphabet-reach"), pitch = px("--alphabet-pitch");
      nav.style.setProperty("--alphabet-right", Math.max(0, width - r.right) + "px");
      nav.style.setProperty("--alphabet-bottom", br ? Math.max(0, window.innerHeight - br.top) + "px" : "");
      // the band between the notch and the bar; never above the list's top as the page opens, over its search and tabs
      nav.style.removeProperty("--alphabet-y"); nav.style.removeProperty("--alphabet-h");
      var b = nav.getBoundingClientRect(), top = r.top + window.scrollY + reach, least = b.top;
      if (top > least && b.bottom - top >= 9 * pitch) least = top;
      // bigger letters where all of them fit, as on a tall iPhone; on a short screen letters with dots between, the finger
      // still reaching each one by where it is (Studio, 10.0.3)
      var n = letters.length, room = b.bottom - least, tall = px("--alphabet-pitch-tall");
      if (tall > pitch && n * tall <= room + 0.01) pitch = tall;
      var fit = Math.floor(room / pitch + 0.01), m = fit >= n ? n : Math.max(3, fit % 2 ? fit : fit - 1);
      nav.style.setProperty("--alphabet-pitch", pitch + "px");
      paint(m);
      nav.style.setProperty("--alphabet-h", m * pitch + "px");
      // in the middle of the screen, not at its bottom (« sur ordi, il faut absolument remettre les lettres au centre »,
      // 10.3.0); still under the list's top as the page opens, so lower on a short screen
      nav.style.setProperty("--alphabet-y", Math.max(least, (b.top + b.bottom - m * pitch) / 2) + "px");
      // a thumb's width to grab them, toward the screen's edge first, the letters where they were
      var c = nav.getBoundingClientRect(), more = Math.max(0, px("--touch-target") - c.width), right = Math.min(more, Math.max(0, width - c.right));
      nav.style.setProperty("--alphabet-reach-right", right + "px"); nav.style.setProperty("--alphabet-reach-left", more - right + "px");
      // and a gap before them: the rows ended at the letters, their lines and icons a few pixels from them (Studio, 9.0.2)
      var over = r.right - (c.left - (more - right)) + gap;
      if (over > 0) list.style.setProperty("--alphabet-room", Math.ceil(over) + "px");
      var free = below(list.getBoundingClientRect(), c.left - (more - right), c.right + right, c.height + 2 * reach) - gap;
      nav.hidden = was;
      watchSight({ el: nav, above: c.top - reach, below: c.bottom + reach - free });
    }
    // the letters, or the button, shown while the list's top is above them and nothing drawn after it is under them: two
    // edges that observers watch, so that no scroll runs a line of it
    function watchSight(e) {
      var key = e ? (e.el === nav ? "letters " : "button ") + Math.round(e.above) + " " + Math.round(e.below) + " " + window.innerHeight : "";
      if (key === rims) return;
      rims = key;
      sights.forEach(function (o) { o.disconnect(); }); sights = [];
      sight = { above: false, below: false };
      [nav, opener].forEach(function (x) { if (!e || x !== e.el) x.hidden = true; });
      if (!e) return;
      if (!("IntersectionObserver" in window)) { e.el.hidden = false; return; }
      var h = window.innerHeight, above = Math.max(1, Math.min(h, Math.round(e.above) + 1)), below = Math.max(0, Math.min(h - 1, Math.round(e.below)));
      // told by the layout just read: the observers answer two frames later, and a list drawn again blinked its letters
      var lr = list.getBoundingClientRect();
      sight = { above: lr.top <= above && lr.bottom >= 0, below: lr.bottom >= below && lr.top <= h };
      e.el.hidden = !(sight.above && sight.below);
      [["above", "0px 0px " + (above - h) + "px 0px"], ["below", -below + "px 0px 0px 0px"]].forEach(function (w) {
        var o = new IntersectionObserver(function (es) { sight[w[0]] = es[es.length - 1].isIntersecting; e.el.hidden = !(sight.above && sight.below); }, { rootMargin: w[1] });
        o.observe(list); sights.push(o);
      });
    }
    // how far below the list its column may run before it covers what the page draws there: another card, words, a
    // picture; a box with nothing drawn, Studio's footer, is room
    function below(r, left, right, reach) {
      var near = Infinity, n = after(list), range = document.createRange();
      function cut(x) { if (x.width && x.height && x.right > left && x.left < right && x.bottom > r.bottom && x.top < near) near = Math.max(x.top, r.bottom); }
      while (n) {
        if (n.nodeType === 3) {
          if (n.textContent.trim()) { range.selectNodeContents(n); [].forEach.call(range.getClientRects(), cut); }
          n = after(n);
        } else if (n.nodeType !== 1 || n === nav || n === shown) n = after(n);
        else {
          var c = getComputedStyle(n), x = n.getBoundingClientRect();
          // a closed panel is laid out, never drawn: Studio's footer hid the letters at the list's end (10.1.0)
          if (c.display === "none" || c.position === "fixed" || c.visibility === "hidden" || (n.checkVisibility && !n.checkVisibility())) { n = after(n); continue; }
          if (x.top > r.bottom + reach || x.top >= near) break;
          var drawn = /^(img|svg|canvas|video|iframe|input|button|select|textarea)$/i.test(n.tagName) || c.backgroundImage !== "none" || c.boxShadow !== "none"
            || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) || ["Top", "Right", "Bottom", "Left"].some(function (k) { return c["border" + k + "Style"] !== "none" && parseFloat(c["border" + k + "Width"]); });
          if (drawn) { cut(x); n = after(n); } else n = n.firstChild || after(n);
        }
      }
      return near - r.bottom;
    }
    function after(n) { while (n && n !== document.body && !n.nextSibling) n = n.parentNode; return n && n !== document.body ? n.nextSibling : null; }
    function draw() {
      if (busy) return;
      if (!list.isConnected) return a.destroy();
      busy = true;
      watch.disconnect();
      list.querySelectorAll(":scope > li.alphabet-head").forEach(function (x) { x.remove(); });
      var rows = [].filter.call(list.children, function (li) { return !li.hidden && !li.classList.contains("rows-head") && !li.classList.contains("empty-note"); });
      heads = {}; letters = [];
      var on = rows.length >= a.o.min;
      if (on) rows.forEach(function (li) {
        var l = letter(li);
        if (heads[l]) return;
        var head = ds.h("li", { class: "rows-head alphabet-head", tabindex: "-1", text: l });
        li.before(head);
        heads[l] = head;
      });
      letters = Object.keys(heads);
      list.classList.toggle("has-alphabet", on);
      if (!on) { nav.replaceChildren(); slots = ""; }
      var f = document.activeElement;
      [].forEach.call(g.cells.children, function (b) { b.disabled = !heads[b.getAttribute("data-letter")]; });
      if (grid.isOpen) {
        mark();
        if (f && f.disabled && g.cells.contains(f)) (g.cells.querySelector(".is-on:not(:disabled)") || grid.panel).focus({ preventScroll: true });
      }
      place();
      watch.observe(list, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
      busy = false;
    }
    // m slots: every letter, or letters with dots between them, the first and the last at the ends
    function paint(m) {
      var n = letters.length, key = letters.join("") + " " + m, kids = [];
      if (key === slots) return;
      slots = key;
      for (var s = 0; s < m; s++) {
        if (m < n && s % 2) { kids.push(ds.h("span", { class: "alphabet-letter is-dot", "aria-hidden": "true", text: "•" })); continue; }
        var l = letters[m < 2 ? 0 : Math.round(s / (m - 1) * (n - 1))];
        kids.push(ds.h("button", { type: "button", class: "alphabet-letter", "data-letter": l, tabindex: "-1",
          "aria-label": l === "#" ? (en ? "Go to the others (#)" : "Aller aux autres (#)") : (en ? "Go to " : "Aller à la lettre ") + l, text: l }));
      }
      nav.replaceChildren.apply(nav, kids);
      var bs = nav.querySelectorAll("button.alphabet-letter");
      if (bs.length) bs[Math.min(at, bs.length - 1)].tabIndex = 0;
    }
    // to the group's first row: its heading may already be held at the top
    function go(l, focus) {
      var head = heads[l];
      if (!head) return;
      list.style.setProperty("--alphabet-head-h", head.offsetHeight + "px");
      head.nextElementSibling.scrollIntoView({ block: "start" });
      if (focus) head.focus({ preventScroll: true });
    }
    // the heading held at the top, the passed ones held under it
    function current() {
      var on = null;
      letters.forEach(function (l) { if (heads[l].getBoundingClientRect().top <= (parseFloat(getComputedStyle(heads[l]).top) || 0) + 1) on = l; });
      return on || letters[0];
    }
    function mark() {
      var on = current();
      [].forEach.call(g.cells.children, function (b) {
        var is = b.getAttribute("data-letter") === on;
        b.classList.toggle("is-on", is);
        if (is) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
    }
    function openGrid() {
      mark();
      opener.setAttribute("aria-expanded", "true");
      grid.open(opener);
    }
    opener.addEventListener("click", openGrid);
    // the letter held at the top opens them too
    function onHead(e) { if (narrow.matches && list.classList.contains("has-alphabet") && e.target.closest && e.target.closest("li.alphabet-head")) openGrid(); }
    list.addEventListener("click", onHead);
    var hide = 0;
    function show(l) {
      shown.textContent = l; shown.hidden = false;
      clearTimeout(hide);
    }
    // where the finger is along the column, past its ends too: a slot each, or with dots each letter by its place
    function pick(e) {
      var k = nav.children, n = letters.length;
      if (!k.length || !n) return null;
      var r = nav.getBoundingClientRect(), h = r.height / k.length, p = k.length > 1 ? (e.clientY - r.top - h / 2) / (r.height - h) : 0;
      p = Math.max(0, Math.min(1, p));
      return { letter: letters[Math.round(p * (n - 1))], slot: k[Math.round(p * (k.length - 1))] };
    }
    var sliding = false, last = null, pressed = 0, lit = null, pointer = null;
    function light(x) { if (lit === x) return; if (lit) lit.classList.remove("is-on"); lit = x; if (x) x.classList.add("is-on"); }
    nav.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      sliding = true; last = null; pressed = Date.now(); pointer = e.pointerId;
      try { nav.setPointerCapture(e.pointerId); } catch (x) { /* a pointer the browser no longer has */ }
      move(e);
      e.preventDefault();
    });
    function move(e) {
      if (!sliding) return;
      var x = pick(e);
      if (!x) return;
      light(x.slot);
      if (x.letter === last) return;
      last = x.letter; show(x.letter); go(x.letter);
    }
    nav.addEventListener("pointermove", move);
    function end() {
      if (!sliding) return;
      sliding = false;
      hide = setTimeout(function () { shown.hidden = true; light(null); }, 600);
    }
    nav.addEventListener("pointerup", end);
    nav.addEventListener("pointercancel", end);
    // a click with no press before it is the keyboard or a screen reader
    nav.addEventListener("click", function (e) {
      var b = e.target.closest("button.alphabet-letter");
      if (b && Date.now() - pressed > 800) go(b.getAttribute("data-letter"), true);
    });
    nav.addEventListener("keydown", function (e) {
      var bs = [].slice.call(nav.querySelectorAll("button.alphabet-letter")), i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      var j = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : null;
      if (j == null) return;
      e.preventDefault();
      j = Math.max(0, Math.min(bs.length - 1, j));
      bs[i].tabIndex = -1; bs[j].tabIndex = 0; bs[j].focus(); at = j;
    });
    // measured again as the list comes in sight, a tab shown or the page laid out
    var view = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      if (!list.isConnected) return a.destroy();
      if (es[es.length - 1].isIntersecting) place();
    }) : null;
    if (view) view.observe(list);
    var grow = "ResizeObserver" in window ? new ResizeObserver(onGrow) : null;
    var watch = new MutationObserver(function () { requestAnimationFrame(draw); });
    var onSize = function () { place(); };
    window.addEventListener("resize", onSize);
    if (grow) { grow.observe(document.body); grow.observe(list); }
    a.draw = draw;
    a.destroy = function () {
      watch.disconnect(); if (view) view.disconnect(); if (grow) grow.disconnect();
      window.removeEventListener("resize", onSize);
      sights.forEach(function (o) { o.disconnect(); }); cancelAnimationFrame(grew); clearTimeout(hide);
      // an open grid and a finger on the letters wait for the list's next letters until the task ends
      var hand = { grid: grid.isOpen ? g : null, slide: sliding ? { pointer: pointer, last: last, pressed: pressed, shown: shown } : null };
      g.owner = null;
      if (!hand.grid) g.el.remove();
      if (!hand.slide) shown.remove();
      if (hand.grid || hand.slide) {
        if (handed) { clearTimeout(handed.timer); drop(handed); }
        handed = hand;
        hand.timer = setTimeout(function () { if (handed === hand) { handed = null; drop(hand); } });
      }
      list.removeEventListener("click", onHead);
      nav.remove(); opener.remove();
      if (list.isConnected) {
        list.querySelectorAll(":scope > li.alphabet-head").forEach(function (x) { x.remove(); });
        list.classList.remove("has-alphabet"); list.style.removeProperty("--alphabet-room");
      }
      delete list._dsAlphabet;
      alphabets = alphabets.filter(function (x) { return x !== a; });
    };
    list._dsAlphabet = a;
    alphabets.push(a);
    draw();
    if (left && left.slide) {
      sliding = true; last = left.slide.last; pressed = left.slide.pressed; pointer = left.slide.pointer;
      try { nav.setPointerCapture(pointer); } catch (x) { /* let go meanwhile */ }
      light(nav.querySelector('button.alphabet-letter[data-letter="' + last + '"]'));
    }
    return a;
  }
  function drop(hand) {
    if (hand.grid) { hand.grid.sheet.close(); hand.grid.el.remove(); }
    if (hand.slide) hand.slide.shown.remove();
  }

  ds.undo = undo; ds.optimistic = optimistic; ds.copy = copy; ds.openAll = openAll; ds.pop = pop; ds.alphabet = alphabet;
  ds.enter = enter; ds.leave = leave; ds.redraw = redraw; ds.keepPlace = keepPlace; ds.highlight = highlight; ds.suggest = suggest;
  ds.text.exact = exact;
})();
