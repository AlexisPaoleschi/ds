/* A settings page's pieces, in ds.js for every app (4.25.0; Studio's and Bank's settings wrote them by hand, then
   ds-tools.js had them): a switch that saves, a connection's row, number fields by group, the notifications' list
   (8.5.0). Their look is src/settings.css, on a page whose body is .settings; ds.jobs (the syncs, their journal and their
   settings) stays in ds-tools.js. */
(function () {
  "use strict";
  var _ = window.ds._;
  /* A settings page's pieces, built (Studio's and Bank's settings wrote them by hand):
     ds.switch({label, on, help, text}, save): a switch (label.switch) that saves at once: save(on) gives back a promise; the
     switch waits disabled, and goes back with a red bubble if saving failed. text: the words beside it (its label without);
     false: none, the label then only heard (8.0.0, a switch at the end of a line that already says its name).
     ds.conn({name, tone, details, action}) and ds.conns(holder, rows): a connection's row (.conn): its dot (tone "good" or
     "bad"), its name, its details (a text, or {text, tone}), its action: a node, a link {href, text, site}, a button
     {text, run}, or a list of them. A link says where it goes (8.5.0): another site opens in a new tab and ends in « ↗ »,
     and with site it reads « Render · variables ↗ » (the site, then the page); the app's own page ends in « → »
     (« Renouveler l’accès → »). A button runs run(), which gives back a promise: it waits busy, and a red bubble says why
     when it failed. ds.conn.html for a page that writes strings: name and details as HTML, action as HTML or as the
     same links and lists (written with their arrows).
     ds.fields(holder, groups, {onChange, onSave, prefix}): number fields by group, [{group, key, label, help, value,
     default, min, max, unit}]: changed (is-changed) or out of bounds (aria-invalid) as typed; onChange({edited, wrong})
     after each key; gives back {edited(), wrong(), saved()}: saved() once what was typed is saved, the fields' new value.
     unit: a word written as given (« min », « % »), or [one, many] (["jour", "jours"]), which agrees with its figure.
     The line under a field writes its figures as ds.number does, the thousands apart (« 100 000 »), and the unit after
     the default and after the bounds (8.5.0): « Par défaut 1 000 fiches, entre 100 et 100 000 fiches. », « au moins 5 min »
     with min alone, « au plus 60 min » with max alone. onSave(key, value, field) (8.5.0): each field saves itself when
     left changed and within its bounds, as a switch does; it gives back a promise, « Enregistré » in a bubble, or the
     figure back and a red bubble when it failed. prefix: its fields' ids start with it (« f- » by default), for two lists
     of fields on one page (a sync's settings, a notification's threshold).
     ds.notifications(holder, {phone, kinds, sent, columns, title}, {onToggle, onSave, onTest}) (8.5.0): the list of a
     settings card « Notifications », the same in every app: see below. */
  var WORDS = _.table({
    fr: { def: "Par défaut ", between: ", entre ", and: " et ", least: ", au moins ", most: ", au plus ", saved: "Enregistré.",
          phone: "Téléphone", linked: "Relié", unlinked: "Pas relié", kinds: "Ce qui part", sent: "Dernières envoyées",
          none: "Rien d’envoyé pour l’instant.", test: "Envoyer une notification de test", tested: "Notification de test envoyée.",
          levels: { urgent: "urgent", normal: "normal", quiet: "discret" }, never: "jamais par ce moyen", notifications: "Notifications", sentWords: ["envoyée", "envoyées"] },
    en: { def: "Default ", between: ", between ", and: " and ", least: ", at least ", most: ", at most ", saved: "Saved.",
          phone: "Phone", linked: "Linked", unlinked: "Not linked", kinds: "What is sent", sent: "Last sent",
          none: "Nothing sent yet.", test: "Send a test notification", tested: "Test notification sent.",
          levels: { urgent: "urgent", normal: "normal", quiet: "quiet" }, never: "never this way", notifications: "Notifications", sentWords: ["sent", "sent"] }
  });
  function words() { return _.words(WORDS); }
  function fail(e) { window.ds.toast({ type: "bad", text: e && e.message ? e.message : String(e) }); }
  function settingSwitch(sw, save) {
    var h = window.ds.h, input = h("input", { type: "checkbox", role: "switch", "aria-label": sw.label });
    input.checked = !!sw.on;
    input.addEventListener("change", function () {
      input.disabled = true;
      Promise.resolve().then(function () { return save(input.checked); }).then(function () { input.disabled = false; }, function (e) {
        input.checked = !input.checked; input.disabled = false;
        fail(e);
      });
    });
    return h("label", { class: "switch", title: sw.help || null }, [input, sw.text === false ? null : sw.text || sw.label]);
  }
  // a link's words: « Site · page ↗ » to another site, « Verbe … → » inside the app
  function linkText(a) {
    var ext = /^https?:/.test(a.href || "");
    return (a.site ? a.site + (a.text ? " · " + a.text : "") : a.text || "") + (ext || a.site ? " ↗" : " →");
  }
  function connAction(a) {
    var h = window.ds.h;
    if (!a) return null;
    if (a.nodeType) return a;
    if (Array.isArray(a)) return h("span", { class: "conn-acts" }, a.map(connAction));
    if (a.run) {
      var b = h("button", { class: "btn is-act", type: "button", text: a.text });
      b.addEventListener("click", function () {
        b.disabled = true; b.classList.add("is-busy");
        Promise.resolve().then(a.run).catch(fail).then(function () { b.disabled = false; b.classList.remove("is-busy"); });
      });
      return b;
    }
    var ext = /^https?:/.test(a.href || "") || !!a.site;
    return h("a", { href: a.href, target: ext ? "_blank" : null, rel: ext ? "noopener" : null, text: linkText(a) });
  }
  function connActionHtml(a) {
    var esc = window.ds.esc;
    if (!a) return "";
    if (typeof a === "string") return a;
    if (Array.isArray(a)) return '<span class="conn-acts">' + a.map(connActionHtml).join("") + "</span>";
    var ext = /^https?:/.test(a.href || "") || !!a.site;
    return '<a href="' + esc(a.href || "#") + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(linkText(a)) + "</a>";
  }
  function conn(c) {
    var h = window.ds.h;
    return h("div", { class: "conn" }, [h("span", { class: "name" }, [c.tone ? h("i", { class: "sync-dot is-" + c.tone, "aria-hidden": "true" }) : null, c.name]),
      ].concat((c.details || []).map(function (d) { return h("span", { class: "det" + (d && d.tone ? " is-" + d.tone : ""), text: d && d.text != null ? d.text : d }); }), [connAction(c.action)]));
  }
  conn.html = function (c) {
    return '<div class="conn"><span class="name">' + (c.tone ? '<i class="sync-dot is-' + c.tone + '" aria-hidden="true"></i>' : "") + c.name + "</span>" +
      (c.details || []).map(function (d) { return '<span class="det' + (d && d.tone ? " is-" + d.tone : "") + '">' + (d && d.text != null ? d.text : d) + "</span>"; }).join("") +
      connActionHtml(c.action) + "</div>";
  };
  function conns(holder, rows) {
    holder = _.find(holder);
    var list = (rows || []).map(conn);
    if (holder) { holder.textContent = ""; list.forEach(function (x) { holder.append(x); }); }
    return list;
  }
  function fields(holder, list, o) {
    var h = window.ds.h, edited = {}, groups = {}, w = words(), inputs = [];
    holder = _.find(holder);
    o = o || {};
    var prefix = o.prefix || "f-";
    (list || []).forEach(function (f) { (groups[f.group || ""] = groups[f.group || ""] || []).push(f); });
    function wrong() { return holder ? holder.querySelectorAll('input[aria-invalid="true"]').length : inputs.filter(function (i) { return i.getAttribute("aria-invalid") === "true"; }).length; }
    function tell() { if (o.onChange) o.onChange({ edited: Object.assign({}, edited), wrong: wrong() }); }
    // the unit for a figure: [one, many] by ds.plural (« 1 jour », « 30 jours »), a single word as the page wrote it
    function unitOf(f, n) { return Array.isArray(f.unit) ? window.ds.plural(n, f.unit[0], f.unit[1]) : f.unit; }
    // a figure of the line under the field, as ds.number writes it (« 100 000 », « 24,6 »), its unit after it
    function said(f, n) { return window.ds.number(n, { min: 0, max: f.decimals || 0 }) + (f.unit ? " " + unitOf(f, n) : ""); }
    /* a figure with decimals (8.26.0, f.decimals: as many at most, « 24,6 % » with 1): typed with a comma or a point,
       the spaces between thousands left out, shown with the page's mark (a comma in French); without, digits alone */
    function plain(v) { return String(v).replace(/[\s\u00a0\u202f]/g, ""); }
    function read(v) { return +plain(v).replace(",", "."); }
    function shown(f, n) { return f.decimals && n != null && !_.english() ? String(n).replace(".", ",") : n; }
    function bounds(f) {
      if (f.min != null && f.max != null) return w.between + window.ds.number(f.min, { min: 0, max: f.decimals || 0 }) + w.and + said(f, f.max);
      if (f.min != null) return w.least + said(f, f.min);
      if (f.max != null) return w.most + said(f, f.max);
      return "";
    }
    var out = Object.keys(groups).map(function (g) {
      return h("div", { class: "group" }, [g ? h("h3", { text: g }) : null].concat(groups[g].map(function (f) {
        // a text field of digits (8.23.0): type="number" let « 1e3 » through, gave an empty value for letters in Firefox
        // (nothing said, nothing saved) and changed under the mouse wheel; its min and max stay for the line under it
        var id = prefix + f.key, input = h("input", { id: id, type: "text", inputmode: f.decimals ? "decimal" : "numeric", autocomplete: "off", min: f.min, max: f.max, value: shown(f, f.value) });
        var unit = f.unit ? h("span", { class: "unit", text: unitOf(f, f.value) }) : null;
        inputs.push(input);
        var figure = f.decimals ? new RegExp("^-?\\d+([.,]\\d{1," + f.decimals + "})?$") : /^-?\d+$/;
        function bad(v) { return v !== "" && (!figure.test(plain(v)) || (f.min != null && read(v) < f.min) || (f.max != null && read(v) > f.max)); }
        input.addEventListener("input", function () {
          var v = input.value.trim();
          if (v === "" || read(v) === f.value) delete edited[f.key]; else edited[f.key] = v;
          var no = bad(v);
          if (no) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
          input.classList.toggle("is-changed", f.key in edited && !no);
          // the word beside the field follows the figure typed (the value kept while the field is empty)
          if (unit) unit.textContent = unitOf(f, v !== "" && !isNaN(read(v)) ? read(v) : f.value);
          tell();
        });
        // saved by itself when left changed and within its bounds (8.5.0): « Enregistré », or the figure back
        if (o.onSave) input.addEventListener("change", function () {
          var v = input.value.trim();
          if (v === "" || bad(v) || read(v) === f.value) return;
          input.readOnly = true; input.setAttribute("aria-busy", "true");
          Promise.resolve().then(function () { return o.onSave(f.key, read(v), f); }).then(function () {
            f.value = read(v); delete edited[f.key]; input.classList.remove("is-changed");
            window.ds.toast({ type: "good", text: w.saved });
          }, function (e) {
            input.value = shown(f, f.value); delete edited[f.key]; input.classList.remove("is-changed"); input.removeAttribute("aria-invalid");
            if (unit) unit.textContent = unitOf(f, f.value);
            fail(e);
          }).then(function () { input.readOnly = false; input.removeAttribute("aria-busy"); tell(); });
        });
        input._dsField = f;
        return h("div", { class: "field" }, [h("label", { class: "lab", for: id, text: f.label }),
          h("div", { class: "help" }, [f.help ? f.help + " " : "", f.default != null ? h("span", { class: "def", text: w.def + said(f, f.default) + bounds(f) + "." }) : null]),
          h("div", { class: "inp" }, [input, unit])]);
      })));
    });
    if (holder) { holder.textContent = ""; out.forEach(function (x) { holder.append(x); }); }
    tell();
    return {
      edited: function () { return Object.assign({}, edited); }, wrong: wrong,
      // what was typed is saved: it becomes the fields' value, nothing is changed any more
      saved: function () {
        inputs.forEach(function (i) { var f = i._dsField; if (f.key in edited) f.value = read(edited[f.key]); i.classList.remove("is-changed"); });
        edited = {};
        tell();
      }
    };
  }

  /* ds.notifications(holder, data, opts) (8.5.0): the list of a settings card « Notifications », the same in Bank, Studio
     and Selecta. data:
       phone: {linked, text, action}: its first line, as a connection's row: « Téléphone », its dot, whether it is linked
         (Pushover) or what is missing and where to put it (text: the app's words, never a key), and a link (as ds.conn's
         action: {href, site, text}); null: no such line.
       kinds: [{key, name, level, on, text, fields}]: one line per kind of notification: its name, its level in a word
         (level "urgent", "normal" or "discret", or Pushover's priority: 1 and 2 urgent, 0 normal, −1 and −2 discret), its
         switch, a short line under its name (text), and number fields under it (fields, as ds.fields': a threshold, a
         delay), each saved when left.
       columns: [{key, label, test}]: the variant with a column of switches per way (Selecta: « Téléphone » and « Mail »):
         a kind's on is then {phone: true, mail: false}, a way it never takes null (« — »); each column may have its own
         test button (test: its words). Its switches start the row, before the name, their columns' names above them
         (8.6.0), and the list takes its card's whole width, as with one switch.
       sent: [{t, title, level, way}]: « Dernières envoyées », the latest first: when in words (ds.ago(t, "long"): « il y a
         3 min », « le 30 novembre à 6h05 »), what it said, its level; way: the column it went by. The last five show, or
         the app's lines (ds.lists.rows, 8.7.0), six when there are six (ds.cut: never one alone behind the link; last:
         another count); « Tout voir, 20 envoyées → » under them opens them all in a list sheet (ds.listSheet), the test
         staying last (8.6.0).
       title: the kinds' heading (« Ce qui part » by default; Selecta's « Ce qui me prévient »).
     opts: onToggle(kind, on, way) when a switch moves (a promise: the switch goes back with a red bubble when it fails),
     onSave(field, value, kind) when a field is left changed, onTest(way) for « Envoyer une notification de test » (the
     button waits busy; a green bubble says it was sent, its words when the promise gives some, a red one why it failed;
     no test while the phone is not linked). Called again on the same holder, it draws the list anew. Gives back the
     list's element (.notify), also without a holder. */
  function levelOf(l) {
    if (typeof l === "number") return l >= 1 ? "urgent" : l <= -1 ? "quiet" : "normal";
    l = String(l || "normal").toLowerCase();
    return /^(urgent|high|emergency|haute?)$/.test(l) ? "urgent" : /^(discret|quiet|low|basse?)$/.test(l) ? "quiet" : "normal";
  }
  var LEVEL_TONE = { urgent: " is-bad", normal: "", quiet: " is-faint" };
  function levelTag(l) { var k = levelOf(l); return window.ds.h("span", { class: "tag notify-level" + LEVEL_TONE[k], text: words().levels[k] }); }
  // the sheet of every notification sent, made the first time it opens, the same for every list
  var sentSheetMade = null;
  function sentSheet() { return sentSheetMade || (sentSheetMade = window.ds.listSheet()); }
  function notifications(holder, data, o) {
    var h = window.ds.h, w = words();
    holder = _.find(holder);
    data = data || {}; o = o || {};
    var cols = data.columns && data.columns.length ? data.columns : null;
    var linked = !data.phone || data.phone.linked !== false;
    function testButton(way, text) {
      var b = h("button", { class: "btn is-act", type: "button", "data-notify": "test", text: text });
      if (way != null) b.setAttribute("data-way", way);
      // the phone's test waits for the phone to be linked
      if (!linked && (way == null || way === "phone")) b.disabled = true;
      b.addEventListener("click", function () {
        if (!o.onTest) return;
        b.disabled = true; b.classList.add("is-busy");
        Promise.resolve().then(function () { return o.onTest(way); }).then(function (said) {
          window.ds.toast({ type: "good", text: typeof said === "string" && said ? said : w.tested });
        }, fail).then(function () { b.disabled = false; b.classList.remove("is-busy"); });
      });
      return b;
    }
    var out = h("div", { class: "notify" + (cols ? " is-cols" : "") });
    if (data.phone) out.append(conn({ name: data.phone.name || w.phone, tone: linked ? "good" : "bad",
      details: [data.phone.text || (linked ? w.linked : w.unlinked)], action: data.phone.action }));
    // the kinds: the heading, with the columns' names on its line
    var head = h("div", { class: "notify-head" }, [h("h3", { class: "notify-title", text: data.title || w.kinds })].concat(cols ? cols.map(function (c) {
      return h("span", { class: "notify-col", text: c.label });
    }) : []));
    var kinds = (data.kinds || []).map(function (k) {
      var li = h("li", { class: "notify-kind" });
      // a kind is greyed while it goes nowhere
      function ons() { return cols ? cols.map(function (c) { return k.on && k.on[c.key]; }) : [k.on]; }
      function paint() { li.classList.toggle("is-off", !ons().some(Boolean)); }
      function cell(way, on, label) {
        if (on == null) return h("span", { class: "notify-cell" }, [h("span", { class: "notify-none", title: w.never, text: "—" })]);
        return h("span", { class: "notify-cell" }, [settingSwitch({ label: label, on: on, text: false }, function (now) {
          return Promise.resolve(o.onToggle ? o.onToggle(k.key, now, way) : null).then(function () {
            if (cols) { k.on = Object.assign({}, k.on); k.on[way] = now; } else k.on = now;
            paint();
          });
        })]);
      }
      var name = h("span", { class: "notify-name" }, [h("span", { class: "notify-kind-name", text: k.name }), " ", levelTag(k.level)]);
      var cells = cols ? cols.map(function (c) { return cell(c.key, k.on ? k.on[c.key] : null, k.name + " · " + c.label); }) : [cell(undefined, !!k.on, k.name)];
      var box = null;
      if (k.fields && k.fields.length) {
        box = h("div", { class: "notify-fields" });
        fields(box, k.fields, { prefix: "notify-" + k.key + "-", onSave: function (key, value, f) { return o.onSave ? o.onSave(key, value, k.key, f) : null; } });
      }
      // the switches first, before the name (as a sync's lines); with columns too, under their names (8.6.0: the columns
      // stood at the end of the row, far from the name on a wide card)
      cells.concat([name]).forEach(function (x) { li.append(x); });
      if (k.text) li.append(h("span", { class: "notify-text", text: k.text }));
      if (box) li.append(box);
      paint();
      return li;
    });
    out.append(head, h("ul", { class: "notify-kinds" }, kinds));
    // the last ones sent, the latest first: the last five (the app's lines, 8.7.0), six when there are six, then all of
    // them in a sheet (8.6.0)
    if (data.sent) {
      out.append(h("h3", { class: "notify-title", text: w.sent }));
      var byWay = {}, last = window.ds.cut(data.sent, data.last);
      (cols || []).forEach(function (c) { byWay[c.key] = c.label; });
      var sentList = function (list) {
        return h("ul", { class: "notify-sent" }, list.map(function (s) {
          return h("li", null, [h("span", { class: "notify-when", text: window.ds.ago(s.t, "long") + (s.way && byWay[s.way] ? " · " + byWay[s.way] : "") }),
            h("span", { class: "notify-what", text: s.title || "" }), levelTag(s.level)]);
        }));
      };
      out.append(data.sent.length ? sentList(last) : h("p", { class: "notify-empty", text: w.none }));
      var more = window.ds.seeAll(null, { count: data.sent.length, shown: last.length, words: w.sentWords, onOpen: function (b) {
        sentSheet().show({ sub: w.notifications, title: w.sent, list: h("div", { class: "settings" }, [sentList(data.sent)]) }, b);
      } });
      if (more) out.append(more);
    }
    var tests = cols ? cols.filter(function (c) { return c.test; }).map(function (c) { return testButton(c.key, c.test); }) : [testButton(undefined, data.test || w.test)];
    if (o.onTest && tests.length) out.append(h("div", { class: "notify-acts" }, tests));
    if (holder) holder.replaceChildren(out);
    return out;
  }
  window.ds.switch = settingSwitch; window.ds.conn = conn; window.ds.conns = conns; window.ds.fields = fields; window.ds.notifications = notifications;
})();
