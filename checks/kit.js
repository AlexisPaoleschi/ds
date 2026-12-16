const { serve, send, launch, still } = require('./serve');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const server = serve();
const assert = (ok, what, got) => { if (!ok) { console.log('ÉCHEC', what, JSON.stringify(got)); process.exitCode = 1; } else console.log('ok  ', what); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/New_York' });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + '/checks/kit.html');
  await p.waitForFunction(() => window.ready);

  let r = await p.evaluate(() => [ds.text.fold('Café Élodie'), ds.text.matches('Café de la Gare', 'gare cafe'), ds.text.matches('Café', 'thé'),
    ['Zoé', 'élodie', 'Anne', '10', '9'].sort(ds.text.compare), ds.text.slug('Ce qui rapporte !')]);
  assert(same(r, ['cafe elodie', true, false, ['9', '10', 'Anne', 'élodie', 'Zoé'], 'ce-qui-rapporte']), 'ds.text: fold, matches, compare, slug', r);

  r = await p.evaluate(() => ['Lia', 'Lia Rossi', '@psichede.lia', 'Amelia', 'Julia Lopez', 'Liana', 'Élodie Brun'].map(t => [ds.text.matches(t, 'lia'), ds.text.matches(t, 'lia', { start: true })])
    .concat([[ds.text.matches('Élodie Brun', 'elo bru', { start: true }), ds.text.matches('Élodie Brun', 'lodie', { start: true })]]));
  assert(same(r, [[true, true], [true, true], [true, true], [true, false], [true, false], [true, true], [false, false], [true, false]]),
    'ds.text.matches {start}: chaque mot cherché commence un mot du texte (« lia » trouve Lia et psichede.lia, plus Amelia ni Julia)', r);

  r = await p.evaluate(() => [ds.plural(0, 'opération'), ds.plural(1, 'opération'), ds.plural(2, 'opération'), ds.plural(3, 'œil', 'yeux'), ds.count(1234, 'opération'),
    ds.list(['Léa']), ds.list(['Léa', 'Irina', 'Zoé']), ds.list(['A', 'B'], { or: true })]);
  assert(same(r, ['opération', 'opération', 'opérations', 'yeux', '1 234 opérations', 'Léa', 'Léa, Irina et Zoé', 'A ou B']), 'ds.plural, ds.count, ds.list', r);

  r = await p.evaluate(() => [ds.duration(0), ds.duration(1), ds.duration(12), ds.duration(61), ds.duration(365), ds.duration(456),
    ds.every(3600), ds.every(7200), ds.every(1800), ds.every(86400), ds.since(Date.now() - 20e3), ds.since(Date.now() - 300e3), ds.since(Date.now() - 7500e3), ds.since(Date.now() - 8 * 3600e3)]);
  assert(same(r, ["moins d'un jour", '1 jour', '12 jours', '2 mois', '1 an', '1 an et 3 mois', 'toutes les heures', 'toutes les 2 h', 'toutes les 30 min', 'tous les jours', '', '5 min', '2 h 5 min', null]),
    'ds.duration, ds.every, ds.since', r);

  r = await p.evaluate(() => { const t = ds.day.today(); return [ds.date(t, 'relative'), ds.date(ds.day.add(t, 1), 'relative'), ds.date(ds.day.add(t, -1), 'relative'),
    ds.date(ds.day.add(t, 5), 'relative'), ds.date(ds.day.add(t, -12), 'relative'), ds.date(t, 'heading'), ds.date(ds.day.add(t, -1), 'heading'),
    ds.date('2020-11-06', 'heading'), ds.date('2026-11-09', 'long'), ds.date(ds.day.add(t, -60), 'relative'), ds.date(ds.day.add(t, -228), 'relative'),
    ds.date(ds.day.add(t, -456), 'relative'), ds.date(ds.day.add(t, 45), 'relative'), ds.date(ds.day.add(t, 92), 'relative')]; });
  assert(same(r, ['aujourd’hui', 'demain', 'hier', 'dans 5 jours', 'il y a 12 jours', 'Aujourd’hui', 'Hier', 'Vendredi 6 novembre 2020', '9 novembre 2026',
    'il y a 60 jours', 'il y a 7 mois', 'il y a 1 an et 3 mois', 'dans 45 jours', 'dans 3 mois']),
    'ds.date relative and heading, Paris days in New York', r);

  r = await p.evaluate(() => [ds.day.addMonths('2026-11', 1), ds.day.addMonths('2026-01', -1), ds.day.addMonths('2026-01-31', 1), ds.day.addMonths('2024-01-31', 1),
    ds.day.monthEnd('2026-02'), ds.day.monthEnd('2024-02-10'), ds.day.diff('2026-11-01', '2026-11-23'), ds.day.diff('2026-03-31', '2026-03-28')]);
  assert(same(r, ['2026-12', '2025-12', '2026-02-28', '2024-02-29', '2026-02-28', '2024-02-29', 22, -3]), 'ds.day.addMonths, monthEnd, diff', r);

  r = await p.evaluate(() => { ds.store.set('kit-a', { x: [1, 2] }); ds.store.set('kit-b', 'mot'); const a = ds.store.get('kit-a'), b = ds.store.get('kit-b');
    localStorage.setItem('kit-c', '{broken'); const c = ds.store.get('kit-c', 'repli'); ds.store.set('kit-a', null);
    ds.store.set('kit-s', 3, { session: true }); return [a, b, c, ds.store.get('kit-a', 7), ds.store.get('kit-s', 0, { session: true }), localStorage.getItem('kit-s')]; });
  assert(same(r, [{ x: [1, 2] }, 'mot', 'repli', 7, 3, null]), 'ds.store: JSON kept, a broken value or none gives the fallback, null takes it away, session apart', r);

  r = await p.evaluate(async () => { let n = 0, ends = 0; const t = ds.poll(() => { n++; }, { every: 50, now: true, until: Date.now() + 230, onEnd: () => ends++ });
    await new Promise(ok => setTimeout(ok, 400)); const before = n; await new Promise(ok => setTimeout(ok, 200)); t.stop(); return [n >= 4 && n <= 6, before === n, ends]; });
  assert(same(r, [true, true, 1]), 'ds.poll: at once, then every so often, ends at its time and tells it once', r);
  r = await p.evaluate(async () => { let n = 0, running = 0, most = 0; const t = ds.poll(async () => { running++; most = Math.max(most, running); n++; await new Promise(ok => setTimeout(ok, 120)); running--; }, { every: 30, now: true });
    await new Promise(ok => setTimeout(ok, 300)); t.stop(); return [most, n >= 2]; });
  assert(same(r, [1, true]), 'ds.poll: never two at once', r);

  r = await p.evaluate(async () => { const b = document.getElementById('boot'); ds.boot.say('Chargement des comptes…', 'BoursoBank');
    const said = [b.querySelector('.boot-title').textContent, b.querySelector('.boot-text').textContent, ds.boot.shown()];
    ds.boot.fail('Bank n’a pas pu se charger', 'Le serveur ne répond pas.'); ds.boot.fail('Bank n’a pas pu se charger', 'Encore.');
    const failed = [b.classList.contains('is-failed'), b.querySelectorAll('.boot-retry').length, b.querySelector('.boot-retry').textContent, b.querySelector('.boot-text').textContent];
    b.classList.remove('is-failed'); b.querySelector('.boot-retry').remove(); ds.boot.done(); await new Promise(ok => setTimeout(ok, 500));
    return [said, failed, b.hidden, ds.boot.shown()]; });
  assert(same(r, [['Chargement des comptes…', 'BoursoBank', true], [true, 1, 'Réessayer', 'Encore.'], true, false]), 'ds.boot: says, fails once with its retry, fades then hides', r);
  // a touch reaches the page while the loading screen fades: over it for its 0.3s, it took the tap (Studio, 9.0.10); its
  // fade made longer here, so that the touch lands in it however slow the machine
  r = await p.evaluate(async () => {
    const b = document.getElementById('boot'); b.hidden = false; b.classList.remove('is-gone', 'is-failed'); b.style.transitionDuration = '1.5s';
    const prog = ds.h('div', { class: 'boot-progress' }, [ds.h('i', { class: 'spin' }), ds.h('span', { text: '40%' })]); b.firstElementChild.prepend(prog);
    const t = ds.h('button', { type: 'button', id: 'under-boot', text: 'Ouvrir', style: 'position: fixed; left: 45%; top: 70%; z-index: 1' }); document.body.append(t);
    window.touched = null; t.addEventListener('click', () => { window.touched = [b.classList.contains('is-gone'), b.hidden]; });
    const q = t.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, covered = document.elementFromPoint(x, y) !== t;
    await ds.boot.done();
    return { x, y, covered, through: document.elementFromPoint(x, y) === t, fading: [b.classList.contains('is-gone'), b.hidden, getComputedStyle(b).opacity], turning: prog.querySelector('.spin').getAnimations().length };
  });
  await p.mouse.click(r.x, r.y);
  r.after = await p.evaluate(async () => {
    const b = document.getElementById('boot'); await new Promise(ok => { const t = Date.now(); (function wait() { if (b.hidden || Date.now() - t > 4000) ok(); else setTimeout(wait, 50); })(); });
    const out = [window.touched, b.hidden, b.querySelector('.boot-progress .spin').getAnimations().length];
    b.querySelector('.boot-progress').remove(); b.style.transitionDuration = ''; document.getElementById('under-boot').remove();
    return out; });
  assert(r.covered && r.through && same(r.fading.slice(0, 2), [true, false]) && r.turning === 1 && same(r.after, [[true, false], true, 0]),
    'ds.boot.done : pendant le fondu de l’écran de chargement, un toucher atteint la page ; sa roue tourne jusqu’à ce qu’il soit caché, puis s’arrête (9.0.10)', r);

  r = await p.evaluate(() => { const a = ds.ext('https://instagram.com/x', 'Léa'), b = ds.ext('javascript:alert(1)', 'Zoé'), c = ds.ext('http://x.fr', 'Ana');
    const d = ds.h('a', { href: 'javascript:alert(1)', text: 'x' }), e = ds.h('a', { href: ' JavaScript:alert(1)' }), f = ds.h('img', { src: 'data:text/html,<b>' }), g = ds.h('a', { href: '/ok' });
    return [a.tagName, a.target, a.rel, b.tagName, c.tagName, d.hasAttribute('href'), e.hasAttribute('href'), f.hasAttribute('src'), g.getAttribute('href')]; });
  assert(same(r, ['A', '_blank', 'noopener', 'SPAN', 'SPAN', false, false, false, '/ok']), 'ds.ext only for https, ds.h leaves out a script address', r);

  r = await p.evaluate(() => { const box = document.getElementById('delta');
    const parts = [ds.delta(12), ds.delta(-3.5), ds.delta(0), ds.delta(1234.5, { format: 'money' }), ds.delta(-0.12, { format: 'percent' }), ds.delta(40, { invert: true, unit: '€' })];
    parts.forEach(x => box.append(x, ' '));
    return [parts.map(x => [x.className, x.textContent]), ds.delta.html(-2, { format: 'money' }),
      getComputedStyle(parts[0]).color === getComputedStyle(document.getElementById('up')).color, getComputedStyle(parts[1]).color === getComputedStyle(document.getElementById('down')).color,
      getComputedStyle(parts[0]).fontWeight, getComputedStyle(parts[0]).whiteSpace]; });
  assert(same(r, [[['delta is-good', '+12'], ['delta is-bad', '−3,5'], ['delta', '0'], ['delta is-good', '+1 234,50€'], ['delta is-bad', '−12 %'], ['delta is-bad', '+40€']],
    '<span class="delta is-bad">−2,00€</span>', true, true, '600', 'nowrap']), 'ds.delta: signed, in its tone, 0 without one (8.6.0), invert, as HTML too', r);

  r = await p.evaluate(() => { const n = document.querySelectorAll('.note'); const a = [getComputedStyle(n[0]).fontSize, getComputedStyle(n[1]).color !== getComputedStyle(n[0]).color];
    document.documentElement.setAttribute('data-theme', 'vitrine'); return a.concat([getComputedStyle(n[0]).fontSize]); });
  assert(same(r, ['13px', true, '13px']), 'the note is small text (13px in both themes), is-faint quieter', r);

  r = await p.evaluate(() => { document.documentElement.lang = 'en'; const t = ds.day.today();
    return [ds.plural(0, 'item'), ds.list(['A', 'B', 'C']), ds.duration(456), ds.every(7200), ds.date(ds.day.add(t, 3), 'relative'), ds.date(t, 'heading')]; });
  assert(same(r, ['items', 'A, B, and C', '1 year and 3 months', 'every 2 h', 'in 3 days', 'Today']), 'the words in English', r);

  r = await p.evaluate(() => { document.documentElement.lang = 'fr'; const box = document.getElementById('build');
    const t = ds.tile({ label: 'Abonnés', color: '--c-bleu', swatch: true, value: '1 234', unit: 'payants', delta: '+12 en 7 jours', tone: 'good', note: '@lea ↗', href: 'https://x.com/lea' });
    const row = ds.tiles(box, [t, { label: 'Ventes', value: 3 }]);
    return [row.tagName, row.className, t.style.getPropertyValue('--n').trim(), t.querySelector('dt i') !== null, t.querySelector('dd').firstChild.textContent, t.querySelector('.tile-unit').textContent,
      t.querySelector('.tile-delta').className, t.querySelector('a.tile-note').target, row.children.length, box.firstElementChild === row,
      ds.tile.html({ label: 'Solde', value: '12,00€', delta: 'fin novembre' })]; });
  assert(same(r, ['DL', 'tiles', 'var(--c-bleu)', true, '1 234', 'payants', 'tile-delta is-good', '_blank', 2, true,
    '<div class="tile"><dt>Solde</dt><dd>12,00€<span class="tile-delta">fin novembre</span></dd></div>']), 'ds.tile, ds.tiles and ds.tile.html', r);

  const tilesNow = theme => p.evaluate(theme => { document.documentElement.dataset.theme = theme; const box = document.getElementById('build'); box.textContent = '';
    const color = name => { const i = document.createElement('i'); i.style.color = 'var(' + name + ')'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
    box.insertAdjacentHTML('beforeend', '<dl class="tiles is-compact is-cols" id="sub" style="--tile-cols: 3; width: 330px">'
      + '<div class="tile is-link"><dt><a class="row-link" href="#">Placements</a></dt><dd>4 321€</dd><span class="tile-note">Compte titres</span></div>'
      + '<div class="tile is-good"><dt>Fin du mois estimée</dt><dd>412€<span class="tile-delta">+142,80€ par rapport à la marge</span></dd><span class="tile-note">marge 300€</span></div>'
      + '<div class="tile is-wide"><dt>Sorties</dt><dd>1 234€</dd><span class="tile-note">tout octobre</span></div></dl>'
      + '<div class="stats"><div class="stat"><span class="stat-value">6<span class="stat-unit">photos</span></span><span class="stat-label">Encore possibles</span></div></div>');
    box.append(ds.minitiles(null, [{ label: 'Vues', value: '2 800', unit: 'par post', delta: '+24 par rapport à un post habituel', tone: 'good' }, { label: 'Likes', value: '84', unit: 'par post' }]));
    const r = e => e.getBoundingClientRect(), tiles = [...box.querySelectorAll('#sub .tile')], dts = tiles.map(t => t.querySelector('dt'));
    const after = getComputedStyle(dts[0], '::after'), unit = box.querySelector('.stat-unit'), value = box.querySelector('.stat-value'), mini = box.querySelector('.minitiles .tile');
    const lines = e => { const g = document.createRange(); g.selectNodeContents(e); return new Set([...g.getClientRects()].map(x => Math.round(x.top))).size; };
    return { twoLines: lines(dts[1]) > 1 && lines(dts[0]) === 1, figures: new Set(tiles.map(t => Math.round(r(t.querySelector('dd')).top))).size,
      notes: new Set(tiles.slice(0, 2).map(t => Math.round(r(t.querySelector('.tile-note')).top))).size,
      // sized by padding, an iPhone painted a bar beside it (8.10.1)
      arrow: /svg/.test(after.maskImage || after.webkitMaskImage) && after.content === '""' && after.width === after.height && after.paddingLeft === '0px' && after.display === 'inline-block',
      ink: getComputedStyle(tiles[1].querySelector('dd')).color === getComputedStyle(tiles[0].querySelector('dd')).color,
      line: getComputedStyle(tiles[1].querySelector('.tile-delta')).color === color('--good'),
      mini: [getComputedStyle(mini.querySelector('dd')).color === getComputedStyle(mini.nextElementSibling.querySelector('dd')).color, getComputedStyle(mini.querySelector('.tile-delta')).color === color('--good')],
      unit: [getComputedStyle(unit).fontSize === getComputedStyle(document.documentElement).getPropertyValue('--type-caption-size').trim(), getComputedStyle(unit).color === color('--dim'),
        r(unit).top >= r(value).top - 1 && r(unit).bottom <= r(value).bottom + 1 && r(unit).left >= r(value).left],
      lines: dts.map(lines),
      wide: Math.round(r(tiles[2]).width) === Math.round(r(box.querySelector('#sub')).width) };
  }, theme);
  for (const theme of ['atelier', 'vitrine']) {
  r = await tilesNow(theme);
  assert(r.twoLines && r.figures === 1 && r.notes === 1 && r.arrow && r.ink && r.line && r.mini.every(Boolean) && r.unit.every(Boolean) && !r.wide,
    theme + ': the tiles: figures and bottom lines in line when a title wraps, the arrow of a tile that opens, a tone on the line that compares and never on the figure (ds.minitiles too), a stat’s unit; on a computer, .is-wide changes nothing', r);
  await p.setViewportSize({ width: 375, height: 812 });
  r = await tilesNow(theme);
  assert(r.wide && r.figures === 2, theme + ': on a phone, a tile .is-wide takes its row, the two above it their figures in line', r);
  await p.setViewportSize({ width: 1280, height: 900 });
  }
  // « 57 / 900 » on a phone (8.7.2)
  for (const theme of ['atelier', 'vitrine']) {
    await p.setViewportSize({ width: 375, height: 812 });
    r = await p.evaluate(async theme => { document.documentElement.dataset.theme = theme; const box = document.getElementById('build'); box.textContent = '';
      box.insertAdjacentHTML('beforeend', '<dl class="tiles" id="fig3" style="width: 343px"><div class="tile"><dt>Instagram</dt><dd>57 900<span class="tile-unit">abonnés</span><span class="tile-delta is-bad">−120 en 7 jours · +340 en 30 jours</span></dd></div>'
        + '<div class="tile"><dt>Patreon</dt><dd>1 240<span class="tile-unit">payants</span></dd></div><div class="tile"><dt>Ventes</dt><dd>57</dd></div></dl>');
      await new Promise(ok => setTimeout(ok, 100));
      const tiles = [...box.querySelectorAll('#fig3 .tile')], dd = tiles[0].querySelector('dd'), delta = dd.querySelector('.tile-delta'), g = document.createRange();
      g.setStart(dd, 0); g.setEndBefore(delta);
      const rect = e => e.getBoundingClientRect();
      const boxes = [...g.getClientRects()].filter(x => x.width);
      return { oneLine: Math.max(...boxes.map(x => x.top)) < Math.min(...boxes.map(x => x.bottom)), inside: g.getBoundingClientRect().right <= rect(dd).right + 0.5,
        wraps: delta.getClientRects().length > 1 || rect(delta).height > parseFloat(getComputedStyle(delta).lineHeight) * 1.5,
        last: Math.round(rect(tiles[2]).width) === Math.round(rect(box.querySelector('#fig3')).width) - 2 };
    }, theme);
    assert(r.oneLine && r.inside && r.wraps && r.last, theme + ': on a phone, a tile’s figure on one line inside its tile, smaller if need be, its line that compares wrapping; the third of three tiles across the row', r);
    // it took the long figure's width, and the figure ran past the tile's edge (9.0.0)
    r = await p.evaluate(async theme => { document.documentElement.dataset.theme = theme; const box = document.getElementById('build'); box.textContent = '';
      box.insertAdjacentHTML('beforeend', '<dl class="tiles is-cols" id="fig4" style="--tile-cols: 3; --tile-cols-phone: 3; width: 343px"><div class="tile"><dt>Vues</dt><dd>12 345 678<span class="tile-unit">vues</span><span class="tile-delta is-good">+2 400 par rapport à un post habituel</span></dd></div>'
        + '<div class="tile"><dt>Likes</dt><dd>840</dd></div><div class="tile"><dt>Posts</dt><dd>12</dd></div></dl>');
      await new Promise(ok => setTimeout(ok, 100));
      const tile = box.querySelector('#fig4 .tile'), dd = tile.querySelector('dd'), g = document.createRange(), right = tile.getBoundingClientRect().right;
      g.selectNodeContents(dd);
      return { inside: Math.max(...[...g.getClientRects()].map(x => x.right)) <= right + 0.5, dd: dd.getBoundingClientRect().right <= right + 0.5 };
    }, theme);
    assert(r.inside && r.dd, theme + ': on a phone, in set columns, a long figure and its line that compares stay inside their tile', r);
    await p.setViewportSize({ width: 1280, height: 900 });
  }
  for (const theme of ['atelier', 'vitrine']) {
    r = await p.evaluate(theme => { document.documentElement.dataset.theme = theme; const box = document.getElementById('build'); box.textContent = '';
      const pieces = '<h4 class="sect">Une section</h4><ul class="rows"><li>Un</li></ul><dl class="tiles"><div class="tile"><dt>Vues</dt><dd>840</dd></div></dl>'
        + '<ul class="rows"><li>Deux</li></ul><div class="msg"><span class="txt">Un mot.</span></div><div class="acts"><button class="btn" type="button">Faire</button></div>'
        + '<p class="empty-note">Rien.</p><div class="stats"><div class="stat"><span class="stat-value">3</span><span class="stat-label">Clients</span></div></div>'
        + '<p class="card-meta">Réel à ce jour</p><h4 class="sect">Encore</h4><ul class="rows"><li>Trois</li></ul>';
      box.insertAdjacentHTML('beforeend', '<div class="card" id="flow1"><h3 class="ct">Une carte</h3>' + pieces + '</div>'
        + '<div class="sheet-panel" id="flow2"><p class="sheet-sub">Une fiche</p><h2 class="sheet-t">Son nom</h2>' + pieces + '</div>'
        + '<div id="flow3"><p>Avant</p><dl class="tiles"><div class="tile"><dt>Vues</dt><dd>840</dd></div></dl><ul class="rows"><li>Après</li></ul></div>'
        + '<div class="card" id="flow4"><h3 class="ct">Des cases</h3><dl class="tiles"><div class="tile"><dt>Vues</dt><dd>840</dd></div></dl><h4 class="sect">Une section</h4><ul class="rows"><li>Un</li></ul></div>'
        + '<div class="card" id="flow5"><h4 class="sect">Seule</h4><ul class="rows"><li>Un</li></ul></div>'
        + '<div class="card" id="flow6"><h3 class="card-title">Lyon 2026</h3><p class="card-meta">Lyon</p><p class="card-meta">8–12 juin</p></div>');
      const gaps = id => { const k = [...document.getElementById(id).children]; return k.slice(1).map((e, i) => Math.round(e.getBoundingClientRect().top - k[i].getBoundingClientRect().bottom)); };
      const m = e => getComputedStyle(e).marginTop + ' ' + getComputedStyle(e).marginBottom;
      const c5 = document.getElementById('flow5'), top = c5.getBoundingClientRect().top + parseFloat(getComputedStyle(c5).borderTopWidth) + parseFloat(getComputedStyle(c5).paddingTop);
      return { card: gaps('flow1'), sheet: gaps('flow2').slice(1), out: [...document.querySelectorAll('#flow3 > :not(p)')].map(m), after: gaps('flow4'),
        first: Math.round(c5.querySelector('h4').getBoundingClientRect().top - top), meta: gaps('flow6'), gap: parseFloat(getComputedStyle(document.getElementById('flow6')).getPropertyValue('--card-gap')) };
    }, theme);
    const tail = [12, 12, 16, 6];
    assert(same(r.card, [12, 6, 12, 12, 12, 12, 12, ...tail]) && same(r.sheet, [6, 6, 12, 12, 12, 12, 12, ...tail]) && same(r.out, ['0px 0px', '0px 0px']),
      theme + ': a card and a sheet space their pieces by one step, a message’s buttons 12px under it, a heading 6px over its list, a meta line after figures (9.0.1); outside them a piece keeps no margin', r);
    assert(same(r.after, [12, 16, 6]) && r.first === 0 && same(r.meta, [r.gap, r.gap]),
      theme + ': a section’s heading 16px under the tiles before it, none on top of its card (9.0.1); a card’s meta lines under its title as they were', r);
    r = await p.evaluate(() => { const box = document.getElementById('build');
      const row = (cut, ...lines) => '<ul class="rows"><li><span class="row-title">Banque' + lines.map(l => '<span class="' + l + cut + '">Une ligne</span>').join('') + '</span><span class="row-value">12€</span></li></ul>';
      const pieces = cut => row(cut, 'row-label') + row(cut, 'row-note') + row(cut, 'row-label', 'row-note')
        + '<div class="sheet-panel"><p class="sheet-sub' + cut + '">Une fiche</p><h2 class="sheet-t">Son nom</h2></div><a class="big-fig" href="#"><span class="big-fig-label' + cut
        + '">Tous les comptes</span><span class="big-fig-value">12 345€</span><span class="big-fig-note' + cut + '">sur 6 comptes</span></a>';
      box.innerHTML = '<div id="cut0">' + pieces('') + '</div><div id="cut1">' + pieces(' one-line') + '</div>';
      const hs = id => [...document.getElementById(id).children].map(e => Math.round(e.getBoundingClientRect().height * 10) / 10);
      return [hs('cut0'), hs('cut1')]; });
    assert(r[0].every((h, i) => Math.abs(h - r[1][i]) < 0.5), theme + ': .one-line leaves a row, a sheet’s subtitle and a big figure as high as they were (9.0.1: a row grew 3px)', r);
    // « la tête de période collée », « pas d’espace dans la fenêtre », « les étiquettes trop loin du nom » (Bank and Studio, 9.0.1)
    r = await p.evaluate(() => { const box = document.getElementById('build');
      const head = '<div class="periodhead"><div class="periodleft"><button class="periodtitle" type="button"><h3>Novembre</h3></button></div></div>';
      const tiles = '<dl class="tiles"><div class="tile"><dt>Vues</dt><dd>840</dd></div></dl>', rows = '<ul class="rows"><li>Un</li></ul>';
      const sheet = (id, top, list) => '<div class="sheet is-list" id="' + id + '"><div class="sheet-panel"><button class="sheet-close" type="button"></button><div class="sheet-head"><p class="sheet-sub">Tous les posts</p><h2 class="sheet-t">Irina</h2>'
        + top + '</div><div class="sheet-list">' + list + '</div></div></div>';
      box.innerHTML = '<section id="ph1"><div><div class="cal">' + head + '</div></div><div class="cal-main">Les jours</div></section>'
        + '<div class="card" id="ph2"><h3 class="ct">Opérations</h3>' + head + tiles + '</div>'
        + sheet('sh1', '', tiles + '<div class="tabs"><button type="button">Tous</button></div>' + rows)
        + sheet('sh2', '<h4 class="sect is-ruled">Du plus récent</h4>', rows) + sheet('sh3', '<h4 class="sect">Du plus récent</h4>', rows)
        + '<div class="sheet"><div class="sheet-panel" id="sh4"><p class="sheet-sub">Annuaire</p><h2 class="sheet-t">Irina</h2><span class="pills"><span class="tag">modèle</span></span><p class="note">France</p></div></div>';
      const gap = (a, b) => Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom);
      const flat = id => [...document.querySelectorAll('#' + id + ' :is(.sheet-head, .sheet-list) > *')];
      const seq = els => els.slice(1).map((e, i) => gap(els[i], e));
      const out = { flow: parseFloat(getComputedStyle(box).getPropertyValue('--card-flow')), cal: gap(box.querySelector('#ph1 .periodhead'), box.querySelector('#ph1 .cal-main')),
        card: seq([...box.querySelectorAll('#ph2 > *')]), list: seq(flat('sh1')).slice(1), ruled: seq(flat('sh2')).slice(-1)[0], sect: seq(flat('sh3')).slice(-1)[0], tags: seq([...box.querySelectorAll('#sh4 > *')]).slice(1) };
      box.textContent = ''; return out; });
    assert(r.flow === 12 && r.cal === 12 && same(r.card, [12, 12]) && same(r.list, [12, 12, 12]) && r.ruled === 0 && r.sect === 6 && same(r.tags, [8, 8]),
      theme + ': a period head one step over what follows it, out of a card too (Studio’s calendar) and never two in a card; a list sheet’s head and list spaced as a panel, none under a ruled heading; a sheet’s tags 8px under its title', r);
    // « le titre souligné collé aux cases », « les rôles à 14px du nom dans une fiche à boutons » (Studio, 9.0.2)
    r = await p.evaluate(() => { const box = document.getElementById('build');
      const tiles = '<dl class="tiles"><div class="tile"><dt>Vues</dt><dd>840</dd></div></dl>', ruled = '<h4 class="sect is-ruled">Derniers posts</h4>', rows = '<ul class="rows"><li>Un</li></ul>';
      box.innerHTML = '<div class="card" id="rl1"><h3 class="ct">Patreon</h3>' + tiles + ruled + rows + '</div><div class="card" id="rl2"><h3 class="ct">Patreon</h3>' + ruled + rows + '</div>'
        + '<div class="card" id="rl3"><h3 class="ct">Patreon</h3><p class="note">Une note.</p>' + ruled + rows + '</div>'
        + '<div class="sheet is-list" id="rl4"><div class="sheet-panel"><div class="sheet-head"><h2 class="sheet-t">Irina</h2><div class="tabs"><button type="button">Tous</button></div>' + ruled + '</div><div class="sheet-list">' + rows + '</div></div></div>';
      const gap = (a, b) => Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom), h = id => document.querySelector('#' + id + ' h4');
      const out = { tiles: gap(h('rl1').previousElementSibling, h('rl1')), title: getComputedStyle(h('rl2')).marginTop, note: gap(h('rl3').previousElementSibling, h('rl3')),
        tabs: gap(h('rl4').previousElementSibling, h('rl4')), rows: gap(h('rl1'), h('rl1').nextElementSibling) };
      // every pair of pieces, in a window with buttons at its foot (a column) and in one without
      const P = { t: '<h2 class="sheet-t">Irina</h2>', fig: '<p class="sheet-fig">1 240€</p>', pills: '<span class="pills"><span class="tag">modèle</span></span>', note: '<p class="note">France</p>',
        h4: '<h4 class="sect">Réseaux</h4>', ruled, rows, tiles, msg: '<div class="msg"><span class="txt">Un mot.</span></div>', acts: '<div class="acts"><button class="btn" type="button">Faire</button></div>',
        period: '<div class="periodhead"><div class="periodleft"><button class="periodtitle" type="button"><h3>Novembre</h3></button></div></div>', tabs: '<div class="tabs"><button type="button">Tous</button></div>',
        facts: '<dl class="facts"><div><dt>Ville</dt><dd>Lyon</dd></div></dl>', links: '<div class="go-links"><a class="go-link" href="#">Sa fiche</a></div>', empty: '<p class="empty-note">Rien.</p>',
        field: '<div class="field-group"><label class="field-label">Nom</label><input type="text"></div>', form: '<form class="field-stack"><div class="field-group"><label class="field-label">Nom</label><input type="text"></div></form>',
        checks: '<fieldset class="checks"><legend>Choix</legend><label class="check"><input type="checkbox">Un</label></fieldset>', fold: '<details class="fold"><summary>Plus</summary>x</details>',
        strip: '<ol class="thumb-strip"><li><button class="thumb-strip-photo" type="button"></button></li></ol>' };
      const pair = (acts, a, c) => { const el = document.createElement('div'); el.className = 'sheet';
        el.innerHTML = '<div class="sheet-panel"><button class="sheet-close" type="button" aria-label="Fermer"></button><p class="sheet-sub">Annuaire</p>' + P[a] + P[c] + (acts ? '<div class="sheet-acts"><button class="btn" type="button">OK</button></div>' : '') + '</div>';
        box.append(el); const k = el.querySelector('.sheet-panel').children, g = k[3].getBoundingClientRect().top - k[2].getBoundingClientRect().bottom; el.remove(); return Math.round(g * 10) / 10; };
      const odd = [];
      for (const a of Object.keys(P)) for (const c of Object.keys(P)) { if (c === 't' || (a === 'h4' && c === 'ruled')) continue; const x = pair(false, a, c), y = pair(true, a, c); if (Math.abs(x - y) > 0.5) odd.push(a + '→' + c + ' ' + x + '/' + y); }
      out.tags = pair(true, 't', 'pills'); out.odd = odd; out.flow = parseFloat(getComputedStyle(box).getPropertyValue('--card-flow'));
      box.textContent = ''; return out; });
    assert(r.flow === 12 && r.tiles === 12 && r.title === '0px' && r.note === 12 && r.tabs === 12 && r.rows === 0,
      theme + ': a ruled heading one step under the piece before it (tiles, a note, tabs), no margin of its own under a title, its list right under it', r);
    assert(r.tags === 8 && !r.odd.length, theme + ': a window with buttons at its foot spaces its pieces as one without, its tags 8px under its title', r);
  }
  // « le strip de Dans Studio écrasé jusqu'à sa barre de défilement » (Studio, 9.0.2): a long window with buttons scrolls, none of its pieces shrinks
  const long = async page => page.evaluate(() => {
    const box = document.getElementById('build'), tabs = n => '<div class="tabs is-scroll">' + Array.from({ length: n }, (_, k) => '<button type="button">Onglet ' + (k + 1) + '</button>').join('') + '</div>';
    const strip = '<ol class="thumb-strip">' + Array.from({ length: 9 }, (_, k) => '<li><button class="thumb-strip-photo" type="button"></button><span class="thumb-strip-fig">' + (k + 1) + ' déc.</span></li>').join('') + '</ol>';
    const rows = '<ul class="rows">' + Array.from({ length: 14 }, (_, k) => '<li><span class="row-title">Post ' + (k + 1) + '</span></li>').join('') + '</ul>';
    const table = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + Array.from({ length: 9 }, (_, k) => '<th>Colonne ' + k + '</th>').join('') + '</tr></thead><tbody><tr>' + Array.from({ length: 9 }, (_, k) => '<td>Valeur ' + k + '</td>').join('') + '</tr></tbody></table></div>';
    const el = document.createElement('div'); el.className = 'sheet';
    el.innerHTML = '<div class="sheet-panel"><button class="sheet-close" type="button" aria-label="Fermer"></button><p class="sheet-sub">Annuaire</p><h2 class="sheet-t">Irina</h2>'
      + '<h4 class="sect">Dans Studio</h4>' + strip + tabs(12) + '<div class="periodpick is-tabs">' + tabs(8) + '</div>' + '<dl class="tiles"><div class="tile"><dt>Vues</dt><dd>840</dd></div></dl>' + table
      + '<h4 class="sect">Derniers posts</h4>' + rows + '<div class="sheet-acts"><button class="btn" type="button">Fermer</button></div></div>';
    box.append(el);
    const panel = el.querySelector('.sheet-panel'), kids = [...panel.children].filter(k => !k.matches('.sheet-close, .sheet-acts'));
    const flex = kids.map(k => Math.round(k.getBoundingClientRect().height));
    panel.style.display = 'block';
    const block = kids.map(k => Math.round(k.getBoundingClientRect().height));
    panel.style.display = '';
    const s = panel.querySelector('.thumb-strip'), li = s.querySelector('li');
    const out = { column: getComputedStyle(panel).flexDirection, squeezed: kids.filter((k, i) => flex[i] < block[i]).map((k, i) => k.className || k.tagName), strip: Math.round(s.getBoundingClientRect().height), tile: Math.round(li.getBoundingClientRect().height),
      long: panel.scrollHeight > panel.clientHeight + 100 };
    panel.scrollTop = 200; out.scrolls = panel.scrollTop > 0;
    el.remove(); return out;
  });
  const lw = await long(p), lp = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await lp.goto(base + '/checks/kit.html');
  const ln = await long(lp); await lp.close();
  assert([lw, ln].every(r => r.column === 'column' && !r.squeezed.length && r.tile > 0 && r.strip >= r.tile && r.long && r.scrolls),
    'a long window with buttons at its foot scrolls, its strip of posts at full height and none of its pieces squeezed (the strip, tabs, a period picker, tiles, a table), at 1280px and at 390px', [lw, ln]);
  // « Il n'y a pas le même espace au-dessus de 120 photos et au-dessus de "sa ligne". Et il n'y a pas du tout d'espace en dessous
  // de Dans Studio » (Studio, 10.0.2): from what a piece draws to a go-link's words, and from a heading to a strip
  const linksUnder = async (page, theme) => page.evaluate(async theme => {
    document.documentElement.dataset.theme = theme;
    const box = document.getElementById('build'), ico = n => '<svg class="ico" aria-hidden="true"><use href="#i-' + n + '"/></svg>';
    const link = t => '<div class="go-links"><a class="go-link" href="#">' + t + ico('arrow-right') + '</a></div>', tile = c => '<li><button class="thumb-strip-photo" type="button"></button>' + c + '</li>';
    const img = '<a href="#"><img alt="" src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2790%27 height=%2790%27/%3E"></a>';
    const P = {
      rows: '<ul class="rows"><li>' + ico('ig') + '<span class="row-title"><a class="out-link" href="#">@katline ↗</a></span><span class="row-place">il y a 2 j</span></li><li>' + ico('patreon')
        + '<span class="row-title"><a class="out-link" href="#">Sa collection ↗</a></span><span class="row-place">il y a 5 j</span></li></ul>',
      strip: '<ol class="thumb-strip">' + tile('').repeat(4) + '</ol>',
      dates: '<ol class="thumb-strip">' + tile('<span class="thumb-strip-fig is-date"><span>12 déc.</span></span>').repeat(3) + tile('<span class="thumb-strip-fig is-date"><span>24 août</span><span>2025</span></span>') + '</ol>',
      tiles: '<dl class="tiles"><div class="tile"><dt>Vues</dt><dd>840</dd></div><div class="tile"><dt>Likes</dt><dd>12</dd></div></dl>',
      grid: '<div class="photogrid" style="--tile: 80px">' + img + img + '</div>',
      table: '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nom</th><th>Vues</th></tr></thead><tbody><tr><td>Irina</td><td>840</td></tr><tr><td>Léa</td><td>12</td></tr></tbody></table></div>',
      facts: '<dl class="facts"><div><dt>Ville</dt><dd>Lyon</dd></div></dl>',
      cards: '<ul class="rows is-cards"><li><span class="row-title">Irina</span></li><li><span class="row-title">Léa</span></li></ul>',
      boxed: '<div class="tbl-wrap is-card"><table class="tbl"><tbody><tr><td>Irina</td><td>840</td></tr></tbody></table></div>' };
    // what a piece draws lowest: its words, pictures, painted boxes and bottom lines; a row's top line is at its top
    const g = document.createRange();
    function ink(el) {
      let low = -Infinity;
      (function walk(n) {
        if (n.nodeType === 3) { if (n.data.trim()) { g.selectNodeContents(n); for (const r of g.getClientRects()) if (r.height) low = Math.max(low, r.bottom); } return; }
        if (n.nodeType !== 1) return;
        const c = getComputedStyle(n), r = n.getBoundingClientRect();
        if (c.display === 'none' || c.visibility === 'hidden' || !r.height) return;
        if (/^(img|svg)$/i.test(n.tagName) || c.backgroundImage !== 'none' || !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(c.backgroundColor) || (parseFloat(c.borderBottomWidth) && c.borderBottomStyle !== 'none')) low = Math.max(low, r.bottom);
        else if (parseFloat(c.borderTopWidth) && c.borderTopStyle !== 'none') low = Math.max(low, r.top + parseFloat(c.borderTopWidth));
        if (!/^(img|svg)$/i.test(n.tagName)) for (const k of n.childNodes) walk(k);
      })(el);
      return low;
    }
    const words = a => { g.selectNodeContents([...a.childNodes].find(n => n.nodeType === 3 && n.data.trim())); return g.getBoundingClientRect().top; };
    const sheet = (id, kids, acts) => '<div class="sheet is-open" style="position: static"><div class="sheet-panel" id="' + id + '"><p class="sheet-sub">Annuaire</p><h2 class="sheet-t">Katline Roddes</h2>'
      + kids + (acts ? '<div class="sheet-acts"><button class="btn" type="button">Modifier</button></div>' : '') + '</div></div>';
    const where = kids => '<div class="card" id="in-card"><h3 class="ct">Annuaire</h3>' + kids + '</div>' + sheet('in-acts', kids, true) + sheet('in-sheet', kids, false);
    const ids = ['in-card', 'in-acts', 'in-sheet'], gap = (a, b) => Math.round((b - a) * 10) / 10, out = { links: {} };
    // the theme's letters first: a fallback's are higher or lower
    box.innerHTML = where(Object.values(P).join('') + link('Sa ligne')); await document.fonts.ready;
    for (const [k, html] of Object.entries(P)) {
      box.innerHTML = where('<h4 class="sect">Réseaux</h4>' + html + link('Sa ligne dans Analyse › Modèles'));
      out.links[k] = ids.map(id => { const e = document.getElementById(id); return gap(ink(e.querySelector('h4.sect + *')), words(e.querySelector('.go-link'))); });
    }
    box.innerHTML = where('<h4 class="sect">Réseaux</h4>' + P.rows + '<h4 class="sect">Dans Studio</h4>' + P.strip + link('120 photos dans Previews'));
    const below = (h, id) => { const x = document.querySelectorAll('#' + id + ' h4.sect')[h]; return gap(x.getBoundingClientRect().bottom, x.nextElementSibling.getBoundingClientRect().top); };
    out.heads = ids.map(id => [below(0, id), below(1, id)]);
    box.innerHTML = '<div class="card" id="in-card"><h3 class="ct">Dans Studio</h3>' + P.tiles + P.strip + '</div>';
    const st = document.querySelector('#in-card .thumb-strip');
    out.flow = [gap(st.previousElementSibling.getBoundingClientRect().bottom, st.getBoundingClientRect().top), parseFloat(getComputedStyle(st).getPropertyValue('--card-flow'))];
    box.textContent = ''; return out;
  }, theme);
  const lp390 = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await lp390.goto(base + '/checks/kit.html'); await lp390.waitForFunction(() => window.ready);
  for (const theme of ['atelier', 'vitrine']) for (const [w, page] of [[390, lp390], [1280, p]]) {
    const u = await linksUnder(page, theme), ref = u.links.rows;
    assert(Object.values(u.links).every(x => x.every((v, i) => Math.abs(v - ref[i]) <= 1)),
      theme + ' ' + w + 'px: a go-link’s words as far under a strip, its dates, tiles, photos, a table, pairs of words, cards or a boxed table as under a list’s last words, within 1px, in a card, a window with buttons and one without (10.0.2)', u.links);
    assert(u.heads.every(([rows, strip]) => rows === 6 && strip === 6) && u.flow[0] === u.flow[1],
      theme + ' ' + w + 'px: a strip 6px under its heading as a list under its own, in a card, a window with buttons and one without, and one step under the piece before it in a card (10.0.2)', { heads: u.heads, flow: u.flow });
  }
  await lp390.close();
  // « à gauche une note, à droite ses boutons, sur une même ligne » (Alexis, 9.0.2): a list's foot
  const foot = async page => page.evaluate(() => {
    const box = document.getElementById('build'), card = document.createElement('div'), ref = document.createElement('p');
    const acts = (id, note) => '<div class="acts" id="f-' + id + '">' + (note ? '<p class="note">' + note + '</p>' : '') + '<button class="btn" type="button">Voir 120 de plus</button></div>';
    card.className = 'card';
    card.innerHTML = '<h3 class="ct">Photos</h3><ul class="rows"><li><span class="row-title">Une photo</span></li></ul>' + acts('short', 'Encore 8 000')
      + acts('mid', '8 000 photos pas encore analysées') + acts('long', '8 000 photos pas encore analysées, que la synchro de cette nuit reprendra une à une')
      + '<div class="acts" id="f-none"><button class="btn" type="button">Annuler</button><button class="btn is-save" type="button">Enregistrer</button></div>';
    ref.className = 'note'; ref.textContent = 'Une note';
    box.append(card, ref);
    const r = x => x.getBoundingClientRect(), look = getComputedStyle(ref), out = {};
    ['short', 'mid', 'long'].forEach(id => {
      const a = card.querySelector('#f-' + id), n = a.querySelector('.note'), A = r(a), N = r(n), B = r(a.querySelector('.btn')), st = getComputedStyle(n);
      out[id] = { line: N.bottom > B.top && B.bottom > N.top, above: N.bottom <= B.top, apart: N.right <= B.left || N.bottom <= B.top, left: Math.round(N.left - A.left), right: Math.round(A.right - B.right),
        flow: Math.round(parseFloat(getComputedStyle(a).marginTop)), role: ['fontSize', 'fontWeight', 'lineHeight', 'color', 'fontFamily'].every(k => st[k] === look[k]) };
    });
    const a = card.querySelector('#f-none'), A = r(a), [b1, b2] = [...a.children].map(r);
    out.none = { left: Math.round(b1.left - A.left), gap: Math.round(b2.left - b1.right), right: Math.round(A.right - b2.right), same: Math.round(b1.width) === Math.round(b2.width) };
    card.remove(); ref.remove(); return out;
  });
  const fw = await foot(p), fp = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await fp.goto(base + '/checks/kit.html');
  const fn = await foot(fp); await fp.close();
  assert([fw, fn].every(f => ['short', 'mid', 'long'].every(k => f[k].apart && f[k].left === 0 && f[k].right === 0 && f[k].flow === 12 && f[k].role && (f[k].line || f[k].above)))
    && fw.short.line && fw.mid.line && fw.long.line && fn.short.line && fn.long.above,
    'a list\'s foot: its note at the left in a note\'s letters, its button at the right, a card\'s step above; on one line while they fit, else the note above, at 1280px and at 390px', [fw, fn]);
  assert(fw.none.left === 0 && fw.none.gap === 8 && fw.none.right > 100 && fn.none.left === 0 && fn.none.gap === 6 && fn.none.right === 0 && fn.none.same,
    'buttons without a note as in 9.0.1: at their own width from the left at 1280px, sharing the row at 390px', [fw.none, fn.none]);
  await p.evaluate(() => { document.documentElement.dataset.theme = 'vitrine'; });

  r = await p.evaluate(() => {
    document.documentElement.lang = 'fr';
    const box = document.getElementById('build'); box.textContent = ''; box.append(document.createElement('i')); const opened = [];
    const none = [ds.seeAll(box, { count: 4, shown: 5, words: ['arrivée', 'arrivées'] }), box.children.length];
    const one = ds.seeAll(null, { count: 48, shown: 5, words: ['arrivée', 'arrivées'], onOpen: b => opened.push(b.textContent) });
    one.click();
    const sheet = ds.listSheet({ parent: box });
    const rows = Array.from({ length: 8 }, (_, i) => ({ name: 'Nom ' + i, sub: 'ligne' }));
    const col = ds.rank(null, rows.slice(0, 5), { title: 'Derniers membres', more: { count: 8, words: ['arrivée', 'arrivées'],
      onOpen: b => sheet.show({ sub: 'Abonnés · Patreon · 30 jours', title: 'Derniers membres', list: ds.rank(null, rows, { title: '8 arrivées' }) }, b) } });
    box.append(col);
    const foot = col.querySelector(':scope > .go-link'); foot.focus(); foot.click();
    const shown = [sheet.isOpen, sheet.el.querySelector('.sheet-sub').textContent, sheet.el.querySelector('.sheet-t').textContent, sheet.el.querySelectorAll('.sheet-list li').length,
      document.activeElement === sheet.panel, sheet.el.matches('.sheet.is-list'), sheet.panel.getAttribute('aria-labelledby') === sheet.el.querySelector('.sheet-t').id];
    sheet.close();
    const back = document.activeElement === foot;
    const few = ds.rank(null, rows.slice(0, 3), { title: 'x', more: { count: 3, words: 'arrivée' } }).querySelector('.go-link') === null;
    const n = ds.notifications(null, { sent: Array.from({ length: 7 }, (_, i) => ({ t: Date.now() - i * 3600e3, title: 'n' + i, level: 'normal' })) }, { onTest: () => 0 });
    box.append(n);
    const last = [n.querySelectorAll('.notify-sent li').length, n.querySelector('.notify > .go-link').textContent, n.lastElementChild.className];
    n.querySelector('.notify > .go-link').click();
    const all = [...document.querySelectorAll('.sheet.is-list')].filter(x => !x.hidden).map(x => [x.querySelector('.sheet-t').textContent, x.querySelectorAll('.notify-sent li').length]);
    document.querySelectorAll('.sheet.is-list').forEach(x => x._dsSheet && x._dsSheet.close());
    box.insertAdjacentHTML('beforeend', '<div id="sf-row" style="display: flex; width: 600px"><span style="flex: 1 0 500px"></span><span class="search-field"><input type="search" placeholder="Chercher un nom"></span></div>'
      + '<div style="width: 120px"><span class="search-field" id="sf-narrow"><input type="search" placeholder="Chercher un nom"></span></div>'
      + '<div class="go-links"><a class="go-link" href="#">Tout voir</a><a class="go-link" href="#">Voir le détail</a></div>');
    const sf = box.querySelector('#sf-row .search-field'), em = parseFloat(getComputedStyle(sf).fontSize), links = [...box.querySelectorAll('.go-links > a')].map(a => a.getBoundingClientRect());
    return { none, one: [one.className, one.textContent, !!one.querySelector('svg.ico'), opened], shown, back, few, last, all,
      search: [sf.getBoundingClientRect().width >= 14 * em - 1, Math.round(box.querySelector('#sf-narrow').getBoundingClientRect().width)],
      stacked: links[1].top >= links[0].bottom - 1 && Math.abs(links[0].left - links[1].left) < 1 };
  });
  assert(same(r.none, [null, 0]) && same(r.one, ['go-link', 'Tout voir, 48\u00a0arrivées', true, ['Tout voir, 48\u00a0arrivées']]) && same(r.shown, [true, 'Abonnés · Patreon · 30 jours', 'Derniers membres', 8, true, true, true])
    && r.back && r.few && same(r.last, [5, 'Tout voir, 7\u00a0envoyées', 'notify-acts']) && same(r.all, [['Dernières envoyées', 7]]) && r.search[0] && r.search[1] === 120 && r.stacked,
    'the foot of a cut list: ds.seeAll only when there is more, ds.rank’s more, ds.listSheet filled and opened then the focus back, the last five notifications sent and « Tout voir », the test last; a search field as wide as its placeholder; .go-links one under the other', r);

  r = await p.evaluate(() => {
    const rows = n => Array.from({ length: n }, (_, i) => ({ name: 'Nom ' + i, t: Date.now() - i * 3600e3, title: 'n' + i, level: 'normal' }));
    const len = (n, k) => ds.cut(rows(n), k).length, was = ds.lists.rows;
    const cut = [len(3), len(5), len(6), len(7), len(48), len(11, 10), len(12, 10), len(11, 'wide'), len(12, 'wide'), len(0), ds.cut(null).length, ds.cut.rows(), ds.cut.rows('wide'), ds.cut(rows(7))[4].name];
    const ranked = (n, o) => { const c = ds.rank(null, rows(n), Object.assign({ title: 'x', more: { words: ['arrivée', 'arrivées'] } }, o)); const b = c.querySelector(':scope > .go-link');
      return [c.querySelectorAll('ol.rank > li').length, b ? b.textContent : null]; };
    const rank = [ranked(6), ranked(8), ranked(8, { n: 3 }), ranked(14, { n: 'wide' }), ranked(11, { n: 'wide' }),
      (c => [c.querySelectorAll('ol.rank > li').length, c.querySelector('.go-link').textContent])(ds.rank(null, rows(3), { title: 'x', more: { count: 9, words: 'arrivée' } }))];
    const sent = n => { const x = ds.notifications(null, { sent: rows(n) }); const b = x.querySelector('.notify > .go-link'); return [x.querySelectorAll('.notify-sent li').length, b ? b.textContent : null]; };
    const notes = [sent(5), sent(6), sent(7), sent(20)];
    ds.lists.rows = 8;
    const own = [len(9), len(10), len(30, 'wide'), ds.cut.rows(), ranked(12), sent(12), sent(9)];
    ds.lists.rows = was;
    return { cut, rank, notes, own, back: ds.cut.rows() };
  });
  assert(same(r.cut, [3, 5, 6, 5, 5, 11, 10, 11, 10, 0, 0, 5, 10, 'Nom 4']) && same(r.rank, [[6, null], [5, 'Tout voir, 8\u00a0arrivées'], [3, 'Tout voir, 8\u00a0arrivées'], [10, 'Tout voir, 14\u00a0arrivées'], [11, null], [3, 'Tout voir, 9\u00a0arrivées']])
    && same(r.notes, [[5, null], [6, null], [5, 'Tout voir, 7\u00a0envoyées'], [5, 'Tout voir, 20\u00a0envoyées']])
    && same(r.own, [9, 8, 16, 8, [8, 'Tout voir, 12\u00a0arrivées'], [8, 'Tout voir, 12\u00a0envoyées'], [9, null]]) && r.back === 5,
    'a cut list: ds.cut shows five, six when there are six, ten for "wide" (eleven when eleven), the app’s own number (ds.lists.rows); ds.rank cuts its whole list itself and counts more on every row; ds.notifications through ds.cut', r);

  r = await p.evaluate(async () => { const box = document.getElementById('build'); box.textContent = '';
    const tools = ds.h('button', { type: 'button', text: 'Outil' }); const c = ds.card({ icon: 'rise', title: 'Ce qui rapporte', tools: [tools], fold: 'kit-card', kids: [ds.h('p', { text: 'corps' })] });
    box.append(c); const head = c.querySelector('.ct');
    const toolsBox = c.querySelector('.ct-tools'); toolsBox.click(); const afterTools = c.classList.contains('is-folded');
    head.click(); const folded = c.classList.contains('is-folded'); const hidden = getComputedStyle(toolsBox).display;
    head.click(); return [c.tagName, c.dataset.anchor, head.querySelector('.ico') !== null, afterTools, folded, hidden, c.classList.contains('is-folded')]; });
  assert(same(r, ['SECTION', 'ce-qui-rapporte', true, false, true, 'none', false]), 'ds.card: icon, anchor, tools that never fold it, hidden when folded', r);

  r = await p.evaluate(async () => { const box = document.getElementById('build'); box.textContent = ''; const picks = [];
    let value = 'a'; const draw = () => ds.tabs(box, [['a', 'Agenda', 'cal'], ['b', 'Analyse', 'rise'], ['c', 'Comptes']], { value, onPick: v => { picks.push(v); value = v; draw(); } });
    const nav = draw(); nav.querySelector('[data-v="a"]').focus();
    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await new Promise(ok => setTimeout(ok, 20));
    const n2 = box.querySelector('.tabs'); n2.querySelector('[data-v="b"]').focus(); n2.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    const n3 = box.querySelector('.tabs');
    return [n3.getAttribute('role'), [...n3.children].map(b => b.getAttribute('aria-selected') + ':' + (b.getAttribute('tabindex') || '0')), picks, document.activeElement.dataset.v, box.querySelectorAll('.tabs').length,
      ds.tabs(null, [['x', 'Vues', 'eye']], { value: 'x', bar: true }).querySelector('.tab-label').textContent]; });
  assert(same(r, ['tablist', ['false:-1', 'false:-1', 'true:0'], ['b', 'c'], 'c', 1, 'Vues']), 'ds.tabs: one tab list, the chosen one reached by Tab, the arrows and End choose', r);

  r = await p.evaluate(() => {
    const plain = ds.tabs(null, [['x', 'X'], ['b', 'Bluesky']], { value: 'b', dots: { x: '2 posts sans modèle' } });
    const bar = ds.tabs(null, [['a', 'Agenda', 'cal'], ['n', 'Analyse', 'rise']], { value: 'a', bar: true, dots: { n: '2 posts sans modèle' } });
    const dot = (nav, v) => { const i = nav.querySelector('[data-v="' + v + '"] i.tabn'); return i ? [i.getAttribute('role'), i.title, i.getAttribute('aria-label')] : null; };
    return [dot(plain, 'x'), dot(plain, 'b'), dot(bar, 'n'), bar.querySelector('[data-v="n"]').getAttribute('aria-label'), bar.querySelector('[data-v="a"]').getAttribute('aria-label'),
      plain.querySelectorAll('.tabn').length + bar.querySelectorAll('.tabn').length]; });
  assert(same(r, [['img', '2 posts sans modèle', '2 posts sans modèle'], null, ['img', '2 posts sans modèle', '2 posts sans modèle'], 'Analyse, 2 posts sans modèle', 'Agenda', 2]),
    'ds.tabs: the dot of a tab where something waits, said in its name', r);

  // « des onglets soulignés, le logo de chaque réseau, Modèles à part » (Alexis, 9.0.8): a second level as Studio's Analyse
  const under = async (page, mouse) => {
    await page.evaluate(() => {
      const old = document.getElementById('under'); if (old) old.remove();
      window.underTheme = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'atelier';
      const box = ds.h('div', { id: 'under', style: 'margin: 24px 16px' }); document.body.prepend(box); scrollTo(0, 0);
      let value = 'x';
      const draw = () => ds.tabs(box, [['patreon', 'Patreon', 'patreon', '--c-bleu'], ['x', 'X', 'xlogo', '--c-emeraude'], ['bsky', 'Bluesky', 'bsky', '--c-ciel'], ['ig', 'Instagram', 'ig', '--c-rouge'],
        ['models', 'Modèles', 'users']], { value, sub: true, scroll: true, end: ['models'], label: 'Réseau', dots: { models: '3 posts sans modèle' }, onPick: v => { value = v; draw(); } });
      draw();
    });
    await page.evaluate(() => document.fonts.ready);
    const named = [];
    for (const n of ['Patreon', 'X', 'Bluesky', 'Instagram']) named.push(await page.getByRole('tab', { name: n, exact: true }).count());
    named.push(await page.getByRole('tab', { name: 'Modèles 3 posts sans modèle', exact: true }).count());
    const out = await page.evaluate(() => {
      const box = document.getElementById('under'), row = box.querySelector('.tabs'), r = e => e.getBoundingClientRect(), b = r(box), w = r(row), cs = e => getComputedStyle(e);
      const tabs = [...row.children], on = row.querySelector('[aria-selected="true"]'), end = row.querySelector('[data-v="models"]'), probe = ds.h('i', { style: 'color: var(--c-emeraude)' });
      document.body.append(probe); const green = cs(probe).color; probe.style.color = 'var(--accent)'; const gold = cs(probe).color; probe.remove();
      const pad = parseFloat(cs(end).paddingRight), lead = parseFloat(cs(tabs[0]).paddingLeft);
      return { lines: new Set(tabs.map(t => Math.round(r(t).top))).size, scrolls: row.scrollWidth > row.clientWidth + 1,
        reach: [Math.round(r(tabs[0]).left + lead - b.left), Math.round(b.right - (r(end).right - pad))], rule: cs(row).backgroundImage !== 'none' && cs(row).backgroundSize.endsWith(' 1px') && Math.round(w.width - 8) === Math.round(b.width),
        line: cs(on).backgroundImage.includes(gold.replace(/\s/g, '').replace(/,/g, ', ')) && cs(on).backgroundSize.endsWith(' 2px') && Math.round(r(on).bottom) === Math.round(w.bottom), others: tabs.filter(t => t !== on).every(t => cs(t).backgroundImage === 'none'),
        ink: cs(on).color === gold, apart: Math.round(r(end).left - r(tabs[3]).right), shown: tabs.map(t => r(t.querySelector('.tab-label') || t).width > 2 ? 'nom' : 'logo').join(),
        colour: cs(row.querySelector('[data-v="x"] .ico')).color === green, plain: cs(end.querySelector('.ico')).color === cs(end).color, dot: r(end.querySelector('.tabn')).width > 0, font: [cs(on).fontSize, cs(on).textTransform] };
    });
    out.named = named.join();
    await page.focus('#under [data-v="x"]'); await page.keyboard.press('ArrowRight');
    out.ring = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return [a.dataset.v, a.getAttribute('aria-selected'), cs.outlineStyle, cs.outlineOffset].join(); });
    if (mouse) {
      await page.mouse.move(0, 0);
      const rest = await page.evaluate(() => getComputedStyle(document.querySelector('#under [data-v="ig"]')).color);
      await page.hover('#under [data-v="ig"]');
      out.hover = await page.evaluate(([rest]) => { const c = getComputedStyle(document.querySelector('#under [data-v="ig"]')).color, probe = ds.h('i', { style: 'color: var(--ink)' }); document.body.append(probe);
        const ink = getComputedStyle(probe).color; probe.remove(); return c !== rest && c === ink; }, [rest]);
    }
    await page.evaluate(() => { document.getElementById('under').remove(); document.documentElement.dataset.theme = window.underTheme; });
    return out;
  };
  const UD = await under(p, true), up = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await up.goto(base + '/checks/kit.html'); await up.waitForFunction(() => window.ready);
  const UP = await under(up, false); await up.close();
  assert([UD, UP].every(u => u.lines === 1 && !u.scrolls && u.reach.join() === '0,0' && u.rule && u.line && u.others && u.ink && u.colour && u.plain && u.dot && u.named === '1,1,1,1,1'
    && u.font.join() === '13px,none' && u.ring === 'bsky,true,solid,-2px'),
    'ds.tabs, sub (9.0.8), à 1280 et 390px : soulignés, un trait sous toute la rangée, l’onglet choisi en or sur un trait d’or, au petit texte ; « Modèles » (end) au bord droit ; le logo dans la couleur donnée, ou celle du texte ; le point d’or ; chaque nom lu ; l’anneau du clavier sur le bord de l’onglet, que la rangée ne coupe pas', [UD, UP]);
  assert(UD.shown === 'nom,nom,nom,nom,nom' && UD.apart > 100 && UD.hover && UP.shown === 'logo,nom,logo,logo,logo',
    'ds.tabs, sub : à 1280px chaque nom écrit, « Modèles » loin des autres, survolé plus clair ; à 390px les logos seuls, sur une ligne, sauf celui de l’onglet choisi, qui garde son nom', [UD.shown, UD.apart, UD.hover, UP.shown]);

  r = await p.evaluate(() => { const m = ds.meter(30, 120, { label: '25 %', color: '--c-vert' }); const l = ds.legend([{ label: 'Payé', value: '12€' }, { label: 'Reste', value: '3€', open: true }]);
    return [m.className, m.getAttribute('aria-label'), m.firstChild.style.width, m.style.getPropertyValue('--n').trim(), ds.meter.html(50, 200), l.children.length, l.querySelector('.is-open') !== null, ds.legend.html([{ label: 'A', value: 1 }]),
      ds.median([3, 1, 2]), ds.median([4, 1, 3, 2]), ds.median([]), ds.ico.html('eye')]; });
  assert(same(r, ['meter', '25 %', '25%', 'var(--c-vert)', '<span class="meter"><i style="width:25.0%"></i></span>', 2, true,
    '<div class="chart-split-legend" aria-hidden="true"><span><i class="swatch" style="--n:var(--accent)"></i>A <b>1</b></span></div>', 2, 2.5, null, '<svg class="ico" aria-hidden="true"><use href="' + base + '/dist/icons.svg#i-eye"/></svg>']),
    'ds.meter, ds.legend, ds.median, ds.ico.html', r);

  // « Disque : 214 Mo sur 2,9 Go » sat on its bar in Studio's Réglages (9.0.9)
  const metered = page => page.evaluate(() => {
    const was = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'atelier';
    const box = ds.h('div', { id: 'metered', class: 'card', style: 'width: 300px' }); document.body.append(box);
    const m = ds.meter(214, 2970, { text: 'Disque : 214 Mo sur 2,9 Go', label: '7 % du disque utilisé', color: '--bad', cls: 'disk' }), note = ds.h('p', { class: 'note', text: 'Disque' });
    box.append(ds.h('h3', { class: 'ct', text: 'Serveur' }), m, note);
    const t = m.firstChild, bar = m.lastChild, cs = e => getComputedStyle(e), r = e => e.getBoundingClientRect();
    const out = { parts: [m.tagName, m.className, m.children.length, t.className, t.textContent, bar.className, bar.getAttribute('role'), bar.getAttribute('aria-label'), bar.firstChild.style.width, bar.style.getPropertyValue('--n').trim()].join('|'),
      gap: +(r(bar).top - r(t).bottom).toFixed(1), step: parseFloat(cs(document.documentElement).getPropertyValue('--s-6')),
      under: Math.abs(r(bar).left - r(t).left) < 0.5 && Math.abs(r(bar).width - r(m).width) < 0.5 && r(bar).height > 0,
      role: [cs(t).fontSize === cs(note).fontSize, cs(t).fontWeight === cs(note).fontWeight, cs(t).fontFamily === cs(note).fontFamily, cs(t).lineHeight === cs(note).lineHeight, cs(t).color === cs(note).color].join(),
      html: ds.meter.html(214, 2970, { text: 'Disque : 214 Mo & 2,9 Go', label: '7 %', cls: 'disk' }),
      plain: [ds.meter(30, 120, { cls: 'x' }).outerHTML, ds.meter.html(30, 120, { cls: 'x', color: '--bad' }), ds.meter(30, 120, { text: '' }).className] };
    box.remove(); document.documentElement.dataset.theme = was;
    return out;
  });
  // the links an iPhone lays on a word (x-apple-data-detectors) leave a row as it was: its name on its line, its details in
  // their column, in their own colours (Studio's Réglages, 9.0.9)
  const detected = page => page.evaluate(() => {
    const was = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'atelier';
    const lay = (holder, word) => {
      const walk = document.createTreeWalker(holder, NodeFilter.SHOW_TEXT);
      for (let t; (t = walk.nextNode());) {
        const i = t.data.indexOf(word); if (i < 0) continue;
        const w = t.splitText(i); w.splitText(word.length);
        const a = document.createElement('a'); a.href = 'x-apple-data-detectors://0'; a.setAttribute('x-apple-data-detectors', 'true'); a.setAttribute('x-apple-data-detectors-type', 'misc');
        w.replaceWith(a); a.append(w); return a;
      }
      return null;
    };
    const draw = () => {
      const box = ds.h('div', { class: 'settings', style: 'width: min(560px, 100%)' }); document.body.append(box);
      box.append(ds.conn({ name: 'Google · agendas et tâches', tone: 'good', details: ['alexis.martin@example.com · lu il y a 4 min'], action: { href: '#', text: 'Renouveler l’accès' } }));
      box.insertAdjacentHTML('beforeend', ds.conn.html({ name: 'Bluesky', tone: 'bad', details: ['@lea.bsky.social, relié le 2 déc.'], action: [{ href: '#', text: 'Relier' }, { href: 'https://bsky.app', site: 'Bluesky', text: 'profil' }] }));
      const jobs = ds.h('div'); box.append(jobs); ds.jobs(jobs, [{ key: 'kd-google', label: 'Google · agendas et tâches', state: true, when: 'Toutes les 5 min' }]);
      box.insertAdjacentHTML('beforeend', '<ul class="rows"><li class="is-link"><span class="row-date">12 déc.</span><span class="row-title">Agendas et tâches de la semaine</span></li></ul>');
      return box;
    };
    const clean = draw(), laid = draw(), [c1, c2] = laid.querySelectorAll('.conn');
    const links = [lay(c1.querySelector('.name'), 'tâches'), lay(c1.querySelector('.det'), 'alexis.martin@example.com'), lay(c2.querySelector('.name'), 'Bluesky'),
      lay(c2.querySelector('.det'), '@lea.bsky.social'), lay(laid.querySelector('.job .name'), 'tâches'), lay(laid.querySelector('.row-title'), 'tâches')];
    const r = e => e.getBoundingClientRect(), cs = e => getComputedStyle(e);
    const parts = box => { const b = r(box); return [...box.querySelectorAll('.conn, .conn > *, .conn .name > *, .job, .job .name, .job .name > *, ul.rows li, .row-title')]
      .map(e => [r(e).left - b.left, r(e).top - b.top, r(e).width, r(e).height].map(Math.round).join()); };
    const was1 = parts(clean), now = parts(laid), moved = now.map((x, i) => x === was1[i] ? null : [i, was1[i], x]).filter(Boolean);
    const LOOK = ['color', 'font-size', 'font-weight', 'font-family', 'letter-spacing', 'text-transform', 'white-space'];
    const looks = links.map(a => a && LOOK.filter(k => cs(a).getPropertyValue(k) !== cs(a.parentNode).getPropertyValue(k)).concat(cs(a).textDecorationLine === 'none' ? [] : ['underline']).join());
    const row = laid.querySelector('ul.rows li'), after = k => getComputedStyle(links[5], '::after').getPropertyValue(k);
    const out = { found: links.filter(Boolean).length, moved, looks, row: [cs(row).position, /^(none|normal)$/.test(after('content')) ? 'none' : after('content'), after('position')].join() };
    clean.remove(); laid.remove(); document.documentElement.dataset.theme = was;
    return out;
  });
  const DP = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await DP.goto(base + '/checks/kit.html'); await DP.waitForFunction(() => window.ready);
  const ME = [await metered(p), await metered(DP)], DE = [await detected(p), await detected(DP)];
  await DP.close();
  assert(ME.every(x => x.parts === 'DIV|meter-block disk|2|meter-text|Disque : 214 Mo sur 2,9 Go|meter|img|7 % du disque utilisé|7.2%|var(--bad)' && x.gap === x.step && x.step > 0 && x.under
    && x.role === 'true,true,true,true,true'
    && x.html === '<div class="meter-block disk"><span class="meter-text">Disque : 214 Mo &amp; 2,9 Go</span><span class="meter" role="img" aria-label="7 %"><i style="width:7.2%"></i></span></div>'
    && same(x.plain, ['<span class="meter x"><i style="width:25.0%"></i></span>', '<span class="meter x" style="--n:var(--bad)"><i style="width:25.0%"></i></span>', 'meter'])),
    'ds.meter, text (9.0.9), à 1280 et 390px : ses mots au-dessus de la barre, au petit texte d’une note, à --s-6 d’elle, la barre sur toute leur largeur ; cls sur l’ensemble ; sans text, la barre seule, comme avant', ME);
  assert(DE.every(x => x.found === 6 && !x.moved.length && x.looks.every(l => l === '') && x.row === 'static,none,static'),
    'les liens qu’un iPhone pose sur un mot (x-apple-data-detectors), à 1280 et 390px : dans le nom d’une connexion et d’une synchro, dans un détail, dans le titre d’une ligne, rien ne bouge (le nom sur sa ligne, le détail dans sa colonne), ils ont la couleur, les lettres et le soulignement des mots autour, et ne prennent pas toute la ligne (9.0.9)', DE);

  r = await p.evaluate(() => { const v = document.getElementById('acc'), l = v.nextElementSibling;
    return [getComputedStyle(v).fontSize, getComputedStyle(l).textTransform, getComputedStyle(v).color !== getComputedStyle(document.querySelector('.stat-value')).color]; });
  assert(same(r, ['28px', 'uppercase', true]), 'the row of figures: its value large, its word in small capitals, the one that matters in gold', r);

  r = await p.evaluate(() => { const g = s => getComputedStyle(document.querySelector(s)); document.documentElement.setAttribute('data-theme', 'atelier');
    const a = [g('.title-1').fontSize, g('.title-2').fontSize, g('.title-3').fontSize, g('.title-3').textTransform, g('.page-head').display, g('.page-head > .eyebrow').flexBasis];
    document.documentElement.setAttribute('data-theme', 'vitrine');
    const b = [g('.title-1').textTransform, g('.title-1').fontWeight, g('.lede').maxWidth, g('#pressed').borderColor === g('.btn[aria-pressed]').borderColor];
    document.documentElement.setAttribute('data-theme', 'atelier'); return [a, b]; });
  assert(same(r[0], ['28px', '22px', '17px', 'none', 'flex', '100%']) && same(r[1].slice(0, 3), ['uppercase', '400', '640px']), 'three heading levels and a page head, in each theme', r);

  r = await p.evaluate(async () => { const picks = []; ds.rows('#tb', { open: row => picks.push(row.dataset.k) });
    const row = document.querySelector('#tb tr.is-link'); row.querySelector('td').click(); row.querySelector('button').click();
    row.focus(); row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); row.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    const pw = document.getElementById('pw'); ds.password(pw, { toggle: '#pw-t', generate: '#pw-g' });
    document.getElementById('pw-t').click(); const shown = [pw.type, document.getElementById('pw-t').textContent];
    document.getElementById('pw-t').click(); const hidden = pw.type; document.getElementById('pw-g').click();
    const note = document.getElementById('note'), line = document.getElementById('note-n'); let fail = true;
    const a = ds.autosave(note, { note: line, save: v => fail ? Promise.reject(new Error('x')) : Promise.resolve(v.trim() + '!') });
    note.focus(); note.value = 'deux '; note.blur(); await new Promise(ok => setTimeout(ok, 30)); const failed = [line.classList.contains('is-bad'), line.textContent.startsWith('Pas enregistré')];
    fail = false; note.dispatchEvent(new Event('input')); note.focus(); note.blur(); await new Promise(ok => setTimeout(ok, 30));
    return [picks, shown, hidden, pw.value.length, pw.type, failed, note.value, line.classList.contains('is-bad'), line.textContent]; });
  assert(same(r, [['a', 'a', 'a'], ['text', 'Masquer'], 'password', 16, 'text', [true, true], 'deux!', false, 'Enregistré tout seul quand vous quittez le champ.']),
    'ds.rows (a click but not on its button, Enter, Space), ds.password, ds.autosave (its error, then saved and what the server kept)', r);
  r = await p.evaluate(async () => {
    const f = document.createElement('textarea'), calls = []; document.body.appendChild(f);
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const a = ds.autosave(f, { pause: 80, save: (v, o) => { calls.push([v, !!(o && o.keepalive)]); return Promise.resolve(null); } });
    f.focus(); f.value = 'un'; f.dispatchEvent(new Event('input')); await new Promise(ok => setTimeout(ok, 40));
    f.value = 'un mot'; f.dispatchEvent(new Event('input')); await new Promise(ok => setTimeout(ok, 40));
    const early = calls.length; await new Promise(ok => setTimeout(ok, 120));
    const toasts = document.querySelectorAll('.toast:not(.is-leaving)').length;
    f.value = 'un mot de plus'; f.dispatchEvent(new Event('input'));
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange'));
    delete document.visibilityState;
    f.value = 'la fin'; window.dispatchEvent(new Event('pagehide'));
    await new Promise(ok => setTimeout(ok, 150));
    a.stop(); f.value = 'arrêté'; f.dispatchEvent(new Event('input')); window.dispatchEvent(new Event('pagehide')); f.remove();
    return [early, calls, toasts]; });
  assert(same(r, [0, [['un mot', false], ['un mot de plus', true], ['la fin', true]], 0]),
    'ds.autosave: saved after a pause in the typing without a bubble, and with keepalive when the page is hidden or closed; stop() ends it', r);
  // typed by the keyboard, with ds's own pause of 2 s: written at once, the server's trimmed text ate the space just
  // typed and sent the cursor to the end (9.0.1)
  await p.evaluate(() => { const f = document.createElement('textarea'); f.id = 'typed'; document.body.appendChild(f); window.typedCalls = [];
    ds.autosave(f, { save: v => { typedCalls.push(v); return Promise.resolve(v.trim()); } }); });
  await p.focus('#typed');
  await p.keyboard.type('mot ');
  await p.waitForFunction(() => typedCalls.length === 1, null, { timeout: 5000 });
  await p.keyboard.type('suite ');
  await p.waitForFunction(() => typedCalls.length === 2, null, { timeout: 5000 });
  r = await p.evaluate(async () => { const f = document.getElementById('typed'), typed = [f.value, f.selectionStart];
    f.blur(); await new Promise(ok => setTimeout(ok, 30)); const left = [f.value, typedCalls.slice()]; f.remove(); return [typed, left]; });
  assert(same(r, [['mot suite ', 10], ['mot suite', ['mot ', 'mot suite ']]]),
    'ds.autosave: a pause saves without touching what is being typed (the space, the cursor); the server’s text comes back once the field is left', r);

  r = await p.evaluate(() => { const g = (s, k) => getComputedStyle(document.querySelector(s), k);
    return [g('details.fold.is-lead > summary', '::before').content !== 'none', g('details.fold.is-lead > summary', '::after').content, g('h4.sect > .sect-sum').marginLeft !== '0px',
      g('.tbl tr.tbl-group > td').borderBottomStyle, g('fieldset.checks').borderStyle, document.querySelector('.check').getBoundingClientRect().height > 0]; });
  assert(same(r, [true, 'none', true, 'solid', 'none', true]), 'the fold with its chevron first, a section\'s sum, a group\'s row in a table, a list of boxes', r);

  r = await p.evaluate(async () => { const box = document.getElementById('settings-demo'); let saved = null, changes = [];
    const sw = ds.switch({ label: 'Lecture', on: true }, on => { saved = on; return Promise.reject(new Error('refusé')); }); box.append(sw);
    const input = sw.querySelector('input'); input.click(); await new Promise(ok => setTimeout(ok, 30));
    ds.conns(box, [{ name: 'Notion', tone: 'good', details: ['relié', { text: 'en échec', tone: 'bad' }], action: { href: 'https://notion.so', text: 'Ouvrir' } }]);
    const c = box.querySelector('.conn');
    const f = ds.fields(box, [{ group: 'Lecture', key: 'every', label: 'Toutes les', value: 5, default: 5, min: 1, max: 60, unit: 'min' }], { onChange: x => changes.push(x) });
    const field = box.querySelector('input[inputmode=numeric]'); field.value = '90'; field.dispatchEvent(new Event('input')); field.value = '10'; field.dispatchEvent(new Event('input'));
    return [saved, input.checked, input.disabled, c.querySelectorAll('.det').length, c.querySelector('.det.is-bad') !== null, c.querySelector('a').target, c.querySelector('a').textContent,
      changes.map(x => x.wrong), f.edited(), field.classList.contains('is-changed'), box.querySelector('.def').textContent]; });
  assert(same(r, [false, true, false, 2, true, '_blank', 'Ouvrir ↗', [0, 1, 0], { every: '10' }, true, 'Par défaut 5 min, entre 1 et 60 min.']),
    'ds.switch goes back when refused, ds.conns, ds.fields (changed, out of bounds)', r);
  r = await p.evaluate(() => { const box = document.createElement('div'); box.className = 'settings'; box.style.width = '343px'; document.body.append(box);
    ds.fields(box, [{ group: 'G', key: 'a', label: 'Passage', value: 5, default: 5, min: 5, max: 240, unit: 'min' },
      { group: 'G', key: 'b', label: 'Écritures au plus', value: 700, default: 700, min: 50, max: 5000, unit: 'écritures' },
      { group: 'G', key: 'c', label: 'Vérifications ratées d’affilée avant « Échec »', value: 3, default: 3, min: 1, max: 12 }]);
    const out = [...box.querySelectorAll('input[inputmode=numeric]')].map(i => Math.round(i.getBoundingClientRect().right)); box.remove(); return out; });
  assert(new Set(r).size === 1, 'ds.fields: every box in one column, with a unit or without', r);
  r = await p.evaluate(async () => { const box = document.createElement('div'); document.body.append(box); const tick = () => new Promise(ok => setTimeout(ok, 30)), saved = [];
    const leave = (id, v) => { const i = box.querySelector('#' + id); i.value = v; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); return i; };
    ds.fields(box, [{ key: 'rows', label: 'Fiches', value: 1000, default: 1000, min: 100, max: 100000, unit: ['fiche', 'fiches'] },
      { key: 'least', label: 'Au moins', value: 5, default: 5, min: 5, unit: 'min' }, { key: 'most', label: 'Au plus', value: 1, default: 1, max: 1, unit: ['jour', 'jours'] },
      { key: 'share', label: 'Part', value: 70, default: 70, min: 1, max: 100, unit: '%' }],
      { prefix: 'kit-', onSave: (k, v) => { saved.push([k, v]); return v === 13 ? Promise.reject(new Error('non')) : Promise.resolve(); } });
    const help = [...box.querySelectorAll('.def')].map(d => d.textContent);
    const a = leave('kit-rows', '2000'); await tick(); const after = [a.classList.contains('is-changed'), a.readOnly];
    const b = leave('kit-share', '13'); await tick(); const back = [b.value, b.classList.contains('is-changed')];
    leave('kit-share', '500'); await tick();
    const g = ds.fields(box, [{ key: 'x', label: 'X', value: 2, default: 2, min: 1, max: 9 }]);
    const x = box.querySelector('#f-x'); x.value = '4'; x.dispatchEvent(new Event('input')); const before = JSON.stringify(g.edited()); g.saved();
    const done = [JSON.stringify(g.edited()), x.classList.contains('is-changed')]; x.value = '2'; x.dispatchEvent(new Event('input'));
    box.remove(); return [help, saved, after, back, before, done, JSON.stringify(g.edited())]; });
  assert(same(r, [['Par défaut 1\u00a0000 fiches, entre 100 et 100\u00a0000 fiches.', 'Par défaut 5 min, au moins 5 min.', 'Par défaut 1 jour, au plus 1 jour.', 'Par défaut 70 %, entre 1 et 100 %.'],
    [['rows', 2000], ['share', 13]], [false, false], ['70', false], '{"x":"4"}', ['{}', false], '{"x":"2"}']),
    'ds.fields: the thousands apart and the unit after each bound; onSave when left, within bounds, its figure back when refused; saved()', r);
  r = await p.evaluate(async () => { const box = document.createElement('div'); document.body.append(box); const tick = () => new Promise(ok => setTimeout(ok, 30)), saved = [];
    ds.fields(box, [{ key: 'rate', label: 'Taux', value: 24.6, default: 28, min: 0, max: 100, unit: '%', decimals: 1 }],
      { prefix: 'dec-', onSave: (k, v) => { saved.push([k, v]); return v > 50 ? Promise.reject(new Error('non')) : Promise.resolve(); } });
    const i = box.querySelector('#dec-rate'), first = [i.value, i.getAttribute('inputmode'), box.querySelector('.def').textContent];
    const type = v => { i.value = v; i.dispatchEvent(new Event('input')); return i.getAttribute('aria-invalid') === 'true'; };
    const wrong = ['21,25', '21,', '1.25', '101'].map(type).concat(['21,2', '21.2', '0'].map(type));
    type('26,1'); i.dispatchEvent(new Event('change')); await tick();
    type('60,5'); i.dispatchEvent(new Event('change')); await tick();
    box.remove(); return [first, wrong, saved, i.value]; });
  assert(same(r, [['24,6', 'decimal', 'Par défaut 28 %, entre 0 et 100 %.'], [true, true, true, true, false, false, false], [['rate', 26.1], ['rate', 60.5]], '26,1']),
    'ds.fields: a figure with decimals, typed with a comma or a point, sent as a number, back with its comma when refused', r);
  r = await p.evaluate(async () => { const box = document.createElement('div'); document.body.append(box); let ran = 0;
    ds.conns(box, [{ name: 'Render', action: { href: 'https://dashboard.render.com', site: 'Render', text: 'variables' } }, { name: 'Google', action: { href: '/renew', text: 'Renouveler l’accès' } },
      { name: 'Relais', action: [{ text: 'Demander le code', run: () => { ran++; return new Promise(ok => setTimeout(ok, 50)); } }, { href: '#capture', text: 'Voir la capture' }] }]);
    const links = [...box.querySelectorAll('a')].map(a => [a.textContent, a.target]);
    const b = box.querySelector('.conn-acts > .btn'); b.click(); const busy = [b.disabled, b.classList.contains('is-busy')]; await new Promise(ok => setTimeout(ok, 150));
    const html = ds.conn.html({ name: 'Notion', action: { href: 'https://notion.so', site: 'Notion', text: 'page <de> l’appli' } });
    box.remove(); return [links, busy, [b.disabled, ran], html]; });
  assert(same(r, [[['Render · variables ↗', '_blank'], ['Renouveler l’accès →', ''], ['Voir la capture →', '']], [true, true], [false, 1],
    '<div class="conn"><span class="name"><span>Notion</span></span><a href="https://notion.so" target="_blank" rel="noopener">Notion · page &lt;de&gt; l’appli ↗</a></div>']),
    'ds.conn: links that say where they go, a button that runs, several actions, as HTML too', r);
  r = await p.evaluate(async () => { const box = document.createElement('div'); box.className = 'settings'; document.body.append(box); const calls = [], tick = () => new Promise(ok => setTimeout(ok, 30));
    const opts = { onToggle: (k, on, way) => { calls.push(['toggle', k, on, way === undefined ? null : way]); return Promise.resolve(); },
      onSave: (f, v, k) => { calls.push(['save', f, v, k]); return Promise.resolve(); }, onTest: way => { calls.push(['test', way === undefined ? null : way]); return Promise.resolve(); } };
    ds.notifications(box, { phone: { linked: true, text: 'Relié à Pushover' },
      kinds: [{ key: 'big', name: 'Grosse dépense', level: 'urgent', on: true, fields: [{ key: 'big-from', label: 'À partir de', value: 300, default: 300, min: 50, max: 5000, unit: '€' }] },
        { key: 'ver', name: 'Nouvelle version', level: -1, on: false }, { key: 'sum', name: 'Bilan', level: 0, on: true, text: 'Chaque soir' }],
      sent: [{ t: Date.now() - 180e3, title: 'Grosse dépense : 412 €', level: 'urgent' }] }, opts);
    const kinds = [...box.querySelectorAll('.notify-kind')].map(li => [li.querySelector('.notify-kind-name').textContent, li.querySelector('.notify-level').textContent, li.querySelector('.notify-level').className,
      li.querySelector('input[role=switch]').getAttribute('aria-label'), li.querySelector('input[role=switch]').checked, li.classList.contains('is-off')]);
    const phone = [box.querySelector('.notify > .conn .name').textContent, box.querySelector('.notify > .conn .det').textContent, !!box.querySelector('.notify > .conn .sync-dot.is-good')];
    box.querySelector('.notify-kind:nth-child(2) input[role=switch]').click(); await tick();
    const lit = box.querySelector('.notify-kind:nth-child(2)').classList.contains('is-off');
    const fi = box.querySelector('#notify-big-big-from'); fi.value = '400'; fi.dispatchEvent(new Event('input')); fi.dispatchEvent(new Event('change')); await tick();
    box.querySelector('[data-notify="test"]').click(); await tick();
    const sent = [...box.querySelectorAll('.notify-sent li')].map(li => [li.querySelector('.notify-when').textContent, li.querySelector('.notify-what').textContent]);
    ds.notifications(box, { phone: { linked: false, text: 'Pas relié : la clé manque' }, columns: [{ key: 'phone', label: 'Téléphone', test: 'Notification de test' }, { key: 'mail', label: 'Mail', test: 'Mail de test' }],
      kinds: [{ key: 'done', name: 'Sélection terminée', level: 'normal', on: { phone: true, mail: false } }, { key: 'visit', name: 'Séance', level: 'discret', on: { phone: false, mail: null } }], sent: [] }, opts);
    const cols = [[...box.querySelectorAll('.notify-col')].map(c => c.textContent).join(), [...box.querySelectorAll('input[role=switch]')].map(i => i.getAttribute('aria-label') + ':' + i.checked).join('|'),
      box.querySelectorAll('.notify-none').length, [...box.querySelectorAll('[data-notify="test"]')].map(b => b.textContent + ':' + b.disabled).join('|'), box.querySelector('.notify-empty').textContent,
      box.querySelector('.notify-kind:nth-child(2)').classList.contains('is-off'), box.querySelectorAll('.notify').length, !!box.querySelector('.notify.is-cols')];
    box.querySelectorAll('input[role=switch]')[1].click(); await tick();
    box.querySelector('[data-notify="test"][data-way="mail"]').click(); await tick();
    const alone = ds.notifications(null, { kinds: [] }).className;
    box.remove(); return { kinds, phone, lit, sent, cols, calls, alone }; });
  assert(same(r, { kinds: [['Grosse dépense', 'urgent', 'tag notify-level is-bad', 'Grosse dépense', true, false], ['Nouvelle version', 'discret', 'tag notify-level is-faint', 'Nouvelle version', false, true],
      ['Bilan', 'normal', 'tag notify-level', 'Bilan', true, false]], phone: ['Téléphone', 'Relié à Pushover', true], lit: false, sent: [['il y a 3 min', 'Grosse dépense : 412 €']],
    cols: ['Téléphone,Mail', 'Sélection terminée · Téléphone:true|Sélection terminée · Mail:false|Séance · Téléphone:false', 1, 'Notification de test:true|Mail de test:false', 'Rien d’envoyé pour l’instant.', true, 1, true],
    calls: [['toggle', 'ver', true, null], ['save', 'big-from', 400, 'big'], ['test', null], ['toggle', 'done', true, 'mail'], ['test', 'mail']], alone: 'notify' }),
    'ds.notifications: the phone, a line per kind with its level and its switch, a threshold, the last sent, the test; two columns', r);

  assert(errors.length === 0, 'no error in the page', errors);

  const hp = await b.newPage({ viewport: { width: 375, height: 800 }, isMobile: true, hasTouch: true });
  await hp.goto(base + '/index.html');
  r = await hp.evaluate(() => {
    const t = document.querySelector('[data-studio="held"]'), wrap = t.parentNode, card = t.closest('.card');
    const cells = () => [...t.querySelectorAll('tbody tr:first-child > td')].slice(0, 2).map(c => Math.round(c.getBoundingClientRect().left));
    t.scrollIntoView();
    const before = cells(), wide = wrap.scrollWidth > wrap.clientWidth;
    wrap.scrollLeft = 120;
    const after = cells(), name = t.querySelector('tbody td:first-child'), head = t.querySelector('thead th:first-child');
    const hit = document.elementFromPoint(name.getBoundingClientRect().left + 4, name.getBoundingClientRect().top + 4);
    return { wide, held: after[0] === before[0], moved: before[1] - after[1], ground: getComputedStyle(name).backgroundColor === getComputedStyle(card).backgroundColor,
      head: getComputedStyle(head).position, top: name.contains(hit) || hit === name };
  });
  assert(r.wide && r.held && r.moved === 120 && r.ground && r.head === 'sticky' && r.top, '.tbl.is-held: on a phone, the names stay at the left on the card’s ground while the figures scroll under them', r);
  r = await hp.evaluate(() => {
    const tiles = document.querySelector('#theme-atelier [data-studio="toggles"]'), t = [...tiles.children], g = e => getComputedStyle(e);
    tiles.scrollIntoView();
    const tops = new Set(t.map(x => Math.round(x.getBoundingClientRect().top))).size;
    const b = t[1].querySelector('button.row-link'); t[1].querySelector('dd').click();
    const tone = v => { const i = document.createElement('i'); i.style.color = 'var(' + v + ')'; tiles.appendChild(i); const c = g(i).color; i.remove(); return c; };
    return { tops, pressed: b.getAttribute('aria-pressed'), lit: g(t[1]).backgroundImage !== 'none' && g(t[1]).boxShadow.includes('inset'), plain: g(t[2]).boxShadow,
      arrow: getComputedStyle(t[1].querySelector('dt'), '::after').display, good: g(t[0].querySelector('.tile-note')).color === tone('--good'), bad: g(t[2].querySelector('.tile-note')).color === tone('--bad') };
  });
  assert(r.tops === 1 && r.pressed === 'true' && r.lit && r.plain === 'none' && r.arrow === 'none' && r.good && r.bad,
    'Studio’s previews: three small tiles on a phone’s row, a filtering tile pressed from anywhere on it and lit in gold, a tile’s tone on its bottom line', r);
  const q = '#theme-atelier [data-studio="previewq"]', listOf = () => hp.evaluate(q => { const h = document.querySelector(q), l = h.querySelector('.picker-list');
    return [l.hidden, l.querySelectorAll('.picker-opt').length, h.querySelector('input').value, h.querySelector('input').getAttribute('aria-expanded')]; }, q);
  const pk = [await listOf()];
  await hp.fill(q + ' input', 'zzz'); pk.push(await listOf());
  await hp.fill(q + ' input', 'saly'); pk.push(await listOf());
  await hp.press(q + ' input', 'Escape'); pk.push(await listOf());
  await hp.press(q + ' input', 'End'); await hp.type(q + ' input', ' '); pk.push(await listOf());
  // « La liste revient après un choix » (Studio, 9.0.1)
  await hp.press(q + ' input', 'Enter'); pk.push(await listOf());
  await hp.evaluate(q => { const i = document.querySelector(q + ' input'); i.blur(); i.focus(); }, q); pk.push(await listOf());
  await hp.press(q + ' input', 'Backspace'); pk.push(await listOf());
  assert(same(pk, [[true, 0, '', 'false'], [true, 0, 'zzz', 'false'], [false, 1, 'saly', 'true'], [true, 1, 'saly', 'false'], [false, 1, 'saly ', 'true'],
    [true, 1, 'saly ', 'false'], [true, 1, 'saly ', 'false'], [false, 1, 'saly', 'true']]),
    'ds.picker hideEmpty: its list hidden with nothing to show, shown once something is found, Escape puts it away and keeps what was typed; a choice puts it away until the next letter, back in the field too', pk);
  await hp.close();

  // « 6 opérations à classer » touched Bank's boxes, then « pas besoin d'autant d'espace » on a phone (16 Dec 2026)
  const gp = await ctx.newPage(); gp.on('pageerror', e => errors.push(String(e)));
  await gp.goto(base + '/checks/kit.html'); await gp.waitForFunction(() => window.ready);
  const figGaps = async w => { await gp.setViewportSize({ width: w, height: 900 }); return gp.evaluate(() => {
    const box = document.getElementById('build');
    box.innerHTML = '<section class="card"><a class="big-fig" href="#"><span class="big-fig-label">Tous les comptes</span><span class="big-fig-value">8 042,35€</span></a>'
      + '<a class="big-fig-link" href="#">En décembre : 2 450€ reçus</a><div class="go-links is-center"><a class="go-link" href="#">6 opérations à classer</a></div>'
      + '<dl class="tiles is-compact is-cols" style="margin-top: 0"><div class="tile"><dt>Disponible</dt><dd>1 842,35€</dd></div></dl></section>';
    const r = s => box.querySelector(s).getBoundingClientRect();
    return [Math.round(r('.go-links').top - r('.big-fig-link').bottom), Math.round(r('.tiles').top - r('.go-links').bottom)]; }); };
  const fg = [await figGaps(1280), await figGaps(375)];
  assert(same(fg, [[16, 16], [6, 10]]), 'a link line under a big figure\'s line: 16px over and under it on a computer, 6 and 10px on a phone (it touched Bank\'s boxes)', fg);
  await gp.close();
  await b.close(); server.close();
})();
