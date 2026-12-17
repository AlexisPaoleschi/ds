// landscapes in gradients, so that every shape a camera gives can be shown (3:2, 2:3, 9:16…)
(function () {
  "use strict";
  // the same made-up landscapes on every visit: a seeded draw
  function rnd(n) { var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  var SKIES = [
    ["#2b3a67", "#f7b267", "#ffe8b0", "#8a6f8f", "#5b4a6b", "#2a2238"],
    ["#f6d365", "#fda085", "#fff6d8", "#c8745a", "#9a4f3e", "#5e2e25"],
    ["#0f2027", "#2c5364", "#e8eef5", "#2f5263", "#1d3644", "#0b161c"],
    ["#e6efe9", "#a8c5b5", "#ffffff", "#86aa97", "#5b806d", "#34503f"],
    ["#614385", "#f2a1b5", "#ffd6e0", "#8a5687", "#5d3660", "#2f1d33"],
    ["#ffb88c", "#de6262", "#fff0d1", "#b8573f", "#8a3b2c", "#4f201a"],
    ["#74ebd5", "#acb6e5", "#ffffff", "#6f8fb8", "#46638a", "#22344c"]
  ];
  function scene(n, w, h) {
    var c = SKIES[n % SKIES.length], hills = "";
    for (var k = 0; k < 3; k++) {
      var base = h * (0.56 + 0.13 * k), rise = h * (0.16 - 0.035 * k), d = "M0 " + h + " L0 " + Math.round(base - rise * rnd(n * 31 + k));
      for (var i = 1; i <= 10; i++) d += " L" + Math.round(w * i / 10) + " " + Math.round(base - rise * rnd(n * 31 + k * 7 + i));
      hills += '<path d="' + d + " L" + w + " " + h + ' Z" fill="' + c[3 + k] + '"/>';
    }
    var sx = Math.round(w * (0.2 + 0.6 * rnd(n * 3))), sy = Math.round(h * (0.24 + 0.2 * rnd(n * 5))), sr = Math.round(Math.min(w, h) * (0.06 + 0.04 * rnd(n * 7)));
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
      '<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".7" stop-color="' + c[1] + '"/></linearGradient>' +
      '<radialGradient id="g"><stop offset="0" stop-color="' + c[2] + '" stop-opacity=".7"/><stop offset="1" stop-color="' + c[2] + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#s)"/><circle cx="' + sx + '" cy="' + sy + '" r="' + sr * 4 + '" fill="url(#g)"/>' +
      '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="' + c[2] + '"/>' + hills + "</svg>";
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }
  var SHAPES = [[3, 2], [2, 3], [4, 5], [16, 9], [1, 1], [3, 4], [3, 2], [2, 3], [4, 3], [9, 16], [3, 2], [4, 5], [1, 1], [3, 2]];
  var CAPTIONS = ["L’aube sur les collines", "Le col au matin", "Brume dans la vallée", "Fin d’après-midi", "L’heure dorée", "Le dernier rayon",
    "Crépuscule", "Nuit claire", "Le lac au réveil", "La crête", "Vent d’ouest", "Les trois sommets", "Soleil bas", "Retour au village"];

  function column(col, n) {
    var theme = col.getAttribute("data-theme");
    var grid = col.querySelector('[data-photo="grid"]');
    grid.innerHTML = SHAPES.map(function (s, i) {
      var w = 300, h = Math.round(300 * s[1] / s[0]);
      return '<a href="' + scene(i + 2, w * 5, h * 5) + '" data-caption="' + CAPTIONS[i] + '"' + (i ? "" : ' data-links=\'[{"href":"https://example.com/p/aube","out":true}]\'') + '><img src="' + scene(i + 2, w, h) + '" width="' + w + '" height="' + h +
        '" alt="' + CAPTIONS[i] + '" loading="lazy"></a>';
    }).join("");
    // a showcase column is narrower than a page: a smaller first size keeps two columns on a phone
    ds.photogrid(grid, { sizes: [120, 140, 190, 240, 300], size: 120, key: "ds-demo-zoom-" + theme, slider: col.querySelector('[data-photo="zoom"]') });
    var seen = col.querySelector('[data-photo="seen"]');
    // a drop's photos as Studio's Vérifier: the logos of where each was posted, in green where one never posted should work
    // (10.5.0), nothing otherwise, and its cross
    var drop = col.querySelector('[data-photo="drop"]'), NETS = { patreon: "Patreon", xlogo: "X", bsky: "Bluesky", ig: "Instagram" };
    var names = function (list) { var where = list.map(function (n) { return NETS[n]; }); return where.length > 1 ? where.slice(0, -1).join(", ") + " et " + where[where.length - 1] : where[0]; };
    [["IMG_0412", ["patreon", "xlogo", "ig"]], ["IMG_0413", [], ["patreon", "xlogo"]], ["IMG_0414", ["bsky"]], ["IMG_0415", []]].forEach(function (p, i) {
      var name = p[0], w = 300, h = i % 2 ? 400 : 225, tile = document.createElement("div"), x = document.createElement("button"), good = p[2] || [];
      var said = p[1].length ? "postée sur " + names(p[1]) : "jamais postée" + (good.length ? " · marche sur " + names(good) : "");
      // the whole tile opens it, its logos too, all but its cross
      tile.setAttribute("data-src", scene(30 + i, w * 4, h * 4));
      tile.setAttribute("data-caption", name + ".jpg · " + said);
      tile.innerHTML = '<a href="' + tile.getAttribute("data-src") + '"><img src="' + scene(30 + i, w, h) + '" width="' + w + '" height="' + h + '" alt="' + name + '.jpg"></a>';
      if (p[1].length) {
        var marks = document.createElement("span");
        marks.className = "tile-marks"; marks.setAttribute("role", "img"); marks.setAttribute("aria-label", said.charAt(0).toUpperCase() + said.slice(1));
        p[1].forEach(function (n) { marks.append(ds.ico(n)); });
        tile.append(marks);
      }
      if (good.length) tile.append(ds.h("span", { class: "tile-marks is-good", role: "img", "aria-label": "Marche sur " + names(good) }, good.map(function (n) { return ds.ico(n); })));
      x.type = "button"; x.className = "tile-remove"; x.setAttribute("aria-label", "Retirer " + name + ".jpg"); x.append(ds.ico("close"));
      x.addEventListener("click", function () {
        var at = tile.nextSibling;
        tile.remove();
        ds.toast({ type: "info", text: name + ".jpg retirée", action: { label: "Annuler", run: function () { drop.insertBefore(tile, at && at.parentNode === drop ? at : null); } } });
      });
      tile.append(x);
      drop.append(tile);
    });
    ds.photogrid(drop, { sizes: [140, 190], size: 140, masonry: false });
    // Studio's « Images postées »: the logos, then the day it was posted, and no cross
    var posted = col.querySelector('[data-photo="posted"]');
    if (posted) [["venue-13", ["patreon", "xlogo", "ig"], "14 déc.", "14 décembre"], ["venue-106", ["bsky"], "9 déc.", "9 décembre"], ["venue-255", ["patreon", "xlogo", "bsky", "ig"], "28 nov.", "28 novembre"]].forEach(function (p) {
      var tile = document.createElement("div"), where = p[1].map(function (n) { return NETS[n]; }), src = "demos/photos/" + p[0] + ".jpg";
      var said = "Postée sur " + (where.length > 1 ? where.slice(0, -1).join(", ") + " et " + where[where.length - 1] : where[0]) + ", le " + p[3];
      tile.setAttribute("data-src", src);
      tile.setAttribute("data-caption", p[0] + ".jpg · " + said.charAt(0).toLowerCase() + said.slice(1));
      tile.innerHTML = '<a href="' + src + '"><img src="' + src + '" width="800" height="600" alt="' + p[0] + '.jpg"></a>';
      var marks = ds.h("span", { class: "tile-marks", role: "img", "aria-label": said }, p[1].map(function (n) { return ds.ico(n); }).concat([ds.h("span", { class: "tile-marks-date", text: p[2] })]));
      tile.append(marks);
      posted.append(tile);
    });
    if (posted) ds.photogrid(posted, { sizes: [140, 190], size: 140, masonry: false });
    // what the grid's second photo cannot say in its attributes: posted twice, its figures in the bar's corner, and an action
    ds.viewer.bind(grid, { fields: function (a, i) {
      return i === 1 ? { caption: a.getAttribute("data-caption") + " · postée deux fois", links: [{ href: "https://example.com/x/col", out: true, icon: "i-xlogo", label: "X", text: "10 juil.", title: "Le post sur X" },
        { href: "https://example.com/ig/col", out: true, icon: "i-ig", label: "Instagram", text: "9 juil.", title: "Le post sur Instagram" }, { href: "#posts-demo-" + theme, text: "Ses chiffres", end: true }],
        actions: [wanted(a.getAttribute("data-caption") + " · postée deux fois")] } : null;
    } });
    // the app saves, then tells the viewer what changed on the photo it shows
    function wanted(base) {
      return { text: "C’est voulu", icon: "check", onClick: function (i, it, v) {
        seen.textContent = "Doublon voulu, photo " + (i + 1) + ".";
        v.update({ caption: base + " · voulu", actions: [{ text: "Plus voulu", icon: "undo", onClick: function (j) {
          seen.textContent = "Doublon plus voulu, photo " + (j + 1) + ".";
          v.update({ caption: base, actions: [wanted(base)] });
        } }] });
      } };
    }
    var items = [0, 1, 2, 3, 4, 5].map(function (i) {
      var it = { src: scene(20 + i, 1500, i % 3 === 1 ? 2000 : 1000), alt: "Sénégal 2027, photo " + (i + 1), caption: i % 2 ? "" : "Saly, la lagune · jour " + (i / 2 + 1) };
      if (i === 0) it.links = [{ href: "https://example.com/p/saly-1", out: true }, { href: "#photokit-demo-" + theme, text: "Recevoir des photos" }];
      // a caption too long for a phone's line, never cut: every photo keeps the room of its lines
      if (i === 1) it.caption = "1R6A3860-Modifier · jamais en preview, dans la série « Clair de lune sur la lagune », avec Awa Diop et Léa Martin";
      if (i === 2) it.link = { href: "https://example.com/p/saly-3" };
      // a person's name in the caption, a link to their page in the app
      if (i === 2) it.caption = ["Saly, la lagune · jour 2 · ", { text: "Awa Diop", href: "#posts-demo-" + theme }];
      // a duplicate: the same photo posted twice, its figures in the bar's corner, and the action that says it is wanted
      if (i === 4) {
        it.links = [{ href: "https://example.com/x/saly-5", out: true, icon: "i-xlogo", label: "X", text: "10 juil." },
          { href: "https://example.com/ig/saly-5", out: true, icon: "i-ig", label: "Instagram", text: "9 juil." }, { href: "#posts-demo-" + theme, text: "Ses chiffres", end: true }];
        it.actions = [wanted(it.caption)];
      }
      if (i === 5) {
        it.caption = "Saly, le soir · trois fois";
        // on a phone each post's logo stands for its site's name and day; with no action, its figures on the posts' line
        it.links = [{ href: "https://example.com/x/saly-6", out: true, icon: "i-xlogo", label: "X", text: "12 juil." },
          { href: "https://example.com/ig/saly-6", out: true, icon: "i-ig", label: "Instagram", text: "11 juil." },
          { href: "https://example.com/bsky/saly-6", out: true, icon: "i-bsky", label: "Bluesky", text: "11 juil." }, { href: "#posts-demo-" + theme, text: "Ses chiffres", end: true }];
      }
      return i === 3 ? function () { return new Promise(function (ok) { setTimeout(function () { ok(it); }, 1000); }); } : it;
    });
    var POSTS = [["Le col au matin, dans la brume avant le lever du soleil", "25 nov. · Léa Martin", 5, false, [2314, 79, 55, 14600], 2.1],
      ["Making-of à Saly", "21 nov. · Awa Diop", 1, true, [543, 15, 12, 7500], 0.5], ["Annonce du workshop", "17 nov.", 0, false, [851, 7, 28, 7162], 1.1]];
    function figs(n) {
      return ds._.el("span", "row-figs", [ds._.el("span", "figs", [["heart", "like"], ["chat", "commentaire"], ["send", "partage"], ["eye", "vue"]].map(function (f, i) {
        var fig = ds._.el("span", "fig", [ds.ico(f[0]), ds.compact(n[i])]);
        fig.title = ds.count(n[i], f[1]);
        return fig;
      }))]);
    }
    function photos(k, p) {
      return Array.apply(null, Array(p[2])).map(function (_, i) {
        return { thumb: scene(40 + k * 7 + i, 160, 160), src: scene(40 + k * 7 + i, 1500, 1000), video: !!p[3], link: { href: "https://example.com/p/post-" + (k + 1) } };
      });
    }
    var posts = col.querySelector('[data-photo="posts"]');
    POSTS.forEach(function (p, k) {
      var li = document.createElement("li"), title = ds._.el("span", "row-title", [ds._.el("span", "", p[0]), ds._.el("small", "", p[1])]);
      li.append(ds.viewer.thumb(photos(k, p), { label: p[0], caption: p[0] }), title, figs(p[4]), ds.verdict(null, p[5], { words: true, note: ds.count(p[4][0], "like") }));
      posts.appendChild(li);
    });
    col.querySelectorAll('[data-photo="rank"] > li').forEach(function (li, k) {
      li.querySelector(".rank-n").after(ds.viewer.thumb(photos(k, POSTS[k]), { label: POSTS[k][0], caption: POSTS[k][0] }));
    });
    var DAY = [[412, "mid"], [1433, "good", true], [301, "bad", false, true], [655, "mid", false, false, true]];
    col.querySelector('[data-photo="strip"]').appendChild(ds.viewer.strip(DAY.map(function (d, i) {
      // the small photo in two sizes: a phone's screen takes the sharper one
      return d[4] ? { figure: ds.number(d[0]), tone: d[1] } : { thumb: scene(70 + i, 90, 160), thumbSrcset: scene(70 + i, 90, 160) + " 90w, " + scene(70 + i, 180, 320) + " 180w",
        src: scene(70 + i, 900, 1600), video: !!d[3], tone: d[1], best: !!d[2],
        figure: ds.number(d[0]), label: "Story " + (i + 1) + ", " + ds.count(d[0], "vue"), caption: "Story " + (i + 1) + " · " + ds.count(d[0], "vue") };
    }), { label: "Stories du 25 nov." }));
    col.querySelector('[data-photo="open"]').addEventListener("click", function (e) {
      ds.viewer(null, items, { start: 0, label: "Sénégal 2027", from: e.currentTarget,
        onChange: function (i) { seen.textContent = "Photo " + (i + 1) + " sur " + items.length + " montrée."; },
        onClose: function (i) { seen.textContent = "Fermée sur la photo " + (i + 1) + "."; } });
    });
  }
  function lapse(col) {
    var im = col.querySelector('[data-photo="renew"] img'), said = col.querySelector('[data-photo="renewed"]');
    col.querySelector('[data-photo="lapse"]').addEventListener("click", function () {
      said.textContent = "Adresses expirées : l’image redemande les siennes…";
      im.addEventListener("load", function () { said.textContent = "Adresses renouvelées : " + im.currentSrc.split("/").pop() + "."; }, { once: true });
      im.srcset = "demos/photos/lapsed/card-142.jpg 1120w, demos/photos/lapsed/wide-142.jpg 1920w";
      im.src = "demos/photos/lapsed/wide-142.jpg";
    });
  }
  ds.images.renew({ url: "demos/image-urls.json" });
  document.querySelectorAll("#themes > .theme").forEach(function (col, n) { column(col, n); lapse(col); });
})();
