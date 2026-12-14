/* ds 9.0.10 · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */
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
  function words() { return _.words(WORDS); }
  function toast(o) { return window.ds.toast(o); }
  function api(method, url, body, o) { return window.ds.api(method, url, body, o); }

  var drawers = {};
  function phone() { return window.matchMedia("(max-width: 768px)").matches; }
  function paint(name) {
    var d = drawers[name], w = words();
    document.querySelectorAll('[data-drawer="' + name + '"]').forEach(function (el) { el.classList.toggle("is-open", d.open); });
    document.querySelectorAll('[data-drawer-toggle="' + name + '"]').forEach(function (tab) {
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
    if (drawers[name]) { if (opts && opts.onChange) drawers[name].onChange = opts.onChange; paint(name); return drawers[name]; }
    var d = drawers[name] = { open: false, onChange: (opts || {}).onChange };
    d.open = _.read(name) === "1";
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

  function status(holder, o) {
    holder = _.find(holder);
    if (!holder) return null;
    o = o || {};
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


  var logs = {};
  function logState(key) { return logs[key] || (logs[key] = { open: false, lines: [], last: 0, top: 0, list: null, loaded: false, busy: false, runs: {} }); }
  var SHOW_KEY = "ds-journal-show";
  function shownLevels() { var v = _.read(SHOW_KEY); return v === "issues" || v === "debug" ? v : "all"; }
  function levelOf(x) {
    var l = String(x.level || "").toLowerCase(), text = String(x.text || "");
    if (/^(error|erreur|critical|fatal)$/.test(l) || (!x.pass && text.indexOf("✖") >= 0)) return "error";
    if (/^(warning|warn|attention)$/.test(l) || (!x.pass && text.indexOf("⚠") >= 0)) return "warning";
    if (/^(debug|detail|détail|trace)$/.test(l)) return "debug";
    return "info";
  }
  var TONE = { error: "is-bad", warning: "is-mid", debug: "is-faint", info: "" };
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
  function lineEl(x, w) {
    var lv = levelOf(x), where = Array.isArray(x.where) ? x.where.filter(Boolean).join(" · ") : String(x.where || "");
    return el("div", "log-line" + (TONE[lv] ? " " + TONE[lv] : ""), [
      tag("span", "log-time", clock(x.t)),
      tag("span", "log-level", w.levels[lv]),
      el("span", "log-text", [where ? tag("span", "log-where", where) : null, String(x.text || "").replace(/^\s*[✖⚠✓]\s*/, "")]),
      tag("span", "log-took", x.took != null && x.took !== "" ? took(x.took) : "")]);
  }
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
  function runHead(b, w, running) {
    if (b.loose) return el("summary", "log-run-head", [tag("span", "log-time", clock(b.t)), tag("span", "log-by", w.loose)]);
    var s = b.start || {}, by = w.by[s.by] || s.by || "", said = [by, s.text].filter(Boolean).join(" · ");
    var tone = b.errors ? "is-bad" : b.warnings ? "is-mid" : b.end ? "is-good" : running ? "is-running" : "";
    var dot = tag("i", "sync-dot" + (tone ? " " + tone : ""));
    dot.setAttribute("aria-hidden", "true");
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
  function jobDot(state, w, off) {
    var mark = tag("i", "sync-dot" + (off ? "" : state === "run" ? " is-running" : state === true ? " is-good" : state === false ? " is-bad" : ""));
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", off ? w.jobOff : state === "run" ? w.jobRun : state === true ? w.jobGood : state === false ? w.jobBad : w.jobNone);
    return mark;
  }
  function jobPart(p, w) {
    var off = p.on === false;
    return el("li", off ? "is-off" : p.state === false ? "is-bad" : "", [
      p.toggle ? window.ds.switch({ label: p.name, on: !off, text: false }, p.toggle) : null, jobDot(p.state, w, off),
      el("span", "job-part-name", [p.name || "", p.every ? tag("span", "job-part-every", " · " + p.every) : null]),
      tag("span", "job-part-when", p.when || "")]);
  }
  var sets = {};
  function setState(key) { return sets[key] || (sets[key] = { open: false, form: null, sig: null, said: null, more: false }); }
  function fieldsSig(j) { return JSON.stringify([j.settings || [], j.advanced || []]); }
  function underLines(fields, parts) {
    var names = {};
    (parts || []).forEach(function (p) { if (p.key) names[p.key] = p.name; });
    return (fields || []).map(function (f) { return f.part && names[f.part] ? Object.assign({}, f, { group: names[f.part] }) : f; });
  }
  function settingsForm(j, w) {
    var ss = setState(j.key), sig = fieldsSig(j);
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
      var was = document.activeElement === save;
      save.disabled = true; save.classList.add("is-busy");
      Promise.resolve().then(function () { return j.save(sent); }).then(function () {
        lists.forEach(function (f) { f.saved(); });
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
        requestAnimationFrame(function () { lines.scrollTop = st.top; });
        var link = null;
        if (opts.logsLink) { link = tag("a", "", w.allLogs); link.href = opts.logsLink; link.target = "_blank"; link.rel = "noopener"; }
        var live = el("span", "live", [tag("i", "sync-dot" + (j.running ? " is-running" : "")), j.running ? w.live : w.lastRuns]);
        live.firstChild.setAttribute("aria-hidden", "true");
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
      var several = !!(j.parts && j.parts.length);
      var block = el("div", "job", [
        el("div", "name", [jobDot(j.state, w), el("span", "", [j.label])]),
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

  var STEP = 50;
  var bz = { shown: 0, speed: 0, work: 0, arrive: 0, known: false, tick: null, end: null, start: 0, key: null, expected: 3000, top: null, word: false };
  function busyTop() { return bz.top || document.querySelector("header.top"); }
  function busyText(text) {
    var top = busyTop(), pc = top && top.querySelector(".busy .busy-share"), boot = document.getElementById("boot-pc");
    if (pc) { pc.setAttribute("aria-hidden", "true"); pc.textContent = text; }
    if (boot) { boot.setAttribute("aria-hidden", "true"); boot.textContent = text; }
  }
  function busyTimes() { try { return JSON.parse(_.read("ds-busy-ms") || "{}"); } catch (e) { return {}; } }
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
      if (bz.known) return;
      var now = Date.now(), elapsed = now - bz.start;
      bz.arrive = now + (1 - w) * (bz.expected * (1 - w) + elapsed);
    },
    done: function (ok) {
      var top = busyTop();
      clearInterval(bz.tick); bz.tick = null;
      if (!top) return;
      if (ok === false) { top.classList.remove("is-loading"); busyText(""); return; }
      if (bz.key) { var t = busyTimes(); t[bz.key] = Math.max(500, Date.now() - bz.start); _.write("ds-busy-ms", JSON.stringify(t)); }
      var from = bz.word ? 100 : bz.shown, steps = 5, n = 0;
      bz.tick = setInterval(function () {
        n++;
        if (!bz.word) busyText(Math.floor(from + (100 - from) * n / steps) + "%");
        if (n < steps) return;
        clearInterval(bz.tick); bz.tick = null;
        bz.end = setTimeout(function () {
          top.classList.remove("is-loading");
          busyText("");
          void top.offsetWidth;
          top.classList.add("is-loaded");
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
  jobs.open = function (key) {
    var st = logState(key);
    if (st.open) return;
    st.open = true;
    if (shownJobs) jobs.apply(null, shownJobs);
    fetchLogs(key);
  };
  window.ds.jobs = jobs;
  busy.expect = function (kind, guess) { var w = window.ds.store.get("ds-busy-work", {}) || {}; return Math.max(+w[kind] || 0, guess || 0); };
  busy.remember = function (kind, units) { var w = window.ds.store.get("ds-busy-work", {}) || {}; w[kind] = units; window.ds.store.set("ds-busy-work", w); };
  window.ds.busy = busy;

  window.ds.trouble = trouble;
})();
(function () {
  "use strict";
  var ds = window.ds, _ = ds._;
  var WORDS = _.table({
    fr: { only: "Seulement ", all: "Tout", remove: "Enlever ce filtre", removeThis: function (t) { return "Enlever le filtre « " + t + " »"; }, clear: "Tout effacer" },
    en: { only: "Only ", all: "All", remove: "Remove this filter", removeThis: function (t) { return "Remove the filter “" + t + "”"; }, clear: "Clear all" }
  });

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
    function tokens(q) {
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
          if (word.slice(-1) === ":" && i < n && q[i] === '"' && has(FIELDS, fold(word.slice(0, -1)))) {
            end = q.indexOf('"', i + 1);
            if (end < 0) end = n;
            out.push(["phrase", q.slice(i + 1, end), fold(word.slice(0, -1))]);
            i = end + 1;
            continue;
          }
          if (has(OR_WORDS, word)) out.push(["or", word, null]);
          else if (has(AND_WORDS, word)) out.push(["and", word, null]);
          else if (word.charAt(0) === "-" && word.length > 1 && (date(word.slice(1)) || !amount(word))) { out.push(["not", "-", null]); out.push(["word", word.slice(1), null]); }
          else if (word !== "-") out.push(["word", word, null]);
        }
      }
      return out;
    }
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
(function () {
  "use strict";
  var _ = window.ds._, find = _.find;
  function store(key, v) { window.ds.store.set(key, v); }
  function stored(key) { return window.ds.store.get(key, null); }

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
  function value(cell) {
    if (!cell) return null;
    var raw = cell.hasAttribute("data-value") ? cell.getAttribute("data-value") : cell.textContent;
    raw = raw.trim();
    if (!raw) return null;
    var n = raw.replace(/[\s  €%]/g, "").replace(/^\+/, "").replace(/^[−–]/, "-").replace(",", ".");
    return /^-?\d+(\.\d+)?$/.test(n) ? parseFloat(n) : raw;
  }
  var ISO = /^\d{4}-\d{2}(-\d{2})?/;

  var carry = {};
  function scroller(t) {
    for (var e = t.parentElement; e && e !== document.body; e = e.parentElement) if (/(auto|scroll)/.test(getComputedStyle(e).overflowX)) return e;
    return null;
  }
  function sortable(table, o) {
    table = find(table);
    if (!table) return null;
    if (table._dsSort) { if (o) table._dsSort.o = o; return table._dsSort; }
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
    var menu = find(s.o.menu);
    if (menu) {
      if (!menu._dsSort) menu.addEventListener("change", function () {
        var parts = menu.value.split("|");
        if (parts[0]) menu._dsSort.set(parts[0], parts[1] === "1");
      });
      menu._dsSort = s;
    }
    mark();
    if (s.by && !s.o.onSort) order();
    return s;
  }

  var same = null, waiting = null;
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
  if (window.matchMedia) {
    var wide = window.matchMedia("(min-width: 769px)");
    var follow = function () { if (wide.matches && same && same.length && same.every(function (t) { return t.isConnected && !t.querySelector(":scope > colgroup[data-same]"); })) sameCols(same); };
    if (wide.addEventListener) wide.addEventListener("change", follow);
  }

  window.ds = window.ds || {};
  window.ds.sortable = sortable;
  window.ds.sameCols = sameCols;
})();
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
  function line(it, i) {
    var ln = el("span", "cal-line" + (isBar(it) ? " is-bar" : "") + (it.done ? " is-done" : "") + (it.late ? " is-late" : "") + (i >= DOTS ? " is-extra" : ""));
    ln.title = it.note || it.title || "";
    ln.append(mark(it));
    if (!it.count) codes(it).forEach(function (c) { ln.append(c); });
    ln.append(el("span", "cal-lt", (it.time && isBar(it) ? it.time + " " : "") + (it.title || "")));
    if (it.count) {
      ln.append(el("span", "cal-count", it.count));
      codes(it).forEach(function (c) { ln.append(c); });
    }
    return ln;
  }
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
  function runLine(r, key, i) {
    var it = r.it, first = key === it.span.from || i === 0, last = key === it.span.to || i === 6;
    var ln = el("span", "cal-line is-run" + (first ? " is-first" : "") + (last ? " is-last" : "") + (it.done ? " is-done" : ""));
    ln.title = it.note || it.title || "";
    if (it.color) ln.style.setProperty("--n", tone(it.color));
    if (first) {
      ln.style.setProperty("--run", String(r.b - i + 1));
      ln.append(el("span", "cal-lt", it.title || ""));
    }
    return ln;
  }

  function calendar(holder, opts) {
    holder = _.find(holder);
    if (!holder) return null;
    opts = opts || {};
    if (holder._dsCalendar) { holder._dsCalendar.set({ view: opts.view, value: opts.value }); return holder._dsCalendar; }
    var st = { view: VIEWS.indexOf(opts.view) >= 0 ? opts.view : "month", day: opts.value || null, before: false };
    var lines = opts.lines || 8;
    function today() { return opts.today || parisToday(); }
    if (!st.day) st.day = today();
    function itemsOf(key) { var x = opts.items ? opts.items(key) : null; return Array.isArray(x) ? x : []; }
    function rowOf(it, key) { var r = opts.row ? opts.row(it, key) : null; return r || defaultRow(it); }

    var w = words(), root = el("div", "cal"), head = el("div", "periodhead cal-head"), left = el("div", "periodleft");
    var title = el("button", "periodtitle"), h3 = el("h3"), pop = el("div", "cal-jump");
    title.type = "button";
    title.title = w.pick;
    title.append(h3, window.ds.ico("chevron-down", "caret"));
    var first = +today().slice(0, 4) - 10, last = +today().slice(0, 4) + 2;
    if (opts.years) { first = opts.years[0]; last = opts.years[1]; }
    left.append(title, pop);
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
    var prev = el("button", "btn is-icon", window.ds.ico("chevron-left")), now = el("button", "btn", w.today), next = el("button", "btn is-icon", window.ds.ico("chevron-right"));
    [prev, now, next].forEach(function (b) { b.type = "button"; });
    prev.setAttribute("aria-label", w.prev);
    next.setAttribute("aria-label", w.next);
    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });
    now.addEventListener("click", goToday);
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
      b.setAttribute("aria-label", longDay(key) + (items.length ? ", " + words().count(items.length) : ""));
      if (key === t) b.setAttribute("aria-current", "date");
      b.append(el("span", "cal-n", String(+key.slice(8))));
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
        h.append(el("span", "cal-wdate", shortDay(key, false)));
        col.append(h);
        if (items.length) { var ul = el("ul", "rows"); items.forEach(function (it) { ul.append(rowOf(it, key)); }); col.append(ul); }
        else col.append(el("p", "empty-note", "—"));
        out.append(col);
      }
      return [out];
    }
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

  calendar.row = defaultRow;
  calendar.mark = mark;
  window.ds = window.ds || {};
  window.ds.calendar = calendar;
})();
(function () {
  "use strict";
  var SVG = "http://www.w3.org/2000/svg";
  var _ = window.ds._, day = window.ds.day, english = _.english, el = _.el, tone = _.tone;
  var at = day.at, addDays = day.add, weekStart = day.weekStart, parisToday = day.today;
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
  function short(v) {
    var a = Math.abs(v);
    if (a < 1000) return num(Math.round(v));
    return (a < 10000 ? window.ds.number(Math.round(v / 100) / 10, Math.round(v / 100) % 10 ? 1 : 0) : num(Math.round(v / 1000))) + "k";
  }
  function summed(e, text, o, role) {
    var said = typeof o.summary === "function" ? o.summary(text) : o.summary != null ? String(o.summary) : text;
    if (role) e.setAttribute("role", role);
    e.setAttribute("aria-label", said);
    return e;
  }
  function monthShort(m) { return _.intl("DateTimeFormat", english() ? "en-GB" : "fr-FR", { timeZone: "UTC", month: "short" }).format(at(m + "-15")).replace(".", ""); }

  function line(holder, points, o) {
    o = o || {};
    var pts = (points || []).filter(function (p) { return p && typeof p.v === "number"; });
    if (pts.length < 2) return put(holder, null);
    var timed = function (x) { return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(x); };
    var label = o.formatDay || function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x) || timed(x) ? window.ds.date(x, "day") : String(x); };
    var when = o.formatDay || function (x) { return timed(x) ? window.ds.date(x, "day") + words().at + window.ds.time(x) : label(x); };
    var value = o.format || num;
    var ref = o.ref && typeof o.ref.v === "number" ? o.ref : null;
    var vals = pts.map(function (p) { return p.v; }), all = ref ? vals.concat([ref.v]) : vals;
    if (typeof o.floor === "number") all = all.concat([o.floor]);
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), span = hi - lo || 1;
    var H = o.tall ? 60 : 30, top = 2, bot = H - 2;
    function X(i) { return i / (pts.length - 1) * 100; }
    function Y(v) { return bot - (v - lo) / span * (bot - top); }
    var s = svg("svg", { viewBox: "0 0 100 " + H, preserveAspectRatio: "none", "aria-hidden": "true", "class": "chart-line-svg" });
    [top, bot].forEach(function (y) { s.append(svg("line", { x1: "0", x2: "100", y1: String(y), y2: String(y), "class": "chart-rule", "vector-effect": "non-scaling-stroke" })); });
    var coords = vals.map(function (v, i) { return X(i).toFixed(2) + "," + Y(v).toFixed(2); });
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
    var firsts = [], years = [];
    days.forEach(function (d, i) {
      var m = String(d).slice(0, 7), before = i ? String(days[i - 1]).slice(0, 7) : null;
      if (before !== null && m !== before) firsts.push(i);
      else if (before === null && /-01$/.test(String(d))) firsts.push(i);
      if (before !== null ? m.slice(0, 4) !== before.slice(0, 4) : m.slice(5, 7) === "01") years.push(i);
    });
    var spanMonths = (function () { var a = String(days[0]), b = String(days[n - 1]); return (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + +b.slice(5, 7) - +a.slice(5, 7); })();
    var marks = spanMonths > 24 ? years.filter(function (i, k) { return years.length <= 10 || k % 2 === 0; })
        .map(function (i) { return [i, String(days[i]).slice(0, 4)]; })
      : firsts.filter(function (i, k) { return firsts.length <= 7 || k % 2 === 0; }).map(function (i) { return [i, monthShort(String(days[i]).slice(0, 7))]; });
    marks.forEach(function (mk) {
      var m = el("span", X(mk[0]) / W < 0.04 ? "is-edge" : "", mk[1]);
      m.style.left = (X(mk[0]) / W * 100) + "%";
      months.append(m);
    });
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
    var longest = placed.reduce(function (a, e) { return e.text.length > a.length ? e.text : a; }, "");
    if (longest) { var sizer = el("span", "chart-lines-ends-size", longest); sizer.setAttribute("aria-hidden", "true"); ends.append(sizer); }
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

  function scale(max) {
    var raw = Math.max(max, 1) / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 2.5, 5, 10].map(function (m) { return m * p; }).filter(function (v) { return v >= raw; })[0];
    var top = Math.ceil(Math.max(max, 1) / step) * step, ticks = [];
    for (var t = 0; t <= top + 1e-6; t += step) ticks.push(t);
    return { top: top, ticks: ticks };
  }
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
    function top(r) { return pairs ? Math.max.apply(null, pairs.map(function (q) { return r[q.key] || 0; })) : r.value || 0; }
    var sc = scale(Math.max.apply(null, rows.map(top).concat([avg || 0, +o.top || 0])));
    function pc(v) { return (Math.max(0, v) / sc.top * 100).toFixed(2) + "%"; }
    var box = paint(el("div", "chart-bars" + (n > 12 ? " is-dense" : "") + (pairs ? " is-pairs" : "")), o.color), axis = el("div", "chart-bars-axis"), grid = el("div", "chart-bars-grid"), cols = el("div", "chart-bars-cols");
    if (pairs) box.style.setProperty("--pairs", String(pairs.length));
    var labels = sc.ticks.map(function (v) { return v ? fig(v) + unit : "0"; });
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
    function pair(area, r) {
      var high = 0, vs = el("span", "chart-bar-vs");
      pairs.forEach(function (q) {
        var v = r[q.key] || 0, fill = paint(el("span", "chart-bar-fill"), q.color), stack = el("span", "chart-bar-stack");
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
      var legend = el("div", "chart-bars-legend");
      pairs.forEach(function (q) {
        var s = el("span"), sum = rows.reduce(function (t, r) { return t + (r[q.key] || 0); }, 0);
        s.append(paint(el("i", "chart-key"), q.color), q.label, el("b", "", say(sum)));
        legend.append(s);
      });
      box.append(legend);
    }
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
    for (var b = 0; b < blocks; b++) {
      var year = el("div", "chart-heat-year"), dow = el("div", "chart-heat-dow"), main = el("div", "chart-heat-main");
      var mos = el("div", "chart-heat-months"), days = el("div", "chart-heat-days"), below = o.below ? el("div", "chart-heat-below") : null;
      ["", 1, "", 3, "", 5, "", 7].forEach(function (d) {
        dow.append(el("span", "", d ? _.intl("DateTimeFormat", english() ? "en-GB" : "fr-FR", { timeZone: "UTC", weekday: "short" }).format(at(addDays("2026-11-08", d))).replace(".", "") : ""));
      });
      if (below) dow.append(el("span"));
      for (var k = 52; k >= 0; k--) {
        var ws = addDays(lastWeek, -7 * (k + 53 * b)), lab = "";
        for (var j = 0; j < 7; j++) { var dj = addDays(ws, j); if (dj.slice(8) === "01") lab = monthShort(dj.slice(0, 7)) + (dj.slice(5, 7) === "01" ? " " + dj.slice(2, 4) : ""); }
        mos.append(el("span", "", lab));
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
    var first = addDays(lastWeek, -7 * (53 * blocks - 1)), start = from && from > first ? from : first, seen = 0, many = 0, best = null;
    Object.keys(counts).forEach(function (k) {
      var c = counts[k] || 0;
      if (k < start || k > to || c < steps[0]) return;
      seen += 1;
      if (c >= steps[1]) many += 1;
      if (!best || c > counts[best] || (c === counts[best] && k > best)) best = k;
    });
    summed(box, w.heat({ from: window.ds.date(start), to: window.ds.date(to), days: seen, one: steps[0], many: many, two: steps[1], best: best ? window.ds.date(best) : "", bestN: best ? num(counts[best]) : "" }), o, "img");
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
      if (a1 - a0 < 0.004) a1 = a0 + 0.004;
      var arc = a1 - a0 > Math.PI ? 1 : 0, half = angle + sweep / 2, pct = Math.round(x.value / total * 100);
      angle += sweep;
      var said = x.label + " · " + format(x.value) + " · " + pct + "%";
      told.push(said);
      var path = paint(svg("path", { "class": "chart-donut-slice",
        d: "M " + pt(a0, R) + " A " + R + " " + R + " 0 " + arc + " 1 " + pt(a1, R) + " L " + pt(a1, r) + " A " + r + " " + r + " 0 " + arc + " 0 " + pt(a0, r) + " Z" }), x.color);
      path.style.setProperty("--dx", (Math.cos(half) * 5).toFixed(2));
      path.style.setProperty("--dy", (Math.sin(half) * 5).toFixed(2));
      var tip = svg("title");
      tip.textContent = said;
      path.append(tip);
      s.append(path);
      slices.push(path);
      var li = el("li"), row = el(o.onPick ? "button" : "div", "chart-donut-row");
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
(function () {
  "use strict";
  var _ = window.ds._, find = _.find;
  var WORDS = _.table({ fr: { move: "Déplacer" }, en: { move: "Move" } });
  function words() { return _.words(WORDS); }
  function y(el) { var t = 0; for (var e = el; e; e = e.offsetParent) t += e.offsetTop + (e.offsetParent ? e.offsetParent.clientTop : 0); return t; }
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
    function place() {
      var it = d.it, all = r.items(), h = it.offsetHeight;
      var want = d.top + (d.last + window.scrollY) - (d.y + d.sy);
      var low = Math.min.apply(null, all.map(y));
      var high = Math.max.apply(null, all.map(function (x) { return y(x) + x.offsetHeight; })) - h;
      want = Math.max(low, Math.min(high, want));
      var sib;
      while ((sib = next(it)) && want + h > y(sib) + sib.offsetHeight / 2) slide([sib], function () { list.insertBefore(sib, it); });
      while ((sib = prev(it)) && want < y(sib) + sib.offsetHeight / 2) slide([sib], function () { list.insertBefore(sib, it.nextSibling); });
      it.style.transform = "translateY(" + (want - y(it)) + "px)";
    }
    function move(e) { if (d && e.pointerId === d.id) { d.last = e.clientY; place(); } }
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

  function pad(n) { return String(n).padStart(2, "0"); }
  var daysBetween = window.ds.day.diff, addMonths = window.ds.day.addMonths;
  function monthLen(ym) { return +window.ds.day.monthEnd(ym).slice(8, 10); }
  function monthIndex(ym) { return +ym.slice(0, 4) * 12 + +ym.slice(5, 7) - 1; }
  function date(t, style, o) { return window.ds.date(t, style, o); }
  function dayText(key, year) { return date(key, "day", year == null ? null : { year: year }); }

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
    if (v.mode === "day" || v.from === v.to) return date(v.from, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (v.mode === "month") return date(v.from.slice(0, 7), "month");
    if (v.mode === "year") return v.from.slice(0, 4);
    var same = v.from.slice(0, 4) === v.to.slice(0, 4);
    if (wholeMonths(v)) return (same ? date(v.from, { month: "long" }) : date(v.from.slice(0, 7), "month")) + " → " + date(v.to.slice(0, 7), "month");
    return dayText(v.from, !same) + " → " + dayText(v.to, true);
  }

  var made = 0;
  function datePick(holder, o) {
    holder = find(holder);
    if (!holder) return null;
    o = o || {};
    if (holder._dsDatePick) { if (o.value !== undefined) holder._dsDatePick.set(o.value); return holder._dsDatePick; }
    var id = "ds-datepick-" + (++made), opener = find(o.opener), quick = o.quick || [];
    var modes = (o.modes || MODES).filter(function (m) { return MODES.indexOf(m) >= 0; });
    if (!modes.length) modes = MODES.slice();
    function today() { return o.today || parisToday(); }
    var ty = +today().slice(0, 4), years = o.years || [o.min ? +o.min.slice(0, 4) : ty - 10, o.max ? +o.max.slice(0, 4) : ty + 2];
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
    function unit() { return st.mode === "range" ? "day" : st.mode; }
    function shown() { return st.zoom || unit(); }
    function wider(u) { return u === "day" ? "month" : u === "month" && lo.slice(0, 4) !== hi.slice(0, 4) ? "year" : null; }
    function unitKey(u, day) { return u === "day" ? day : u === "month" ? day.slice(0, 7) : day.slice(0, 4); }
    function span(u, k) { return u === "day" ? { from: k, to: k } : of(u, u === "month" ? k + "-01" : k + "-01-01"); }
    function enabled(u, k) { var s = span(u, k); return s.to >= lo && s.from <= hi; }
    function clampUnit(u, k) { var a = unitKey(u, lo), b = unitKey(u, hi); return k < a ? a : k > b ? b : k; }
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
    p.label = function () {
      var q = matchQuick();
      return q && (st.value.mode === "range" || st.value.mode === "all") ? q.label : label(st.value);
    };
    p.get = function () { return { from: st.value.from, to: st.value.to, mode: st.value.mode }; };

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
      if (st.zoom) return !!v.from && unitKey(u, v.from) === k;
      if (st.mode === "range") return st.anchor ? k === st.anchor : !!(v.from && v.to) && (k === v.from || k === v.to);
      return v.mode === st.mode && unitKey(u, v.from) === k;
    }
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
      var want = focus || had, t = want === "cell" ? holder.querySelector('.dp-grid [tabindex="0"]') : want ? holder.querySelector('[data-dp="' + want + '"]') : null;
      if (t && !t.disabled && !holder.hidden) t.focus({ preventScroll: true });
      if (o.onDraw) o.onDraw(holder);
      return p;
    }
    function paint() {
      [].forEach.call(holder.querySelectorAll(".dp-grid.is-days button"), function (b) { b.classList.toggle("is-in", between(b.dataset.key)); });
    }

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
