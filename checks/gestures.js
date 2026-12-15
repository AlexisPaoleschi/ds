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

  for (const [w, touch] of [[375, true], [390, true], [430, true], [1280, false]]) {
    const q = await b.newPage({ viewport: { width: w, height: 800 }, isMobile: touch, hasTouch: touch });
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
    const room = touch ? 8 : 12;
    assert(r.icons > 0 && r.gap.every(g => g >= room), w + 'px ds.alphabet: les lignes, leurs traits comme leurs icônes au bout, s’arrêtent à ' + room + 'px au moins des lettres', r.gap);
    // « le logo Patreon tombe seul sur une ligne » (the vitrine's rows at 390px, 9.0.4)
    assert(r.icons > 0 && !r.wrapped.length, w + 'px ds.alphabet: aucune icône d’une ligne ne passe à la ligne pour leur faire place (nom, rôles, pays et trois profils, comme l’Annuaire de Studio)', r.wrapped);
    // « à cheval sur le bord droit de la carte, collées au bord de l’écran » (Studio, 9.0.4)
    assert(r.card[0] > 0 && r.card[1] >= room && (!touch || Math.abs(r.card[1] - r.rows) <= 1),
      w + 'px ds.alphabet: les lettres dans la carte' + (touch ? ', aussi loin de son bord que des icônes des lignes' : ''), { carte: r.card, lignes: r.rows });
    assert(r.clear && r.inside && r.tabs === 1 && r.label === 'Lettres' && same(r.names, ['Aller à la lettre A', 'Aller aux autres (#)']), w + 'px ds.alphabet: les lettres ne couvrent aucune ligne, restent dans l’écran, un seul arrêt de Tab, des noms à lire', r);
    const at = l => q.evaluate(l => { const h = [...document.querySelectorAll('[data-studio="annuaire"] > .alphabet-head')].find(x => x.textContent === l);
      return [Math.round(h.getBoundingClientRect().top), Math.round(h.nextElementSibling.getBoundingClientRect().top - h.getBoundingClientRect().bottom)]; }, l);
    const box = async l => (await q.locator(nav + ' [data-letter="' + l + '"]').boundingBox());
    const tap = async l => { const bx = await box(l); if (touch) await q.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); else await q.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); };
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
    if (touch) {
      r = await q.evaluate(() => new Promise(ok => { const bar = document.querySelector('.tabs.is-bar'); bar.style.position = 'fixed'; dispatchEvent(new Event('resize'));
        requestAnimationFrame(() => { const n = document.querySelector('.alphabet:not([hidden])').getBoundingClientRect(); ok([Math.round(n.bottom), Math.round(bar.getBoundingClientRect().top)]); bar.style.position = ''; }); }));
      assert(r[0] < r[1], w + 'px ds.alphabet: les lettres s’arrêtent au-dessus de la barre du bas', r);
    } else {
      r = await q.evaluate(() => parseFloat(getComputedStyle(document.querySelector('[data-studio="annuaire"]')).paddingRight));
      assert(r > 20, '1280px ds.alphabet: la liste fait place aux lettres, à son bord', r);
    }
    await q.evaluate(() => scrollTo(0, 0));
    await q.waitForFunction(() => !document.querySelector('.alphabet:not([hidden])'));
    // « 3 barres de lettres » (Studio, 9.0.1)
    if (!touch) {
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
    }
    assert(!errs.length, w + 'px ds.alphabet: aucune erreur', errs);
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
      const page = ds.h('main', { class: 'wrap', style: 'padding-bottom: 60vh' }, [tiles, ds.card({ icon: 'contact', title: 'Annuaire', kids: [search, roles, list] }),
        ds.h('footer', {}, [ds.h('details', { class: 'status' }, [ds.h('summary', {}, [ds.h('i', { class: 'status-dot' }), 'Synchros à jour · il y a 2 min'])])])]);
      const bar = ds.tabs(null, [['agenda', 'Agenda', 'cal'], ['analyse', 'Analyse', 'rise'], ['annuaire', 'Annuaire', 'contact']], { bar: true, value: 'annuaire', label: 'Sections' });
      document.body.replaceChildren(page, bar);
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
    ok({ y: Math.round(scrollY), hidden: n.hidden, top: +r.top.toFixed(1), slots: k.map(x => x.textContent).join(''), pitches: [...new Set(k.map(x => +x.getBoundingClientRect().height.toFixed(1)))], basis,
      zone: zone && { wide: zone.right - zone.left, above: Math.round(r.top - zone.top), below: Math.round(zone.bottom - r.bottom), top: zone.top }, over,
      inView: lr.bottom > 0 && lr.top < floor, listTop: Math.round(lr.top), floor: Math.round(floor), own, centred: k.length ? +(Math.max(...mids) - Math.min(...mids)).toFixed(1) : 0 });
  })))));
  for (const [w, h, touch] of [[440, 956, true], [375, 667, true], [1280, 800, false]]) {
    const q = await b.newPage({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
    const errs = []; q.on('pageerror', e => errs.push(String(e)));
    await studio(q, base);
    const most = await q.evaluate(() => document.scrollingElement.scrollHeight - innerHeight), S = [];
    for (let y = 0; ; y = Math.min(most, y + 120)) { await q.evaluate(y => scrollTo(0, y), y); S.push(await column(q)); if (y >= most) break; }
    // the end's bounce on an iPhone: the page pulled up past its end, then let go
    for (const pull of [-120, -60, 0]) { await q.evaluate(pull => { document.querySelector('main').style.translate = pull ? '0 ' + pull + 'px' : ''; }, pull); S.push(Object.assign(await column(q), { bounce: pull })); }
    const shown = S.filter(x => !x.hidden), tops = shown.map(x => x.top), all = '#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').sort().join('');
    const bad = { moved: Math.max(...tops) - Math.min(...tops) >= 0.5 ? [Math.min(...tops), Math.max(...tops)] : [], hidden: S.filter(x => x.hidden && x.inView).map(x => [x.y, x.bounce]),
      pitch: shown.filter(x => x.pitches.length !== 1 || Math.abs(x.pitches[0] - x.basis) > 0.1 || (w === 440 && x.basis !== 20) || (w === 375 && x.basis !== 18)).map(x => [x.y, x.basis, x.pitches]), zone: shown.filter(x => x.zone.wide < 44 || x.zone.above < 6 || x.zone.below < 6).map(x => [x.y, x.zone]),
      own: shown.filter(x => !x.own).map(x => x.y), centred: shown.filter(x => x.centred > 1).map(x => [x.y, x.centred]),
      covers: S[0].hidden ? ['caché en haut'] : S[0].over.concat(S[0].zone.top < S[0].listTop ? ['au-dessus de la liste'] : []) };
    const dots = S[0].slots.includes('•');
    assert(Object.values(bad).every(v => !v.length) && S.length > 20 && (w === 375 ? dots : !dots && S[0].slots.split('').sort().join('') === all),
      w + '×' + h + ' ds.alphabet, un Annuaire comme celui de Studio, du haut de la page à son bas et au rebond de la fin : les lettres immobiles, jamais cachées tant que la liste est à l’écran, jamais sur sa recherche ni ses onglets, '
      + (w === 375 ? 'des points entre elles, sur leur ligne, sur un écran trop court, ' : '') + (w === 440 ? 'chacune à 20px, toutes tenant à cette taille, ' : w === 375 ? 'chacune à 18px, ' : 'chacune à sa taille, ') + 'trouvée sous le doigt en son centre, une prise de 44px de large qui dépasse la première et la dernière (10.0.3)',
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
  // the showcase's Annuaire, a card after it: shown once its top is above the letters, never on what the page draws around it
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
        const l = document.querySelector('[data-studio="annuaire"]'), n = l._dsAlphabet.el, r = n.getBoundingClientRect(), lr = l.getBoundingClientRect();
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
      w + '×' + h + ' ds.alphabet, la vitrine, où une carte suit l’Annuaire : immobiles, montrées tant que la liste couvre leur place, jamais sur ce que la page dessine autour d’elle (10.0.3)',
      { pas: V.length, montrées: shown.length, sur: shown.filter(x => x.drawn.length).map(x => [x.y, x.drawn]), cachées: V.filter(x => x.hidden && x.covers).map(x => x.y) });
    await q.close();
  }
  await b.close();
  server.close();
})();
