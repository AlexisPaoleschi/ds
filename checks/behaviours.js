const { serve, send, launch, still } = require('./serve');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let served = 0, flaky = 0, app502 = 0, etagSeen = [];
const server = serve((req, res) => {
  const json = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
  if (req.url.startsWith('/api/jobs/banks/logs')) {
    const after = +new URL(req.url, 'http://x').searchParams.get('after'), lines = [];
    if (after === 0) lines.push({ t: 1794200000, level: 'INFO', text: 'Lecture de BoursoBank' }, { t: 1794200005, level: 'ERREUR', text: 'BoursoBank : refusé' });
    else if (served < 3) lines.push({ t: 1794200010 + served, level: 'WARNING', text: 'Nouvelle ligne ' + served });
    served += 1;
    return json(200, { lines, last: after + lines.length });
  }
  if (req.url.startsWith('/api/jobs/claude/logs')) {
    const after = +new URL(req.url, 'http://x').searchParams.get('after'), t = 1794200000;
    const lines = after ? [] : [
      { t, level: 'info', run: 7, pass: 'start', by: 'clock' }, { t: t + 2, level: 'info', run: 7, where: ['Revolut'], text: '42 opérations lues', took: 1.4 },
      { t: t + 25, level: 'info', run: 7, pass: 'end', text: 'rien de changé', took: 25 },
      { t: t + 600, level: 'info', run: 8, pass: 'start', by: 'hand', text: 'tous les comptes' },
      { t: t + 602, level: 'info', run: 8, where: ['BoursoBank', 'Compte courant'], text: '12 opérations lues', took: 13.9 },
      { t: t + 603, level: 'debug', run: 8, where: ['BoursoBank'], text: 'Page relue au 2e essai' },
      { t: t + 610, level: 'warning', run: 8, where: ['Fortuneo', 'PEA'], text: 'Lignes du placement non lues : une colonne attendue manque' },
      { t: t + 700, level: 'error', run: 8, where: ['Revolut'], text: 'Revolut ne répond pas : nouvel essai à 12h', took: 62 },
      { t: t + 710, level: 'info', run: 8, pass: 'end', text: '12 opérations ajoutées', took: 110 }];
    return json(200, { lines, last: after + lines.length });
  }
  if (req.url === '/api/refused') return json(400, { detail: 'Refusé par le serveur' });
  if (req.url === '/api/studio-refused') return json(400, { error: { code: 'tool_error', message: 'Notion a répondu 502' } });
  if (req.url === '/api/echo') return json(200, { header: req.headers['x-test'] || null });
  if (req.url === '/api/flaky') { flaky += 1; if (flaky === 1) { res.writeHead(503, { 'Content-Type': 'text/html' }); return res.end('<html>Service Unavailable</html>'); } return json(200, { ok: flaky }); }
  if (req.url === '/api/app-502') { app502 += 1; return json(502, { error: { code: 'tool_error', message: 'Notion ne répond pas' } }); }
  if (req.url === '/api/upload') { let n = 0; req.on('data', c => { n += c.length; }); req.on('end', () => json(200, { type: (req.headers['content-type'] || '').split(';')[0], bytes: n })); return; }
  if (req.url === '/api/locked') return json(409, { reason: 'locked', message: 'La sélection est terminée' });
  if (req.url === '/api/csrf') return json(200, { token: req.headers['x-xsrf-token'] || null });
  if (req.url === '/api/ended') return json(401, {});
  if (req.url.startsWith('/api/etag')) {
    etagSeen.push(req.headers['if-none-match'] || null);
    const head = { ETag: 'W/"v1"', 'Cache-Control': 'private, no-cache' };
    if (req.headers['if-none-match'] === 'W/"v1"') { res.writeHead(304, head); return res.end(); }
    res.writeHead(200, Object.assign({ 'Content-Type': 'application/json' }, head)); return res.end(JSON.stringify({ v: 1 }));
  }
  send(req, res);
});
const assert = (ok, what) => { if (!ok) { console.log('ÉCHEC', what); process.exitCode = 1; } else console.log('ok  ', what); };
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, timezoneId: 'America/New_York' });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + '/checks/behaviours.html');
  await p.waitForFunction(() => window.side);
  const tab = p.locator('[data-drawer-toggle]');
  assert(await tab.getAttribute('aria-label') === 'Ouvrir les filtres' && await tab.getAttribute('aria-expanded') === 'false', 'tiroir fermé au départ, onglet le dit');
  await tab.click();
  assert(await p.evaluate(() => document.querySelector('[data-drawer]').classList.contains('is-open') && side.open), 'l’onglet ouvre le tiroir');
  assert(await p.evaluate(() => document.activeElement.classList.contains('side')), 'sur téléphone, le curseur entre dans le tiroir');
  assert(await tab.getAttribute('aria-label') === 'Fermer les filtres', 'l’onglet dit qu’il ferme');
  await p.keyboard.press('Escape');
  assert(await p.evaluate(() => !side.open && document.activeElement.hasAttribute('data-drawer-toggle')), 'Échap ferme, le curseur revient à l’onglet');
  await tab.click();
  await p.mouse.click(360, 400);
  assert(await p.evaluate(() => !side.open), 'un toucher sur le voile ferme');
  await tab.click();
  await p.locator('[data-drawer-close]').click();
  assert(await p.evaluate(() => !side.open), 'la croix ferme');
  await tab.click();
  const seen = await p.evaluate(() => JSON.stringify(changes)); console.log('      onChange :', seen); assert(seen === '[true,false,true,false,true,false,true]', 'onChange suit chaque changement (4 ouvertures, 3 fermetures)');
  await p.reload(); await p.waitForFunction(() => window.side);
  assert(await p.evaluate(() => side.open && document.querySelector('[data-drawer]').classList.contains('is-open')), 'le tiroir resté ouvert l’est encore au retour');
  await p.evaluate(() => side.mark(true));
  const dot1 = await p.evaluate(() => document.querySelectorAll('[data-drawer-toggle] .filter-pip').length);
  assert(await p.evaluate(() => document.querySelector('[data-drawer-toggle] .filter-pip').title) === 'Un filtre cache des lignes', 'le point d’or du tiroir dit ce qu’il veut dire au survol');
  await p.evaluate(() => side.set(!side.open));
  const dot2 = await p.evaluate(() => document.querySelectorAll('[data-drawer-toggle] .filter-pip').length);
  await p.evaluate(() => { side.set(!side.open); side.mark(false); });
  assert(dot1 === 1 && dot2 === 1 && await p.evaluate(() => !document.querySelector('[data-drawer-toggle] .filter-pip')), 'le point d’or du tiroir : mis, gardé quand il s’ouvre, ôté');
  const bar = await p.evaluate(() => { const t = document.querySelector('.tabs.is-bar'), r = t.getBoundingClientRect(), ico = t.querySelector('.ico'), dot = t.querySelector('.tabn'),
      on = t.querySelector('[aria-selected="true"]'), ro = on.getBoundingClientRect();
    return { fixed: getComputedStyle(t).position, bottom: Math.round(innerHeight - r.bottom), h: Math.round(r.height), ico: getComputedStyle(ico).display, dot: getComputedStyle(dot).position,
      round: getComputedStyle(t).borderTopLeftRadius === '6px' && getComputedStyle(on).borderTopLeftRadius === '6px',
      inside: Math.round(r.bottom - ro.bottom), sides: [Math.round(r.left), Math.round(innerWidth - r.right)] }; });
  assert(bar.fixed === 'fixed' && bar.bottom === 14 && bar.h === 58 && bar.ico === 'block' && bar.dot === 'absolute' && bar.round && bar.inside === 5 && bar.sides[0] === 8 && bar.sides[1] === 8,
    'sur téléphone, les vues en bas, à 8px des bords, icône au-dessus du nom, les coins d’un bouton ' + JSON.stringify(bar));
  await p.addStyleTag({ content: ':root { --safe-bottom: 34px; }' });
  const low = await p.evaluate(() => { const r = document.querySelector('.tabs.is-bar').getBoundingClientRect();
    ds.toast({ type: 'info', text: 'Bonjour' }); const m = document.querySelector('.toasts').getBoundingClientRect();
    return { bottom: Math.round(innerHeight - r.bottom), gap: Math.round(r.top - m.bottom), room: parseFloat(getComputedStyle(document.body).paddingBottom) - (innerHeight - r.top) }; });
  await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove()));
  await p.addStyleTag({ content: ':root { --safe-bottom: 0px; }' });
  assert(low.bottom === 34 && low.gap === 12 && low.room >= 24, 'avec la barre d’accueil d’un iPhone : la barre à 34px du bord, le message 12px au-dessus, le bas de la page dégagé ' + JSON.stringify(low));
  await p.evaluate(() => { document.body.style.minHeight = '4000px'; window.scrollTo(0, 1500); });
  await p.waitForFunction(() => Math.round(scrollY) === 1500);
  await p.evaluate(() => document.querySelectorAll('.tabs.is-bar button')[1].click());
  await still(p);
  const other = await p.evaluate(() => Math.round(scrollY));
  await p.evaluate(() => document.querySelector('.tabs.is-bar [aria-selected="true"]').click());
  await p.waitForFunction(() => scrollY === 0, null, { timeout: 3000 }).catch(() => {});
  const top = await p.evaluate(() => { const y = Math.round(scrollY); document.body.style.minHeight = ''; window.scrollTo(0, 0); return y; });
  assert(other === 1500 && top === 0, 'sur téléphone, un tap sur la vue déjà ouverte remonte en haut de la page, pas sur une autre ' + JSON.stringify([other, top]));
  // the header's wheel turns only while it is seen: hidden, it turned on and held Bank's test waiting for the page's
  // animations (9.0.10)
  const turns = () => p.evaluate(() => ({ wheel: document.querySelector('header.top .busy .spin').getAnimations().map(a => a.effect.getComputedTiming().iterations + ' ' + a.playState).join() || 'none',
    endless: document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity).length }));
  const T = { rest: await turns() };
  await p.evaluate(() => ds.busy.start('Lecture des banques…', { expected: 400 }));
  T.loading = await turns();
  T.angle = await p.evaluate(async () => { const s = document.querySelector('header.top .busy .spin'), at = () => getComputedStyle(s).transform; const a = at(); await new Promise(ok => setTimeout(ok, 150)); return a !== at(); });
  const b1 = await p.evaluate(() => ({ on: ds.busy.active(), seen: getComputedStyle(document.querySelector('.busy')).visibility, bt: document.querySelector('.busy .busy-text').textContent }));
  await p.waitForTimeout(700);
  const b2 = await p.evaluate(() => ({ pc: parseInt(document.querySelector('.busy .busy-share').textContent), boot: document.getElementById('boot-pc').textContent }));
  await p.evaluate(() => ds.busy.pct(10));
  const b3 = await p.evaluate(() => parseInt(document.querySelector('.busy .busy-share').textContent));
  await p.evaluate(() => ds.busy.done());
  await p.waitForFunction(() => !ds.busy.active() && document.querySelector('header.top').classList.contains('is-loaded') && !document.querySelector('.busy .busy-share').textContent, null, { timeout: 3000 }).catch(() => {});
  const b4 = await p.evaluate(() => ({ on: ds.busy.active(), done: document.querySelector('header.top').classList.contains('is-loaded'), pc: document.querySelector('.busy .busy-share').textContent }));
  T.loaded = await turns();
  T.tick = await p.evaluate(() => { const t = document.querySelector('header.top'), ok = t.querySelector('.busy .busy-ok'), cs = getComputedStyle(ok);
    const names = t.querySelector('.busy').getAnimations({ subtree: true }).map(a => a.animationName);
    return [cs.display, getComputedStyle(t.querySelector('.busy .spin')).display, names.includes('okdraw') && names.includes('okfade'), getComputedStyle(t.querySelector('.busy')).visibility].join(); });
  assert(b1.on && b1.seen === 'visible' && b1.bt === 'Lecture des banques…' && b2.pc > 10 && b2.boot === b2.pc + '%' && b3 >= b2.pc && !b4.on && b4.done && b4.pc === '',
    'la roue de l’en-tête : visible, le pourcentage monte seul et ne recule jamais, puis la coche ' + JSON.stringify([b1, b2, b3, b4]));
  await p.waitForTimeout(2100);
  const even = await p.evaluate(async () => {
    const pc = () => parseInt(document.querySelector('.busy .busy-share').textContent), wait = ms => new Promise(r => setTimeout(r, ms)), a = [], b = [];
    ds.busy.start('Lecture', { expected: 2000 });
    for (let i = 0; i < 8; i++) { await wait(200); a.push(pc()); }
    ds.busy.done(false);
    ds.busy.start('Lecture', { expected: 2000 });
    for (let i = 0; i < 10; i++) { await wait(200); if (i === 2) ds.busy.pct(50); b.push(pc()); }
    ds.busy.done(false);
    const steps = x => x.slice(1).map((v, i) => v - x[i]);
    return { a, b, sa: steps(a), sb: steps(b) };
  });
  const climbing = even.sb.filter((d, i) => even.b[i + 1] < 99);
  const flat = even.sa.every(d => d >= 7 && d <= 12), gentle = climbing.length >= 4 && climbing.every(d => d >= 0 && d <= 20) && climbing.slice(1).every((d, i) => Math.abs(d - climbing[i]) <= 4);
  assert(flat && gentle, 'le pourcentage monte à vitesse régulière, et l’avance des sources lues la corrige en douceur ' + JSON.stringify(even));
  await p.waitForTimeout(2100);
  // a loading that fails says so (« il a fait de 0 à 12 % et a disparu », 7.5.0)
  await p.evaluate(() => { ds.busy.start('Lecture des banques…', { expected: 3000 }); });
  await p.waitForTimeout(300);
  await p.evaluate(() => ds.busy.fail());
  T.failed = await turns();
  const bf = await p.evaluate(() => { const top = document.querySelector('header.top'), share = top.querySelector('.busy .busy-share'), probe = document.createElement('i');
    probe.style.color = 'var(--bad)'; top.append(probe); const bad = getComputedStyle(probe).color; probe.remove();
    return { failed: top.classList.contains('is-failed'), on: ds.busy.active(), seen: getComputedStyle(top.querySelector('.busy')).visibility, word: share.textContent,
      red: getComputedStyle(share).color === bad, heard: top.querySelector('.busy .busy-text').textContent }; });
  await p.waitForTimeout(4200);
  const bf2 = await p.evaluate(() => ({ failed: document.querySelector('header.top').classList.contains('is-failed'), word: document.querySelector('.busy .busy-share').textContent }));
  T.after = await turns();
  assert(bf.failed && !bf.on && bf.seen === 'visible' && bf.word === 'Échec' && bf.red && bf.heard === 'Échec' && !bf2.failed && bf2.word === '',
    'ds.busy.fail : un chargement qui échoue le dit, « Échec » en rouge à la place du pourcentage, quatre secondes ' + JSON.stringify([bf, bf2]));
  assert(T.rest.wheel === 'none' && T.rest.endless === 0 && T.loading.wheel === 'Infinity running' && T.angle && T.loaded.wheel === 'none' && T.failed.wheel === 'none'
    && T.after.wheel === 'none' && T.after.endless === 0 && T.tick === 'grid,none,true,visible',
    'la roue de l’en-tête ne tourne que pendant le chargement : immobile au repos, cachée, et aucune animation sans fin dans la page ; elle tourne pendant .is-loading ; la coche de .is-loaded et l’échec inchangés (9.0.10) ' + JSON.stringify(T));
  await p.evaluate(() => { ds.busy.start('Analyse', { expected: 400 }); ds.busy.say('calcul…'); ds.busy.pct(80); });
  await p.waitForTimeout(400);
  const w1 = await p.evaluate(() => [document.querySelector('.busy .busy-share').textContent, document.getElementById('boot-pc').textContent]);
  await p.evaluate(() => ds.busy.done());
  await p.waitForFunction(() => !ds.busy.active() && document.querySelector('header.top').classList.contains('is-loaded'), null, { timeout: 3000 }).catch(() => {});
  const w2 = await p.evaluate(() => [ds.busy.active(), document.querySelector('header.top').classList.contains('is-loaded')]);
  assert(w1[0] === 'calcul…' && w1[1] === 'calcul…' && !w2[0] && w2[1], 'un mot à la place du pourcentage (« calcul… ») reste jusqu’à la fin, puis la coche ' + JSON.stringify([w1, w2]));
  const told = await p.evaluate(async () => {
    window.fails = 1;
    const o = { name: 'BoursoBank', text: 'la banque n’a pas répondu.', retry: () => Promise.resolve(), check: () => (fails-- > 0 ? 'Elle ne répond toujours pas.' : null) };
    const first = !!ds.trouble('bourso', o), again = !!ds.trouble('bourso', o);
    const text = () => [...document.querySelectorAll('.toast')].map(t => t.querySelector('.txt').textContent);
    const out = { first, again, shown: text() };
    document.querySelector('.toast.is-bad .act').click();
    await new Promise(r => setTimeout(r, 50));
    out.still = text();
    document.querySelector('.toast.is-bad .act').click();
    await new Promise(r => setTimeout(r, 50));
    out.back = text();
    out.afterOk = !!ds.trouble('bourso', o);
    return out;
  });
  console.log('      ' + JSON.stringify(told));
  assert(told.first && !told.again && told.shown.includes('BoursoBank : la banque n’a pas répondu.') && told.still.includes('BoursoBank : toujours impossible. Elle ne répond toujours pas.')
    && told.back.includes('BoursoBank : à jour') && told.afterOk, 'une source en panne : dite une fois, « Réessayer », puis « toujours impossible » ou « à jour »');
  const shell = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'boot'; document.body.append(d); const s = getComputedStyle(d).display; d.remove();
    return { boot: s, gutter: getComputedStyle(document.documentElement).scrollbarGutter }; });
  assert(shell.boot === 'grid' && shell.gutter === 'stable', 'le premier chargement au milieu, la place de la barre de défilement gardée ' + JSON.stringify(shell));
  const st = await p.evaluate(() => { const d = document.querySelector('#footer details.status'); return { rows: d.querySelectorAll('li').length, late: d.querySelectorAll('li.is-late').length, dot: !!d.querySelector('.status-dot.is-mid'), sd: d.querySelector('li.is-late .status-detail').textContent, link: d.querySelector('li.status-link a').getAttribute('href'), open: d.open }; });
  assert(st.rows === 3 && st.late === 1 && st.dot && st.sd === 'Compte joint : refusé' && st.link === '/settings' && !st.open, 'la liste des sources : lignes, retard, détail, lien');
  await p.evaluate(() => { document.querySelector('#footer details').open = true; });
  await still(p);
  await p.reload(); await p.waitForFunction(() => window.side);
  assert(await p.evaluate(() => document.querySelector('#footer details').open), 'ouverte, elle le reste au retour');
  // the device in New York: the days are Paris's whatever its zone
  const words = await p.evaluate(() => {
    const now = Date.parse('2026-11-09T21:30:00Z'), real = Date.now; Date.now = () => now;
    const out = [ds.when(now - 3600e3), ds.when(Date.parse('2026-11-08T08:05:00Z')), ds.when(Date.parse('2026-11-01T08:00:00Z')),
      ds.when(Math.round(Date.parse('2026-11-09T05:00:00Z') / 1000)), ds.ago(now - 20e3), ds.ago(now - 180e3), ds.ago(now - 7500e3),
      ds.soon(now + 720e3), ds.soon(Date.parse('2026-11-10T08:04:00Z')), ds.when(null)];
    document.documentElement.lang = 'en'; out.push(ds.when(now - 3600e3), ds.ago(now - 180e3)); document.documentElement.lang = 'fr';
    Date.now = real; return out;
  });
  console.log('     ', words.join(' | '));
  assert(JSON.stringify(words) === JSON.stringify(["aujourd'hui à 21h30", "hier à 9h05", "le 1er nov. à 9h00", "aujourd'hui à 6h00", "à l’instant",
    "il y a 3 min", "il y a 2 h 5 min", "dans 12 min", "demain à 9h04", "jamais", "today at 21:30", "3 min ago"]), 'les heures en mots, à l’heure de Paris');
  // split first, it wrote « 1h00 » in the half-minute after the hour and « 1h60 » in the one before the next (8.5.1)
  const spans = await p.evaluate(() => {
    const now = Date.parse('2026-11-09T21:30:00Z'), real = Date.now; Date.now = () => now;
    const s = (m, sec) => (m * 60 + (sec || 0)) * 1e3;
    const ago = [[59, 29], [59, 31], [60], [60, 29], [60, 31], [89, 29], [89, 59], [90, 29], [119, 29], [119, 45], [120, 29], [125], [359, 29], [359, 31]].map(x => ds.ago(now - s(x[0], x[1])));
    const soon = [[59, 29], [59, 31], [60, 29]].map(x => ds.soon(now + s(x[0], x[1])));
    const since = [[59, 31], [60, 29], [89, 59], [119, 45], [359, 31]].map(x => ds.since(now - s(x[0], x[1])));
    document.documentElement.lang = 'en'; const en = [ds.ago(now - s(89, 59)), ds.ago(now - s(60))]; document.documentElement.lang = 'fr';
    Date.now = real; return { ago, soon, since, en };
  });
  assert(JSON.stringify(spans) === JSON.stringify({ ago: ['il y a 59 min', 'il y a 1 h', 'il y a 1 h', 'il y a 1 h', 'il y a 1 h 1 min', 'il y a 1 h 29 min', 'il y a 1 h 30 min',
      'il y a 1 h 30 min', 'il y a 1 h 59 min', 'il y a 2 h', 'il y a 2 h', 'il y a 2 h 5 min', 'il y a 5 h 59 min', "aujourd'hui à 16h30"],
    soon: ['dans 59 min', 'aujourd\'hui à 23h29', 'aujourd\'hui à 23h30'], since: ['1 h', '1 h', '1 h 30 min', '2 h', null], en: ['1 h 30 min ago', '1 h ago'] }),
    'un temps arrondi à la minute avant d’être coupé en heures : « il y a 1 h », « il y a 1 h 30 min », jamais « 1h00 » ni « 1h60 » ' + JSON.stringify(spans));
  const longWords = await p.evaluate(() => {
    const now = Date.parse('2026-11-09T21:30:00Z'), real = Date.now; Date.now = () => now;
    const out = [ds.when(Date.parse('2026-11-01T05:05:00Z'), 'long'), ds.when(Date.parse('2027-01-03T05:05:00Z'), 'long'), ds.when(now - 3600e3, 'long'),
      ds.ago(Date.parse('2026-10-30T14:02:00Z'), 'long'), ds.ago(now - 180e3, 'long'), ds.soon(Date.parse('2026-11-20T05:05:00Z'), 'long'), ds.ago(Date.parse('2026-10-30T14:02:00Z')),
    ];
    document.documentElement.lang = 'en'; out.push(ds.when(Date.parse('2026-11-01T05:05:00Z'), 'long')); document.documentElement.lang = 'fr';
    Date.now = real; out.push(ds.date(ds.day.add(ds.day.today(), 8), 'relative')); return out;
  });
  assert(JSON.stringify(longWords) === JSON.stringify(['le 1er novembre à 6h05', 'le 3 janvier 2027 à 6h05', "aujourd'hui à 21h30", 'le 30 octobre à 15h02', 'il y a 3 min',
    'le 20 novembre à 6h05', 'le 30 oct. à 15h02', 'on 1 November at 6:05', 'dans 8 jours']), 'les dates en mots, en entier pour une page de réglages ' + JSON.stringify(longWords));
  const figures = await p.evaluate(() => [ds.date('2026-11-09'), ds.date('2026-11-01', 'weekday'), ds.date('2026-11', 'month'), ds.date('2026-11-09', 'short'),
    ds.date(Date.parse('2026-11-09T23:30:00Z')), ds.number(1061499.82, 2), ds.money(-1234.5), ds.money(12, { signed: true, decimals: 0 }),
    ds.money(12, { currency: 'USD' }), ds.money(null)]);
  console.log('     ', figures.join(' | '));
  assert(JSON.stringify(figures) === JSON.stringify(['9 novembre 2026', 'dimanche 1er novembre', 'novembre 2026', '09/11/26', '10 novembre 2026',
    '1\u00a0061\u00a0499,82', '−1\u00a0234,50€', '+12€', '12,00\u00a0USD', '—']), 'dates et nombres, avec l’espace que les polices dessinent');
  const asked = await p.evaluate(async () => {
    const out = [(await ds.api('GET', '/api/echo')).header];
    for (const u of ['/api/refused', '/api/studio-refused']) { try { await ds.api('GET', u); } catch (e) { out.push(e.message); } }
    return out;
  });
  assert(JSON.stringify(asked) === JSON.stringify(['1', 'Refusé par le serveur', 'Notion a répondu 502']), 'ds.api : l’en-tête de l’appli, les erreurs des deux serveurs');
  await p.setViewportSize({ width: 1280, height: 900 });
  const jobs = await p.evaluate(() => ({ blocks: document.querySelectorAll('#jobs .job').length, run: document.querySelectorAll('#jobs [data-job="run"]').length,
    bad: !!document.querySelector('#job-claude .job-sum.is-bad'), dot: document.querySelector('#job-banks .sync-dot').className }));
  assert(jobs.blocks === 2 && jobs.run === 1 && jobs.bad && jobs.dot === 'sync-dot is-good', 'les synchros : un bloc par tâche, « Lancer » seulement où il sert');
  await p.locator('#job-banks [data-job="journal"]').click();
  await p.waitForFunction(() => document.querySelectorAll('#job-banks .logs .log-line').length >= 2);
  await p.waitForFunction(() => document.querySelectorAll('#job-banks .logs .log-line').length >= 4, null, { timeout: 8000 });
  const log = await p.evaluate(() => ({ lines: document.querySelectorAll('#job-banks .log-line').length, bad: document.querySelectorAll('#job-banks .log-line.is-bad').length,
    warn: document.querySelectorAll('#job-banks .log-line.is-mid').length, link: document.querySelector('#job-banks .loghead a').href }));
  assert(log.lines >= 4 && log.bad === 1 && log.warn >= 2 && log.link === 'https://dashboard.render.com/', 'le journal s’ouvre, se complète toutes les 2 s, colore les erreurs');
  await p.evaluate(() => drawJobs(true));
  assert(await p.evaluate(() => document.querySelectorAll('#job-banks .log-line').length >= 4 && document.querySelector('#job-banks [data-job="run"]').disabled), 'redessiné, le journal reste ouvert et « Lancer » attend la fin');
  await p.evaluate(() => drawJobs(false));
  await p.locator('#job-banks [data-job="run"]').click();
  await p.waitForFunction(() => runs.length >= 2, null, { timeout: 3000 }).catch(() => {});
  assert(await p.evaluate(() => JSON.stringify(runs)) === '["banks","reload"]', '« Lancer » lance la tâche, puis la page relit son état');
  await p.evaluate(() => ds.jobs.open('claude'));
  const opened = await p.evaluate(() => [document.querySelector('#job-claude [data-job="journal"]').getAttribute('aria-expanded'), !!document.querySelector('#job-claude .logs')]);
  await p.evaluate(() => drawJobs(false));
  assert(opened[0] === 'true' && opened[1] && !!(await p.evaluate(() => document.querySelector('#job-claude .logs'))), 'ds.jobs.open ouvre le journal d’une tâche, qui reste ouvert redessiné');
  await p.waitForFunction(() => document.querySelectorAll('#job-claude .log-run').length === 2);
  const parts = await p.evaluate(() => {
    const runs = [...document.querySelectorAll('#job-claude .log-run')], cells = l => [...l.children].map(c => c.textContent);
    return { open: runs.map(r => r.open), heads: runs.map(r => r.querySelector('.log-run-head').textContent),
      lines: [...runs[0].querySelectorAll('.log-line')].map(cells), tones: [...runs[0].querySelectorAll('.log-line')].map(l => l.className),
      dot: runs[0].querySelector('.log-run-head .sync-dot').className };
  });
  assert(JSON.stringify(parts.open) === '[true,false]' && /Lancé à la main · tous les comptes/.test(parts.heads[0]) && /en 1 min 50 s · 12 opérations ajoutées · 1 erreur · 1 attention/.test(parts.heads[0])
    && /Horloge/.test(parts.heads[1]) && /en 25 s · rien de changé/.test(parts.heads[1]) && parts.dot === 'sync-dot is-bad',
    'ds.jobs, le journal en morceaux : un bloc par passage, le dernier ouvert en haut, ce qui l’a lancé, sa durée, ses erreurs ' + JSON.stringify(parts.heads));
  assert(JSON.stringify(parts.lines.map(l => l.slice(1))) === JSON.stringify([['Info', 'BoursoBank · Compte courant12 opérations lues', '14 s'],
    ['Attention', 'Fortuneo · PEALignes du placement non lues : une colonne attendue manque', ''], ['Erreur', 'RevolutRevolut ne répond pas : nouvel essai à 12h', '1 min 2 s']])
    && /^\d\d:\d\d:\d\d$/.test(parts.lines[0][0])
    && JSON.stringify(parts.tones) === '["log-line","log-line is-mid","log-line is-bad"]',
    'ds.jobs, une ligne en colonnes : l’heure, le niveau en mot, le « où », le message, la durée ; le détail caché ' + JSON.stringify(parts.lines));
  await p.locator('#job-claude .log-show label').nth(1).click();
  const issues = await p.evaluate(() => [document.querySelectorAll('#job-claude .log-run').length, [...document.querySelectorAll('#job-claude .log-level')].map(l => l.textContent).join()]);
  await p.locator('#job-claude .log-show label').nth(2).click();
  const detail = await p.evaluate(() => [...document.querySelectorAll('#job-claude .log-run[open] .log-level')].map(l => l.textContent).join());
  await p.locator('#job-claude .log-show label').nth(0).click();
  assert(JSON.stringify(issues) === '[1,"Attention,Erreur"]' && detail === 'Info,Détail,Attention,Erreur',
    '« Soucis » ne garde que les passages et les lignes en attention ou en erreur, « Détail » montre tout ' + JSON.stringify([issues, detail]));
  const sj = await p.evaluate(async () => {
    const box = document.createElement('div'); box.className = 'settings'; document.body.append(box);
    const sent = [], tick = () => new Promise(ok => setTimeout(ok, 40)), $ = s => box.querySelector(s);
    let refuse = false, every = 5;
    const draw = () => ds.jobs(box, [{ key: 'kb-notion', label: 'Notion', state: true, when: 'Toutes les 5 min', run: () => Promise.resolve(),
        settings: [{ key: 'every', label: 'Passage toutes les', value: every, default: 5, min: 1, max: 60, unit: 'min' }],
        advanced: [{ key: 'rows', label: 'Fiches lues au plus', value: 1000, default: 1000, min: 100, max: 100000, unit: ['fiche', 'fiches'] }],
        save: e => { sent.push(e); if (refuse) return Promise.reject(new Error('Refusé par le serveur')); if (e.every) every = +e.every; return Promise.resolve(); } },
      { key: 'kb-plain', label: 'Relais', state: null, save: () => Promise.resolve() }]);
    draw();
    const out = { buttons: [...box.querySelectorAll('#job-kb-notion .btns .btn')].map(b => b.getAttribute('data-job')).join(), plain: box.querySelectorAll('#job-kb-plain [data-job="settings"]').length };
    const btn = $('#job-kb-notion [data-job="settings"]'); btn.focus(); btn.click(); await tick();
    const b2 = $('#job-kb-notion [data-job="settings"]');
    out.open = [b2.getAttribute('aria-expanded'), b2.classList.contains('is-act'), document.activeElement === b2, !!$('#job-kb-notion > form.job-settings#job-kb-notion-settings'),
      $('#job-kb-notion .job-settings-more').open, $('#job-kb-notion .job-settings-more > summary').textContent];
    out.help = [...box.querySelectorAll('#job-kb-notion .def')].map(d => d.textContent);
    const f = $('#job-kb-notion-every'); f.focus(); f.value = '10'; f.dispatchEvent(new Event('input'));
    out.typed = [$('#job-kb-notion-settings .msg').textContent, $('#job-kb-notion-settings [type=submit]').disabled];
    draw(); await tick();
    out.kept = [$('#job-kb-notion-every').value, document.activeElement && document.activeElement.id];
    const form = $('#job-kb-notion-settings');
    $('#job-kb-notion-settings [type=submit]').click(); await tick();
    out.saved = [JSON.stringify(sent), $('#job-kb-notion-settings .msg').textContent, $('#job-kb-notion-settings .msg').className, $('#job-kb-notion-every').classList.contains('is-changed'), $('#job-kb-notion-settings [type=submit]').disabled];
    draw(); await tick();
    out.again = [$('#job-kb-notion-settings') === form, $('#job-kb-notion-settings .msg').textContent, $('#job-kb-notion-every').value];
    refuse = true; const g = $('#job-kb-notion-rows'); g.value = '500'; g.dispatchEvent(new Event('input'));
    $('#job-kb-notion-settings [type=submit]').click(); await tick();
    out.refused = [$('#job-kb-notion-settings .msg').textContent, $('#job-kb-notion-settings .msg').className, $('#job-kb-notion-settings [type=submit]').disabled];
    $('#job-kb-notion [data-job="settings"]').click(); await tick();
    out.closed = !$('#job-kb-notion-settings');
    box.remove(); return out;
  });
  assert(JSON.stringify(sj) === JSON.stringify({ buttons: 'settings,journal,run', plain: 0, open: ['true', true, true, true, false, 'Avancé'],
      help: ['Par défaut 5 min, entre 1 et 60 min.', 'Par défaut 1\u00a0000 fiches, entre 100 et 100\u00a0000 fiches.'], typed: ['1 réglage modifié, pas encore enregistré.', false],
      kept: ['10', 'job-kb-notion-every'], saved: ['[{"every":"10"}]', 'Enregistré.', 'msg is-good', false, true], again: [true, 'Enregistré.', '10'],
      refused: ['Refusé par le serveur', 'msg is-bad', false], closed: true }),
    'ds.jobs, les réglages d’une synchro : « Réglages » avant « Journal », ouverts sous elle, gardés et le focus aussi quand on redessine, enregistrés par la synchro ' + JSON.stringify(sj));
  const lj = await p.evaluate(async () => {
    const box = document.createElement('div'); box.className = 'settings'; document.body.append(box);
    ds.jobs(box, [{ key: 'kb-nets', label: 'Réseaux', state: true, when: 'Toutes les 20 min', save: () => Promise.resolve(),
        parts: [{ key: 'ig', name: 'Instagram', every: 'toutes les 20 min', when: 'dernière lecture il y a 3 min', state: true },
          { key: 'x', name: 'X', every: 'toutes les heures', when: 'dernière lecture il y a 12 min', state: true }],
        settings: [{ part: 'ig', key: 'ig-every', label: 'Toutes les', value: 20, default: 20, min: 5, max: 240, unit: 'min' },
          { part: 'ig', key: 'ig-days', label: 'Vues relues pour les posts de moins de', value: 30, default: 30, min: 1, max: 365, unit: ['jour', 'jours'] },
          { part: 'x', key: 'x-every', label: 'Toutes les', value: 60, default: 20, min: 5, max: 240, unit: 'min' }] },
      { key: 'kb-one', label: 'Notion', state: true, when: 'Toutes les 5 min' }]);
    box.querySelector('#job-kb-nets [data-job="settings"]').click();
    await new Promise(ok => setTimeout(ok, 40));
    const out = { when: box.querySelectorAll('#job-kb-nets .when').length, one: box.querySelector('#job-kb-one .when').textContent,
      lines: [...box.querySelectorAll('#job-kb-nets .job-part-name')].map(x => x.textContent),
      groups: [...box.querySelectorAll('#job-kb-nets-settings .group')].map(g => [g.querySelector('h3').textContent].concat([...g.querySelectorAll('label')].map(l => l.textContent)).join(' / ')) };
    box.remove(); return out;
  });
  assert(JSON.stringify(lj) === JSON.stringify({ when: 0, one: 'Toutes les 5 min', lines: ['Instagram · toutes les 20 min', 'X · toutes les heures'],
      groups: ['Instagram / Toutes les / Vues relues pour les posts de moins de', 'X / Toutes les'] }),
    'ds.jobs, une synchro de plusieurs lignes : pas de ligne de rythme, chaque ligne dit le sien, ses réglages sous le nom de leur ligne ' + JSON.stringify(lj));
  await p.setViewportSize({ width: 375, height: 812 });
  const calls = await p.evaluate(async () => {
    const out = {};
    const t0 = Date.now(); out.flaky = (await ds.api('GET', '/api/flaky')).ok; out.waited = Date.now() - t0;
    const meta = (n, c) => { const m = document.createElement('meta'); m.name = n; m.content = c; document.head.append(m); return m; };
    const m1 = meta('_csrf', 'jeton-42'), m2 = meta('_csrf_header', 'X-XSRF-TOKEN');
    out.csrf = (await ds.api('POST', '/api/csrf', { a: 1 })).token;
    out.csrfGet = (await ds.api('GET', '/api/csrf')).token;
    m1.remove(); m2.remove();
    try { await ds.api('GET', '/api/studio-refused'); } catch (e) { out.code = e.code; out.status = e.status; out.msg = e.message; }
    return out;
  });
  assert(calls.flaky === 2 && calls.waited >= 2900 && calls.csrf === 'jeton-42' && calls.csrfGet === null && calls.code === 'tool_error' && calls.status === 400
    && calls.msg === 'Notion a répondu 502', 'ds.api : un nouvel essai pendant un redémarrage, le jeton de Spring, err.status et err.code ' + JSON.stringify(calls));
  const calls240 = await p.evaluate(async () => {
    const out = {};
    const t0 = Date.now();
    try { await ds.api('GET', '/api/app-502'); } catch (e) { out.app = [e.code, e.status, e.message, Date.now() - t0 < 1500]; }
    const fd = new FormData(); fd.append('file', new Blob(['0123456789'], { type: 'image/jpeg' }), 'a.jpg');
    out.form = (await ds.api('POST', '/api/upload', fd)).type;
    const steps = [];
    const up = await ds.api('POST', '/api/upload', new Blob(['x'.repeat(200000)]), { progress: (a, b) => steps.push([a, b]) });
    out.progress = [up.bytes, steps.length > 0, steps.length ? steps[steps.length - 1][0] === steps[steps.length - 1][1] : false];
    out.params = (await ds.api('POST', '/api/upload', new URLSearchParams({ a: 1 }))).type;
    out.json = (await ds.api('POST', '/api/upload', { a: 1 })).type;
    try { await ds.api('POST', '/api/locked', null, { keepalive: true }); } catch (e) { out.locked = [e.status, e.code, e.message, e.body && e.body.reason]; }
    out.figures = [ds.number(12.5, { min: 0, max: 2 }), ds.number(12.25, { min: 0, max: 2 }), ds.number(-3, { signed: true }), ds.number(3, { signed: true }),
      ds.money(1.23456, { min: 2, max: 4 }), ds.money(1.2, { min: 2, max: 4 }), ds.money(2499.6, { decimals: 0 }), ds.percent(0.1234, { decimals: 2, signed: true }),
      ds.percent(-0.05), ds.percent(0.5), ds.time('2026-11-09T08:05:00Z'), ds.time('2026-11-09T08:05:00Z', { pad: true }), ds.time(''), ds.time('nope'),
      ds.day.hour(new Date('2026-11-09T22:30:00Z'))];
    return out;
  });
  console.log('     ', JSON.stringify(calls240));
  assert(JSON.stringify(calls240.app) === JSON.stringify(['tool_error', 502, 'Notion ne répond pas', true]) && calls240.form === 'multipart/form-data'
    && calls240.progress[0] === 200000 && calls240.progress[1] && calls240.progress[2] && calls240.params === 'application/x-www-form-urlencoded'
    && calls240.json === 'application/json' && JSON.stringify(calls240.locked) === JSON.stringify([409, 'locked', 'La sélection est terminée', 'locked']),
    'ds.api : l’erreur JSON d’une appli n’est pas un redémarrage, un formulaire et un fichier tels quels, l’envoi suivi, le refus gardé entier');
  assert(JSON.stringify(calls240.figures) === JSON.stringify(['12,5', '12,25', '−3', '+3', '1,2346€', '1,20€', '2\u00a0500€', '+12,34\u00a0%', '−5\u00a0%', '50\u00a0%',
    '9h05', '09h05', '', '—', 23]), 'ds.number et ds.money avec {min, max, signed}, ds.percent, ds.time, ds.day.hour');
  const etag = await p.evaluate(async () => {
    const a = [(await ds.api('GET', '/api/etag?a')).v, (await ds.api('GET', '/api/etag?a')).v];
    const b = [(await ds.api('GET', '/api/etag?b', null, { cache: 'default' })).v, (await ds.api('GET', '/api/etag?b', null, { cache: 'default' })).v];
    return a.concat(b);
  });
  assert(JSON.stringify(etag) === '[1,1,1,1]' && JSON.stringify(etagSeen) === JSON.stringify([null, null, null, 'W/"v1"']),
    'ds.api {cache: "default"} : une lecture inchangée revient en 304 avec son ETag, sans l’option rien n’est gardé ' + JSON.stringify(etagSeen));
  const iconButtons = await p.evaluate(() => {
    const out = [], holder = document.createElement('div');
    holder.innerHTML = ['atelier', 'vitrine'].map(t => `<div data-theme="${t}" class="sq">` +
      `<button class="btn is-icon" type="button" aria-label="a"><svg class="ico" aria-hidden="true"><use href="#i-pen"/></svg></button>` +
      `<button class="btn is-icon is-small" type="button" aria-label="b"><svg class="ico" aria-hidden="true"><use href="#i-pen"/></svg></button>` +
      `<div class="sheet-panel"><button class="sheet-close" type="button" aria-label="c"><svg class="ico" aria-hidden="true"><use href="#i-close"/></svg></button></div>` +
      `<div class="sidehead">Filtres<button type="button" aria-label="d"><svg class="ico" aria-hidden="true"><use href="#i-close"/></svg></button></div></div>`).join('');
    document.body.appendChild(holder);
    const t = ds.toast({ type: 'good', text: 'Carré', duration: 0 });
    holder.querySelectorAll('.sq button').forEach(b => out.push(b));
    out.push(t.el.querySelector('.toast-close'));
    const r = out.map(b => { const a = b.getBoundingClientRect(), i = b.querySelector('svg').getBoundingClientRect();
      return { w: a.width, h: a.height, dx: Math.abs(a.left + a.width / 2 - i.left - i.width / 2), dy: Math.abs(a.top + a.height / 2 - i.top - i.height / 2), text: b.textContent.trim() }; });
    t.close(); holder.remove();
    return r;
  });
  assert(iconButtons.every(s => Math.abs(s.w - s.h) < 0.5 && s.w > 0 && s.dx < 0.6 && s.dy < 0.6 && !s.text),
    'un bouton fait d’une icône est carré dans les deux thèmes (petit ou non), son icône au milieu ; les croix sont celles des icônes ' + JSON.stringify(iconButtons));
  const atelier = iconButtons.slice(0, 4).map(s => s.w);
  assert(atelier.every(w => w === 34),
    'Atelier : une seule taille de bouton icône, celle de tout bouton (34) ' + JSON.stringify(atelier));
  const boxed = await p.evaluate(async () => {
    const a = ds.confirm({ title: 'Nom', value: 'Le G5', check: { label: 'Seulement cette opération' } });
    const label = document.querySelector('.dialog-check').textContent; document.querySelector('.dialog-check input').click(); document.querySelector('.dialog-ok').click();
    const b = ds.confirm({ title: 'Nom', value: 'Le G5', check: { label: 'Seulement cette opération' } }); document.querySelector('.dialog-no').click();
    const c = ds.confirm({ title: 'Sûr ?', check: { label: 'Toujours', checked: true } }); document.querySelector('.dialog-ok').click();
    return [label, await a, await b, await c];
  });
  assert(JSON.stringify(boxed) === '["Seulement cette opération",{"value":"Le G5","checked":true},false,{"value":true,"checked":true}]',
    'ds.confirm {check} : une case sous le champ, la réponse la dit ' + JSON.stringify(boxed));
  const picked = await p.evaluate(() => {
    const h = document.createElement('div'), got = []; document.body.appendChild(h);
    const pk = ds.picker(h, [{ value: 'a', label: 'Bar' }, { value: 'b', label: 'Restaurant' }], { check: { label: 'Seulement cette opération' }, onPick: (x, how) => got.push([x.value, how.checked]) });
    h.querySelector('.picker-opt').click(); h.querySelector('.picker-check input').click(); h.querySelectorAll('.picker-opt')[1].click();
    const last = h.lastElementChild.classList.contains('picker-check'); h.remove();
    return { got, last, checked: pk.checked() };
  });
  assert(JSON.stringify(picked) === '{"got":[["a",false],["b",true]],"last":true,"checked":true}',
    'ds.picker {check} : une case au pied de la liste, son état suit le choix ' + JSON.stringify(picked));
  const code = await p.evaluate(() => { ds.confirm({ title: 'Code reçu par SMS', value: '', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 6 });
    const i = document.querySelector('.dialog-in'), out = [i.inputMode, i.getAttribute('autocomplete'), i.maxLength]; document.querySelector('.dialog-no').click(); return out; });
  assert(JSON.stringify(code) === '["numeric","one-time-code",6]', 'ds.confirm : un champ pour un code, clavier de chiffres, code proposé par le téléphone');
  const typedFigures = await p.evaluate(() => {
    const typed = (attrs, text) => { const i = document.createElement('input'); Object.entries(attrs).forEach(([k, v]) => i.setAttribute(k, v)); document.body.append(i);
      i.value = text; i.dispatchEvent(new Event('input', { bubbles: true })); const v = i.value; i.remove(); return v; };
    const num = { type: 'text', inputmode: 'numeric' };
    const keep = [typed(num, '6kghghk'), typed(num, '-12'), typed({ ...num, min: '-5' }, '-1-2'), typed({ type: 'text', inputmode: 'decimal' }, '1 250,5€'),
      typed({ type: 'text', inputmode: 'decimal' }, '−3,2'), typed({ type: 'tel' }, '+221 77 abc 12+3'), typed(num, '1'.repeat(40)).length, typed({ ...num, maxlength: '6' }, '12345678'), typed({ type: 'text' }, 'abc')];
    const parse = ['1 250', '1250,5', '1,250.50', '1.250,50', '−12', '', '  ', '1,2,3', '12abc', '1.2.3', '1,25', '1.000', '.5']
      .map(ds.parseNumber).map(x => x === null ? 'null' : Number.isNaN(x) ? 'NaN' : x);
    const f = document.createElement('form');
    f.innerHTML = '<div class="field-group"><input name="a" type="text" inputmode="numeric" min="1" max="100"></div><div class="field-group"><input name="b" type="text" inputmode="decimal" min="0"></div>' +
      '<div class="field-group"><input name="c" type="tel"></div><div class="field-group"><input name="d" required></div><div class="field-group"><input name="e" type="text" inputmode="numeric" max="5" data-error="Cinq au plus."></div>';
    document.body.append(f); const v = ds.validate(f);
    const words = values => { Object.entries(values).forEach(([k, x]) => { f.elements[k].value = x; }); v.check();
      return [...f.querySelectorAll('.field-group')].map(g => (g.querySelector('.field-note.is-bad') || {}).textContent || ''); };
    const said = [words({ a: '150', b: '1,2,3', c: '12 34', d: '   ', e: '9' }), words({ a: '0', b: '12,5', c: '+33 6 12 34 56 78', d: 'x', e: '3' }), words({ a: '1', b: '', c: '', d: 'x', e: '' })];
    f.remove();
    const u = document.createElement('form');
    u.innerHTML = '<div class="field-group"><label class="field-label" for="u-n">Modèles</label><span class="field-with-unit"><input id="u-n" name="n" type="text" inputmode="numeric" min="0"><span class="field-unit">modèles</span></span></div>';
    document.body.append(u); u.elements.n.value = '-'; ds.validate(u).check();
    const under = [u.querySelector('.field-with-unit .field-note') ? 'between' : 'under', (u.querySelector('.field-group > .field-note.is-bad') || {}).textContent || ''];
    u.remove();
    return { keep, parse, said, under };
  });
  assert(JSON.stringify(typedFigures.keep) === JSON.stringify(['6', '12', '-12', '1 250,5', '3,2', '+221 77  123', 15, '123456', 'abc']),
    'un champ de chiffres ne garde que ce qu’il peut tenir : chiffres, moins si min < 0, virgule, téléphone, 15 au plus ' + JSON.stringify(typedFigures.keep));
  assert(JSON.stringify(typedFigures.parse) === JSON.stringify([1250, 1250.5, 1250.5, 1250.5, -12, 'null', 'null', 'NaN', 'NaN', 'NaN', 1.25, 1, 0.5]),
    'ds.parseNumber lit un nombre comme on l’écrit ' + JSON.stringify(typedFigures.parse));
  assert(JSON.stringify(typedFigures.said) === JSON.stringify([['Entre 1 et 100.', 'Saisis un nombre.', 'Saisis un numéro de 6 à 15 chiffres.', 'Ce champ est à remplir.', 'Cinq au plus.'],
    ['Entre 1 et 100.', '', '', '', ''], ['', '', '', '', '']]), 'ds.validate dit ce qui ne va pas dans un chiffre, sous lui ' + JSON.stringify(typedFigures.said));
  assert(JSON.stringify(typedFigures.under) === JSON.stringify(['under', 'Saisis un nombre.']),
    'ds.validate écrit sous un chiffre et son unité, pas entre les deux ' + JSON.stringify(typedFigures.under));
  const refused = await p.evaluate(async () => {
    let answer = 'none';
    ds.confirm({ title: 'Code reçu par SMS', value: '', inputmode: 'numeric', wrong: t => /^\d{4,8}$/.test(t) ? '' : 'Un code de 4 à 8 chiffres' }).then(a => { answer = a; });
    const i = document.querySelector('.dialog-in'), n = document.querySelector('.dialog .field-note'), out = [];
    i.value = '12'; document.querySelector('.dialog-ok').click(); await new Promise(ok => setTimeout(ok, 30));
    out.push(!!document.querySelector('.dialog'), n.hidden, n.textContent, i.getAttribute('aria-invalid'));
    i.value = '12a'; i.dispatchEvent(new Event('input', { bubbles: true })); out.push(i.value, n.hidden);
    i.value = '123456'; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await new Promise(ok => setTimeout(ok, 60));
    out.push(answer);
    return out;
  });
  assert(JSON.stringify(refused) === JSON.stringify([true, false, 'Un code de 4 à 8 chiffres', 'true', '12', true, '123456']),
    'ds.confirm {wrong} : la fenêtre reste ouverte, les mots sous le champ jusqu’à ce qu’il change ' + JSON.stringify(refused));
  const bits = await p.evaluate(() => {
    const out = [ds.compact(9850), ds.compact(57900), ds.compact(578000), ds.compact(1240000), ds.compact(-57900)];
    document.documentElement.lang = 'en'; out.push(ds.compact(57900)); document.documentElement.lang = 'fr';
    let clicked = 0;
    const b = ds.h('button', { class: 'btn', type: 'button', onclick: () => clicked++, disabled: false }, ['Lancer ', ds.ico('play'), null]);
    b.click();
    out.push(b.outerHTML.includes('onclick') ? 'inline' : 'listener', clicked, b.querySelector('svg use').getAttribute('href'));
    return out;
  });
  assert(JSON.stringify(bits) === JSON.stringify(['9\u00a0850', '57,9k', '578k', '1,2M', '-57,9k', '57.9k', 'listener', 1, '#i-play']),
    'ds.compact, ds.h et ds.ico ' + JSON.stringify(bits));
  await p.evaluate(() => { document.querySelector('details[data-fold="test-fold"]').open = true; });
  await still(p);
  await p.reload(); await p.waitForFunction(() => window.side);
  assert(await p.evaluate(() => document.querySelector('details[data-fold="test-fold"]').open), 'une section repliable reste comme on l’a laissée');
  await p.evaluate(() => { side.set(false); location.hash = ''; window.opened = []; window.open = (u) => opened.push(u); });
  await p.locator('#rowbtn').click();
  const r1 = await p.evaluate(() => location.hash);
  await p.locator('#row1 td').first().click();
  const r2 = await p.evaluate(() => location.hash);
  await p.locator('#row1 td').first().click({ modifiers: ['Control'] });
  await p.locator('#row2 td').first().click();
  const r3 = await p.evaluate(() => [location.hash, opened.length]);
  assert(r1 === '' && r2 === '#ligne-1' && r3[0] === '#ligne-1' && r3[1] === 1, 'une ligne s’ouvre d’un clic, pas sur son bouton ; Ctrl ouvre un onglet ' + JSON.stringify([r1, r2, r3]));
  const routed = await p.evaluate(async () => {
    const seen = [];
    ds.route(r => seen.push(r));
    location.hash = 'analyse/patreon-alexis/derniers-membres?compte=hb';
    await new Promise(r => setTimeout(r, 50));
    ds.route.go(['operations'], { compte: 'hb', q: 'super u' });
    const lit = ds.seek('cible');
    return { first: seen[seen.length - 1], now: location.hash, read: ds.route.read(), lit, open: document.querySelector('[data-anchor="cible"]').closest('details').open,
             cls: document.querySelector('[data-anchor="cible"]').classList.contains('is-lit') };
  });
  assert(JSON.stringify(routed.first) === JSON.stringify({ parts: ['analyse', 'patreon-alexis', 'derniers-membres'], query: { compte: 'hb' } })
    && routed.now === '#operations?compte=hb&q=super%20u' && routed.read.query.q === 'super u' && routed.lit && routed.open && routed.cls,
    'ds.route et ds.seek : l’adresse lue et écrite, la cible ouverte et éclairée ' + JSON.stringify(routed));
  await p.evaluate(() => { window.sent = 0; document.getElementById('del').addEventListener('submit', e => { if (e.target.dataset.confirmed) { sent++; e.preventDefault(); } }); });
  await p.locator('#del button').click();
  const askedDel = await p.evaluate(() => [document.querySelector('.dialog-t').textContent, document.querySelector('.dialog-text').textContent, document.querySelector('.dialog-ok').textContent]);
  await p.locator('.dialog-no').click();
  const after1 = await p.evaluate(() => sent);
  await p.locator('#del button').click();
  await p.locator('.dialog-ok').click();
  await p.waitForFunction(() => sent === 1, null, { timeout: 3000 }).catch(() => {});
  const after2 = await p.evaluate(() => [sent, document.querySelector('#del button').classList.contains('is-busy')]);
  await p.locator('#sendbtn').click();
  const busy = await p.evaluate(() => [document.getElementById('sendbtn').classList.contains('is-busy'), document.getElementById('sendbtn').disabled]);
  assert(JSON.stringify(askedDel) === JSON.stringify(['Supprimer ce client ?', 'Cette action est irréversible.', 'Supprimer']) && after1 === 0 && after2[0] === 1 && !after2[1]
    && busy[0] && busy[1], 'un formulaire qui supprime demande d’abord ; un autre montre son bouton occupé ' + JSON.stringify([askedDel, after1, after2, busy]));
  const busyLook = await p.evaluate(() => {
    const probe = name => { const i = document.createElement('i'); i.style.color = 'var(' + name + ')'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
    const bg = name => { const i = document.createElement('i'); i.style.backgroundColor = 'var(' + name + ')'; document.body.append(i); const c = getComputedStyle(i).backgroundColor; i.remove(); return c; };
    const b = document.getElementById('sendbtn'); b.classList.add('is-save'); b.style.transition = 'none';
    const look = () => { const c = getComputedStyle(b); return { filled: c.backgroundColor === bg('--accent'), words: c.color === probe('--on-accent'), turns: getComputedStyle(b, '::after').animationName }; };
    const atelier = look(); document.documentElement.dataset.theme = 'vitrine'; const vitrine = look();
    document.documentElement.dataset.theme = 'atelier'; b.classList.remove('is-save'); b.style.transition = '';
    return { atelier, vitrine };
  });
  assert(busyLook.atelier.filled && busyLook.atelier.words && busyLook.vitrine.filled && busyLook.vitrine.words && busyLook.vitrine.turns === 'spin',
    'un bouton occupé garde ses couleurs : « enregistrer » reste plein, ses mots lisibles, et sa roue tourne ' + JSON.stringify(busyLook));
  const left = await p.evaluate(() => ({ toast: [...document.querySelectorAll('.toast .txt')].some(t => t.textContent === 'Sélection terminée'),
    vh: getComputedStyle(document.getElementById('vh')).width, gc: getComputedStyle(document.getElementById('gc')).display }));
  assert(left.toast && left.vh === '1px' && left.gc === 'grid', 'le message laissé après une redirection, le texte des lecteurs d’écran, la grille de cartes ' + JSON.stringify(left));
  const wheels = await p.evaluate(() => {
    const box = document.createElement('div');
    box.innerHTML = '<div class="toast is-busy"><i class="mark"></i></div><div class="msg"><span class="act"><i class="spin"></i></span></div>'
      + '<header class="top is-loading"><span class="busy"><i class="spin"></i></span></header><div class="boot"><div class="boot-progress"><i class="spin"></i></div></div><i class="spinner"></i>';
    document.body.append(box);
    const still = [];
    for (const theme of ['atelier', 'vitrine']) {
      document.documentElement.dataset.theme = theme;
      for (const sel of ['.toast .mark', '.msg .spin', 'header.top .spin', '.boot-progress .spin', '.spinner']) {
        const c = getComputedStyle(box.querySelector(sel));
        if (c.borderTopColor === c.borderRightColor || c.animationName !== 'spin') still.push(theme + ' ' + sel);
      }
    }
    document.documentElement.dataset.theme = 'atelier'; box.remove();
    return still;
  });
  assert(wheels.length === 0, 'chaque roue montre son quart qui tourne, dans les deux thèmes ' + JSON.stringify(wheels));
  const settingsBar = await p.evaluate(() => {
    document.body.classList.add('settings');
    const box = document.createElement('div'); box.className = 'bar';
    box.innerHTML = '<span class="msg" role="status"></span><button type="submit" class="btn is-save" disabled>Enregistrer</button>';
    document.body.append(box);
    const m = box.querySelector('.msg'), empty = { w: m.getBoundingClientRect().width, h: box.getBoundingClientRect().height };
    m.textContent = '1 réglage modifié, pas encore enregistré.';
    const c = getComputedStyle(m), filled = { h: box.getBoundingClientRect().height, bg: c.backgroundColor, border: c.borderTopWidth, pad: c.paddingTop };
    box.remove(); document.body.classList.remove('settings');
    return { empty, filled };
  });
  assert(settingsBar.empty.w === 0 && settingsBar.filled.h === settingsBar.empty.h && settingsBar.filled.bg === 'rgba(0, 0, 0, 0)' && settingsBar.filled.border === '0px' && settingsBar.filled.pad === '0px',
    'la barre d’une page de réglages : son message est une ligne de texte, invisible vide, sans changer la hauteur une fois écrit ' + JSON.stringify(settingsBar));
  // the form sent above loads this page again in its hidden frame: let it finish first, so that it cannot take what the
  // next check leaves
  await p.waitForFunction(() => { const f = document.querySelector('iframe[name="sink"]'); try { return f.contentWindow.ds && f.contentDocument.readyState === 'complete'; } catch (e) { return false; } });
  await p.evaluate(() => { location.hash = 'analyse/x'; });
  // not waited for in the page: on a busy machine the way to the login page went first and took the page with it
  await p.evaluate(() => { ds.api('GET', '/api/ended').catch(() => {}); });
  await p.waitForURL(/\/login/);
  await p.goto(base + '/checks/behaviours.html');
  await p.waitForFunction(() => window.side);
  assert(await p.evaluate(() => location.hash) === '#analyse/x', 'une session finie mène à la connexion, puis la page rouvre où elle était');
  await p.evaluate(() => { window.asked = ds.confirm({ title: 'Supprimer la règle ?', text: 'Elle ne sera plus appliquée.', ok: 'Supprimer', danger: true }); });
  const inside = [];
  for (let i = 0; i < 5; i++) {
    await p.keyboard.press(i === 4 ? 'Shift+Tab' : 'Tab');
    inside.push(await p.evaluate(() => !!document.activeElement.closest('.dialog')));
  }
  const named = await p.evaluate(() => {
    const d = document.querySelector('.dialog'), t = document.getElementById(d.getAttribute('aria-labelledby')), x = document.getElementById(d.getAttribute('aria-describedby'));
    const behind = [...document.body.children].filter(c => !c.classList.contains('dialog-veil') && !c.classList.contains('toasts') && c.tagName !== 'SCRIPT');
    return { title: t && t.textContent, text: x && x.textContent, inert: behind.every(c => c.inert), toasts: !document.querySelector('.toasts').inert };
  });
  await p.keyboard.press('Escape');
  const after = await p.evaluate(async () => ({ answer: await window.asked, inert: [...document.body.children].some(c => c.inert) }));
  assert(inside.every(Boolean) && named.title === 'Supprimer la règle ?' && named.text === 'Elle ne sera plus appliquée.' && named.inert && named.toasts
    && after.answer === false && !after.inert, 'ds.confirm garde le clavier, rend la page derrière inerte, se nomme et se décrit ' + JSON.stringify([inside, named, after]));
  const ids = await p.evaluate(() => { ds.confirm({ title: 'Un', value: '' }); ds.confirm({ title: 'Deux', value: '' });
    const t = [...document.querySelectorAll('.dialog-t')].map(h => h.id), f = [...document.querySelectorAll('.dialog-in')].map(i => i.getAttribute('aria-labelledby'));
    document.querySelectorAll('.dialog-no').forEach(b => b.click()); return { t, f }; });
  assert(ids.t.length === 2 && ids.t[0] !== ids.t[1] && ids.f[0] === ids.t[0] && ids.f[1] === ids.t[1], 'deux fenêtres ont chacune leur nom, et leur champ porte leur titre ' + JSON.stringify(ids));

  const regions = await p.evaluate(() => [...document.querySelectorAll('.toasts > [aria-live]')].map(r => r.getAttribute('role') + ':' + r.getAttribute('aria-live')).join(' '));
  await p.evaluate(() => { window.held = ds.toast({ type: 'info', text: 'Sélection rouverte', duration: 400, action: { label: 'Annuler', run() {} } }); });
  await p.focus('.toast .act');
  await p.waitForTimeout(800);
  const kept = await p.evaluate(() => ({ there: !!document.querySelector('.toast:not(.is-leaving)'), said: document.querySelector('.toasts [role="status"]').textContent }));
  await p.evaluate(() => document.activeElement.blur());
  await p.waitForTimeout(900);
  const gone = await p.evaluate(() => !document.querySelector('.toast .txt') || ![...document.querySelectorAll('.toast .txt')].some(t => t.textContent === 'Sélection rouverte'));
  assert(regions === 'status:polite alert:assertive' && kept.there && kept.said === 'Sélection rouverte' && gone,
    'une bulle attend sous le clavier, est lue par une ligne qui reste dans la page, puis s’en va ' + JSON.stringify([regions, kept, gone]));
  const fade = await p.evaluate(async () => {
    document.documentElement.dataset.theme = 'vitrine';
    const t = ds.toast({ type: 'good', text: 'Fondu entier' }), el = t.el; t.close();
    const at = ms => new Promise(r => setTimeout(() => r(el.isConnected), ms));
    const mid = await at(220), end = await at(200);
    document.documentElement.dataset.theme = 'atelier';
    return [mid, end];
  });
  assert(fade[0] === true && fade[1] === false, 'en Vitrine, une bulle reste le temps de son fondu (0,3 s), puis s’en va ' + JSON.stringify(fade));

  const unread = await p.evaluate(() => [ds.date('pas une date'), ds.when('pas une date'), ds.ago('pas une date'), ds.soon('pas une date'), ds.date('2026-11-09')]);
  assert(unread.slice(0, 4).every(x => x === '—') && unread[4] === '9 novembre 2026', 'une date illisible s’écrit « — » ' + JSON.stringify(unread));

  const heard = await p.evaluate(async () => {
    const region = document.querySelector('header.top .busy'), boot = document.getElementById('boot-pc');
    const exposed = el => [...el.childNodes].map(n => n.nodeType === 3 ? n.textContent : n.nodeType === 1 && n.getAttribute('aria-hidden') !== 'true' ? exposed(n) : '').join('');
    const seen = []; let last = null;
    const look = () => { const t = getComputedStyle(region).visibility === 'visible' ? exposed(region).trim() : ''; if (t !== last) { seen.push(t); last = t; } };
    const timer = setInterval(look, 20);
    ds.busy.start('Lecture des banques', { expected: 3000 });
    await new Promise(r => setTimeout(r, 3000));
    const shown = region.querySelector('.busy-share').textContent, bootHidden = boot.getAttribute('aria-hidden');
    ds.busy.done();
    await new Promise(r => setTimeout(r, 900));
    clearInterval(timer);
    return { seen: seen.filter(Boolean), shown, bootHidden };
  });
  assert(heard.seen.length <= 3 && heard.seen[0] === 'Lecture des banques' && heard.seen[heard.seen.length - 1] === 'Chargement terminé'
    && /^\d+%$/.test(heard.shown) && heard.bootHidden === 'true',
    'un chargement de 3 s se dit au début et à la fin, sa part reste affichée sans être lue ' + JSON.stringify(heard));

  await p.emulateMedia({ reducedMotion: 'reduce' });
  const moving = await p.evaluate(() => {
    const box = document.createElement('div');
    box.innerHTML = '<div class="toast is-busy"><i class="mark"></i></div><div class="msg"><span class="act"><i class="spin"></i></span></div>'
      + '<header class="top is-loading"><span class="busy"><i class="spin"></i></span></header><div class="boot"><div class="boot-progress"><i class="spin"></i></div></div>'
      + '<i class="spinner"></i><button class="btn is-busy">Envoyer</button>';
    document.body.append(box);
    const moving = [];
    for (const theme of ['atelier', 'vitrine']) {
      document.documentElement.dataset.theme = theme;
      const root = getComputedStyle(document.documentElement);
      if (['--t-fast', '--t-mid', '--t-slow'].some(t => parseFloat(root.getPropertyValue(t)) !== 0)) moving.push(theme + ' durées');
      for (const sel of ['.toast .mark', '.msg .spin', 'header.top .spin', '.boot-progress .spin', '.spinner']) {
        const c = getComputedStyle(box.querySelector(sel));
        if (parseFloat(c.animationDuration) !== 0 || c.animationIterationCount !== '1') moving.push(theme + ' ' + sel);
      }
      const after = getComputedStyle(box.querySelector('.btn.is-busy'), '::after');
      if (parseFloat(after.animationDuration) !== 0 || after.animationIterationCount !== '1') moving.push(theme + ' .btn.is-busy');
    }
    document.documentElement.dataset.theme = 'atelier'; box.remove();
    return moving;
  });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  assert(moving.length === 0, 'quand l’appareil demande moins d’animations, plus de durée et chaque roue s’arrête, dans les deux thèmes ' + JSON.stringify(moving));

  const oneSpin = await p.evaluate(() => {
    const box = document.createElement('div');
    box.innerHTML = '<div class="toasts" style="position:static"><div class="toast is-busy"><i class="mark"></i></div></div><div class="msg"><span class="act"><i class="spin"></i></span></div>'
      + '<header class="top is-loading"><span class="busy"><i class="spin"></i></span></header><div class="boot" style="position:static"><div class="boot-progress"><i class="spin"></i></div></div>'
      + '<i class="spinner"></i><button class="btn is-save is-busy">Envoyer</button>';
    document.body.append(box);
    const out = {};
    for (const theme of ['atelier', 'vitrine']) {
      document.documentElement.dataset.theme = theme;
      const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim();
      const probe = document.createElement('i'); probe.style.color = accent; document.body.append(probe);
      const gold = getComputedStyle(probe).color; probe.remove();
      out[theme] = ['.toast .mark', '.msg .spin', 'header.top .spin', '.boot-progress .spin', '.spinner'].map(sel => {
        const c = getComputedStyle(box.querySelector(sel));
        return [c.animationName, c.animationDuration, c.borderTopColor === gold, c.borderTopWidth];
      });
      const after = getComputedStyle(box.querySelector('.btn.is-busy'), '::after');
      out[theme].push([after.animationName, after.animationDuration, after.borderTopColor === 'rgba(0, 0, 0, 0)', after.borderTopWidth]);
    }
    document.documentElement.dataset.theme = 'atelier'; box.remove();
    return out;
  });
  const oneWheel = ['atelier', 'vitrine'].every(t => oneSpin[t].every(w => w[0] === 'spin' && w[1] === '0.8s' && w[2] && w[3] === '2px'));
  assert(oneWheel, 'une seule roue : les six tournent à la même vitesse (0,8 s) dans les deux thèmes, quart doré en haut ' + JSON.stringify(oneSpin));

  const squares = await p.evaluate(() => {
    const box = document.createElement('div');
    box.style.cssText = '--n: var(--c-bleu); --a: var(--c-bleu)';
    box.innerHTML = '<i class="swatch"></i><i class="cal-mark"></i><i class="chart-key"></i>'
      + '<dl class="tiles"><div class="tile"><dt><i></i>Bleu</dt></div></dl><span class="picker-av is-dot"></span><i class="swatch is-open"></i>';
    document.body.append(box);
    const els = [...box.querySelectorAll('.swatch:not(.is-open), .cal-mark, .chart-key, .tile dt i, .picker-av')];
    const res = els.map(e => { const c = getComputedStyle(e); return [c.width, c.height, c.backgroundColor]; });
    const open = getComputedStyle(box.querySelector('.swatch.is-open'));
    const hollow = open.backgroundColor === 'rgba(0, 0, 0, 0)' && open.borderTopColor === res[0][2];
    box.remove();
    return { res, hollow };
  });
  assert(squares.res.length === 5 && squares.res.every(r => r[0] === '10px' && r[1] === '10px' && r[2] === squares.res[0][2]) && squares.hollow,
    'un seul carré de couleur : les cinq font 10px et prennent la couleur de --n, .is-open le vide ' + JSON.stringify(squares));

  const layers = await p.evaluate(async () => {
    const el = document.createElement('div');
    el.className = 'sheet'; el.hidden = true;
    el.innerHTML = '<div class="sheet-panel" role="dialog" aria-modal="true"><button class="sheet-close">×</button><p>Fiche</p><button id="lay-a">A</button><button id="lay-b">B</button></div>';
    document.body.append(el);
    const s = ds.sheet(el);
    s.open();
    const key = (k, shift) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey: !!shift, bubbles: true, cancelable: true }));
    const out = { order: [] };
    document.getElementById('lay-b').focus();
    key('Tab');
    out.sheetTab = el.contains(document.activeElement);
    let answered = null;
    const asked = ds.confirm({ title: 'Supprimer ?', ok: 'Supprimer', danger: true }).then(a => { answered = a; });
    await new Promise(r => setTimeout(r, 50));
    out.windowTop = ds._.top() && ds._.top().el === document.querySelector('.dialog');
    const last = [...document.querySelectorAll('.dialog button')].pop();
    last.focus(); key('Tab');
    out.windowTab = !!document.activeElement.closest('.dialog');
    key('Escape');
    await asked;
    out.order.push(answered === false && s.isOpen ? 'window' : 'wrong');
    document.getElementById('lay-a').focus();
    key('Escape');
    out.order.push(!s.isOpen ? 'sheet' : 'wrong');
    out.empty = ds._.top() === null;
    el.remove();
    return out;
  });
  assert(layers.sheetTab && layers.windowTop && layers.windowTab && layers.order.join(',') === 'window,sheet' && layers.empty,
    'les couches : Échap ferme la fenêtre posée sur la fiche, puis la fiche ; Tab reste dans chacune ' + JSON.stringify(layers));

  // 11.3.0, « le clavier se met au milieu »: on a touch screen a sheet opens without its keyboard (typing keeps the field
  // the page gives it), and while the keyboard is up it holds to what is left above it
  const keyboard = await p.evaluate(async () => {
    const tick = () => new Promise(r => setTimeout(r, 0)), out = { coarse: matchMedia('(pointer: coarse)').matches };
    const make = typing => {
      const el = document.createElement('div'); el.className = 'sheet'; el.hidden = true;
      el.innerHTML = '<div class="sheet-panel" role="dialog" aria-modal="true"><button class="sheet-close">×</button><p>Fiche</p><input class="kb-in" value="Nom"></div>';
      document.body.append(el);
      const s = ds.sheet(el, typing ? { typing: true } : undefined);
      s.open(); el.querySelector('.kb-in').focus();
      return { el, s, panel: el.querySelector('.sheet-panel'), input: el.querySelector('.kb-in') };
    };
    let t = make(false); await tick();
    out.dropped = document.activeElement === t.panel;
    t.input.focus();
    const vv = window.visualViewport, seen = 400;
    Object.defineProperty(vv, 'height', { configurable: true, get: () => seen });
    vv.dispatchEvent(new Event('resize'));
    out.typing = t.el.classList.contains('is-typing');
    // by layout, not by box: the panel may still be sliding up
    out.above = Math.round(t.el.getBoundingClientRect().top + t.panel.offsetTop + t.panel.offsetHeight) <= Math.round(vv.offsetTop + seen);
    delete vv.height; vv.dispatchEvent(new Event('resize'));
    out.back = !t.el.classList.contains('is-typing');
    t.s.close(); t.el.remove();
    t = make(true); await tick();
    out.kept = document.activeElement === t.input;
    t.s.close(); t.el.remove();
    return out;
  });
  assert(keyboard.coarse && keyboard.dropped && keyboard.kept && keyboard.typing && keyboard.above && keyboard.back,
    'sur un écran tactile, une fiche s’ouvre sans clavier (typing le garde) et tient au-dessus du clavier ' + JSON.stringify(keyboard));

  await p.evaluate(() => {
    const el = document.createElement('div');
    el.className = 'sheet'; el.id = 'around'; el.hidden = true;
    el.innerHTML = '<div class="sheet-panel" role="dialog" aria-modal="true"><button class="sheet-close">×</button><p>Fiche</p><input id="around-in" value="Un mot à choisir"></div>';
    document.body.append(el);
    window.aroundSheet = ds.sheet(el);
    window.aroundSheet.open();
  });
  await still(p);
  const drag = async (from, to) => { await p.mouse.move(from.x, from.y); await p.mouse.down(); await p.mouse.move(to.x, to.y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(50); };
  const box = async sel => { const b = await p.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height }; };
  const outside = async sel => { const b = await box(sel), v = p.viewportSize();
    return b.left > 40 ? { x: 20, y: 20 } : b.right < v.width - 40 ? { x: v.width - 20, y: 20 } : { x: v.width / 2, y: b.top > 40 ? 20 : v.height - 20 }; };
  const around = { sheet: [] , dialog: [] };
  const field = await box('#around-in'), off = await outside('#around .sheet-panel');
  await drag(field, off);
  around.sheet.push(await p.evaluate(() => window.aroundSheet.isOpen));
  await drag(off, field);
  around.sheet.push(await p.evaluate(() => window.aroundSheet.isOpen));
  await drag(off, off);
  around.sheet.push(await p.evaluate(() => window.aroundSheet.isOpen));
  await p.evaluate(() => { window.aroundSheet.open(); });
  await still(p);
  await p.click('#around .sheet-close');
  around.sheet.push(await p.evaluate(() => window.aroundSheet.isOpen));
  await p.evaluate(() => { document.getElementById('around').remove(); window.aroundAnswer = undefined;
    ds.confirm({ title: 'Nom', value: 'Le G5' }).then(a => { window.aroundAnswer = a; }); });
  await p.waitForFunction(() => document.querySelector('.dialog')); await still(p);
  const dfield = await box('.dialog-in'), doff = await outside('.dialog');
  await drag(dfield, doff);
  around.dialog.push(await p.evaluate(() => !!document.querySelector('.dialog') && window.aroundAnswer === undefined));
  await drag(doff, dfield);
  around.dialog.push(await p.evaluate(() => !!document.querySelector('.dialog') && window.aroundAnswer === undefined));
  await drag(doff, doff);
  await still(p);
  around.dialog.push(await p.evaluate(() => window.aroundAnswer));
  assert(around.sheet.join() === 'true,true,false,false' && around.dialog.join() === 'true,true,false',
    'une fenêtre ne se ferme d’un clic autour d’elle que si l’appui et le relâché sont dehors : un appui dedans relâché dehors, ou dehors relâché dedans, la laisse ouverte (fiche et question), la croix ferme ' + JSON.stringify(around));

  await p.setViewportSize({ width: 1280, height: 900 });
  const pieces = await p.evaluate(async () => {
    const out = {}, cs = (el, k) => getComputedStyle(el)[k], token = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const probe = c => { const d = document.createElement('i'); d.style.color = c; document.body.append(d); const v = getComputedStyle(d).color; d.remove(); return v; };
    const box = document.createElement('div'); document.body.append(box);
    box.innerHTML = '<section class="card" id="fc"><h2 class="ct">Ce qui rapporte <label class="pill"><span class="pill-value">30 jours</span><select><option>30 jours</option></select></label></h2><p>Dedans</p></section>';
    const card = box.querySelector('#fc'), head = card.querySelector('.ct');
    localStorage.removeItem('ds-fold:test-card');
    const f = ds.foldCard(card, 'test-card');
    out.fold = [head.getAttribute('role'), head.tabIndex, head.getAttribute('aria-expanded'), f === ds.foldCard(card, 'test-card')];
    head.click();
    out.fold.push(card.classList.contains('is-folded'), cs(card.querySelector('p'), 'display'), localStorage.getItem('ds-fold:test-card'));
    card.querySelector('select').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    out.fold.push(card.classList.contains('is-folded'));
    head.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    out.fold.push(card.classList.contains('is-folded'), head.getAttribute('aria-expanded'));
    head.click();
    const again = document.createElement('section'); again.className = 'card'; again.innerHTML = '<h2 class="ct">Encore</h2><p>x</p>'; box.append(again);
    ds.foldCard(again, 'test-card');
    out.fold.push(again.classList.contains('is-folded'));
    box.insertAdjacentHTML('beforeend', '<dl class="tiles is-compact is-cols" id="tl" style="--tile-cols: 3; width: 300px">' +
      '<div class="tile is-link"><dt><a class="row-link" href="#tuile">Placements</a></dt><dd>48 210,55€</dd></div>' +
      '<div class="tile"><dt>Sorties</dt><dd>−12 345 678 901,90€</dd></div><div class="tile"><dt>Entrées</dt><dd>3€</dd></div></dl>');
    await new Promise(r => setTimeout(r, 100));
    const tl = box.querySelector('#tl'), dds = tl.querySelectorAll('dd');
    out.tiles = [cs(tl, 'gridTemplateColumns').split(' ').length, dds[1].style.fontSize, cs(dds[1], 'whiteSpace'), dds[2].style.fontSize, cs(tl.querySelector('.tile'), 'cursor')];
    tl.querySelector('.tile.is-link dd').click();
    out.tiles.push(location.hash);
    history.replaceState(null, '', location.pathname);
    box.insertAdjacentHTML('beforeend', '<span class="tag" id="t1">bientôt</span><span class="tag is-good" id="t2">+3 %</span><span class="tag" id="t3" style="--a: var(--c-bleu)">Revolut</span>');
    const ink = c => probe('color-mix(in oklab, ' + c + ' var(--tint-ink), var(--ink))');
    out.tag = [cs(box.querySelector('#t1'), 'color') === ink('var(--accent)'), cs(box.querySelector('#t2'), 'color') === ink('var(--good)'),
      cs(box.querySelector('#t3'), 'color') === ink('var(--c-bleu)'), cs(box.querySelector('#t1'), 'fontSize'), cs(box.querySelector('#t1'), 'borderTopWidth')];
    box.insertAdjacentHTML('beforeend', '<header class="top"><button class="btn is-icon newver" id="hb" type="button"><svg class="ico"><use href="#i-reload"/></svg><i class="newver-pip"></i></button></header>');
    const hb = box.querySelector('#hb');
    out.head = [cs(hb, 'backgroundColor') === probe('var(--panel)'), cs(hb, 'color') === probe('var(--faint)'), hb.getBoundingClientRect().width, hb.getBoundingClientRect().height];
    hb.classList.add('is-on');
    out.head.push(cs(hb, 'color') === probe('var(--accent-text)'), cs(hb.querySelector('.newver-pip'), 'display'));
    box.insertAdjacentHTML('beforeend', '<header class="top"><button class="btn is-icon" id="hd" type="button" disabled><svg class="ico"><use href="#i-undo"/></svg></button></header>');
    out.head.push(parseFloat(cs(box.querySelector('#hd'), 'opacity')) === parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--o-off')));
    box.insertAdjacentHTML('beforeend', '<nav class="tabs" id="tn"><a href="#" aria-current="page">FR</a><a href="#">EN</a></nav>' +
      '<div class="tabs is-icons" id="tr"><label><input type="radio" class="visually-hidden" name="lay" checked><svg class="ico"><use href="#i-gallery"/></svg></label><label><input type="radio" class="visually-hidden" name="lay"><svg class="ico"><use href="#i-layout"/></svg></label></div>');
    const on = probe('var(--accent-text)'), tn = box.querySelectorAll('#tn a'), tr = box.querySelectorAll('#tr label');
    out.tabs = [cs(tn[0], 'color') === on, cs(tn[1], 'color') === on, cs(tr[0], 'color') === on, cs(tr[1], 'color') === on];
    tr[1].click();
    out.tabs.push(cs(tr[1], 'color') === on, cs(tr[0], 'color') === on);
    box.insertAdjacentHTML('beforeend', '<label class="pill tbl-sortmenu" id="sm"><span class="pill-value">Date</span><select><option>Date</option></select></label>');
    out.sortmenu = cs(box.querySelector('#sm'), 'display');
    box.remove();
    return out;
  });
  console.log('     ', JSON.stringify(pieces));
  assert(JSON.stringify(pieces.fold) === JSON.stringify(['button', 0, 'true', true, true, 'none', '0', true, false, 'true', true]),
    'ds.foldCard : le titre plie la carte, au clavier aussi, ce qu’il contient n’y touche pas, l’appareil s’en souvient');
  assert(pieces.tiles[0] === 3 && pieces.tiles[1] === '11px' && pieces.tiles[2] === 'normal' && pieces.tiles[3] === '' && pieces.tiles[4] === 'pointer' && pieces.tiles[5] === '#tuile',
    'les cases : leur nombre de colonnes, un chiffre trop long rapetisse jusqu’à 11 px puis passe à la ligne, une case qui s’ouvre');
  assert(JSON.stringify(pieces.tag) === JSON.stringify([true, true, true, '12px', '1px']), 'l’étiquette : en or, dans un ton, dans la couleur donnée');
  assert(JSON.stringify(pieces.head) === JSON.stringify([true, true, 34, 34, true, 'block', true]), 'les boutons carrés de l’en-tête : discrets, 34 px comme tout bouton fait d’une icône, l’or d’une nouvelle version, grisés quand ils n’ont rien à faire');
  const litHtml = '<div id="lit" data-theme="atelier">' +
    '<header class="top"><button class="btn is-icon" id="dead" type="button" disabled><svg class="ico"><use href="#i-undo"/></svg></button><button class="btn is-icon" id="live" type="button"><svg class="ico"><use href="#i-redo"/></svg></button></header>' +
    '<button class="btn" id="plain" type="button">Voir</button><div class="msg"><span>Texte</span><button class="act" id="msgact" type="button">Réessayer</button></div>' +
    '<div class="sidehead">Filtres<button type="button" id="sidex" aria-label="Fermer"><svg class="ico"><use href="#i-close"/></svg></button></div></div>';
  const gold = await p.evaluate(() => { const i = document.createElement('i'); document.body.appendChild(i);
    const read = v => { i.style.color = v; return getComputedStyle(i).color; }; const out = [read('var(--accent-text)'), read('var(--accent-line)')]; i.remove(); return out; });
  const isGold = (s, inset) => s[0] === gold[0] && (inset ? s[2].includes(gold[1]) : s[1] === gold[1]);
  const mouse = await b.newContext({ viewport: { width: 1280, height: 800 } }), mp = await mouse.newPage();
  await mp.goto(base + '/checks/behaviours.html');
  await mp.waitForFunction(() => window.side);
  const lit = {};
  for (const [pg, touch] of [[mp, false], [p, true]]) {
    await pg.evaluate(h => document.body.insertAdjacentHTML('afterbegin', h), litHtml);
    const look = id => pg.$eval('#' + id, b => { const s = getComputedStyle(b); return [s.color, s.borderTopColor, s.boxShadow]; });
    for (const [id, inset] of [['live', false], ['plain', false], ['msgact', false], ['sidex', true]]) {
      await pg.mouse.move(1, 1);
      const rest = await look(id);
      await pg.hover('#' + id);
      const hovered = await look(id);
      await pg.mouse.move(1, 1);
      await pg.focus('#' + id);
      await pg.keyboard.down(' ');
      const pressed = await look(id);
      await pg.keyboard.up(' ');
      lit[id + (touch ? '-touch' : '')] = [!isGold(rest, inset), touch ? JSON.stringify(hovered) === JSON.stringify(rest) : isGold(hovered, inset), isGold(pressed, inset)];
    }
    if (touch) break;
    const deadBefore = await look('dead');
    await pg.hover('#dead', { force: true });
    lit.dead = JSON.stringify(await look('dead')) === JSON.stringify(deadBefore);
    await mouse.close();
  }
  const look = id => p.$eval('#' + id, b => { const s = getComputedStyle(b); return [s.color, s.borderTopColor, s.boxShadow]; });
  await p.evaluate(() => document.getElementById('lit').remove());
  const toastLit = await p.evaluate(() => { const t = ds.toast({ type: 'good', text: 'Or', action: { label: 'Annuler', run() {} }, duration: 0 }); return true; });
  // an iPhone kept a hover left by a tap, and a new bubble under the finger showed a frame the next one had not (7.7.2)
  const tl = sel => p.$eval(sel, b => { const s = getComputedStyle(b); return [s.color, s.borderTopColor, s.boxShadow]; });
  const crossRest = await tl('.toast .toast-close'), actRest = await tl('.toast .act');
  await p.hover('.toast .toast-close'); const crossHover = await tl('.toast .toast-close');
  await p.hover('.toast .act'); const actHover = await tl('.toast .act');
  lit.toast = isGold(actRest, true) && JSON.stringify(actHover) === JSON.stringify(actRest) && JSON.stringify(crossHover) === JSON.stringify(crossRest);
  await p.evaluate(() => document.querySelectorAll('.toast .toast-close').forEach(b => b.click()));
  console.log('     ', JSON.stringify(lit));
  assert(Object.entries(lit).every(([k, v]) => k === 'dead' || k === 'toast' ? v === true : v.every(Boolean)) && lit.dead === true && lit.toast === true && toastLit,
    'au survol (sous une souris) et à l’appui, chaque bouton de l’Atelier a son icône ou son texte et son bord en or (en-tête, message, croix du tiroir) ; sur un écran tactile, rien ne reste d’un survol ; un bouton de l’en-tête sans rien à faire ne bouge pas ; l’action d’une bulle toujours dans son cadre doré ' + JSON.stringify(lit));
  assert(JSON.stringify(pieces.tabs) === JSON.stringify([true, false, true, false, true, false]), 'des onglets en liens et en boutons radio');
  assert(pieces.sortmenu === 'none', 'le menu de tri d’un tableau reste caché sur un ordinateur, après la règle des pastilles');
  await p.evaluate(() => document.body.insertAdjacentHTML('afterbegin', '<span class="search-field" id="sf"><input type="search" placeholder="Chercher" value="Alexis">' +
    '<button type="button" class="search-clear" aria-label="Effacer"><svg class="ico"><use href="#i-close"/></svg></button></span>'));
  await p.evaluate(() => { window.__typed = 0; document.querySelector('#sf input').addEventListener('input', () => window.__typed++); });
  const clear = { shown: await p.isVisible('#sf .search-clear') };
  await p.click('#sf .search-clear');
  Object.assign(clear, await p.evaluate(() => { const f = document.querySelector('#sf input'); return { emptied: f.value === '', told: window.__typed === 1, focus: document.activeElement === f }; }));
  clear.hidden = !(await p.isVisible('#sf .search-clear'));
  await p.fill('#sf input', 'Bou');
  clear.back = await p.isVisible('#sf .search-clear');
  await p.evaluate(() => { document.querySelector('#sf input').value = ''; });
  clear.goneByCode = !(await p.isVisible('#sf .search-clear'));
  await p.evaluate(() => document.getElementById('sf').remove());
  assert(Object.values(clear).every(Boolean), 'la croix d’un champ de recherche : visible quand il y a du texte, elle le vide, prévient la page et rend le focus ; cachée quand la page vide le champ ' + JSON.stringify(clear));
  // a page that writes no cross gets one (11.1.0): a bare field drawn later, a .search-field without its button
  await p.evaluate(() => {
    const bare = document.createElement('input');
    bare.type = 'search'; bare.id = 'bare'; bare.value = 'Epinette';
    document.body.prepend(bare); bare.focus();
    document.body.insertAdjacentHTML('afterbegin', '<span class="search-field" id="half"><input type="search" placeholder="Chercher"></span>');
  });
  await p.waitForTimeout(50);
  const own = await p.evaluate(() => {
    const bare = document.getElementById('bare'), field = bare.parentNode;
    return { wrapped: field.matches('span.search-field'), focus: document.activeElement === bare, crosses: field.querySelectorAll('.search-clear').length,
             half: document.querySelectorAll('#half > .search-clear').length, said: field.querySelector('.search-clear').getAttribute('aria-label'),
             pickers: [...document.querySelectorAll('.picker .search-field, .search-field')].every(f => f.querySelectorAll(':scope > .search-clear').length === 1) };
  });
  own.shown = await p.isVisible('#bare + .search-clear');
  await p.click('#bare + .search-clear');
  own.emptied = await p.evaluate(() => document.getElementById('bare').value === '');
  own.hidden = !(await p.isVisible('#bare + .search-clear'));
  await p.evaluate(() => { document.getElementById('bare').parentNode.remove(); document.getElementById('half').remove(); });
  assert(own.wrapped && own.focus && own.crosses === 1 && own.half === 1 && own.said === 'Effacer la recherche' && own.pickers && own.shown && own.emptied && own.hidden,
    'un champ de recherche que la page écrit sans croix en reçoit une, et une seule, qui marche pareil ; le champ garde son focus ' + JSON.stringify(own));
  // Bank's Opérations tab made 386 formatters each time it opened (4.2.1)
  const quick = await p.evaluate(async () => {
    let made = 0;
    const D = Intl.DateTimeFormat, N = Intl.NumberFormat;
    Intl.DateTimeFormat = function (...a) { made++; return new D(...a); };
    Intl.NumberFormat = function (...a) { made++; return new N(...a); };
    for (let i = 0; i < 300; i++) {
      ds.date('2026-11-' + String(1 + i % 28).padStart(2, '0'), 'short'); ds.money(i * 1.5, { signed: true }); ds.day.today(); ds.when(Date.now() - i * 6e4);
    }
    Intl.DateTimeFormat = D; Intl.NumberFormat = N;
    const box = document.createElement('div'); document.body.append(box);
    box.innerHTML = '<dl class="tiles is-compact is-cols" id="ta" style="--tile-cols: 1; width: 120px"><div class="tile"><dt>A</dt><dd>−12 345 678,90€</dd></div></dl>' +
      '<dl class="tiles is-compact is-cols" id="tb" style="--tile-cols: 1; width: 120px"><div class="tile"><dt>B</dt><dd>−98 765 432,10€</dd></div></dl>';
    await new Promise(r => setTimeout(r, 100));
    const other = box.querySelector('#tb dd'), first = other.style.fontSize;
    // a mark on the other set: fitted again, it would lose it
    other.style.fontSize = '13px';
    box.querySelector('#ta').innerHTML = '<div class="tile"><dt>A</dt><dd>−11 111 111,11€</dd></div>';
    await new Promise(r => setTimeout(r, 100));
    const out = { made, first, left: other.style.fontSize, fitted: box.querySelector('#ta dd').style.fontSize };
    box.remove();
    return out;
  });
  assert(quick.made <= 6 && quick.first !== '' && quick.left === '13px' && quick.fitted !== '',
    'un format de date ou de chiffre se fait une fois, pas à chaque date ; redessiner des cases n’ajuste que celles-là ' + JSON.stringify(quick));
  // « quand je suis en bas et que ça charge, que ça arrête de bouger » (7.4.0)
  const place = await p.evaluate(() => {
    const list = document.createElement('div'); document.body.append(list);
    const draw = extra => { list.textContent = ''; for (let d = 1; d <= 20; d++) { const sec = document.createElement('section'); sec.dataset.day = '2026-12-' + String(d).padStart(2, '0');
      const ul = document.createElement('ul'); ul.className = 'rows'; const n = d <= 10 ? 4 + extra : 4;
      for (let i = 0; i < n; i++) { const li = document.createElement('li'); li.innerHTML = '<span class="row-title">Ligne ' + i + ' du ' + d + '</span>'; ul.append(li); }
      sec.append(ul); list.append(sec); } };
    draw(0);
    window.scrollTo(0, list.getBoundingClientRect().top + scrollY + 1200);
    const at = () => { const el = document.elementFromPoint(innerWidth / 2, Math.round(innerHeight * 0.33)).closest('li'); return [el.textContent, Math.round(el.getBoundingClientRect().top)]; };
    const before = at();
    ds.keepPlace(() => draw(3), { root: list });
    const after = at();
    // without it, the same redraw pushes the row away
    draw(0); window.scrollTo(0, list.getBoundingClientRect().top + scrollY + 1200);
    const plain0 = at(); draw(3); const plain1 = at();
    list.remove(); window.scrollTo(0, 0);
    return { before, after, moved: plain0[0] !== plain1[0] || plain0[1] !== plain1[1] };
  });
  assert(place.before[0] === place.after[0] && Math.abs(place.before[1] - place.after[1]) <= 1 && place.moved,
    'ds.keepPlace : une liste vidée puis redessinée, des lignes en plus au-dessus, garde à sa place la ligne qu’on lit ' + JSON.stringify(place));
  assert(errors.length === 0, 'aucune erreur dans la page ' + errors.join(' '));
  // a field a script focuses gets its caret after its text; Tab writes a data-fill field's placeholder (11.4.0)
  {
    const q = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await q.goto(base + '/checks/behaviours.html'); await q.waitForFunction(() => window.ds);
    await q.evaluate(() => {
      const box = document.createElement('div');
      box.innerHTML = '<button class="btn" type="button" id="opener">Ouvrir</button><label for="named">Nom</label><input id="named" value="Accompagnant">' +
        '<input id="filled" data-fill placeholder="Photographe 2:1"><input id="plain" placeholder="Nom du client">' +
        '<input id="count" type="number" data-fill placeholder="deux"><input id="after">';
      document.body.prepend(box);
      document.getElementById('opener').onclick = () => document.getElementById('named').focus();
    });
    const caret = () => q.evaluate(() => { const f = document.activeElement; return [f.id, f.selectionStart, f.selectionEnd, f.value]; });
    await q.click('#opener'); await q.waitForTimeout(100);
    let at = await caret();
    assert(at[0] === 'named' && at[1] === 12 && at[2] === 12, 'un champ rempli qu’un script focalise après un clic ailleurs a son curseur après le texte ' + JSON.stringify(at));
    await q.evaluate(() => document.getElementById('opener').focus());
    await q.keyboard.press('Tab'); await q.waitForTimeout(100);
    at = await caret();
    assert(at[0] === 'named' && at[1] === 0 && at[2] === 12, 'un Tab dans ce champ garde tout son texte choisi ' + JSON.stringify(at));
    await q.click('#named', { position: { x: 4, y: 8 } }); await q.waitForTimeout(100);
    at = await caret();
    assert(at[0] === 'named' && at[1] === 0 && at[2] === 0, 'un clic au début du champ y laisse le curseur ' + JSON.stringify(at));
    await q.focus('#filled'); await q.keyboard.press('Tab');
    at = await caret();
    assert(at[0] === 'filled' && at[3] === 'Photographe 2:1' && at[1] === 15, 'Tab dans un champ data-fill vide y écrit son placeholder et y reste ' + JSON.stringify(at));
    await q.keyboard.press('Tab');
    at = await caret();
    assert(at[0] === 'plain' && at[3] === '', 'un second Tab passe au champ suivant, et un champ sans data-fill ne reçoit rien ' + JSON.stringify(at));
    await q.keyboard.press('Tab'); await q.keyboard.press('Tab');
    assert(await q.evaluate(() => document.activeElement.id === 'after' && document.getElementById('count').value === ''), 'un placeholder que le champ ne prend pas laisse passer le Tab');
    await q.close();
  }
  // once a page is loaded, nothing turns on and on unseen: the header's wheel, a gallery's photos' wheels, the site's
  // loader (9.0.10)
  const unseen = {};
  for (const page of ['index.html', 'gallery-detail.html', 'site-home.html']) {
    const q = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await q.goto(base + '/' + page); await q.waitForLoadState('networkidle');
    const hidden = () => document.getAnimations().filter(a => a.effect.getComputedTiming().iterations === Infinity && !a.effect.target.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
      .map(a => String(a.effect.target.className) + (a.effect.pseudoElement || ''));
    await q.waitForFunction('!(' + hidden + ')().length', null, { timeout: 8000 }).catch(() => {});
    unseen[page] = await q.evaluate(hidden);
    await q.close();
  }
  assert(Object.values(unseen).every(x => !x.length), 'une page chargée ne fait tourner aucune roue sans fin qu’on ne voit pas : celle de l’en-tête, celles des photos d’une galerie, celle du chargement du site (9.0.10) ' + JSON.stringify(unseen));
  await b.close();
  server.close();
})();
