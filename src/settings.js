(function () {
  "use strict";
  var _ = window.ds._;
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
    // the words in their own box beside the dot: a link an iPhone lays on one of them stood apart, on its own line (9.0.9)
    return h("div", { class: "conn" }, [h("span", { class: "name" }, [c.tone ? h("i", { class: "sync-dot is-" + c.tone, "aria-hidden": "true" }) : null, h("span", {}, [c.name])]),
      ].concat((c.details || []).map(function (d) { return h("span", { class: "det" + (d && d.tone ? " is-" + d.tone : ""), text: d && d.text != null ? d.text : d }); }), [connAction(c.action)]));
  }
  conn.html = function (c) {
    return '<div class="conn"><span class="name">' + (c.tone ? '<i class="sync-dot is-' + c.tone + '" aria-hidden="true"></i>' : "") + "<span>" + c.name + "</span></span>" +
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
    function unitOf(f, n) { return Array.isArray(f.unit) ? window.ds.plural(n, f.unit[0], f.unit[1]) : f.unit; }
    function said(f, n) { return window.ds.number(n, { min: 0, max: f.decimals || 0 }) + (f.unit ? " " + unitOf(f, n) : ""); }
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
        // digits in a text field (8.23.0): type="number" let « 1e3 » through, gave an empty value for letters in
        // Firefox and changed under the mouse wheel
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
          if (unit) unit.textContent = unitOf(f, v !== "" && !isNaN(read(v)) ? read(v) : f.value);
          tell();
        });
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
      saved: function () {
        inputs.forEach(function (i) { var f = i._dsField; if (f.key in edited) f.value = read(edited[f.key]); i.classList.remove("is-changed"); });
        edited = {};
        tell();
      }
    };
  }

  function levelOf(l) {
    if (typeof l === "number") return l >= 1 ? "urgent" : l <= -1 ? "quiet" : "normal";
    l = String(l || "normal").toLowerCase();
    return /^(urgent|high|emergency|haute?)$/.test(l) ? "urgent" : /^(discret|quiet|low|basse?)$/.test(l) ? "quiet" : "normal";
  }
  var LEVEL_TONE = { urgent: " is-bad", normal: "", quiet: " is-faint" };
  function levelTag(l) { var k = levelOf(l); return window.ds.h("span", { class: "tag notify-level" + LEVEL_TONE[k], text: words().levels[k] }); }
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
    var head = h("div", { class: "notify-head" }, [h("h3", { class: "notify-title", text: data.title || w.kinds })].concat(cols ? cols.map(function (c) {
      return h("span", { class: "notify-col", text: c.label });
    }) : []));
    var kinds = (data.kinds || []).map(function (k) {
      var li = h("li", { class: "notify-kind" });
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
      // the switches before the name, as a sync's lines: at the end of the row, they stood far from it on a wide card
      // (8.6.0)
      cells.concat([name]).forEach(function (x) { li.append(x); });
      if (k.text) li.append(h("span", { class: "notify-text", text: k.text }));
      if (box) li.append(box);
      paint();
      return li;
    });
    out.append(head, h("ul", { class: "notify-kinds" }, kinds));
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
  // the line under a settings page: the app, its version and the design system the page loaded (10.3.0)
  var SHOWCASE = "https://alexispaoleschi-ds.onrender.com/";
  function aboutLine(o) {
    o = o || {};
    var h = window.ds.h, v = String(o.version || "").trim();
    // a commit as the server knows it, cut as git shows it
    if (/^[0-9a-f]{12,}$/i.test(v)) v = v.slice(0, 7);
    var head = [o.app || "", v ? "version " + v : ""].filter(Boolean).join(" · ");
    return h("p", { class: "about-line" }, [head ? head + " · " : null,
      h("a", { href: SHOWCASE, target: "_blank", rel: "noopener", text: "design system" + (window.ds.release ? " " + window.ds.release : "") })]);
  }
  window.ds.switch = settingSwitch; window.ds.conn = conn; window.ds.conns = conns; window.ds.fields = fields; window.ds.notifications = notifications;
  window.ds.aboutLine = aboutLine;
})();
