/* ds 8.35.0 · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */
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
/* Searching and filtering a list, in ds-tools.js (the audit of 23 November 2026: Bank and Studio wrote them).
   ds.query({fields, every, values, amount, date, months}): a search language. Words in any order and any field, accents
   and capitals aside; "an exact phrase" (whole words); -without, -(…), -"…"; OU, OR, |, || between two choices (ET, AND,
   & are the default); (parentheses); field:word and field:"a phrase" (fields: {name: [the item's keys]}); an amount
   (23,40 · +100 · -23,40 · 20-30 · 20..30 · « 20 à 30 » · >100 · <50, « 1 407,60 » as one number); a date (2026 ·
   03/2026 · 2026-03 · 15/03 · 15/03/2026 · 2026-03-15 · « mars 2026 » · « mars »). every: the keys a word without a field
   looks in; values(item, field): the texts to look in, when an app reads a field its own way (null: the default);
   amount(item) and date(item) ("2026-03-15"): the item's figure and day (item.amount and item.date unless given); months:
   the months' names (French unless given). Gives back {parse(q) (its tree, null for an empty search), match(tree, item),
   terms(tree) (the words and phrases it looks for, not those it excludes: ds.highlight lights them), fold, exact}.
   An app whose server reads the same language keeps both in step with shared cases (Bank's tests/search_cases.json).
   ds.filters(holder, groups, {off, key, onChange}): the filter panel (.fgroup, .fhead, .frow, button.chip, its eye
   « Seulement », « Tout »): groups [{title, items: [{key, label, color, lead, icon, only}]}]; every item is on until
   switched off; off is the object of those switched off ({key: true}), kept on the device under key; the eye keeps an
   item alone in its group, « Tout » (shown once something in it is off) switches the group back on; onChange(off) after
   each click. lead: a node or a function giving one (a mark before the label); color: its swatch; icon: a sprite name.
   ds.filters.row(o) and ds.filters.group(o) write the same as HTML for a page that keeps its filters elsewhere (in its
   address): row({group, value, on, label, color, only, more}) (data-g and data-v on the chip, data-only on its eye, more:
   HTML before the eye), group({title, all, rows}) (all: the name « Tout » carries in data-all, none without it).
   ds.filterChips(holder, chips, {onRemove, onClear}): the filters in use, each a gold pill with its cross
   (.btn.is-pill.fchip, data-k), then « Tout effacer »; the row (.filter-chips) is hidden when there are none. */
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  var WORDS = _.table({
    fr: { only: "Seulement ", all: "Tout", remove: "Enlever ce filtre", removeThis: function (t) { return "Enlever le filtre « " + t + " »"; }, clear: "Tout effacer" },
    en: { only: "Only ", all: "All", remove: "Remove this filter", removeThis: function (t) { return "Remove the filter “" + t + "”"; }, clear: "Clear all" }
  });

  /* ---------- the search language ---------- */
  var OR_WORDS = { OU: 1, ou: 1, OR: 1, "|": 1, "||": 1 };
  var AND_WORDS = { ET: 1, et: 1, AND: 1, "&&": 1, "&": 1 };
  var MONTHS = {
    janvier: 1, janv: 1, fevrier: 2, fevr: 2, fev: 2, mars: 3, avril: 4, avr: 4, mai: 5, juin: 6,
    juillet: 7, juil: 7, aout: 8, septembre: 9, sept: 9, octobre: 10, oct: 10, novembre: 11, nov: 11,
    decembre: 12, dec: 12
  };
  var NUM = "(\\d+(?:[.,]\\d{1,2})?)";
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function query(c) {
    c = c || {};
    var fold = ds.text.fold, exact = ds.text.exact;
    var FIELDS = c.fields || {}, EVERY = c.every || [], months = c.months || MONTHS;
    var amountOf = c.amount || function (x) { return x.amount; }, dateOf = c.date || function (x) { return x.date; };

    // an amount, [low, high, sign] with sign "+", "-" or null, or null
    function amount(token) {
      var text = token.replace(/€/g, "").replace(/[   ]/g, "").toLowerCase(), m;
      var to = function (v) { return parseFloat(v.replace(",", ".")); };
      m = text.match(new RegExp("^([+-]?)" + NUM + "$"));
      if (m) return [to(m[2]), to(m[2]), m[1] || null];
      m = text.match(new RegExp("^" + NUM + "(?:-|\\.\\.)" + NUM + "$"));
      if (m) { var ab = [to(m[1]), to(m[2])].sort(function (x, y) { return x - y; }); return [ab[0], ab[1], null]; }
      m = text.match(new RegExp("^([<>])=?" + NUM + "$"));
      if (m) return m[1] === ">" ? [to(m[2]), 1e9, null] : [0, to(m[2]), null];
      return null;
    }
    // a date, [year, month, day], each null when not said, or null
    function date(token) {
      var m = token.match(/^(199\d|20\d\d)$/);
      if (m) return [+m[1], null, null];
      m = token.match(/^(\d{1,2})\/(\d{4})$/) || token.match(/^(\d{4})-(\d{1,2})$/);
      if (m) {
        var a = +m[1], b = +m[2], year = a <= 12 && b > 31 ? b : a, month = a <= 12 && b > 31 ? a : b;
        return month >= 1 && month <= 12 ? [year, month, null] : null;
      }
      m = token.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
      if (m) {
        var day = +m[1], mo = +m[2];
        return mo >= 1 && mo <= 12 && day >= 1 && day <= 31 ? [m[3] ? +m[3] : null, mo, day] : null;
      }
      m = token.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (m) return [+m[1], +m[2], +m[3]];
      return null;
    }
    // the pieces of a search: [kind, text, field], kind "(" ")" "or" "and" "not" "word" "phrase"
    function tokens(q) {
      // « 1 407,60 »: a number written with spaces between its thousands is one number
      q = String(q || "").replace(/(?<!\S)(\d{1,3}(?:[   ]\d{3})+)(?=(?:[.,]\d{1,2})?€?(?!\S))/g, function (s) { return s.replace(/\s/g, ""); });
      var out = [], n = q.length, i = 0, end;
      while (i < n) {
        var ch = q[i];
        if (/\s/.test(ch)) i++;
        else if (ch === "(" || ch === ")") { out.push([ch, ch, null]); i++; }
        else if (ch === '"') {
          end = q.indexOf('"', i + 1);
          if (end < 0) end = n;
          out.push(["phrase", q.slice(i + 1, end), null]);
          i = end + 1;
        } else if (ch === "-" && i + 1 < n && (q[i + 1] === "(" || q[i + 1] === '"')) { out.push(["not", "-", null]); i++; }
        else {
          var word = q.slice(i).match(/^[^\s()"]+/)[0];
          i += word.length;
          // field:"a phrase"
          if (word.slice(-1) === ":" && i < n && q[i] === '"' && has(FIELDS, fold(word.slice(0, -1)))) {
            end = q.indexOf('"', i + 1);
            if (end < 0) end = n;
            out.push(["phrase", q.slice(i + 1, end), fold(word.slice(0, -1))]);
            i = end + 1;
            continue;
          }
          if (has(OR_WORDS, word)) out.push(["or", word, null]);
          else if (has(AND_WORDS, word)) out.push(["and", word, null]);
          // -livret, -2025 (not that year), but -23,24 (an amount paid)
          else if (word.charAt(0) === "-" && word.length > 1 && (date(word.slice(1)) || !amount(word))) { out.push(["not", "-", null]); out.push(["word", word.slice(1), null]); }
          else if (word !== "-") out.push(["word", word, null]);
        }
      }
      return out;
    }
    // the words read as what they say: a field, an amount (« 20 à 30 » too), a date (« mars 2026 » too)
    function atoms(toks) {
      var out = [], num = new RegExp("^" + NUM + "€?$");
      for (var i = 0; i < toks.length;) {
        var kind = toks[i][0], text = toks[i][1], field = toks[i][2];
        if (kind !== "word") { out.push(kind === "phrase" ? { t: "phrase", v: text, f: field } : kind); i++; continue; }
        var nxt = toks[i + 1], after = toks[i + 2];
        if (nxt && after && nxt[0] === "word" && fold(nxt[1]) === "a" && after[0] === "word" && num.test(text) && num.test(after[1])) {
          var lh = [amount(text)[0], amount(after[1])[0]].sort(function (x, y) { return x - y; });
          out.push({ t: "amount", lo: lh[0], hi: lh[1], sign: null });
          i += 3;
          continue;
        }
        var month = months[fold(text).replace(/\.+$/, "")];
        if (month) {
          var year = nxt && nxt[0] === "word" ? date(nxt[1]) : null;
          if (year && year[1] === null) { out.push({ t: "date", y: year[0], m: month, d: null }); i += 2; }
          else { out.push({ t: "date", y: null, m: month, d: null }); i++; }
          continue;
        }
        var colon = text.indexOf(":"), prefix = colon > 0 ? fold(text.slice(0, colon)) : "", rest = colon > 0 ? text.slice(colon + 1) : "";
        if (rest && has(FIELDS, prefix)) { out.push({ t: "word", v: rest, f: prefix }); i++; continue; }
        var when = date(text), span = when ? null : amount(text);
        if (when) out.push({ t: "date", y: when[0], m: when[1], d: when[2] });
        else if (span) out.push({ t: "amount", lo: span[0], hi: span[1], sign: span[2] });
        else out.push({ t: "word", v: text, f: null });
        i++;
      }
      return out;
    }
    // the search as a tree, null for an empty search
    function parse(q) {
      var items = atoms(tokens(q)), pos = 0;
      function peek() { return pos < items.length ? items[pos] : null; }
      function take() { return items[pos++]; }
      function closing(x) { return x === null || x === ")" || x === "or" || x === "and"; }
      function group(inner) {
        var parts = [];
        for (var x = peek(); x !== null; x = peek()) {
          if (x === ")") { take(); if (inner) break; continue; }
          if (x === "and" || x === "or") { take(); continue; }
          parts.push(either());
        }
        parts = parts.filter(Boolean);
        return !parts.length ? null : parts.length === 1 ? parts[0] : { t: "and", items: parts };
      }
      function either() {
        var options = [unary()];
        while (peek() === "or") {
          take();
          if (closing(peek())) break;
          options.push(unary());
        }
        options = options.filter(Boolean);
        return !options.length ? null : options.length === 1 ? options[0] : { t: "or", items: options };
      }
      function unary() {
        var x = take();
        if (x === "not") {
          if (closing(peek())) return null;
          var inner = unary();
          return inner ? { t: "not", item: inner } : null;
        }
        if (x === "(") return group(true);
        if (x === ")" || x === "or" || x === "and") return null;
        return x;
      }
      return group(false);
    }
    function values(item, field) {
      var own = c.values ? c.values(item, field) : null;
      if (own) return own;
      return (field ? FIELDS[field] || [] : EVERY).map(function (k) { return item[k]; }).filter(Boolean);
    }
    function match(node, item) {
      if (!node) return true;
      switch (node.t) {
        case "and": return node.items.every(function (x) { return match(x, item); });
        case "or": return node.items.some(function (x) { return match(x, item); });
        case "not": return !match(node.item, item);
        case "word": { var v = fold(node.v); return !v || values(item, node.f).some(function (x) { return fold(x).indexOf(v) >= 0; }); }
        case "phrase": { var rx = exact(node.v); return !rx || values(item, node.f).some(function (x) { return rx.test(String(x)); }); }
        case "amount": {
          var n = amountOf(item) || 0, a = Math.abs(n);
          if (a < node.lo - 0.005 || a > node.hi + 0.005) return false;
          return node.sign === null || (n > 0) === (node.sign === "+");
        }
        case "date": {
          var m = String(dateOf(item) || "").slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
          if (!m) return false;
          return (node.y === null || node.y === +m[1]) && (node.m === null || node.m === +m[2]) && (node.d === null || node.d === +m[3]);
        }
      }
      return true;
    }
    // the words and phrases it looks for, not those it excludes
    function terms(node, out, negated) {
      out = out || [];
      if (!node) return out;
      if (node.t === "and" || node.t === "or") node.items.forEach(function (x) { terms(x, out, negated); });
      else if (node.t === "not") terms(node.item, out, !negated);
      else if ((node.t === "word" || node.t === "phrase") && !negated && node.v.trim()) out.push({ t: node.t, v: node.v, f: node.f });
      return out;
    }
    return { parse: parse, match: match, terms: function (node) { return terms(node, [], false); }, fold: fold, exact: exact };
  }

  /* ---------- the filter panel ---------- */
  function swatchHtml(color) { return color ? '<i class="swatch" style="--n:' + ds.esc(color) + '"></i>' : ""; }
  function rowHtml(o) {
    var w = _.words(WORDS), g = ds.esc(o.group || ""), v = ds.esc(o.value == null ? "" : o.value), label = ds.esc(o.label);
    return '<span class="frow"><button type="button" class="chip" aria-pressed="' + (o.on ? "true" : "false") + '" data-g="' + g + '" data-v="' + v + '">' +
      swatchHtml(o.color) + label + "</button>" + (o.more || "") +
      (o.only ? '<button type="button" class="filter-only" data-only="' + g + '" data-v="' + v + '" aria-label="' + ds.esc(w.only) + label + '" title="' + ds.esc(w.only) + label + '">' +
        ds.ico.html("eye") + "</button>" : "") + "</span>";
  }
  function groupHtml(o) {
    var w = _.words(WORDS);
    return '<div class="fgroup"><span class="fhead">' + ds.esc(o.title) +
      (o.all ? '<button type="button" class="filter-all" data-all="' + ds.esc(o.all) + '">' + w.all + "</button>" : "") + "</span>" + (o.rows || []).join("") + "</div>";
  }
  function filters(holder, groups, o) {
    holder = _.find(holder);
    o = o || {};
    var off = o.off || (o.key ? ds.store.get(o.key, {}) : {}) || {};
    function changed() {
      if (o.key) ds.store.set(o.key, off);
      draw();
      if (o.onChange) o.onChange(off);
    }
    function draw() {
      if (!holder) return;
      var h = ds.h, w = _.words(WORDS);
      holder.replaceChildren.apply(holder, (groups || []).map(function (g) {
        var anyOff = g.items.some(function (x) { return off[x.key]; });
        return h("div", { class: "fgroup" }, [h("span", { class: "fhead" }, [g.title, anyOff && g.all !== false ? h("button", { type: "button", class: "filter-all", text: w.all,
          onclick: function () { g.items.forEach(function (x) { delete off[x.key]; }); changed(); } }) : null])].concat(g.items.map(function (it) {
          var lead = typeof it.lead === "function" ? it.lead(it) : it.lead;
          return h("span", { class: "frow" }, [h("button", { type: "button", class: "chip", "aria-pressed": off[it.key] ? "false" : "true",
            onclick: function () { if (off[it.key]) delete off[it.key]; else off[it.key] = true; changed(); } },
            [lead || null, it.color ? h("i", { class: "swatch", style: "--n:" + it.color }) : null, it.icon ? ds.ico(it.icon) : null, it.label]),
            it.only === false ? null : h("button", { type: "button", class: "filter-only", "aria-label": w.only + it.label, title: w.only + it.label,
              onclick: function () { g.items.forEach(function (x) { off[x.key] = true; }); delete off[it.key]; changed(); } }, [ds.ico("eye")])]);
        })));
      }));
    }
    draw();
    return { off: function () { return off; }, draw: draw, any: function () { return Object.keys(off).length > 0; } };
  }
  filters.row = rowHtml;
  filters.group = groupHtml;

  /* ---------- the filters in use ---------- */
  function chipsHtml(chips) {
    var w = _.words(WORDS);
    if (!chips || !chips.length) return "";
    return chips.map(function (x) {
      return '<button class="btn is-pill fchip" type="button" data-k="' + ds.esc(x.key) + '" title="' + ds.esc(w.remove) + '" aria-label="' + ds.esc(w.removeThis(x.label)) + '">' +
        ds.ico.html("close") + ds.esc(x.label) + "</button>";
    }).join("") + '<button class="btn fchip clear" type="button" data-k="*">' + w.clear + "</button>";
  }
  function filterChips(holder, chips, o) {
    holder = _.find(holder);
    if (!holder) return null;
    o = o || {};
    holder.classList.add("filter-chips");
    holder.innerHTML = chipsHtml(chips);
    holder.hidden = !chips || !chips.length;
    if ((o.onRemove || o.onClear) && !holder._dsChips) {
      holder._dsChips = true;
      holder.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("button[data-k]");
        if (!b) return;
        var k = b.getAttribute("data-k");
        if (k === "*") { if (holder._dsChipsO.onClear) holder._dsChipsO.onClear(); }
        else if (holder._dsChipsO.onRemove) holder._dsChipsO.onRemove(k);
      });
    }
    holder._dsChipsO = o;
    return holder;
  }
  filterChips.html = chipsHtml;

  ds.query = query; ds.filters = filters; ds.filterChips = filterChips;
})();
/* The behaviour of the table of src/table.css.
   ds.sortable(table, {by, up, key, menu, onSort}) sorts it by its column titles, <th><button class="sort"
   data-sort="date">Date</button></th>. A click on a title sorts by that column; again, the other way. A new column
   starts the way one expects: names from A, figures and dates from the biggest and latest (or as its data-first says,
   "up" or "down"). The th in use carries aria-sort, which draws its arrow.
     by, up: the column and the way to start with (up: from the smallest, A, the oldest), unless the device remembers
     another choice under key (localStorage, as [by, up]); menu: a <select> that sorts too, the phone's menu, whose
     options say "by|1" (up) or "by|0" (down); it follows the titles and the titles follow it.
     onSort(by, up): the page sorts its own list and draws it again (it holds more rows than are shown, say); without
     it, the rows of the tbody are put in order here, by each cell's data-value or else its text, figures as figures,
     names in French order, empty cells last whichever the way.
   Returns {by, up, set(by, up)}; called again on the same table it gives the same, so a page that draws its table anew
   (Studio) calls it again on the new one and finds its choice under key, and the new table's box keeps the place it
   was scrolled to sideways (a wide table, « ça me remet à gauche », 23 November 2026) and its title the focus.
   ds.sameCols(tables): tables one under the other whose columns line up (see below).
   ds.selection, which picks rows, is in ds.js (selection.js) since 4.21.0: tiles of photos use it too. */
(function () {
  "use strict";
  var _ = window.ds._, find = _.find;
  function store(key, v) { window.ds.store.set(key, v); }
  function stored(key) { return window.ds.store.get(key, null); }

  // a cell's place in its row, its colspans counted, and the cell at that place in another row
  function place(cell) {
    var at = 0, c = cell.parentNode.firstElementChild;
    for (; c && c !== cell; c = c.nextElementSibling) at += c.colSpan || 1;
    return at;
  }
  function cellAt(row, at) {
    for (var c = row.firstElementChild, n = 0; c; c = c.nextElementSibling) {
      n += c.colSpan || 1;
      if (n > at) return c;
    }
    return null;
  }
  // what a cell holds: its data-value, else its text; « −1 234,50€ » and « 12% » are figures
  function value(cell) {
    if (!cell) return null;
    var raw = cell.hasAttribute("data-value") ? cell.getAttribute("data-value") : cell.textContent;
    raw = raw.trim();
    if (!raw) return null;
    var n = raw.replace(/[\s  €%]/g, "").replace(/^\+/, "").replace(/^[−–]/, "-").replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(n) ? parseFloat(n) : raw;
  }
  var ISO = /^\d{4}-\d{2}(-\d{2})?/;

  // a sort the page draws again: where its table's box was scrolled sideways, and whether its title had the focus, by key
  var carry = {};
  function scroller(t) {
    for (var e = t.parentElement; e && e !== document.body; e = e.parentElement) if (/(auto|scroll)/.test(getComputedStyle(e).overflowX)) return e;
    return null;
  }
  function sortable(table, o) {
    table = find(table);
    if (!table) return null;
    if (table._dsSort) { if (o) table._dsSort.o = o; return table._dsSort; }
    // the table drawn anew after a sort: its box goes back where the last one was, once it is on the page
    var back = carry[(o && o.key) || ""];
    if (back) {
      delete carry[(o && o.key) || ""];
      requestAnimationFrame(function () {
        var sc = scroller(table), b = table.querySelector('thead .sort[data-sort="' + back.by + '"]');
        if (sc) sc.scrollLeft = back.left;
        if (back.focus && b) b.focus({ preventScroll: true });
      });
    }
    var s = { table: table, o: o || {}, by: null, up: false };
    table._dsSort = s;
    var saved = s.o.key ? stored(s.o.key) : null;
    if (saved && saved.length === 2) { s.by = saved[0]; s.up = !!saved[1]; }
    else if (s.o.by) { s.by = s.o.by; s.up = !!s.o.up; }
    function buttons() { return [].slice.call(table.querySelectorAll("thead .sort[data-sort]")); }
    function button(by) { return buttons().filter(function (b) { return b.getAttribute("data-sort") === by; })[0]; }
    function rows() { return [].slice.call(table.tBodies).reduce(function (all, b) { return all.concat([].slice.call(b.rows)); }, []); }
    // a new column's first way: its data-first, else from the biggest for figures and dates, from A for words
    function first(b) {
      var f = b.getAttribute("data-first");
      if (f) return f === "up";
      var at = place(b.closest("th")), list = rows();
      for (var i = 0; i < list.length; i++) {
        var v = value(cellAt(list[i], at));
        if (v != null) return typeof v === "string" && !ISO.test(v);
      }
      return false;
    }
    function mark() {
      buttons().forEach(function (b) {
        var on = b.getAttribute("data-sort") === s.by;
        b.closest("th").setAttribute("aria-sort", on ? (s.up ? "ascending" : "descending") : "none");
      });
      var menu = find(s.o.menu), v = s.by + "|" + (s.up ? 1 : 0);
      if (menu && [].some.call(menu.options, function (x) { return x.value === v; })) {
        menu.value = v;
        if (window.ds.pills && menu.closest(".pill")) window.ds.pills(menu.closest(".pill"));
      }
    }
    function order() {
      var b = button(s.by);
      if (!b) return;
      var at = place(b.closest("th")), way = s.up ? 1 : -1;
      [].forEach.call(table.tBodies, function (body) {
        var list = [].slice.call(body.rows).map(function (r, i) { return { r: r, v: value(cellAt(r, at)), i: i }; });
        list.sort(function (a, z) {
          if (a.v == null || z.v == null) return a.v == null && z.v == null ? a.i - z.i : a.v == null ? 1 : -1;
          var c = typeof a.v === "number" && typeof z.v === "number" ? a.v - z.v : window.ds.text.compare(String(a.v), String(z.v));
          // the same value: as they came
          return c ? c * way : a.i - z.i;
        });
        list.forEach(function (x) { body.appendChild(x.r); });
      });
    }
    s.set = function (by, up) {
      s.by = by;
      s.up = !!up;
      if (s.o.key) store(s.o.key, [s.by, s.up]);
      mark();
      if (s.o.onSort) {
        var k = s.o.key || "", sc = scroller(table), at = document.activeElement;
        carry[k] = { left: sc ? sc.scrollLeft : 0, by: s.by, focus: !!(at && table.contains(at)) };
        s.o.onSort(s.by, s.up);
        // the page sorted the rows of this same table: nothing moved
        if (table.isConnected && carry[k]) delete carry[k];
      } else order();
      return s;
    };
    table.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("thead .sort[data-sort]");
      if (!b || !table.contains(b)) return;
      var by = b.getAttribute("data-sort");
      s.set(by, by === s.by ? !s.up : first(b));
    });
    // the menu sorts the last table given to it: a page that draws its table anew keeps one menu, and one listener
    var menu = find(s.o.menu);
    if (menu) {
      if (!menu._dsSort) menu.addEventListener("change", function () {
        var parts = menu.value.split("|");
        if (parts[0]) menu._dsSort.set(parts[0], parts[1] === "1");
      });
      menu._dsSort = s;
    }
    // drawn as chosen from the start; a page that sorts itself has drawn its list already
    mark();
    if (s.by && !s.o.onSort) order();
    return s;
  }

  /* ds.sameCols(tables) (8.23.0): tables one under the other with the same columns (the workshop tool's entrées and
     sorties) take the same widths, so that their columns line up: each column as wide as the table that needs it widest
     draws it, as a share of the width, the same in each. tables: a selector or a list of tables. A table drawn as
     cards (a phone) keeps its cards, and the widths come once it is a table again; tables drawn while the page is still
     hidden (behind its first loader) take them once they are shown; a page that draws its tables anew calls it again. */
  var same = null, waiting = null;
  // tables not laid out yet (no width at all): their widths are taken once they have one, if nothing came since
  function later(tables) {
    if (waiting) { waiting.disconnect(); waiting = null; }
    if (!window.ResizeObserver) return;
    waiting = new ResizeObserver(function () {
      if (same !== tables || !tables.every(function (t) { return t.isConnected; })) { waiting.disconnect(); waiting = null; return; }
      if (!tables[0].offsetWidth) return;
      waiting.disconnect();
      waiting = null;
      sameCols(tables);
    });
    tables.forEach(function (t) { waiting.observe(t); });
  }
  function sameCols(list) {
    var tables = [].slice.call(typeof list === "string" ? document.querySelectorAll(list) : list || []).map(find).filter(Boolean);
    same = tables;
    tables.forEach(function (t) {
      var g = t.querySelector(":scope > colgroup[data-same]");
      if (g) g.remove();
      t.style.tableLayout = "";
    });
    var heads = tables.map(function (t) { var r = t.tHead && t.tHead.rows[t.tHead.rows.length - 1]; return r ? [].slice.call(r.cells) : []; });
    var n = heads.length ? heads[0].length : 0;
    if (waiting) { waiting.disconnect(); waiting = null; }
    if (tables.length < 2 || !n || heads.some(function (h) { return h.length !== n; })) return;
    if (!tables[0].offsetWidth) return later(tables);
    // two tables at least, the same number of columns, and drawn as tables (a phone's cards hide their titles)
    if (heads.some(function (h) { return !h[0].offsetWidth; })) return;
    var widths = [];
    for (var i = 0; i < n; i++) widths.push(Math.max.apply(null, heads.map(function (h) { return h[i].getBoundingClientRect().width; })));
    var sum = widths.reduce(function (a, b) { return a + b; }, 0);
    tables.forEach(function (t) {
      var g = document.createElement("colgroup");
      g.setAttribute("data-same", "");
      widths.forEach(function (w) {
        var c = document.createElement("col");
        c.style.width = (w / sum * 100).toFixed(3) + "%";
        g.appendChild(c);
      });
      t.insertBefore(g, t.firstChild);
      t.style.tableLayout = "fixed";
    });
  }
  // from a phone's cards back to tables (a phone turned, a window widened): the widths are taken then
  if (window.matchMedia) {
    var wide = window.matchMedia("(min-width: 769px)");
    var follow = function () { if (wide.matches && same && same.length && same.every(function (t) { return t.isConnected && !t.querySelector(":scope > colgroup[data-same]"); })) sameCols(same); };
    if (wide.addEventListener) wide.addEventListener("change", follow);
  }

  window.ds = window.ds || {};
  window.ds.sortable = sortable;
  window.ds.sameCols = sameCols;
})();
/* Calendar, taken from Studio's agenda: ds.calendar(holder, opts) draws the period head (the month's name, which opens a
   month picker, ds.datePick on months; the views; ‹ Aujourd’hui ›) and under it one of three views: a month of day
   cells, with the panel of the selected day below; a week of columns; a list of days, each in its panel.
   opts: view ("month", "week" or "list"), value (the chosen day, "2026-11-09": today by default), items(key) (the day's
   items, in the order they are shown), panel(key, items) (what the day's panel holds under its title: one or more nodes;
   by default one row per item), row(item, key) (a row of a week's column or of the default panel), body (where the view
   goes: holder by default, after the head; a page may put it beside its filters), lines (lines in a cell, 8 by default),
   years ([first, last] in the picker), today (the day taken as today, for a page's checks), onChange(state),
   ready(state) (false while the page has yet to read the days asked for: the calendar keeps showing what it showed,
   with what the page now holds, and moves once a later draw() finds them ready; without it, it moves at once).
   An item: {title, color ("--c-bleu": its mark), mark ("square", "dot", "bar" or "thick"), open (an empty mark: not done
   yet), codes ([{text, color, title}] or "IG": small coloured labels), count ("2/4": a group, one title on several codes,
   which gives its title first and its codes last, the ones a narrow cell drops), time ("10h00": in a cell for a bar
   only), place, href, done (greyed), late (in red; lateText adds a red badge to its row), note (said on hover),
   span ({from, to}, its first and last days: what runs over several days, given on each of them)}.
   In the month, what runs over several days is one bar in its colour across them, at the same height in every cell it
   crosses, its title on its first day and on each Monday it goes on to, as Google's agenda draws a stay or a trip.
   On a phone, a cell shows a dot per item, three at most, then « +N ». The views are one stop of the keyboard, as in
   the date picker: ← and → (Home, End) go from one to the next.
   Returns {draw(), set({view, value}), go(step), today(), state()}: state() is {view, value, from, to}, the days shown
   (to excluded), what a page reads to load them; onChange receives it after each move, then the page calls draw()
   once it has what those days hold. ds.calendar.row(item) and ds.calendar.mark(item) build a default row and a mark,
   for a page that fills the panels itself. */
(function () {
  "use strict";
  var DOTS = 3, VIEWS = ["month", "week", "list"];
  var _ = window.ds._, day = window.ds.day, el = _.el, tone = _.tone;
  var parisToday = day.today, at = day.at, addDays = day.add, weekStart = day.weekStart, fmt = day.format;
  var WORDS = _.table({
    fr: { month: "Mois", week: "Semaine", list: "Liste", prev: "Précédent", next: "Suivant", today: "Aujourd’hui", pick: "Aller à un autre mois",
          view: "Vue", before: "Jours précédents", hideBefore: "Masquer les jours précédents", none: "Rien ce jour-là.",
          count: function (n) { return n + (n > 1 ? " éléments" : " élément"); } },
    en: { month: "Month", week: "Week", list: "List", prev: "Previous", next: "Next", today: "Today", pick: "Go to another month",
          view: "View", before: "Days before", hideBefore: "Hide the days before", none: "Nothing on that day.",
          count: function (n) { return n + (n > 1 ? " items" : " item"); } }
  });
  function words() { return _.words(WORDS); }
  function longDay(key) { return window.ds.date(key, "weekday"); }
  function shortDay(key, year) { return window.ds.date(key, "day", year == null ? null : { year: year }); }

  function mark(it) {
    var m = el("i", "cal-mark" + (it.mark && it.mark !== "square" ? " is-" + it.mark : "") + (it.open ? " is-open" : ""));
    m.setAttribute("aria-hidden", "true");
    if (it.color) m.style.setProperty("--n", tone(it.color));
    return m;
  }
  function codes(it) {
    var list = it.codes == null ? [] : [].concat(it.codes);
    return list.map(function (c) {
      if (typeof c === "string") c = { text: c, color: it.color };
      var s = el("span", "cal-code", c.text);
      if (c.color) s.style.setProperty("--n", tone(c.color));
      if (c.title) s.title = c.title;
      return s;
    });
  }
  function isBar(it) { return it.mark === "bar" || it.mark === "thick"; }
  // a cell's line: its mark, its codes, its title, its count; on a phone the mark alone, for the first three
  function line(it, i) {
    var ln = el("span", "cal-line" + (isBar(it) ? " is-bar" : "") + (it.done ? " is-done" : "") + (it.late ? " is-late" : "") + (i >= DOTS ? " is-extra" : ""));
    ln.title = it.note || it.title || "";
    ln.append(mark(it));
    // a group's codes come after its title and its count: in a narrow cell they would otherwise hide the title
    if (!it.count) codes(it).forEach(function (c) { ln.append(c); });
    // a cell is narrow: only what happens at an hour (a bar) gives it there; the rows say every time
    ln.append(el("span", "cal-lt", (it.time && isBar(it) ? it.time + " " : "") + (it.title || "")));
    if (it.count) {
      ln.append(el("span", "cal-count", it.count));
      codes(it).forEach(function (c) { ln.append(c); });
    }
    return ln;
  }
  // a row of a day: its time, its mark and codes, its title (a link when it has one), its place
  function defaultRow(it) {
    var li = el("li", it.done ? "is-done" : "");
    li.append(el("span", "row-date", it.time || "—"), mark(it));
    codes(it).forEach(function (c) { li.append(c); });
    var t = el(it.href ? "a" : "span", "row-title", it.title || "");
    if (it.href) { t.href = it.href; t.target = "_blank"; t.rel = "noopener"; }
    li.append(t);
    if (it.place) li.append(el("span", "row-place", it.place));
    if (it.late && it.lateText) li.append(el("span", "tag is-bad", it.lateText));
    return li;
  }

  // the runs of a week: what runs over several days and crosses it, each in a lane, the same in every cell it crosses
  function runsOf(keys, itemsOf) {
    var runs = {}, order = [];
    keys.forEach(function (key, i) {
      itemsOf(key).forEach(function (it) {
        var s = it.span;
        if (!s || !s.from || !s.to || s.to <= s.from) return;
        var id = s.id || (it.title || "") + "|" + s.from + "|" + s.to;
        if (!runs[id]) { runs[id] = { id: id, it: it, a: i, b: i }; order.push(runs[id]); } else runs[id].b = i;
      });
    });
    // the longest first among those starting the same day; each takes the first lane free over its days
    order.sort(function (x, y) { return x.a - y.a || (y.b - y.a) - (x.b - x.a); });
    var lanes = [];
    order.forEach(function (r) {
      var l = 0;
      while (lanes[l] && lanes[l].some(function (o) { return o.a <= r.b && o.b >= r.a; })) l++;
      (lanes[l] = lanes[l] || []).push(r);
      r.lane = l;
    });
    return { keys: keys, order: order };
  }
  function runId(it) { return it.span ? it.span.id || (it.title || "") + "|" + it.span.from + "|" + it.span.to : null; }
  // a run's piece in a cell: its title where it starts, and on the first day of each week it goes on to
  function runLine(r, key, i) {
    var it = r.it, first = key === it.span.from || i === 0, last = key === it.span.to || i === 6;
    var ln = el("span", "cal-line is-run" + (first ? " is-first" : "") + (last ? " is-last" : "") + (it.done ? " is-done" : ""));
    ln.title = it.note || it.title || "";
    if (it.color) ln.style.setProperty("--n", tone(it.color));
    if (first) {
      // how many of this week's days it still crosses, for its title to run over them
      ln.style.setProperty("--run", String(r.b - i + 1));
      ln.append(el("span", "cal-lt", it.title || ""));
    }
    return ln;
  }

  function calendar(holder, opts) {
    holder = _.find(holder);
    if (!holder) return null;
    opts = opts || {};
    // called again on the same holder: the same calendar, moved to the view and day given
    if (holder._dsCalendar) { holder._dsCalendar.set({ view: opts.view, value: opts.value }); return holder._dsCalendar; }
    var st = { view: VIEWS.indexOf(opts.view) >= 0 ? opts.view : "month", day: opts.value || null, before: false };
    var lines = opts.lines || 8;
    function today() { return opts.today || parisToday(); }
    if (!st.day) st.day = today();
    function itemsOf(key) { var x = opts.items ? opts.items(key) : null; return Array.isArray(x) ? x : []; }
    function rowOf(it, key) { var r = opts.row ? opts.row(it, key) : null; return r || defaultRow(it); }

    // the head, made once: a redraw keeps the focus on the button just used
    var w = words(), root = el("div", "cal"), head = el("div", "periodhead cal-head"), left = el("div", "periodleft");
    var title = el("button", "periodtitle"), h3 = el("h3"), pop = el("div", "cal-jump");
    title.type = "button";
    title.title = w.pick;
    title.append(h3, window.ds.ico("chevron-down", "caret"));
    var first = +today().slice(0, 4) - 10, last = +today().slice(0, 4) + 2;
    if (opts.years) { first = opts.years[0]; last = opts.years[1]; }
    left.append(title, pop);
    // the month picker is the design system's date picker on months alone: the year's menu between its arrows, then the
    // twelve months, which keep the name the calendar gave them (.cal-months); a month leads there, Escape or a tap
    // elsewhere closes it
    var jump = window.ds.datePick(pop, { modes: ["month"], value: window.ds.datePick.of("month", st.day), years: [first, last], today: opts.today, label: w.pick,
      opener: title, onPick: function (v) { move(v.from); },
      onDraw: function (box) { var g = box.querySelector(".dp-grid"); if (g) g.classList.add("cal-months"); } });
    var nav = el("div", "periodnav cal-nav"), tabs = el("div", "tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", w.view);
    VIEWS.forEach(function (v) {
      var b = el("button", "", w[v]);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.dataset.view = v;
      b.addEventListener("click", function () { if (st.view !== v) { st.view = v; changed(); } });
      tabs.append(b);
    });
    // the views are one stop of the keyboard, like the date picker's: ← and → (Home, End) go to the next one and show it
    tabs.addEventListener("keydown", function (e) {
      var i = VIEWS.indexOf(st.view), n = VIEWS.length;
      var to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: n - 1 }[e.key];
      if (to == null || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      var v = VIEWS[(to + n) % n];
      if (st.view !== v) { st.view = v; changed(); }
      var b = tabs.querySelector('[data-view="' + v + '"]');
      if (b) b.focus();
    });
    // the arrows are the sprite's chevrons (ds-icons.js)
    var prev = el("button", "btn is-icon", window.ds.ico("chevron-left")), now = el("button", "btn", w.today), next = el("button", "btn is-icon", window.ds.ico("chevron-right"));
    [prev, now, next].forEach(function (b) { b.type = "button"; });
    prev.setAttribute("aria-label", w.prev);
    next.setAttribute("aria-label", w.next);
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    now.addEventListener("click", goToday);
    // the arrows and « Aujourd’hui » stay together when a narrow row sends them under the views
    var arrows = el("span", "cal-arrows");
    arrows.append(prev, now, next);
    nav.append(tabs, arrows);
    head.append(left, nav);
    var body = opts.body || el("div");
    body.classList.add("cal-body");
    root.append(head);
    if (!opts.body) root.append(body);
    holder.replaceChildren(root);

    function state() {
      var from, to;
      if (st.view === "month") { from = weekStart(st.day.slice(0, 8) + "01"); to = addDays(from, 42); }
      else if (st.view === "week") { from = weekStart(st.day); to = addDays(from, 7); }
      else { from = addDays(st.day, st.before ? -7 : 0); to = addDays(st.day, 8); }
      return { view: st.view, value: st.day, from: from, to: to };
    }
    function changed() {
      draw();
      if (opts.onChange) opts.onChange(state());
    }
    function move(key) { st.day = key; changed(); }
    // a step: a month in the month view (to its first day), a week otherwise
    function go(step) {
      if (st.view === "month") {
        var y = +st.day.slice(0, 4), mo = +st.day.slice(5, 7) - 1 + step;
        y += Math.floor(mo / 12);
        mo = ((mo % 12) + 12) % 12;
        move(y + "-" + String(mo + 1).padStart(2, "0") + "-01");
      } else move(addDays(st.day, 7 * step));
    }
    function goToday() { move(today()); }

    function titleText() {
      if (st.view === "month") return [fmt(st.day, { month: "long" }), el("span", "periodtitle-year", " " + st.day.slice(0, 4))];
      var a = st.view === "week" ? weekStart(st.day) : st.day, b = addDays(a, st.view === "week" ? 6 : 7);
      // a year said once, at the end, when both days are in it
      return [shortDay(a, a.slice(0, 4) === b.slice(0, 4) ? false : null) + " – " + shortDay(b)];
    }
    function panel(key) {
      var items = itemsOf(key), sec = el("section", "cal-day" + (key === today() ? " is-today" : ""));
      sec.dataset.day = key;
      sec.append(el("h2", "cal-day-t", longDay(key)));
      var inside = opts.panel ? opts.panel(key, items) : null;
      if (inside == null) {
        if (items.length) { var ul = el("ul", "rows"); items.forEach(function (it) { ul.append(rowOf(it, key)); }); inside = ul; }
        else inside = el("p", "empty-note", words().none);
      }
      [].concat(inside).forEach(function (n) { if (n) sec.append(n); });
      return sec;
    }
    function cell(key, inMonth, week) {
      var items = itemsOf(key), t = today(), b = el("button", "cal-cell" + (inMonth ? "" : " is-off") + (key === t ? " is-today" : "") + (key === st.day ? " is-selected" : ""));
      b.type = "button";
      b.dataset.day = key;
      b.setAttribute("aria-pressed", key === st.day ? "true" : "false");
      // what the cell holds is told in the panel it opens: the cell says its day and how much is on it
      b.setAttribute("aria-label", longDay(key) + (items.length ? ", " + words().count(items.length) : ""));
      if (key === t) b.setAttribute("aria-current", "date");
      b.append(el("span", "cal-n", String(+key.slice(8))));
      // the runs first, each in its lane (an empty line where a lane is free that day), then the day's own items
      var i = week ? week.keys.indexOf(key) : -1, here = week ? week.order.filter(function (r) { return r.a <= i && r.b >= i; }) : [];
      var deepest = here.reduce(function (m, r) { return Math.max(m, r.lane); }, -1);
      for (var l = 0; l <= deepest; l++) {
        var r = here.filter(function (x) { return x.lane === l; })[0];
        b.append(r ? runLine(r, key, i) : el("span", "cal-line is-gap"));
      }
      var ids = here.map(function (r) { return r.id; });
      var own = items.filter(function (it) { return ids.indexOf(runId(it)) < 0; });
      var room = Math.max(0, lines - (deepest + 1));
      own.slice(0, room).forEach(function (it, n) { b.append(line(it, n)); });
      if (own.length > room) b.append(el("span", "cal-more", "+" + (own.length - room)));
      if (own.length > DOTS) b.append(el("span", "cal-more-dots", "+" + (own.length - DOTS)));
      b.addEventListener("click", function () {
        st.day = key;
        changed();
        var again = body.querySelector('.cal-cell[data-day="' + key + '"]');
        if (again) again.focus({ preventScroll: true });
      });
      return b;
    }
    function month() {
      var dow = el("div", "cal-dow"), grid = el("div", "cal-grid"), start = weekStart(st.day.slice(0, 8) + "01"), mo = st.day.slice(0, 7);
      for (var i = 0; i < 7; i++) dow.append(el("span", "", fmt(addDays(start, i), { weekday: "short" }).replace(".", "")));
      var week = null;
      for (var j = 0; j < 42; j++) {
        var key = addDays(start, j);
        // five weeks are enough for most months: a sixth row only when the month reaches it, and then a whole week,
        // its last days those of the next month, as on the rows above
        if (j === 35 && key.slice(0, 7) !== mo) break;
        if (j % 7 === 0) week = runsOf([0, 1, 2, 3, 4, 5, 6].map(function (n) { return addDays(key, n); }), itemsOf);
        grid.append(cell(key, key.slice(0, 7) === mo, week));
      }
      return [dow, grid, panel(st.day)];
    }
    function week() {
      var ws = weekStart(st.day), t = today(), out = el("div", "cal-week");
      for (var i = 0; i < 7; i++) {
        var key = addDays(ws, i), items = itemsOf(key), col = el("div", "cal-wcol" + (key === t ? " is-today" : "")), h = el("h3", "", fmt(key, { weekday: "long" }));
        col.dataset.day = key;
        // the week's title says the year: its columns do not
        h.append(el("span", "cal-wdate", shortDay(key, false)));
        col.append(h);
        if (items.length) { var ul = el("ul", "rows"); items.forEach(function (it) { ul.append(rowOf(it, key)); }); col.append(ul); }
        else col.append(el("p", "empty-note", "—"));
        out.append(col);
      }
      return [out];
    }
    // the list starts on the selected day and runs a week ahead; the week before stays folded above
    function list() {
      var w = words(), out = [], toggle = el("button", "cal-prev");
      toggle.type = "button";
      toggle.setAttribute("aria-expanded", st.before ? "true" : "false");
      toggle.append(el("span", "caret", st.before ? "▾" : "▸"), st.before ? w.hideBefore : w.before);
      toggle.addEventListener("click", function () {
        st.before = !st.before;
        changed();
        var again = body.querySelector(".cal-prev");
        if (again) again.focus({ preventScroll: true });
      });
      out.push(toggle);
      for (var i = st.before ? -7 : 0; i < 8; i++) out.push(panel(addDays(st.day, i)));
      return out;
    }
    // what is on screen; a page still reading the days asked for (ready) keeps it there, drawn again with what it holds
    var shown = null;
    function draw() {
      var want = st, hold = shown && opts.ready && !opts.ready(state());
      if (hold) st = shown;
      try { paint(); } finally {
        if (hold) st = want;
        else shown = { view: st.view, day: st.day, before: st.before };
      }
    }
    function paint() {
      h3.replaceChildren.apply(h3, titleText());
      [].forEach.call(tabs.children, function (b) { var on = b.dataset.view === st.view; b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
      // the month picker follows the day while it is shut; open, it keeps what one is looking at
      if (pop.hidden) jump.set(window.ds.datePick.of("month", st.day));
      body.dataset.view = st.view;
      body.replaceChildren.apply(body, st.view === "month" ? month() : st.view === "week" ? week() : list());
    }
    function set(o) {
      o = o || {};
      if (VIEWS.indexOf(o.view) >= 0) st.view = o.view;
      if (o.value) st.day = o.value;
      draw();
    }
    draw();
    holder._dsCalendar = { draw: draw, set: set, go: go, today: goToday, state: state, el: root };
    return holder._dsCalendar;
  }

  // a day's default row, for a page that fills its panels itself (panel) and still wants the calendar's rows
  calendar.row = defaultRow;
  calendar.mark = mark;
  window.ds = window.ds || {};
  window.ds.calendar = calendar;
})();
/* Charts, taken from Studio's analysis. Each one draws into holder (its content replaced) and returns its element; with
   holder null it only returns it, for a page that builds its own tree. The colour of a series is a token, given as its
   name (color: "--c-bleu") and set as --n on the chart; the lines, labels and grounds come from the theme.
   ds.chart.line(holder, points, {color, formatDay, format, tall, area, ref, floor, marks, hover, now, nowLabel}): a curve, its highest and lowest
     values on its right, its first and last days under it. points: [{x: "2026-11-09", v: 1240}]; formatDay(x) and format(v)
     write them (a short date and a figure by default). A point may hold its time of day (8.17.0, a share's price every
     15 minutes: x "2026-11-05T09:00+01:00"): its day under the curve, its day and time under the pointer (« 5 nov. à
     9h00 »). Tall, a chart of its own (a share's price): taller, its middle
     day under it too; area fills its ground; ref: {v, label} a dashed level with its name (a cost price); floor: the
     lowest value the scale goes down to (0 for a balance), the level then at its true height above it; marks:
     [{x, label}] a dot on each day given (purchases), its label on hover; hover: the day and value under the pointer or
     the finger, with a cursor; now: the day that is today, when the curve goes on with what is foreseen: from it the
     curve is dashed and its ground paler, a thin rule stands on it, nowLabel over it (« aujourd’hui »).
   ds.chart.lines(holder, series, {format, short, keys, onToggle, summary}) (8.2.0, Bank's balances): several curves
     over the same days on one scale fitted to them (its round steps written on the left, the months under it), each
     curve's last value on its right in its colour, the pointer or the finger showing the day and each value. series:
     [{key, label, color, points: [{x: "2026-11-09", v}], area}], the days the same in each. Under it, a legend that
     switches: keys ([{key, label, color, value, on}], by default one per series with its last value), each a button
     that calls onToggle(key) (the page draws the chart again with what it keeps); a key off is greyed and struck.
     format(v) writes a full value (the legend, the bubble), short(v) a value where room is tight (the scale, the ends).
     The points may be days, weeks or months (8.11.0): each month is marked where its first point is, every month up to
     seven, one in two up to two years, beyond that each year at its first point (« 2024 »), one in two beyond ten.
     formatDay(x) writes a point's date in the bubble (a day by default).
   ds.chart.bars(holder, rows, {color, average, unit, short, value, onPick, top}): bars on a round scale (0, 500, 1 000…),
     the figure on each bar, a dashed line at the average, its value at the line's end (8.27.0: « moy. 2,9k€ »). top (8.1.0): a value the scale must reach, to share one scale
     between charts shown side by side (Studio's two Patreon accounts: give each the larger of their tallest bars). rows: [{key, label, value, parts: [{value, color}], live,
     title}]: parts stack their colours in the bar; live hatches a period still running; a "2026-11" key is named by its
     month. onPick(key) makes the bars buttons, value the one lit.
     Paired, with pairs: [{key, label, color}] (Bank's money in and out), each row carries one value per series under its
     key ({key: "2026-11", income: 3200, spending: 2104}): a bar per series side by side, their figures stacked over
     them on hover or when chosen, and a legend that adds each series up, written by format(v) (the figure and unit by
     default).
   ds.chart.heat(holder, counts, {color, to, from, weeks, steps, tip, below, legend, note}): a year of days, one square
     per day, a column per week, Monday on top, pale on a day with nothing, coloured from steps[0] (1), full from
     steps[1] (2); the days before from fade, those after to (today) are left out; below(weekStart) writes a figure
     under a week (what it gained), or {text, title} to say more on hover. counts: {"2026-11-09": 2}. In a card narrower than a year (740px, a phone) it
     scrolls sideways, opened on its last weeks.
   ds.chart.spark(holder, values, {color, top, tip}): small bars side by side, as tall as their value against top
     (a story's views against the best story shown).
   ds.chart.split(holder, parts, {format}): one bar split by share, then its legend. parts: [{label, value, color}].
   ds.chart.donut(holder, rows, {format, value, onPick, center}): a ring split by share, the total in its hole, and its
     legend beside it (under it on a phone), a row per slice: its colour, its name, its share, its amount. rows: [{key,
     label, value, color, note, tone}] (nothing at or under 0 is drawn; note: a word under the name, in red with tone
     "bad", in green with "good"); center: the word under the total (« dépensés »), or
     {value, label}; onPick(key) makes the slices and the rows buttons: a tap chooses one, which the hole then says,
     another tap lets it go (onPick(null)); value: the one chosen to start with; the slices are one stop of the keyboard, the arrows go round them;
     open(key, holder): what the chosen one opens, right under its row of the legend (holder, empty, for the page to
     fill, then or later), gone when it is let go or another is chosen.
   Each chart but the split (whose legend says it all in words) also tells a screen reader what it shows, in a sentence
   of its figures (its highest and lowest, its first and last, its total and shares), not shown on screen; summary
   (words, or a function given those words) says it otherwise. */
(function () {
  "use strict";
  var SVG = "http://www.w3.org/2000/svg";
  var _ = window.ds._, day = window.ds.day, english = _.english, el = _.el, tone = _.tone;
  var at = day.at, addDays = day.add, weekStart = day.weekStart, parisToday = day.today;
  // a figure and its word, agreeing (« 1 barre », « 0 jour », « 0 days »): ds.count, from ds.js, which this file follows
  function count(n, one, many) { return window.ds.count(n, one, many); }
  var WORDS = _.table({
    fr: { none: "rien", one: "1", at: " à ", many: function (n) { return n + " et plus"; }, live: "en cours", avg: "moy.",
          line: function (a) { return "Courbe du " + a.from + " au " + a.to + " : de " + a.first + " à " + a.last + ", au plus haut " + a.hi + ", au plus bas " + a.lo + "."; },
          lines: function (a) { return count(a.n, "courbe") + " du " + a.from + " au " + a.to + ", au " + a.to + " : " + a.lasts + "."; },
          off: "masqué", hide: function (x) { return "Masquer " + x; }, show: function (x) { return "Afficher " + x; },
          bars: function (a) { return count(a.n, "barre") + ", de " + a.from + " à " + a.to + " : la plus haute " + a.hi + " (" + a.hiAt + "), la plus basse " + a.lo + " (" + a.loAt + ")" + (a.avg ? ", moyenne " + a.avg : "") + "."; },
          pairs: function (a) { return count(a.n, "période") + ", de " + a.from + " à " + a.to + " : " + a.sums + "."; },
          heat: function (a) { return "Du " + a.from + " au " + a.to + " : " + count(a.days, "jour") + " avec au moins " + a.one + (a.many ? ", dont " + a.many + " avec " + a.two + " et plus" : "") + (a.best ? " ; le plus chargé, le " + a.best + " (" + a.bestN + ")" : "") + "."; },
          spark: function (a) { return count(a.n, "valeur") + ", de " + a.lo + " à " + a.hi + ", la dernière " + a.last + "."; },
          donut: function (a) { return "Total " + a.total + " en " + count(a.n, "part") + " : " + a.parts + "."; } },
    en: { none: "none", one: "1", at: " at ", many: function (n) { return n + " or more"; }, live: "running", avg: "avg.",
          line: function (a) { return "Curve from " + a.from + " to " + a.to + ": from " + a.first + " to " + a.last + ", highest " + a.hi + ", lowest " + a.lo + "."; },
          lines: function (a) { return count(a.n, "curve") + " from " + a.from + " to " + a.to + ", on " + a.to + ": " + a.lasts + "."; },
          off: "hidden", hide: function (x) { return "Hide " + x; }, show: function (x) { return "Show " + x; },
          bars: function (a) { return count(a.n, "bar") + ", from " + a.from + " to " + a.to + ": highest " + a.hi + " (" + a.hiAt + "), lowest " + a.lo + " (" + a.loAt + ")" + (a.avg ? ", average " + a.avg : "") + "."; },
          pairs: function (a) { return count(a.n, "period") + ", from " + a.from + " to " + a.to + ": " + a.sums + "."; },
          heat: function (a) { return "From " + a.from + " to " + a.to + ": " + count(a.days, "day") + " with at least " + a.one + (a.many ? ", " + a.many + " of them with " + a.two + " or more" : "") + (a.best ? "; the busiest, " + a.best + " (" + a.bestN + ")" : "") + "."; },
          spark: function (a) { return count(a.n, "value") + ", from " + a.lo + " to " + a.hi + ", the last " + a.last + "."; },
          donut: function (a) { return "Total " + a.total + " in " + count(a.n, "part") + ": " + a.parts + "."; } }
  });
  function words() { return _.words(WORDS); }
  function svg(name, attrs) {
    var e = document.createElementNS(SVG, name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function paint(e, color) { if (color) e.style.setProperty("--n", tone(color)); return e; }
  function put(holder, e) { holder = _.find(holder); if (holder) holder.replaceChildren.apply(holder, e ? [e] : []); return e; }
  function num(v) { return window.ds.number(v); }
  // big figures made short where room is tight: 1 240 → 1,2k, 12 500 → 13k
  function short(v) {
    var a = Math.abs(v);
    if (a < 1000) return num(Math.round(v));
    return (a < 10000 ? window.ds.number(Math.round(v / 100) / 10, Math.round(v / 100) % 10 ? 1 : 0) : num(Math.round(v / 1000))) + "k";
  }
  // what a screen reader hears of a chart: the sentence of its figures, or the page's own words (summary)
  function summed(e, text, o, role) {
    var said = typeof o.summary === "function" ? o.summary(text) : o.summary != null ? String(o.summary) : text;
    if (role) e.setAttribute("role", role);
    e.setAttribute("aria-label", said);
    return e;
  }
  function monthShort(m) { return _.intl("DateTimeFormat", english() ? "en-GB" : "fr-FR", { timeZone: "UTC", month: "short" }).format(at(m + "-15")).replace(".", ""); }

  /* the curve: drawn in a 100 × 30 box stretched to the chart's width (100 × 60 when tall), its lines kept thin whatever
     the stretch. Tall, it is a chart of its own: its middle day under it as well, its ground filled with area; ref draws
     a dashed level with its name (a cost price), marks a dot on the days given (purchases), hover the day and value under
     the pointer or the finger, with a cursor */
  function line(holder, points, o) {
    o = o || {};
    var pts = (points || []).filter(function (p) { return p && typeof p.v === "number"; });
    if (pts.length < 2) return put(holder, null);
    // a point's day; one that holds its time of day (8.17.0) says its day under the curve, its day and time under the pointer
    var timed = function (x) { return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(x); };
    var label = o.formatDay || function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x) || timed(x) ? window.ds.date(x, "day") : String(x); };
    var when = o.formatDay || function (x) { return timed(x) ? window.ds.date(x, "day") + words().at + window.ds.time(x) : label(x); };
    var value = o.format || num;
    var ref = o.ref && typeof o.ref.v === "number" ? o.ref : null;
    var vals = pts.map(function (p) { return p.v; }), all = ref ? vals.concat([ref.v]) : vals;
    // the scale goes down to the floor when one is given, whatever the lowest value
    if (typeof o.floor === "number") all = all.concat([o.floor]);
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), span = hi - lo || 1;
    var H = o.tall ? 60 : 30, top = 2, bot = H - 2;
    function X(i) { return i / (pts.length - 1) * 100; }
    function Y(v) { return bot - (v - lo) / span * (bot - top); }
    var s = svg("svg", { viewBox: "0 0 100 " + H, preserveAspectRatio: "none", "aria-hidden": "true", "class": "chart-line-svg" });
    [top, bot].forEach(function (y) { s.append(svg("line", { x1: "0", x2: "100", y1: String(y), y2: String(y), "class": "chart-rule", "vector-effect": "non-scaling-stroke" })); });
    var coords = vals.map(function (v, i) { return X(i).toFixed(2) + "," + Y(v).toFixed(2); });
    // today, when what follows it is foreseen: the last point on or before it
    var now = -1;
    if (o.now != null) { for (var n = 0; n < pts.length; n++) { if (String(pts[n].x) <= String(o.now)) now = n; } }
    var cut = now >= 0 && now < pts.length - 1 ? now : -1;
    var done = cut >= 0 ? coords.slice(0, cut + 1) : coords, ahead = cut >= 0 ? coords.slice(cut) : [];
    if (o.area) {
      s.append(svg("polygon", { "class": "chart-area", points: "0," + bot + " " + done.join(" ") + " " + X(cut >= 0 ? cut : pts.length - 1).toFixed(2) + "," + bot }));
      if (ahead.length) s.append(svg("polygon", { "class": "chart-area is-ahead", points: X(cut).toFixed(2) + "," + bot + " " + ahead.join(" ") + " 100," + bot }));
    }
    if (ref) s.append(svg("line", { x1: "0", x2: "100", y1: Y(ref.v).toFixed(2), y2: Y(ref.v).toFixed(2), "class": "chart-ref", "vector-effect": "non-scaling-stroke" }));
    if (done.length > 1) s.append(svg("polyline", { "class": "chart-path", "vector-effect": "non-scaling-stroke", points: done.join(" ") }));
    if (ahead.length) s.append(svg("polyline", { "class": "chart-path is-ahead", "vector-effect": "non-scaling-stroke", points: ahead.join(" ") }));
    var first = pts[0], last = pts[pts.length - 1];
    var box = paint(el("div", "chart-line" + (o.tall ? " is-tall" : "") + (o.hover ? " is-hover" : "")), o.color), plot = el("div", "chart-line-plot");
    var ys = el("div", "chart-line-y"), xs = el("div", "chart-line-x");
    summed(box, words().line({ from: label(first.x), to: label(last.x), first: value(first.v), last: value(last.v), hi: value(Math.max.apply(null, vals)), lo: value(Math.min.apply(null, vals)) }), o, "img");
    box.title = o.hover ? "" : value(first.v) + " (" + label(first.x) + ") → " + value(last.v) + " (" + label(last.x) + ")";
    plot.append(s);
    // what lies over the curve, placed in shares of its box: the level's name, the dots, the cursor and its bubble
    function at(e, i, v) { e.style.left = X(i) + "%"; e.style.top = (Y(v) / H * 100) + "%"; return e; }
    if (ref && ref.label) {
      var name = el("span", "chart-ref-l", ref.label);
      name.style.top = (Y(ref.v) / H * 100) + "%";
      plot.append(name);
    }
    if (cut >= 0) {
      var rule = el("i", "chart-now");
      rule.style.left = X(cut) + "%";
      if (o.nowLabel) rule.append(el("span", "chart-now-l", o.nowLabel));
      plot.append(rule);
    }
    (o.marks || []).forEach(function (m) {
      var i = -1;
      for (var k = 0; k < pts.length; k++) { if (String(pts[k].x) >= String(m.x)) { i = k; break; } }
      if (i < 0) return;
      var dot = at(el("i", "chart-mark"), i, pts[i].v);
      if (m.label) dot.title = m.label;
      plot.append(dot);
    });
    if (o.hover) {
      var cur = el("i", "chart-cursor"), dot = el("i", "chart-dot"), tip = el("span", "chart-tip");
      cur.hidden = dot.hidden = tip.hidden = true;
      plot.append(cur, dot, tip);
      var show = function (e) {
        var r = plot.getBoundingClientRect();
        if (!r.width) return;
        var i = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (pts.length - 1));
        cur.style.left = X(i) + "%";
        at(dot, i, pts[i].v);
        tip.textContent = when(pts[i].x) + " · " + value(pts[i].v);
        cur.hidden = dot.hidden = tip.hidden = false;
        // the bubble stays within the chart
        var w = tip.offsetWidth, x = X(i) / 100 * r.width;
        tip.style.left = Math.min(Math.max(x, w / 2), r.width - w / 2) + "px";
      };
      var hide = function () { cur.hidden = dot.hidden = tip.hidden = true; };
      plot.addEventListener("pointermove", show);
      plot.addEventListener("pointerdown", show);
      plot.addEventListener("pointerleave", hide);
    }
    ys.append(el("span", "", value(hi)));
    if (hi !== lo) ys.append(el("span", "", value(lo)));
    xs.append(el("span", "", label(first.x)));
    if (o.tall && pts.length > 2) xs.append(el("span", "", label(pts[Math.floor((pts.length - 1) / 2)].x)));
    xs.append(el("span", "", label(last.x)));
    box.append(plot, ys, xs);
    return put(holder, box);
  }

  /* several curves on one scale fitted to them (8.2.0): round steps around their lowest and highest values, not from 0,
     so that a balance's moves stay readable; drawn in a 1000 × 240 box stretched to the chart's width, the lines kept
     thin. The scale's steps and the months are HTML over it, the last values in a column of their own on its right
     (moved apart when two would touch, left out when there is no room near their curve) */
  function lines(holder, series, o) {
    o = o || {};
    var all = (series || []).filter(function (x) { return x && x.points && x.points.length > 1; });
    var value = o.format || num, tight = o.short || short, w = words();
    var keys = o.keys || all.map(function (x) { return { key: x.key, label: x.label, color: x.color, value: x.points[x.points.length - 1].v, on: true }; });
    var box = el("div", "chart-lines");
    var legend = el("div", "chart-lines-keys");
    keys.forEach(function (k) {
      var b = paint(el("button", "chart-lines-key"), k.color);
      b.type = "button";
      b.setAttribute("aria-pressed", k.on === false ? "false" : "true");
      b.title = (k.on === false ? w.show : w.hide)(k.label);
      b.append(el("i", "swatch"), el("span", "", k.label), k.value != null ? el("b", "", value(k.value)) : null);
      if (o.onToggle) b.addEventListener("click", function () { o.onToggle(k.key); });
      else b.disabled = true;
      legend.append(b);
    });
    if (!all.length) { box.append(el("p", "empty-note", w.none), legend); return put(holder, box); }
    var days = all[0].points.map(function (p) { return p.x; }), n = days.length;
    var vals = [];
    all.forEach(function (x) { x.points.forEach(function (p) { if (typeof p.v === "number") vals.push(p.v); }); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), range = Math.max(hi - lo, Math.abs(hi) * 0.02, 1);
    var raw = range / 4, p10 = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 2.5, 5, 10].map(function (m) { return m * p10; }).filter(function (v) { return v >= raw; })[0];
    var bottom = Math.floor(lo / step) * step, top = Math.ceil(hi / step) * step;
    if (top === bottom) top = bottom + step;
    var W = 1000, H = 240;
    function X(i) { return n > 1 ? i / (n - 1) * W : 0; }
    function Y(v) { return H - (v - bottom) / (top - bottom) * H; }
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, preserveAspectRatio: "none", "aria-hidden": "true", "class": "chart-lines-svg" });
    var steps = [];
    for (var t = bottom; t <= top + step / 1e6; t += step) steps.push(t);
    steps.forEach(function (t) { s.append(svg("line", { x1: "0", x2: String(W), y1: Y(t).toFixed(1), y2: Y(t).toFixed(1), "class": "chart-rule", "vector-effect": "non-scaling-stroke" })); });
    all.forEach(function (x) {
      var pts = x.points.map(function (q, i) { return X(i).toFixed(1) + "," + Y(q.v).toFixed(1); });
      if (x.area) s.append(paint(svg("polygon", { "class": "chart-area", points: "0," + H + " " + pts.join(" ") + " " + W + "," + H }), x.color));
      s.append(paint(svg("polyline", { "class": "chart-path", "vector-effect": "non-scaling-stroke", points: pts.join(" ") }), x.color));
    });
    var plot = el("div", "chart-lines-plot"), ends = el("div", "chart-lines-ends"), months = el("div", "chart-lines-x");
    plot.append(s);
    steps.forEach(function (t) {
      var l = el("span", "chart-lines-y", t === 0 ? "0" : tight(t));
      l.style.top = (Y(t) / H * 100) + "%";
      plot.append(l);
    });
    // the months where their first point is (a day, a week's or a month's point: 8.11.0, they had to fall on a 1st), one
    // in two beyond seven of them; beyond two years each year where its first point is, one in two beyond ten
    var firsts = [], years = [];
    days.forEach(function (d, i) {
      var m = String(d).slice(0, 7), before = i ? String(days[i - 1]).slice(0, 7) : null;
      if (before !== null && m !== before) firsts.push(i);
      else if (before === null && /-01$/.test(String(d))) firsts.push(i);
      // a year where its first point is; the first point's own when it opens its January
      if (before !== null ? m.slice(0, 4) !== before.slice(0, 4) : m.slice(5, 7) === "01") years.push(i);
    });
    var spanMonths = (function () { var a = String(days[0]), b = String(days[n - 1]); return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + +b.slice(5, 7) - +a.slice(5, 7); })();
    var marks = spanMonths > 24 ? years.filter(function (i, k) { return years.length <= 10 || k % 2 === 0; })
        .map(function (i) { return [i, String(days[i]).slice(0, 4)]; })
      : firsts.filter(function (i, k) { return firsts.length <= 7 || k % 2 === 0; }).map(function (i) { return [i, monthShort(String(days[i]).slice(0, 7))]; });
    marks.forEach(function (mk) {
      // a mark on the left edge is laid from it, the others are centred on their first point
      var m = el("span", X(mk[0]) / W < 0.04 ? "is-edge" : "", mk[1]);
      m.style.left = (X(mk[0]) / W * 100) + "%";
      months.append(m);
    });
    // each curve's last value on its right, in its colour, beside its curve: the largest first, each at its curve's height
    // or at most one label away, never on another and never out of the plot. One that finds no room is left out, the
    // legend giving every value: eleven accounts packed under 10k€ ran down past the months onto the legend (8.3.1)
    var GAP = 7, placed = [];
    all.map(function (x) { var v = x.points[n - 1].v; return { y: Y(v) / H * 100, v: v, text: tight(v), color: x.color }; })
      .sort(function (a, b) { return Math.abs(b.v) - Math.abs(a.v); })
      .forEach(function (e) {
        var spots = [e.y];
        placed.forEach(function (q) { spots.push(q.y - GAP, q.y + GAP); });
        var free = spots.filter(function (y) {
          return y >= 0 && y <= 100 && Math.abs(y - e.y) <= GAP + 1e-6 && placed.every(function (q) { return Math.abs(q.y - y) >= GAP - 1e-6; });
        }).sort(function (a, b) { return Math.abs(a - e.y) - Math.abs(b - e.y); });
        if (free.length) placed.push({ y: free[0], text: e.text, color: e.color });
      });
    placed.forEach(function (e) { var v = paint(el("span", "chart-lines-end", e.text), e.color); v.style.top = e.y + "%"; ends.append(v); });
    // the column as wide as its longest figure (8.12.1), the figures being in a font of even widths
    var longest = placed.reduce(function (a, e) { return e.text.length > a.length ? e.text : a; }, "");
    if (longest) { var sizer = el("span", "chart-lines-ends-size", longest); sizer.setAttribute("aria-hidden", "true"); ends.append(sizer); }
    // the pointer or the finger: the day, and each curve's value on it
    var cur = el("i", "chart-cursor"), tip = el("span", "chart-tip chart-lines-tip");
    cur.hidden = tip.hidden = true;
    plot.append(cur, tip);
    var dayText = o.formatDay || function (x) { return window.ds.date(x, "day"); };
    function show(e) {
      var r = plot.getBoundingClientRect();
      if (!r.width) return;
      var i = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (n - 1));
      cur.style.left = (X(i) / W * 100) + "%";
      tip.replaceChildren(el("b", "", dayText(days[i])));
      all.forEach(function (x) { var line = paint(el("span", "", ""), x.color); line.append(el("i", "swatch"), x.label + " " + value(x.points[i].v)); tip.append(line); });
      cur.hidden = tip.hidden = false;
      // beside the cursor, on the side with room, so that it never leaves the plot
      var tw = tip.offsetWidth, px = X(i) / W * r.width, gap = 8;
      tip.style.left = (px + gap + tw <= r.width ? px + gap : Math.max(0, px - gap - tw)) + "px";
    }
    function hide() { cur.hidden = tip.hidden = true; }
    plot.addEventListener("pointermove", show);
    plot.addEventListener("pointerdown", show);
    plot.addEventListener("pointerleave", hide);
    summed(box, w.lines({ n: all.length, from: dayText(days[0]), to: dayText(days[n - 1]),
      lasts: all.map(function (x) { return x.label + " " + value(x.points[n - 1].v); }).join(", ") }), o, "img");
    box.append(el("div", "chart-lines-body", [plot, ends, months]), legend);
    // laid out, a mark that would touch the one before it is left out (8.11.1: the year on the left edge ran into the
    // next one on a phone, « 20192020 »), keeping an even step: one in two, three… from the first (8.11.2: leaving out
    // only the touching ones gave « 2023 · 2025 2026 »). One that would pass the right edge is laid from it. Done again
    // whenever the chart's width changes, and once it shows when it was drawn hidden, in a tab not open yet (8.12.0)
    function clear() {
      var marks = [].slice.call(months.children), edge = months.getBoundingClientRect().right;
      marks.forEach(function (m) { m.hidden = false; m.classList.remove("is-end"); });
      var rects = marks.map(function (m) { return m.getBoundingClientRect(); });
      if (!rects.length || !rects[0].width) return;
      marks.forEach(function (m, i) {
        if (rects[i].right > edge + 0.5 && !m.classList.contains("is-edge")) { m.classList.add("is-end"); rects[i] = m.getBoundingClientRect(); }
      });
      for (var step = 1; step < marks.length; step++) {
        var right = -Infinity, fits = true;
        for (var i = 0; i < marks.length && fits; i += step) {
          if (rects[i].left < right + 6) fits = false;
          right = rects[i].right;
        }
        if (fits) break;
      }
      marks.forEach(function (m, i) { m.hidden = i % step !== 0; });
    }
    if (window.ResizeObserver) {
      var watch = new ResizeObserver(function () { if (!months.isConnected) watch.disconnect(); else clear(); });
      watch.observe(months);
    } else if (window.requestAnimationFrame) requestAnimationFrame(clear);
    return put(holder, box);
  }

  /* a round scale of four or five steps (500, 1 000, 2 000…), its top step above the tallest bar and the average */
  function scale(max) {
    var raw = Math.max(max, 1) / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 2.5, 5, 10].map(function (m) { return m * p; }).filter(function (v) { return v >= raw; })[0];
    var top = Math.ceil(Math.max(max, 1) / step) * step, ticks = [];
    for (var t = 0; t <= top + 1e-6; t += step) ticks.push(t);
    return { top: top, ticks: ticks };
  }
  /* months must never touch: up to a year every month is named, up to two one in three, beyond only each January's year.
     The year goes with January, and with the first month unless a January follows right after it */
  function monthLabel(key, i, n) {
    var mo = +key.slice(5, 7), yr = key.slice(0, 4);
    if (n > 24) return mo === 1 ? yr : "";
    if (n > 12) return mo === 1 ? yr : (mo - 1) % 3 === 0 ? monthShort(key) : "";
    return [monthShort(key), mo === 1 || (i === 0 && mo < 11) ? " " + yr.slice(2) : ""];
  }
  function bars(holder, rows, o) {
    o = o || {};
    rows = rows || [];
    if (!rows.length) return put(holder, null);
    var n = rows.length, fig = o.short || short, unit = o.unit || "", avg = typeof o.average === "number" ? o.average : null;
    var pairs = o.pairs && o.pairs.length ? o.pairs : null, say = o.format || function (v) { return fig(v) + unit; };
    // paired, the scale is the tallest of every series
    function top(r) { return pairs ? Math.max.apply(null, pairs.map(function (q) { return r[q.key] || 0; })) : r.value || 0; }
    var sc = scale(Math.max.apply(null, rows.map(top).concat([avg || 0, +o.top || 0])));
    function pc(v) { return (Math.max(0, v) / sc.top * 100).toFixed(2) + "%"; }
    var box = paint(el("div", "chart-bars" + (n > 12 ? " is-dense" : "") + (pairs ? " is-pairs" : "")), o.color), axis = el("div", "chart-bars-axis"), grid = el("div", "chart-bars-grid"), cols = el("div", "chart-bars-cols");
    if (pairs) box.style.setProperty("--pairs", String(pairs.length));
    var labels = sc.ticks.map(function (v) { return v ? fig(v) + unit : "0"; });
    // the scale's gutter is as wide as its longest figure, in the figures' own characters
    box.style.setProperty("--axc", String(Math.max.apply(null, labels.map(function (s) { return s.length; }))));
    box.style.setProperty("--cols", String(n));
    axis.setAttribute("aria-hidden", "true");
    grid.setAttribute("aria-hidden", "true");
    sc.ticks.forEach(function (v, i) {
      var s = el("span", "", labels[i]);
      s.style.bottom = pc(v);
      axis.append(s);
      if (v) { var g = el("i"); g.style.bottom = pc(v); grid.append(g); }
    });
    box.append(axis, grid);
    if (avg != null) {
      // its value at the end of the line (8.27.0): « moy. » over the figure, in a gutter on the right as wide as the
      // longer of the two, clear of the bars and their figures
      var a = el("div", "chart-bars-avg"), ai = el("i"), at = el("span"), aw = words().avg, av = say(avg);
      a.setAttribute("aria-hidden", "true");
      ai.style.bottom = pc(avg);
      at.style.bottom = pc(avg);
      at.append(el("span", "", aw), el("span", "", av));
      a.append(ai, at);
      box.classList.add("has-avg");
      box.style.setProperty("--avc", String(Math.max(aw.length, av.length)));
      box.append(a);
    }
    // a column's bars side by side, one per series; their figures stacked over the tallest, in each series' colour
    function pair(area, r) {
      var high = 0, vs = el("span", "chart-bar-vs");
      pairs.forEach(function (q) {
        var v = r[q.key] || 0, fill = paint(el("span", "chart-bar-fill"), q.color), stack = el("span", "chart-bar-stack");
        // a bar of nothing still shows as a line on the base
        fill.style.height = pc(Math.max(v, sc.top / 200));
        stack.append(el("i"));
        fill.append(stack);
        area.append(fill);
        vs.append(paint(el("span", "chart-bar-v", fig(v)), q.color));
        high = Math.max(high, v);
      });
      vs.style.bottom = pc(high);
      area.append(vs);
    }
    rows.forEach(function (r, i) {
      var c = el(o.onPick ? "button" : "div", "chart-bar" + (r.key === o.value ? " is-on" : "") + (r.live ? " is-live" : "") + ((n - 1 - i) % 2 ? " is-alt" : ""));
      var area = el("span", "chart-bar-area");
      if (pairs) pair(area, r);
      else {
        var fill = el("span", "chart-bar-fill"), stack = el("span", "chart-bar-stack");
        // a bar of nothing still shows as a line on the base
        fill.style.height = pc(Math.max(r.value || 0, sc.top / 200));
        var parts = r.parts && r.parts.length ? r.parts : [{ value: r.value || 0 }], whole = parts.reduce(function (s, p) { return s + (p.value > 0 ? p.value : 0); }, 0) || 1;
        parts.forEach(function (p) {
          if (!(p.value > 0) && parts.length > 1) return;
          var part = el("i");
          part.style.flex = String((p.value > 0 ? p.value : 1) / whole);
          if (p.color) part.style.backgroundColor = tone(p.color);
          stack.append(part);
        });
        fill.append(el("span", "chart-bar-v", fig(r.value || 0)), stack);
        area.append(fill);
      }
      // a month's year is its own span: a phone leaves it out, where the names would touch
      var name = r.label != null ? [String(r.label), ""] : /^\d{4}-\d{2}$/.test(r.key || "") ? [].concat(monthLabel(r.key, i, n), "").slice(0, 2) : [String(r.key), ""];
      var lab = el("span", "chart-bar-l", name[0]);
      if (name[1]) lab.append(el("span", "chart-bar-yr", name[1]));
      name = name[0] + name[1];
      c.append(area, lab);
      var figs = pairs ? pairs.map(function (q) { return q.label + " " + say(r[q.key] || 0); }).join(" · ") : fig(r.value || 0) + unit;
      c.title = r.title || (name + " · " + figs + (r.live ? " (" + words().live + ")" : ""));
      if (o.onPick) {
        c.type = "button";
        c.setAttribute("aria-pressed", r.key === o.value ? "true" : "false");
        c.addEventListener("click", function () {
          [].forEach.call(cols.children, function (x) { x.classList.toggle("is-on", x === c); x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
          o.onPick(r.key);
        });
      }
      cols.append(c);
    });
    box.append(cols);
    if (pairs) {
      // the series under the bars: a colour, a name, what they add up to
      var legend = el("div", "chart-bars-legend");
      pairs.forEach(function (q) {
        var s = el("span"), sum = rows.reduce(function (t, r) { return t + (r[q.key] || 0); }, 0);
        s.append(paint(el("i", "chart-key"), q.color), q.label, el("b", "", say(sum)));
        legend.append(s);
      });
      box.append(legend);
    }
    // in words, for a screen reader: the highest and the lowest, or what each series adds up to
    var named = rows.map(function (r) { return r.label != null ? String(r.label) : /^\d{4}-\d{2}$/.test(r.key || "") ? monthShort(r.key) + " " + r.key.slice(0, 4) : String(r.key); });
    var told;
    if (pairs) told = words().pairs({ n: n, from: named[0], to: named[n - 1], sums: pairs.map(function (q) { return q.label + " " + say(rows.reduce(function (t, r) { return t + (r[q.key] || 0); }, 0)); }).join(", ") });
    else {
      var hiI = 0, loI = 0;
      rows.forEach(function (r, i) { if ((r.value || 0) > (rows[hiI].value || 0)) hiI = i; if ((r.value || 0) < (rows[loI].value || 0)) loI = i; });
      told = words().bars({ n: n, from: named[0], to: named[n - 1], hi: say(rows[hiI].value || 0), hiAt: named[hiI], lo: say(rows[loI].value || 0), loAt: named[loI], avg: avg != null ? say(avg) : "" });
    }
    summed(box, told, o, o.onPick ? "group" : "img");
    return put(holder, box);
  }

  function heat(holder, counts, o) {
    o = o || {};
    counts = counts || {};
    var w = words(), to = o.to || parisToday(), steps = o.steps || [1, 2], weeks = o.weeks || 53, from = o.from || null;
    var title = o.tip || function (key, n) { return window.ds.date(key, "day") + " · " + n; };
    var lastWeek = weekStart(to), blocks = Math.max(1, Math.ceil(weeks / 53)), box = paint(el("div", "chart-heat"), o.color), scroll = el("div", "chart-heat-scroll");
    // always whole years of 53 weeks, so that the squares keep their size; a longer span stacks them, the latest first
    for (var b = 0; b < blocks; b++) {
      var year = el("div", "chart-heat-year"), dow = el("div", "chart-heat-dow"), main = el("div", "chart-heat-main");
      var mos = el("div", "chart-heat-months"), days = el("div", "chart-heat-days"), below = o.below ? el("div", "chart-heat-below") : null;
      ["", 1, "", 3, "", 5, "", 7].forEach(function (d) {
        dow.append(el("span", "", d ? _.intl("DateTimeFormat", english() ? "en-GB" : "fr-FR", { timeZone: "UTC", weekday: "short" }).format(at(addDays("2026-11-08", d))).replace(".", "") : ""));
      });
      if (below) dow.append(el("span"));
      for (var k = 52; k >= 0; k--) {
        var ws = addDays(lastWeek, -7 * (k + 53 * b)), lab = "";
        // a month is named over the week that holds its first day
        for (var j = 0; j < 7; j++) { var dj = addDays(ws, j); if (dj.slice(8) === "01") lab = monthShort(dj.slice(0, 7)) + (dj.slice(5, 7) === "01" ? " " + dj.slice(2, 4) : ""); }
        mos.append(el("span", "", lab));
        // what the week brought: a figure, or {text, title} for a word on hover
        if (below) {
          var g = from && addDays(ws, 6) < from ? null : o.below(ws), gs = el("span", "", g == null ? "" : String(g && typeof g === "object" ? g.text : g));
          if (g && typeof g === "object" && g.title) gs.title = g.title;
          below.append(gs);
        }
        for (var i = 0; i < 7; i++) {
          var day = addDays(ws, i), c = day > to ? 0 : counts[day] || 0;
          var sq = el("i", "heat-day" + (c >= steps[1] ? " is-2" : c >= steps[0] ? " is-1" : "") + (day > to ? " is-future" : "") + (from && day < from ? " is-out" : ""));
          sq.dataset.day = day;
          if (day <= to) sq.title = title(day, c);
          days.append(sq);
        }
      }
      main.append(mos, days);
      if (below) { main.append(below); year.classList.add("has-below"); }
      year.append(dow, main);
      scroll.append(year);
    }
    var lg = o.legend || [w.none, w.one, w.many(steps[1])], legend = el("div", "chart-heat-legend");
    ["", "is-1", "is-2"].forEach(function (cls, i) { var s = el("span"), k = el("i", "heat-day " + cls); s.append(k, lg[i]); legend.append(s); });
    if (o.note) legend.append(el("span", "chart-heat-note", o.note));
    box.append(scroll, legend);
    // in words, for a screen reader: the days that had something, and the busiest
    var first = addDays(lastWeek, -7 * (53 * blocks - 1)), start = from && from > first ? from : first, seen = 0, many = 0, best = null;
    Object.keys(counts).forEach(function (k) {
      var c = counts[k] || 0;
      if (k < start || k > to || c < steps[0]) return;
      seen += 1;
      if (c >= steps[1]) many += 1;
      if (!best || c > counts[best] || (c === counts[best] && k > best)) best = k;
    });
    summed(box, w.heat({ from: window.ds.date(start), to: window.ds.date(to), days: seen, one: steps[0], many: many, two: steps[1], best: best ? window.ds.date(best) : "", bestN: best ? num(counts[best]) : "" }), o, "img");
    // opened on the latest weeks when the year is wider than the screen
    requestAnimationFrame(function () { scroll.scrollLeft = scroll.scrollWidth; });
    return put(holder, box);
  }

  function spark(holder, values, o) {
    o = o || {};
    values = values || [];
    var top = o.top || Math.max.apply(null, values.concat([1])), box = paint(el("span", "chart-spark"), o.color);
    var told = o.tip || num;
    if (values.length) summed(box, words().spark({ n: values.length, lo: told(Math.min.apply(null, values)), hi: told(Math.max.apply(null, values)), last: told(values[values.length - 1]) }), o, "img");
    else box.setAttribute("aria-hidden", "true");
    values.forEach(function (v) {
      var b = el("i");
      // the smallest still shows
      b.style.height = Math.max(8, Math.round(v / top * 100)) + "%";
      b.title = o.tip ? o.tip(v) : num(v);
      box.append(b);
    });
    return put(holder, box);
  }

  function split(holder, parts, o) {
    o = o || {};
    var format = o.format || num, all = (parts || []).filter(function (p) { return p.value > 0; }), total = all.reduce(function (s, p) { return s + p.value; }, 0);
    if (!total) return put(holder, null);
    var box = el("div", "chart-split"), bar = el("div", "chart-split-bar"), legend = el("div", "chart-split-legend");
    all.forEach(function (p) {
      var share = p.value / total, piece = el("i"), key = el("span"), dot = paint(el("i", "chart-key"), p.color);
      piece.style.width = (share * 100).toFixed(2) + "%";
      if (p.color) piece.style.background = tone(p.color);
      piece.title = p.label + " · " + format(p.value);
      bar.append(piece);
      key.append(dot, p.label, el("b", "", format(p.value)), el("em", "", Math.round(share * 100) + "%"));
      legend.append(key);
    });
    box.append(bar, legend);
    return put(holder, box);
  }

  /* the donut, taken from Bank's spending: a ring drawn in a 200 × 200 box from the top, clockwise, a hair of room between
     its slices; a figure in its hole, the legend beside it */
  function donut(holder, rows, o) {
    o = o || {};
    var format = o.format || num, all = (rows || []).filter(function (x) { return x && x.value > 0; });
    var total = all.reduce(function (s, x) { return s + x.value; }, 0);
    if (!total) return put(holder, null);
    var R = 90, r = 60, gap = all.length > 1 ? 0.02 : 0, angle = -Math.PI / 2;
    var box = el("div", "chart-donut" + (o.onPick ? " is-pick" : "")), ring = el("div", "chart-donut-ring"), legend = el("ul", "chart-donut-legend");
    var s = svg("svg", { viewBox: "0 0 200 200", "class": "chart-donut-svg" }), mid = el("div", "chart-donut-c"), big = el("b"), word = el("small");
    var c = o.center == null ? {} : typeof o.center === "object" ? o.center : { label: String(o.center) };
    var keys = all.map(function (x) { return String(x.key != null ? x.key : x.label); }), on = o.value == null ? null : String(o.value);
    var slices = [], items = [], told = [];
    function pt(a, rad) { return (100 + rad * Math.cos(a)).toFixed(2) + " " + (100 + rad * Math.sin(a)).toFixed(2); }
    all.forEach(function (x, i) {
      var sweep = x.value / total * Math.PI * 2, a0 = angle + gap / 2, a1 = all.length > 1 ? angle + sweep - gap / 2 : angle + Math.PI * 2 - 0.0001;
      // the smallest share still shows as a sliver
      if (a1 - a0 < 0.004) a1 = a0 + 0.004;
      var arc = a1 - a0 > Math.PI ? 1 : 0, half = angle + sweep / 2, pct = Math.round(x.value / total * 100);
      angle += sweep;
      var said = x.label + " · " + format(x.value) + " · " + pct + "%";
      told.push(said);
      var path = paint(svg("path", { "class": "chart-donut-slice",
        d: "M " + pt(a0, R) + " A " + R + " " + R + " 0 " + arc + " 1 " + pt(a1, R) + " L " + pt(a1, r) + " A " + r + " " + r + " 0 " + arc + " 0 " + pt(a0, r) + " Z" }), x.color);
      // chosen or under the pointer, a slice moves out a little along its middle
      path.style.setProperty("--dx", (Math.cos(half) * 5).toFixed(2));
      path.style.setProperty("--dy", (Math.sin(half) * 5).toFixed(2));
      var tip = svg("title");
      tip.textContent = said;
      path.append(tip);
      s.append(path);
      slices.push(path);
      var li = el("li"), row = el(o.onPick ? "button" : "div", "chart-donut-row");
      // a row may say a word under its name (note), in a colour (tone: bad, good): what rose against the usual
      var name = el("span", "chart-donut-l", x.label);
      if (x.note) name.append(el("small", "chart-donut-n" + (x.tone ? " is-" + x.tone : ""), x.note));
      row.append(paint(el("i", "chart-key"), x.color), name, el("em", "", pct + "%"), el("b", "", format(x.value)));
      li.append(row);
      legend.append(li);
      items.push(row);
      if (!o.onPick) return;
      path.setAttribute("role", "button");
      path.setAttribute("aria-label", said);
      path.addEventListener("click", function () { choose(i, true); });
      // the slices are one stop of the keyboard: the arrows go round the ring, Enter or Space takes one
      path.addEventListener("keydown", function (e) {
        var n = slices.length, to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
        if (to != null) { e.preventDefault(); rove((to + n) % n, true); }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(i, true); }
      });
      row.type = "button";
      row.addEventListener("click", function () { choose(i, true); });
    });
    if (o.onPick) s.setAttribute("role", "group");
    else {
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", told.join(", "));
    }
    function rove(i, focus) {
      if (!o.onPick) return;
      slices.forEach(function (p, k) { p.setAttribute("tabindex", k === i ? "0" : "-1"); });
      if (focus) slices[i].focus();
    }
    // what the chosen one opens, under its row
    var opened = null;
    function openUnder(at) {
      if (opened) { opened.remove(); opened = null; }
      if (!o.open || at < 0) return;
      var holder = el("div", "chart-donut-more");
      opened = el("li", "chart-donut-open");
      opened.append(holder);
      items[at].parentNode.after(opened);
      o.open(keys[at], holder);
    }
    // a tap chooses a slice, another tap on it lets it go; the hole says the chosen one, else the total
    function choose(i, user) {
      var k = i == null ? null : keys[i];
      if (user) on = on === k ? null : k;
      var at = on == null ? -1 : keys.indexOf(on);
      box.classList.toggle("has-on", at >= 0);
      slices.forEach(function (p, j) { p.classList.toggle("is-on", j === at); if (o.onPick) p.setAttribute("aria-pressed", j === at ? "true" : "false"); });
      items.forEach(function (b, j) { b.classList.toggle("is-on", j === at); if (o.onPick) b.setAttribute("aria-pressed", j === at ? "true" : "false"); });
      big.textContent = at >= 0 ? format(all[at].value) : c.value != null ? String(c.value) : format(total);
      word.textContent = at >= 0 ? all[at].label : c.label || "";
      word.hidden = !word.textContent;
      openUnder(at);
      if (user) { rove(i, false); o.onPick(on); }
    }
    mid.setAttribute("aria-live", "polite");
    mid.append(big, word);
    // in words, for a screen reader: the total and each share
    summed(box, words().donut({ total: format(total), n: all.length, parts: all.map(function (x) { return x.label + " " + Math.round(x.value / total * 100) + " % (" + format(x.value) + ")"; }).join(", ") }), o, "group");
    ring.append(s, mid);
    box.append(ring, legend);
    choose(null, false);
    rove(Math.max(0, on == null ? 0 : keys.indexOf(on)), false);
    return put(holder, box);
  }

  window.ds = window.ds || {};
  window.ds.chart = { line: line, lines: lines, bars: bars, heat: heat, spark: spark, split: split, donut: donut };
})();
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
/* ds.reorder(list, {item, handle, onEnd}): the items of list, put in another order by their grip (src/reorder.css).
   item: what an item is among list's children (a selector; all of them by default); handle: its grip (".grip").
   With the mouse or a finger, the item follows the pointer and the others make room for it; near the top or the
   bottom of the screen the page scrolls along. With the keyboard, ↑ and ↓ on a grip move its item by one.
   A list inside an item (the accounts of a bank) is a list of its own: call ds.reorder on it too; each grip moves the
   item of its own list only, the nearest list around it whose handle it is (a category's grip may sit in the head of
   its lines when they have a grip of another kind). onEnd(items, item) once an item has landed somewhere else: the items in their new order
   (read their data-key), and the one that moved. Returns {items()}; called again on the same list it gives the same. */
(function () {
  "use strict";
  var _ = window.ds._, find = _.find;
  var WORDS = _.table({ fr: { move: "Déplacer" }, en: { move: "Move" } });
  function words() { return _.words(WORDS); }
  // where an item stands in the page, its moves left out: the sum of its offsets up to the page, with the borders of
  // what they are measured from. Its own offsetTop alone is not enough: a table's section or row, positioned while it
  // is dragged, measures it from the page instead of its table, and jumped out of sight (8.24.0: the workshop tool's
  // categories « disparaissent momentanément »)
  function y(el) { var t = 0; for (var e = el; e; e = e.offsetParent) t += e.offsetTop + (e.offsetParent ? e.offsetParent.clientTop : 0); return t; }
  // the neighbours move at once in the page, then slide from where they were to where they are
  function slide(els, move) {
    var before = els.map(y);
    move();
    els.forEach(function (el, i) {
      var delta = before[i] - y(el);
      if (!delta) return;
      el.classList.remove("is-shifting");
      el.style.transform = "translateY(" + delta + "px)";
      void el.offsetWidth;
      el.classList.add("is-shifting");
      el.style.transform = "";
      clearTimeout(el._dsSlide);
      el._dsSlide = setTimeout(function () { el.classList.remove("is-shifting"); }, 450);
    });
  }
  function reorder(list, o) {
    list = find(list);
    if (!list) return null;
    if (list._dsReorder) { if (o) list._dsReorder.o = o; return list._dsReorder; }
    var r = { o: o || {} }, d = null;
    list._dsReorder = r;
    list.setAttribute("data-reorder", "");
    function handle() { return r.o.handle || ".grip"; }
    function isItem(c) { return c && c.parentNode === list && (!r.o.item || c.matches(r.o.item)); }
    r.items = function () { return [].filter.call(list.children, isItem); };
    function next(it) { var c = it.nextElementSibling; while (c && !isItem(c)) c = c.nextElementSibling; return c; }
    function prev(it) { var c = it.previousElementSibling; while (c && !isItem(c)) c = c.previousElementSibling; return c; }
    // a grip of this list, not of a list inside one of its items; the nearest list around a grip that has grips of its
    // kind is its own (a category's grip in the head of its lines, which are a list of their own with another grip)
    function owner(h) {
      var l = h.closest("[data-reorder]");
      while (l && l !== list && !(l._dsReorder && h.matches(l._dsReorder.o.handle || ".grip"))) l = l.parentNode && l.parentNode.closest("[data-reorder]");
      return l;
    }
    function grip(target) {
      var h = target.closest && target.closest(handle());
      return h && owner(h) === list ? h : null;
    }
    function itemOf(h) { var c = h; while (c && c.parentNode !== list) c = c.parentNode; return isItem(c) ? c : null; }
    function name() {
      list.querySelectorAll(handle()).forEach(function (h) { if (owner(h) === list && !h.hasAttribute("aria-label")) h.setAttribute("aria-label", words().move); });
    }
    function done(it) { if (r.o.onEnd) r.o.onEnd(r.items(), it); }
    // where the dragged item should be: under the pointer, within the list; the neighbours it passed go the other way
    function place() {
      var it = d.it, all = r.items(), h = it.offsetHeight;
      var want = d.top + (d.last + window.scrollY) - (d.y + d.sy);
      var low = Math.min.apply(null, all.map(y));
      var high = Math.max.apply(null, all.map(function (x) { return y(x) + x.offsetHeight; })) - h;
      want = Math.max(low, Math.min(high, want));
      // a neighbour gives way once the item's far edge passes its middle, whatever their heights (a bank and its
      // accounts past a bank with a single one)
      var sib;
      while ((sib = next(it)) && want + h > y(sib) + sib.offsetHeight / 2) slide([sib], function () { list.insertBefore(sib, it); });
      while ((sib = prev(it)) && want < y(sib) + sib.offsetHeight / 2) slide([sib], function () { list.insertBefore(sib, it.nextSibling); });
      it.style.transform = "translateY(" + (want - y(it)) + "px)";
    }
    function move(e) { if (d && e.pointerId === d.id) { d.last = e.clientY; place(); } }
    // near an edge of the screen, the page scrolls along with the item
    function edge() {
      if (!d) return;
      var zone = 56, v = 0;
      if (d.last < zone) v = -Math.ceil((zone - d.last) / 4);
      else if (d.last > window.innerHeight - zone) v = Math.ceil((d.last - window.innerHeight + zone) / 4);
      if (v) { window.scrollBy(0, v); place(); }
      d.raf = requestAnimationFrame(edge);
    }
    function end() {
      if (!d) return;
      var x = d;
      d = null;
      cancelAnimationFrame(x.raf);
      ["pointermove", "pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { x.h.removeEventListener(t, t === "pointermove" ? move : end); });
      x.it.classList.remove("is-dragging");
      x.it.classList.add("is-shifting");
      x.it.style.transform = "";
      setTimeout(function () { x.it.classList.remove("is-shifting"); }, 450);
      document.documentElement.classList.remove("is-reordering");
      var now = r.items();
      if (now.some(function (it, i) { return it !== x.order[i]; })) done(x.it);
    }
    list.addEventListener("pointerdown", function (e) {
      if (d || (e.pointerType === "mouse" && e.button !== 0)) return;
      var h = grip(e.target), it = h && itemOf(h);
      if (!it) return;
      e.preventDefault();
      d = { it: it, h: h, id: e.pointerId, y: e.clientY, last: e.clientY, sy: window.scrollY, top: y(it), order: r.items(), raf: 0 };
      try { h.setPointerCapture(e.pointerId); } catch (err) {}
      it.classList.remove("is-shifting");
      it.classList.add("is-dragging");
      document.documentElement.classList.add("is-reordering");
      h.addEventListener("pointermove", move);
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { h.addEventListener(t, end); });
      d.raf = requestAnimationFrame(edge);
    });
    list.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      var h = grip(e.target), it = h && itemOf(h);
      if (!it) return;
      e.preventDefault();
      var up = e.key === "ArrowUp", sib = up ? prev(it) : next(it);
      if (!sib) return;
      // the neighbour moves, not the item, so that its grip keeps the focus
      slide([sib, it], function () { list.insertBefore(sib, up ? it.nextSibling : it); });
      done(it);
    });
    list.addEventListener("focusin", name);
    name();
    return r;
  }
  window.ds = window.ds || {};
  window.ds.reorder = reorder;
})();
/* The date and period picker, taken from Bank's operations (ds.datePick): the quick periods, then the units it offers as
   tabs (a day, a month, a year, two dates), then a grid of days, months or years under a head that steps through them.
   ds.datePick(holder, {value, quick, modes, min, max, years, today, label, onPick, onDraw, opener}) draws it in holder.
     value: the period, {from, to} as "2026-11-09": one day twice, a month's or a year's first and last days, or any two
     days; none (or {}) for every date. quick: [{label, from, to}], the periods one tap away (« Ce mois-ci »); the one
     equal to value is lit. modes: among "day", "month", "year" and "range" (all four by default, in that order), as tabs
     when there are several. min, max: the first and last days that can be chosen, the others greyed. years: [first,
     last], the years offered (min's and max's by default, else ten years back and two ahead). today: the day taken as
     today (Paris's by default). label: the picker's name for screen readers. onPick({from, to, mode, quick, label}) on a
     choice: quick is the quick period taken (or equal to it), label the words for a title. onDraw(holder) after each
     drawing, for a page that marks it. opener: the button that opens it, in the period head's popover (period.css),
     closed again by a choice, Escape or a tap elsewhere; without one, the picker stays in the page (.is-inline).
   The head's month or year is a button that zooms out (4.2.0): a month of days gives way to the twelve months of its
   year, the months to the years; a tap on one zooms back in, so a day three years back is three taps away instead of
   thirty-six arrows. Escape zooms back in before it closes anything.
   Two dates take two taps, the first day then the last (the same one twice for a single day); while the last is sought
   the days between follow the pointer. The arrows of the keyboard move through a grid, Page Up and Page Down by its head's
   step (with Shift, by a year), Home and End to a row's ends, Enter or Space take; Escape forgets a first day, then
   closes. Returns {open(), close(), toggle(), set(value), get(), step(dir), canStep(dir), label(), draw(), el}:
   step(±1) moves the period by its own length (a day, a month, a year, as many months or days as it spans) and tells
   onPick, for the arrows beside a period's title; canStep(dir) says whether there is a period that way (else hide its arrow).
   Without a picker: ds.datePick.of(mode, day) is the day, month or year that holds day; ds.datePick.step(value, dir)
   moves a period; ds.datePick.label(value) names it (« novembre 2026 », « 3 nov. → 9 nov. 2026 »); ds.datePick.kind(value)
   says "all", "day", "month", "year" or "range". The days are Paris's days, written "2026-11-09", whatever the device. */
(function () {
  "use strict";
  var _ = window.ds._, day = window.ds.day, find = _.find, el = _.el;
  var parisToday = day.today, at = day.at, addDays = day.add, fmt = day.format;
  var MODES = ["day", "month", "year", "range"], PAGE = 12;
  var WORDS = _.table({
    fr: { day: "Jour", month: "Mois", year: "Année", range: "Dates", all: "Toutes les dates", pick: "Choisir la période", modes: "Choisir par",
          prev: { day: "Mois précédent", month: "Année précédente", year: "Années précédentes" },
          next: { day: "Mois suivant", month: "Année suivante", year: "Années suivantes" },
          zoom: { day: "Choisir le mois et l’année", month: "Choisir l’année" },
          first: "Choisissez le premier jour, puis le dernier.", last: function (d) { return "Du " + d + " : choisissez le dernier jour."; },
          since: function (d) { return "depuis le " + d; }, until: function (d) { return "jusqu’au " + d; } },
    en: { day: "Day", month: "Month", year: "Year", range: "Dates", all: "All dates", pick: "Choose the period", modes: "Choose by",
          prev: { day: "Previous month", month: "Previous year", year: "Earlier years" },
          next: { day: "Next month", month: "Next year", year: "Later years" },
          zoom: { day: "Choose the month and the year", month: "Choose the year" },
          first: "Pick the first day, then the last.", last: function (d) { return "From " + d + ": pick the last day."; },
          since: function (d) { return "since " + d; }, until: function (d) { return "until " + d; } }
  });
  function words() { return _.words(WORDS); }
  function btn(cls, text, dp) {
    var b = el("button", cls, text);
    b.type = "button";
    if (dp) b.setAttribute("data-dp", dp);
    return b;
  }

  // the days are Paris's days, counted at noon UTC so that no clock change moves them (ds.day)
  function pad(n) { return String(n).padStart(2, "0"); }
  var daysBetween = window.ds.day.diff, addMonths = window.ds.day.addMonths;
  function monthLen(ym) { return +window.ds.day.monthEnd(ym).slice(8, 10); }
  function monthIndex(ym) { return +ym.slice(0, 4) * 12 + +ym.slice(5, 7) - 1; }
  function date(t, style, o) { return window.ds.date(t, style, o); }
  // year: true or false says it or not (a range's first day, its year said once at its end); left out, the rule of ds.date
  function dayText(key, year) { return date(key, "day", year == null ? null : { year: year }); }

  // the period of a unit that holds a day: the day itself, its month, its year
  function of(mode, key) {
    if (mode === "month") { var ym = key.slice(0, 7); return { from: ym + "-01", to: ym + "-" + pad(monthLen(ym)), mode: "month" }; }
    if (mode === "year") return { from: key.slice(0, 4) + "-01-01", to: key.slice(0, 4) + "-12-31", mode: "year" };
    return { from: key, to: key, mode: "day" };
  }
  function wholeMonths(v) { return !!(v.from && v.to) && v.from.slice(8) === "01" && v.to === of("month", v.to).to; }
  function kind(v) {
    if (!v || (!v.from && !v.to)) return "all";
    if (!v.from || !v.to) return "range";
    if (MODES.indexOf(v.mode) >= 0) return v.mode;
    if (v.from === v.to) return "day";
    if (v.from.slice(5) === "01-01" && v.to === v.from.slice(0, 4) + "-12-31") return "year";
    if (wholeMonths(v) && v.from.slice(0, 7) === v.to.slice(0, 7)) return "month";
    return "range";
  }
  function norm(v) {
    var f = (v && v.from) || null, t = (v && v.to) || null;
    if (f && t && t < f) { var x = f; f = t; t = x; }
    return { from: f, to: t, mode: kind({ from: f, to: t, mode: v && v.mode }) };
  }
  // a period moved by its own length: a day, a month, a year; a span of whole months by as many months (a quarter by a
  // quarter), any other span by as many days. Every date, or a span open at one end, does not move
  function step(v, dir) {
    v = norm(v);
    if (!v.from || !v.to) return null;
    if (!dir) return v;
    if (v.mode === "day") return of("day", addDays(v.from, dir));
    if (v.mode === "month") return of("month", addMonths(v.from.slice(0, 7), dir) + "-01");
    if (v.mode === "year") return of("year", (+v.from.slice(0, 4) + dir) + "-01-01");
    if (wholeMonths(v)) {
      var n = (monthIndex(v.to.slice(0, 7)) - monthIndex(v.from.slice(0, 7)) + 1) * dir;
      return { from: addMonths(v.from.slice(0, 7), n) + "-01", to: of("month", addMonths(v.to.slice(0, 7), n) + "-01").to, mode: "range" };
    }
    var d = (daysBetween(v.from, v.to) + 1) * dir;
    return { from: addDays(v.from, d), to: addDays(v.to, d), mode: "range" };
  }
  function label(v) {
    v = norm(v);
    var w = words();
    if (v.mode === "all") return w.all;
    if (!v.to) return w.since(dayText(v.from, true));
    if (!v.from) return w.until(dayText(v.to, true));
    // two taps on the same day are that day
    if (v.mode === "day" || v.from === v.to) return date(v.from, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (v.mode === "month") return date(v.from.slice(0, 7), "month");
    if (v.mode === "year") return v.from.slice(0, 4);
    var same = v.from.slice(0, 4) === v.to.slice(0, 4);
    // whole months are named by their months: « septembre → novembre 2026 »
    if (wholeMonths(v)) return (same ? date(v.from, { month: "long" }) : date(v.from.slice(0, 7), "month")) + " → " + date(v.to.slice(0, 7), "month");
    return dayText(v.from, !same) + " → " + dayText(v.to, true);
  }

  var made = 0;
  function datePick(holder, o) {
    holder = find(holder);
    if (!holder) return null;
    o = o || {};
    // called again on the same holder: the same picker, set to the value given (an opener is never bound twice)
    if (holder._dsDatePick) { if (o.value !== undefined) holder._dsDatePick.set(o.value); return holder._dsDatePick; }
    var id = "ds-datepick-" + (++made), opener = find(o.opener), quick = o.quick || [];
    var modes = (o.modes || MODES).filter(function (m) { return MODES.indexOf(m) >= 0; });
    if (!modes.length) modes = MODES.slice();
    function today() { return o.today || parisToday(); }
    var ty = +today().slice(0, 4), years = o.years || [o.min ? +o.min.slice(0, 4) : ty - 10, o.max ? +o.max.slice(0, 4) : ty + 2];
    // the first and last days that can be chosen: min and max, within the years offered
    var lo = years[0] + "-01-01", hi = years[1] + "-12-31";
    if (o.min && o.min > lo) lo = o.min;
    if (o.max && o.max < hi) hi = o.max;
    var st = { value: norm(o.value), mode: null, view: null, focus: null, anchor: null, hover: null, zoom: null };
    var p = { el: holder };

    holder.classList.add("periodpop", "datepick");
    holder.classList.toggle("is-inline", !opener);
    if (!holder.id) holder.id = id;
    holder.setAttribute("role", opener ? "dialog" : "group");
    holder.setAttribute("aria-label", o.label || words().pick);

    function clampDay(k) { return k < lo ? lo : k > hi ? hi : k; }
    // what a grid's cells are: days for a day or two dates, else months or years
    function unit() { return st.mode === "range" ? "day" : st.mode; }
    // what the grid shows: the unit chosen, or while the head's title zooms out, the months or the years to go through
    function shown() { return st.zoom || unit(); }
    // the wider view the title opens: the months over the days, the years over the months (none over the years, or
    // when every day offered is in one year)
    function wider(u) { return u === "day" ? "month" : u === "month" && lo.slice(0, 4) !== hi.slice(0, 4) ? "year" : null; }
    function unitKey(u, day) { return u === "day" ? day : u === "month" ? day.slice(0, 7) : day.slice(0, 4); }
    function span(u, k) { return u === "day" ? { from: k, to: k } : of(u, u === "month" ? k + "-01" : k + "-01-01"); }
    function enabled(u, k) { var s = span(u, k); return s.to >= lo && s.from <= hi; }
    function clampUnit(u, k) { var a = unitKey(u, lo), b = unitKey(u, hi); return k < a ? a : k > b ? b : k; }
    // the period shown again when the picker opens or is set: its own unit when offered, else the months
    function reset() {
      var v = st.value;
      st.mode = modes.indexOf(v.mode) >= 0 ? v.mode : modes.indexOf("month") >= 0 ? "month" : modes[0];
      st.view = clampDay(v.mode === "range" ? v.to || v.from : v.from || today());
      st.focus = null; st.anchor = null; st.hover = null; st.zoom = null;
    }
    function matchQuick() {
      var v = st.value;
      return quick.filter(function (q) { return (q.from || null) === v.from && (q.to || null) === v.to; })[0] || null;
    }
    // a title's words: a quick period's own name for a span or every date (« 3 derniers mois »), else the period's
    p.label = function () {
      var q = matchQuick();
      return q && (st.value.mode === "range" || st.value.mode === "all") ? q.label : label(st.value);
    };
    p.get = function () { return { from: st.value.from, to: st.value.to, mode: st.value.mode }; };

    // the cells of the grid shown: the view's month of days, its year of months, or its page of twelve years
    function yearPage() {
      var y1 = +hi.slice(0, 4), y0 = +lo.slice(0, 4), vy = +st.view.slice(0, 4);
      var end = y1 - PAGE * Math.floor((y1 - vy) / PAGE);
      return { from: Math.max(y0, end - PAGE + 1), to: end };
    }
    function cells() {
      var u = shown(), out = [], i;
      if (u === "day") { var ym = st.view.slice(0, 7), n = monthLen(ym); for (i = 1; i <= n; i++) out.push(ym + "-" + pad(i)); }
      else if (u === "month") { for (i = 1; i <= 12; i++) out.push(st.view.slice(0, 4) + "-" + pad(i)); }
      else { var pg = yearPage(); for (i = pg.from; i <= pg.to; i++) out.push(String(i)); }
      return out;
    }
    function chosen(u, k) {
      var v = st.value;
      // zoomed out: the month or the year that holds the period chosen (its first day)
      if (st.zoom) return !!v.from && unitKey(u, v.from) === k;
      if (st.mode === "range") return st.anchor ? k === st.anchor : !!(v.from && v.to) && (k === v.from || k === v.to);
      return v.mode === st.mode && unitKey(u, v.from) === k;
    }
    // the days between two dates: those of the period, or while the last day is sought, those up to the pointer
    function between(k) {
      if (st.mode !== "range" || st.zoom) return false;
      var a = st.anchor ? st.anchor : st.value.from, b = st.anchor ? st.hover : st.value.to;
      if (!a || !b) return false;
      if (b < a) { var x = a; a = b; b = x; }
      return k > a && k < b;
    }
    function defaultFocus(list) {
      var u = shown(), ok = list.filter(function (k) { return enabled(u, k); });
      var sel = ok.filter(function (k) { return chosen(u, k); })[0], t = unitKey(u, today()), here = st.zoom ? unitKey(u, st.view) : null;
      // zoomed out, the month or the year the grid came from
      if (here && ok.indexOf(here) >= 0) return here;
      return sel || (ok.indexOf(t) >= 0 ? t : ok[0] || null);
    }
    function pageAt(d) {
      var u = shown(), y = +st.view.slice(0, 4);
      if (u === "day") return clampDay(addMonths(st.view.slice(0, 7), d) + "-01");
      if (u === "month") return clampDay((y + d) + "-" + st.view.slice(5, 7) + "-01");
      return clampDay((y + PAGE * d) + "-01-01");
    }
    function canPage(d) {
      var u = shown();
      if (u === "day") { var ym = addMonths(st.view.slice(0, 7), d); return enabled("month", ym); }
      if (u === "month") return enabled("year", String(+st.view.slice(0, 4) + d));
      var pg = yearPage();
      return d < 0 ? pg.from > +lo.slice(0, 4) : pg.to < +hi.slice(0, 4);
    }
    function page(d) {
      if (!canPage(d)) return;
      st.view = pageAt(d);
      st.focus = null;
      draw(d < 0 ? "prev" : "next");
    }
    function headText() {
      var u = shown();
      if (u === "day") return date(st.view.slice(0, 7), "month");
      if (u === "month") return st.view.slice(0, 4);
      var pg = yearPage();
      return pg.from === pg.to ? String(pg.from) : pg.from + " – " + pg.to;
    }

    function setMode(m) {
      if (st.mode === m) return;
      st.mode = m; st.focus = null; st.anchor = null; st.hover = null; st.zoom = null;
      draw("t-" + m);
    }
    // the title zooms out to the months or the years; a month or a year taken there zooms back in, down to the unit
    function zoomOut() {
      var w = wider(shown());
      if (!w) return;
      st.zoom = w; st.focus = null;
      draw("cell", "is-zoom-out");
    }
    function zoomIn(k) {
      var u = shown();
      st.view = clampDay(u === "year" ? k + "-" + st.view.slice(5, 7) + "-01" : k + "-01");
      st.zoom = u === "year" && unit() === "day" ? "month" : null;
      st.focus = null;
      draw("cell", "is-zoom-in");
    }
    function choose(k) {
      if (st.zoom) return zoomIn(k);
      var u = unit();
      if (st.mode !== "range") return pick(of(st.mode, u === "day" ? k : u === "month" ? k + "-01" : k + "-01-01"));
      // two dates: the first tap keeps a day, the second closes the span (in either order)
      if (!st.anchor) { st.anchor = k; st.hover = k; st.focus = k; return draw("c:" + k); }
      var a = st.anchor < k ? st.anchor : k, b = st.anchor < k ? k : st.anchor;
      pick({ from: a, to: b, mode: "range" });
    }
    function pick(v, q) {
      st.value = norm(v);
      st.anchor = null; st.hover = null;
      var out = p.get(), inside = holder.contains(document.activeElement);
      out.quick = q || matchQuick();
      out.label = p.label();
      if (opener && !holder.hidden) { p.close(); if (inside) opener.focus(); } else { reset(); draw(inside ? "cell" : null); }
      if (o.onPick) o.onPick(out);
      return out;
    }

    function quickRow() {
      var box = el("div", "dp-quick"), lit = matchQuick();
      quick.forEach(function (q, i) {
        var b = btn("", q.label, "q" + i);
        b.setAttribute("aria-pressed", q === lit ? "true" : "false");
        b.addEventListener("click", function () { pick({ from: q.from, to: q.to }, q); });
        box.append(b);
      });
      return box;
    }
    function tabRow() {
      var w = words(), box = el("div", "tabs dp-tabs");
      box.setAttribute("role", "tablist");
      box.setAttribute("aria-label", w.modes);
      box.style.setProperty("--dp-tabs", String(modes.length));
      modes.forEach(function (m) {
        var on = m === st.mode, b = btn("", w[m], "t-" + m);
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.setAttribute("aria-controls", id + "-grid");
        b.tabIndex = on ? 0 : -1;
        b.addEventListener("click", function () { setMode(m); });
        box.append(b);
      });
      return box;
    }
    function headRow() {
      var w = words(), u = shown(), h = el("div", "dp-head"), prev = btn("dp-step", window.ds.ico("chevron-left"), "prev"), next = btn("dp-step", window.ds.ico("chevron-right"), "next"), mid;
      prev.setAttribute("aria-label", w.prev[u]);
      next.setAttribute("aria-label", w.next[u]);
      prev.disabled = !canPage(-1);
      next.disabled = !canPage(1);
      prev.addEventListener("click", function () { page(-1); });
      next.addEventListener("click", function () { page(1); });
      // the month, the year or the years, written between the arrows: the arrows go a step at a time, the title itself
      // zooms out when there is a wider view (the months of the year, the years)
      if (wider(u)) {
        mid = btn("dp-title is-zoom", null, "zoom");
        mid.append(el("span", null, headText()), window.ds.ico("chevron-down"));
        mid.setAttribute("aria-label", headText() + " · " + w.zoom[u]);
        mid.addEventListener("click", zoomOut);
      } else mid = el("span", "dp-title", headText());
      h.append(prev, mid, next);
      return h;
    }
    function cell(u, k, focusKey) {
      var t = unitKey(u, today()), text = u === "day" ? String(+k.slice(8)) : u === "month" ? fmt(k + "-15", { month: "short" }) : k;
      var on = chosen(u, k), b = btn((between(k) ? "is-in" : "") + (k === t ? " is-today" : ""), text, "c:" + k);
      b.dataset.key = k;
      b.tabIndex = k === focusKey ? 0 : -1;
      b.disabled = !enabled(u, k);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", u === "day" ? date(k, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : u === "month" ? date(k, "month") : k);
      if (k === t) b.setAttribute("aria-current", "date");
      b.addEventListener("click", function () { choose(k); });
      return b;
    }
    function gridBox(anim) {
      var u = shown(), list = cells(), g = el("div", "dp-grid is-" + u + "s" + (anim ? " " + anim : ""));
      g.id = id + "-grid";
      g.setAttribute("role", "group");
      g.setAttribute("aria-label", headText());
      var focusKey = st.focus && list.indexOf(st.focus) >= 0 && enabled(u, st.focus) ? st.focus : defaultFocus(list);
      st.focus = focusKey;
      if (u === "day") {
        // the days of the week from Monday, then as many blanks as the month's first day is late
        for (var i = 0; i < 7; i++) {
          var wd = el("span", "dp-wd", fmt(addDays("2026-11-09", i), { weekday: "narrow" }));
          wd.setAttribute("aria-hidden", "true");
          g.append(wd);
        }
        for (var j = (at(list[0]).getUTCDay() + 6) % 7; j > 0; j--) g.append(el("span"));
      }
      list.forEach(function (k) { g.append(cell(u, k, focusKey)); });
      return g;
    }
    function draw(focus, anim) {
      var act = document.activeElement, had = act && holder.contains(act) && act.getAttribute ? act.getAttribute("data-dp") : null;
      if (!st.mode) reset();
      var kids = [];
      if (quick.length) kids.push(quickRow());
      if (modes.length > 1) kids.push(tabRow());
      kids.push(headRow(), gridBox(anim));
      if (st.mode === "range") kids.push(el("p", "dp-hint", st.anchor ? words().last(dayText(st.anchor)) : words().first));
      holder.replaceChildren.apply(holder, kids);
      // the focus stays on what had it, or goes where the keys sent it
      var want = focus || had, t = want === "cell" ? holder.querySelector('.dp-grid [tabindex="0"]') : want ? holder.querySelector('[data-dp="' + want + '"]') : null;
      if (t && !t.disabled && !holder.hidden) t.focus({ preventScroll: true });
      if (o.onDraw) o.onDraw(holder);
      return p;
    }
    // while the last day is sought, the days between follow the pointer, without drawing the grid again
    function paint() {
      [].forEach.call(holder.querySelectorAll(".dp-grid.is-days button"), function (b) { b.classList.toggle("is-in", between(b.dataset.key)); });
    }

    // the keys: in a grid, the arrows, Home and End, Page Up and Page Down; between the tabs, the arrows
    function moved(u, k, e) {
      var key = e.key, d;
      if (u === "day") {
        d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[key];
        if (d) return addDays(k, d);
        if (key === "Home") return addDays(k, -((at(k).getUTCDay() + 6) % 7));
        if (key === "End") return addDays(k, 6 - (at(k).getUTCDay() + 6) % 7);
        if (key === "PageUp" || key === "PageDown") {
          var ym = addMonths(k.slice(0, 7), (key === "PageUp" ? -1 : 1) * (e.shiftKey ? 12 : 1));
          return ym + "-" + pad(Math.min(+k.slice(8), monthLen(ym)));
        }
        return null;
      }
      if (u === "month") {
        d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4, PageUp: -12, PageDown: 12 }[key];
        if (d) return addMonths(k, d);
        if (key === "Home" || key === "End") return k.slice(0, 4) + (key === "Home" ? "-01" : "-12");
        return null;
      }
      d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4, PageUp: -PAGE, PageDown: PAGE }[key];
      if (d) return String(+k + d);
      if (key === "Home" || key === "End") { var pg = yearPage(); return String(key === "Home" ? pg.from : pg.to); }
      return null;
    }
    holder.addEventListener("keydown", function (e) {
      if (e.defaultPrevented) return;
      if (e.key === "Escape") {
        // first the day kept for two dates; then the popover, the top layer, closes (inline, Escape goes on to what holds it)
        if (st.anchor) { e.preventDefault(); st.anchor = null; st.hover = null; draw(); }
        else if (st.zoom) { e.preventDefault(); st.zoom = null; st.focus = null; draw("cell", "is-zoom-in"); }
        return;
      }
      var dp = e.target.getAttribute && e.target.getAttribute("data-dp");
      if (!dp) return;
      if (dp.slice(0, 2) === "t-" && /^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) {
        var i = modes.indexOf(dp.slice(2)), n = modes.length;
        e.preventDefault();
        setMode(modes[e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (i + (e.key === "ArrowLeft" ? -1 : 1) + n) % n]);
        return;
      }
      if (dp.slice(0, 2) !== "c:" || e.altKey || e.ctrlKey || e.metaKey) return;
      var u = shown(), k = moved(u, dp.slice(2), e);
      if (k == null) return;
      e.preventDefault();
      k = clampUnit(u, k);
      st.focus = k;
      st.view = clampDay(u === "day" ? k : u === "month" ? k + "-01" : k + "-01-01");
      if (st.anchor) st.hover = k;
      draw("c:" + k);
    });
    holder.addEventListener("pointerover", function (e) {
      var c = st.anchor && e.target.closest ? e.target.closest(".dp-grid.is-days button") : null;
      if (!c || c.disabled || c.dataset.key === st.hover) return;
      st.hover = c.dataset.key;
      paint();
    });

    // opened under its button, a layer: Escape closes it and gives the focus back to the button; Tab is free
    var cover = { el: holder, trap: false, close: function () { var inside = holder.contains(document.activeElement); p.close(); if (inside || document.activeElement === document.body) opener.focus(); } };
    p.open = function () {
      reset();
      holder.hidden = false;
      if (opener) { opener.setAttribute("aria-expanded", "true"); _.layer(cover); }
      return draw("cell");
    };
    p.close = function () {
      holder.hidden = true;
      st.anchor = null; st.hover = null;
      _.unlayer(cover);
      if (opener) opener.setAttribute("aria-expanded", "false");
      return p;
    };
    p.toggle = function () { return holder.hidden ? p.open() : p.close(); };
    p.set = function (v) { st.value = norm(v); reset(); return draw(); };
    p.draw = function () { return draw(); };
    function within(v) { return !!v && (!v.to || v.to >= lo) && (!v.from || v.from <= hi); }
    p.canStep = function (dir) { return within(step(st.value, dir)); };
    p.step = function (dir) { var v = step(st.value, dir); return within(v) ? pick(v) : null; };

    if (opener) {
      opener.setAttribute("aria-haspopup", "dialog");
      opener.setAttribute("aria-controls", holder.id);
      opener.addEventListener("click", p.toggle);
      // pressed, not clicked: a tap inside that draws the picker again must not look like a tap elsewhere
      document.addEventListener("pointerdown", function (e) {
        if (!holder.hidden && !holder.contains(e.target) && !opener.contains(e.target)) p.close();
      });
      holder.hidden = true;
      opener.setAttribute("aria-expanded", "false");
    }
    holder._dsDatePick = p;
    reset();
    return draw();
  }
  datePick.of = of;
  datePick.step = step;
  datePick.label = label;
  datePick.kind = kind;
  window.ds = window.ds || {};
  window.ds.datePick = datePick;
})();
/* Keeping up with the server, taken from Studio.
   ds.keep: a copy of the last data kept on the device (IndexedDB has room for all of it), so that a page opens at once on
     it, then refreshes. ds.keep.get(key), put(key, value) and del(key) answer with promises that never fail: where the
     device keeps nothing (IndexedDB missing, refused, or not answering within 3 s, as in some private windows), get
     answers null and put false, and the page simply waits for the server, as on a first visit. ds.keep.ok() says
     whether copies are kept. ds.keep.open(name) is a store of its own (a database name; "ds" for ds.keep itself).
     ds.keep.fresh(key, load, draw): draws the copy at once if there is one, draw(value, {copy: true, at}), unless the
     server answers first; then draws what load() answers, draw(value, {copy: false}), and keeps it.
   ds.stream(url, events, {open, poll, every, retry}): follows the server live through its event stream (EventSource):
     events {name: function (data)} receive each named event, its data read as JSON when it is. A dropped stream comes
     back by itself; one the server closed (it was restarting) is opened again after retry ms (2 s, doubling up to a
     minute), and at once when the page is seen again (a phone closes it in the background). open() is called at each
     connection, to catch up on what was missed; poll(), if given, every `every` ms (5 min) while the page is seen, as a
     backup, or instead of the stream where the browser has none. Returns {close(), source()}.
   ds.version(button, {mine, text}): the « new version » light on a page's reload button (.newver): seen(v) lights it when
     the server says a version other than this page's own (mine, or <meta name="version">); the button reloads the page. */
(function () {
  "use strict";
  var _ = window.ds._;
  var WORDS = _.table({
    fr: { reload: "Recharger la page", newer: "Nouvelle version du site : recharger la page" },
    en: { reload: "Reload the page", newer: "A new version is on line: reload the page" }
  });
  function words() { return _.words(WORDS); }

  var stores = {};
  function open(name) {
    if (stores[name]) return stores[name];
    var db = null;
    function base() {
      if (!db) db = new Promise(function (res, rej) {
        // a browser that neither opens nor refuses (some private windows) is taken as one that keeps nothing
        var late = setTimeout(function () { rej(new Error("timeout")); }, 3000);
        try {
          var r = indexedDB.open(name, 1);
          r.onupgradeneeded = function () { r.result.createObjectStore("kv"); };
          r.onsuccess = function () { clearTimeout(late); res(r.result); };
          r.onerror = r.onblocked = function () { clearTimeout(late); rej(r.error || new Error("blocked")); };
        } catch (e) { clearTimeout(late); rej(e); }
      });
      return db;
    }
    // one transaction, answered once it is written (or read): its request, or a refusal
    function ask(mode, run) {
      return base().then(function (d) {
        return new Promise(function (res, rej) {
          try {
            var tx = d.transaction("kv", mode), req = run(tx.objectStore("kv"));
            tx.oncomplete = function () { res(req); };
            tx.onerror = tx.onabort = function () { rej(tx.error); };
          } catch (e) { rej(e); }
        });
      });
    }
    var s = stores[name] = {
      get: function (key) { return ask("readonly", function (st) { return st.get(key); }).then(function (req) { return req.result === undefined ? null : req.result; }, function () { return null; }); },
      // a full device (its quota reached) or a value that cannot be kept answers false too: the page keeps working on
      // what the server sends
      put: function (key, value) { return ask("readwrite", function (st) { return st.put(value, key); }).then(function () { return true; }, function () { return false; }); },
      del: function (key) { return ask("readwrite", function (st) { return st.delete(key); }).then(function () { return true; }, function () { return false; }); },
      ok: function () { return base().then(function () { return true; }, function () { return false; }); },
      fresh: function (key, load, draw) {
        var served = false;
        var copy = s.get(key).then(function (c) {
          if (c && !served && c.at != null) draw(c.value, { copy: true, at: c.at });
        });
        return Promise.resolve().then(load).then(function (value) {
          served = true;
          draw(value, { copy: false });
          return s.put(key, { at: Date.now(), value: value }).then(function () { return value; });
        }, function (e) { return copy.then(function () { throw e; }); });
      }
    };
    return s;
  }
  var keep = open("ds");
  keep.open = open;

  function stream(url, events, o) {
    o = o || {};
    events = events || {};
    var src = null, wait = o.retry || 2000, timer = null, closed = false;
    function connect() {
      clearTimeout(timer);
      if (closed || !window.EventSource) return;
      if (src) src.close();
      src = new EventSource(url);
      src.onopen = function () { wait = o.retry || 2000; if (o.open) o.open(); };
      src.onerror = function () {
        // EventSource tries again by itself while it is CONNECTING; CLOSED means the server refused it (a restart)
        if (src.readyState !== 2 || closed) return;
        clearTimeout(timer);
        timer = setTimeout(connect, wait);
        wait = Math.min(wait * 2, 60000);
      };
      Object.keys(events).forEach(function (name) {
        src.addEventListener(name, function (e) {
          var data = e.data;
          try { data = JSON.parse(e.data); } catch (x) {}
          events[name](data, e);
        });
      });
    }
    function seen() { return document.visibilityState === "visible"; }
    document.addEventListener("visibilitychange", function () {
      if (seen() && src && src.readyState === 2 && !closed) connect();
    });
    var every = null;
    if (o.poll) every = setInterval(function () { if (seen() && !closed) o.poll(); }, o.every || 300000);
    connect();
    return {
      close: function () { closed = true; clearTimeout(timer); clearInterval(every); if (src) src.close(); },
      source: function () { return src; }
    };
  }

  function version(button, o) {
    button = window.ds._.find(button);
    if (!button) return null;
    if (button._dsVersion) return button._dsVersion;
    o = o || {};
    var meta = document.querySelector('meta[name="version"]'), mine = o.mine || (meta && meta.content) || null, w = words();
    if (!button.querySelector(".newver-pip")) {
      var pip = document.createElement("i");
      pip.className = "newver-pip";
      pip.setAttribute("aria-hidden", "true");
      button.appendChild(pip);
    }
    button.classList.add("newver");
    if (!button.getAttribute("aria-label")) button.setAttribute("aria-label", w.reload);
    if (!button.title) button.title = w.reload;
    button.addEventListener("click", function () { location.reload(); });
    var light = {
      on: false,
      seen: function (v) {
        if (!v || !mine || String(v) === String(mine) || light.on) return light.on;
        light.on = true;
        button.classList.add("is-on");
        button.title = o.text || w.newer;
        button.setAttribute("aria-label", o.text || w.newer);
        return true;
      }
    };
    button._dsVersion = light;
    return light;
  }

  window.ds = window.ds || {};
  window.ds.keep = keep;
  window.ds.stream = stream;
  window.ds.version = version;
})();
