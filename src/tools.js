/* The tools' behaviours, Bank's and Studio's only, in dist/ds-tools.js, which a page links after ds.js (it uses its
   ds.toast and ds.api, and the core's helpers): ds.drawer(holder, {onChange}) runs a page's filters drawer;
   ds.status(holder, {…}) draws the state of its sources; ds.jobs(holder, jobs) draws the syncs of a settings page;
   ds.busy runs the header's loading wheel; ds.trouble(key, {…}) tells a source that failed, once, with « Réessayer ».
   Their own words follow the page's language, <html lang>: English for "en…", French otherwise. */
(function () {
  "use strict";
  var _ = window.ds._, tag = _.el, el = _.el, ico = window.ds.ico, date = _.date, TZ = "Europe/Paris";
  var WORDS = _.table({
    fr: { openFilters: "Ouvrir les filtres", closeFilters: "Fermer les filtres", filtered: "Un filtre cache des lignes",
          journal: "Journal", run: "Lancer", runNow: " maintenant", started: "Lancé", running: "En cours", allLogs: "Tout sur Render ↗",
          live: "En direct, passage en cours", lastRuns: "Derniers passages", loading: "Chargement…", loaded: "Chargement terminé", failed: "Échec",
          nothing: "Rien d’écrit depuis le démarrage du serveur.", journalOf: function (x) { return "Journal : " + x; },
          levels: { info: "Info", warning: "Attention", error: "Erreur", debug: "Détail" },
          by: { clock: "Horloge", hand: "Lancé à la main", webhook: "Webhook", boot: "Démarrage" },
          shows: { all: "Tout", issues: "Soucis", debug: "Détail" }, show: "Lignes montrées", none: "Rien à montrer avec ce choix.",
          runOn: "en cours", tookIn: function (x) { return "en " + x; }, loose: "Hors passage",
          errors: function (n) { return n + (n > 1 ? " erreurs" : " erreur"); }, warnings: function (n) { return n + (n > 1 ? " attentions" : " attention"); },
          retry: "Réessayer", tryingAgain: "nouvel essai…", stillFailing: "toujours impossible.", upToDate: "à jour",
          jobGood: "dernier passage réussi", jobBad: "dernier passage en erreur", jobRun: "en cours", jobNone: "pas encore passé", jobOff: "en pause",
          settings: "Réglages", settingsOf: function (x) { return "Réglages : " + x; }, advanced: "Avancé", save: "Enregistrer", saved: "Enregistré.",
          wrong: "Une valeur est hors des limites.", edited: function (n) { return n + (n > 1 ? " réglages modifiés, pas encore enregistrés." : " réglage modifié, pas encore enregistré."); } },
    en: { openFilters: "Open the filters", closeFilters: "Close the filters", filtered: "A filter hides some lines",
          journal: "Log", run: "Run", runNow: " now", started: "Started", running: "Running", allLogs: "All on Render ↗",
          live: "Live, running now", lastRuns: "Last runs", loading: "Loading…", loaded: "Loading done", failed: "Failed",
          nothing: "Nothing written since the server started.", journalOf: function (x) { return "Log: " + x; },
          levels: { info: "Info", warning: "Warning", error: "Error", debug: "Detail" },
          by: { clock: "Clock", hand: "Run by hand", webhook: "Webhook", boot: "Start" },
          shows: { all: "All", issues: "Issues", debug: "Detail" }, show: "Lines shown", none: "Nothing to show with this choice.",
          runOn: "running", tookIn: function (x) { return "in " + x; }, loose: "Outside a run",
          errors: function (n) { return n + (n > 1 ? " errors" : " error"); }, warnings: function (n) { return n + (n > 1 ? " warnings" : " warning"); },
          retry: "Try again", tryingAgain: "trying again…", stillFailing: "still failing.", upToDate: "up to date",
          jobGood: "last run fine", jobBad: "last run failed", jobRun: "running", jobNone: "not run yet", jobOff: "paused",
          settings: "Settings", settingsOf: function (x) { return "Settings: " + x; }, advanced: "Advanced", save: "Save", saved: "Saved.",
          wrong: "A value is out of bounds.", edited: function (n) { return n + (n > 1 ? " settings changed, not saved yet." : " setting changed, not saved yet."); } }
  });
  // read when a word is shown, so that a page that changes its language is followed
  function words() { return _.words(WORDS); }
  function toast(o) { return window.ds.toast(o); }
  function api(method, url, body, o) { return window.ds.api(method, url, body, o); }

  /* ds.drawer(holder, {onChange}): the filters' drawer of a page, holder its layout <div class="side-layout"
     data-drawer="name">. Its markup: the edge tab <button class="edgetab" data-drawer-toggle="name">, the layout with its
     .scrim, and a close button with data-drawer-close="name". The name is also the device's key that remembers whether it
     was left open. Escape closes the phone's drawer, which covers the page: opening it moves the focus into it, closing it
     gives the focus back to the tab. Returns {open, set(open), toggle(), mark(on)}: mark(true) puts the gold dot on the tab
     while a filter hides something. A page that draws itself again reads .open in onChange (its markup carries the same
     data- names, and the class is-open when .open). */
  var drawers = {};
  function phone() { return window.matchMedia("(max-width: 768px)").matches; }
  function paint(name) {
    var d = drawers[name], w = words();
    document.querySelectorAll('[data-drawer="' + name + '"]').forEach(function (el) { el.classList.toggle("is-open", d.open); });
    document.querySelectorAll('[data-drawer-toggle="' + name + '"]').forEach(function (tab) {
      // the gold dot on the tab while a filter hides something (mark), saying so when hovered (8.13.1)
      var dot = tab.querySelector(".filter-pip");
      if (d.marked && !dot) { dot = document.createElement("i"); dot.className = "filter-pip"; dot.setAttribute("aria-hidden", "true"); dot.title = w.filtered; tab.appendChild(dot); }
      if (!d.marked && dot) dot.remove();
      tab.setAttribute("aria-expanded", d.open ? "true" : "false");
      tab.setAttribute("aria-label", d.open ? w.closeFilters : w.openFilters);
    });
  }
  function drawer(holder, opts) {
    holder = _.find(holder);
    var name = holder && holder.getAttribute("data-drawer");
    if (!name) return null;
    // called again (a page that draws its layout anew): the same drawer, painted on the new markup
    if (drawers[name]) { if (opts && opts.onChange) drawers[name].onChange = opts.onChange; paint(name); return drawers[name]; }
    var d = drawers[name] = { open: false, onChange: (opts || {}).onChange };
    d.open = _.read(name) === "1";
    // open on a phone, it covers the page: a layer, which Escape closes and Tab stays inside
    var cover = { el: function () { return document.querySelector('[data-drawer="' + name + '"] .side'); }, close: function () { d.set(false); } };
    function covers() { if (d.open && phone()) _.layer(cover); else _.unlayer(cover); }
    d.set = function (open) {
      var was = d.open;
      d.open = !!open;
      _.write(name, d.open ? "1" : "0");
      paint(name);
      covers();
      if (was === d.open) return;
      if (d.onChange) d.onChange(d.open);
      if (!phone()) return;
      var to = d.open ? document.querySelector('[data-drawer="' + name + '"] .side') : document.querySelector('[data-drawer-toggle="' + name + '"]');
      if (to) { if (d.open) to.setAttribute("tabindex", "-1"); to.focus({ preventScroll: true }); }
    };
    d.toggle = function () { d.set(!d.open); };
    d.mark = function (on) { d.marked = !!on; paint(name); };
    paint(name);
    covers();
    return d;
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-drawer-toggle], [data-drawer-close], [data-drawer] > .scrim") : null;
    if (!t) return;
    var name = t.getAttribute("data-drawer-toggle") || t.getAttribute("data-drawer-close") || t.parentNode.getAttribute("data-drawer");
    var d = drawers[name];
    if (!d) return;
    if (t.hasAttribute("data-drawer-toggle")) d.toggle(); else d.set(false);
  });

  /* ds.status(holder, {summary, late, rows, link}) draws the state of a page's sources in holder (its <footer>): one line
     that says it all (summary, a gold dot when late), opening on one row per source,
     rows: [{icon, name, state, every, ok, detail}] — what was read and when (state), how often (every), whether it is on
     time (ok) and, when not, why (detail) — then link: {href, text}. Whether it is open stays across redraws and visits. */
  function status(holder, o) {
    holder = _.find(holder);
    if (!holder) return null;
    o = o || {};
    // called again on the same holder: the same <details>, its rows drawn anew
    var key = "ds-status " + location.pathname, det = holder._dsStatus || tag("details", "status"), summary = tag("summary"), list = tag("ul");
    var again = !!holder._dsStatus;
    holder._dsStatus = det;
    if (!again) det.open = _.read(key, true) === "1";
    summary.append(tag("i", "status-dot" + (o.late ? " is-mid" : "")), o.summary || "");
    (o.rows || []).forEach(function (r) {
      var li = tag("li", r.ok ? "" : "is-late"), sn = tag("span", "status-name"), sw = tag("span", "status-state");
      sn.append(ico(r.icon || "doc"), r.name || "");
      sw.append(ico(r.ok ? "check" : "alert"), r.state || "");
      li.append(sn, sw, tag("span", "status-every", r.every || ""));
      if (r.detail) li.append(tag("span", "status-detail", r.detail));
      list.append(li);
    });
    if (o.link) {
      var last = tag("li", "status-link"), a = tag("a", "", o.link.text);
      a.href = o.link.href;
      last.append(a);
      list.append(last);
    }
    det.replaceChildren(summary, list);
    if (!again) det.addEventListener("toggle", function () { _.write(key, det.open ? "1" : "0", true); });
    if (det.parentNode !== holder) holder.replaceChildren(det);
    return det;
  }


  /* ds.jobs(holder, jobs, {logsLink, reload}) draws a settings page's syncs, one block per job:
     {key, label, state ("run", true, false or null: its dot), when, summary, bad (the summary in red), parts (the lines of
     what the job does, 7.9.0: [{name, every, when, state, on, toggle}], each with its own dot, its rhythm and its last and
     next time, in red when its state is false; toggle(on), a function that gives back a promise, puts its own switch at the
     head of the line, by its name (8.0.0, there since 8.0.1), and a line whose on is false is greyed, its dot said « en pause »). The label is the job's
     name alone: its rhythm starts its when (« Toutes les 5 min · dernier passage il y a 3 min »), as each line's has its
     own. run (a function that starts it and returns a promise; no button without it),
     running, paused, own (a node: its switch; a switch for one of its parts is that part's, 8.0.0: the row of switches,
     subs, is gone)}. « Journal » opens the job's last lines, read from GET /api/jobs/<key>/logs?after=<n>
     every 2 s while it is open and the page seen. logsLink: where all the lines are; reload: what to call once a job was
     started. Call it again with the jobs' new state: the open logs stay.
     The journal (8.4.0, the rules in docs/journaux.md): each line comes in parts, {t, level, text, where, took, run, pass,
     by}: its time (seconds), its level (info, warning, error or debug, written as a word: Info, Attention, Erreur,
     Détail), where it happened below the job (["Alexis", "Posts"]), what happened, how long it took (seconds), and the
     run it belongs to. A run opens with a line whose pass is "start" (by: clock, hand, webhook, boot, or the app's own
     words; its text adds what started it) and closes with "end" (its text the outcome, its took the run's length). The
     runs are blocks, the latest first, each line inside in its order: the latest, one still running and one with a
     warning or an error open, the others folded (what one opens or folds stays so). « Tout », « Soucis », « Détail »
     choose the lines shown: the detail is hidden unless asked, and the choice stays on the device. A line written before
     (only {t, level, text}) is still read: its ✖ and ⚠ give its level, and a « ===== … » line opens a run.
     It draws ds buttons (.btn, .is-act for « Lancer » and an open « Journal », found by [data-job="run"] and
     [data-job="journal"]) and returns holder.
     A job's block has the id « job-<key> »; ds.jobs.open(key) opens its journal as its button does, for a page's address
     that asks for it (/settings#patreon/journal).
     A job's settings (8.5.0): settings, the fields that set it (as ds.fields': [{key, label, help, value, default, min,
     max, unit, group}]), advanced, the technical ones (folded under « Avancé »), and save(edited), its own save, which
     gives back a promise (edited: {key: "typed figure"}). With them, « Réglages » stands before « Journal » and opens the
     fields under the job, as « Journal » opens its lines, with « Enregistrer » and what is typed told beside it; saved,
     the figures stay and « Enregistré. » says so, refused, the server's words in red. While something is typed, the
     fields stay as typed when the jobs are drawn again; otherwise they take the new figures given. A job without them
     is drawn as before. The focus stays on the button or the field it was on when the jobs are drawn again.
     A job of several lines (8.32.0, parts) has no rhythm line of its own: each line says its rhythm and its times, and
     its when is not drawn. A field may name its line (part: the line's key), under whose name it then stands, the
     line's rhythm first by the app's order (« Instagram » : « Toutes les [20] min », then its other figures). */
  var logs = {};
  function logState(key) { return logs[key] || (logs[key] = { open: false, lines: [], last: 0, top: 0, list: null, loaded: false, busy: false, runs: {} }); }
  var SHOW_KEY = "ds-journal-show";
  function shownLevels() { var v = _.read(SHOW_KEY); return v === "issues" || v === "debug" ? v : "all"; }
  // a line's level, one of four: what the app wrote (in English or in French), or for a line written before 8.4.0 its symbol
  function levelOf(x) {
    var l = String(x.level || "").toLowerCase(), text = String(x.text || "");
    if (/^(error|erreur|critical|fatal)$/.test(l) || (!x.pass && text.indexOf("✖") >= 0)) return "error";
    if (/^(warning|warn|attention)$/.test(l) || (!x.pass && text.indexOf("⚠") >= 0)) return "warning";
    if (/^(debug|detail|détail|trace)$/.test(l)) return "debug";
    return "info";
  }
  var TONE = { error: "is-bad", warning: "is-mid", debug: "is-faint", info: "" };
  // how long, in words a person reads: 1,4 s, 23 s, 1 min 2 s, 1 h 5 min
  function took(sec) {
    sec = +sec;
    if (!(sec >= 0)) return "";
    if (sec < 10) return _.intl("NumberFormat", _.english() ? "en-GB" : "fr-FR", { maximumFractionDigits: 1 }).format(sec) + " s";
    sec = Math.round(sec);
    if (sec < 60) return sec + " s";
    if (sec < 3600) return Math.floor(sec / 60) + " min" + (sec % 60 ? " " + (sec % 60) + " s" : "");
    return Math.floor(sec / 3600) + " h" + (Math.floor(sec % 3600 / 60) ? " " + Math.floor(sec % 3600 / 60) + " min" : "");
  }
  function clock(t) { return _.intl("DateTimeFormat", "fr-FR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(date(t)); }
  // one line, in columns: its time, its level in a word (its colour only adds to it), where below the job, what
  // happened, how long it took
  function lineEl(x, w) {
    var lv = levelOf(x), where = Array.isArray(x.where) ? x.where.filter(Boolean).join(" · ") : String(x.where || "");
    return el("div", "log-line" + (TONE[lv] ? " " + TONE[lv] : ""), [
      tag("span", "log-time", clock(x.t)),
      tag("span", "log-level", w.levels[lv]),
      el("span", "log-text", [where ? tag("span", "log-where", where) : null, String(x.text || "").replace(/^\s*[✖⚠✓]\s*/, "")]),
      tag("span", "log-took", x.took != null && x.took !== "" ? took(x.took) : "")]);
  }
  // the lines in runs: a run's lines by its id; a line before 8.4.0 that starts « ===== » opens one, the lines after it
  // without a run going in it; the other lines without a run in blocks of their own, between the runs
  function runsOf(lines) {
    var blocks = [], byId = {}, legacy = null, loose = null;
    lines.forEach(function (x, i) {
      var b;
      if (x.run != null && x.run !== "") {
        b = byId[x.run];
        if (!b) { b = byId[x.run] = { id: "r" + x.run, start: null, end: null, lines: [], t: x.t }; blocks.push(b); }
        legacy = null; loose = null;
      } else if (/^=====/.test(String(x.text || ""))) {
        b = legacy = { id: "l" + x.t + "-" + i, start: { t: x.t, by: "", text: String(x.text).replace(/^=+\s*|\s*=+$/g, "") }, end: null, lines: [], t: x.t, old: true };
        blocks.push(b); loose = null;
        return;
      } else if (legacy) {
        b = legacy;
      } else {
        if (!loose) { loose = { id: "o" + x.t + "-" + i, loose: true, lines: [], t: x.t }; blocks.push(loose); }
        b = loose;
      }
      if (x.pass === "start") b.start = x;
      else if (x.pass === "end") b.end = x;
      else b.lines.push(x);
    });
    blocks.forEach(function (b) {
      b.errors = b.lines.filter(function (x) { return levelOf(x) === "error"; }).length + (b.end && levelOf(b.end) === "error" ? 1 : 0);
      b.warnings = b.lines.filter(function (x) { return levelOf(x) === "warning"; }).length + (b.end && levelOf(b.end) === "warning" ? 1 : 0);
    });
    return blocks.reverse();
  }
  // a run's head: when it started and what started it; then how it ended, how long it took, and its errors and warnings
  function runHead(b, w, running) {
    if (b.loose) return el("summary", "log-run-head", [tag("span", "log-time", clock(b.t)), tag("span", "log-by", w.loose)]);
    var s = b.start || {}, by = w.by[s.by] || s.by || "", said = [by, s.text].filter(Boolean).join(" · ");
    var tone = b.errors ? "is-bad" : b.warnings ? "is-mid" : b.end ? "is-good" : running ? "is-running" : "";
    var dot = tag("i", "sync-dot" + (tone ? " " + tone : ""));
    dot.setAttribute("aria-hidden", "true");
    // how it ended, in grey; its errors and warnings in their colour
    var out = [];
    if (b.end) {
      if (b.end.took != null && b.end.took !== "") out.push(w.tookIn(took(b.end.took)));
      if (b.end.text) out.push(b.end.text);
    } else if (running || !b.old) out.push(w.runOn);
    var sum = tag("span", "log-sum", out.join(" · "));
    [[b.errors, w.errors, "is-bad"], [b.warnings, w.warnings, "is-mid"]].forEach(function (c) {
      if (!c[0]) return;
      if (sum.childNodes.length) sum.append(" · ");
      sum.append(tag("span", c[2], c[1](c[0])));
    });
    return el("summary", "log-run-head", [dot, tag("span", "log-time", clock((b.start && b.start.t) || b.t)), tag("span", "log-by", said), sum]);
  }
  // the journal's lines, drawn again whole when new ones come (at most 800): its runs and the lines the choice shows
  function drawLogs(st, list, running) {
    var w = words(), show = shownLevels(), first = true;
    var keep = function (x) { var lv = levelOf(x); return show === "debug" || (show === "issues" ? lv === "error" || lv === "warning" : lv !== "debug"); };
    var blocks = runsOf(st.lines).filter(function (b) { return show !== "issues" || b.errors || b.warnings; });
    if (!st.lines.length) { list.replaceChildren(tag("p", "log-empty", st.loaded ? w.nothing : w.loading)); return; }
    if (!blocks.length) { list.replaceChildren(tag("p", "log-empty", w.none)); return; }
    list.replaceChildren.apply(list, blocks.map(function (b) {
      var d = tag("details", "fold log-run" + (b.loose ? " is-loose" : "")), rows = b.lines.filter(keep);
      var live = first && !b.end && !b.loose && running;
      d.open = b.id in st.runs ? st.runs[b.id] : (first || live || b.errors > 0 || b.warnings > 0);
      first = false;
      d.addEventListener("toggle", function () { st.runs[b.id] = d.open; });
      d.append(runHead(b, w, live));
      rows.forEach(function (x) { d.append(lineEl(x, w)); });
      return d;
    }));
  }
  function fetchLogs(key) {
    var st = logState(key);
    if (st.busy) return;
    st.busy = true;
    api("GET", "/api/jobs/" + key + "/logs?after=" + st.last).then(function (d) {
      st.busy = false;
      var first = !st.loaded, list = st.list;
      st.loaded = true;
      if (!d.lines.length && !first) return;
      st.lines = st.lines.concat(d.lines).slice(-800);
      if (d.lines.length) st.last = d.last;
      if (!list || !list.isConnected) return;
      var top = list.scrollTop;
      drawLogs(st, list, st.running);
      list.scrollTop = top;
    }).catch(function () { st.busy = false; });
  }
  setInterval(function () {
    if (document.visibilityState !== "visible") return;
    Object.keys(logs).forEach(function (k) { if (logs[k].open) fetchLogs(k); });
  }, 2000);
  // a job's dot in its colour, said in words to a screen reader (a job's, one of its parts')
  function jobDot(state, w, off) {
    var mark = tag("i", "sync-dot" + (off ? "" : state === "run" ? " is-running" : state === true ? " is-good" : state === false ? " is-bad" : ""));
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", off ? w.jobOff : state === "run" ? w.jobRun : state === true ? w.jobGood : state === false ? w.jobBad : w.jobNone);
    return mark;
  }
  // one line of what a job does: its own switch first, right by its name (8.0.1: at the end of a wide line it was too far
  // to tell which line it was), its dot, its name and rhythm, when it ran and runs next
  function jobPart(p, w) {
    var off = p.on === false;
    return el("li", off ? "is-off" : p.state === false ? "is-bad" : "", [
      p.toggle ? window.ds.switch({ label: p.name, on: !off, text: false }, p.toggle) : null, jobDot(p.state, w, off),
      el("span", "job-part-name", [p.name || "", p.every ? tag("span", "job-part-every", " · " + p.every) : null]),
      tag("span", "job-part-when", p.when || "")]);
  }
  /* a job's settings (8.5.0), kept across the jobs' drawings: open or not, the form while it is shown, and what it last
     said (« Enregistré. »), so that a page that draws its jobs again every 30 s keeps what is being typed */
  var sets = {};
  function setState(key) { return sets[key] || (sets[key] = { open: false, form: null, sig: null, said: null, more: false }); }
  function fieldsSig(j) { return JSON.stringify([j.settings || [], j.advanced || []]); }
  // a field that names its line (8.32.0, part: the line's key) stands under that line's name, as the card writes it
  function underLines(fields, parts) {
    var names = {};
    (parts || []).forEach(function (p) { if (p.key) names[p.key] = p.name; });
    return (fields || []).map(function (f) { return f.part && names[f.part] ? Object.assign({}, f, { group: names[f.part] }) : f; });
  }
  function settingsForm(j, w) {
    var ss = setState(j.key), sig = fieldsSig(j);
    // the form as it was: while something is typed, or while the figures given are the same
    if (ss.form && (ss.sig === sig || Object.keys(ss.edited()).length)) return ss.form;
    var form = tag("form", "job-settings"), main = tag("div", "job-settings-fields"), lists = [];
    form.id = "job-" + j.key + "-settings";
    form.noValidate = true;
    form.tabIndex = -1;
    form.setAttribute("aria-label", w.settingsOf(j.label));
    var msg = tag("span", "msg"), save = tag("button", "btn is-save", w.save);
    msg.setAttribute("role", "status");
    save.type = "submit";
    function edited() { return lists.reduce(function (all, f) { return Object.assign(all, f.edited()); }, {}); }
    function wrong() { return lists.reduce(function (n, f) { return n + f.wrong(); }, 0); }
    function tell(said) {
      var n = Object.keys(edited()).length, bad = wrong();
      if (said === undefined && (n || bad)) ss.said = null;
      var s = said || ss.said;
      save.disabled = !n || bad > 0;
      msg.className = "msg" + (s ? " is-" + s.tone : bad ? " is-bad" : "");
      msg.textContent = s ? s.text : bad ? w.wrong : n ? w.edited(n) : "";
    }
    var prefix = "job-" + j.key + "-";
    lists.push(window.ds.fields(main, underLines(j.settings, j.parts), { prefix: prefix, onChange: function () { if (lists.length) tell(); } }));
    form.append(main);
    if (j.advanced && j.advanced.length) {
      var more = tag("details", "fold job-settings-more"), box = tag("div", "job-settings-fields");
      more.open = ss.more;
      more.addEventListener("toggle", function () { ss.more = more.open; });
      more.append(tag("summary", "", w.advanced), box);
      lists.push(window.ds.fields(box, underLines(j.advanced, j.parts), { prefix: prefix, onChange: function () { if (lists.length > 1) tell(); } }));
      form.append(more);
    }
    form.append(el("div", "job-settings-bar", [msg, save]));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var sent = edited();
      if (!Object.keys(sent).length || wrong()) return;
      // a button that turns disabled loses the focus: the form takes it once saved
      var was = document.activeElement === save;
      save.disabled = true; save.classList.add("is-busy");
      Promise.resolve().then(function () { return j.save(sent); }).then(function () {
        lists.forEach(function (f) { f.saved(); });
        // the figures saved are the form's own now: the same figures given again keep it as it is
        function kept(list) { return (list || []).map(function (f) { return f.key in sent ? Object.assign({}, f, { value: +sent[f.key] }) : f; }); }
        ss.sig = JSON.stringify([kept(j.settings), kept(j.advanced)]);
        ss.said = { text: w.saved, tone: "good" };
        save.classList.remove("is-busy");
        tell(ss.said);
        if (was) form.focus({ preventScroll: true });
      }, function (err) {
        save.classList.remove("is-busy");
        tell({ text: err && err.message ? err.message : String(err), tone: "bad" });
      });
    });
    ss.form = form; ss.sig = sig; ss.edited = edited;
    tell(ss.said || null);
    return form;
  }
  var shownJobs = null;
  function jobs(holder, list, opts) {
    holder = _.find(holder);
    if (!holder) return null;
    opts = opts || {};
    list = list || [];
    shownJobs = [holder, list, opts];
    var w = words();
    function draw() { jobs(holder, list, opts); }
    // the focus stays where it was when the jobs are drawn again (a button of a job, a field of its settings)
    var had = holder.contains(document.activeElement) ? document.activeElement : null, block = had && had.closest(".job");
    var again = had && (had.id ? "#" + CSS.escape(had.id) : had.getAttribute("data-job") && block && block.id ? "#" + CSS.escape(block.id) + ' [data-job="' + had.getAttribute("data-job") + '"]' : null);
    holder.replaceChildren.apply(holder, list.map(function (j) {
      var st = logState(j.key);
      var go = null;
      if (j.run) {
        go = tag("button", "btn is-act");
        go.type = "button";
        go.setAttribute("data-job", "run");
        go.disabled = !!(j.paused || j.running);
        if (j.running) go.textContent = w.running;
        else go.append(el("span", "", [w.run, tag("span", "wide-only", w.runNow)]));
        go.addEventListener("click", function () {
          go.disabled = true;
          go.textContent = w.started;
          Promise.resolve().then(j.run).catch(function (e) { toast({ type: "bad", text: e.message }); })
            .then(function () { if (opts.reload) setTimeout(opts.reload, 800); });
        });
      }
      // its settings (8.5.0): « Réglages » before « Journal », opening the fields under the job as « Journal » its lines
      var setBtn = null, setPanel = null;
      if (j.save && ((j.settings && j.settings.length) || (j.advanced && j.advanced.length))) {
        var ss = setState(j.key);
        setBtn = tag("button", "btn" + (ss.open ? " is-act" : ""), w.settings);
        setBtn.type = "button";
        setBtn.setAttribute("data-job", "settings");
        setBtn.setAttribute("aria-expanded", ss.open ? "true" : "false");
        setBtn.setAttribute("aria-controls", "job-" + j.key + "-settings");
        setBtn.addEventListener("click", function () { ss.open = !ss.open; if (!ss.open) { ss.form = null; ss.said = null; } draw(); });
        if (ss.open) setPanel = settingsForm(j, w);
      } else if (sets[j.key]) delete sets[j.key];
      var jl = tag("button", "btn" + (st.open ? " is-act" : ""), w.journal);
      jl.type = "button";
      jl.setAttribute("data-job", "journal");
      jl.setAttribute("aria-expanded", st.open ? "true" : "false");
      jl.addEventListener("click", function () {
        st.open = !st.open;
        draw();
        if (st.open) fetchLogs(j.key);
      });
      var panel = null;
      st.running = !!j.running;
      if (st.open) {
        var lines = tag("div", "logs");
        lines.setAttribute("role", "log");
        lines.setAttribute("aria-label", w.journalOf(j.label));
        lines.tabIndex = 0;
        drawLogs(st, lines, st.running);
        lines.addEventListener("scroll", function () { st.top = lines.scrollTop; });
        st.list = lines;
        // drawn again with its job, the list keeps its place
        requestAnimationFrame(function () { lines.scrollTop = st.top; });
        var link = null;
        if (opts.logsLink) { link = tag("a", "", w.allLogs); link.href = opts.logsLink; link.target = "_blank"; link.rel = "noopener"; }
        var live = el("span", "live", [tag("i", "sync-dot" + (j.running ? " is-running" : "")), j.running ? w.live : w.lastRuns]);
        live.firstChild.setAttribute("aria-hidden", "true");
        // which lines: all but the detail, only the warnings and errors, or everything; the same for every journal
        var pick = tag("div", "tabs log-show");
        pick.setAttribute("role", "radiogroup");
        pick.setAttribute("aria-label", w.show);
        ["all", "issues", "debug"].forEach(function (v) {
          var r = tag("input", "visually-hidden");
          r.type = "radio"; r.name = "log-show-" + j.key; r.value = v; r.checked = shownLevels() === v;
          r.addEventListener("change", function () { _.write(SHOW_KEY, v); Object.keys(logs).forEach(function (k) { if (logs[k].list && logs[k].list.isConnected) drawLogs(logs[k], logs[k].list, logs[k].running); }); draw(); });
          pick.append(el("label", "", [r, w.shows[v]]));
        });
        panel = el("div", "logbox", [el("div", "loghead", [live, pick, link]), lines]);
      }
      // its dot says the job's state in its colour; a screen reader hears it in words. A job of several lines has no
      // rhythm line (8.32.0): each of its lines says its own
      var several = !!(j.parts && j.parts.length);
      var block = el("div", "job", [
        el("div", "name", [jobDot(j.state, w), j.label]),
        several ? null : tag("div", "when", j.when || ""),
        j.summary ? tag("div", "job-sum" + (j.bad ? " is-bad" : ""), j.summary) : null,
        j.parts && j.parts.length ? el("ul", "job-parts", j.parts.map(function (p) { return jobPart(p, w); })) : null,
        el("div", "acts", [j.own || null, el("div", "btns", [setBtn, jl, go])]),
        setPanel,
        panel
      ]);
      block.id = "job-" + j.key;
      return block;
    }));
    if (had && document.activeElement !== had) {
      var to = had.isConnected ? had : again ? holder.querySelector(again) : null;
      if (to) to.focus({ preventScroll: true });
    }
    return holder;
  }

  /* ds.busy: the loading's wheel in the header, <span class="busy"> in header.top with its .spin, .busy-ok tick, .busy-share
     share and .busy-text words. start(text, {key, expected, header}) shows it at 0% (in header, or the page's header.top). The share
     climbs at an even speed, so as to reach 99% when this kind of loading (key) ends: as long as it took last time, or
     expected ms the first time. pct(p) says how much of the work is done (Studio: the rows read): the first time, with no
     length known, the end is then foreseen from the work too, and the speed bends towards it gently, never a jump.
     It never goes back, and waits at 99% for a loading longer than foreseen. done() runs on to 100% in a moment, then
     shows a green tick that fades, and remembers how long it took; done(false) just stops (the page went elsewhere).
     fail(word) says the loading failed: word (« Échec ») in red where the share was, for four seconds, then nothing
     (7.5.0: a reading that failed at 12 % vanished without a word). say(word) shows a word in
     place of the share (Studio's « calcul… » once every read is in, while the page draws), until done(). While a first
     loading covers the page, its share (#boot-pc) is the same. The share and the word are only seen: screen readers hear
     the words of start() once, then « Chargement terminé » from done(), not every step of the share. */
  var STEP = 50;
  var bz = { shown: 0, speed: 0, work: 0, arrive: 0, known: false, tick: null, end: null, start: 0, key: null, expected: 3000, top: null, word: false };
  function busyTop() { return bz.top || document.querySelector("header.top"); }
  function busyText(text) {
    var top = busyTop(), pc = top && top.querySelector(".busy .busy-share"), boot = document.getElementById("boot-pc");
    // seen, not read aloud: the share changes every 50ms inside a region screen readers follow
    if (pc) { pc.setAttribute("aria-hidden", "true"); pc.textContent = text; }
    if (boot) { boot.setAttribute("aria-hidden", "true"); boot.textContent = text; }
  }
  function busyTimes() { try { return JSON.parse(_.read("ds-busy-ms") || "{}"); } catch (e) { return {}; } }
  // one step of the share: the speed that reaches 99% at the end foreseen (arrive), taken gently (a tenth of the change
  // at each step); between two words of the work the end stays put, so the speed stays even
  function busyStep() {
    var want = Math.max(0, (99 - bz.shown) / Math.max(bz.arrive - Date.now(), 300));
    bz.speed = bz.speed ? bz.speed + (want - bz.speed) * 0.1 : want;
    bz.shown = Math.min(99, bz.shown + bz.speed * STEP);
    busyText(Math.floor(bz.shown) + "%");
  }
  var busy = {
    start: function (text, o) {
      o = o || {};
      bz.top = o.header || null;
      var top = busyTop();
      if (!top) return;
      clearTimeout(bz.end); clearInterval(bz.tick);
      bz.shown = 0; bz.speed = 0; bz.work = 0; bz.start = Date.now(); bz.key = o.key || null; bz.word = false;
      bz.known = !!(bz.key && busyTimes()[bz.key]);
      bz.expected = (bz.key && busyTimes()[bz.key]) || o.expected || 3000;
      bz.arrive = bz.start + bz.expected;
      top.classList.remove("is-loaded", "is-failed");
      top.classList.add("is-loading");
      var bt = top.querySelector(".busy .busy-text");
      if (bt) bt.textContent = text || words().loading;
      busyText("0%");
      bz.tick = setInterval(busyStep, STEP);
    },
    pct: function (p) {
      var w = Math.min(1, (p || 0) / 100);
      if (w <= bz.work) return;
      bz.work = w;
      // a loading whose length is known keeps its even speed: the work read says little of the time left (Studio's rows
      // are not as long to read as one another); only the first time, with no length known, does it guide the end
      if (bz.known) return;
      // the end foreseen again: the work left times a total between last time's and the one the pace so far gives
      // (elapsed / w), the latter weighing more as the work goes on
      var now = Date.now(), elapsed = now - bz.start;
      bz.arrive = now + (1 - w) * (bz.expected * (1 - w) + elapsed);
    },
    done: function (ok) {
      var top = busyTop();
      clearInterval(bz.tick); bz.tick = null;
      if (!top) return;
      if (ok === false) { top.classList.remove("is-loading"); busyText(""); return; }
      if (bz.key) { var t = busyTimes(); t[bz.key] = Math.max(500, Date.now() - bz.start); _.write("ds-busy-ms", JSON.stringify(t)); }
      // what is left runs on to 100% in a quarter of a second, evenly, then the tick
      var from = bz.word ? 100 : bz.shown, steps = 5, n = 0;
      bz.tick = setInterval(function () {
        n++;
        if (!bz.word) busyText(Math.floor(from + (100 - from) * n / steps) + "%");
        if (n < steps) return;
        clearInterval(bz.tick); bz.tick = null;
        bz.end = setTimeout(function () {
          top.classList.remove("is-loading");
          busyText("");
          // the tick's animation starts again even when it played a moment ago
          void top.offsetWidth;
          top.classList.add("is-loaded");
          // the one word screen readers hear at the end, once the region shows again with its tick
          var bt = top.querySelector(".busy .busy-text");
          if (bt) bt.textContent = words().loaded;
          bz.end = setTimeout(function () { top.classList.remove("is-loaded"); }, 2000);
        }, 100);
      }, STEP);
    },
    fail: function (word) {
      var top = busyTop();
      clearInterval(bz.tick); bz.tick = null; clearTimeout(bz.end);
      if (!top) return;
      word = word || words().failed;
      top.classList.remove("is-loading", "is-loaded");
      busyText(word);
      // the one word screen readers hear: the region shows again with it
      var bt = top.querySelector(".busy .busy-text");
      if (bt) bt.textContent = word;
      void top.offsetWidth;
      top.classList.add("is-failed");
      bz.end = setTimeout(function () { top.classList.remove("is-failed"); busyText(""); }, 4000);
    },
    say: function (word) {
      var top = busyTop();
      if (!top || !top.classList.contains("is-loading")) return;
      clearInterval(bz.tick); bz.tick = null;
      bz.word = true;
      busyText(word);
    },
    active: function () { var top = busyTop(); return !!top && top.classList.contains("is-loading"); }
  };

  /* ds.trouble(key, {name, text, retry, check, link}): a source that could not be read says so once a visit, in an error
     bubble « name : text », with « Réessayer » when retry is given (or a link: {label, href} instead, to sign in again).
     Closed, it stays closed until ds.trouble.ok(key) says the source works again: its next failure is told. Réessayer turns
     to « name : nouvel essai… », awaits retry(), then asks check(): nothing when it works (« name : à jour »), true or why
     when it still fails (« name : toujours impossible. why », with Réessayer again). Without check, retry() not throwing
     is enough. */
  var troubles = {};
  function troubleAction(key, o) {
    if (o.link) return { label: o.link.label, run: function () { location.href = o.link.href; } };
    return o.retry ? { label: words().retry, run: function () { retryTrouble(key, o); } } : null;
  }
  function retryTrouble(key, o) {
    var t = troubles[key] || (troubles[key] = {}), w = words();
    t.trying = true;
    var said = toast({ type: "busy", text: o.name + " : " + w.tryingAgain });
    Promise.resolve().then(o.retry)
      .then(function () { return o.check ? o.check() : null; },
            function (e) { return o.check ? o.check() : { why: String((e && e.message) || "") }; })
      .then(function (r) {
        t.trying = false;
        // check() answers nothing when it works, true or why when it does not; a retry that threw, without check, failed
        if (r) {
          var why = typeof r === "object" ? r.why : r === true ? "" : String(r);
          t.shown = true;
          said.update({ type: "bad", text: o.name + " : " + w.stillFailing + (why ? " " + why : ""), action: troubleAction(key, o) });
        } else {
          t.shown = false;
          said.update({ type: "good", text: o.name + " : " + w.upToDate });
        }
      });
  }
  function trouble(key, o) {
    var t = troubles[key] || (troubles[key] = {});
    if (t.shown || t.trying) return null;
    t.shown = true;
    return toast({ type: "bad", text: o.name + " : " + o.text, action: troubleAction(key, o) });
  }
  trouble.ok = function (key) { var t = troubles[key]; if (t && !t.trying) t.shown = false; };


  window.ds.drawer = drawer;
  window.ds.status = status;
  // a job's journal opened from outside its button: drawn again with the jobs last shown, then read
  jobs.open = function (key) {
    var st = logState(key);
    if (st.open) return;
    st.open = true;
    if (shownJobs) jobs.apply(null, shownJobs);
    fetchLogs(key);
  };
  window.ds.jobs = jobs;
  // how much work a kind of loading took last time on this device (Studio counts rows read): expect(kind, guess) gives
  // the larger of the two, remember(kind, units) keeps it once the loading is done
  busy.expect = function (kind, guess) { var w = window.ds.store.get("ds-busy-work", {}) || {}; return Math.max(+w[kind] || 0, guess || 0); };
  busy.remember = function (kind, units) { var w = window.ds.store.get("ds-busy-work", {}) || {}; w[kind] = units; window.ds.store.set("ds-busy-work", w); };
  window.ds.busy = busy;

  window.ds.trouble = trouble;
})();
