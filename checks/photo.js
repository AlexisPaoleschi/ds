const { serve, send, launch, still } = require('./serve');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const photo = (n, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
  `<rect width="100%" height="100%" fill="hsl(${n * 47 % 360} 45% 42%)"/><text x="50%" y="50%" font-size="${Math.round(Math.min(w, h) / 4)}" fill="#fff" ` +
  `text-anchor="middle" dominant-baseline="middle" font-family="sans-serif">${n}</text></svg>`;
const cspPage = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="/dist/ds.css"><script src="/dist/ds.js" defer></script><script src="/dist/ds-photo.js" defer></script></head><body>
<div class="photogrid" data-viewer data-viewer-label="Galerie du site"><a href="/photo/51.svg?w=900&amp;h=600"><img src="/photo/51.svg?w=300&amp;h=200" width="300" height="200" alt="Cinquante et un"></a>
<a href="/photo/52.svg?w=600&amp;h=900"><img src="/photo/52.svg?w=200&amp;h=300" width="200" height="300" alt="Cinquante-deux"></a></div></body></html>`;
const renewPage = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><script src="/dist/ds.js"></script><script>ds.images.renew()</script></head><body data-image-urls="/api/image-urls">
<img data-signed-image="a" src="/lapsed/a.svg" srcset="/lapsed/a-300.svg 300w, /lapsed/a-600.svg 600w" sizes="300px" width="300" height="200" alt="a">
<img data-signed-image="b" src="/lapsed/b.svg" srcset="/lapsed/b-300.svg 300w" sizes="300px" width="300" height="200" alt="b">
<img data-signed-image="c" src="/lapsed/c.svg" width="300" height="200" alt="c"></body></html>`;
let imageAsks = 0;
const sends = {};
const server = serve((req, res) => {
  const url = new URL(req.url, 'http://x');
  const m = url.pathname.match(/^\/photo\/(\d+)\.svg$/);
  if (m) {
    const w = +url.searchParams.get('w') || 300, h = +url.searchParams.get('h') || 200;
    return setTimeout(() => { res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'max-age=600' }); res.end(photo(+m[1], w, h)); }, +url.searchParams.get('ms') || 0);
  }
  // a real photo the browser keeps: a JPEG takes time to decode, an SVG does not
  const jm = url.pathname.match(/^\/cached\/([\w-]+\.jpg)$/);
  if (jm) { res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'max-age=600' }); return fs.createReadStream(path.join(root, 'demos', 'photos', jm[1])).pipe(res); }
  const pm = url.pathname.match(/^\/api\/parts\/(\w+)$/);
  if (pm && req.method === 'POST') {
    const id = pm[1], k = +url.searchParams.get('part'), chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const json = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
      if (k === 0 && url.searchParams.get('name')) sends[id] = Object.assign(sends[id] || { calls: 0 }, { next: 0, bytes: 0, name: url.searchParams.get('name'), size: +url.searchParams.get('size') });
      const st = sends[id];
      if (!st) return json(409, { next: 0 });
      st.calls += 1;
      if (id === 'drop' && k === 1 && !st.dropped) { st.dropped = true; return req.socket.destroy(); }
      if (id === 'lost' && k === 2 && !sends.forgot) { sends.forgot = true; delete sends[id]; return json(409, { next: 0 }); }
      if (k !== st.next) return json(409, { next: st.next });
      st.bytes += Buffer.concat(chunks).length;
      st.next += 1;
      json(200, { next: st.next, bytes: st.bytes, last: url.searchParams.get('last') === '1' });
    });
    return;
  }
  if (url.pathname.startsWith('/lapsed/')) { res.writeHead(403); return res.end(); }
  if (url.pathname === '/api/image-urls') {
    const v = ++imageAsks;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ urls: { a: { src: `/photo/1.svg?w=600&h=400&v=${v}`, srcset: `/photo/1.svg?w=300&h=200&v=${v} 300w, /photo/1.svg?w=600&h=400&v=${v} 600w` },
      b: `/photo/2.svg?w=300&h=200&v=${v}`, c: `/lapsed/c.svg?v=${v}` } }));
  }
  if (url.pathname === '/renew.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(renewPage); }
  if (url.pathname === '/csp.html') { res.writeHead(200, { 'Content-Type': 'text/html', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:" }); return res.end(cspPage); }
  send(req, res);
});
const assert = (ok, what) => { if (!ok) { console.log('ÉCHEC', what); process.exitCode = 1; } else console.log('ok  ', what); };

function stylesheets() {
  const files = ['viewer', 'photogrid', 'hero', 'backlink'].map(n => 'src/' + n + '.css');
  const props = /^(color|background(-color)?|font(-size)?|line-height|letter-spacing|margin(-\w+)*|padding(-\w+)*|gap|row-gap|column-gap|border-radius|z-index|box-shadow|transition|animation(-duration)?|text-shadow|outline-offset)$/;
  const wrong = [];
  for (const f of files) {
    const css = fs.readFileSync(path.join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    if (/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(css)) wrong.push(f + ': a colour written out');
    for (const m of css.matchAll(/@media\s*([^{]+)\{/g)) {
      if (!/^\((max-width: (480|768|1024)px|hover: hover|prefers-reduced-motion: reduce|display-mode: standalone)\)\s*$/.test(m[1].trim())) wrong.push(f + ': @media ' + m[1].trim());
    }
    for (const m of css.matchAll(/([a-z-]+)\s*:\s*([^;{}]+)/g)) {
      const [, prop, value] = m;
      if (!props.test(prop)) continue;
      const raw = value.replace(/env\([^)]*\)/g, '').replace(/\)\s*\/\s*2\b/g, ')').replace(/(color-mix\([^%]*?)\d+%/g, '$1').replace(/^50%$/, '').match(/(^|[\s(,/])-?\d*\.?\d+(px|em|rem|ms|s|%)?(?=$|[\s),/])/g);
      const bad = (raw || []).map(x => x.trim().replace(/^[(,/]/, '')).filter(x => x !== '0' && x !== '0px' && x !== '-1' && !(prop.startsWith('font') && /^\d00$/.test(x)));
      if (prop === 'z-index' && !/var\(/.test(value)) bad.push(value);
      if (bad.length) wrong.push(f + ': ' + prop + ': ' + value.trim() + ' (' + bad.join(' ') + ')');
    }
  }
  return wrong;
}

(async () => {
  const wrong = stylesheets();
  assert(!wrong.length, 'les feuilles de style ne nomment que des jetons, et les trois largeurs ' + wrong.join(' | '));
  assert(!/setAttribute\(\s*["']on|innerHTML|insertAdjacentHTML|\beval\(|new Function|javascript:/.test(fs.readFileSync(path.join(root, 'src/viewer.js'), 'utf8') + fs.readFileSync(path.join(root, 'src/photogrid.js'), 'utf8')),
    'aucun code écrit dans le balisage ni évalué : rien que la page du site (script-src \'self\') refuserait');
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await launch();
  const errors = [];
  // the 409 of a piece the server did not await and a lapsed address are the browser's lines, not the page's errors
  const watch = p => { p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/\/api\/parts\/|\/lapsed\//.test((m.location() || {}).url || '')) errors.push(m.text()); }); };

  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  watch(p);
  const asked = [];
  p.on('request', r => asked.push(r.url().replace(base, '')));
  const ready = async () => { await p.goto(base + '/checks/photo.html'); await p.waitForFunction(() => window.pg && window.bound); };
  await ready();
  const vw = click => p.evaluate(click => { if (click) { const c = document.querySelector(click); c.focus(); c.click(); } const v = document.querySelector('.viewer'), img = v && v.querySelector('.viewer-stage img'), cap = v && v.querySelector('.viewer-name');
    return v && { open: !v.hidden && v.classList.contains('is-open'), count: v.querySelector('.viewer-count').textContent, countShown: !v.querySelector('.viewer-count').hidden,
      src: img.getAttribute('src') || '', loading: img.classList.contains('is-loading'), placeholder: img.classList.contains('is-placeholder'),
      spin: !v.querySelector('.spinner.on-photo').hidden, focus: v.contains(document.activeElement), label: v.getAttribute('aria-label'),
      caption: cap && !cap.hidden && cap.closest('.viewer-bar').hidden === false ? cap.textContent : '', held: getComputedStyle(document.documentElement).overflow,
      viewers: document.querySelectorAll('.viewer').length }; }, click);

  // clicked in the same turn as it is read: on a busy machine the photo's 50 ms passed before a second turn
  const v0 = await vw('#open');
  await still(p);
  const v1 = await vw();
  const roles = await p.evaluate(() => { const v = document.querySelector('.viewer');
    return { role: v.getAttribute('role'), modal: v.getAttribute('aria-modal'), x: v.querySelector('.viewer-close').getAttribute('aria-label'),
      prev: v.querySelector('.viewer-prev').getAttribute('aria-label'), next: v.querySelector('.viewer-next').getAttribute('aria-label'),
      inline: [...v.querySelectorAll('*')].some(x => [...x.attributes].some(a => /^on/.test(a.name))), active: document.activeElement === v }; });
  assert(v0.open && v0.count === '3 / 5' && v0.spin && v0.loading && v0.label === 'Visionneuse d’essai',
    'ds.viewer s’ouvre sur la photo demandée, « 3 / 5 », la roue tourne tant qu’elle charge ' + JSON.stringify(v0));
  assert(v1.src === '/photo/33.svg?w=1200&h=800' && !v1.spin && !v1.loading && v1.caption === 'Une légende sous la photo',
    'une photo donnée par une fonction se charge, la roue s’arrête, sa légende passe dessous ' + JSON.stringify(v1));
  assert(roles.role === 'dialog' && roles.modal === 'true' && roles.x === 'Fermer' && roles.prev === 'Photo précédente' && roles.next === 'Photo suivante' && !roles.inline && roles.active,
    'une fenêtre (dialog, aria-modal), le curseur y entre ; ses boutons disent ce qu’ils font, sans code dans le balisage ' + JSON.stringify(roles));
  assert(asked.includes('/photo/32.svg?w=800&h=1200') && asked.includes('/photo/34.svg?w=1200&h=900') && !asked.some(u => u.startsWith('/photo/35.svg')) && !asked.some(u => u.startsWith('/photo/31.svg')),
    'ses deux voisines se chargent d’avance, et elles seules');
  const y0 = await p.evaluate(() => scrollY);
  await p.mouse.wheel(0, 800);
  await still(p);
  assert(v1.held === 'hidden' && await p.evaluate(y0 => scrollY === y0, y0), 'la page derrière ne défile pas');
  const counts = [];
  const step = async how => { await how(); counts.push((await vw()).count); };
  await step(() => p.keyboard.press('ArrowRight'));
  await step(() => p.keyboard.press('ArrowLeft'));
  await step(() => p.click('.viewer-next'));
  await step(() => p.click('.viewer-next'));
  await step(() => p.click('.viewer-next'));
  await step(() => p.click('.viewer-prev'));
  await step(() => p.keyboard.press('ArrowLeft'));
  await step(() => p.keyboard.press('ArrowLeft'));
  assert(counts.join(',') === '4 / 5,3 / 5,4 / 5,5 / 5,1 / 5,5 / 5,4 / 5,3 / 5', '← → et les flèches tournent les photos, de la dernière à la première et retour ' + counts.join(','));
  assert(await p.evaluate(() => log.filter(x => x.startsWith('v:')).join(',')) === 'v:2,v:3,v:2,v:3,v:4,v:0,v:4,v:3,v:2', 'onChange dit chaque photo montrée');
  const n35 = asked.filter(u => u === '/photo/35.svg?w=900&h=1200').length;
  assert(n35 === 1, 'une photo chargée d’avance n’est pas redemandée quand elle vient (' + n35 + ')');
  const capKeep = await p.evaluate(async () => { const st = document.querySelector('.viewer-stage'), h0 = st.offsetHeight; v.go(3); await new Promise(r => setTimeout(r, 50));
    const c = document.querySelector('.viewer-name'); return { text: c.textContent, bar: !c.closest('.viewer-bar').hidden, same: st.offsetHeight === h0 }; });
  assert(capKeep.text === '' && capKeep.bar && capKeep.same, 'une photo sans légende garde la ligne vide : les photos ne changent pas de taille de l’une à l’autre ' + JSON.stringify(capKeep));
  const inside = [];
  for (let i = 0; i < 5; i++) { await p.keyboard.press('Tab'); inside.push(await p.evaluate(() => document.querySelector('.viewer').contains(document.activeElement))); }
  await p.keyboard.press('Shift+Tab');
  assert(inside.every(Boolean) && await p.evaluate(() => document.querySelector('.viewer').contains(document.activeElement)), 'Tab tourne dans la visionneuse, dans les deux sens');
  await p.keyboard.press('Escape');
  const shut = await p.evaluate(() => ({ hidden: document.querySelector('.viewer').hidden, focus: document.activeElement.id, log: log.includes('vclose:3'), held: getComputedStyle(document.documentElement).overflow }));
  assert(shut.hidden && shut.focus === 'open' && shut.log && shut.held !== 'hidden', 'Échap ferme, le curseur revient au bouton, onClose est appelé, la page défile de nouveau ' + JSON.stringify(shut));
  await p.click('#open');
  await still(p);
  await p.mouse.click(640, 18);
  const byVeil = await p.evaluate(() => document.querySelector('.viewer').hidden);
  await p.click('#open');
  await still(p);
  const photoBox = await p.locator('.viewer-stage img:not(.viewer-peek)').boundingBox();
  await p.mouse.click(photoBox.x + photoBox.width / 2, photoBox.y + photoBox.height / 2);
  const onPhoto = await p.evaluate(() => !document.querySelector('.viewer').hidden);
  await p.mouse.move(photoBox.x + photoBox.width / 2, photoBox.y + photoBox.height / 2);
  await p.mouse.down();
  await p.mouse.move(640, 18, { steps: 4 });
  await p.mouse.up();
  await still(p);
  const slipped = await p.evaluate(() => !document.querySelector('.viewer').hidden);
  assert(slipped, 'un appui sur la photo relâché sur le voile ne ferme pas la visionneuse');
  await p.click('.viewer-close');
  assert(byVeil && onPhoto && await p.evaluate(() => document.querySelector('.viewer').hidden && document.querySelectorAll('.viewer').length === 1),
    'un clic à côté de la photo (le voile) ferme, un clic sur la photo non, la croix ferme ; une seule visionneuse dans la page');
  const one = await p.evaluate(async () => { ds.viewer(null, ['/photo/40.svg?w=800&h=600']); const v = document.querySelector('.viewer');
    const r = { prev: v.querySelector('.viewer-prev').hidden, next: v.querySelector('.viewer-next').hidden, count: v.querySelector('.viewer-count').hidden, bar: v.querySelector('.viewer-bar').hidden };
    ds.viewer.close(); r.closed = v.hidden; return r; });
  assert(one.prev && one.next && one.count && one.bar && one.closed, 'une seule photo : ni flèches ni compte ; sans légende, pas de ligne sous la photo ; ds.viewer.close() ferme ' + JSON.stringify(one));

  const failed = await p.evaluate(async () => { ds.viewer(null, [() => { throw new Error('refusé'); }, '/photo/41.svg?w=800&h=600']); await new Promise(r => setTimeout(r, 100));
    const v = document.querySelector('.viewer'), r = { spin: v.querySelector('.spinner').hidden, said: [...document.querySelectorAll('.toast.is-bad .txt')].map(t => t.textContent).join(), open: !v.hidden };
    document.querySelector('.viewer-next').click(); await new Promise(r => setTimeout(r, 200)); r.next = v.querySelector('.viewer-stage img').getAttribute('src'); ds.viewer.close();
    document.querySelectorAll('.toast .toast-close').forEach(x => x.click()); return r; });
  assert(failed.spin && failed.said === 'Cette photo n’a pas pu s’ouvrir.' && failed.open && failed.next === '/photo/41.svg?w=800&h=600',
    'une photo qui ne vient pas : la roue s’arrête, la bulle le dit, la visionneuse reste et passe à la suivante ' + JSON.stringify(failed));

  await p.evaluate(() => scrollTo(0, 0));
  await p.click('#grid > a:nth-child(3)');
  // the thumbnail comes with its load event, at times a turn after the click: read once it or the photo is there (the photo waits 400ms)
  await p.waitForFunction(() => { const i = document.querySelector('.viewer .viewer-stage img'); return i && (i.classList.contains('is-placeholder') || !i.classList.contains('is-loading')); },
    null, { polling: 'raf', timeout: 2000 }).catch(() => {});
  const g1 = await vw();
  await still(p);
  const g2 = await vw();
  assert(g1.open && g1.count === '3 / 12' && g1.label === 'La grille' && g1.placeholder && /\/photo\/3\.svg\?w=300/.test(g1.src) && g1.spin,
    'un clic sur une photo de la grille ouvre la visionneuse sur elle, sa vignette floue le temps que la grande charge ' + JSON.stringify(g1));
  assert(g2.src === base + '/photo/3.svg?w=1200&h=1200&ms=400' && !g2.placeholder && !g2.spin && g2.caption === 'Photo 3' && p.url().endsWith('/checks/photo.html'),
    'puis la grande photo, celle du lien, avec sa légende (data-caption), sans quitter la page ' + JSON.stringify(g2));
  await p.keyboard.press('Escape');
  const back1 = await p.evaluate(() => document.activeElement === document.querySelector('#grid > a:nth-child(3)') && log.includes('change:2') && log.includes('close:2'));
  await p.click('#grid > a:nth-child(2)');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Escape');
  const back2 = await p.evaluate(() => document.activeElement === document.querySelector('#grid > a:nth-child(4)'));
  assert(back1 && back2, 'fermée, le curseur revient au lien qui l’a ouverte, ou à celui de la photo où l’on s’est arrêté');
  await p.click('#grid > a:nth-child(2)', { modifiers: ['Control'] }).catch(() => {});
  assert(await p.evaluate(() => document.querySelector('.viewer').hidden), 'Ctrl-clic laisse le navigateur ouvrir la photo à part');
  await p.click('#auto a.ph');
  const a1 = await vw();
  await p.keyboard.press('ArrowRight');
  const a2 = await vw();
  await p.keyboard.press('Escape');
  await p.click('#not-a-photo');
  assert(a1.open && a1.count === '1 / 2' && a1.label === 'Sans code' && a2.count === '2 / 2' && await p.evaluate(() => document.querySelector('.viewer').hidden && location.hash === '#elsewhere'),
    'data-viewer="a.ph" : la même chose sans une ligne de code, et un autre lien reste un lien ' + JSON.stringify([a1.count, a2.count]));
  // « Ses chiffres », a link per post and « C'est voulu » on a grid, without opening the viewer by hand (Studio's pvOpen, 9.0.3)
  const F = await p.evaluate(async () => {
    const said = [], b = ds.viewer.bind('#auto', { fields: (a, i) => i === 1 ? { caption: 'Postée deux fois',
      links: [{ href: 'https://example.com/x/22', out: true, text: 'X · 10 juil.' }, { href: '#analyse/22', text: 'Ses chiffres' }],
      actions: [{ text: 'C’est voulu', icon: 'check', onClick: (j, it, v) => { said.push([j, it.el.className]); v.update({ caption: 'Postée deux fois · voulu', actions: [] }); } }] } : null });
    document.querySelectorAll('#auto a.ph')[1].click();
    await new Promise(ok => setTimeout(ok, 50));
    const v = document.querySelector('.viewer.is-open'), q = s => [...v.querySelectorAll(s)].map(x => x.textContent.trim());
    const before = { label: v.getAttribute('aria-label'), count: v.querySelector('.viewer-count').textContent, name: v.querySelector('.viewer-name').textContent, links: q('.viewer-links a'), acts: q('.viewer-links button') };
    v.querySelector('.viewer-links button').click();
    const after = { open: !!document.querySelector('.viewer.is-open'), name: v.querySelector('.viewer-name').textContent, acts: q('.viewer-links button'), said };
    ds.viewer.close(); b.unbind();
    return { before, after };
  });
  assert(F.before.count === '2 / 2' && F.before.label === 'Sans code' && F.before.name === 'Postée deux fois' && JSON.stringify(F.before.links) === JSON.stringify(['X · 10 juil.', 'Ses chiffres'])
    && JSON.stringify(F.before.acts) === JSON.stringify(['C’est voulu']) && F.after.open && F.after.name === 'Postée deux fois · voulu' && !F.after.acts.length && JSON.stringify(F.after.said) === JSON.stringify([[1, 'ph']]),
    'ds.viewer.bind(grille, {fields}) : la légende, les liens et les actions de chaque photo, la grille et son nom lus sur data-viewer, l’action sur sa photo (9.0.3) ' + JSON.stringify(F));
  // a small photo's own srcset (Studio, 9.0.3); none given, its <img> as before
  const S = await p.evaluate(async () => {
    const st = ds.viewer.strip([{ thumb: '/photo/41.svg?w=90&h=160', thumbSrcset: '/photo/41.svg?w=90&h=160 90w, /photo/41.svg?w=180&h=320 180w', src: '/photo/41.svg?w=900&h=1600',
      srcset: '/photo/41.svg?w=900&h=1600 900w, /photo/41.svg?w=1800&h=3200 1800w' }, { thumb: '/photo/42.svg?w=90&h=160', src: '/photo/42.svg?w=900&h=1600' }], { label: 'Srcset' });
    const th = ds.viewer.thumb([{ thumb: '/photo/43.svg?w=96&h=96', thumbSrcset: '/photo/43.svg?w=96&h=96 1x, /photo/43.svg?w=192&h=192 2x', thumbSizes: '40px', src: '/photo/43.svg?w=900&h=900' }]);
    const plain = ds.viewer.thumb([{ thumb: '/photo/44.svg?w=96&h=96', src: '/photo/44.svg?w=900&h=900' }]);
    document.querySelector('.wrap').prepend(st, th, plain);
    const im = st.querySelectorAll('img'), at = x => x.getAttribute('srcset') + ' | ' + x.getAttribute('sizes');
    await new Promise(ok => im[0].complete && im[0].naturalWidth ? ok() : im[0].addEventListener('load', ok, { once: true }));
    const out = { strip: at(im[0]), bare: at(im[1]), thumb: at(th.querySelector('img')), plain: at(plain.querySelector('img')), small: im[0].currentSrc.replace(location.origin, '') };
    st.querySelector('button').click();
    await new Promise(ok => setTimeout(ok, 300));
    out.big = at(document.querySelector('.viewer.is-open .viewer-stage img:not(.viewer-peek)'));
    ds.viewer.close(); st.remove(); th.remove(); plain.remove(); scrollTo(0, 0);
    return out;
  });
  assert(S.strip === '/photo/41.svg?w=90&h=160 90w, /photo/41.svg?w=180&h=320 180w | 56px' && S.bare === 'null | null' && S.thumb === '/photo/43.svg?w=96&h=96 1x, /photo/43.svg?w=192&h=192 2x | 40px'
    && S.plain === 'null | null' && S.small === '/photo/41.svg?w=90&h=160' && S.big === '/photo/41.svg?w=900&h=1600 900w, /photo/41.svg?w=1800&h=3200 1800w | 100vw',
    'ds.viewer.strip et ds.viewer.thumb : thumbSrcset et thumbSizes sur la petite photo (56px pour une story par défaut), srcset et sizes pour la grande ; sans eux, rien ne change (9.0.3) ' + JSON.stringify(S));

  await p.evaluate(() => { location.hash = ''; scrollTo(0, 0); });
  const masonry = () => p.evaluate(() => {
    const grid = document.getElementById('grid'), gap = parseFloat(getComputedStyle(grid).columnGap), tiles = [...grid.children].filter(t => !t.hidden);
    const boxes = tiles.map(t => ({ l: t.offsetLeft, t: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight }));
    const lefts = [...new Set(boxes.map(x => x.l))].sort((a, b) => a - b), bottoms = lefts.map(l => Math.max(...boxes.filter(x => x.l === l).map(x => x.t + x.h)));
    const stacked = lefts.every(l => { const col = boxes.filter(x => x.l === l).sort((a, b) => a.t - b.t); return col.every((x, i) => i === 0 ? x.t === 0 : x.t === col[i - 1].t + col[i - 1].h + gap); });
    return { masonry: grid.classList.contains('is-masonry'), cols: lefts.length, said: pg.columns, size: pg.size, tile: grid.style.getPropertyValue('--tile'), width: grid.clientWidth, gap,
      stacked, even: Math.max(...bottoms) - Math.min(...bottoms) <= Math.max(...boxes.map(x => x.h)) + gap, height: grid.offsetHeight === Math.max(...bottoms),
      shapes: [3, 7, 11].map(i => { const t = tiles[i], im = t.querySelector('img'); return Math.abs(t.offsetHeight - t.offsetWidth * im.naturalHeight / im.naturalWidth) <= 1; }),
      slider: (s => ({ min: s.min, max: s.max, value: s.value, text: s.getAttribute('aria-valuetext'), label: s.getAttribute('aria-label') }))(document.getElementById('zoom')) };
  });
  await p.waitForFunction(() => [...document.querySelectorAll('#grid img')].every(i => i.complete));
  await still(p);
  const m1 = await masonry();
  const expect = Math.floor((m1.width + m1.gap) / (190 + m1.gap));
  assert(m1.masonry && m1.cols === expect && m1.said === expect && m1.size === 190 && m1.tile === '190px' && m1.stacked && m1.even && m1.height,
    'la grille en colonnes de 190px : chaque photo sous la précédente de sa colonne, les colonnes de même hauteur ' + JSON.stringify(m1));
  assert(m1.shapes.every(Boolean), 'une photo sans largeur ni hauteur prend sa forme une fois chargée');
  assert(m1.slider.min === '0' && m1.slider.max === '3' && m1.slider.value === '1' && m1.slider.text === m1.cols + ' colonnes' && m1.slider.label === 'Taille des photos',
    'le curseur de zoom va de la plus petite à la plus grande taille, dit le nombre de colonnes ' + JSON.stringify(m1.slider));
  await p.evaluate(() => { const s = document.getElementById('zoom'); s.value = '3'; s.dispatchEvent(new Event('input', { bubbles: true })); });
  const moving = await p.evaluate(() => [...document.querySelectorAll('#grid > a')].filter(t => t.getAnimations().length).length);
  await still(p);
  const m2 = await masonry();
  assert(m2.size === 300 && m2.tile === '300px' && m2.cols === Math.floor((m2.width + m2.gap) / 304) && m2.cols < m1.cols && m2.stacked && moving > 0 && await p.evaluate(() => localStorage.getItem('check-zoom')) === '300',
    'le zoom passe à 300px : moins de colonnes, les photos glissent à leur place, l’appareil s’en souvient (' + moving + ' en mouvement)');
  await ready();
  const m3 = await masonry();
  assert(m3.size === 300 && m3.slider.value === '3', 'au retour, la grille reprend la taille choisie');
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.evaluate(() => { const s = document.getElementById('zoom'); s.value = '0'; s.dispatchEvent(new Event('input', { bubbles: true })); });
  const sliding = await p.evaluate(() => [...document.querySelectorAll('#grid > a')].filter(t => t.getAnimations().length).length);
  await p.emulateMedia({ reducedMotion: null });
  assert(sliding === 0 && (await masonry()).size === 140, 'qui demande moins de mouvement voit la grille changer sans glisser');
  await p.setViewportSize({ width: 700, height: 900 });
  await still(p);
  const m4 = await masonry();
  await p.setViewportSize({ width: 1280, height: 900 });
  assert(m4.cols === Math.floor((m4.width + m4.gap) / 144) && m4.stacked && m4.width < m1.width && m4.slider.max === '2',
    'la grille suit sa largeur ; le zoom n’offre que les tailles qui la changent (240 et 300px y font deux colonnes) ' + m4.cols + ' colonnes à ' + m4.width + 'px, ' + JSON.stringify(m4.slider));
  await still(p);
  await p.evaluate(() => { const a = document.createElement('a'); a.href = '/photo/60.svg?w=800&h=400'; a.innerHTML = '<img src="/photo/60.svg?w=300&h=150" width="300" height="150" alt="">'; document.getElementById('grid').append(a); document.querySelector('#grid > a').hidden = true; });
  await still(p);
  const m5 = await masonry();
  const added = await p.evaluate(() => { const a = document.querySelector('#grid > a:last-child'); return a.style.top !== '' && Math.abs(a.offsetHeight - a.offsetWidth / 2) <= 1; });
  assert(m5.stacked && m5.even && added, 'une photo ajoutée prend sa place, une photo cachée laisse la sienne');
  await p.evaluate(() => pg.set({ masonry: false }));
  const rows = await p.evaluate(() => { const g = document.getElementById('grid'), t = document.querySelectorAll('#grid > a:not([hidden])'); return { cls: g.classList.contains('is-masonry'), display: getComputedStyle(g).display, left: t[0].style.left, h: t[1].offsetHeight }; });
  await p.evaluate(() => pg.set({ masonry: true }));
  assert(!rows.cls && rows.display === 'grid' && rows.left === '' && rows.h === 140 && (await masonry()).masonry, 'masonry: false range les photos en rangs égaux, coupées à la taille ; et retour ' + JSON.stringify(rows));

  const looks = () => p.evaluate(() => {
    const probe = name => { const i = document.createElement('i'); i.style.color = 'var(' + name + ')'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; };
    const hero = document.getElementById('hero'), cover = document.getElementById('cover'), t = hero.querySelector('.hero-t'), img = hero.querySelector('.hero-img'), back = document.getElementById('back'), over = document.getElementById('back-photo');
    const hr = hero.getBoundingClientRect(), ir = img.getBoundingClientRect(), cr = cover.getBoundingClientRect(), ci = cover.querySelector('.hero-in').getBoundingClientRect(), orr = over.getBoundingClientRect();
    const use = back.querySelector('use').getAttribute('href');
    return { h: Math.round(hr.height), cover: Math.round(cr.height), font: getComputedStyle(t).fontFamily.split(',')[0].replace(/"/g, ''), caps: getComputedStyle(t).textTransform, white: getComputedStyle(t).color === probe('--white'),
      veil: getComputedStyle(hero, '::after').backgroundColor !== 'rgba(0, 0, 0, 0)', covers: ir.width >= hr.width - 1 && ir.height >= hr.height - 1 && getComputedStyle(img).objectFit === 'cover',
      centred: Math.abs((hr.left + hr.right) / 2 - (t.getBoundingClientRect().left + t.getBoundingClientRect().right) / 2) < 2,
      bottomLeft: cr.bottom - ci.bottom < 40 && ci.left - cr.left < 40, gradient: /gradient/.test(getComputedStyle(cover, '::after').backgroundImage),
      sub: getComputedStyle(hero.querySelector('.hero-sub')).color === probe('--accent'), act: !!hero.querySelector('.hero-acts .btn'),
      drift: getComputedStyle(img).animationName, fixed: getComputedStyle(hero).backgroundAttachment,
      track: (() => { const i = document.createElement('i'); i.style.color = getComputedStyle(document.getElementById('zoom')).getPropertyValue('--zoom-track'); document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c === probe('--line') ? 'line' : c === probe('--line-2') ? 'line-2' : c; })(),
      back: { icon: use === '#i-arrow-left' && !!document.getElementById('i-arrow-left'), color: getComputedStyle(back).color === probe('--faint'), caps: getComputedStyle(back).textTransform, ls: getComputedStyle(back).letterSpacing, display: getComputedStyle(back).display },
      over: { corner: orr.top - hr.top < 40 && orr.left - hr.left < 40, edge: (() => { const i = document.createElement('i'); i.style.color = 'color-mix(in srgb, var(--gold-500) 20%, transparent)'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return getComputedStyle(over).borderTopColor === c; })(), radius: getComputedStyle(over).borderTopLeftRadius } };
  });
  await p.evaluate(() => scrollTo(0, 0));
  const at = await looks();
  assert(at.h >= 300 && at.cover >= 220 && at.cover <= 320 && at.font === 'Archivo' && at.caps === 'none' && at.white && at.veil && at.covers && at.centred && at.sub && at.act,
    'Atelier : le héros, sa photo sur toute la place sous un voile, le titre blanc au milieu, le sous-titre or, une action ' + JSON.stringify(at));
  assert(at.bottomLeft && at.gradient, 'la couverture basse de Selecta : le titre en bas à gauche, le voile qui fonce vers le bas');
  assert(at.drift === 'hero-drift' && at.fixed === 'fixed', 'avec une souris, .is-parallax fait glisser la photo moins vite que la page ' + at.drift);
  assert(at.back.icon && at.back.color && at.back.caps === 'uppercase' && /flex$/.test(at.back.display) && at.over.corner && at.over.edge && at.over.radius === '6px',
    'Atelier : le lien retour, la flèche de la planche puis des capitales, discret ; sur la photo, le bouton du site dans le coin ' + JSON.stringify([at.back, at.over]));
  await p.hover('#back');
  await still(p);
  assert(await p.evaluate(() => { const i = document.createElement('i'); i.style.color = 'var(--accent)'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return getComputedStyle(document.getElementById('back')).color === c; }),
    'au survol, le lien retour passe à l’or');
  await p.evaluate(() => { document.documentElement.dataset.theme = 'vitrine'; });
  await p.mouse.move(1, 1);
  await still(p);
  const vi = await looks();
  assert(at.track === 'line-2' && vi.track === 'line', 'le bord du rail du zoom : le trait fort d’Atelier, le trait doux de Vitrine (son trait fort est l’or plein) ' + at.track + ' / ' + vi.track);
  // the browser does not give the styles of a slider's parts: read their rules
  const rail = await p.evaluate(() => {
    const rules = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).flatMap(r => r.cssRules ? [r, ...r.cssRules] : [r]);
    const of = sel => (rules.find(r => r.selectorText === sel) || { style: { cssText: '' } }).style.cssText;
    return { track: of('.zoom-slider::-webkit-slider-runnable-track'), thumb: of('.zoom-slider::-webkit-slider-thumb'), fill: document.getElementById('zoom').style.cssText };
  });
  assert(/height: 6px/.test(rail.track) && /border-radius: calc\(var\(--s-6\) \/ 2\)/.test(rail.track) && /var\(--accent-soft\)/.test(rail.track) && /var\(--zoom-track\)/.test(rail.track) && !/gradient/.test(rail.track)
    && /width: 18px/.test(rail.thumb) && rail.fill === '',
    'le zoom, la barre de Selecta : un rail de 6px aux bouts ronds, un fond d’or très pâle, un bord doux, sans or qui le remplit ; un curseur de 18px ' + JSON.stringify(rail));
  assert(vi.font === 'Gilda Display' && vi.caps === 'uppercase' && vi.white && vi.veil && vi.covers && vi.sub && vi.back.icon && vi.back.color && vi.back.ls === '1.8px' && vi.over.edge && vi.over.radius === '0px',
    'Vitrine : le titre en Gilda Display, en capitales ; le lien retour en petites capitales, le bouton sur la photo aux angles carrés ' + JSON.stringify(vi));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const calm = await looks();
  await p.emulateMedia({ reducedMotion: null });
  assert(calm.drift === 'none' && calm.fixed === 'scroll' && calm.covers, 'qui demande moins de mouvement : la photo du héros reste en place');
  const parts = await p.evaluate(() => new Promise(ok => {
    const list = document.createElement('ul'), out = {}, size = 10 * 1024 + 7;
    const tone = name => { const t = document.createElement('span'); t.style.color = 'var(' + name + ')'; document.body.append(t); const c = getComputedStyle(t).color; t.remove(); return c; };
    list.className = 'rows is-cards upload-list';
    document.body.append(list);
    const file = id => new File([new Uint8Array(size).fill(7)], id + '.zip', { type: 'application/zip' });
    let left = 2;
    ds.upload([file('drop'), file('lost')], { url: f => '/api/parts/' + f.name.replace('.zip', ''), part: 4096, list,
      done: (result, f) => { const row = list.querySelector('[aria-label="' + f.name + '"]').closest('.upload-row');
        out[f.name] = { result, bar: row.querySelector('.meter').getAttribute('aria-valuenow'), tick: getComputedStyle(row.querySelector('.upload-row-status')).color === tone('--good') }; if (!--left) ok(out); },
      fail: (e, f) => { out[f.name] = { failed: e.message }; if (!--left) ok(out); return 'Échec'; } });
  }));
  const [drop, lost] = await Promise.all(['drop', 'lost'].map(id => fetch(base + '/api/parts/' + id + '?part=99', { method: 'POST' }).then(r => r.json())));
  assert(parts['drop.zip'] && parts['drop.zip'].result && parts['drop.zip'].result.bytes === 10247 && parts['drop.zip'].result.next === 3 && parts['drop.zip'].bar === '100' && parts['drop.zip'].tick
    && parts['lost.zip'] && parts['lost.zip'].result && parts['lost.zip'].result.bytes === 10247 && drop.next === 3 && lost.next === 3,
    'ds.upload en morceaux (part) : chaque morceau tel quel, le premier avec son nom ; un morceau sans réponse renvoyé, un serveur qui a oublié le fichier le reprend du début ; la coche d’un fichier envoyé en vert ' + JSON.stringify({ parts, drop, lost }));
  const booting = await p.evaluate(() => new Promise(ok => {
    const b = document.createElement('div'); b.className = 'boot'; document.body.appendChild(b);
    const im = document.createElement('img'); im.src = '/photo/91.svg?w=300&h=200&ms=900'; im.style.cssText = 'position: fixed; top: 0; left: 0; width: 100px; height: 60px';
    document.body.appendChild(im);
    const t0 = Date.now(), out = {};
    ds.boot.done().then(() => { out.waited = Date.now() - t0; out.loaded = im.complete; });
    setTimeout(() => { out.early = b.classList.contains('is-gone'); }, 300);
    setTimeout(() => { out.late = b.classList.contains('is-gone'); b.remove(); im.remove(); ok(out); }, 1600);
  }));
  assert(booting.early === false && booting.late === true && booting.loaded && booting.waited >= 800,
    'le premier chargement (ds.boot.done) attend la photo du premier écran, puis s’en va ' + JSON.stringify(booting));
  await ctx.close();

  const show = await ctx2();
  async function ctx2() { const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); const pg = await c.newPage(); watch(pg);
    await pg.goto(base + '/index.html?theme=both'); await pg.waitForFunction(() => document.querySelector('[data-photo="strip"] .thumb-strip')); return pg; }
  const st = await show.evaluate(() => { const s = document.querySelector('[data-photo="strip"] .thumb-strip'), li = [...s.children], r = e => e.getBoundingClientRect();
    const ph = li[1].querySelector('.thumb-strip-photo'), tone = el => getComputedStyle(el.querySelector('.thumb-strip-photo'), '::after').backgroundColor;
    return { n: li.length, ratio: Math.round(r(ph).height / r(ph).width * 100) / 100, fig: li[1].querySelector('.thumb-strip-fig').textContent,
      best: li[1].classList.contains('is-best') && getComputedStyle(ph).borderColor === getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || getComputedStyle(ph).boxShadow !== 'none',
      tones: li.map(tone), empty: li[3].querySelector('.thumb-strip-photo').tagName, video: li[2].querySelector('.thumb-strip-photo').classList.contains('is-video') }; });
  const inRow = await show.evaluate(() => { const ul = document.createElement('ul'); ul.className = 'rows'; const li = document.createElement('li');
    li.appendChild(ds.viewer.strip([{ thumb: 'x.svg', figure: '1' }, { thumb: 'y.svg', figure: '2' }, { figure: '3' }])); ul.appendChild(li); document.body.appendChild(ul);
    const t = [...ul.querySelectorAll('.thumb-strip > li')]; const out = { tops: t.map(x => Math.round(x.getBoundingClientRect().top)), rules: t.map(x => getComputedStyle(x).borderTopWidth) };
    ul.remove(); return out; });
  assert(new Set(inRow.tops).size === 1 && inRow.rules.every(w => w === '0px'), 'ds.viewer.strip dans une ligne de liste : ses vignettes côte à côte, au même haut, sans trait ' + JSON.stringify(inRow));
  // « on peut mélanger à poster et jamais postées » (Studio's Vérifier, 10.5.0): where a photo never posted should work,
  // the same cartouche on the success colour, its logos readable on it in both themes
  const GO = await show.evaluate(() => ['atelier', 'vitrine'].map(th => {
    const col = document.getElementById('theme-' + th), g = col.querySelector('[data-photo="drop"] .tile-marks.is-good'), plain = col.querySelector('[data-photo="drop"] .tile-marks:not(.is-good)');
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
    const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const probe = ds.h('i', { style: 'color: var(--good)' }); col.append(probe); const good = getComputedStyle(probe).color; probe.remove();
    const r = e => e.getBoundingClientRect(), tile = g.parentElement, a = lum(px(getComputedStyle(g).color)), b = lum(px(getComputedStyle(g).backgroundColor));
    return { th, ground: getComputedStyle(g).backgroundColor === good, read: Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 10) / 10,
      at: [Math.round(r(g).left - r(tile).left), Math.round(r(tile).bottom - r(g).bottom)], high: Math.round(r(g).height) === Math.round(r(plain).height),
      icons: [...g.querySelectorAll('.ico')].length, named: g.getAttribute('role') === 'img' && g.getAttribute('aria-label') === 'Marche sur Patreon et X', quiet: getComputedStyle(g).pointerEvents === 'none' };
  }));
  assert(GO.every(g => g.ground && g.read >= 4.5 && g.at.join() === '8,8' && g.high && g.icons === 2 && g.named && g.quiet),
    'la vitrine, Atelier et Vitrine : le cartouche vert d’une photo qui devrait marcher (.tile-marks.is-good) sur --good, ses logos lisibles dessus (4,5:1), à la place et à la hauteur du cartouche des posts, son nom lu (10.5.0) ' + JSON.stringify(GO));
  const lk = () => show.evaluate(() => { const v = document.querySelector('.viewer.is-open'), l = v && v.querySelector('.viewer-links'), n = v && v.querySelector('.viewer-name');
    return v ? { hidden: l.hidden, count: v.querySelector('.viewer-count').textContent, under: l.getBoundingClientRect().top >= n.getBoundingClientRect().bottom, bar: Math.round(v.querySelector('.viewer-bar').getBoundingClientRect().height),
      a: [...l.querySelectorAll('a, button')].map(a => [a.className, a.textContent, a.getAttribute('href'), a.target, a.rel, (a.querySelector('svg.ico use') || { getAttribute: () => null }).getAttribute('href')]),
      look: [...l.querySelectorAll('a, button')].map(a => { const s = getComputedStyle(a), i = a.querySelector('svg.ico'); return [s.color, s.font, s.textTransform, s.letterSpacing, i && getComputedStyle(i).width].join(' | '); }) } : null; });
  await show.click('#theme-atelier [data-photo="open"]');
  await show.waitForFunction(() => document.querySelector('.viewer.is-open .viewer-links a'));
  const L1 = await lk();
  await show.keyboard.press('ArrowRight');
  const L2 = await lk();
  await show.keyboard.press('ArrowRight');
  const L3 = await lk();
  await show.focus('.viewer.is-open .viewer-links a');
  await show.keyboard.press('ArrowLeft');
  const L4 = await lk();
  await show.keyboard.press('ArrowLeft');
  assert(JSON.stringify(L1.a) === JSON.stringify([['go-link', 'Voir le post', 'https://example.com/p/saly-1', '_blank', 'noopener', '#i-external'], ['go-link', 'Recevoir des photos', '#photokit-demo-atelier', '', '', '#i-arrow-right']]) && L1.under && !L1.hidden,
    'ds.viewer : le lien du post (nouvel onglet) et une page de l’appli sur leur ligne, sous la légende ' + JSON.stringify(L1));
  // « Les deux liens ne se ressemblent pas » (Studio, 9.0.1) ; en or, comme tout go-link (9.0.2)
  assert(L1.look.length === 2 && L1.look[0] === L1.look[1] && /^rgb\(201, 169, 97\) /.test(L1.look[0]) && !/ \| null$/.test(L1.look[0]),
    'ds.viewer : ses deux liens du même rôle, en or, chacun sa flèche ' + JSON.stringify(L1.look));
  assert(!L2.hidden && !L2.a.length && L2.bar === L1.bar && L3.a.length === 1 && L3.a[0][2] === 'https://example.com/p/saly-3' && L3.a[0][1] === 'Voir le post' && L4.count === '2 / 6',
    'ds.viewer : les liens changent avec la photo ; sans lien, leur ligne reste vide et la barre garde sa hauteur ; link seul est le post ; depuis un lien, ← tourne encore la photo ' + JSON.stringify([L1.bar, L2, L3, L4.count]));
  await show.waitForFunction(() => document.querySelector('.viewer.is-open .viewer-links .go-link:not([target])'));
  await show.click('.viewer.is-open .viewer-links .go-link:not([target])');
  await show.waitForFunction(() => !document.querySelector('.viewer.is-open'), null, { timeout: 3000 }).catch(() => {}); await still(show);
  const L5 = await show.evaluate(() => ({ open: !!document.querySelector('.viewer.is-open'), hash: location.hash, out: !document.activeElement.closest('.viewer'),
    held: getComputedStyle(document.documentElement).overflow, top: Math.round(document.getElementById('photokit-demo-atelier').getBoundingClientRect().top) }));
  const L5b = await show.evaluate(async () => { const b = document.querySelector('#theme-atelier [data-photo="open"]');
    ds.viewer(null, [{ src: '/photo/8.svg?w=600&h=400', links: [{ href: '#analyse/post-1', text: 'Ses chiffres' }] }], { from: b });
    document.querySelector('.viewer.is-open .viewer-links .go-link').click(); await new Promise(ok => setTimeout(ok, 50));
    return { open: !!document.querySelector('.viewer.is-open'), hash: location.hash, back: document.activeElement === b }; });
  assert(!L5.open && L5.hash === '#photokit-demo-atelier' && L5.out && L5.held !== 'hidden' && L5.top >= -2 && L5.top < 200 && !L5b.open && L5b.hash === '#analyse/post-1' && L5b.back,
    'ds.viewer : une page de l’appli ferme la visionneuse, puis la page y va (une section en vue ; le curseur rendu à ce qui l’avait ouverte quand le routeur de l’appli lit l’adresse) ' + JSON.stringify([L5, L5b]));
  await show.click('#theme-atelier [data-photo="grid"] a');
  await show.waitForFunction(() => document.querySelector('.viewer.is-open .viewer-links a'));
  const L6 = await lk();
  await show.keyboard.press('Escape');
  await show.click('#theme-atelier [data-photo="posts"] .row-thumb');
  await show.waitForFunction(() => document.querySelector('.viewer.is-open .viewer-links a'));
  const L7 = await lk();
  await show.keyboard.press('Escape');
  const L8 = await show.evaluate(() => { ds.viewer(null, [{ src: '/photo/8.svg?w=600&h=400', links: [{ href: 'http://example.com/p', out: true }, { href: 'javascript:alert(1)' }, { href: 'https://a.example/1', out: true }, { href: '/b' }, { href: '/c' }] }]);
    const a = [...document.querySelectorAll('.viewer.is-open .viewer-links a')].map(x => x.getAttribute('href')); ds.viewer.close(); return a; });
  assert(L6.a[0][2] === 'https://example.com/p/aube' && L7.a[0][2] === 'https://example.com/p/post-1' && JSON.stringify(L8) === JSON.stringify(['https://a.example/1', '/b', '/c']),
    'ds.viewer : les liens d’une grille (data-links) et d’un post (ds.viewer.thumb) ; tous gardés (9.0.2), le post seulement en https, aucun javascript: ' + JSON.stringify([L6.a, L7.a, L8]));
  // the bottom of 9.0.2: the count facing the cross, a post's other sites framed in gold, an action that leaves the viewer open
  for (const th of ['atelier', 'vitrine']) {
    await show.click(`#theme-${th} [data-photo="open"]`);
    await show.waitForFunction(() => document.querySelector('.viewer.is-open'));
    for (let k = 0; k < 4; k++) await show.keyboard.press('ArrowRight');
    await show.waitForFunction(() => document.querySelector('.viewer.is-open .viewer-links button.go-link'));
    const act = () => show.evaluate(th => { const v = document.querySelector('.viewer.is-open');
      return v ? { count: v.querySelector('.viewer-count').textContent, caption: v.querySelector('.viewer-name').textContent, hash: location.hash,
        acts: [...v.querySelectorAll('.viewer-links button.go-link')].map(b => [b.type, b.textContent, (b.querySelector('svg.ico use') || { getAttribute: () => null }).getAttribute('href')]),
        links: v.querySelectorAll('.viewer-links a').length, focus: v.contains(document.activeElement) ? document.activeElement.tagName : 'out',
        said: document.querySelector(`#theme-${th} [data-photo="seen"]`).textContent } : { closed: true }; }, th);
    const A0 = await act();
    await show.click('.viewer.is-open .viewer-links button.go-link');
    const A1 = await act();
    await show.keyboard.press('ArrowRight');
    await show.keyboard.press('ArrowLeft');
    await show.waitForFunction(() => document.querySelector('.viewer.is-open .viewer-links button.go-link'));
    const A2 = await act();
    await show.click('.viewer.is-open .viewer-links button.go-link');
    const A3 = await act();
    assert(A0.count === '5 / 6' && JSON.stringify(A0.acts) === '[["button","C’est voulu","#i-check"]]' && A0.links === 3
      && A1.count === '5 / 6' && A1.hash === A0.hash && A1.caption === A0.caption + ' · voulu' && JSON.stringify(A1.acts) === '[["button","Plus voulu","#i-undo"]]' && A1.links === 3 && A1.focus === 'BUTTON' && A1.said === 'Doublon voulu, photo 5.'
      && A2.caption === A1.caption && A2.acts[0][1] === 'Plus voulu' && A3.caption === A0.caption && A3.acts[0][1] === 'C’est voulu',
      `ds.viewer (${th}) : une action est un bouton doré qui ne ferme rien ni ne change de page ; l’appli met à jour la légende et les actions de la photo (update), gardées en revenant dessus, le curseur sur le bouton ` + JSON.stringify([A0, A1, A2, A3]));
    await show.keyboard.press('ArrowRight');
    await show.waitForFunction(() => document.querySelectorAll('.viewer.is-open .viewer-sites > a[target]').length === 3);
    await still(show);
    const D = await show.evaluate(() => {
      const v = document.querySelector('.viewer.is-open'), r = e => e.getBoundingClientRect(), x = r(v.querySelector('.viewer-close')), c = r(v.querySelector('.viewer-count')), i = r(v.querySelector('.viewer-stage img:not(.viewer-peek)'));
      const rgb = s => (s.match(/[\d.]+/g) || []).map(Number);
      const lum = ([R, G, B]) => [R, G, B].map(u => { u /= 255; return u <= 0.03928 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4); }).reduce((t, u, k) => t + u * [0.2126, 0.7152, 0.0722][k], 0);
      const ratio = (f, g) => { const [h, l] = [lum(f), lum(g)].sort((m, n) => n - m); return (h + 0.05) / (l + 0.05); };
      // the page's ground under the veil: the lightest the bar's can be, its own shade only darkens it
      const probe = document.createElement('div'); probe.style.background = 'var(--bg)'; v.appendChild(probe);
      const page = rgb(getComputedStyle(probe).backgroundColor); probe.remove();
      const veil = rgb(getComputedStyle(v.querySelector('.viewer-veil')).backgroundColor), a = veil.length > 3 ? veil[3] : 1, ground = [0, 1, 2].map(k => veil[k] * a + page[k] * (1 - a));
      const links = [...v.querySelectorAll('.viewer-links a, .viewer-links button')], site = v.querySelector('.viewer-sites > a[target]');
      return { count: v.querySelector('.viewer-count').textContent, line: Math.abs(c.top - x.top) < 1 && Math.abs(c.height - x.height) < 1, left: Math.round(c.left), above: c.bottom <= i.top,
        sites: [...v.querySelectorAll('.viewer-sites > a[target]')].map(a => a.textContent).join(' | '), kinds: links.map(a => a.tagName + (a.target ? '↗' : '')).join(' '),
        frame: getComputedStyle(site).borderTopColor === getComputedStyle(site).color && getComputedStyle(site).borderTopStyle === 'solid', high: links.every(a => r(a).height >= 44),
        gold: Math.round(ratio(rgb(getComputedStyle(links[0]).color), ground) * 10) / 10, white: getComputedStyle(v.querySelector('.viewer-name')).color === 'rgb(255, 255, 255)', ground: ground.map(Math.round).join(',') };
    });
    assert(D.count === '6 / 6' && D.line && D.left === 24 && D.above && D.sites === 'X, 12 juil. | Instagram, 11 juil. | Bluesky, 11 juil.' && D.kinds === 'A↗ A↗ A↗ A' && D.frame && D.high && D.gold >= 4.5 && D.white,
      `ds.viewer (${th}) : le compteur en haut à gauche, sur la ligne de la croix et aussi haut qu’elle, au-dessus d’une photo large ; les posts en pastilles bordées d’or, hautes d’un doigt ; l’or lisible sur le voile, la légende blanche ` + JSON.stringify(D));
    await show.keyboard.press('Escape');
  }
  // « Pk ça clignote » (Studio, 7.5.1)
  const again = await show.evaluate(async () => {
    const src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="gray"/></svg>');
    const shown = ds.viewer.thumb([{ thumb: src }]); shown.style.position = 'fixed'; shown.style.top = '0'; document.body.appendChild(shown);
    await new Promise(ok => { const im = shown.querySelector('img'); if (im.complete && im.naturalWidth) ok(); else im.addEventListener('load', ok); setTimeout(ok, 3000); });
    shown.remove();
    const first = ds.viewer.thumb([{ thumb: src }]).querySelector('img'), fresh = ds.viewer.thumb([{ thumb: 'never-shown.svg' }]).querySelector('img');
    const strip = ds.viewer.strip([{ thumb: src }]).querySelector('img');
    return { first: [first.loading, first.decoding], strip: [strip.loading, strip.decoding], fresh: [fresh.loading, fresh.decoding] }; });
  assert(again.first[0] !== 'lazy' && again.first[1] === 'sync' && again.strip[1] === 'sync' && again.fresh[0] === 'lazy',
    'ds.viewer.thumb et ds.viewer.strip : une photo déjà montrée revient sans s’effacer quand la page est redessinée ' + JSON.stringify(again));
  const scored = async () => show.evaluate(() => [...document.querySelectorAll('ul.rows.is-scored > li')].map(li => {
    const r = s => li.querySelector(s).getBoundingClientRect(), name = li.querySelector('.row-title > span');
    return { nameTop: Math.round(r('.row-title').top), figsTop: Math.round(r('.row-figs').top), nameBottom: Math.round(r('.row-title').bottom),
      verdictTop: Math.round(r('.verdict').top), figsLeft: Math.round(r('.row-figs').left), nameLeft: Math.round(r('.row-title').left),
      lines: Math.round(name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).lineHeight)), cut: name.scrollHeight > name.clientHeight + 1 }; }));
  const wide = await scored();
  await show.setViewportSize({ width: 390, height: 844 });
  await still(show);
  const narrow = await scored();
  await show.setViewportSize({ width: 1280, height: 900 });
  assert(wide.length === 6 && wide.every(x => x.figsTop < x.nameBottom && x.lines === 1)
    && narrow.every(x => x.figsTop >= x.nameBottom && x.figsLeft === x.nameLeft && Math.abs(x.verdictTop - x.nameTop) <= 1 && x.lines <= 2) && narrow[0].lines === 2 && narrow[0].cut,
    'ul.rows.is-scored : sur un ordinateur une ligne ; sur un téléphone le nom à côté des photos (deux lignes au plus), les chiffres dessous, le verdict à droite, pour chaque ligne ' + JSON.stringify({ wide, narrow }));
  await show.locator('[data-photo="strip"] .thumb-strip > li').nth(2).locator('button').click();
  await show.waitForFunction(() => document.querySelector('.viewer.is-open'), null, { timeout: 3000 }).catch(() => {}); await still(show);
  const stOpen = await show.evaluate(() => { const v = document.querySelector('.viewer.is-open'); return v && v.querySelector('.viewer-count').textContent; });
  assert(st.n === 4 && Math.abs(st.ratio - 1.78) < 0.03 && st.fig.replace(/\s/g, '') === '1433' && st.best && new Set(st.tones).size === 3 && st.tones[0] === st.tones[3] && st.empty === 'SPAN' && st.video && stOpen === '3 / 3',
    'ds.viewer.strip : une vignette par story au format d’une story, ses vues dessous, la couleur de son verdict, la meilleure en or ; un clic l’ouvre, la vide laissée de côté ' + JSON.stringify([st, stOpen]));
  await show.keyboard.press('Escape'); await still(show);
  await show.click('#theme-atelier [data-photo="lapse"]');
  await show.waitForFunction(() => /renouvelées/.test(document.querySelector('#theme-atelier [data-photo="renewed"]').textContent), null, { timeout: 5000 }).catch(() => {});
  const cover = await show.evaluate(() => { const im = document.querySelector('#theme-atelier [data-photo="renew"] img');
    return { srcset: im.getAttribute('srcset'), current: im.currentSrc.replace(location.origin, ''), shown: im.complete && im.naturalWidth > 0,
      said: document.querySelector('#theme-atelier [data-photo="renewed"]').textContent }; });
  assert(cover.shown && /card-142\.jpg\?sig=2 1120w, .*wide-142\.jpg\?sig=2 1920w/.test(cover.srcset) && /\?sig=2$/.test(cover.current) && /renouvelées/.test(cover.said),
    'la vitrine : la couverture dont les adresses expirent revient avec son srcset renouvelé ' + JSON.stringify(cover));
  await show.context().close();

  const phone = await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  const q = await phone.newPage();
  watch(q);
  await q.goto(base + '/checks/photo.html');
  await q.waitForFunction(() => window.pg && window.bound);
  const ph = await q.evaluate(() => { const s = document.getElementById('zoom'), img = document.querySelector('#hero .hero-img');
    return { max: s.max, value: s.value, cols: pg.columns, drift: getComputedStyle(img).animationName, wide: document.documentElement.scrollWidth <= 375 }; });
  assert(ph.max === '1' && ph.value === '1' && ph.cols === 1 && ph.drift === 'none' && ph.wide,
    'sur téléphone, le zoom n’offre que les tailles qui changent la grille ; le héros ne glisse pas sous le doigt ; rien ne dépasse ' + JSON.stringify(ph));
  await q.tap('#open');
  await still(q);
  const cdp = await phone.newCDPSession(q);
  const swipe = async (x0, y0, x1, y1) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 8, y: y0 + (y1 - y0) * i / 8 }] }); await q.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await still(q);
  };
  const cnt = () => q.evaluate(() => document.querySelector('.viewer-count').textContent);
  const s0 = await cnt();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y: 400 }] });
  for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 300 - 120 * i / 8, y: 402 }] }); await q.waitForTimeout(16); }
  const held = await q.evaluate(() => { const im = document.querySelector('.viewer-stage img:not(.viewer-peek)'), pk = document.querySelector('.viewer-peek');
    const a = im.getBoundingClientRect(), b = pk.getBoundingClientRect();
    return { shown: !pk.hidden, right: b.left > a.left + 100, high: Math.abs(b.height - a.height) < 2 || Math.abs(b.width - a.width) < 2,
      level: Math.abs(b.top + b.height / 2 - (a.top + a.height / 2)) < 2 }; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const moves = [];
  for (let i = 0; i < 6; i++) { moves.push(await q.evaluate(() => Math.round(new DOMMatrix(getComputedStyle(document.querySelector('.viewer-stage img:not(.viewer-peek)')).transform).m41))); await q.waitForTimeout(40); }
  await still(q);
  const turned = await q.evaluate(() => ({ count: document.querySelector('.viewer-count').textContent, peek: document.querySelector('.viewer-peek').hidden,
    still: getComputedStyle(document.querySelector('.viewer-stage img:not(.viewer-peek)')).transform }));
  assert(held.shown && held.right && held.high && held.level && moves.every((m, i) => i === 0 || m <= moves[i - 1] + 1) && moves[moves.length - 1] < -120 &&
    turned.count === '4 / 5' && turned.peek && turned.still === 'none',
    'au doigt, la suivante arrive par la droite, à la hauteur de la photo ; lâchée, la photo continue vers la gauche sans revenir, puis la suivante est en place ' + JSON.stringify([held, moves, turned]));
  await swipe(80, 400, 280, 395);
  await swipe(300, 400, 120, 410);
  const s1 = await cnt();
  await swipe(80, 400, 280, 395);
  await swipe(80, 400, 280, 395);
  const s2 = await cnt();
  await swipe(190, 400, 205, 430);
  const small = await q.evaluate(() => !document.querySelector('.viewer').hidden);
  const btns = await q.evaluate(() => [...document.querySelectorAll('.viewer-btn')].every(x => x.getBoundingClientRect().width === 40));
  await swipe(190, 300, 195, 520);
  const s3 = await q.evaluate(() => ({ hidden: document.querySelector('.viewer').hidden, held: getComputedStyle(document.documentElement).overflow, log: log.filter(x => x.startsWith('v')).join(',') }));
  assert(s0 === '3 / 5' && s1 === '4 / 5' && s2 === '2 / 5' && small && btns, 'au doigt : vers la gauche la suivante, vers la droite la précédente ; un petit geste ne fait rien ' + [s0, s1, s2].join(' → '));
  assert(s3.hidden && s3.held !== 'hidden' && /vclose:1$/.test(s3.log), 'tirée vers le bas, la visionneuse se ferme ' + JSON.stringify(s3));
  await q.evaluate(() => ds.viewer(null, [{ src: '/photo/8.svg?w=1200&h=800', caption: 'Une photo', links: [{ href: 'https://example.com/p/1', out: true }, { href: '#ici', text: 'Ses chiffres' }] }, { src: '/photo/9.svg?w=1200&h=800' }]));
  await still(q);
  const pl = await q.evaluate(() => { const l = document.querySelector('.viewer-links').getBoundingClientRect(), n = document.querySelector('.viewer-name').getBoundingClientRect(), a = [...document.querySelectorAll('.viewer-links a')].map(x => x.getBoundingClientRect());
    return { under: l.top >= n.bottom, inside: a.every(r => r.left >= 0 && r.right <= innerWidth), next: a.length === 2 && a[1].top >= a[0].bottom && Math.abs(a[0].left - a[1].left) < 1 }; });
  await swipe(300, 300, 60, 300);
  const pl2 = await cnt();
  await q.evaluate(() => ds.viewer.close());
  assert(pl.under && pl.inside && pl.next && pl2 === '2 / 2', 'sur téléphone, les liens d’une photo passent sous sa légende, dans l’écran : le post sur sa ligne, la page de l’appli sur la suivante (9.0.4) ; le doigt tourne encore la photo ' + JSON.stringify([pl, pl2]));
  await q.evaluate(() => ds.viewer(null, Array.apply(null, Array(60)).map((_, k) => ({ src: '/photo/7.svg?w=1000&h=2400', caption: 'FULL SERIES – Volcano with Les petits regards and the whole crew at dawn (60 photos)' })), { start: 11 }));
  await still(q);
  const tall = await q.evaluate(() => { const x = document.querySelector('.viewer-close').getBoundingClientRect(), i = document.querySelector('.viewer-stage img:not(.viewer-peek)').getBoundingClientRect(),
    c = document.querySelector('.viewer-count').getBoundingClientRect(), n = document.querySelector('.viewer-name'), cut = n.scrollWidth > n.clientWidth + 1, top = n.getBoundingClientRect().top;
    const lines = Math.round(n.getBoundingClientRect().height / parseFloat(getComputedStyle(n).lineHeight)); ds.viewer.close();
    return { cross: Math.round(x.bottom), top: Math.round(i.top), bottom: Math.round(i.bottom), count: Math.round(c.bottom), name: Math.round(top), cut, lines }; });
  assert(tall.cross <= tall.top && tall.count <= tall.top && tall.name - tall.bottom >= 40 && !tall.cut && tall.lines >= 2,
    'sur téléphone, une photo haute commence sous la croix et le compteur, et finit 40px au moins au-dessus de sa légende ; un long titre passe à la ligne au lieu d’être coupé (9.0.8) ' + JSON.stringify(tall));
  await phone.close();

  // « 1er nov24 août 2025juil. 202… » (Studio, 9.0.2): dates of this year and of others under a strip's photos
  const dates = page => page.evaluate(() => {
    const days = ['2026-12-12', '2026-09-01', '2025-08-24', '2024-11-01', '2026-09-12', '2025-07-21', '2024-02-01'];
    const s = ds.viewer.strip(days.map((d, k) => ({ thumb: '/photo/' + (60 + k) + '.svg?w=90&h=160', date: d })).concat([{ thumb: '/photo/69.svg?w=90&h=160', figure: '12 sept. 2024' }]));
    s.style.maxWidth = innerWidth - 32 + 'px'; document.body.prepend(s);
    const li = [...s.children], r = e => e.getBoundingClientRect();
    const lines = f => { const g = document.createRange(); g.selectNodeContents(f); return [...g.getClientRects()]; };
    const inside = li.every(l => { const b = r(l); return lines(l.querySelector('.thumb-strip-fig')).every(x => x.left >= b.left - 0.5 && x.right <= b.right + 0.5); });
    const out = { inside, apart: li.every((l, k) => !k || r(li[k - 1].querySelector('.thumb-strip-fig')).right <= r(l.querySelector('.thumb-strip-fig')).left),
      texts: li.slice(0, 7).map(l => [...l.querySelector('.thumb-strip-fig').children].map(x => x.textContent).join('/')).join(' | '),
      photos: new Set(li.map(l => Math.round(r(l.querySelector('.thumb-strip-photo')).height))).size, tall: new Set(li.map(l => Math.round(r(l).height))).size,
      font: getComputedStyle(li[0].querySelector('.thumb-strip-fig')).fontFamily === getComputedStyle(document.documentElement).getPropertyValue('--body').trim() || getComputedStyle(li[0].querySelector('.thumb-strip-fig')).fontFamily.indexOf('Mono') < 0 };
    s.remove(); return out;
  });
  // « ça bouge sous mes yeux dans la visionneuse » (Studio, 9.0.2): the photo's box, from its thumbnail to the photo come late, then the next one
  const steady = page => page.evaluate(async () => {
    const img = () => document.querySelector('.viewer.is-open .viewer-stage img:not(.viewer-peek)'), boxes = [];
    let on = true, phase = 'open';
    const tick = () => { const i = img(); if (i && i.getAttribute('src') && !i.classList.contains('is-loading')) { const q = i.getBoundingClientRect(); boxes.push([phase, i.classList.contains('is-placeholder'), [q.left, q.top, q.width, q.height].map(Math.round).join(',')]); } if (on) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    const shown = n => new Promise(ok => { const t = setInterval(() => { const i = img(); if (i && !i.classList.contains('is-loading') && !i.classList.contains('is-placeholder') && (i.getAttribute('src') || '').includes('/photo/' + n + '.svg?w=1')) { clearInterval(t); setTimeout(ok, 150); } }, 20); });
    const v = ds.viewer(null, [{ src: '/photo/81.svg?w=1500&h=1000&ms=700', thumb: '/photo/81.svg?w=150&h=100', caption: 'Une photo', links: [{ href: 'https://example.com/x/1', out: true, text: 'X · 10 juil.' }] },
      { src: '/photo/82.svg?w=1500&h=1000&ms=300', thumb: '/photo/82.svg?w=150&h=100', caption: 'Une légende bien plus longue que la largeur de l’écran, qui ne passe pas sur deux lignes et ne pousse pas la photo' },
      { src: '/photo/83.svg?w=1000&h=1500&ms=300' }]);
    await shown(81); phase = 'next'; v.next(); await shown(82); phase = 'tall'; v.next(); await shown(83); on = false; v.close();
    const by = k => [...new Set(boxes.filter(b => b[0] === k).map(b => b[2]))];
    return { placeholder: boxes.some(b => b[0] === 'open' && b[1]), open: by('open'), next: by('next'), tall: by('tall') };
  });
  // « les flèches restent au milieu de l’écran, la photo 90px plus haut » (Studio, 9.0.4): a bar of one line, then of
  // links and actions, then an app's own bar of five lines; the arrows follow the photo as it changes
  const centred = page => page.evaluate(async () => {
    const ready = () => new Promise(ok => { const t = setInterval(() => { const i = document.querySelector('.viewer.is-open .viewer-stage img:not(.viewer-peek)');
      if (i && i.complete && i.naturalWidth && !i.classList.contains('is-loading') && !i.classList.contains('is-placeholder')) { clearInterval(t); requestAnimationFrame(() => requestAnimationFrame(ok)); } }, 20); });
    const gap = () => { const v = document.querySelector('.viewer.is-open'), r = e => e.getBoundingClientRect(), i = r(v.querySelector('.viewer-stage img:not(.viewer-peek)')), mid = i.top + i.height / 2;
      return { prev: Math.round((r(v.querySelector('.viewer-prev')).top + r(v.querySelector('.viewer-prev')).height / 2 - mid) * 10) / 10,
        next: Math.round((r(v.querySelector('.viewer-next')).top + r(v.querySelector('.viewer-next')).height / 2 - mid) * 10) / 10, bar: Math.round(r(v.querySelector('.viewer-bar')).height), photo: Math.round(mid) }; };
    const out = {}, links = ['X · 10 juil.', 'Instagram · 9 juil.', 'Bluesky · 9 juil.'].map((t, k) => ({ href: 'https://example.com/c/' + k, out: true, text: t })).concat({ href: '#chiffres', text: 'Ses chiffres (3)' });
    const v = ds.viewer(null, [{ src: '/photo/31.svg?w=1200&h=800', caption: 'Une ligne' },
      { src: '/photo/32.svg?w=800&h=1200', caption: 'Trois posts', links, actions: [{ text: 'Ne plus signaler' }, { text: 'C’est voulu' }] },
      { src: '/photo/37.svg?w=1200&h=800', caption: 'Quatre posts', links: links.slice(0, 3).concat({ href: 'https://example.com/c/3', out: true, text: 'Patreon · 3 mars' }, { href: '#chiffres', text: 'Ses chiffres (4)', end: true }), actions: [{ text: 'Ne plus signaler' }] },
      { src: '/photo/36.svg?w=800&h=1200', caption: 'Deux posts', links: [['patreon', '8 mai'], ['xlogo', '11 déc.']].map(([icon, text], k) => ({ href: 'https://example.com/d/' + k, out: true, icon, text })).concat({ href: '#chiffres', text: 'Ses chiffres (2)', end: true }) }]);
    await ready(); out.one = gap(); v.next(); await ready(); out.links = gap(); v.prev(); await ready(); out.back = gap(); v.next(); await ready(); v.next(); await ready(); out.end = gap(); v.next(); await ready(); out.alone = gap(); v.close();
    const el = document.createElement('div');
    el.className = 'viewer';
    el.hidden = true;
    el.innerHTML = '<div class="viewer-bar is-tools">' + ['Première', 'Deuxième', 'Troisième', 'Quatrième'].map(t => '<p class="note">' + t + ' ligne de la barre d’une appli</p>').join('') + '</div>';
    document.body.appendChild(el);
    const w = ds.viewer(el, [{ src: '/photo/33.svg?w=1200&h=800', caption: 'Cinquième ligne' }, { src: '/photo/34.svg?w=800&h=1200', caption: 'Cinquième ligne' }]);
    await ready(); out.five = gap(); w.next(); await ready(); out.fiveNext = gap(); w.close(); el.remove();
    return out;
  });
  // « Ses chiffres » at the bar's far end, « Ne plus signaler » right after the posts (Studio, 9.0.5); without end, nothing moves
  const corner = page => page.evaluate(async () => {
    const posts = ['Patreon · 18 févr.', 'X · 3 mars', 'Bluesky · 12 avr.', 'Instagram · 9 juil.'].map((t, k) => ({ href: 'https://example.com/e/' + k, out: true, text: t, title: 'Le post ' + (k + 1) }));
    const look = async end => {
      ds.viewer(null, [{ src: '/photo/38.svg?w=1200&h=800', caption: 'Quatre posts', links: posts.concat({ href: '#chiffres', text: 'Ses chiffres (4)', end }), actions: [{ text: 'Ne plus signaler' }] }, { src: '/photo/39.svg?w=800&h=1200' }]);
      await document.fonts.ready;
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
      const v = document.querySelector('.viewer.is-open'), r = e => e.getBoundingClientRect(), links = v.querySelector('.viewer-links'), box = r(links);
      const all = [...links.querySelectorAll('a, button')], fig = all.find(x => /Ses chiffres/.test(x.textContent)), act = all.find(x => /Ne plus/.test(x.textContent));
      const row = act.parentNode, pad = parseFloat(getComputedStyle(row).paddingLeft) || 0, last = all.filter(x => x.target).pop();
      const out = { order: all.map(x => x.textContent.replace(/\s*·.*$/, '')).join(' | '), lines: new Set(all.map(x => Math.round(r(x).top))).size, same: Math.abs(r(fig).top - r(act).top) < 1,
        right: Math.round(box.right - r(fig).right), left: Math.round(r(row.firstElementChild).left - r(row).left - pad), after: Math.round(r(act).left - (window.innerWidth > 768 ? r(last).right : r(row).left + pad)),
        apart: Math.round(r(fig).left - r(act).right), titles: all.filter(x => x.target).map(x => x.title).join(), end: fig.classList.contains('is-end') };
      ds.viewer.close();
      return out;
    };
    // no action: the end link at the right of the posts' line, which scrolls in the room left (Studio, 9.0.6)
    const alone = async (n, end) => {
      const sites = [['patreon', 'Patreon', '8 mai'], ['xlogo', 'X', '11 déc.'], ['bsky', 'Bluesky', '12 avr.'], ['ig', 'Instagram', '9 juil.'], ['threads', 'Threads', '2 sept.']].slice(0, n)
        .map(([icon, label, text], k) => ({ href: 'https://example.com/a/' + k, out: true, icon, label, text }));
      ds.viewer(null, [{ src: '/photo/38.svg?w=1200&h=800', caption: n + ' posts', links: sites.concat({ href: '#chiffres', text: 'Ses chiffres (' + n + ')', end }) }, { src: '/photo/39.svg?w=800&h=1200' }]);
      await document.fonts.ready;
      const frames = () => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
      await frames();
      const v = document.querySelector('.viewer.is-open'), r = e => e.getBoundingClientRect(), links = v.querySelector('.viewer-links'), box = r(links);
      const all = [...links.querySelectorAll('a, button')], fig = all.find(x => /Ses chiffres/.test(x.textContent)), row = links.querySelector('.viewer-sites'), last = all.filter(x => x.target).pop();
      const pad = parseFloat(getComputedStyle(row).paddingRight) || 0, more = () => ['left', 'right'].map(k => row.classList.contains('has-more-' + k)).join();
      const out = { lines: new Set(all.map(x => Math.round(r(x).top))).size, top: Math.round(r(fig).top - r(all[0]).top), right: Math.round(box.right - r(fig).right),
        left: Math.round(r(all[0]).left - box.left), room: Math.round(r(fig).left - (r(row).right - pad)), more: more(),
        days: [...row.querySelectorAll('.viewer-site-text')].map(x => Math.round(r(x).width)).join(), said: all.filter(x => x.target).map(x => x.textContent).join('|') };
      row.scrollLeft = row.scrollWidth;
      await frames();
      out.scrolled = more();
      out.last = Math.round(r(row).right - pad - r(last).right);
      ds.viewer.close();
      return out;
    };
    return { end: await look(true), plain: await look(undefined), two: await alone(2, true), five: await alone(5, true), bare: await alone(2, undefined) };
  });
  // « Retirer » in the middle of each tile was in the way of the finger that opens it (Studio, 9.0.5): a cross in the
  // corner that never opens the viewer; where the photo was posted as logos, no text, no veil, opening it as the rest
  // « On voit pas ton txt » (9.0.8): a caption cut with « … »; on as many lines as it needs, and no photo moves for it
  const wraps = page => page.evaluate(async () => {
    const ready = () => new Promise(ok => { const t = setInterval(() => { const i = document.querySelector('.viewer.is-open .viewer-stage img:not(.viewer-peek)');
      if (i && i.complete && i.naturalWidth && !i.classList.contains('is-loading') && !i.classList.contains('is-placeholder')) { clearInterval(t); requestAnimationFrame(() => requestAnimationFrame(ok)); } }, 20); });
    const long = '1R6A3860-Modifier · jamais en preview, dans la série « Clair de lune sur la lagune », avec Awa Diop, Léa Martin et Nora Vidal, un matin de brume au bord de l’eau, '
      + 'quand la lumière passe à peine les collines et que le village dort encore ; la série entière attend son tour, dix-huit photos, deux versions de chacune, et ce texte doit se lire jusqu’au bout';
    const look = () => { const v = document.querySelector('.viewer.is-open'), r = e => e.getBoundingClientRect(), n = v.querySelector('.viewer-name'), i = r(v.querySelector('.viewer-stage img:not(.viewer-peek)'));
      const g = document.createRange(); g.selectNodeContents(n); const text = [...g.getClientRects()], lh = parseFloat(getComputedStyle(n).lineHeight), mid = i.top + i.height / 2;
      return { img: [i.left, i.top, i.width, i.height].map(Math.round).join(), bar: Math.round(r(v.querySelector('.viewer-bar')).height), lines: new Set(text.map(x => Math.round(x.top))).size,
        whole: n.scrollWidth <= n.clientWidth + 1 && text.every(x => x.right <= r(n).right + 0.5), low: Math.round(r(n).bottom - Math.max(...text.map(x => x.bottom))) <= Math.ceil(lh / 2),
        arrows: [v.querySelector('.viewer-prev'), v.querySelector('.viewer-next')].map(a => Math.round(r(a).top + r(a).height / 2 - mid)).join() }; };
    const v = ds.viewer(null, [{ src: '/photo/62.svg?w=1200&h=800', caption: 'AP_1203 · une ligne' }, { src: '/photo/63.svg?w=1200&h=800', caption: long }, { src: '/photo/64.svg?w=1200&h=800', caption: 'AP_1205' }]);
    await document.fonts.ready; await ready();
    const one = look(); v.next(); await ready(); const two = look(); v.next(); await ready(); const back = look(); v.close();
    return { one, two, back };
  });
  // « que le nom ouvre sa fiche de l'Annuaire » (Studio, 9.0.8): a caption in parts, a person's name a gold link
  const told = async (page, mouse) => {
    const open = (cap, i) => page.evaluate(async ([cap, i]) => {
      ds.viewer(null, [{ src: '/photo/60.svg?w=1200&h=800', caption: cap }, { src: '/photo/61.svg?w=800&h=1200', caption: 'AP_1205 · Léa Martin' }], { start: i });
      await document.fonts.ready;
      await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
    }, [cap, i]);
    const NORA = ['AP_1204 · ', { text: 'Nora Vidal', href: '#annuaire/nora' }];
    await open(NORA, 0);
    const out = await page.evaluate(() => {
      const v = document.querySelector('.viewer.is-open'), n = v.querySelector('.viewer-name'), a = n.querySelector('a'), cs = e => getComputedStyle(e), r = e => e.getBoundingClientRect();
      const probe = ds.h('i', { style: 'color: var(--accent)' }); document.body.append(probe); const gold = cs(probe).color; probe.remove();
      return { text: n.textContent, alt: v.querySelector('.viewer-stage img:not(.viewer-peek)').alt, inline: a && a.parentNode === n && !a.querySelector('svg') && !a.getAttribute('aria-hidden'),
        gold: a && cs(a).color === gold, role: a && [cs(a).fontSize === cs(n).fontSize, cs(a).fontWeight === cs(n).fontWeight, cs(a).textTransform, cs(a).textDecorationLine, cs(a).borderTopStyle].join(),
        lines: Math.round(r(n).height / parseFloat(cs(n).lineHeight)) };
    });
    out.named = await page.getByRole('link', { name: 'Nora Vidal', exact: true }).count();
    if (mouse) {
      await page.hover('.viewer.is-open .viewer-name a');
      out.hover = await page.evaluate(() => getComputedStyle(document.querySelector('.viewer.is-open .viewer-name a')).textDecorationLine);
      await page.mouse.move(2, 2);
    }
    for (let k = 0; k < 12 && !(await page.evaluate(() => !!document.activeElement.closest('.viewer-name'))); k++) await page.keyboard.press('Tab');
    out.ring = await page.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return [a.textContent, cs.outlineStyle, cs.outlineWidth].join(); });
    await page.click('.viewer.is-open .viewer-name a');
    out.followed = await page.evaluate(async () => { await new Promise(ok => setTimeout(ok, 50)); const h = location.hash; history.replaceState(null, '', location.pathname); return [h, !!document.querySelector('.viewer.is-open')].join(); });
    // a plain caption as before; a script's address is no link
    await open(NORA, 1);
    out.plain = await page.evaluate(() => { const n = document.querySelector('.viewer.is-open .viewer-name'), cs = getComputedStyle(n); return [n.textContent, n.children.length, cs.textOverflow, cs.overflow].join(); });
    await page.evaluate(() => ds.viewer.close());
    await open(['AP_1206 · ', { text: 'Nora', href: 'javascript:alert(1)' }], 0);
    out.unsafe = await page.evaluate(() => { const n = document.querySelector('.viewer.is-open .viewer-name'); return [n.textContent, n.querySelectorAll('a').length].join(); });
    await page.evaluate(() => ds.viewer.close());
    // too long for its line: it wraps rather than hide the link
    await open(['AP_1207 · le col au matin, dans la brume avant le lever du soleil, avec ', { text: 'Nora Vidal', href: '#annuaire/nora' }, ' et Léa Martin'], 0);
    out.long = await page.evaluate(() => { const n = document.querySelector('.viewer.is-open .viewer-name'), a = n.querySelector('a'), r = e => e.getBoundingClientRect();
      return { lines: Math.round(r(n).height / parseFloat(getComputedStyle(n).lineHeight)), inside: r(a).right <= r(n).right + 0.5 && r(a).bottom <= r(n).bottom + 0.5 && r(a).left >= r(n).left - 0.5 }; });
    await page.evaluate(() => ds.viewer.close());
    // a link an iPhone lays on a word of it (9.0.9): the caption's colour, and the viewer leaves it to the phone
    await open(['AP_1208 · ', { text: 'Nora Vidal', href: '#annuaire/nora' }, ' · 12 déc.'], 0);
    out.detected = await page.evaluate(() => {
      const n = document.querySelector('.viewer.is-open .viewer-name'), t = n.lastChild, w = t.splitText(t.data.indexOf('12 déc.')), a = document.createElement('a');
      a.href = 'x-apple-data-detectors://0'; a.setAttribute('x-apple-data-detectors', 'true'); w.replaceWith(a); a.append(w);
      let kept = null; const seen = e => { kept = e.defaultPrevented; e.preventDefault(); };
      window.addEventListener('click', seen); a.click(); window.removeEventListener('click', seen);
      const cs = getComputedStyle(a);
      return [cs.color === getComputedStyle(n).color, cs.textDecorationLine, kept, !!document.querySelector('.viewer.is-open')].join();
    });
    await page.evaluate(() => ds.viewer.close());
    return out;
  };
  const tiles = async (page, touch) => {
    await page.evaluate(() => {
      window.removed = [];
      const g = ds.h('div', { id: 'tiles', class: 'photogrid is-flush', 'data-viewer': '.is-pickable' }, [['91', ['patreon', 'xlogo', 'ig']], ['92', []]].map(([n, nets]) => {
        const src = '/photo/' + n + '.svg?w=1200&h=800', x = ds.h('button', { class: 'tile-remove', type: 'button', 'aria-label': 'Retirer la photo ' + n }, [ds.ico('close')]);
        x.addEventListener('click', () => removed.push(n));
        return ds.h('div', { class: 'has-tools is-pickable', 'data-src': src, 'data-caption': 'Photo ' + n }, [ds.h('a', { href: src }, [ds.h('img', { src: '/photo/' + n + '.svg?w=300&h=200', width: '300', height: '200', alt: 'Photo ' + n })]),
          nets.length ? ds.h('span', { class: 'tile-marks', role: 'img', 'aria-label': 'Postée sur Patreon, X et Instagram' }, nets.map(i => ds.ico(i))) : null, x]);
      }));
      document.body.prepend(g);
      scrollTo(0, 0);
      ds.photogrid(g, { sizes: [160], size: 160, masonry: false });
    });
    await page.waitForFunction(() => [...document.querySelectorAll('#tiles img')].every(i => i.complete && i.naturalWidth));
    // the pointer off the tiles, which start at the page's top left corner
    const off = await page.evaluate(() => [innerWidth - 2, innerHeight - 2]);
    const seen = () => page.evaluate(() => getComputedStyle(document.querySelector('#tiles .tile-remove')).opacity);
    const settled = v => page.waitForFunction(v => getComputedStyle(document.querySelector('#tiles .tile-remove')).opacity === v, v).catch(() => {});
    await page.mouse.move(off[0], off[1]);
    if (!touch) await settled('0');
    const t = await page.evaluate(() => {
      const r = e => e.getBoundingClientRect(), [one, two] = document.querySelectorAll('#tiles > div'), box = r(one), x = one.querySelector('.tile-remove'), xb = r(x), m = one.querySelector('.tile-marks'), mb = r(m);
      const at = (px, py) => document.elementFromPoint(px, py), cx = xb.left + xb.width / 2, cy = xb.top + xb.height / 2, icons = [...m.querySelectorAll('.ico')].map(r), ic = icons[0];
      const under = at(ic.left + ic.width / 2, ic.top + ic.height / 2);
      return { size: [Math.round(xb.width), Math.round(xb.height)], corner: [Math.round(xb.top - box.top), Math.round(box.right - xb.right)], rest: getComputedStyle(x).opacity, reach: getComputedStyle(x).display !== 'none' && getComputedStyle(x).visibility === 'visible' && x.tabIndex === 0,
        disc: 2 * parseFloat(getComputedStyle(x).getPropertyValue('--thumb-x-r')), finger: [at(cx, cy), at(cx - 20, cy), at(cx, cy + 20), at(cx + 20, cy), at(cx, cy - 20)].every(e => e && e.closest('.tile-remove') === x),
        marks: [Math.round(mb.left - box.left), Math.round(box.bottom - mb.bottom)], icons: icons.map(i => Math.round(i.width)).join(), apart: mb.right <= xb.left || mb.top >= xb.bottom,
        through: !!under && one.contains(under) && !m.contains(under), quiet: getComputedStyle(m).pointerEvents === 'none' && !m.textContent.trim() && getComputedStyle(m).backgroundColor !== 'rgba(0, 0, 0, 0)',
        bare: !one.querySelector('.tile-caption') && !two.querySelector('.tile-marks, .tile-caption') && mb.width < box.width / 2, at: [Math.round(cx), Math.round(cy), Math.round(ic.left + ic.width / 2), Math.round(ic.top + ic.height / 2)] };
    });
    t.named = await page.getByRole('img', { name: 'Postée sur Patreon, X et Instagram', exact: true }).count();
    // « option B » (Alexis, 9.0.5): where a pointer hovers, the cross only on the tile under it, or under the keyboard
    if (!touch) {
      await page.mouse.move(t.at[2], t.at[3] - 40); await settled('1'); t.hover = await seen();
      await page.mouse.move(off[0], off[1]); await settled('0'); t.away = await seen();
      await page.focus('#tiles > div:first-child > a'); await page.keyboard.press('Tab'); await settled('1');
      t.focus = [await seen(), await page.evaluate(() => document.activeElement.classList.contains('tile-remove'))];
      await page.evaluate(() => document.activeElement.blur());
    }
    const press = (px, py) => touch ? page.touchscreen.tap(px, py) : page.mouse.click(px, py);
    await press(t.at[0], t.at[1]);
    await page.waitForFunction(() => window.removed.length === 1);
    t.removed = await page.evaluate(() => ({ removed: window.removed.join(), open: !!document.querySelector('.viewer.is-open') }));
    await press(t.at[2], t.at[3]);
    await page.waitForFunction(() => document.querySelector('.viewer.is-open'));
    t.opened = await page.evaluate(() => { const v = document.querySelector('.viewer.is-open'), n = v.querySelector('.viewer-name');
      return { caption: n.textContent, size: getComputedStyle(n).fontSize, text: getComputedStyle(document.documentElement).getPropertyValue('--type-text-size').trim() }; });
    await page.evaluate(() => { ds.viewer.close(); document.getElementById('tiles').remove(); });
    return t;
  };
  // « seulement les logos des réseaux où la photo est parue, et la date » (Studio's « Images postées », 9.1.0), in tiles
  // of 140px: three logos and a short date, three logos alone, four and a long date
  const dated = async page => {
    await page.evaluate(async () => {
      const g = ds.h('div', { id: 'dated', class: 'photogrid is-flush', style: 'width: 280px' }, [[['patreon', 'xlogo', 'ig'], '14 déc.'], [['patreon', 'xlogo', 'ig'], ''], [['patreon', 'xlogo', 'bsky', 'ig'], '14 déc. 2025']].map(([nets, day], k) => {
        const src = '/photo/' + (93 + k) + '.svg?w=300&h=200';
        return ds.h('div', { 'data-src': src }, [ds.h('a', { href: src }, [ds.h('img', { src, width: '300', height: '200', alt: 'Photo ' + k })]),
          ds.h('span', { class: 'tile-marks', role: 'img', 'aria-label': 'Postée' }, nets.map(i => ds.ico(i)).concat(day ? [ds.h('span', { class: 'tile-marks-date', text: day })] : []))]);
      }));
      document.body.prepend(g);
      scrollTo(0, 0);
      ds.photogrid(g, { sizes: [140], size: 140, masonry: false });
      await document.fonts.ready;
    });
    await page.waitForFunction(() => [...document.querySelectorAll('#dated img')].every(i => i.complete && i.naturalWidth));
    const d = await page.evaluate(() => {
      const r = e => e.getBoundingClientRect(), mid = b => b.top + b.height / 2, [one, two, three] = document.querySelectorAll('#dated > div');
      const within = (a, b) => a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5;
      // the cartouche over the whitest photo, against its white text
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
      const onWhite = m => { cv.fillStyle = '#fff'; cv.fillRect(0, 0, 1, 1); cv.fillStyle = getComputedStyle(m).backgroundColor; cv.fillRect(0, 0, 1, 1); cv.fillStyle = getComputedStyle(m).color; const ink = cv.fillStyle;
        const d = cv.getImageData(0, 0, 1, 1).data, a = lum(d), b = lum([1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16))); return Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100; };
      const look = tile => { const m = tile.querySelector('.tile-marks'), day = m.querySelector('.tile-marks-date'), icons = [...m.querySelectorAll('.ico')].map(r), last = icons[icons.length - 1], mb = r(m);
        return { tile: Math.round(r(tile).width), inside: within(mb, r(tile)), size: [Math.round(mb.width), Math.round(mb.height)], wrap: getComputedStyle(m).flexWrap, ground: getComputedStyle(m).backgroundColor, read: onWhite(m),
          day: day && { lines: day.getClientRects().length, whole: within(r(day), mb) && day.scrollWidth <= Math.ceil(r(day).width), beside: r(day).left >= last.right, under: r(day).top >= last.bottom,
            gap: Math.round((r(day).left - last.right) * 10) / 10, off: Math.abs(mid(r(day)) - mid(last)), font: getComputedStyle(day).fontSize, white: getComputedStyle(day).color === getComputedStyle(m).color,
            digits: getComputedStyle(day).fontVariantNumeric } }; };
      const b = r(one.querySelector('.tile-marks-date')), under = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return { short: look(one), bare: look(two), long: look(three), through: !!under && one.contains(under) && !one.querySelector('.tile-marks').contains(under),
        caption: getComputedStyle(document.documentElement).getPropertyValue('--type-caption-size').trim(), white: getComputedStyle(one.querySelector('.tile-marks')).color,
        medium: (() => { const e = ds.h('i', { style: 'background: var(--overlay-black-medium)' }); document.body.append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })() };
    });
    await page.evaluate(() => document.getElementById('dated').remove());
    return d;
  };
  // « à 390px avec trois ou quatre liens » (9.0.2), under an iPhone's notch and bar
  const p390 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const m = await p390.newPage();
  watch(m);
  await m.goto(base + '/checks/photo.html');
  await m.waitForFunction(() => window.pg && window.bound);
  const X = { href: 'https://example.com/x/1', out: true, text: 'X · 10 juil.' }, IG = { href: 'https://example.com/ig/1', out: true, text: 'Instagram · 9 juil.' },
    BS = { href: 'https://example.com/bs/1', out: true, text: 'Bluesky · 9 juil.' }, FIG = { href: '#chiffres', text: 'Ses chiffres' };
  const bottom = async (links, actions, safe) => {
    await m.evaluate(([links, actions, safe]) => {
      window.acted = [];
      const v = document.querySelector('body > .viewer');
      if (v) v.style.cssText = safe ? '--safe-top: 47px; --safe-bottom: 34px;' : '';
      ds.viewer(null, [{ src: '/photo/7.svg?w=1200&h=800', caption: 'Le col au matin, dans la brume avant le lever du soleil', links,
        actions: actions.map(t => ({ text: t, icon: 'check', onClick: (i, it, h) => acted.push([i, it.caption, typeof h.update]) })) }, { src: '/photo/9.svg?w=800&h=1200' }]);
    }, [links, actions, safe]);
    await still(m);
    return m.evaluate(() => {
      const v = document.querySelector('.viewer.is-open'), r = e => e.getBoundingClientRect(), bar = r(v.querySelector('.viewer-bar')), n = r(v.querySelector('.viewer-name'));
      const all = [...v.querySelectorAll('.viewer-links a, .viewer-links button')], items = all.map(r), x = r(v.querySelector('.viewer-close')), c = r(v.querySelector('.viewer-count'));
      const i = r(v.querySelector('.viewer-stage img:not(.viewer-peek)')), pad = parseFloat(getComputedStyle(v.querySelector('.viewer-bar')).paddingBottom);
      const apart = items.every((a, k) => items.every((b, j) => j <= k || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top));
      // a line that does not hold its links scrolls; what it hides is out of its box, not out of the screen
      const rows = [...v.querySelectorAll('.viewer-links > *')].map(g => ({ g, box: r(g), more: g.scrollWidth > g.clientWidth + 1 }));
      const held = all.every(a => { const w = rows.find(o => o.g.contains(a)), q = r(a); return w && (w.more || (q.left >= w.box.left && q.right <= w.box.right)); });
      return { lines: new Set(items.map(a => Math.round(a.top))).size, inside: held && rows.every(o => o.box.left >= 12 && o.box.right <= innerWidth - 12), apart, wide: document.documentElement.scrollWidth <= innerWidth,
        high: Math.min(...items.map(a => Math.round(a.height))), under: items.every(a => a.top >= n.bottom), full: Math.round(n.width) === Math.round(bar.width) - 32,
        whole: all.every(a => a.scrollWidth <= a.clientWidth + 1 && getComputedStyle(a).flexShrink === '0'),
        fades: rows.map(o => (o.more ? 'défile' : 'tient') + ':' + (o.g.classList.contains('has-more-right') ? '→' : '') + (getComputedStyle(o.g).maskImage !== 'none' ? 'fondu' : '')).join(' '),
        logos: [...v.querySelectorAll('.viewer-site-logo')].map(x => getComputedStyle(x).display === 'none' ? 0 : Math.round(r(x).width)).join(),
        names: [...v.querySelectorAll('.viewer-site-text')].map(x => Math.round(r(x).width)).join(), tips: [...v.querySelectorAll('.viewer-sites > a')].map(x => x.title).join('|'),
        count: { line: Math.abs(c.top - x.top) < 1 && Math.abs(c.height - x.height) < 1, top: Math.round(c.top), left: Math.round(c.left), above: c.bottom <= i.top }, pad: Math.round(pad) };
    });
  };
  // « au plus deux lignes sur téléphone » (Studio, 9.0.4): three posts took five lines, one per pill
  const POSTS = [X, IG, BS, { href: 'https://example.com/p/1', out: true, text: 'Patreon · 18 févr. 2025' }, { href: 'https://example.com/p/2', out: true, text: 'Patreon · 3 mars 2025' },
    { href: 'https://example.com/p/3', out: true, text: 'Patreon · 12 avr. 2025' }], TWO = ['Ne plus signaler', 'C’est voulu'];
  const SD = [await dates(m)];
  const SB = [await steady(m)];
  const SC = [await centred(m)];
  const W4 = await bottom([X, IG, BS, FIG], [], false);
  const W3 = await bottom([X, IG, FIG], ['C’est voulu'], false);
  await m.tap('.viewer.is-open .viewer-links button.go-link');
  const tapped = await m.evaluate(() => ({ open: !!document.querySelector('.viewer.is-open'), hash: location.hash, acted: window.acted }));
  const W1 = await bottom([IG], [], true);
  const L = [];
  for (const n of [1, 3, 6]) L.push(await bottom(POSTS.slice(0, n), TWO, false));
  // « le logo du réseau au lieu de son nom » (Studio, 9.0.4), and of its date (Alexis, 9.0.7): three posts on a phone's line, six scroll
  const LOGOS = [['i-patreon', 'Patreon', '18 févr. 2025'], ['i-xlogo', 'X', '30 sept. 2024'], ['i-bsky', 'Bluesky', '12 avr. 2025'], ['i-ig', 'Instagram', '9 juil. 2025'],
    ['i-patreon', 'Patreon', '12 juin 2024'], ['i-xlogo', 'X', '3 mars 2025']].map(([icon, label, text], k) => ({ href: 'https://example.com/l/' + k, out: true, icon, label, text }));
  const G = [];
  for (const n of [2, 3, 6]) G.push(await bottom(LOGOS.slice(0, n), TWO, false));
  const named = await m.getByRole('link', { name: 'Patreon, 18 févr. 2025', exact: true }).count();
  const end = await m.evaluate(async () => {
    const g = document.querySelector('.viewer.is-open .viewer-sites');
    g.scrollLeft = g.scrollWidth;
    await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
    return g.className;
  });
  await m.evaluate(() => ds.viewer.close());
  const CO = [await corner(m)];
  const TI = [await tiles(m, true)];
  const DA = [await dated(m)];
  const TO = [await told(m, false)];
  const WR = [await wraps(m)];
  assert(W4.lines === 2 && W4.inside && W4.apart && W4.wide && W4.under && W4.full && W3.lines === 2 && W3.inside && W3.apart && W3.wide,
    'à 390px, quatre liens, ou trois et une action : les posts sur une ligne sous la légende, qui a toute la largeur, les pages et les actions sur la suivante ; rien ne déborde ni ne se chevauche ' + JSON.stringify([W4, W3]));
  assert(L.every(l => l.lines <= 2 && l.inside && l.apart && l.wide && l.under && l.whole && l.high >= 44) && L[0].lines === 2 && L[0].fades === 'tient: tient:'
    && L[1].fades.startsWith('défile:→fondu') && L[2].fades.startsWith('défile:→fondu') && end === 'viewer-sites has-more-left',
    'à 390px, un, trois ou six posts et deux actions : jamais plus de deux lignes sous la légende ; une pastille n’est jamais coupée, la ligne qui ne la tient pas défile de côté, fondue du côté où il en reste ' + JSON.stringify([L, end]));
  assert(G.every(g => g.lines === 2 && g.inside && g.apart && g.wide && g.whole && g.high >= 44 && /^16(,16)*$/.test(g.logos) && /^1(,1)*$/.test(g.names)) && G[0].fades === 'tient: tient:'
    && G[1].fades === 'tient: tient:' && G[2].fades.startsWith('défile:→fondu') && named === 1 && G[0].tips === 'Patreon, 18 févr. 2025|X, 30 sept. 2024',
    'à 390px, un post avec son logo (icon) ne montre que lui et ↗, le nom du réseau (label) et la date lus mais cachés, et sous le pointeur (9.0.7) : trois tiennent sur la ligne, six la font défiler ' + JSON.stringify([G, named]));
  assert(W4.high >= 44 && W3.high >= 44 && W1.high >= 44, 'à 390px, les pastilles, les liens et l’action hauts d’un doigt (44px) ' + JSON.stringify([W4.high, W3.high, W1.high]));
  assert(W4.count.line && W4.count.left === 16 && W4.count.top === 16 && W4.count.above && W1.count.line && W1.count.top === 16 + 47 && W1.count.above && W1.pad === W4.pad + 34,
    'à 390px, le compteur en haut à gauche face à la croix, au-dessus de la photo, sous l’encoche ; la barre au-dessus de celle de l’iPhone ' + JSON.stringify([W4.count, W1.count, W4.pad, W1.pad]));
  assert(tapped.open && tapped.hash === '' && JSON.stringify(tapped.acted) === JSON.stringify([[0, 'Le col au matin, dans la brume avant le lever du soleil', 'function']]),
    'à 390px, le doigt sur une action la lance (onClick(i, item, handle)) sans fermer la visionneuse ' + JSON.stringify(tapped));
  await p390.close();
  const dctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), dp = await dctx.newPage();
  watch(dp);
  await dp.goto(base + '/checks/photo.html');
  await dp.waitForFunction(() => window.pg && window.bound);
  SD.push(await dates(dp));
  SB.push(await steady(dp));
  SC.push(await centred(dp));
  CO.push(await corner(dp));
  TI.push(await tiles(dp, false));
  DA.push(await dated(dp));
  TO.push(await told(dp, true));
  WR.push(await wraps(dp));
  const plain = await dp.evaluate(async () => {
    ds.viewer(null, [{ src: '/photo/35.svg?w=1200&h=800', caption: 'Deux posts', links: [{ href: 'https://example.com/w/1', out: true, icon: 'i-patreon', label: 'Patreon', text: '18 févr. 2025' },
      { href: 'https://example.com/w/2', out: true, text: 'Patreon, 18 févr. 2025' }] }, { src: '/photo/36.svg?w=800&h=1200' }]);
    await document.fonts.ready;
    await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
    const a = [...document.querySelectorAll('.viewer.is-open .viewer-sites > a')], r = e => e.getBoundingClientRect();
    const out = { texts: a.map(x => x.textContent).join(' | '), widths: a.map(x => Math.round(r(x).width * 10) / 10), logo: getComputedStyle(a[0].querySelector('.viewer-site-logo')).display, tips: a.map(x => x.title).join('|') };
    ds.viewer.close();
    return out;
  });
  // « la première ouverture montre 1080, chaque ouverture suivante la vignette » (Studio, 9.0.5): the big one, in the
  // browser's cache, came before the thumbnail, which then took its place
  await dp.evaluate(() => { const g = document.createElement('div'); g.id = 'cached'; g.className = 'photogrid'; g.setAttribute('data-viewer', 'a');
    g.innerHTML = '<a href="/cached/wide-323.jpg"><img src="/cached/card-142.jpg" alt="Une photo déjà vue"></a>'; document.body.prepend(g); scrollTo(0, 0); });
  await dp.waitForFunction(() => document.querySelector('#cached img').complete);
  const cached = [];
  for (let k = 0; k < 4; k++) {
    await dp.click('#cached a');
    await dp.waitForFunction(() => { const i = document.querySelector('.viewer.is-open .viewer-stage img:not(.viewer-peek)'); return i && i.naturalWidth && !i.classList.contains('is-loading') && !i.classList.contains('is-placeholder'); });
    cached.push(await dp.evaluate(() => document.querySelector('.viewer.is-open .viewer-stage img:not(.viewer-peek)').naturalWidth));
    await dp.keyboard.press('Escape');
    await dp.waitForFunction(() => !document.querySelector('.viewer.is-open'));
  }
  await dctx.close();
  assert(cached.every(n => n === 1920), 'ds.viewer : une photo déjà ouverte (la grande dans le cache du navigateur) s’ouvre en grand chaque fois, et non à la taille de sa vignette ' + JSON.stringify(cached));
  assert(plain.texts === 'Patreon, 18 févr. 2025 | Patreon, 18 févr. 2025' && plain.widths[0] === plain.widths[1] && plain.logo === 'none' && plain.tips === 'Patreon, 18 févr. 2025|',
    'à 1280px, un post avec son logo s’écrit comme un lien sans : son nom, sa date, sans logo, aussi large ; son nom et sa date aussi sous le pointeur (9.0.7) ' + JSON.stringify(plain));
  assert(TI.every(t => t.size.join() === '44,44' && t.corner.join() === '0,0' && t.reach && t.disc >= 22 && t.disc <= 28 && t.finger && t.removed.removed === '91' && !t.removed.open),
    'à 390px et à 1280px, la croix d’une case (.tile-remove) dans son coin en haut à droite, dans l’ordre de tabulation, un disque de 22 à 28px et une cible de 44px ; la toucher la retire sans ouvrir la visionneuse ' + JSON.stringify(TI.map(t => [t.size, t.corner, t.reach, t.disc, t.finger, t.removed])));
  assert(TI[0].rest === '1' && TI[1].rest === '0' && TI[1].hover === '1' && TI[1].away === '0' && TI[1].focus[0] === '1' && TI[1].focus[1],
    'la croix d’une case toujours visible à 390px au doigt ; à 1280px à la souris, cachée au repos, montrée au survol de la case et au focus du clavier ' + JSON.stringify(TI.map(t => [t.rest, t.hover, t.away, t.focus])));
  assert(TI.every(t => t.marks.join() === '8,8' && t.icons === '12,12,12' && t.apart && t.through && t.quiet && t.bare && t.named === 1 && t.opened.caption === 'Photo 91'),
    'à 390px et à 1280px, les logos d’une case (.tile-marks) en bas à gauche, petits, sans texte ni voile, loin de la croix, leur nom lu ; le doigt sur eux ouvre la photo ; une case sans post n’a rien ' + JSON.stringify(TI.map(t => [t.marks, t.icons, t.apart, t.through, t.quiet, t.bare, t.named, t.opened.caption])));
  assert(DA.every(d => d.short.tile === 140 && d.short.inside && d.short.day.lines === 1 && d.short.day.whole && d.short.day.beside && d.short.day.gap === 6 && d.short.day.off <= 0.5
    && d.short.day.font === d.caption && d.short.day.white && d.white === 'rgb(255, 255, 255)' && d.short.day.digits === 'tabular-nums' && d.through
    && d.bare.inside && d.bare.wrap === 'nowrap' && d.bare.size.join() === '60,20' && d.bare.ground === d.medium && d.long.inside && d.long.day.lines === 1 && d.long.day.whole && (d.long.day.beside || d.long.day.under)
    && d.short.read >= 4.5 && d.long.read >= 4.5),
    'à 390 et 1280px, dans une case de 140px, la date d’un post (.tile-marks-date) sur une ligne à côté de trois logos, à l’écart du cartouche, sur leur milieu, au rôle légende, blanche, en chiffres tabulaires, '
    + 'lisible (4,5:1) même sur une photo toute blanche ; le doigt sur elle ouvre la photo ; sans date le cartouche ne change pas ; une date trop longue passe entière dessous ; le cartouche ne dépasse jamais la case (9.1.0) ' + JSON.stringify(DA));
  assert(TI.every(t => t.opened.size === t.opened.text), 'ds.viewer : la ligne de la légende au rôle texte, et non plus légende, à 390 et à 1280px (Alexis, 9.0.5) ' + JSON.stringify(TI.map(t => t.opened)));
  assert(TO.every(t => t.text === 'AP_1204 · Nora Vidal' && t.alt === t.text && t.inline && t.gold && t.role === 'true,true,none,none,none' && t.lines === 1 && t.named === 1
    && t.ring === 'Nora Vidal,solid,2px' && t.followed === '#annuaire/nora,false'),
    'ds.viewer, à 390 et 1280px : une légende en morceaux, le nom un lien en or dans les lettres de la légende, sans soulignement, capitales ni flèche, lu dans sa phrase ; l’anneau du clavier ; le toucher ferme la visionneuse et suit l’adresse (Studio, 9.0.8) ' + JSON.stringify(TO));
  assert(TO[1].hover === 'underline' && TO.every(t => t.plain === 'AP_1205 · Léa Martin,0,clip,visible' && t.unsafe === 'AP_1206 · Nora,0' && t.long.inside) && TO[0].long.lines >= 2,
    'ds.viewer : souligné au survol ; une légende en texte, sans lien ; une adresse de script n’est pas un lien ; trop longue, une légende à lien passe à la ligne, le lien entier ' + JSON.stringify(TO.map(t => [t.hover, t.plain, t.unsafe, t.long])));
  assert(TO.every(t => t.detected === 'true,none,false,true'),
    'ds.viewer, à 390 et 1280px : un lien qu’un iPhone pose sur un mot de la légende (x-apple-data-detectors) garde sa couleur, sans soulignement, et la visionneuse le laisse au téléphone, ouverte (9.0.9) ' + JSON.stringify(TO.map(t => t.detected)));
  assert(WR.every(w => w.two.lines >= 2 && w.two.whole && w.one.lines === 1 && w.one.low && w.back.low && w.one.img === w.two.img && w.two.img === w.back.img && w.one.bar === w.two.bar && w.two.bar === w.back.bar
    && [w.one, w.two, w.back].every(x => x.arrows.split(',').every(d => Math.abs(d) <= 1))),
    'ds.viewer, à 390 et 1280px : une longue légende sur autant de lignes qu’il lui faut, jamais coupée ; d’une légende d’une ligne à une de plusieurs, la photo ne bouge pas, la barre garde sa hauteur, la courte au bas de sa place ; les flèches au milieu de la photo (9.0.8) ' + JSON.stringify(WR));
  const [cp, cd] = CO;
  assert(cp.end.order === 'Patreon | X | Bluesky | Instagram | Ne plus signaler | Ses chiffres (4)' && cp.end.lines === 2 && cp.end.same && cp.end.right === 0 && cp.end.left === 0 && cp.end.end && cp.end.apart > 12
    && cp.plain.order === 'Patreon | X | Bluesky | Instagram | Ses chiffres (4) | Ne plus signaler' && cp.plain.lines === 2 && cp.plain.left === 0 && cp.plain.apart < 0 && !cp.plain.end,
    'à 390px, un lien end: true au bord droit de la seconde ligne, les actions à gauche ; sans lui, rien ne bouge ' + JSON.stringify(cp));
  assert(cd.end.order === cp.end.order && cd.end.lines === 1 && cd.end.same && cd.end.right === 0 && cd.end.after === 12 && cd.end.apart > 12 && cd.plain.lines === 1 && cd.plain.after > 12,
    'à 1280px, un lien end: true dans le coin en bas à droite, sur la ligne des posts et de l’action qui les suit ; sans lui, rien ne bouge ' + JSON.stringify(cd));
  assert(cp.two.lines === 1 && cp.two.top === 0 && cp.two.right === 0 && cp.two.left === 0 && cp.two.room === 12 && cp.two.more === 'false,false' && cp.two.days === '1,1' && cp.two.said === 'Patreon, 8 mai|X, 11 déc.'
    && cp.five.lines === 1 && cp.five.top === 0 && cp.five.right === 0 && cp.five.left === 0 && cp.five.room === 12 && cp.five.more === 'false,true' && cp.five.scrolled === 'true,false' && cp.five.last === 0
    && cp.bare.lines === 2,
    'à 390px, sans action, le lien end: true au bord droit de la ligne des posts, qui défilent dans la place qui reste avec leurs fondus ; deux posts, leurs logos sans date (lue), tiennent sans fondu (9.0.7) ; sans lui, deux lignes comme avant (Studio, 9.0.6) ' + JSON.stringify([cp.two, cp.five, cp.bare]));
  assert(cd.two.lines === 1 && cd.two.right === 0 && cd.five.lines === 1 && cd.five.right === 0 && cd.bare.lines === 1,
    'à 1280px, sans action, rien ne change : une ligne, le lien end: true dans le coin ' + JSON.stringify([cd.two, cd.five, cd.bare]));
  assert(CO.every(c => c.end.titles === 'Le post 1,Le post 2,Le post 3,Le post 4'), 'ds.viewer : le title d’un lien s’affiche sous le pointeur (9.0.5) ' + JSON.stringify(CO.map(c => c.end.titles)));
  assert(SC.every(d => ['one', 'links', 'back', 'end', 'alone', 'five', 'fiveNext'].every(k => Math.abs(d[k].prev) <= 1 && Math.abs(d[k].next) <= 1)) && SC.every(d => d.five.bar >= d.one.bar + 50)
    && SC[0].links.bar > SC[0].one.bar && SC[0].links.photo < SC[0].one.photo && SC[0].alone.bar < SC[0].end.bar,
    'ds.viewer, à 390px et à 1280px : les flèches au milieu de la photo et non de l’écran, sous une barre d’une ligne, de liens et d’actions (un lien au bout aussi, avec ou sans action), ou de cinq lignes ; elles la suivent quand elle change ; sans action, la barre a une ligne de moins à 390px ' + JSON.stringify(SC));
  assert(SB.every(d => d.placeholder && d.open.length === 1 && d.next.length === 1 && d.next[0] === d.open[0] && d.tall.length === 1),
    'ds.viewer, à 390px et à 1280px : la vignette en attendant tient la boîte de la photo, qui ne bouge pas quand la grande arrive, lente ; la suivante, de même forme, à la même place malgré sa longue légende et sans liens ; une photo haute ne bouge pas non plus ' + JSON.stringify(SB));
  assert(SD.every(d => d.inside && d.apart && d.photos === 1 && d.tall === 1 && d.font && d.texts === '12 déc. | 1er sept. | 24 août/2025 | 1er nov./2024 | 12 sept. | 21 juil./2025 | 1er févr./2024'),
    'ds.viewer.strip, à 390px et à 1280px : une date d’une autre année a son année sur sa propre ligne, dans les lettres de la légende ; aucune date, ni un chiffre écrit en entier, ne dépasse sa vignette ni ne touche sa voisine ; vignettes et cases de même hauteur ' + JSON.stringify(SD));

  const rctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const r = await rctx.newPage();
  watch(r);
  await r.goto(base + '/renew.html');
  const loaded = (k, v) => r.waitForFunction(([k, v]) => { const im = document.querySelector(`[data-signed-image="${k}"]`);
    return im.complete && im.naturalWidth > 0 && im.currentSrc.includes('v=' + v); }, [k, v], { timeout: 5000 }).catch(() => {});
  const look = () => r.evaluate(() => [...document.images].map(im => ({ key: im.dataset.signedImage, src: im.getAttribute('src'), srcset: im.getAttribute('srcset'),
    sizes: im.getAttribute('sizes'), current: im.currentSrc.replace(location.origin, ''), shown: im.complete && im.naturalWidth > 0 })));
  await loaded('a', 1); await loaded('b', 1);
  await r.waitForFunction(() => /v=2/.test(document.querySelector('[data-signed-image="c"]').getAttribute('src')), null, { timeout: 5000 }).catch(() => {});
  await r.waitForTimeout(500); // long enough for a third ask, were there one
  const [ra, rb, rc] = await look(), asks = imageAsks;
  assert(ra.shown && ra.srcset === '/photo/1.svg?w=300&h=200&v=1 300w, /photo/1.svg?w=600&h=400&v=1 600w' && /^\/photo\/1\.svg\?w=300&h=200&v=1$/.test(ra.current)
    && rb.shown && rb.srcset === null && rb.sizes === null && rb.current === '/photo/2.svg?w=300&h=200&v=1' && !rc.shown && asks === 2,
    'ds.images.renew : le srcset signé de nouveau remplace l’ancien, un srcset sans nouvelles adresses s’en va, trois images en une demande, deux essais pour un fichier disparu ' + JSON.stringify({ ra, rb, rc, asks }));
  for (const v of [3, 4]) {
    await r.evaluate(() => { const im = document.querySelector('[data-signed-image="a"]'); im.srcset = '/lapsed/a-300.svg 300w'; im.src = '/lapsed/a.svg'; });
    await loaded('a', v);
  }
  const [lapsedAgain] = await look();
  assert(lapsedAgain.shown && /v=4 300w/.test(lapsedAgain.srcset) && /v=4$/.test(lapsedAgain.current) && imageAsks === 4,
    'ds.images.renew : une image revenue redemande ses adresses chaque fois qu’elles expirent de nouveau ' + JSON.stringify({ lapsedAgain, asks: imageAsks }));
  await rctx.close();

  const sctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const s = await sctx.newPage();
  watch(s);
  await s.goto(base + '/csp.html');
  await s.waitForFunction(() => window.ds && window.ds.viewer);
  await s.click('a[href*="52.svg"]');
  await s.waitForFunction(() => document.querySelector('.viewer.is-open'), null, { timeout: 3000 }).catch(() => {}); await still(s);
  const csp = await s.evaluate(() => { const v = document.querySelector('.viewer'); return { open: !v.hidden, count: v.querySelector('.viewer-count').textContent, label: v.getAttribute('aria-label'), src: v.querySelector('.viewer-stage img').getAttribute('src') }; });
  await s.keyboard.press('ArrowLeft');
  const csp2 = await s.evaluate(() => document.querySelector('.viewer-count').textContent);
  assert(csp.open && csp.count === '2 / 2' && csp.label === 'Galerie du site' && /52\.svg\?w=600/.test(csp.src) && csp2 === '1 / 2',
    'sous script-src \'self\', une page sans script à elle ouvre ses photos (data-viewer) ' + JSON.stringify(csp));
  await sctx.close();

  assert(errors.length === 0, 'aucune erreur dans les pages ' + errors.join(' | '));
  await b.close();
  server.close();
})();
