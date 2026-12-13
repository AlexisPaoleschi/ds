/* Gestures the apps wrote each for itself (the audit of 23 November 2026), in ds.js so that every app has them.
   ds.undo({undo, redo, run, key}): taking back the page's changes and making them again. remember(step) keeps a change
   ({label, …}, the latest first) and gives back the « Annuler » action of its bubble; Ctrl+Z (⌘Z) takes back the last
   one, Ctrl+Shift+Z or Ctrl+Y makes it again (a field keeps its own: in it, Ctrl+Z takes back what was typed); the two
   buttons, greyed when they have nothing to do, say what they would do. run(step, redo) asks the server and gives back
   (a promise of) the sentence of the bubble; one at a time, and a step that fails goes back on its list. The bubble is
   the same one throughout (key, the page's own key if it has one). Gives back {remember, undo, redo, clear}.
   ds.optimistic(id, {change, save, revert, done, fail, after}): a box ticked at once, saved after, and back if saving
   failed: change() at once, after() (the page drawn again), then save(); done() when it is kept, revert() and fail(e)
   (else a red bubble) when it is not, after() again. One at a time for each id: ds.optimistic.busy(id) tells.
   ds.copy(text, {said}): copied to the clipboard, « Copié » in a bubble (said); a button [data-copy="text"] or
   [data-copy="#an-element"] (its value or its text) copies without a script of its own, [data-copy-said] its words.
   ds.openAll(urls, {ask, title, text, ok}): each address in its own tab, the first one in front; more than ask (10),
   it asks first; tabs the browser blocked are counted and the bubble says how to let the page open them.
   ds.pop(button, panel, {onOpen, onClose}): a panel under a button of the top bar (.pop, .pop-panel): opened and closed
   by the button, closed by a click elsewhere or Escape (the focus back on the button). It grows down to the bottom of
   the screen (its top read as it opens, --pop-top); what it lists, when the screen does not hold it, stops halfway
   through a line and says it goes on below or above (.has-more-below, .has-more-above: a fade at that end), as it
   fills, scrolls or changes size (8.7.1).
   ds.pop.count(el, n): its figure, « 99+ » over 99, hidden at 0.
   ds.enter(el, {kind}) and ds.leave(el, {kind, remove}): an element (or several) that arrives or goes smoothly, kind
   "slide" (from a little above, the theme's quick duration) or "fade" (a tile that shrinks a little as it fades, the
   theme's middle duration); leave removes it at the end unless remove is false. Nothing moves when the device asks for
   less motion. Both give back a promise.
   ds.redraw(holder, signature, build, {key, scroll, focus}): build(holder) only when signature changed, so that a new
   read does not move a list under the finger; the scroll of scroll (the holder) is kept while key stays the same, the
   focus goes back to the element focus(holder, was) gives (else the one with the same id). ds.redraw.reset(holder).
   ds.keepPlace(fn, {root, line}): fn() draws the page (or a part of it, root) again, and what one was looking at stays
   where it was on the screen: the row crossing the line (a third of the way down the screen, line 0.33) is found again
   after, by its day or its key (data-day, data-key) and its words, and the page scrolls by however much it moved.
   Safari keeps no place by itself, and a page emptied then filled again loses it in every browser: rows that came in
   above, a day grown taller, no longer push what one reads (7.4.0). Gives back what fn gave.
   ds.highlight(root, selector, terms): the words looked for lit in the text of the elements (mark.hit), accents and
   capitals aside; a {t: "phrase", v} as written, whole words. ds.text.exact(phrase) is that phrase's pattern.
   ds.suggest(word, vocabulary, {room}): the nearest word of vocabulary (a Map of words and how often they come, or a
   list) a few letters away (1 up to 4 letters, 2 up to 8, 3 beyond), the most frequent among the nearest; null when none.
   ds.suggest.vocabulary(texts) makes that Map from texts (words of 3 letters or more, accents and capitals aside).
   ds.alphabet(list, {key, min, label}) (9.0.0, Studio's Annuaire, « il faut un moyen facile de scroller sur les
   lettres »): a sorted list (ul.rows) cut under a heading per letter (li.rows-head.alphabet-head, held at the top while
   its group scrolls), and the letters on the right of the screen as in a phone's contacts (nav.alphabet): only those
   present, in the list's order (« # » for a name that starts with no letter, where the list puts it: last, as a phone
   does, when the list sorts them last), accents aside (É under E). A tap or a thumb sliding along them jumps to the letter, shown
   big while it slides (.alphabet-shown); they are one stop for Tab, the arrows go from one to the next, Enter takes the
   focus to the letter's heading. key(li) gives a row's name (its .row-title, else its words); a list of fewer than min
   rows in sight (20) has neither headings nor letters. Drawn again as the list changes (a search, a tab); called again
   on the same list, it gives back the same one: {el, list, draw(), destroy()}. */
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  var WORDS = _.table({
    fr: { undo: "Annuler", redo: "Rétablir", noUndo: "Rien à annuler", noRedo: "Rien à rétablir", undoing: "Annulation…",
      redoing: "Rétablissement…", undone: "annulé", redone: "rétabli", undoFailed: "Annulation impossible : réessaie",
      redoFailed: "Rétablissement impossible : réessaie", notSaved: "Pas enregistré : réessaie.", copied: "Copié",
      notCopied: "Copie impossible : sélectionne le texte et copie-le toi-même.",
      // asked from one tab on when ask is 0: « Ouvrir 1 onglet ? », its button « Ouvrir »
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

  /* ---------- undo and redo ---------- */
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
      // one at a time: a second press waits for the first to be done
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

  /* ---------- a change shown at once, saved after ---------- */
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

  /* ---------- the clipboard ---------- */
  function copy(text, o) {
    o = o || {};
    var w = _.words(WORDS);
    text = String(text == null ? "" : text);
    if (!text.trim()) return Promise.resolve(false);
    function old() {
      // a browser without the clipboard's API (or a page that is not https): a hidden field, selected and copied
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

  /* ---------- several links at once ---------- */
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
        if (t) { try { t.opener = null; } catch (e) { /* already elsewhere */ } }
        return t;
      });
      var shut = tabs.filter(function (t) { return !t; }).length;
      // back on the first one, where the browser lets a page choose
      if (tabs[0] && tabs.length > 1) { try { tabs[0].focus(); } catch (e) { /* the browser keeps the last one */ } }
      if (shut) ds.toast({ type: "bad", text: w.blocked(shut) });
      return { opened: tabs.length - shut, blocked: shut };
    });
  }

  /* ---------- a panel under a button ---------- */
  function pop(button, panel, o) {
    button = _.find(button);
    panel = _.find(panel);
    if (!button || !panel) return null;
    if (panel._dsPop) return panel._dsPop;
    o = o || {};
    var layer = null;
    function isOpen() { return !panel.hidden; }
    // what it lists: the panel's parts between its head and its foot, each scrolling on its own when the screen does not
    // hold all its lines (8.7.1). It then never ends flush between two lines, which reads as the end of the list: it
    // stops halfway through the last line whose middle it reaches, and a fade at the end where it goes on says there is
    // more (.has-more-below, .has-more-above)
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
    // its top on the screen, down from which it may grow to the bottom of the screen (pop.css)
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
      // Escape closes it, the focus back on its button; Tab goes on through the page
      layer = _.layer({ el: panel, close: function () { close(true); }, trap: false });
      if (o.onOpen) o.onOpen();
    }
    button.setAttribute("aria-expanded", isOpen() ? "true" : "false");
    // a list scrolled (a scroll does not bubble: caught on its way down), filled after it opened (the bell reads its lines
    // then), or of another size (the fonts, a turned phone)
    panel.addEventListener("scroll", ends, true);
    window.addEventListener("resize", place);
    if (window.MutationObserver) new MutationObserver(fit).observe(panel, { childList: true, subtree: true, characterData: true });
    if (window.ResizeObserver) new ResizeObserver(fit).observe(panel);
    place();
    button.addEventListener("click", function () { if (isOpen()) close(); else open(); });
    // a click elsewhere closes it, when the press began elsewhere too (ds._.aroundClick)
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

  /* ---------- arriving and going ---------- */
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

  /* ---------- drawing again without losing one's place ---------- */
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

  /* ---------- a redraw that keeps what one is looking at where it was ---------- */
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
    // the row itself is gone (its words changed): its day or its key holds the place
    if (!again && sel) { again = scope; was = holdTop; }
    if (!again) return out;
    var moved = Math.round(again.getBoundingClientRect().top - was);
    if (moved) window.scrollBy(0, moved);
    return out;
  }

  /* ---------- what a search looked for, lit; the word it may have meant ---------- */
  var escape = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  // a phrase as whole words, accents counted, capitals aside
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
      // each folded letter knows where it came from in the text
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

  function alphabet(list, o) {
    list = _.find(list);
    if (!list) return null;
    if (list._dsAlphabet) { if (o) Object.assign(list._dsAlphabet.o, o); list._dsAlphabet.draw(); return list._dsAlphabet; }
    var en = _.english(), a = { list: list, o: Object.assign({ min: 20 }, o || {}) };
    var nav = ds.h("nav", { class: "alphabet", "aria-label": a.o.label || (en ? "Letters" : "Lettres"), hidden: true });
    var shown = ds.h("div", { class: "alphabet-shown", "aria-hidden": "true", hidden: true });
    document.body.append(nav, shown);
    a.el = nav;
    var heads = {}, letters = [], seen = false, busy = false, at = 0;
    function name(li) {
      if (a.o.key) return a.o.key(li);
      var t = li.querySelector(".row-title");
      return (t ? t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent : li.textContent).trim();
    }
    function letter(li) { var c = ds.text.fold(name(li)).charAt(0).toUpperCase(); return c >= "A" && c <= "Z" ? c : "#"; }
    // where the letters stand: on the screen's right edge on a phone, on the list's right edge wider; the list makes
    // room for them when they would cover its rows
    function place() {
      if (nav.hidden) return;
      var r = list.getBoundingClientRect(), wide = window.innerWidth > 768;
      nav.style.setProperty("--alphabet-right", wide ? Math.max(0, document.documentElement.clientWidth - r.right) + "px" : "");
      list.style.removeProperty("--alphabet-room");
      var bar = [].filter.call(document.querySelectorAll(".tabs.is-bar"), function (t) { return t.getClientRects().length && getComputedStyle(t).position === "fixed"; })[0];
      nav.style.setProperty("--alphabet-bottom", bar ? Math.max(0, window.innerHeight - bar.getBoundingClientRect().top) + "px" : "");
      var over = list.getBoundingClientRect().right - nav.getBoundingClientRect().left;
      if (over > 0) list.style.setProperty("--alphabet-room", Math.ceil(over) + "px");
    }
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
      nav.replaceChildren.apply(nav, letters.map(function (l, i) {
        return ds.h("button", { type: "button", class: "alphabet-letter", "data-letter": l, tabindex: i === Math.min(at, letters.length - 1) ? "0" : "-1",
          "aria-label": l === "#" ? (en ? "Go to the others (#)" : "Aller aux autres (#)") : (en ? "Go to " : "Aller à la lettre ") + l, text: l });
      }));
      nav.hidden = !on || !seen;
      place();
      watch.observe(list, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
      busy = false;
    }
    // to the group's first row, its heading above it: the heading itself may be held at the top already
    function go(l, focus) {
      var head = heads[l];
      if (!head) return;
      list.style.setProperty("--alphabet-head-h", head.offsetHeight + "px");
      head.nextElementSibling.scrollIntoView({ block: "start" });
      if (focus) head.focus({ preventScroll: true });
    }
    var hide = 0;
    function show(l) {
      shown.textContent = l; shown.hidden = false;
      clearTimeout(hide);
    }
    function from(e) {
      var bs = nav.querySelectorAll(".alphabet-letter");
      if (!bs.length) return null;
      var r = nav.getBoundingClientRect(), first = bs[0].getBoundingClientRect(), last = bs[bs.length - 1].getBoundingClientRect();
      var i = Math.floor((e.clientY - first.top) / ((last.bottom - first.top) / bs.length));
      return bs[Math.max(0, Math.min(bs.length - 1, i))].getAttribute("data-letter");
    }
    var sliding = false, last = null, pressed = 0;
    nav.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      sliding = true; last = null; pressed = Date.now();
      try { nav.setPointerCapture(e.pointerId); } catch (x) { /* a pointer the browser no longer has */ }
      move(e);
      e.preventDefault();
    });
    function move(e) {
      if (!sliding) return;
      var l = from(e);
      if (!l || l === last) return;
      last = l; show(l); go(l);
    }
    nav.addEventListener("pointermove", move);
    function end() {
      if (!sliding) return;
      sliding = false;
      hide = setTimeout(function () { shown.hidden = true; }, 600);
    }
    nav.addEventListener("pointerup", end);
    nav.addEventListener("pointercancel", end);
    // the keyboard and a screen reader (a click with no press before it): to the letter's heading, the focus on it; one
    // stop for Tab, the arrows from letter to letter
    nav.addEventListener("click", function (e) {
      var b = e.target.closest(".alphabet-letter");
      if (b && Date.now() - pressed > 800) go(b.getAttribute("data-letter"), true);
    });
    nav.addEventListener("keydown", function (e) {
      var bs = [].slice.call(nav.querySelectorAll(".alphabet-letter")), i = bs.indexOf(document.activeElement);
      if (i < 0) return;
      var j = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : null;
      if (j == null) return;
      e.preventDefault();
      j = Math.max(0, Math.min(bs.length - 1, j));
      bs[i].tabIndex = -1; bs[j].tabIndex = 0; bs[j].focus(); at = j;
    });
    // seen only while the list is on the screen
    var view = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      if (!list.isConnected) return a.destroy();
      seen = es[es.length - 1].isIntersecting;
      nav.hidden = !seen || !list.classList.contains("has-alphabet");
      place();
    }) : null;
    if (view) view.observe(list); else seen = true;
    var watch = new MutationObserver(function () { requestAnimationFrame(draw); });
    var onSize = function () { place(); };
    window.addEventListener("resize", onSize);
    a.draw = draw;
    a.destroy = function () {
      watch.disconnect(); if (view) view.disconnect();
      window.removeEventListener("resize", onSize);
      nav.remove(); shown.remove();
      if (list.isConnected) {
        list.querySelectorAll(":scope > li.alphabet-head").forEach(function (x) { x.remove(); });
        list.classList.remove("has-alphabet"); list.style.removeProperty("--alphabet-room");
      }
      delete list._dsAlphabet;
    };
    list._dsAlphabet = a;
    draw();
    return a;
  }

  ds.undo = undo; ds.optimistic = optimistic; ds.copy = copy; ds.openAll = openAll; ds.pop = pop; ds.alphabet = alphabet;
  ds.enter = enter; ds.leave = leave; ds.redraw = redraw; ds.keepPlace = keepPlace; ds.highlight = highlight; ds.suggest = suggest;
  ds.text.exact = exact;
})();
