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
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + '/checks/gestures.html');
  await p.waitForFunction(() => window.ready);
  const toasts = () => p.evaluate(() => [...document.querySelectorAll('.toast:not(.is-leaving)')].map(t => [t.className.replace('toast ', ''), t.querySelector('.txt').textContent]));

  await p.evaluate(() => { ds.toast({ key: 'k', type: 'busy', text: 'Lecture…' }); ds.toast({ key: 'k', type: 'good', text: 'À jour' }); ds.toast({ key: 'other', type: 'info', text: 'Autre' }); });
  let r = await toasts();
  assert(same(r, [['is-good', 'À jour'], ['is-info', 'Autre']]), 'ds.toast: la même clé change la même bulle', r);
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));

  await p.evaluate(() => {
    window.runs = []; window.fail = false;
    window.u = ds.undo({ undo: '#undo', redo: '#redo', key: 'page', run: (step, redo) => new Promise((ok, no) => setTimeout(() => { window.runs.push([step.id, redo]); window.fail ? no(new Error('x')) : ok(step.label + (redo ? ' rétabli' : ' annulé')); }, 20)) });
    window.act = u.remember({ id: 1, label: 'Catégorie · Boulangerie' });
  });
  r = await p.evaluate(() => [document.getElementById('undo').disabled, document.getElementById('undo').title, document.getElementById('redo').disabled, act.label]);
  assert(same(r, [false, 'Annuler : Catégorie · Boulangerie (Ctrl+Z)', true, 'Annuler']), 'ds.undo: les boutons disent ce qu’ils feraient, la bulle propose « Annuler »', r);
  await p.keyboard.press('Control+z');
  await p.waitForFunction(() => window.runs.length === 1);
  await p.waitForTimeout(30);
  r = await p.evaluate(() => [runs, document.getElementById('undo').disabled, document.getElementById('redo').title, [...document.querySelectorAll('.toast:not(.is-leaving)')].map(t => [t.querySelector('.txt').textContent, t.querySelector('.act').textContent])]);
  assert(same(r, [[[1, false]], true, 'Rétablir : Catégorie · Boulangerie (Ctrl+Y)', [['Catégorie · Boulangerie annulé', 'Rétablir']]]), 'ds.undo: Ctrl+Z annule, une seule bulle, « Rétablir » ensuite', r);
  await p.focus('#field');
  await p.keyboard.press('Control+y');
  await p.waitForTimeout(60);
  r = await p.evaluate(() => runs.length);
  assert(r === 1, 'ds.undo: dans un champ, Ctrl+Y reste au champ', r);
  await p.evaluate(() => document.activeElement.blur());
  await p.evaluate(() => { window.fail = true; });
  await p.keyboard.press('Control+y');
  await p.waitForFunction(() => window.runs.length === 2);
  await p.waitForTimeout(30);
  r = await p.evaluate(() => [document.getElementById('redo').disabled, document.querySelector('.toast:not(.is-leaving) .txt').textContent]);
  assert(same(r, [false, 'Rétablissement impossible : réessaie']), 'ds.undo: un échec remet le pas sur sa liste et le dit', r);
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));

  r = await p.evaluate(async () => {
    const t = { done: false }, seen = [];
    const go = ok => ds.optimistic('a', { change: () => { t.done = !t.done; }, revert: () => { t.done = !t.done; }, after: () => seen.push(t.done),
      save: () => new Promise((y, n) => setTimeout(() => ok ? y() : n(new Error('Refusé par le serveur')), 10)) });
    const first = go(false), busy = ds.optimistic.busy('a'), second = go(true);
    const kept = await first;
    return [busy, second, kept, t.done, seen, document.querySelector('.toast .txt').textContent];
  });
  assert(same(r, [true, null, false, false, [true, false], 'Refusé par le serveur']), 'ds.optimistic: coché à l’instant, une fois à la fois, revenu et dit quand ça échoue', r);
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));

  await p.fill('#field', 'IMG_1.jpg OR IMG_2.jpg');
  await p.click('#copy');
  await p.waitForFunction(() => document.querySelector('.toast .txt'), null, { timeout: 3000 }).catch(() => {});
  r = await p.evaluate(async () => [await navigator.clipboard.readText(), document.querySelector('.toast .txt').textContent]);
  assert(same(r, ['IMG_1.jpg OR IMG_2.jpg', 'Copié !']), 'ds.copy: [data-copy="#champ"] copie sa valeur, la bulle le dit', r);
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));

  // the browser here blocks none, but window.open giving null is counted
  r = await p.evaluate(async () => { const real = window.open; let n = 0; window.open = () => (n++ === 1 ? null : { focus() {}, opener: 1 }); const out = await ds.openAll(['a', 'b', 'c'], { ask: 10 }); window.open = real; return [out, document.querySelector('.toast .txt').textContent.slice(0, 34)]; });
  assert(same(r, [{ opened: 2, blocked: 1 }, 'Le navigateur a bloqué un onglet :']), 'ds.openAll: les onglets bloqués sont comptés et dits', r);
  r = await p.evaluate(() => { ds.openAll(['1', '2', '3'], { ask: 2 }); return new Promise(ok => setTimeout(() => ok(!!document.querySelector('.dialog-veil .dialog')), 50)); });
  assert(r, 'ds.openAll: au-delà de ask, la page demande d’abord', r);
  await p.keyboard.press('Escape');
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));

  await p.evaluate(() => { window.opened = 0; ds.pop('#bell-b', '#bell-p', { onOpen: () => window.opened++ }); ds.pop.count('#bell-n', 120); });
  await p.click('#bell-b');
  r = await p.evaluate(() => [document.getElementById('bell-p').hidden, document.getElementById('bell-b').getAttribute('aria-expanded'), opened, document.getElementById('bell-n').textContent,
    getComputedStyle(document.getElementById('bell-p')).position, Math.round(document.getElementById('bell-p').getBoundingClientRect().width)]);
  assert(same(r, [false, 'true', 1, '99+', 'absolute', 380]), 'ds.pop: ouvert par son bouton, 380px sous lui, « 99+ »', r);
  await p.click('#bell-all');
  r = await p.evaluate(() => document.getElementById('bell-p').hidden);
  assert(r === false, 'ds.pop: un clic dans le panneau le laisse ouvert', r);
  await p.keyboard.press('Escape');
  r = await p.evaluate(() => [document.getElementById('bell-p').hidden, document.activeElement.id]);
  assert(same(r, [true, 'bell-b']), 'ds.pop: Échap le ferme et rend le focus au bouton', r);
  await p.click('#bell-b');
  const inPanel = await p.locator('#bell-all').boundingBox(), slip = [];
  for (const [a, b] of [[[inPanel.x + 4, inPanel.y + 4], [600, 600]], [[600, 600], [inPanel.x + 4, inPanel.y + 4]]]) {
    await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(b[0], b[1], { steps: 4 }); await p.mouse.up();
    slip.push(await p.evaluate(() => document.getElementById('bell-p').hidden));
  }
  assert(same(slip, [false, false]), 'ds.pop: un appui dans le panneau relâché ailleurs, ou ailleurs relâché dedans, le laisse ouvert', slip);
  await p.mouse.click(600, 600);
  r = await p.evaluate(() => { ds.pop.count('#bell-n', 0); return [document.getElementById('bell-p').hidden, document.getElementById('bell-n').hidden]; });
  assert(same(r, [true, true]), 'ds.pop: un clic ailleurs le ferme ; à 0 le chiffre se cache', r);

  const panelOf = async (w, h, n, words) => {
    const c = await b.newContext({ viewport: { width: w, height: h } });
    const q = await c.newPage(); q.on('pageerror', e => errors.push(String(e)));
    await q.goto(base + '/checks/gestures.html'); await q.waitForFunction(() => window.ready);
    await q.evaluate(([n, words]) => { document.querySelector('#bell-p ul.rows').innerHTML = Array.from({ length: n }, (_, i) =>
      '<li><span class="row-title">' + words + '<small>il y a ' + (i + 2) + ' h</small></span></li>').join(''); ds.pop('#bell-b', '#bell-p'); }, [n, words]);
    await q.evaluate(() => document.fonts.ready);
    await q.click('#bell-b'); await still(q);
    const seen = () => q.evaluate(() => {
      const panel = document.getElementById('bell-p'), list = panel.querySelector('ul.rows'), foot = panel.querySelector('.pop-foot');
      const pr = panel.getBoundingClientRect(), lr = list.getBoundingClientRect(), rows = [...list.children].map(li => li.getBoundingClientRect());
      const cut = rows.find(r => r.top < lr.bottom - 0.5 && r.bottom > lr.bottom + 0.5), cs = getComputedStyle(list);
      return { whole: rows.filter(r => r.top >= lr.top - 0.5 && r.bottom <= lr.bottom + 0.5).length, scrolls: list.scrollHeight > list.clientHeight + 1, cls: list.className,
        inside: pr.bottom <= innerHeight - parseFloat(getComputedStyle(panel).getPropertyValue('--pop-gap')) + 0.5, height: Math.round(pr.height),
        half: cut ? Math.abs(lr.bottom - (cut.top + cut.height / 2)) <= 1 : null, foot: Math.abs(foot.getBoundingClientRect().top - lr.bottom) <= 1,
        fade: (cs.maskImage || cs.webkitMaskImage || 'none') !== 'none' };
    });
    const first = await seen();
    await q.evaluate(() => { const l = document.querySelector('#bell-p ul.rows'); l.scrollTop = l.scrollHeight; }); await still(q);
    const end = await seen();
    await c.close();
    return [first, end];
  };
  const two = 'Camille a fini sa sélection sur la galerie « Mariage Camille et Théo »';
  const three = 'Camille a fini sa sélection sur la galerie « Mariage Camille et Théo, au château de Lourmarin, le samedi 12 septembre »';
  let [first, end] = await panelOf(375, 812, 5, two);
  assert(first.whole === 5 && !first.scrolls && first.cls === 'rows' && !first.fade && first.inside,
    'ds.pop: sur un téléphone, cinq lignes sur deux lignes se voient entières, le panneau dans l’écran', first);
  [first, end] = await panelOf(375, 667, 20, two);
  assert(first.scrolls && first.whole < 20 && first.inside && first.half && first.foot && first.cls === 'rows has-more-below' && first.fade,
    'ds.pop: vingt lignes défilent, le panneau jusqu’au bas de l’écran, la dernière coupée en son milieu sous un fondu', first);
  assert(end.cls === 'rows has-more-above' && end.fade, 'ds.pop: au bout de la liste, le fondu passe en haut', end);
  [first, end] = await panelOf(1280, 900, 5, three);
  assert(first.whole === 5 && !first.scrolls && first.height > 560 && first.inside,
    'ds.pop: sur un ordinateur, cinq lignes sur trois lignes se voient entières, au-delà des 560px d’avant', first);

  for (const [w, theme] of [[375, 'atelier'], [375, 'vitrine'], [1280, 'vitrine']]) {
    const c = await b.newContext({ viewport: { width: w, height: 800 } }), q = await c.newPage(); q.on('pageerror', e => errors.push(String(e)));
    await q.goto(base + '/checks/gestures.html'); await q.waitForFunction(() => window.ready);
    const head = await q.evaluate(async theme => {
      document.documentElement.setAttribute('data-theme', theme);
      document.getElementById('bell-all').textContent = 'Tout marquer comme lu';
      document.querySelector('main').insertAdjacentHTML('beforeend', '<ul class="bell-list" id="lines"><li class="bell-item is-unread"><a class="bell-item-body" href="#">' +
        '<span class="bell-item-title">Zoé a terminé sa sélection</span><span class="bell-item-detail">4 sélectionnées</span><time class="bell-item-time">il y a 2 h</time></a>' +
        '<button class="bell-item-read" type="button" aria-label="Marquer comme lue"></button></li></ul>');
      ds.pop('#bell-b', '#bell-p').open(); await document.fonts.ready;
      const t = document.querySelector('#bell-p .pop-head > .title-3'), a = document.getElementById('bell-all'), words = document.createRange();
      words.selectNodeContents(t);
      const body = document.querySelector('#lines .bell-item-body'), dot = getComputedStyle(document.querySelector('#lines .bell-item-read'));
      return { title: t.scrollWidth <= t.clientWidth + 1 && words.getClientRects().length === 1, action: a.scrollWidth <= a.clientWidth + 1,
        apart: t.getBoundingClientRect().right <= a.getBoundingClientRect().left,
        body: [getComputedStyle(body).flexDirection, getComputedStyle(body).textDecorationLine], dot: [dot.backgroundColor, dot.borderTopWidth] };
    }, theme);
    assert(head.title && head.action && head.apart && same(head.body, ['column', 'none']) && same(head.dot, ['rgba(0, 0, 0, 0)', '0px']),
      `ds.pop (${w}px, ${theme}) : le titre de la tête entier sur une ligne, l’action longue à côté, sur deux lignes au besoin ; une ligne de cloche hors d’une barre, son point sans la boîte du navigateur`, head);
    await c.close();
  }

  r = await p.evaluate(async () => { const one = document.getElementById('one'); const a = ds.enter(one); const anims = one.getAnimations().length; await a; await ds.leave('#two', { kind: 'fade' }); return [anims, !!document.getElementById('two'), !!document.getElementById('one')]; });
  assert(same(r, [1, false, true]), 'ds.enter, ds.leave: une animation, puis retiré', r);

  r = await p.evaluate(() => {
    const holder = document.getElementById('holder'); let built = 0;
    const build = n => () => { built++; holder.innerHTML = Array.from({ length: n }, (_, i) => '<p><button type="button" id="b' + i + '">' + i + '</button></p>').join(''); };
    ds.redraw(holder, 'a', build(20), { key: 'léa' });
    document.getElementById('b5').focus({ preventScroll: true }); holder.scrollTop = 120;
    const again = ds.redraw(holder, 'a', build(20), { key: 'léa' });
    ds.redraw(holder, 'b', build(21), { key: 'léa' });
    const kept = [holder.scrollTop, document.activeElement.id];
    ds.redraw(holder, 'c', build(21), { key: 'irina' });
    return [again, built, kept, holder.scrollTop];
  });
  assert(same(r, [false, 3, [120, 'b5'], 0]), 'ds.redraw: rien quand rien n’a changé ; le défilement et le focus gardés pour la même clé', r);

  r = await p.evaluate(() => { ds.highlight('#hl', '.row-title, .row-note', [{ t: 'word', v: 'cafe' }, { t: 'phrase', v: 'la Gare' }, 'ŒUF']); return [...document.querySelectorAll('#hl mark.hit')].map(m => m.textContent); });
  assert(same(r, ['Café', 'la Gare', 'œuf', 'café']), 'ds.highlight: accents et majuscules à part, une phrase en mots entiers', r);
  r = await p.evaluate(() => { const v = ds.suggest.vocabulary(['Amazon Prime', 'Amazon', 'Boulangerie Paul']); return [ds.suggest('amazn', v), ds.suggest('boulangrie', v), ds.suggest('xyzzy', v), v.get('amazon')]; });
  assert(same(r, ['amazon', 'boulangerie', null, 2]), 'ds.suggest: le mot le plus proche, null sinon', r);

  r = await p.evaluate(() => {
    const q = ds.query({ fields: { nom: ['name'], note: ['note'] }, every: ['name', 'note'], date: x => x.day });
    const items = [{ id: 1, name: 'Café de la Gare', note: 'avec Léa', amount: -12.5, day: '2026-03-15' }, { id: 2, name: 'Amazon', note: 'livre', amount: -23.4, day: '2026-04-02' }, { id: 3, name: 'Salaire', amount: 2000, day: '2026-03-31' }];
    const find = s => items.filter(x => q.match(q.parse(s), x)).map(x => x.id);
    return [find('cafe'), find('-cafe'), find('café OU amazon'), find('"de la gare"'), find('note:lea'), find('12,50'), find('+2000'), find('20 à 30'), find('mars 2026'), find('>100'), find('(amazon | salaire) -livre'),
      q.terms(q.parse('cafe -livre "la gare"')).map(t => t.v), q.parse('')];
  });
  assert(same(r, [[1], [2, 3], [1, 2], [1], [1], [1], [3], [2], [1, 3], [3], [3], ['cafe', 'la gare'], null]), 'ds.query: mots, -sans, OU, « phrase », champ:, montants, dates, parenthèses', r);

  r = await p.evaluate(() => {
    window.changes = [];
    ds.store.set('check-filters', null);
    ds.filters('#filters', [{ title: 'Sources', items: [{ key: 'a', label: 'Agenda', color: 'var(--c-bleu)' }, { key: 'b', label: 'Tâches', icon: 'check' }] }], { key: 'check-filters', onChange: off => changes.push(Object.keys(off)) });
    const html = ds.filters.row({ group: 'cats', value: 'Café', on: false, label: 'Café', only: true });
    return [document.querySelectorAll('#filters button.chip[aria-pressed="true"]').length, !!document.querySelector('#filters .filter-all'), html.includes('data-only="cats"') && html.includes('aria-pressed="false"')];
  });
  assert(same(r, [2, false, true]), 'ds.filters: tout est allumé, pas de « Tout » ; la même ligne en HTML', r);
  await p.evaluate(() => document.querySelectorAll('#filters button.filter-only')[1].click());
  r = await p.evaluate(() => [changes, [...document.querySelectorAll('#filters button.chip')].map(x => x.getAttribute('aria-pressed')), !!document.querySelector('#filters .filter-all'), ds.store.get('check-filters')]);
  assert(same(r, [[['a']], ['false', 'true'], true, { a: true }]), 'ds.filters: l’œil garde une ligne seule, « Tout » paraît, retenu sur l’appareil', r);
  await p.evaluate(() => document.querySelector('#filters .filter-all').click());
  r = await p.evaluate(() => [changes.length, document.querySelectorAll('#filters button.chip[aria-pressed="true"]').length]);
  assert(same(r, [2, 2]), 'ds.filters: « Tout » rallume le groupe', r);
  r = await p.evaluate(() => {
    window.removed = []; ds.filterChips('#chips', [{ key: 'compte', label: '2 comptes' }, { key: 'sens', label: 'Sorties' }], { onRemove: k => removed.push(k), onClear: () => removed.push('*') });
    const el = document.getElementById('chips');
    el.querySelector('[data-k="sens"]').click(); el.querySelector('[data-k="*"]').click();
    const shown = [el.hidden, el.className, el.querySelectorAll('.btn.is-pill.fchip').length, el.querySelector('.fchip').getAttribute('aria-label')];
    ds.filterChips('#chips', []);
    return [shown, removed, el.hidden];
  });
  assert(same(r, [[false, 'filter-chips', 2, 'Enlever le filtre « 2 comptes »'], ['sens', '*'], true]), 'ds.filterChips: des pastilles dorées, « Tout effacer », cachées quand il n’y en a pas', r);

  assert(!errors.length, 'aucune erreur dans la page', errors);

  // the showcase's Annuaire on a computer: its letters at the list's edge
  for (const w of [1280]) {
    const q = await b.newPage({ viewport: { width: w, height: 800 } });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await q.goto(base + '/index.html');
    await q.waitForFunction(() => document.querySelector('[data-studio="annuaire"]').querySelector('.alphabet-head'));
    await q.evaluate(() => document.querySelector('[data-studio="annuaire"] > li:nth-child(30)').scrollIntoView({ block: 'center' }));
    const nav = '.alphabet:not([hidden])';
    await q.waitForSelector(nav);
    const look = () => q.evaluate(() => {
      const l = document.querySelector('[data-studio="annuaire"]'), n = l._dsAlphabet.el, r = n.getBoundingClientRect();
      const heads = [...l.querySelectorAll(':scope > .alphabet-head')];
      const ends = [...l.querySelectorAll(':scope > li:not(.rows-head) > :last-child')].map(x => x.getBoundingClientRect().right);
      const lines = [...l.querySelectorAll(':scope > li')].map(x => x.getBoundingClientRect().right), from = Math.min(...[...n.children].map(x => x.getBoundingClientRect().left));
      return { heads: heads.map(h => h.textContent).join(''), letters: [...n.children].map(x => x.textContent).join(''), hidden: n.hidden,
        e: heads.filter(h => h.textContent === 'E').map(h => h.nextElementSibling.querySelector('.row-title').firstChild.textContent).join(),
        clear: Math.max(...ends) <= Math.round(r.left), gap: [from - Math.max(...lines), from - Math.max(...ends)].map(Math.round), icons: l.querySelectorAll('.icon-link').length, inside: r.top >= 0 && r.bottom <= innerHeight, label: n.getAttribute('aria-label'),
        names: [n.firstChild, n.lastChild].map(x => x && x.getAttribute('aria-label')), tabs: [...n.children].filter(x => x.tabIndex === 0).length,
        card: (c => [Math.round(r.left - c.left), Math.round(c.right - r.right)])(l.closest('.card').getBoundingClientRect()), rows: Math.round(r.left - Math.max(...ends)),
        wrapped: [...l.querySelectorAll(':scope > li:not(.rows-head)')].filter(li => { const t = li.querySelector('.row-title').getBoundingClientRect(), ic = [...li.querySelectorAll('.icon-link')].map(a => a.getBoundingClientRect());
          return ic.some(a => a.top >= t.bottom - 1 || Math.abs(a.top - ic[0].top) > 1); }).map(li => li.querySelector('.row-title').firstChild.textContent) };
    });
    r = await look();
    assert(r.heads === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#' && r.letters === r.heads && r.e.startsWith('Élodie'), w + 'px ds.alphabet: un titre par lettre, É sous E, « # » à la fin, les seules lettres présentes', r);
    const room = 12;
    assert(r.icons > 0 && r.gap.every(g => g >= room), w + 'px ds.alphabet: les lignes, leurs traits comme leurs icônes au bout, s’arrêtent à ' + room + 'px au moins des lettres', r.gap);
    // « le logo Patreon tombe seul sur une ligne » (the vitrine's rows at 390px, 9.0.4)
    assert(r.icons > 0 && !r.wrapped.length, w + 'px ds.alphabet: aucune icône d’une ligne ne passe à la ligne pour leur faire place (nom, rôles, pays et trois profils, comme l’Annuaire de Studio)', r.wrapped);
    assert(r.card[0] > 0 && r.card[1] >= room, w + 'px ds.alphabet: les lettres dans la carte', { carte: r.card, lignes: r.rows });
    assert(r.clear && r.inside && r.tabs === 1 && r.label === 'Lettres' && same(r.names, ['Aller à la lettre A', 'Aller aux autres (#)']), w + 'px ds.alphabet: les lettres ne couvrent aucune ligne, restent dans l’écran, un seul arrêt de Tab, des noms à lire', r);
    // where a letter's title stands, from where it sticks: under the page's bar (--alphabet-top), the showcase's menu
    const at = l => q.evaluate(l => { const h = [...document.querySelectorAll('[data-studio="annuaire"] > .alphabet-head')].find(x => x.textContent === l);
      return [Math.round(h.getBoundingClientRect().top - parseFloat(getComputedStyle(h).top)), Math.round(h.nextElementSibling.getBoundingClientRect().top - h.getBoundingClientRect().bottom)]; }, l);
    const box = async l => (await q.locator(nav + ' [data-letter="' + l + '"]').boundingBox());
    const tap = async l => { const bx = await box(l); await q.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); };
    await tap('P');
    await q.waitForFunction(() => document.querySelector('.alphabet-shown:not([hidden])'));
    r = [await at('P'), await q.evaluate(() => document.querySelector('.alphabet-shown:not([hidden])').textContent)];
    assert(same(r, [[0, 0], 'P']), w + 'px ds.alphabet: toucher P mène à son titre, en haut, et montre P en grand', r);
    await q.waitForFunction(() => !document.querySelector('.alphabet-shown:not([hidden])'));
    await tap('C');
    await q.waitForFunction(() => { const h = [...document.querySelectorAll('[data-studio="annuaire"] > .alphabet-head')].find(x => x.textContent === 'C'); return Math.abs(h.getBoundingClientRect().top) < 1; });
    r = await q.evaluate(() => { scrollBy(0, 60); const h = [...document.querySelectorAll('[data-studio="annuaire"] > .alphabet-head')].find(x => x.textContent === 'C'); return Math.round(h.getBoundingClientRect().top); });
    assert(r === 0, w + 'px ds.alphabet: remonter à C, dont le titre reste en haut pendant que son groupe défile', r);
    const d = await box('D'), k = await box('K');
    await q.mouse.move(d.x + d.width / 2, d.y + d.height / 2); await q.mouse.down();
    await q.mouse.move(k.x + k.width / 2, k.y + k.height / 2, { steps: 6 });
    r = [await at('K'), await q.evaluate(() => { const x = document.querySelector('.alphabet-shown:not([hidden])'); return x ? [false, x.textContent] : [true, '']; })];
    await q.mouse.up();
    assert(same(r, [[0, 0], [false, 'K']]), w + 'px ds.alphabet: glisser de D à K mène à K et le montre en grand', r);
    await q.waitForFunction(() => !document.querySelector('.alphabet-shown:not([hidden])'));
    await q.evaluate(() => document.querySelector('.alphabet:not([hidden]) .alphabet-letter[tabindex="0"]').focus());
    await q.keyboard.press('Home'); await q.keyboard.press('ArrowDown'); await q.keyboard.press('ArrowDown'); await q.keyboard.press('ArrowDown');
    await q.keyboard.press('Enter');
    await q.waitForFunction(() => document.activeElement.classList.contains('alphabet-head'));
    r = [await q.evaluate(() => document.activeElement.textContent), await at('D')];
    assert(same(r, ['D', [0, 0]]), w + 'px ds.alphabet: au clavier, Origine puis trois flèches, Entrée mène au titre D', r);
    await q.fill('[data-studio="annq"]', 'Zoé');
    await q.waitForFunction(() => !document.querySelector('[data-studio="annuaire"]').querySelector('.alphabet-head'));
    r = await look();
    assert(r.hidden && r.heads === '' && r.letters === '', w + 'px ds.alphabet: une recherche qui laisse peu de lignes enlève lettres et titres', r);
    await q.fill('[data-studio="annq"]', '');
    await q.waitForFunction(() => document.querySelector('[data-studio="annuaire"]').querySelectorAll('.alphabet-head').length === 27);
    await q.evaluate(() => { const l = document.querySelector('[data-studio="annuaire"]'); [...l.children].filter(li => /^Q/.test(li.textContent) && !li.classList.contains('rows-head')).forEach(li => li.remove()); });
    await q.waitForFunction(() => !document.querySelector('.alphabet:not([hidden]) [data-letter="Q"]'));
    r = await look();
    assert(r.heads === 'ABCDEFGHIJKLMNOPRSTUVWXYZ#' && r.letters === r.heads, w + 'px ds.alphabet: redessinées quand la liste change', r);
    r = await q.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[data-studio="annuaire"]')).paddingRight));
    assert(r > 20, '1280px ds.alphabet: la liste fait place aux lettres, à son bord', r);
    await q.evaluate(() => scrollTo(0, 0));
    await q.waitForFunction(() => !document.querySelector('.alphabet:not([hidden])'));
    // « 3 barres de lettres » (Studio, 9.0.1)
    r = await q.evaluate(async () => {
      const frames = n => new Promise(ok => { const f = k => k ? requestAnimationFrame(() => f(k - 1)) : ok(); f(n); });
      const bars = () => [document.querySelectorAll('nav.alphabet[aria-label="Lettres du test"]').length, document.querySelectorAll('nav.alphabet[aria-label="Lettres du test"]:not([hidden])').length];
      const names = 'Adèle Alice Anouk Bérénice Camille Capucine Chloé Clémence Daphné Élodie Émilie Eva Fanny Gabrielle Hélène Inès Irina Jade Juliette Kenza Léa Louise'.split(' ');
      const box = document.createElement('div'); document.body.append(box);
      let a = null;
      const draw = () => { box.textContent = ''; const ul = ds.h('ul', { class: 'rows' }, names.map(n => ds.h('li', {}, [ds.h('span', { class: 'row-title', text: n })]))); box.append(ul);
        a = ds.alphabet(ul, { label: 'Lettres du test' }); };
      draw(); await frames(5); draw(); await frames(5); draw(); await frames(5);
      const far = bars();
      box.scrollIntoView(); await frames(10);
      const near = bars();
      box.hidden = true; await frames(5); draw(); await frames(5); box.hidden = false; draw(); await frames(10);
      const hid = bars();
      a.destroy(); box.remove(); scrollTo(0, 0);
      return [far, near, hid];
    });
    assert(same(r, [[1, 0], [1, 1], [1, 1]]), w + 'px ds.alphabet: une liste dessinée de nouveau, hors de vue ou cachée, ne laisse aucune barre de lettres derrière elle : une seule', r);
    assert(!errs.length, w + 'px ds.alphabet: aucune erreur', errs);
    await q.close();
  }
  // « 27 lettres au bord, à côté des icônes des lignes : un geste de précision que le pouce n'aime pas » (Studio, 10.1.0): on a
  // phone, a button in the thumb's reach and a grid of big letters, which a letter, Escape, a tap around or a swipe down closes
  const grid = q => q.evaluate(() => {
    const l = document.getElementById('ann') || document.querySelector('[data-studio="annuaire"]'), a = l._dsAlphabet, o = a.opener, p = a.grid.panel, cells = [...p.querySelectorAll('.alphabet-cell')];
    const held = [...l.querySelectorAll(':scope > .alphabet-head')].filter(x => x.getBoundingClientRect().top <= parseFloat(getComputedStyle(x).top) + 1).pop();
    const t = ds.h('i', { style: 'color: var(--accent)' }); document.body.append(t); const gold = getComputedStyle(t).color; t.remove();
    return { open: !a.grid.el.hidden, held: held ? held.textContent : null, cells: cells.map(c => c.textContent).join(''), off: cells.filter(c => c.disabled).map(c => c.textContent).join(''),
      cols: new Set(cells.map(c => Math.round(c.getBoundingClientRect().left))).size, tall: cells.length ? Math.round(cells[0].getBoundingClientRect().height) : 0,
      on: cells.filter(c => c.classList.contains('is-on')).map(c => [c.textContent, getComputedStyle(c).backgroundColor === gold, c.getAttribute('aria-current')]),
      title: !!p.querySelector('.sheet-t'), name: [p.getAttribute('role'), p.getAttribute('aria-label')], expanded: o.getAttribute('aria-expanded'),
      focus: document.activeElement === o ? 'bouton' : p.contains(document.activeElement) ? 'grille' : document.activeElement.tagName };
  });
  // a finger's swipe, as an iPhone sends it
  const swipe = async (q, x, y, dy, dx = 0) => {
    const c = await q.context().newCDPSession(q);
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 10; i++) await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / 10, y: y + dy * i / 10 }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await c.detach();
  };
  for (const w of [375, 390, 430]) {
    const q = await b.newPage({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await q.goto(base + '/index.html');
    await q.waitForFunction(() => document.querySelector('[data-studio="annuaire"]').querySelector('.alphabet-head'));
    await q.evaluate(() => document.querySelector('[data-studio="annuaire"] > li:nth-child(30)').scrollIntoView({ block: 'center' }));
    await q.waitForSelector('.alphabet-open:not([hidden])'); await still(q);
    r = await q.evaluate(() => {
      const l = document.querySelector('[data-studio="annuaire"]'), heads = [...l.querySelectorAll(':scope > .alphabet-head')], o = l._dsAlphabet.opener, x = o.getBoundingClientRect();
      return { heads: heads.map(h => h.textContent).join(''), e: heads.filter(h => h.textContent === 'E').map(h => h.nextElementSibling.querySelector('.row-title').firstChild.textContent).join(),
        column: !l._dsAlphabet.el.hidden, room: parseFloat(getComputedStyle(l).paddingRight), button: [x.width, x.height, Math.round(innerHeight - x.bottom)],
        label: [o.getAttribute('aria-label'), o.getAttribute('aria-haspopup'), o.getAttribute('aria-expanded')],
        wrapped: [...l.querySelectorAll(':scope > li:not(.rows-head)')].filter(li => { const t = li.querySelector('.row-title').getBoundingClientRect(), ic = [...li.querySelectorAll('.icon-link')].map(a => a.getBoundingClientRect());
          return ic.some(a => a.top >= t.bottom - 1 || Math.abs(a.top - ic[0].top) > 1); }).length };
    });
    assert(r.heads === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#' && r.e.startsWith('Élodie') && !r.column && r.room === 0 && !r.wrapped && r.button[0] >= 44 && r.button[1] >= 44 && r.button[2] === 12
      && same(r.label, ['Aller à une lettre', 'dialog', 'false']), w + 'px ds.alphabet sur un téléphone : un titre par lettre, É sous E, « # » à la fin ; pas de colonne, les lignes de toute leur largeur ; un bouton de 44px au moins, à 12px du bas de l’écran sans barre (10.1.0)', r);
    r = await q.evaluate(() => new Promise(ok => { const bar = document.querySelector('.tabs.is-bar'); Object.assign(bar.style, { position: 'fixed', transform: 'translateX(-50%)' }); dispatchEvent(new Event('resize'));
      requestAnimationFrame(() => requestAnimationFrame(() => { const o = document.querySelector('.alphabet-open').getBoundingClientRect(), t = bar.getBoundingClientRect(); ok([Math.round(t.top - o.bottom), Math.round(t.right - o.right)]);
        Object.assign(bar.style, { position: '', transform: '' }); dispatchEvent(new Event('resize')); })); }));
    assert(same(r, [12, 0]), w + 'px ds.alphabet : le bouton à 12px au-dessus de la barre du bas, à son bout droit, à portée du pouce', r);
    await still(q);
    // where a letter's title stands, from where it sticks: under the page's bar (--alphabet-top), the showcase's menu
    const at = l => q.evaluate(l => { const h = [...document.querySelectorAll('[data-studio="annuaire"] > .alphabet-head')].find(x => x.textContent === l);
      return [Math.round(h.getBoundingClientRect().top - parseFloat(getComputedStyle(h).top)), Math.round(h.nextElementSibling.getBoundingClientRect().top - h.getBoundingClientRect().bottom)]; }, l);
    // the showcase draws its Annuaire in each theme, Atelier's first and shown
    const tap = async sel => { const x = await q.locator(sel).first().boundingBox(); await q.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2); };
    const open = async () => { await tap('.alphabet-open'); await q.waitForFunction(() => !document.querySelector('.alphabet-sheet').hidden); await still(q); };
    const shut = () => q.waitForFunction(() => document.querySelector('.alphabet-sheet').hidden);
    await open();
    r = await grid(q);
    assert(r.open && r.cells === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#' && !r.off && r.cols === 6 && r.tall >= 56 && r.held && same(r.on, [[r.held, true, 'true']]) && !r.title
      && same(r.name, ['dialog', 'Aller à une lettre']) && r.expanded === 'true' && r.focus === 'grille',
      w + 'px ds.alphabet : le bouton ouvre une grille de 6 colonnes de 56px de haut, la lettre tenue en haut en or, sans titre, un dialogue nommé', r);
    await tap('.alphabet-cell[data-letter="P"]'); await shut(); await still(q);
    r = [await at('P'), (await grid(q)).focus];
    assert(same(r, [[0, 0], 'bouton']), w + 'px ds.alphabet : toucher P ferme la grille, mène à son titre, en haut, et rend la main au bouton', r);
    const held = await q.evaluate(() => { const h = [...document.querySelector('[data-studio="annuaire"]').querySelectorAll(':scope > .alphabet-head')].filter(x => x.getBoundingClientRect().top <= parseFloat(getComputedStyle(x).top) + 1).pop(), x = h.getBoundingClientRect();
      return [x.left + x.width / 2, x.top + x.height / 2, h.textContent]; });
    await q.touchscreen.tap(held[0], held[1]); await q.waitForFunction(() => !document.querySelector('.alphabet-sheet').hidden); await still(q);
    r = await grid(q);
    assert(held[2] === 'P' && r.open && same(r.on.map(x => x[0]), ['P']), w + 'px ds.alphabet : toucher la lettre tenue en haut ouvre la grille aussi', [held[2], r]);
    await q.keyboard.press('Escape'); await shut();
    r = (await grid(q)).focus;
    await open();
    await q.touchscreen.tap(w / 2, 20); await shut();
    await open();
    const y0 = await q.evaluate(() => scrollY), top = await q.evaluate(() => document.querySelector('.alphabet-sheet > .sheet-panel').getBoundingClientRect().top);
    await swipe(q, w / 2, top + 30, 30); await still(q);
    const short = !(await grid(q)).open;
    await swipe(q, w / 2, top + 30, 140); await shut();
    r = [r, short, await q.evaluate(y0 => scrollY === y0, y0), (await grid(q)).focus];
    assert(same(r, ['bouton', false, true, 'bouton']), w + 'px ds.alphabet : Échap, un toucher autour ou un pouce qui la tire vers le bas ferment la grille (pas un petit geste), sans bouger la page, la main rendue au bouton', r);
    await q.locator('.alphabet-open').first().focus(); await q.keyboard.press('Enter'); await q.waitForFunction(() => !document.querySelector('.alphabet-sheet').hidden); await still(q);
    await q.locator('.alphabet-cell[data-letter="D"]').first().focus(); await q.keyboard.press('Enter'); await shut(); await still(q);
    r = [await at('D'), (await grid(q)).focus];
    assert(same(r, [[0, 0], 'bouton']), w + 'px ds.alphabet : au clavier, Entrée sur le bouton puis sur D mène au titre D, la main rendue au bouton', r);
    await q.fill('[data-studio="annq"]', 'Zoé');
    await q.waitForFunction(() => !document.querySelector('[data-studio="annuaire"]').querySelector('.alphabet-head'));
    r = await q.evaluate(() => [document.querySelector('.alphabet-open').hidden, document.querySelector('nav.alphabet').hidden]);
    assert(same(r, [true, true]), w + 'px ds.alphabet : une recherche qui laisse peu de lignes enlève le bouton', r);
    await q.fill('[data-studio="annq"]', '');
    await q.waitForFunction(() => document.querySelector('[data-studio="annuaire"]').querySelectorAll('.alphabet-head').length === 27);
    await q.evaluate(() => { const l = document.querySelector('[data-studio="annuaire"]'); [...l.children].filter(li => /^Q/.test(li.textContent) && !li.classList.contains('rows-head')).forEach(li => li.remove());
      l.querySelector(':scope > li:nth-child(30)').scrollIntoView({ block: 'center' }); });
    await q.waitForFunction(() => document.querySelector('.alphabet-cell[data-letter="Q"]').disabled && !document.querySelector('.alphabet-open').hidden); await still(q);
    await open();
    await tap('.alphabet-cell[data-letter="Q"]'); await still(q);
    r = await grid(q);
    assert(r.open && r.off === 'Q', w + 'px ds.alphabet : une lettre sans personne, éteinte, ne mène nulle part', r);
    await q.keyboard.press('Escape');
    assert(!errs.length, w + 'px ds.alphabet sur un téléphone : aucune erreur', errs);
    await q.close();
  }
  // every bottom sheet lets go of a swipe down, but what it holds scrolls first, a sideways or upward finger and a field keep it (10.1.0)
  {
    const q = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await q.goto(base + '/index.html'); await still(q);
    const box = sel => q.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
    const st = sel => q.evaluate(sel => { const s = document.querySelector(sel); return [!s.hidden, (s.querySelector('.sheet-list') || s.querySelector('.sheet-panel')).scrollTop]; }, sel);
    const show = async (btn, sel) => { await q.locator(btn).first().click(); await q.waitForFunction(sel => !document.querySelector(sel).hidden, sel); await still(q); };
    const L = '[data-studio="listsheet"]', F = '[data-studio="formsheet"]', P = '[data-studio="fichesheet"]', r = {};
    await show('[data-studio="listopen"]', L);
    await q.evaluate(L => { document.querySelector(L + ' .sheet-list').scrollTop = 300; }, L); await still(q);
    let [x, y] = await box(L + ' .sheet-list');
    await swipe(q, x, y - 100, 140); await still(q); r.scrolled = await st(L);
    await q.evaluate(L => { document.querySelector(L + ' .sheet-list').scrollTop = 0; }, L); await still(q);
    await swipe(q, x, y + 100, -140); await still(q); r.up = await st(L);
    [x, y] = await box(L + ' .periodpick .tabs');
    await swipe(q, x + 80, y, 20, -160); await still(q); r.sideways = [(await st(L))[0], await q.evaluate(L => document.querySelector(L + ' .periodpick .tabs').scrollLeft > 0, L)];
    [x, y] = await box(L + ' .sheet-head');
    await swipe(q, x, y - 40, 140); await still(q); r.head = await st(L);
    await show('[data-studio="formopen"]', F);
    [x, y] = await box(F + ' input');
    await swipe(q, x, y, 140); await still(q); r.field = await st(F);
    await q.keyboard.press('Escape'); await still(q);
    await show('[data-studio="ficheopen"]', P);
    await q.evaluate(P => { document.querySelector(P + ' .sheet-panel').scrollTop = 100; }, P); await still(q);
    [x, y] = await box(P + ' .sheet-panel');
    await swipe(q, x, y, 140); await still(q); r.panel = await st(P);
    assert(r.scrolled[0] && r.scrolled[1] < 300 && r.up[0] && r.up[1] > 0 && same(r.sideways, [true, true]) && !r.head[0] && r.field[0] && r.panel[0] && r.panel[1] < 100,
      '390px ds.sheet : un pouce qui tire la fenêtre vers le bas la ferme, mais sa liste ou son panneau qui ont défilé défilent d’abord, et un geste de côté, vers le haut ou sur un champ la garde (10.1.0)', r);
    assert(!errs.length, '390px ds.sheet tirée vers le bas : aucune erreur', errs);
    await q.close();
  }
  // « quand on scrolle, ça disparaît encore, ça bouge », « avec mon pouce, j'ai du mal à les attraper » (Studio, 10.0.3): on
  // an Annuaire as Studio's, from the page's top to its bottom and the end's bounce, the letters never move nor go while
  // the list is on screen, never over its search and tabs, 20px each where all fit, else 18px with dots, a thumb's width to grab them,
  // still under a sliding finger that drifts sideways, the letter under it lit
  const studio = async (q, base) => {
    await q.goto(base + '/checks/names.html');
    await q.waitForFunction(() => window.ds && ds.alphabet);
    await q.evaluate(() => {
      const FIRST = 'Adèle Alice Anouk Bérénice Camille Capucine Chloé Clémence Daphné Élodie Émilie Eva Fanny Gabrielle Hélène Inès Irina Jade Juliette Kenza Léa Louise Maëlle Manon Nina Noémie Océane Pauline Quitterie Rebecca Romane Salomé Sarah Théa Ursula Valentine Victoire Wendy Xénia Yasmine Zoé'.split(' ');
      const names = FIRST.concat(FIRST.slice(0, 29)).map((f, i) => f + ' ' + ['Bernard', 'Durand', 'Garnier', 'Martin', 'Moreau', 'Petit', 'Roux'][(i + (i >= FIRST.length ? 3 : 0)) % 7]).sort((x, y) => ds.text.compare(x, y)).concat(['2B Studio']);
      const list = ds.h('ul', { class: 'rows', id: 'ann' }, names.map((n, i) => ds.h('li', {}, [ds.h('span', { class: 'row-title' }, [n, ds.h('small', { text: ['France', 'Belgique', 'Suisse'][i % 3] })]),
        ds.h('span', {}, [ds.h('a', { class: 'icon-link', href: '#', 'aria-label': 'Instagram de ' + n }, [ds.ico('ig')])])])));
      const tiles = ds.h('div'); ds.tiles(tiles, [{ label: 'Fiches', value: String(names.length) }, { label: 'À compléter', value: '4' }]);
      const search = ds.h('span', { class: 'search-field', id: 'annq' }, [ds.h('input', { type: 'search', 'aria-label': 'Chercher', placeholder: 'Chercher : nom, compte…' })]);
      const roles = ds.tabs(null, [['all', 'Tous · ' + names.length], ['m', 'Modèles · 40'], ['p', 'Photographes · 30']], { value: 'all', scroll: true, label: 'Rôle' });
      roles.id = 'roles';
      // room under the card, as Studio's page, whose list ends 270px down the screen; its footer's words on the left
      const footer = ds.h('footer'), page = ds.h('main', { class: 'wrap', style: 'padding-bottom: 60vh' }, [tiles, ds.card({ icon: 'contact', title: 'Annuaire', kids: [search, roles, list] }), footer]);
      const bar = ds.tabs(null, [['agenda', 'Agenda', 'cal'], ['analyse', 'Analyse', 'rise'], ['annuaire', 'Annuaire', 'contact']], { bar: true, value: 'annuaire', label: 'Sections' });
      document.body.replaceChildren(page, bar);
      // closed, its panel of syncs laid out under the list but never drawn, across the page as on a phone: it hid the
      // letters at the list's end (Studio, 10.1.0)
      ds.status(footer, { summary: 'Tout est à jour · à 14h16', link: { href: '#', text: 'Réglages →' }, rows: [{ icon: 'cal', name: 'Planning', state: 'à jour à 14h16', every: 'toutes les 5 min', ok: true },
        { icon: 'contact', name: 'Annuaire', state: 'à jour à 14h12', every: 'toutes les 15 min', ok: true }] });
      footer.firstChild.open = false; footer.firstChild.style.flex = '1 1 auto';
      ds.alphabet(list);
      scrollTo(0, 0);
    });
    await still(q);
  };
  // the column, its grab zone as the finger finds it, and the list
  const column = q => q.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    const n = document.querySelector('nav.alphabet'), r = n.getBoundingClientRect(), l = document.getElementById('ann') || document.querySelector('[data-studio="annuaire"]'), lr = l.getBoundingClientRect();
    const bar = [...document.querySelectorAll('.tabs.is-bar')].find(t => t.getClientRects().length && getComputedStyle(t).position === 'fixed'), floor = bar ? bar.getBoundingClientRect().top : innerHeight;
    const k = [...n.children], basis = parseFloat(getComputedStyle(n).getPropertyValue('--alphabet-pitch')), mid = (r.top + r.bottom) / 2, hit = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && n.contains(e); };
    let zone = null;
    if (!n.hidden) {
      const xs = []; for (let x = Math.floor(r.left) - 40; x <= Math.ceil(r.right) + 40; x++) if (x >= 0 && x < innerWidth && hit(x, mid)) xs.push(x);
      const cx = (r.left + r.right) / 2, ys = []; for (let y = Math.floor(r.top) - 30; y <= Math.ceil(r.bottom) + 30; y++) if (y >= 0 && y < innerHeight && hit(cx, y)) ys.push(y);
      zone = { left: Math.min(...xs), right: Math.max(...xs) + 1, top: Math.min(...ys), bottom: Math.max(...ys) + 1 };
    }
    // the letter itself at its centre, not the grab zone over it, and the dots on the letters' line
    const own = k.filter(x => x.tagName === 'BUTTON').every(x => { const b = x.getBoundingClientRect(); return document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2) === x; });
    const mids = k.map(x => { const g = document.createRange(); g.selectNodeContents(x); const b = g.getBoundingClientRect(); return (b.left + b.right) / 2; });
    const over = zone ? ['annq', 'roles'].map(id => document.getElementById(id)).filter(Boolean).filter(e => { const x = e.getBoundingClientRect(); return x.right > zone.left && x.left < zone.right && x.bottom > zone.top && x.top < zone.bottom; }).map(e => e.id) : [];
    ok({ y: Math.round(scrollY), hidden: n.hidden, top: +r.top.toFixed(1), height: +r.height.toFixed(1), slots: k.map(x => x.textContent).join(''), pitches: [...new Set(k.map(x => +x.getBoundingClientRect().height.toFixed(1)))], basis,
      zone: zone && { wide: zone.right - zone.left, above: Math.round(r.top - zone.top), below: Math.round(zone.bottom - r.bottom), top: zone.top }, over,
      inView: lr.bottom > 0 && lr.top < floor, listTop: Math.round(lr.top), floor: Math.round(floor), own, centred: k.length ? +(Math.max(...mids) - Math.min(...mids)).toFixed(1) : 0 });
  })))));
  for (const [w, h] of [[1280, 1000], [1280, 800], [1280, 600]]) {
    const q = await b.newPage({ viewport: { width: w, height: h } });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await studio(q, base);
    const most = await q.evaluate(() => document.scrollingElement.scrollHeight - innerHeight), S = [];
    for (let y = 0; ; y = Math.min(most, y + 120)) { await q.evaluate(y => scrollTo(0, y), y); S.push(await column(q)); if (y >= most) break; }
    // the end's bounce on an iPhone: the page pulled up past its end, then let go
    for (const pull of [-120, -60, 0]) { await q.evaluate(pull => { document.querySelector('main').style.translate = pull ? '0 ' + pull + 'px' : ''; }, pull); S.push(Object.assign(await column(q), { bounce: pull })); }
    const shown = S.filter(x => !x.hidden), tops = shown.map(x => x.top), all = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').sort().join('');
    const bad = { moved: Math.max(...tops) - Math.min(...tops) >= 0.5 ? [Math.min(...tops), Math.max(...tops)] : [], hidden: S.filter(x => x.hidden && x.inView).map(x => [x.y, x.bounce]),
      pitch: shown.filter(x => x.pitches.length !== 1 || Math.abs(x.pitches[0] - x.basis) > 0.1 || (h === 1000 ? x.basis !== 20 : x.basis !== 18)).map(x => [x.y, x.basis, x.pitches]), zone: shown.filter(x => x.zone.wide < 44 || x.zone.above < 6 || x.zone.below < 6).map(x => [x.y, x.zone]),
      own: shown.filter(x => !x.own).map(x => x.y), centred: shown.filter(x => x.centred > 1).map(x => [x.y, x.centred]),
      covers: S[0].hidden ? ['caché en haut'] : S[0].over.concat(S[0].zone.top < S[0].listTop ? ['au-dessus de la liste'] : []) };
    const dots = S[0].slots.includes('•');
    // in the middle of the band between the top and the floor, unless that rises above the list's top as the page opens (10.3.0)
    const p0 = S[0], from = p0.listTop + 12, mid = (12 + p0.floor - 12 - p0.height) / 2, least = p0.floor - 12 - from >= 9 * p0.basis ? from : 12, want = Math.max(least, mid);
    assert(Math.abs(p0.top - want) <= 1 && (h !== 1000 || p0.floor - 12 - (p0.top + p0.height) > 150), w + '×' + h + ' ds.alphabet sur un ordinateur : les lettres au milieu de l’écran, ou juste sous le haut de la liste quand le milieu serait au-dessus ; plus jamais posées en bas d’un grand écran (10.3.0)',
      { top: p0.top, want, mid, least, height: p0.height, floor: p0.floor, listTop: p0.listTop });
    assert(Object.values(bad).every(v => !v.length) && S.length > 20 && (h === 600 ? dots : !dots && S[0].slots.split('').sort().join('') === all),
      w + '×' + h + ' ds.alphabet, un Annuaire comme celui de Studio, du haut de la page à son bas et au rebond de la fin : les lettres immobiles, jamais cachées tant que la liste est à l’écran, jamais sur sa recherche ni ses onglets, '
      + (h === 600 ? 'des points entre elles, sur leur ligne, sur un écran trop court, ' : '') + (h === 1000 ? 'chacune à 20px, toutes tenant à cette taille, ' : 'chacune à 18px, ') + 'trouvée sous le doigt en son centre, une prise de 44px de large qui dépasse la première et la dernière (10.0.3), pas cachées par le volet fermé du pied de page (10.1.0)',
      { bad, pas: S.length, haut: S[0], bas: S[S.length - 1] });
    // a finger on a letter, sliding down, drifting sideways: the column stays, the letter under it lit, every letter reached
    await q.evaluate(() => scrollTo(0, 0)); await still(q);
    const c0 = await column(q), nav = await q.locator('nav.alphabet').boundingBox() || { x: 0, y: 0, width: 0, height: -8 }, cx = nav.x + nav.width / 2, seen = new Set(), held = [], lit = [];
    await q.mouse.move(cx, nav.y - 4); await q.mouse.down();
    for (let y = nav.y - 4, i = 0; y <= nav.y + nav.height + 4; y += 2, i++) {
      await q.mouse.move(cx - (i > 40 ? 120 : 0), y);
      if (i % 6 === 0) {
        const m = await q.evaluate(y => { const n = document.querySelector('nav.alphabet'), on = n.querySelector('.is-on'), b = document.querySelector('.alphabet-shown');
          return { top: +n.getBoundingClientRect().top.toFixed(1), on: on ? [on.textContent, getComputedStyle(on).backgroundColor !== 'rgba(0, 0, 0, 0)', Math.abs((on.getBoundingClientRect().top + on.getBoundingClientRect().bottom) / 2 - y) <= on.getBoundingClientRect().height] : null, shown: b.hidden ? '' : b.textContent }; }, y);
        held.push(m.top); lit.push(m.on); if (m.shown) seen.add(m.shown);
      }
      const t = await q.evaluate(() => { const b = document.querySelector('.alphabet-shown'); return b.hidden ? '' : b.textContent; }); if (t) seen.add(t);
    }
    await q.mouse.up();
    const sl = { hidden: c0.hidden, moved: held.filter(t => Math.abs(t - c0.top) >= 0.5), unlit: lit.filter(x => !x || !x[1] || !x[2]).length, missed: all.split('').filter(l => !seen.has(l)) };
    assert(!sl.hidden && lit.length > 3 && !sl.moved.length && !sl.unlit && !sl.missed.length,
      w + '×' + h + ' ds.alphabet : un doigt qui glisse du haut au bas des lettres, même en partant de côté, laisse la colonne immobile, allume la lettre sous lui et passe par chacune (10.0.3)', sl);
    // a letter clicked as Studio's tests click it: Playwright finds it, not the grab zone, at its centre
    await still(q);
    const l2 = await q.evaluate(() => document.querySelectorAll('nav.alphabet button.alphabet-letter')[1].dataset.letter);
    let clicked = '';
    try { await q.locator('nav.alphabet [data-letter="' + l2 + '"]').click({ timeout: 3000 });
      await q.waitForFunction(l => { const h = [...document.querySelectorAll('#ann > .alphabet-head')].find(x => x.textContent === l); return h && Math.abs(h.getBoundingClientRect().top) < 2; }, l2, { timeout: 3000 }); } catch (e) { clicked = String(e).split('\n')[0]; }
    assert(!clicked, w + '×' + h + ' ds.alphabet : une lettre cliquée par Playwright, comme les tests de Studio, mène à son titre', clicked);
    assert(!errs.length, w + '×' + h + ' ds.alphabet pas à pas : aucune erreur', errs);
    await q.close();
  }
  // on a phone the button instead: still from the page's top to its end, the end's bounce and a jump to Z, never hidden while
  // some of the list is above it, nor by the footer's closed panel (Studio, 10.1.0)
  const button = q => q.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => {
    const o = document.querySelector('.alphabet-open'), r = o.getBoundingClientRect(), l = document.getElementById('ann').getBoundingClientRect(), bar = document.querySelector('.tabs.is-bar').getBoundingClientRect();
    ok({ y: Math.round(scrollY), hidden: o.hidden, top: +r.top.toFixed(1), size: [Math.round(r.width), Math.round(r.height)], gap: Math.round(bar.top - r.bottom), column: !document.querySelector('nav.alphabet').hidden, list: [l.top, l.bottom] });
  }))));
  for (const [w, h] of [[440, 956], [375, 667]]) {
    const q = await b.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await studio(q, base);
    const most = await q.evaluate(() => document.scrollingElement.scrollHeight - innerHeight), B = [];
    for (let y = 0; ; y = Math.min(most, y + 120)) { await q.evaluate(y => scrollTo(0, y), y); B.push(await button(q)); if (y >= most) break; }
    for (const pull of [-120, -60, 0]) { await q.evaluate(pull => { document.querySelector('main').style.translate = pull ? '0 ' + pull + 'px' : ''; }, pull); B.push(Object.assign(await button(q), { bounce: pull })); }
    const T = (B.find(x => !x.hidden) || { top: 0 }).top;
    const bad = { moved: B.filter(x => !x.hidden && Math.abs(x.top - T) >= 0.5).map(x => [x.y, x.top]), hidden: B.filter(x => x.hidden && x.list[1] > 0 && x.list[0] < T).map(x => [x.y, x.bounce]),
      column: B.filter(x => x.column).map(x => x.y), size: B.filter(x => !x.hidden && (x.size[0] < 44 || x.size[1] < 44 || x.gap !== 12)).map(x => [x.y, x.size, x.gap]), top: B[0].hidden ? ['caché en haut'] : [] };
    // a jump to Z from the grid, as Alexis slid to it: the list's end on screen
    await q.evaluate(() => scrollTo(0, 0)); await still(q);
    const o = await q.locator('.alphabet-open').boundingBox();
    await q.touchscreen.tap(o.x + o.width / 2, o.y + o.height / 2); await q.waitForFunction(() => !document.querySelector('.alphabet-sheet').hidden); await still(q);
    const z = await q.locator('.alphabet-cell[data-letter="Z"]').boundingBox();
    await q.touchscreen.tap(z.x + z.width / 2, z.y + z.height / 2); await q.waitForFunction(() => document.querySelector('.alphabet-sheet').hidden); await still(q);
    const atZ = await button(q);
    bad.z = atZ.hidden || Math.abs(atZ.top - T) >= 0.5 || atZ.list[1] > h ? [atZ] : [];
    assert(Object.values(bad).every(v => !v.length) && B.length > 20,
      w + '×' + h + ' ds.alphabet sur un téléphone, un Annuaire comme celui de Studio, du haut de la page à son bas, au rebond de la fin et après un saut à Z : le bouton immobile, de 44px au moins, à 12px au-dessus de la barre, jamais caché tant qu’une part de la liste est au-dessus de lui, ni par le volet fermé du pied de page ; pas de colonne (10.1.0)',
      { bad, pas: B.length, haut: B[0], z: atZ });
    assert(!errs.length, w + '×' + h + ' ds.alphabet sur un téléphone pas à pas : aucune erreur', errs);
    await q.close();
  }
  // « ça ferme les lettres tout seul » (Studio, 10.1.1): Studio draws its page again as its syncs come in, its list new each
  // time, by destroy() then ds.alphabet() on the new list, or with the old list only gone; the open grid stays open, as it
  // was, a finger sliding on the letters goes on, and neither the button nor the letters blink
  const redraw = (q, way, change) => q.evaluate(([way, change]) => new Promise(ok => {
    const old = document.getElementById('ann'), a = old._dsAlphabet, sheet = document.querySelector('.alphabet-sheet:not([hidden])');
    let rows = [...old.children].filter(li => !li.classList.contains('alphabet-head')).map(li => li.cloneNode(true));
    if (change === 'more B') rows = rows.concat(['Bérangère', 'Blanche', 'Brune', 'Bianca', 'Bettina', 'Bérénice'].map(n => ds.h('li', {}, [ds.h('span', { class: 'row-title' }, [n + ' Zerbib', ds.h('small', { text: 'France' })])])))
      .sort((x, y) => /^\d/.test(x.textContent) - /^\d/.test(y.textContent) || ds.text.compare(x.querySelector('.row-title').firstChild.textContent, y.querySelector('.row-title').firstChild.textContent));
    if (change === 'no Q') rows = rows.filter(li => !/^Q/.test(li.textContent));
    const n = ds.h('ul', { class: 'rows', id: 'ann' }, rows);
    const el = () => innerWidth > 768 ? document.querySelector('nav.alphabet') : document.querySelector('.alphabet-open');
    // as Studio's drawNow(): the parts drawn again, then the old letters destroyed and the new ones made, in one go
    if (way === 'studio') { old.replaceWith(n); a.destroy(); ds.alphabet(n); } else { old.replaceWith(n); ds.alphabet(n); }
    const frames = [];
    let k = 0;
    (function f() {
      const s = document.querySelector('.alphabet-sheet:not([hidden])');
      frames.push({ open: !!s, same: s === sheet, sheets: document.querySelectorAll('.alphabet-sheet').length, moving: s ? s.getAnimations({ subtree: true }).filter(x => x.playState === 'running').length : 0, hidden: el().hidden });
      if (++k < 10) requestAnimationFrame(f); else ok(frames);
    })();
  }), [way, change]);
  const atHead = (q, l) => q.evaluate(l => { const h = [...document.getElementById('ann').querySelectorAll(':scope > .alphabet-head')].find(x => x.textContent === l);
    return [Math.round(h.getBoundingClientRect().top), Math.round(h.nextElementSibling.getBoundingClientRect().top - h.getBoundingClientRect().bottom)]; }, l);
  {
    const q = await b.newPage({ viewport: { width: 440, height: 956 }, isMobile: true, hasTouch: true });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await studio(q, base);
    await q.evaluate(() => { const k = [...document.getElementById('ann').querySelectorAll(':scope > .alphabet-head')].find(x => x.textContent === 'K'); scrollTo(0, scrollY + k.nextElementSibling.getBoundingClientRect().top + 90); });
    await still(q);
    const tap = async loc => { const x = await loc.boundingBox(); await q.touchscreen.tap(x.x + x.width / 2, x.y + x.height / 2); };
    await tap(q.locator('.alphabet-open')); await q.waitForFunction(() => !document.querySelector('.alphabet-sheet').hidden); await still(q);
    await q.evaluate(() => document.querySelector('.alphabet-cell[data-letter="D"]').focus());
    const before = await grid(q);
    const after = [];
    for (const [way, change] of [['studio', 'more B'], ['removed', 'no Q']]) {
      const frames = await redraw(q, way, change);
      const g = await grid(q), focus = await q.evaluate(() => [document.activeElement.className, document.activeElement.textContent, document.querySelector('.alphabet-open').getAttribute('aria-expanded')]);
      after.push({ way, frames: frames.filter(f => !f.open || !f.same || f.sheets !== 1 || f.moving || f.hidden), on: g.on, held: g.held, off: g.off, focus });
    }
    const ok1 = after.every(x => !x.frames.length && x.on.length === 1 && x.on[0][0] === x.held && x.on[0][1] && x.on[0][2] === 'true' && same(x.focus, ['alphabet-cell', 'D', 'true']))
      && before.held === 'K' && after[0].held !== 'K' && !before.off.includes('Q') && after[0].off === before.off
      && after[1].off === [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'].filter(l => l === 'Q' || before.off.includes(l)).join('');
    assert(ok1, '440×956 ds.alphabet : une liste dessinée de nouveau, à la façon de Studio (destroy() puis ds.alphabet() sur la nouvelle) ou l’ancienne seulement retirée, laisse la grille ouverte, la même, sans la rejouer ni clignoter, la lettre tenue de la nouvelle liste en or, la main sur D, et le bouton jamais caché (10.1.1)', { before: [before.held, before.off], after });
    // closed as on 10.1.0, opened again for what follows
    if (!(await grid(q)).open) { await tap(q.locator('.alphabet-open')); await q.waitForFunction(() => !document.querySelector('.alphabet-sheet').hidden); await still(q); }
    await tap(q.locator('.alphabet-cell[data-letter="P"]')); await q.waitForFunction(() => document.querySelector('.alphabet-sheet').hidden); await still(q);
    r = [await atHead(q, 'P'), (await grid(q)).focus, await q.evaluate(() => document.querySelectorAll('.alphabet-sheet, .alphabet-open, nav.alphabet, .alphabet-shown').length)];
    assert(same(r, [[0, 0], 'bouton', 4]), '440×956 ds.alphabet : puis toucher P mène au titre P de la nouvelle liste, en haut, la main rendue au nouveau bouton, et rien ne reste des anciennes lettres (10.1.1)', r);
    // no new letters in that task, the tab left: the grid closes as before, and nothing is left behind
    await tap(q.locator('.alphabet-open')); await q.waitForFunction(() => !document.querySelector('.alphabet-sheet').hidden); await still(q);
    r = await q.evaluate(() => new Promise(ok => { document.getElementById('ann')._dsAlphabet.destroy(); setTimeout(() => ok([document.querySelectorAll('.alphabet-sheet, .alphabet-open, nav.alphabet, .alphabet-shown').length, document.getElementById('ann').classList.contains('has-alphabet')]), 50); }));
    assert(same(r, [0, false]), '440×956 ds.alphabet : des lettres détruites sans nouvelles ferment leur grille ouverte et ne laissent rien (10.1.1)', r);
    assert(!errs.length, '440×956 ds.alphabet dessiné de nouveau : aucune erreur', errs);
    await q.close();
  }
  for (const way of ['studio', 'removed']) {
    const q = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await studio(q, base);
    await q.evaluate(() => scrollTo(0, 600)); await still(q);
    const slot = l => q.locator('nav.alphabet button.alphabet-letter[data-letter="' + l + '"]').boundingBox();
    const C = await slot('C'), F = await slot('F');
    await q.mouse.move(C.x + C.width / 2, C.y + C.height / 2); await q.mouse.down();
    await q.mouse.move(F.x + F.width / 2, F.y + F.height / 2, { steps: 4 }); await still(q);
    const frames = await redraw(q, way, way === 'studio' ? 'more B' : 'no Q');
    const M = await slot('M');
    await q.mouse.move(M.x + M.width / 2, M.y + M.height / 2, { steps: 6 }); await still(q);
    const during = await q.evaluate(() => [document.querySelectorAll('.alphabet-shown').length, document.querySelector('.alphabet-shown').hidden, document.querySelector('.alphabet-shown').textContent,
      [...document.querySelectorAll('nav.alphabet .alphabet-letter.is-on')].map(x => x.textContent).join('')]);
    const atM = await atHead(q, 'M');
    await q.mouse.up();
    await q.waitForTimeout(800);
    const afterUp = await q.evaluate(() => [document.querySelectorAll('.alphabet-shown').length, document.querySelector('.alphabet-shown').hidden, document.querySelectorAll('nav.alphabet .is-on').length, document.querySelectorAll('nav.alphabet').length]);
    r = { frames: frames.filter(f => f.hidden).length, during, atM, afterUp };
    assert(same(r, { frames: 0, during: [1, false, 'M', 'M'], atM: [0, 0], afterUp: [1, true, 0, 1] }),
      '1280×800 ds.alphabet : une liste dessinée de nouveau ' + (way === 'studio' ? 'à la façon de Studio' : 'l’ancienne seulement retirée') + ' pendant qu’un doigt glisse sur les lettres : elles ne clignotent pas, le geste continue jusqu’à M dans la nouvelle liste, la lettre en grand, puis s’en va une fois lâché, sans rester (10.1.1)', r);
    assert(!errs.length, '1280×800 ds.alphabet glissé pendant un dessin : aucune erreur', errs);
    await q.close();
  }
  // the showcase's Annuaire, a card after it: the letters, or the button on a phone, shown once its top is above them, never on what
  // the page draws around it
  for (const [w, h, touch] of [[390, 844, true], [1280, 800, false]]) {
    const q = await b.newPage({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
    await q.goto(base + '/index.html');
    await q.waitForFunction(() => document.querySelector('[data-studio="annuaire"] .alphabet-head'));
    await q.evaluate(() => document.querySelector('[data-studio="annuaire"]').closest('.card').scrollIntoView({ block: 'start' }));
    await still(q);
    const span = await q.evaluate(() => { const r = document.querySelector('[data-studio="annuaire"]').getBoundingClientRect(); return [Math.round(scrollY + r.top - innerHeight), Math.round(scrollY + r.bottom)]; });
    const V = [];
    for (let y = span[0]; ; y = Math.min(span[1], y + 120)) {
      await q.evaluate(y => scrollTo(0, y), y);
      V.push(await q.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => {
        const l = document.querySelector('[data-studio="annuaire"]'), n = innerWidth > 768 ? l._dsAlphabet.el : l._dsAlphabet.opener, r = n.getBoundingClientRect(), lr = l.getBoundingClientRect();
        const g = document.createRange(), hit = x => x.width && x.height && x.right > r.left && x.left < r.right && x.bottom > r.top && x.top < r.bottom;
        const drawn = [];
        if (!n.hidden) for (const e of document.querySelectorAll('.card')) if (!e.contains(l) && hit(e.getBoundingClientRect())) drawn.push(e.querySelector('.ct') ? e.querySelector('.ct').textContent : 'carte');
        if (!n.hidden) { const t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let x; (x = t.nextNode());) if (x.data.trim() && !n.contains(x) && !l.contains(x) && !x.parentNode.closest('.alphabet-shown')) { g.selectNodeContents(x); if ([...g.getClientRects()].some(hit)) drawn.push('« ' + x.data.trim().slice(0, 16) + ' »'); } }
        ok({ y: Math.round(scrollY), hidden: n.hidden, top: +r.top.toFixed(1), tall: r.height, list: [lr.top, lr.bottom], drawn: drawn.slice(0, 3) });
      }))))));
      if (y >= span[1]) break;
    }
    const shown = V.filter(x => !x.hidden), tops = shown.map(x => x.top), T = Math.min(...tops), H = shown.length ? shown[0].tall : 0;
    // its place wholly over the list, a grab's reach (12px) above and below
    V.forEach(x => { x.covers = x.list[0] < T - 12 && x.list[1] > T + H + 12; });
    assert(shown.length > 3 && Math.max(...tops) - Math.min(...tops) < 0.5 && !V.some(x => x.hidden && x.covers) && !shown.some(x => x.drawn.length),
      w + '×' + h + ' ds.alphabet, la vitrine, où une carte suit l’Annuaire : ' + (touch ? 'le bouton' : 'les lettres') + ' immobile' + (touch ? '' : 's') + ', montré' + (touch ? '' : 'es') + ' tant que la liste couvre sa place, jamais sur ce que la page dessine autour d’elle (10.0.3 ; 10.1.0)',
      { pas: V.length, montrées: shown.length, sur: shown.filter(x => x.drawn.length).map(x => [x.y, x.drawn]), cachées: V.filter(x => x.hidden && x.covers).map(x => x.y) });
    await q.close();
  }
  await b.close();
  server.close();
})();
