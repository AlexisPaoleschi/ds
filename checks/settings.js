// One layout for every settings page (8.6.0, « Il faut une cohérence sur toutes les présentations de settings »): the same
// settings drawn by ds (ds.fields, ds.notifications) and written by a server without script (Selecta's pages), in both
// themes, on a 375px phone and a 1280px computer. Their geometry is the same: each label, help, box, unit, switch, name and
// line where the other one has it, to the pixel. A text and a choice written by the server keep the rows' columns (their
// label where the others' are, their control at the row's end, under the label on a phone), a refusal under its help; a
// switch is before its name, its column's name above it (on a phone, with a column per way, above its name, which takes
// the row, 8.7.2); the notifications' list takes its card's whole width.
// usage: node checks/settings.js (Playwright installed); it serves the repository itself on a free port
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
const assert = (ok, what, got) => { if (!ok) { console.log('ÉCHEC', what, JSON.stringify(got)); process.exitCode = 1; } else console.log('ok  ', what); };

// runs in the page: each piece of a card, where it stands from its card's left and from its part's top
function geometry() {
  const parts = card => {
    const c = card.getBoundingClientRect();
    const at = (e, from) => { if (!e) return null; const r = e.getBoundingClientRect(), f = from.getBoundingClientRect(); return [Math.round(r.left - c.left), Math.round(r.top - f.top), Math.round(r.width), Math.round(r.height)]; };
    const fieldsBox = card.querySelector('.set-fields'), notifyBox = card.querySelector('.set-notify');
    const fields = [...fieldsBox.querySelectorAll('.field')].slice(0, 3).map(f => ['.field', '.lab', '.help', '.def', 'input', '.unit'].map(s => at(s === '.field' ? f : f.querySelector(s), fieldsBox)));
    const n = notifyBox.querySelector('.notify');
    const head = [...n.querySelectorAll('.notify-head > *')].sort((a, b) => a.tagName === 'H3' ? -1 : b.tagName === 'H3' ? 1 : 0).map(e => at(e, notifyBox));
    const kinds = [...n.querySelectorAll('.notify-kind')].map(li => [li, ...li.querySelectorAll('.notify-cell > *'), li.querySelector('.notify-kind-name'), li.querySelector('.notify-level'), li.querySelector('.notify-text')].map(e => at(e, notifyBox)));
    return { fields, head, kinds, notify: at(n, notifyBox) };
  };
  return { drawn: parts(document.getElementById('drawn')), written: parts(document.getElementById('written')) };
}

// runs in the page: the order of a row, the text, the choice and the refusal, the switches, the list's width
function layout() {
  const r = e => e.getBoundingClientRect(), phone = innerWidth < 769, out = {};
  const written = document.getElementById('written'), group = written.querySelector('.group'), g = r(group);
  const number = written.querySelector('.field'), lab0 = r(number.querySelector('.lab'));
  // a figure: its label, then its box, then its unit (on one line); its help under its label
  out.numbers = [...document.querySelectorAll('.set-fields .field')].filter(f => f.querySelector('input:is([inputmode=numeric], [inputmode=decimal])')).every(f => {
    const l = r(f.querySelector('.lab')), i = r(f.querySelector('input')), u = f.querySelector('.unit'), h = r(f.querySelector('.help'));
    return l.left < i.left && (!u || i.right <= r(u).left) && h.top >= l.bottom - 1 && Math.abs(l.left - lab0.left) < 1;
  });
  // a text and a choice: their label where the figures' labels are; on a computer, their control in the row's end
  // column, ending with the row; on a phone, under their label across the row, their help under it
  out.controls = ['#w-text', '#w-choice', '#w-wrong', '#w-long'].map(id => {
    const f = written.querySelector(id), l = r(f.querySelector('.lab')), c = r(f.querySelector('.inp > :is(input, select, textarea)')), h = r(f.querySelector('.help'));
    const sameLabel = Math.abs(l.left - lab0.left) < 1, end = Math.abs(c.right - g.right) < 1.5;
    // a long text under its label at any width
    return phone || id === '#w-long' ? sameLabel && end && Math.abs(c.left - g.left) < 1.5 && c.top >= l.bottom - 1 && h.top >= c.bottom - 1
      : sameLabel && end && c.left > l.right && c.left > h.right - 1 && c.width > 200 && c.width < 320;
  });
  // the refusal under its help, in red, the box's edge in red
  const wrong = written.querySelector('#w-wrong'), note = wrong.querySelector('.field-note'), help = r(wrong.querySelector('.help'));
  const color = name => { const i = document.createElement('i'); i.style.color = 'var(' + name + ')'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
  out.refusal = r(note).top >= help.bottom - 1 && Math.abs(r(note).left - lab0.left) < 1 && getComputedStyle(note).color === color('--bad')
    && getComputedStyle(wrong.querySelector('input')).borderTopColor !== getComputedStyle(written.querySelector('#w-to')).borderTopColor;
  // a switch before its name, its column's name above it, in both cards; on a phone, with a column per way, the
  // switches on their line and the name under them, across the row (8.7.2)
  out.switches = [...document.querySelectorAll('.notify-kind')].every(li => {
    const name = r(li.querySelector('.notify-kind-name')), cells = [...li.querySelectorAll('.notify-cell')];
    const heads = [...li.closest('.notify').querySelectorAll('.notify-col')], under = phone && li.closest('.notify.is-cols');
    return cells.every((c, k) => (under ? r(c).bottom <= name.top + 1 && Math.abs(name.left - r(li).left) < 1 : r(c).right <= name.left)
      && r(heads[k]).bottom <= r(c).top + 1 && Math.abs((r(heads[k]).left + r(heads[k]).right) / 2 - (r(c).left + r(c).right) / 2) < 1.5);
  });
  // ds.notifications writes the switches first, as the server does
  out.order = [...document.querySelectorAll('#drawn .notify-kind')].map(li => [...li.children].map(e => e.className.split(' ')[0]).join(',')).join(' | ');
  // the list across its card, with a column per way and with one switch
  const one = document.createElement('div'); document.querySelector('#drawn .set-notify').append(one);
  ds.notifications(one, { kinds: [{ key: 'a', name: 'Synchro en panne', level: 'urgent', on: true }] });
  const inner = c => { const s = getComputedStyle(c); return r(c).width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth); };
  out.wide = [...document.querySelectorAll('.notify')].map(n => Math.abs(r(n).width - inner(n.closest('.card'))) < 1);
  const sw = r(one.querySelector('.notify-cell')), nm = r(one.querySelector('.notify-kind-name'));
  out.oneSwitch = sw.right <= nm.left && Math.abs(sw.left - r(one).left) < 1;
  one.remove();
  return out;
}

(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await chromium.launch();
  for (const theme of ['atelier', 'vitrine']) for (const w of [375, 1280]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, isMobile: w < 769, hasTouch: w < 769 });
    const errors = []; p.on('pageerror', e => errors.push(String(e)));
    await p.goto(base + '/checks/settings.html' + (theme === 'vitrine' ? '?theme=vitrine' : ''));
    await p.waitForFunction(() => window.ready); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    const at = `${theme}, ${w}px`;
    const gm = await p.evaluate(geometry);
    const diff = (a, b) => JSON.stringify(a.map((row, i) => row.map((x, j) => x && b[i] && b[i][j] && x.some((v, k) => Math.abs(v - b[i][j][k]) > 1) ? [x, b[i][j]] : null).filter(Boolean)).filter(r => r.length));
    const close = (a, b) => a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((x, j) => (x == null) === (b[i][j] == null) && (!x || x.every((v, k) => Math.abs(v - b[i][j][k]) <= 1))));
    assert(close(gm.drawn.fields, gm.written.fields), `${at} : un chiffre écrit par le serveur a la géométrie de ds.fields (son étiquette, son aide, sa ligne « Par défaut », sa case, son unité)`, diff(gm.drawn.fields, gm.written.fields));
    assert(close([gm.drawn.head], [gm.written.head]) && close(gm.drawn.kinds, gm.written.kinds),
      `${at} : la liste des notifications en deux colonnes écrite par le serveur a la géométrie de ds.notifications (le titre, le nom des colonnes, chaque interrupteur, chaque nom, son niveau, sa ligne)`,
      [diff([gm.drawn.head], [gm.written.head]), diff(gm.drawn.kinds, gm.written.kinds)]);
    const ly = await p.evaluate(layout);
    assert(ly.numbers, `${at} : un chiffre, son étiquette puis sa case puis son unité, son aide sous l’étiquette, chaque étiquette à la même place`, ly);
    assert(ly.controls.every(Boolean), `${at} : un texte, un choix et un texte refusé ${w < 769 ? 'sous leur étiquette, sur toute la ligne, leur aide dessous' : 'au bout de la ligne, dans la colonne de la case, leur étiquette où sont les autres'} ; un long texte sous son étiquette`, ly.controls);
    assert(ly.refusal, `${at} : un refus sous l’aide, en rouge, la case bordée de rouge`, ly);
    assert(ly.switches && ly.oneSwitch, `${at} : chaque interrupteur avant son nom${w < 769 ? ' (au-dessus de lui avec une colonne par moyen, le nom sur toute la ligne)' : ''}, le nom de sa colonne au-dessus de lui`, ly);
    assert(ly.order === 'notify-cell,notify-cell,notify-name,notify-text | notify-cell,notify-cell,notify-name,notify-text | notify-cell,notify-cell,notify-name',
      `${at} : ds.notifications écrit les interrupteurs avant le nom, comme le serveur`, ly.order);
    assert(ly.wide.every(Boolean) && ly.wide.length === 3, `${at} : la liste des notifications prend toute la largeur de sa carte, à une colonne et à deux`, ly.wide);
    assert(!errors.length, `${at} : aucune erreur`, errors);
    await p.close();
  }
  await b.close(); server.close();
})();
