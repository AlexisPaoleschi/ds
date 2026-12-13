// The photo pieces in a real browser: the viewer (open, close, keys, buttons, finger, count, neighbours loaded ahead,
// spinner, focus, the page held still), a grid of links that opens it (ds.viewer.bind, and data-viewer with no code under
// script-src 'self'), the masonry grid and its zoom remembered, the hero and the back link in both themes; and their
// stylesheets, which name a token for every value.
// usage: node checks/photo.js (Playwright installed); it serves the repository itself on a free port, and photos made up
// on the fly at /photo/<n>.svg?w=&h=&ms= (ms: how long the server takes to send one)
// Also ds.images.renew (in ds.js): lapsed signed addresses, a srcset's with them, asked again of a made-up server.
const { serve, send, launch, still } = require('./serve');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const photo = (n, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
  `<rect width="100%" height="100%" fill="hsl(${n * 47 % 360} 45% 42%)"/><text x="50%" y="50%" font-size="${Math.round(Math.min(w, h) / 4)}" fill="#fff" ` +
  `text-anchor="middle" dominant-baseline="middle" font-family="sans-serif">${n}</text></svg>`;
// a page with no script of its own, served as the site serves its pages: only scripts from the site itself
const cspPage = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="/dist/ds.css"><script src="/dist/ds.js" defer></script><script src="/dist/ds-photo.js" defer></script></head><body>
<div class="photogrid" data-viewer data-viewer-label="Galerie du site"><a href="/photo/51.svg?w=900&amp;h=600"><img src="/photo/51.svg?w=300&amp;h=200" width="300" height="200" alt="Cinquante et un"></a>
<a href="/photo/52.svg?w=600&amp;h=900"><img src="/photo/52.svg?w=200&amp;h=300" width="200" height="300" alt="Cinquante-deux"></a></div></body></html>`;
// covers whose signed addresses have lapsed, as Selecta's: one with a srcset the server signs again, one with a srcset it
// does not, one whose file is gone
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
  // a server that takes a file in pieces (Studio's import): the piece it awaits, or 409 {next}; it drops the connection
  // under the first piece 1 of « drop » and answers « lost » as if it had restarted ({next: 0}) once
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
  // signed addresses that lapsed, and the server's fresh ones (ds.images.renew): a with its srcset, b without one, c gone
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

// the stylesheets: a token for every colour, size, space, radius, layer, duration and shadow; only the three widths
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

  // ---------- on a computer ----------
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  watch(p);
  const asked = [];
  p.on('request', r => asked.push(r.url().replace(base, '')));
  const ready = async () => { await p.goto(base + '/checks/photo.html'); await p.waitForFunction(() => window.pg && window.bound); };
  await ready();
  const vw = () => p.evaluate(() => { const v = document.querySelector('.viewer'), img = v && v.querySelector('.viewer-stage img'), cap = v && v.querySelector('.viewer-name');
    return v && { open: !v.hidden && v.classList.contains('is-open'), count: v.querySelector('.viewer-count').textContent, countShown: !v.querySelector('.viewer-count').hidden,
      src: img.getAttribute('src') || '', loading: img.classList.contains('is-loading'), placeholder: img.classList.contains('is-placeholder'),
      spin: !v.querySelector('.spinner.on-photo').hidden, focus: v.contains(document.activeElement), label: v.getAttribute('aria-label'),
      caption: cap && !cap.hidden && cap.closest('.viewer-bar').hidden === false ? cap.textContent : '', held: getComputedStyle(document.documentElement).overflow,
      viewers: document.querySelectorAll('.viewer').length }; });

  // opened from code, on the third photo
  await p.click('#open');
  const v0 = await vw();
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
  // the keys and the buttons, round and round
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
  // Tab stays in the viewer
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
  // 8.23.0: a press on the photo let go on the veil is no click on the veil: the viewer stays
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

  // a grid of links: ds.viewer.bind
  await p.evaluate(() => scrollTo(0, 0));
  await p.click('#grid > a:nth-child(3)');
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
  // with no code: data-viewer
  await p.click('#auto a.ph');
  const a1 = await vw();
  await p.keyboard.press('ArrowRight');
  const a2 = await vw();
  await p.keyboard.press('Escape');
  await p.click('#not-a-photo');
  assert(a1.open && a1.count === '1 / 2' && a1.label === 'Sans code' && a2.count === '2 / 2' && await p.evaluate(() => document.querySelector('.viewer').hidden && location.hash === '#elsewhere'),
    'data-viewer="a.ph" : la même chose sans une ligne de code, et un autre lien reste un lien ' + JSON.stringify([a1.count, a2.count]));

  // the masonry grid
  await p.evaluate(() => { location.hash = ''; scrollTo(0, 0); });
  const masonry = () => p.evaluate(() => {
    const grid = document.getElementById('grid'), gap = parseFloat(getComputedStyle(grid).columnGap), tiles = [...grid.children].filter(t => !t.hidden);
    const boxes = tiles.map(t => ({ l: t.offsetLeft, t: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight }));
    const lefts = [...new Set(boxes.map(x => x.l))].sort((a, b) => a - b), bottoms = lefts.map(l => Math.max(...boxes.filter(x => x.l === l).map(x => x.t + x.h)));
    // within a column, each photo starts right under the one above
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

  // the hero and the back link, in both themes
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
  // a file in pieces: each one sent as it is, the first with its name; a lost connection sent again; a server that
  // forgot the file starts it again; the file whole on the server, the row's bar at the end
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
  // the first loading (ds.boot) stays until the photo the first screen shows is in, then goes (7.3.0)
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

  // a day of stories (ds.viewer.strip), on the showcase: a tile per story at a story's shape, its figure under it, its
  // verdict's colour at its foot, the best one in gold; a click opens them in the viewer at that one, the empty one left out
  const show = await ctx2();
  async function ctx2() { const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); const pg = await c.newPage(); watch(pg);
    await pg.goto(base + '/index.html?theme=both'); await pg.waitForFunction(() => document.querySelector('.thumb-strip')); return pg; }
  const st = await show.evaluate(() => { const s = document.querySelector('.thumb-strip'), li = [...s.children], r = e => e.getBoundingClientRect();
    const ph = li[1].querySelector('.thumb-strip-photo'), tone = el => getComputedStyle(el.querySelector('.thumb-strip-photo'), '::after').backgroundColor;
    return { n: li.length, ratio: Math.round(r(ph).height / r(ph).width * 100) / 100, fig: li[1].querySelector('.thumb-strip-fig').textContent,
      best: li[1].classList.contains('is-best') && getComputedStyle(ph).borderColor === getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || getComputedStyle(ph).boxShadow !== 'none',
      tones: li.map(tone), empty: li[3].querySelector('.thumb-strip-photo').tagName, video: li[2].querySelector('.thumb-strip-photo').classList.contains('is-video') }; });
  // in a line of a list (ul.rows, a day of stories), its tiles stay side by side, on the same top, without a line's rule
  const inRow = await show.evaluate(() => { const ul = document.createElement('ul'); ul.className = 'rows'; const li = document.createElement('li');
    li.appendChild(ds.viewer.strip([{ thumb: 'x.svg', figure: '1' }, { thumb: 'y.svg', figure: '2' }, { figure: '3' }])); ul.appendChild(li); document.body.appendChild(ul);
    const t = [...ul.querySelectorAll('.thumb-strip > li')]; const out = { tops: t.map(x => Math.round(x.getBoundingClientRect().top)), rules: t.map(x => getComputedStyle(x).borderTopWidth) };
    ul.remove(); return out; });
  assert(new Set(inRow.tops).size === 1 && inRow.rules.every(w => w === '0px'), 'ds.viewer.strip dans une ligne de liste : ses vignettes côte à côte, au même haut, sans trait ' + JSON.stringify(inRow));
  // a photo's links (9.0.0): its post out, a page of the app in, on the name's line; changed with the photo, none on a photo
  // without; from a link, the arrows still turn the photo; a page of the app closes the viewer, then the page goes there
  const lk = () => show.evaluate(() => { const v = document.querySelector('.viewer.is-open'), l = v && v.querySelector('.viewer-links'), n = v && v.querySelector('.viewer-name'), mid = e => { const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; };
    return v ? { hidden: l.hidden, count: v.querySelector('.viewer-count').textContent, line: Math.abs(mid(l) - mid(n)) < 8,
      a: [...l.children].map(a => [a.className, a.textContent, a.getAttribute('href'), a.target, a.rel, !!a.querySelector('svg.ico')]) } : null; });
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
  assert(JSON.stringify(L1.a) === JSON.stringify([['out-link', 'Voir le post ↗', 'https://example.com/p/saly-1', '_blank', 'noopener', false], ['go-link', 'Recevoir des photos', '#photokit-demo-atelier', '', '', true]]) && L1.line && !L1.hidden,
    'ds.viewer : le lien du post (↗, nouvel onglet) et une page de l’appli (→) après la légende, sur sa ligne ' + JSON.stringify(L1));
  assert(L2.hidden && !L2.a.length && L3.a.length === 1 && L3.a[0][2] === 'https://example.com/p/saly-3' && L3.a[0][1] === 'Voir le post ↗' && L4.count === '2 / 6',
    'ds.viewer : les liens changent avec la photo, cachés sans lien ; link seul est le post ; depuis un lien, ← tourne encore la photo ' + JSON.stringify([L2, L3, L4.count]));
  await show.waitForFunction(() => document.querySelector('.viewer.is-open .viewer-links .go-link'));
  await show.click('.viewer.is-open .viewer-links .go-link');
  await show.waitForFunction(() => !document.querySelector('.viewer.is-open'), null, { timeout: 3000 }).catch(() => {}); await still(show);
  const L5 = await show.evaluate(() => ({ open: !!document.querySelector('.viewer.is-open'), hash: location.hash, out: !document.activeElement.closest('.viewer'),
    held: getComputedStyle(document.documentElement).overflow, top: Math.round(document.getElementById('photokit-demo-atelier').getBoundingClientRect().top) }));
  // a hash an app's router reads (Studio's #analyse/…), with no element of that name: the focus back on what opened it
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
  assert(L6.a[0][2] === 'https://example.com/p/aube' && L7.a[0][2] === 'https://example.com/p/post-1' && JSON.stringify(L8) === JSON.stringify(['https://a.example/1', '/b']),
    'ds.viewer : les liens d’une grille (data-links) et d’un post (ds.viewer.thumb) ; deux au plus, le post seulement en https, aucun javascript: ' + JSON.stringify([L6.a, L7.a, L8]));
  // a photo the page has shown is put in again at once when the page is drawn again (7.5.1, Studio: « Pk ça clignote »): no
  // lazy loading for it, decoded with the page, while a photo never shown still waits to near the screen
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
  // a judged row (ul.rows.is-scored, 7.6.0): on a computer its name, its figures and its verdict on one line; on a phone,
  // every row alike, the name beside the photos and the verdict, two lines at most, its figures under it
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
  // (three rows in each theme's column)
  assert(wide.length === 6 && wide.every(x => x.figsTop < x.nameBottom && x.lines === 1)
    && narrow.every(x => x.figsTop >= x.nameBottom && x.figsLeft === x.nameLeft && Math.abs(x.verdictTop - x.nameTop) <= 1 && x.lines <= 2) && narrow[0].lines === 2 && narrow[0].cut,
    'ul.rows.is-scored : sur un ordinateur une ligne ; sur un téléphone le nom à côté des photos (deux lignes au plus), les chiffres dessous, le verdict à droite, pour chaque ligne ' + JSON.stringify({ wide, narrow }));
  await show.locator('.thumb-strip > li').nth(2).locator('button').click();
  await show.waitForFunction(() => document.querySelector('.viewer.is-open'), null, { timeout: 3000 }).catch(() => {}); await still(show);
  const stOpen = await show.evaluate(() => { const v = document.querySelector('.viewer.is-open'); return v && v.querySelector('.viewer-count').textContent; });
  assert(st.n === 4 && Math.abs(st.ratio - 1.78) < 0.03 && st.fig.replace(/\s/g, '') === '1433' && st.best && new Set(st.tones).size === 3 && st.tones[0] === st.tones[3] && st.empty === 'SPAN' && st.video && stOpen === '3 / 3',
    'ds.viewer.strip : une vignette par story au format d’une story, ses vues dessous, la couleur de son verdict, la meilleure en or ; un clic l’ouvre, la vide laissée de côté ' + JSON.stringify([st, stOpen]));
  // the showcase's cover whose addresses lapse: its srcset back from demos/image-urls.json
  await show.keyboard.press('Escape'); await still(show);
  await show.click('#theme-atelier [data-photo="lapse"]');
  await show.waitForFunction(() => /renouvelées/.test(document.querySelector('#theme-atelier [data-photo="renewed"]').textContent), null, { timeout: 5000 }).catch(() => {});
  const cover = await show.evaluate(() => { const im = document.querySelector('#theme-atelier [data-photo="renew"] img');
    return { srcset: im.getAttribute('srcset'), current: im.currentSrc.replace(location.origin, ''), shown: im.complete && im.naturalWidth > 0,
      said: document.querySelector('#theme-atelier [data-photo="renewed"]').textContent }; });
  assert(cover.shown && /card-142\.jpg\?sig=2 1120w, .*wide-142\.jpg\?sig=2 1920w/.test(cover.srcset) && /\?sig=2$/.test(cover.current) && /renouvelées/.test(cover.said),
    'la vitrine : la couverture dont les adresses expirent revient avec son srcset renouvelé ' + JSON.stringify(cover));
  await show.context().close();

  // ---------- on a phone ----------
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
    // the photo goes on out and its neighbour in (--t-mid) before the viewer turns
    await still(q);
  };
  const cnt = () => q.evaluate(() => document.querySelector('.viewer-count').textContent);
  const s0 = await cnt();
  // under the finger, the next photo comes in from the right at the photo's own size; let go, the photo goes on out to the
  // left (it does not come back first), then the next one is the photo, its neighbour put away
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
  // a photo's links on a phone: under its name, inside the screen; a finger swiped on the photo still turns it
  await q.evaluate(() => ds.viewer(null, [{ src: '/photo/8.svg?w=1200&h=800', caption: 'Une photo', links: [{ href: 'https://example.com/p/1', out: true }, { href: '#ici', text: 'Ses chiffres' }] }, { src: '/photo/9.svg?w=1200&h=800' }]));
  await still(q);
  const pl = await q.evaluate(() => { const l = document.querySelector('.viewer-links').getBoundingClientRect(), n = document.querySelector('.viewer-name').getBoundingClientRect(), a = [...document.querySelectorAll('.viewer-links a')].map(x => x.getBoundingClientRect());
    return { under: l.top >= n.bottom, inside: a.every(r => r.left >= 0 && r.right <= innerWidth), side: a.length === 2 && Math.abs(a[0].top + a[0].bottom - a[1].top - a[1].bottom) < 8 }; });
  await swipe(300, 300, 60, 300);
  const pl2 = await cnt();
  await q.evaluate(() => ds.viewer.close());
  assert(pl.under && pl.inside && pl.side && pl2 === '2 / 2', 'sur téléphone, les liens d’une photo passent sous sa légende, côte à côte, dans l’écran ; le doigt tourne encore la photo ' + JSON.stringify([pl, pl2]));
  // a photo as tall as the room: it starts under the cross, its count in the bar under it, neither over it
  // and a long title: cut on its line, the count still whole on the screen
  await q.evaluate(() => ds.viewer(null, Array.apply(null, Array(60)).map((_, k) => ({ src: '/photo/7.svg?w=1000&h=2400', caption: 'FULL SERIES – Volcano with Les petits regards (60 photos)' })), { start: 11 }));
  await still(q);
  const tall = await q.evaluate(() => { const x = document.querySelector('.viewer-close').getBoundingClientRect(), i = document.querySelector('.viewer-stage img:not(.viewer-peek)').getBoundingClientRect(),
    c = document.querySelector('.viewer-count').getBoundingClientRect(), n = document.querySelector('.viewer-name'), cut = n.scrollWidth > n.clientWidth; ds.viewer.close();
    return { cross: Math.round(x.bottom), top: Math.round(i.top), bottom: Math.round(i.bottom), count: Math.round(c.top), right: Math.round(c.right), screen: innerWidth, cut: cut }; });
  assert(tall.cross <= tall.top && tall.bottom <= tall.count && tall.right <= tall.screen - 16 && tall.cut,
    'sur téléphone, une photo haute commence sous la croix et finit au-dessus du compteur ; un long titre est coupé, le compteur reste entier ' + JSON.stringify(tall));
  await phone.close();

  // ---------- signed addresses that lapse (ds.images.renew) ----------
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
  // nothing more is asked for c once its two tries are spent
  await r.waitForTimeout(500); // long enough for a third ask, were there one
  const [ra, rb, rc] = await look(), asks = imageAsks;
  assert(ra.shown && ra.srcset === '/photo/1.svg?w=300&h=200&v=1 300w, /photo/1.svg?w=600&h=400&v=1 600w' && /^\/photo\/1\.svg\?w=300&h=200&v=1$/.test(ra.current)
    && rb.shown && rb.srcset === null && rb.sizes === null && rb.current === '/photo/2.svg?w=300&h=200&v=1' && !rc.shown && asks === 2,
    'ds.images.renew : le srcset signé de nouveau remplace l’ancien, un srcset sans nouvelles adresses s’en va, trois images en une demande, deux essais pour un fichier disparu ' + JSON.stringify({ ra, rb, rc, asks }));
  // an address that lapses again later (a page open for hours) is renewed each time
  for (const v of [3, 4]) {
    await r.evaluate(() => { const im = document.querySelector('[data-signed-image="a"]'); im.srcset = '/lapsed/a-300.svg 300w'; im.src = '/lapsed/a.svg'; });
    await loaded('a', v);
  }
  const [lapsedAgain] = await look();
  assert(lapsedAgain.shown && /v=4 300w/.test(lapsedAgain.srcset) && /v=4$/.test(lapsedAgain.current) && imageAsks === 4,
    'ds.images.renew : une image revenue redemande ses adresses chaque fois qu’elles expirent de nouveau ' + JSON.stringify({ lapsedAgain, asks: imageAsks }));
  await rctx.close();

  // ---------- a page with no script of its own, under script-src 'self' ----------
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
