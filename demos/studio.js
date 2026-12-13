// The showcase demos of Studio's components (index.html): what makes them move.
// A photographer's agenda and figures, made up but drawn around today, the same in both columns.
(function () {
  "use strict";
  var today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  function num(key) { return Math.round(Date.parse(key + "T12:00:00Z") / 864e5); }
  function key(n) { return new Date(n * 864e5 + 432e5).toISOString().slice(0, 10); }
  function addDays(k, n) { return key(num(k) + n); }
  // the same made-up figures on every visit: a seeded draw
  function rnd(n) { var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }
  // the day n days from today
  function day(n) { return new Date((num(today) + n) * 864e5 + 432e5).toISOString().slice(0, 10); }
  function pick(list, n) { return list[Math.floor(rnd(n) * list.length)]; }
  function each(name, fn) { document.querySelectorAll('[data-studio="' + name + '"]').forEach(fn); }
  function node(name, cls, text) { var e = document.createElement(name); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* the agenda: publications and tasks (a square, filled once out), appointments and shootings (a bar), sport */
  var NETS = [["IG", "--c-rouge", "Instagram"], ["P", "--c-bleu", "Patreon"], ["X", "--c-emeraude", "X"], ["BS", "--c-ciel", "Bluesky"], ["NL", "--c-ambre", "Newsletter"]];
  var MODELS = ["Irina", "Léa", "Rebecca", "Maëlle", "Anouk", "Inès", "Zoé", "Clémence"];
  var KINDS = ["Série", "Preview", "Story", "Vidéo", "Making-of", "Set complet"];
  var PLACES = ["Lyon · Hôtel Le Royal", "Studio de la Croix-Rousse", "Annecy · bord du lac", "Paris · Le Marais"];
  var cache = {};
  function itemsOn(k) {
    if (cache[k]) return cache[k];
    var n = num(k), d = n - num(today), out = [], count = Math.floor(rnd(n) * 4) + (d === 0 ? 4 : 0);
    for (var i = 0; i < count; i++) {
      var net = pick(NETS, n * 7 + i), model = pick(MODELS, n * 5 + i), kind = pick(KINDS, n * 3 + i);
      var past = d < 0 || (d === 0 && i % 2 === 0), done = past && (d === 0 || rnd(n * 13 + i) > 0.18);
      out.push({ title: kind + " " + model, color: net[1], codes: [{ text: net[0], color: net[1], title: net[2] }], open: !done, done: done && d < 0,
        late: past && !done, lateText: "pas publié", time: done ? String(9 + Math.floor(rnd(n + i) * 11)).padStart(2, "0") + "h" + (rnd(n * 2 + i) > 0.5 ? "30" : "00") : null,
        note: net[2] + " · " + kind + " " + model });
    }
    out.sort(function (a, b) { return (a.time || "99") < (b.time || "99") ? -1 : 1; });
    if (rnd(n * 11) > 0.7 || d === 0) out.push({ title: "Shooting " + pick(MODELS, n * 17), mark: "thick", color: "--c-vert", time: "10h00", place: pick(PLACES, n) });
    if ((n % 7 === 1 || n % 7 === 4) && d < 30) out.push({ title: "Pilates", mark: "bar", color: "--c-rouge", time: "18h30" });
    if (rnd(n * 19) > 0.82) out.push({ title: "Rendez-vous " + pick(["imprimeur", "comptable", "galerie Regard"], n), mark: "bar", color: "--c-bleu", time: "14h00", place: "Lyon" });
    if (rnd(n * 23) > 0.86) out.push({ title: "Shooting Katline · " + pick(MODELS, n * 29), mark: "thick", color: "--c-rose", time: "09h30", place: pick(PLACES, n + 1) });
    // a grouped line with its count (Studio's tasks of a day), and a busy day whose cell cannot hold everything (« +N »)
    if (d === 2) out.push({ title: "Tâches", count: 3, color: "--c-violet", codes: [{ text: "IG", color: "--c-rose", title: "Instagram" }] });
    if (d === 3) for (var j = 0; j < 9; j++) out.push({ title: "Post " + pick(MODELS, n + j), color: pick(NETS, j)[1], codes: [{ text: pick(NETS, j)[0], color: pick(NETS, j)[1], title: pick(NETS, j)[2] }] });
    // the publications first, then the agenda in the order of its hours
    var bars = out.filter(function (it) { return it.mark; }).sort(function (a, b) { return a.time < b.time ? -1 : 1; });
    // what runs over several days (a stay, a trip): one bar across them in the month
    var runs = [["Paris avec Jules", 2, 4, "--c-bleu"], ["Berlin", 9, 13, "--c-rose"]].filter(function (r) { return d >= r[1] && d <= r[2]; })
      .map(function (r) { return { title: r[0], mark: "bar", color: r[3], span: { from: day(r[1]), to: day(r[2]) } }; });
    return (cache[k] = runs.concat(out.filter(function (it) { return !it.mark; }), bars));
  }
  // the day's panel as Studio draws it: what went out, what is still to publish, then the agenda
  function panel(k, items) {
    var bar = function (it) { return it.mark === "bar" || it.mark === "thick"; };
    var groups = [["Publié", "check", function (it) { return !bar(it) && !it.open; }], [k < today ? "Pas publié" : "À publier", "send", function (it) { return !bar(it) && it.open; }],
      ["Agenda", "cal", bar]];
    var out = [];
    groups.forEach(function (g) {
      var xs = items.filter(g[2]);
      if (!xs.length) return;
      var h = node("h4", "sect"), ul = node("ul", "rows");
      h.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-' + g[1] + '"/></svg>';
      h.append(g[0]);
      xs.forEach(function (it) { ul.append(ds.calendar.row(it)); });
      out.push(h, ul);
    });
    return out.length ? out : node("p", "empty-note", "Rien ce jour-là.");
  }
  each("calendar", function (holder) { ds.calendar(holder, { items: itemsOn, panel: panel, years: [2015, +today.slice(0, 4) + 2] }); });

  /* followers: a curve of 90 days, from one figure to another, with its ups and downs; the period selector */
  each("line", function (holder) {
    var from = +holder.dataset.from, to = +holder.dataset.to, pts = [];
    // the last figure is the tile's: the days before stay under it
    for (var i = 0; i < 90; i++) pts.push({ x: addDays(today, i - 89), v: Math.min(to, Math.round(from + (to - from) * i / 89 + (rnd(from + i) - 0.5) * (to - from) * 0.12)) });
    pts[89].v = to;
    ds.chart.line(holder, pts);
  });
  /* a share's price over a year, tall: its cost price, the months it was bought, the day and price under the finger */
  each("price", function (holder) {
    var pts = [], v = 5.1, marks = [];
    for (var i = 0; i < 250; i++) {
      v = Math.max(4, v * (1 + (rnd(i + 7) - 0.47) * 0.02));
      pts.push({ x: addDays(today, Math.round((i - 249) * 1.45)), v: Math.round(v * 1000) / 1000 });
      if (i % 21 === 5) marks.push({ x: pts[i].x, label: "achat de 80 parts" });
    }
    ds.chart.line(holder, pts, { tall: true, area: true, hover: true, marks: marks, ref: { v: 5.56, label: "prix de revient 5,56€" },
      format: function (x) { return ds.number(x, 3) + "€"; } });
  });
  /* a share's price over its last five sessions, every 15 minutes from 9:00 to 17:30 (Paris time, its offset that day):
     its days under the curve, the day and time under the finger (8.17.0) */
  each("price-week", function (holder) {
    var pts = [], v = 6.2, days = [];
    for (var n = -1; days.length < 5; n--) { var k = addDays(today, n), wd = new Date(k + "T12:00:00Z").getUTCDay(); if (wd > 0 && wd < 6) days.unshift(k); }
    days.forEach(function (k, d) {
      var off = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", timeZoneName: "longOffset" }).formatToParts(new Date(k + "T12:00:00Z"))
        .filter(function (p) { return p.type === "timeZoneName"; })[0].value.replace("GMT", "") || "+00:00";
      for (var i = 0; i < 35; i++) {
        v = Math.max(5, v * (1 + (rnd(d * 35 + i + 3) - 0.49) * 0.004));
        pts.push({ x: k + "T" + String(9 + Math.floor(i / 4)).padStart(2, "0") + ":" + String(i % 4 * 15).padStart(2, "0") + off, v: Math.round(v * 1000) / 1000 });
      }
    });
    ds.chart.line(holder, pts, { tall: true, area: true, hover: true, format: function (x) { return ds.number(x, 3) + "€"; } });
  });
  // a month's balance (Bank's bills account): as it was up to today, then as it should go, each thing to come a dot
  // (a month around today, two weeks before it and two after, so that today is never the last day: on the last day of a
  // month the calendar month had nothing ahead, and the « aujourd’hui » rule did not show)
  each("ahead", function (holder) {
    var v = 7400, pts = [], marks = [];
    var out = { 2: 300, 4: 1040, 5: 400, 6: 2194, 9: 83, 10: 100, 14: 6, 22: 24, 26: 544, 28: 60, 30: 16 };
    for (var i = -14; i <= 15; i++) {
      var k = addDays(today, i), d = +k.slice(8);
      if (out[d]) { v -= out[d]; if (k > today) marks.push({ x: k, label: "≈ " + ds.date(k, "day") + " · −" + out[d] + "€" }); }
      pts.push({ x: k, v: v });
    }
    ds.chart.line(holder, pts, { tall: true, area: true, hover: true, now: today, nowLabel: "aujourd’hui", marks: marks,
      ref: { v: 100, label: "marge 100€" }, format: function (x) { return ds.number(x) + "€"; } });
  });
  var SPANS = [[30, "30 jours"], [90, "90 jours"], [365, "1 an"], [0, "Tout"]];
  // a period: the period selector, in the title's place for it (on the right)
  // a form in its window (.sheet): of its one size, its buttons at the bottom, the room above them
  each("formopen", function (btn) {
    var card = btn.closest(".card"), s = ds.sheet(card.querySelector('[data-studio="formsheet"]'));
    btn.addEventListener("click", function () { s.open(btn); });
    card.querySelectorAll('[data-studio="formclose"]').forEach(function (b) { b.addEventListener("click", function () { s.close(); }); });
  });
  // a short form in its window (.sheet.is-fit): as tall as its fields and buttons
  each("fitopen", function (btn) {
    var card = btn.closest(".card"), s = ds.sheet(card.querySelector('[data-studio="fitsheet"]'));
    btn.addEventListener("click", function () { s.open(btn); });
    card.querySelectorAll('[data-studio="fitclose"]').forEach(function (b) { b.addEventListener("click", function () { s.close(); }); });
  });
  /* a list in its window (.sheet.is-list): a model's posts, 24 on Patreon, 3 on X, 1 on Bluesky; the window keeps its
     height from one network to the other, its head stays while the list scrolls */
  each("listopen", function (btn) {
    var card = btn.closest(".card"), el = card.querySelector('[data-studio="listsheet"]'), rows = card.querySelector('[data-studio="listrows"]');
    var counts = { patreon: 24, x: 3, bluesky: 1, instagram: 0 }, s = ds.sheet(el);
    function draw(net) {
      var items = [];
      // on X, a post planned, not out yet: its line on top, its verdict still to come
      if (net === "x") {
        var plan = node("li"), pt = node("span", "row-title", "La série d’hiver · Irina");
        pt.append(node("small", null, ds.date(addDays(today, 5), "row")));
        plan.append(pt, ds.verdict(null, null, { words: true, text: "Prévu", note: "dans 5j", title: "prévu le " + ds.date(addDays(today, 5), { day: "numeric", month: "long" }) }));
        items.push(plan);
      }
      for (var i = 0; i < counts[net]; i++) {
        var li = node("li"), t = node("span", "row-title", pick(KINDS, i + net.length) + " · Irina");
        t.append(node("small", null, ds.date(addDays(today, -i * 9 - 2), { day: "numeric", month: "short", year: "numeric" })));
        // its ratio, and under it the figure it comes from (8.10.0): a usual post has 1 240 likes
        var r = 0.4 + rnd(i + 3) * 2;
        li.append(t, ds.verdict(null, r, { words: true, note: ds.count(Math.round(r * 1240), "like") }));
        items.push(li);
      }
      if (!items.length) items.push(node("li", "empty-note", "Aucun post Instagram pour l’instant."));
      rows.replaceChildren.apply(rows, items);
      el.querySelector(".sheet-list").scrollTop = 0;
    }
    card.querySelector('[data-studio="listnets"]').replaceWith(ds.periodPick(null, [["patreon", "Patreon · 24"], ["x", "X · 3"], ["bluesky", "Bluesky · 1"], ["instagram", "Instagram · 0"]],
      { value: "patreon", label: "Réseau", tabs: true, onPick: draw }));
    draw("patreon");
    btn.addEventListener("click", function (e) { s.open(e.currentTarget); });
  });
  /* the directory (9.0.0): seventy made-up people, sorted, accents aside, one starting with a figure; a search narrows it */
  var FIRST = ["Adèle", "Alice", "Anouk", "Bérénice", "Camille", "Capucine", "Chloé", "Clémence", "Daphné", "Élodie", "Émilie", "Eva", "Fanny", "Gabrielle",
    "Hélène", "Inès", "Irina", "Jade", "Juliette", "Kenza", "Léa", "Louise", "Maëlle", "Manon", "Nina", "Noémie", "Océane", "Pauline", "Quitterie", "Rebecca",
    "Romane", "Salomé", "Sarah", "Théa", "Ursula", "Valentine", "Victoire", "Wendy", "Xénia", "Yasmine", "Zoé"];
  var LAST = ["Bernard", "Durand", "Garnier", "Lefèvre", "Martin", "Moreau", "Petit", "Roux"];
  var people = FIRST.map(function (f, i) { return f + " " + LAST[i % LAST.length]; }).concat(FIRST.slice(0, 28).map(function (f, i) { return f + " " + LAST[(i + 3) % LAST.length]; }), ["2B Studio"]);
  people.sort(function (x, y) { return /^[^a-z]/i.test(ds.text.fold(x)) - /^[^a-z]/i.test(ds.text.fold(y)) || ds.text.compare(x, y); });
  each("annuaire", function (list) {
    var q = list.parentNode.querySelector('[data-studio="annq"]');
    function fill() {
      var shown = people.filter(function (n) { return ds.text.matches(n, q.value); });
      list.replaceChildren.apply(list, shown.map(function (n, i) {
        var li = node("li"), t = node("span", "row-title", n);
        t.append(node("small", null, pick(["Modèle", "Photographe", "Maquilleuse", "Assistante"], i + n.length)));
        li.append(t, node("span", "row-date", ds.count(1 + Math.floor(rnd(i + n.length) * 9), "séance")));
        return li;
      }));
      ds.alphabet(list);
    }
    q.addEventListener("input", fill);
    fill();
  });
  /* tiles that filter, pressed in turn (9.0.0), and a search whose list stays hidden while it has nothing to show */
  each("toggles", function (tiles) {
    tiles.addEventListener("click", function (e) {
      var b = e.target.closest("button.row-link[aria-pressed]");
      if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
    });
  });
  each("previewq", function (holder) {
    ds.picker(holder, ["Le col au matin", "Making-of à Saly", "Annonce du workshop", "Brume dans la vallée", "L’heure dorée"].map(function (t, i) {
      return { value: "p" + i, label: t, sub: ds.date(ds.day.add(ds.today(), -3 * i - 1), "day") };
    }), { first: [], hideEmpty: true, placeholder: "Chercher un aperçu…", label: "Chercher un aperçu" });
  });
  each("period", function (holder) {
    holder.replaceWith(ds.periodPick(null, SPANS, { value: 90, onPick: function (v) { ds.toast({ type: "info", text: "Période\u00a0: " + SPANS.filter(function (s) { return s[0] === v; })[0][1] }); } }));
  });

  /* revenue: a year of months, net in euros, split between subscriptions and single purchases; the month in progress hatched */
  var months = [];
  for (var m = 11; m >= 0; m--) {
    var d = new Date(Date.parse(today.slice(0, 7) + "-15T12:00:00Z")); d.setUTCMonth(d.getUTCMonth() - m);
    var mk = d.toISOString().slice(0, 7), abo = Math.round(820 + rnd(m + 3) * 420 + (11 - m) * 18), achats = Math.round(rnd(m + 40) * 380);
    if (m === 0) { abo = Math.round(abo * 0.55); achats = Math.round(achats * 0.4); }
    months.push({ key: mk, value: abo + achats, abo: abo, achats: achats, live: m === 0, parts: [{ value: abo, color: "--c-bleu" }, { value: achats, color: "--accent" }] });
  }
  var done = months.filter(function (x) { return !x.live; }), average = done.reduce(function (s, x) { return s + x.value; }, 0) / done.length;
  function money(n) { return ds.money(n, { decimals: 0 }); }
  each("bars", function (holder) {
    var top = node("div"), split = node("div"), chart = node("div");
    split.style.margin = "0 0 var(--s-16)";
    function show(k) {
      var x = months.filter(function (r) { return r.key === k; })[0];
      ds.minitiles(top, [{ label: ds.date(k, "month") + (x.live ? " · en cours" : ""), value: money(x.value), unit: "net" },
        { label: "Moyenne 12 mois", value: money(average), unit: "par mois", note: "sans le mois en cours" }]);
      ds.chart.split(split, [{ label: "Abonnements", value: x.abo, color: "--c-bleu" }, { label: "Achats uniques", value: x.achats, color: "--accent" }], { format: money });
    }
    show(months[11].key);
    // a second account beside it, smaller: both on the scale of the taller (top), so that their bars compare
    var other = months.map(function (x, i) { return { key: x.key, value: Math.round(x.value * (0.45 + 0.02 * (i % 4))), live: x.live }; });
    var shared = Math.max.apply(null, months.concat(other).map(function (x) { return x.value; }));
    var second = node("div");
    second.setAttribute("data-bars", "second");
    ds.chart.bars(chart, months, { color: "--c-bleu", average: average, unit: "€", value: months[11].key, onPick: show, top: shared });
    ds.chart.bars(second, other, { color: "--c-rose", unit: "€", top: shared });
    second.style.marginTop = "var(--s-16)";
    holder.append(top, split, chart, second);
  });

  /* three accounts' balances over four months: one curve each on a fitted scale, a legend that switches them (8.2.0) */
  var accounts = [["courant", "Compte courant", "--c-bleu", 3200, 1400], ["livret", "Livret A", "--c-vert", 21000, 0], ["pro", "Compte pro", "--c-violet", 7400, 2100]];
  var span = 120, start = addDays(today, -(span - 1));
  var balances = accounts.map(function (a, k) {
    return { key: a[0], label: a[1], color: a[2], points: Array.from({ length: span }, function (_, i) {
      var wave = Math.sin((i + k * 9) / 30 * Math.PI * 2);
      return { x: addDays(start, i), v: Math.round(a[3] + a[4] * 0.5 * wave + (k === 1 ? i * 8 : i * 3)) };
    }) };
  });
  each("lines", function (holder) {
    var off = {};
    function draw() {
      ds.chart.lines(holder, balances.filter(function (x) { return !off[x.key]; }), {
        format: function (v) { return ds.money(v, { decimals: 0 }); }, short: function (v) { return ds.number(Math.round(v / 100) / 10, 1).replace(/,0$/, "") + "k€"; },
        keys: balances.map(function (x) { return { key: x.key, label: x.label, color: x.color, value: x.points[span - 1].v, on: !off[x.key] }; }),
        onToggle: function (k) { off[k] = !off[k]; draw(); } });
    }
    draw();
  });

  /* a year of Instagram posts, and the followers gained each week under it */
  var posts = {}, gains = {};
  for (var i = 0; i < 371; i++) {
    var day = addDays(today, -i), r = rnd(i * 31 + 7);
    if (r > 0.52) posts[day] = r > 0.86 ? 2 : 1;
  }
  each("heat", function (holder) {
    var total = 0;
    Object.keys(posts).forEach(function (k) { total += posts[k]; });
    holder.append(ds.minitiles(null, [{ label: "Posts", value: ds.number(total / 53, 1), unit: "par semaine" }, { label: "Abonnés gagnés", value: "+86", unit: "par semaine" }]));
    var box = node("div");
    ds.chart.heat(box, posts, { color: "--c-rouge", legend: ["rien", "1 post", "2 et plus"], note: "sous chaque semaine\u00a0: les abonnés gagnés",
      tip: function (k, n) { return ds.date(k, "day") + " · " + (n ? n + (n > 1 ? " posts" : " post") : "rien"); },
      below: function (ws) { return ws > today ? null : "+" + Math.round(40 + rnd(num(ws)) * 110); } });
    holder.append(box);
  });

  /* rankings: who worked, against the usual post (a verdict), and who brought money (amounts, a bar against the first) */
  each("worked", function (holder) {
    var people = [["Irina", 6, 1.9], ["Léa", 4, 1.5], ["Rebecca", 3, 1.2], ["Maëlle", 5, 1.05], ["Anouk", 2, 0.86], ["Inès", 3, 0.62], ["Clémence", 2, 0.55], ["Zoé", 2, 0.41]];
    // the posts of the period, 48 of them, the best first
    var postsTop = [["Série Irina au lac", "12 oct.", 2.4], ["Preview Léa", "28 sept.", 1.7], ["Making-of Lyon", "3 nov.", 1.1], ["Set complet Inès", "19 oct.", 0.7]];
    for (var k = postsTop.length; k < 48; k++) postsTop.push(["Post " + (k + 1), (k % 28 + 1) + " sept.", Math.round((0.68 - k * 0.01) * 100) / 100]);
    var types = [["Série", 9, 1.3], ["Preview", 7, 1.0], ["Story", 12, 0.7]];
    // a usual post (the study of the tiles: never « Médiane »), then one post against it, the line that compares alone in a colour (8.6.0)
    holder.append(ds.minitiles(null, [{ label: "Likes", value: "1 240", unit: "par post", note: "post habituel, sur 48 posts depuis mars 2026" },
      { label: "Dernier post", value: "1 480", unit: "likes", delta: "+240 par rapport à un post habituel", tone: "good" }]));
    var ranks = node("div", "ranks");
    // a ranking given its whole list cuts it at its first five itself (8.7.0: more without its count), « Tout voir,
    // 8 modèles → » under it opening them all in a list sheet (8.6.0), the verdicts as their ratio (« ×1,9 », 8.9.0)
    var row = function (p) { return { name: p[0], href: "#", sub: p[1] + " posts", value: ds.verdict(null, p[2]) }; };
    var sheet = ds.listSheet({ parent: holder.closest(".theme") });
    ranks.append(
      ds.rank(null, people.map(row), { title: "Par modèle", more: { words: ["modèle", "modèles"], onOpen: function (b) {
        sheet.show({ sub: "Ce qui a marché · Instagram · 90 jours", title: "Par modèle", list: ds.rank(null, people.map(row), { title: ds.count(people.length, "modèle", "modèles") }) }, b);
      } } }),
      // the whole list of posts: ds.rank cuts it itself (ds.cut: five, or the app's own ds.lists.rows, six when there are
      // six), « Tout voir, 48 posts → » under its own column, not at the card's foot where it read as the first one's
      ds.rank(null, postsTop.map(function (p) { return { name: p[0], href: "https://www.instagram.com/", sub: p[1], value: ds.verdict(null, p[2]) }; }), { title: "Par post",
        more: { words: ["post", "posts"], onOpen: function (b) {
          sheet.show({ sub: "Ce qui a marché · Instagram · 90 jours", title: "Par post", list: ds.rank(null, postsTop.map(function (p) { return { name: p[0], sub: p[1], value: ds.verdict(null, p[2]) }; }), { title: ds.count(postsTop.length, "post") }) }, b);
        } } }),
      ds.rank(null, types.map(function (p) { return { name: p[0], sub: p[1] + " posts", value: ds.verdict(null, p[2]) }; }), { title: "Par type de contenu", plain: true }));
    holder.append(ranks);
    // a link elsewhere at the card's foot (.go-links, 8.6.0), under a line that sets it apart from the columns
    var foot = node("div", "go-links"), detail = node("a", "go-link", "Voir le détail");
    detail.href = "#"; detail.append(ds.ico("arrow-right"));
    foot.append(detail);
    holder.append(foot);
  });
  each("earned", function (holder) {
    var people = [["Irina Lozovaya", 14, 1260], ["Rebecca Bagnol", 9, 840], ["Léa", 6, 515], ["Clémence", 4, 290], ["Zoé", 2, 95]];
    var postsTop = [["Série Irina au lac", 8, 620], ["Pack Lyon 2026", 5, 450], ["Vidéo Rebecca", 4, 180]];
    var paid = [["Preview Léa", "28 sept. · 96€ d’abonnements", "+12"], ["Série Irina au lac", "12 oct. · 64€ d’abonnements", "+8"], ["Story Maëlle", "2 nov.", "+3"]];
    holder.append(ds.minitiles(null, [{ label: "Ventes des modèles", value: money(3000), unit: "hors packs et accès" }]));
    var ranks = node("div", "ranks");
    ranks.append(
      ds.rank(null, people.map(function (p) { return { name: p[0], href: "#", sub: p[1] + " ventes", value: money(p[2]), share: p[2] / people[0][2] }; }), { title: "Par modèle" }),
      ds.rank(null, postsTop.map(function (p) { return { name: p[0], href: "https://www.patreon.com/", sub: p[1] + " ventes", value: money(p[2]) }; }), { title: "Par post" }),
      ds.rank(null, paid.map(function (p) { return { name: p[0], sub: p[1], value: p[2] }; }), { title: "Posts qui amènent des payants", note: "30 jours" }));
    holder.append(ranks);
  });
  /* a day of stories: one small bar per story, as tall as its views, and the day against the usual story */
  each("stories", function (holder) {
    var med = 820, days = [];
    for (var i = 0; i < 5; i++) {
      var n = 2 + Math.floor(rnd(i + 90) * 5), vs = [];
      for (var j = 0; j < n; j++) vs.push(Math.round(400 + rnd(i * 10 + j) * 1100));
      days.push({ key: addDays(today, -i), views: vs });
    }
    var top = Math.max.apply(null, days.map(function (x) { return Math.max.apply(null, x.views); }));
    holder.append(ds.minitiles(null, [{ label: "Vues", value: ds.number(med), unit: "par story", note: "story habituelle, sur 214 stories depuis janvier 2026" }]));
    holder.append(ds.rank(null, days.map(function (x) {
      var sum = x.views.reduce(function (s, v) { return s + v; }, 0), figs = node("span");
      figs.style.cssText = "display: inline-flex; align-items: center; gap: var(--s-14)";
      figs.append(ds.chart.spark(null, x.views, { color: "--c-rouge", top: top, tip: function (v) { return ds.number(v) + " vues"; } }),
        node("b", "rank-v", ds.number(Math.round(sum / x.views.length))), ds.verdict(null, sum / x.views.length / med, { words: true }));
      return { name: x.views.length + " stories", sub: ds.date(x.key, "day") + " · " + ds.number(sum) + " vues au total", value: figs };
    }), { title: "Par jour", plain: true }));
  });

  /* the « new version » light, and the device's copy: drawn at once, then the server's answer */
  var lights = [];
  each("version", function (b) { lights.push(ds.version(b, { mine: "2.17.0" })); });
  each("version-new", function (b) { b.addEventListener("click", function () { lights.forEach(function (l) { l.seen("2.18.0"); }); }); });
  var keeps = [];
  each("keep", function (list) { keeps.push(list); });
  function say(t, text) {
    keeps.forEach(function (list) {
      var li = node("li");
      li.append(node("span", "row-date", t), node("span", "row-place", text));
      list.append(li);
    });
  }
  if (keeps.length) {
    var asked = Date.now(), fromCopy = false;
    ds.keep.fresh("ds-showcase-agenda", function () {
      // the server takes its time: the copy has the page drawn by then
      return new Promise(function (ok) { setTimeout(function () { ok({ events: 42 }); }, 1500); });
    }, function (value, how) {
      if (how.copy) { fromCopy = true; say("copie", "Ouverte tout de suite sur la copie de l’appareil, gardée " + ds.ago(how.at) + " : " + value.events + " rendez-vous."); }
      else say("serveur", "À jour " + ds.number((Date.now() - asked) / 1000, 1) + " s plus tard\u00a0; la nouvelle copie est gardée pour la prochaine visite.");
    }).then(function () {
      return ds.keep.ok();
    }).then(function (ok) {
      if (!ok) say("appareil", "Cet appareil ne garde pas de copie\u00a0: la page attend le serveur, comme à une première visite.");
      else if (!fromCopy) say("copie", "Première visite\u00a0: rien sur l’appareil. Rechargez la page pour l’ouvrir sur la copie.");
    });
  }
})();
