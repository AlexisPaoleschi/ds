// The showcase demos of the photo pieces (index.html): what makes them move.
// The photos of the grid, the viewer, a post and the stories are drawn here, landscapes in gradients, so that every shape
// a camera gives can be shown (3:2, 2:3, 9:16…): the same on every visit, each column its own copy. The covers, a card's
// cover and the photo kit take real photos (demos/photos).
(function () {
  "use strict";
  // the same made-up landscapes on every visit: a seeded draw
  function rnd(n) { var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  // sky top, sky at the horizon, sun, then the hills from the furthest to the nearest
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
  // the grid's photos: every shape a camera gives, and what one would write under them
  var SHAPES = [[3, 2], [2, 3], [4, 5], [16, 9], [1, 1], [3, 4], [3, 2], [2, 3], [4, 3], [9, 16], [3, 2], [4, 5], [1, 1], [3, 2]];
  var CAPTIONS = ["L’aube sur les collines", "Le col au matin", "Brume dans la vallée", "Fin d’après-midi", "L’heure dorée", "Le dernier rayon",
    "Crépuscule", "Nuit claire", "Le lac au réveil", "La crête", "Vent d’ouest", "Les trois sommets", "Soleil bas", "Retour au village"];

  function column(col, n) {
    var theme = col.getAttribute("data-theme");
    // the grid: links to the large photos, opened in the viewer by data-viewer, laid out by ds.photogrid
    var grid = col.querySelector('[data-photo="grid"]');
    grid.innerHTML = SHAPES.map(function (s, i) {
      var w = 300, h = Math.round(300 * s[1] / s[0]);
      // the first photo's post, as a link out (data-links, 9.0.0)
      return '<a href="' + scene(i + 2, w * 5, h * 5) + '" data-caption="' + CAPTIONS[i] + '"' + (i ? "" : ' data-links=\'[{"href":"https://example.com/p/aube","out":true}]\'') + '><img src="' + scene(i + 2, w, h) + '" width="' + w + '" height="' + h +
        '" alt="' + CAPTIONS[i] + '" loading="lazy"></a>';
    }).join("");
    // a showcase column is narrower than a page: a smaller first size keeps two columns on a phone
    ds.photogrid(grid, { sizes: [120, 140, 190, 240, 300], size: 120, key: "ds-demo-zoom-" + theme, slider: col.querySelector('[data-photo="zoom"]') });
    // the viewer from code: six photos of a trip, the fourth asked for when it is needed (a second of spinner); the first
    // with its post and a page of the app, the third with its post only (links, 9.0.0)
    var seen = col.querySelector('[data-photo="seen"]'), items = [0, 1, 2, 3, 4, 5].map(function (i) {
      var it = { src: scene(20 + i, 1500, i % 3 === 1 ? 2000 : 1000), alt: "Sénégal 2027, photo " + (i + 1), caption: i % 2 ? "" : "Saly, la lagune · jour " + (i / 2 + 1) };
      if (i === 0) it.links = [{ href: "https://example.com/p/saly-1", out: true }, { href: "#photokit-demo-" + theme, text: "Recevoir des photos" }];
      if (i === 2) it.link = { href: "https://example.com/p/saly-3" };
      return i === 3 ? function () { return new Promise(function (ok) { setTimeout(function () { ok(it); }, 1000); }); } : it;
    });
    // the photos of a post at the head of its row (ds.viewer.thumb): a series of five, a video's cover, a post without a photo
    // in a judged row (ul.rows.is-scored): its figures (likes, comments, shares, views) and its verdict, the likes it
    // comes from under its ratio (8.10.0)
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
    // a day of four stories (ds.viewer.strip): each one's views, the colour of its verdict, the best one in gold, a video, a
    // story whose photo the server never kept
    var DAY = [[412, "mid"], [1433, "good", true], [301, "bad", false, true], [655, "mid", false, false, true]];
    col.querySelector('[data-photo="strip"]').appendChild(ds.viewer.strip(DAY.map(function (d, i) {
      return d[4] ? { figure: ds.number(d[0]), tone: d[1] } : { thumb: scene(70 + i, 90, 160), src: scene(70 + i, 900, 1600), video: !!d[3], tone: d[1], best: !!d[2],
        figure: ds.number(d[0]), label: "Story " + (i + 1) + ", " + ds.count(d[0], "vue"), caption: "Story " + (i + 1) + " · " + ds.count(d[0], "vue") };
    }), { label: "Stories du 25 nov." }));
    col.querySelector('[data-photo="open"]').addEventListener("click", function (e) {
      ds.viewer(null, items, { start: 0, label: "Sénégal 2027", from: e.currentTarget,
        onChange: function (i) { seen.textContent = "Photo " + (i + 1) + " sur " + items.length + " montrée."; },
        onClose: function (i) { seen.textContent = "Fermée sur la photo " + (i + 1) + "."; } });
    });
  }
  // a cover whose signed addresses lapse: ds.images.renew asks demos/image-urls.json, as an app asks its server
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
