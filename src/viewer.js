(function () {
  "use strict";
  // loaded once: a page with both ds.js and ds-photo.js keeps the first, so that nothing is wired twice
  if (window.ds && window.ds.viewer) return;
  var _ = window.ds._, reduced = _.reduced;
  var WORDS = _.table({
    fr: { label: "Photos", prev: "Photo précédente", next: "Photo suivante", failed: "Cette photo n’a pas pu s’ouvrir.",
      one: "Voir la photo", many: "Voir les {n} photos", out: "Voir le post", go: "Voir le détail" },
    en: { label: "Photos", prev: "Previous photo", next: "Next photo", failed: "This photo could not be opened.",
      one: "See the photo", many: "See the {n} photos", out: "See the post", go: "See the details" }
  });
  function words() { return _.words(WORDS); }
  // the site's 50px
  var SWIPE = 50, DROP = 90, START = 8, FLICK = 0.5;
  var open = null;
  function make(name, cls, parent) {
    var x = _.el(name, cls);
    if (parent) parent.appendChild(x);
    return x;
  }
  function button(el, cls, label) {
    var b = el.querySelector("." + cls);
    if (!b) { b = make("button", "viewer-btn " + cls, el); b.type = "button"; }
    if (!b.hasAttribute("aria-label")) b.setAttribute("aria-label", label);
    return b;
  }

  function setup(el) {
    if (el._dsViewer) return el._dsViewer;
    var w = words(), veil = el.querySelector(".viewer-veil"), stage = el.querySelector(".viewer-stage");
    if (!veil) { veil = make("div", "viewer-veil"); el.insertBefore(veil, el.firstChild); }
    if (!stage) { stage = make("div", "viewer-stage"); el.insertBefore(stage, veil.nextSibling); }
    var img = stage.querySelector("img") || make("img", "", stage);
    img.draggable = false;
    img.decoding = "async";
    var peek = stage.querySelector("img.viewer-peek") || make("img", "viewer-peek", stage);
    peek.alt = "";
    peek.hidden = true;
    peek.draggable = false;
    peek.setAttribute("aria-hidden", "true");
    var spin = stage.querySelector(".spinner") || make("span", "spinner is-medium on-photo", stage);
    spin.setAttribute("aria-hidden", "true");
    // the same bar everywhere; the count facing the cross, so that the caption has the bottom's whole width (9.0.2)
    var count = el.querySelector(".viewer-count"), name = null, bar = el.querySelector(".viewer-bar");
    if (!count) {
      count = make("div", "viewer-count", el);
      if (!bar) { bar = make("div", "viewer-bar is-tools", el); bar._dsOwn = true; }
      var tools = bar.querySelector(".viewer-tools") || make("div", "viewer-tools", bar);
      name = tools.querySelector(".viewer-name") || make("span", "viewer-name", tools);
      if (!tools.querySelector(".viewer-links")) make("span", "viewer-links", tools);
    }
    var links = el.querySelector(".viewer-links");
    if (links) {
      links.hidden = true;
      links.addEventListener("scroll", function (e) { if (e.target.parentNode === links) fade(e.target); }, { capture: true, passive: true });
    }
    count.setAttribute("aria-live", "polite");
    var c = { el: el, veil: veil, stage: stage, img: img, peek: peek, spin: spin, count: count, name: name, bar: bar, links: links, items: [], at: 0, opts: {}, token: 0, cache: {}, ready: {}, keep: [],
      before: null, isOpen: false,
      close: button(el, "viewer-close", w.close), prev: button(el, "viewer-prev", w.prev), next: button(el, "viewer-next", w.next) };
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.tabIndex = -1;
    el.hidden = true;
    c.handle = { el: el, index: 0, isOpen: false,
      go: function (i) { show(c, i); return c.handle; },
      next: function () { show(c, c.at + 1); return c.handle; },
      prev: function () { show(c, c.at - 1); return c.handle; },
      update: function (fields) { return update(c, fields); },
      close: function () { shut(c); return c.handle; } };
    el._dsViewer = c;
    el.addEventListener("click", function (e) {
      if (!c.isOpen) return;
      var t = e.target;
      var go = t.closest(".viewer-links a.go-link:not([target]), .viewer-name a[href]:not([x-apple-data-detectors])"), act = t.closest(".viewer-links button.go-link");
      // an action stays in the viewer: the app answers with update()
      if (act) { if (act._dsAction && typeof act._dsAction.onClick === "function") act._dsAction.onClick(c.at, c.shown, c.handle); }
      else if (go) {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        shut(c, true);
        location.assign(go.href);
      } else if (t.closest(".viewer-close")) shut(c);
      else if (t.closest(".viewer-prev")) { c.peekWait = false; show(c, c.at - 1); }
      else if (t.closest(".viewer-next")) { c.peekWait = false; show(c, c.at + 1); }
    });
    // the stage covers the veil around the photo: a click there is a click on the veil
    _.aroundClick(el, function (t) { return t === c.veil || t === c.stage; }, function () { if (c.isOpen) shut(c); });
    swipes(c);
    return c;
  }

  function item(c, i) {
    if (!c.cache[i]) {
      // in a promise from the start, so that a function that throws is a photo that failed, not a viewer that stops
      var x = c.items[i], p = new Promise(function (ok) { ok(typeof x === "function" ? x(i) : x); }).then(function (it) {
        if (typeof it === "string") it = { src: it };
        if (!it || !it.src) throw new Error("no photo");
        return it;
      });
      c.cache[i] = p;
      p.catch(function () { if (c.cache[i] === p) delete c.cache[i]; });
    }
    return c.cache[i];
  }
  function fill(img, it) {
    if (it.srcset) { img.sizes = it.sizes || "100vw"; img.srcset = it.srcset; } else img.removeAttribute("srcset");
    img.src = it.src;
  }
  function fetchPhoto(it) {
    return new Promise(function (ok, ko) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = ko;
      fill(im, it);
    });
  }
  function wrap(c, i) { var n = c.items.length; return ((i % n) + n) % n; }
  // so that turning to them shows them at once
  function ahead(c, j) {
    j = wrap(c, j);
    var p = item(c, j);
    p.then(function (it) {
      var im = new Image();
      im.onload = function () { if (c.cache[j] === p) c.ready[j] = it; };
      fill(im, it);
      c.keep = c.keep.slice(-3).concat(im);
    }).catch(function () {});
  }
  function settle(c) {
    c.peekWait = false;
    c.peek.hidden = true;
    c.peek.style.transform = "";
    c.peek.removeAttribute("srcset");
    c.peek.removeAttribute("src");
    c.peek._dsAt = null;
  }
  // the caption's line and the links' kept for every photo once one has them, so that the photos keep their size
  function lines(c) {
    if (c.name) c.name.hidden = !c.named;
    if (c.links) c.links.hidden = !c.linked;
    if (c.bar && c.bar._dsOwn) c.bar.hidden = !c.named && !c.linked;
  }
  // a caption in parts, a person's name opening their sheet in the app (Studio, 9.0.8); its words the photo's alt
  function plain(cap) {
    return Array.isArray(cap) ? cap.map(function (p) { return typeof p === "string" ? p : p && typeof p.text === "string" ? p.text : ""; }).join("") : cap || "";
  }
  function inscribe(node, cap) {
    if (!Array.isArray(cap)) node.textContent = plain(cap);
    else node.replaceChildren.apply(node, cap.map(function (p) {
      if (typeof p === "string") return p;
      if (!p || typeof p.text !== "string") return "";
      if (!allowed(p.href, false)) return p.text;
      var a = _.el("a", "", p.text);
      a.href = p.href;
      return a;
    }));
    return node;
  }
  function caption(c, cap) {
    if (plain(cap)) c.named = true;
    if (!c.name) return;
    inscribe(c.name, cap);
    lines(c);
  }
  // the longest caption's lines kept for every photo, so that none shrinks or moves for a longer one: a caption is no
  // longer cut (« On voit pas ton txt », 9.0.8)
  function room(c) {
    var n = c.name;
    if (!n || !c.isOpen || n.hidden) return;
    var caps = c.items.map(function (x, i) { return (c.ready[i] || known(x)).caption; }).filter(plain);
    var box = _.el("div", "", caps.map(function (cap) { return inscribe(_.el("span", "viewer-name"), cap); }));
    box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:absolute;visibility:hidden;display:grid;width:" + n.getBoundingClientRect().width + "px";
    n.parentNode.appendChild(box);
    var most = 0;
    [].forEach.call(box.children, function (x) { most = Math.max(most, x.getBoundingClientRect().height); });
    box.remove();
    n.style.minHeight = most ? most + "px" : "";
  }
  function known(x) { return x && typeof x === "object" ? x : {}; }
  // a way out only to an https address, a page of the app only over http(s)
  function allowed(href, out) {
    if (typeof href !== "string") return false;
    try { var u = new URL(href, location.href); } catch (e) { return false; }
    return out ? u.protocol === "https:" : /^https?:$/.test(u.protocol);
  }
  function linksOf(it) {
    var list = [].concat(it.links || [], it.link ? [Object.assign({ out: true }, it.link)] : []);
    return list.filter(function (l) { return l && allowed(l.href, l.out); });
  }
  function actionsOf(it) {
    return [].concat(it.actions || []).filter(function (x) { return x && typeof x.text === "string" && x.text; });
  }
  function drawLinks(c, it) {
    if (!c.links) return;
    c.shown = it;
    var w = words(), list = linksOf(it), acts = actionsOf(it), parts = [], at = [].indexOf.call(c.links.querySelectorAll("a, button"), document.activeElement);
    function link(l) {
      var a = _.el("a", "go-link"), logo = typeof l.icon === "string" && /^(i-)?[a-z0-9-]+$/.test(l.icon) ? l.icon.replace(/^i-/, "") : "";
      a.href = l.href;
      var text = (l.text || (l.out ? w.out : w.go)).replace(/\s*[↗→]$/, ""), name = typeof l.label === "string" && l.label ? l.label + ", " : "";
      // on a phone the site's logo alone, its name and day read but not seen, and under the pointer: two dated posts and
      // « Ses chiffres (2) » did not hold on a line (Alexis, 9.0.7)
      if (!logo) a.textContent = name + text;
      else a.append(window.ds.ico(logo, "viewer-site-logo"), _.el("span", "viewer-site-text", name + text));
      if (l.out) { a.target = "_blank"; a.rel = "noopener"; }
      var tip = [logo ? name + text : "", typeof l.title === "string" ? l.title : ""].filter(Boolean).join(" · ");
      if (tip) a.title = tip;
      if (l.end) a.classList.add("is-end");
      a.appendChild(window.ds.ico(l.out ? "external" : "arrow-right"));
      return a;
    }
    // the post on other sites first, framed side by side, then the app's pages and its actions: a line each on a phone, where
    // three posts took five lines (9.0.4)
    var sites = [], moves = [];
    list.forEach(function (l) { if (l.out && !l.end) sites.push(link(l)); });
    list.forEach(function (l) { if (!l.out && !l.end) moves.push(link(l)); });
    acts.forEach(function (x) {
      var b = _.el("button", "go-link", x.text);
      b.type = "button";
      if (x.icon) b.prepend(window.ds.ico(x.icon));
      b._dsAction = x;
      moves.push(b);
    });
    // « Ses chiffres » in the bar's far corner, « Ne plus signaler » kept right after the posts (Studio, 9.0.5)
    list.forEach(function (l) { if (l.end) moves.push(link(l)); });
    [["viewer-sites", sites], ["viewer-acts", moves]].forEach(function (g) {
      if (!g[1].length) return;
      var row = _.el("span", g[0]);
      row.append.apply(row, g[1]);
      parts.push(row);
    });
    c.links.replaceChildren.apply(c.links, parts);
    if (parts.length) c.linked = true;
    lines(c);
    fades(c);
    // a link redrawn under the cursor (an action answered) keeps it, rather than send it to the page under the viewer
    if (at >= 0) (c.links.querySelectorAll("a, button")[at] || c.el).focus({ preventScroll: true });
  }
  // a line that scrolls fades on the side where more is hidden
  function fade(row) {
    var more = row.scrollWidth - row.clientWidth;
    row.classList.toggle("has-more-left", more > 1 && row.scrollLeft > 1);
    row.classList.toggle("has-more-right", more > 1 && row.scrollLeft < more - 1);
  }
  function fades(c) {
    if (c.links) [].forEach.call(c.links.children, fade);
  }
  function update(c, fields) {
    var i = c.at, x = c.items[i];
    if (!c.isOpen || x == null) return c.handle;
    function put(it) {
      var next = Object.assign({}, it, fields);
      c.items[i] = next;
      c.cache[i] = Promise.resolve(next);
      if (c.ready[i]) c.ready[i] = next;
      if (!c.isOpen || c.at !== i) return;
      if (plain(next.caption)) c.named = true;
      c.img.alt = next.alt || plain(next.caption);
      caption(c, next.caption || "");
      if ("caption" in fields) room(c);
      drawLinks(c, next);
    }
    if (typeof x === "function") item(c, i).then(put, function () {});
    else put(typeof x === "string" ? { src: x } : x);
    return c.handle;
  }

  // the box the stylesheet gives a photo of the thumbnail's shape, as wide and high as fits
  function hold(c, size) {
    c.held = size;
    if (!size || !size[0] || !size[1]) { c.img.style.width = c.img.style.height = ""; return; }
    // its fractional size: clientHeight rounds, and a taller caption left the waiting copy 0.75px wider than the photo (9.0.5)
    var st = getComputedStyle(c.stage), box = c.stage.getBoundingClientRect(), w = box.width - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight),
      h = box.height - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom), k = Math.min(w / size[0], h / size[1]);
    c.img.style.width = size[0] * k + "px";
    c.img.style.height = size[1] * k + "px";
  }
  window.addEventListener("resize", function () {
    if (!open) return;
    room(open);
    if (open.held) hold(open, open.held);
    fades(open);
  });

  function show(c, i) {
    var n = c.items.length;
    if (!n || !c.isOpen) return;
    i = ((i % n) + n) % n;
    c.at = c.handle.index = i;
    c.prev.hidden = c.next.hidden = c.count.hidden = n < 2;
    c.count.textContent = (i + 1) + " / " + n;
    var token = ++c.token, img = c.img;
    if (!c.peekWait) settle(c);
    hold(c, null);
    img.classList.add("is-loading");
    img.classList.remove("is-placeholder");
    c.spin.hidden = false;
    // the caption changes with the count, not a moment later
    caption(c, known(c.items[i]).caption || "");
    drawLinks(c, known(c.items[i]));
    function done() {
      if (token !== c.token) return;
      // the same photo in the same place: they swap at once, without a fade
      var swap = c.peekWait;
      if (swap) c.el.classList.add("is-dragging");
      hold(c, null);
      img.classList.remove("is-loading", "is-placeholder");
      c.spin.hidden = true;
      if (swap) {
        settle(c);
        requestAnimationFrame(function () { if (!c.drag) c.el.classList.remove("is-dragging"); });
      }
    }
    item(c, i).then(function (it) {
      if (token !== c.token) return;
      var seen = !!c.ready[i], wait = fetchPhoto(it), big = false;
      c.ready[i] = c.ready[i] || it;
      img.alt = it.alt || plain(it.caption);
      caption(c, it.caption || "");
      // a photo that came from a function: its caption known only now
      if (!seen && typeof c.items[i] === "function") room(c);
      drawLinks(c, it);
      // the thumbnail in the photo's own box: at its own size (150×100), it jumped to the whole box when the photo came (9.0.2)
      if (it.thumb && !seen) {
        var th = new Image();
        th.onload = function () {
          if (token !== c.token || big || !img.classList.contains("is-loading")) return;
          img.removeAttribute("srcset");
          img.src = it.thumb;
          hold(c, [th.naturalWidth, th.naturalHeight]);
          img.classList.add("is-placeholder");
          img.classList.remove("is-loading");
        };
        th.src = it.thumb;
      }
      return wait.then(function () {
        if (token !== c.token) return;
        // the big one in: a thumbnail come after it (the big one was in the browser's cache) never takes its place (9.0.5)
        big = true;
        fill(img, it);
        // shown once decoded, so that the photo never blinks white or half drawn
        if (img.decode) img.decode().then(done, done); else done();
      });
    }).catch(function () {
      if (token !== c.token) return;
      done();
      if (window.ds && window.ds.toast) window.ds.toast({ type: "bad", text: words().failed });
    });
    if (n > 1) ahead(c, i + 1);
    if (n > 2) ahead(c, i - 1);
    if (c.opts.onChange) c.opts.onChange(i, c.items[i], c.handle);
  }

  function shut(c, leaving) {
    if (!c.isOpen) return;
    c.isOpen = c.handle.isOpen = false;
    if (open === c) open = null;
    _.unlayer(c.layer);
    c.token++;
    c.el.hidden = true;
    c.el.classList.remove("is-open", "is-dragging", "is-sliding");
    settle(c);
    // the last photo must not flash on the next opening
    hold(c, null);
    c.img.removeAttribute("srcset");
    c.img.removeAttribute("src");
    c.img.style.transform = "";
    c.veil.style.opacity = "";
    var it = c.items[c.at], own = it && it.el && it.el.isConnected ? it.el : null, back = own || c.before;
    c.before = null;
    if (back && back.focus && back.isConnected) {
      _.giveBack(back);
      if (own && own.scrollIntoView && !leaving) own.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
    }
    if (c.opts.onClose) c.opts.onClose(c.at, c.handle);
  }

  function swipes(c) {
    var t = null, el = c.el, peek = c.peek;
    function width() { return c.stage.clientWidth; }
    function drag(dx) {
      c.img.style.transform = "translateX(" + dx + "px)";
      if (c.items.length < 2 || !dx) return;
      var dir = dx < 0 ? 1 : -1, j = wrap(c, c.at + dir), it = c.ready[j];
      if (!it) { peek.hidden = true; return; }
      if (peek._dsAt !== j) { fill(peek, it); peek._dsAt = j; }
      peek.hidden = false;
      peek.style.transform = "translateX(" + (dx + dir * width()) + "px)";
    }
    function back() {
      el.classList.remove("is-dragging");
      c.img.style.transform = "";
      c.veil.style.opacity = "";
      if (!peek.hidden && peek._dsAt != null) {
        var dir = wrap(c, c.at + 1) === peek._dsAt ? 1 : -1;
        peek.style.transform = "translateX(" + dir * width() + "px)";
        after(peek, function () { if (!c.drag && !c.peekWait) settle(c); });
      }
    }
    function after(x, then) {
      var ms = parseFloat(getComputedStyle(x).transitionDuration) * 1000 || 0, gone = false;
      function once() { if (!gone) { gone = true; x.removeEventListener("transitionend", once); then(); } }
      if (!ms) { once(); return; }
      x.addEventListener("transitionend", once);
      setTimeout(once, ms + 80);
    }
    function turn(dir) {
      var j = wrap(c, c.at + dir), w = width(), shown = !peek.hidden && peek._dsAt === j;
      el.classList.remove("is-dragging");
      if (reduced()) { c.img.style.transform = ""; settle(c); show(c, j); return; }
      el.classList.add("is-sliding");
      c.img.style.transform = "translateX(" + -dir * w + "px)";
      if (shown) peek.style.transform = "translateX(0)";
      after(c.img, function () {
        if (!c.isOpen) return;
        // under its neighbour, which stays until the photo is drawn
        el.classList.add("is-dragging");
        el.classList.remove("is-sliding");
        c.img.style.transform = "";
        c.peekWait = shown;
        if (!shown) settle(c);
        show(c, j);
        requestAnimationFrame(function () { if (!c.peekWait && !c.drag) el.classList.remove("is-dragging"); });
      });
    }
    function reset() {
      t = c.drag = null;
      back();
    }
    el.addEventListener("touchstart", function (e) {
      t = c.drag = null;
      if (!c.isOpen || e.touches.length !== 1 || e.target.closest(".viewer-bar, .viewer-btn")) return;
      if (el.classList.contains("is-sliding")) return;
      if (window.visualViewport && window.visualViewport.scale > 1.01) return;
      t = c.drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, dy: 0, axis: "", at: Date.now() };
    }, { passive: true });
    el.addEventListener("touchmove", function (e) {
      if (!t) return;
      if (e.touches.length !== 1) { reset(); return; }
      var dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
      if (!t.axis) {
        if (Math.abs(dx) < START && Math.abs(dy) < START) return;
        t.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (c.peekWait) { c.img.classList.remove("is-loading"); settle(c); }
        el.classList.add("is-dragging");
      }
      t.dx = dx;
      t.dy = dy;
      if (t.axis === "x") { drag(dx); return; }
      var down = Math.max(0, dy);
      c.img.style.transform = "translateY(" + down + "px)";
      c.veil.style.opacity = String(Math.max(0.35, 1 - down / Math.max(1, el.clientHeight) * 1.6));
    }, { passive: true });
    el.addEventListener("touchend", function () {
      if (!t) return;
      var s = t, far = Math.abs(s.dx);
      t = c.drag = null;
      var flick = far > START * 2 && far / Math.max(1, Date.now() - s.at) > FLICK;
      if (s.axis === "x" && c.items.length > 1 && (far > SWIPE || flick)) turn(s.dx < 0 ? 1 : -1);
      else if (s.axis === "y" && s.dy > DROP) { back(); shut(c); }
      else back();
    });
    el.addEventListener("touchcancel", reset);
  }

  function viewer(holder, items, opts) {
    opts = opts || {};
    var el = _.find(holder) || document.querySelector("body > .viewer");
    if (!el) { el = make("div", "viewer", document.body); el.hidden = true; el._dsBuilt = true; }
    var c = setup(el);
    if (open && open !== c) shut(open);
    c.items = [].slice.call(items || []);
    c.opts = opts;
    c.cache = {};
    c.ready = {};
    c.named = c.items.some(function (x) { return !!plain(known(x).caption); });
    c.linked = c.items.some(function (x) { return linksOf(known(x)).length > 0 || actionsOf(known(x)).length > 0; });
    if (!c.items.length) return c.handle;
    var from = opts.from || document.activeElement;
    if (!c.isOpen) c.before = from;
    // the theme of what opened it (the showcase has one per column)
    if (el._dsBuilt) {
      var th = from && from.closest ? from.closest("[data-theme]") : null;
      if (th && th !== document.documentElement) el.setAttribute("data-theme", th.getAttribute("data-theme"));
      else el.removeAttribute("data-theme");
    }
    el.setAttribute("aria-label", opts.label || words().label);
    if (!c.isOpen) {
      c.isOpen = c.handle.isOpen = true;
      open = c;
      el.hidden = false;
      el.classList.add("is-open");
      c.layer = _.layer(c.layer || { el: el, close: function () { shut(c); } });
    }
    lines(c);
    room(c);
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(function () { if (open === c) room(c); });
    show(c, opts.start || 0);
    el.focus({ preventScroll: true });
    return c.handle;
  }

  // before the page's own keys, while the viewer is the top layer (a window of ds.confirm over it keeps its keys)
  document.documentElement.addEventListener("keydown", function (e) {
    var c = open;
    if (!c || e.defaultPrevented || _.top() !== c.layer) return;
    // in a field of the app's bar (Selecta's note), the keys belong to the field
    if (e.target && e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      if (c.items.length > 1) { e.preventDefault(); c.peekWait = false; show(c, c.at + (e.key === "ArrowRight" ? 1 : -1)); }
    }
  }, true);

  function linkItem(a) {
    var im = a.querySelector("img");
    return { src: a.getAttribute("data-src") || a.href || (im && (im.currentSrc || im.src)) || "",
      srcset: a.getAttribute("data-srcset") || "", sizes: a.getAttribute("data-sizes") || "",
      alt: (im && im.getAttribute("alt")) || a.getAttribute("aria-label") || "", caption: a.getAttribute("data-caption") || "",
      thumb: im ? im.currentSrc || im.src : "", el: a, links: dataLinks(a) };
  }
  function dataLinks(a) {
    var v = a.getAttribute("data-links");
    if (!v) return [];
    try { v = JSON.parse(v); } catch (e) { return []; }
    return Array.isArray(v) ? v : [];
  }
  function clicker(box, o) {
    return function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      // the tile's cross removes it, never opens it (9.0.5)
      if (e.target.closest && e.target.closest(".tile-remove")) return;
      var sel = o.item || "a[href]", a = e.target.closest ? e.target.closest(sel) : null;
      if (!a || !box.contains(a)) return;
      var all = [].filter.call(box.querySelectorAll(sel), function (x) { return x.getClientRects().length > 0; }), at = all.indexOf(a);
      if (at < 0) return;
      e.preventDefault();
      // what a tile cannot say in its attributes (actions, links worked out at the click), the app says here (Studio, 9.0.3)
      var items = all.map(function (x, i) { var it = linkItem(x); return o.fields ? Object.assign(it, known(o.fields(x, i))) : it; });
      viewer(o.el || null, items, { start: at, from: a, label: o.label, onChange: o.onChange, onClose: o.onClose });
    };
  }
  function bind(box, o) {
    box = _.find(box);
    if (!box) return null;
    o = Object.assign({ item: box.getAttribute("data-viewer") || "", label: box.getAttribute("data-viewer-label") || "" }, o);
    var fn = clicker(box, o);
    box._dsViewerBound = true;
    box.addEventListener("click", fn);
    return { unbind: function () { box.removeEventListener("click", fn); box._dsViewerBound = false; } };
  }
  document.addEventListener("click", function (e) {
    var box = e.target.closest ? e.target.closest("[data-viewer]") : null;
    if (!box || box._dsViewerBound) return;
    clicker(box, { item: box.getAttribute("data-viewer") || "", label: box.getAttribute("data-viewer-label") || "" })(e);
  });

  // put in again decoded, so that a page drawn again does not blank its photos (« Pk ça clignote », Studio, 7.5.1)
  var painted = new Set();
  // a srcset of its own for the small photo, so that a phone's screen gets it sharp without the big one (Studio, 9.0.3)
  function photo(src, x, wide) {
    var img = _.el("img"), set = x.thumbSrcset || "", key = src + " " + set;
    img.alt = "";
    if (painted.has(key)) img.decoding = "sync";
    else {
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("load", function () { painted.add(key); }, { once: true });
    }
    if (set) { img.sizes = x.thumbSizes || wide; img.srcset = set; }
    img.src = src;
    return img;
  }
  // what the viewer opens: the big photo, its own srcset, and the small one already shown to wait with
  function opened(y, img, caption) {
    return { src: y.src || y.thumb, srcset: y.srcset || "", sizes: y.sizes || "", thumb: (img && img.currentSrc) || y.thumb || "", alt: y.alt || "",
      caption: caption, links: y.links, link: y.link, actions: y.actions };
  }

  function thumb(items, o) {
    o = o || {};
    var list = [].filter.call(items || [], function (x) { return x && (x.thumb || x.src); });
    if (!list.length) {
      var none = _.el("span", "row-thumb is-empty");
      none.setAttribute("aria-hidden", "true");
      return none;
    }
    var w = words(), b = _.el("button", "row-thumb" + (list[0].video ? " is-video" : ""));
    b.type = "button";
    b.setAttribute("aria-label", (list.length > 1 ? w.many.replace("{n}", list.length) : w.one) + (o.label ? " · " + o.label : ""));
    var first = photo(list[0].thumb || list[0].src, list[0], "48px");
    b.appendChild(first);
    if (list.length > 1) { var n = _.el("span", "row-thumb-n"); n.textContent = String(list.length); b.appendChild(n); }
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      viewer(null, list.map(function (x, i) { return opened(x, i ? null : first, o.caption || ""); }), { start: 0, from: b, label: o.label });
    });
    return b;
  }

  // another year on a line of its own: « 24 août 2025 » ran over its neighbours' dates (Studio, 9.0.2)
  function day(d) {
    var full = window.ds.date(d, "day"), short = window.ds.date(d, "day", { year: false }), fig = _.el("span", "thumb-strip-fig is-date", [_.el("span", "", short)]);
    if (full !== short && full.indexOf(short) === 0) fig.append(_.el("span", "", full.slice(short.length).trim()));
    else if (full !== short) fig.firstChild.textContent = full;
    return fig;
  }
  function strip(items, o) {
    o = o || {};
    var list = [].slice.call(items || []), w = words(), shown = [], at = [], imgs = [];
    list.forEach(function (x, i) { if (x && (x.thumb || x.src)) { at[i] = shown.length; shown.push(x); } });
    var box = _.el("ol", "thumb-strip");
    if (o.label) box.setAttribute("aria-label", o.label);
    list.forEach(function (x, i) {
      x = x || {};
      var li = _.el("li", (x.tone ? "is-" + x.tone : "") + (x.best ? " is-best" : "")), has = at[i] != null;
      var tile = _.el(has ? "button" : "span", "thumb-strip-photo" + (x.video ? " is-video" : "") + (has ? "" : " is-empty"));
      if (has) {
        tile.type = "button";
        tile.setAttribute("aria-label", w.one + (x.label ? " · " + x.label : ""));
        tile.appendChild(imgs[at[i]] = photo(x.thumb || x.src, x, "56px"));
        tile.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          viewer(null, shown.map(function (y, j) { return opened(y, imgs[j], y.caption || o.caption || ""); }), { start: at[i], from: tile, label: o.label });
        });
      } else tile.setAttribute("aria-hidden", "true");
      li.appendChild(tile);
      if (x.date != null) li.appendChild(day(x.date));
      else if (x.figure != null) {
        var fig = _.el("span", "thumb-strip-fig");
        [].concat(x.figure).forEach(function (n) { if (n != null) fig.append(n); });
        li.appendChild(fig);
      }
      box.appendChild(li);
    });
    return box;
  }

  viewer.bind = bind;
  viewer.thumb = thumb;
  viewer.strip = strip;
  viewer.close = function () { if (open) shut(open); };
  viewer.update = function (fields) { if (open) update(open, fields); };
  window.ds = window.ds || {};
  window.ds.viewer = viewer;
})();
