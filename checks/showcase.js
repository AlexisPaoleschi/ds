const { serve, send, launch, still } = require('./serve');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const server = serve((req, res) => {
  if (req.url.startsWith('/demos/stream')) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    res.write('event: tick\ndata: {"text": "Bonjour"}\n\n');
    const keep = setInterval(() => res.write(': ping\n\n'), 1000);
    req.on('close', () => clearInterval(keep));
    return;
  }
  if (req.url.startsWith('/api/jobs/')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ lines: [{ t: 1794200000, level: 'info', run: 1, pass: 'start', by: 'clock' },
      { t: 1794200002, level: 'info', run: 1, where: ['BoursoBank'], text: 'Lecture de BoursoBank : 12 opérations', took: 1.4 },
      { t: 1794200004, level: 'info', run: 1, pass: 'end', text: '12 opérations ajoutées', took: 4 }], last: 3 }));
  }
  send(req, res);
});
const assert = (ok, what) => { if (!ok) { console.log('ÉCHEC', what); process.exitCode = 1; } else console.log('ok  ', what); };

function look() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const px = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = 'rgba(0,0,0,0)'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const ground = el => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e);
      if (c.backgroundImage !== 'none') return null; const bg = px(c.backgroundColor); if (bg[3] > 0) { layers.push(bg); if (bg[3] === 1) break; } }
    return layers.reverse().reduce((acc, l) => acc ? over(l, acc) : l, null); };
  const out = {};
  for (const col of document.querySelectorAll('.theme')) {
    const R = out[col.dataset.theme] = { faint: [], small: [], controls: [], cut: [], fonts: [], square: [] };
    // the site's gold reads less on white (2.2:1): a choice, left out
    const gold = px(getComputedStyle(col).getPropertyValue('--accent').trim()), onGold = bg => bg && [0, 1, 2].every(i => Math.abs(bg[i] - gold[i]) <= 2);
    const golds = ['--accent', '--accent-strong'].map(t => px(getComputedStyle(col).getPropertyValue(t).trim())), inGold = fg => golds.some(g => [0, 1, 2].every(i => Math.abs(fg[i] - g[i]) <= 2));
    // the site's quiet grey reads 4.3 to 4.5:1 on the beige: a choice, left out
    const quiet = col.dataset.theme === 'vitrine' ? px(getComputedStyle(col).getPropertyValue('--faint').trim()) : null,
      inQuiet = fg => quiet && [0, 1, 2].every(i => Math.abs(fg[i] - quiet[i]) <= 2) && Math.abs(fg[3] - quiet[3]) <= .02;
    for (const el of col.querySelectorAll('*')) {
      const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) continue;
      let shown = true; for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (+getComputedStyle(a).opacity === 0) { shown = false; break; }
      if (!shown) continue;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
      if (own && !el.closest('[aria-hidden=true], .hero, .chart-heat')) {
        const size = parseFloat(c.fontSize);
        if (size < 11) R.small.push([own.slice(0, 24), size]);
        const bg = ground(el), fg = px(c.color);
        if (bg && fg[3] > 0 && !onGold(bg) && !inGold(bg) && !inGold(fg) && !inQuiet(fg)) { const a = lum(over(fg, bg)), b = lum(bg), ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
          const large = size >= 24 || (size >= 18.66 && +c.fontWeight >= 700);
          if (ratio < (large ? 3 : 4.5)) R.faint.push([own.slice(0, 24), Math.round(ratio * 100) / 100]); }
      }
      if (el.matches('.btn:not(.is-large), .pill:not(.periodpick-list, .ct > .pill, .ct > .ct-tools:not(.periodnav) > .pill), input:not([type=checkbox]):not([type=radio]):not([type=range]), select:not(.pill select):not(.is-select select)')
        && !el.closest('.hero-acts, .hero > .page-tools, .cal-head, .search-field, .topbar.is-site')) R.controls.push(Math.round(r.height));
      if (el.matches('.btn:not(.is-large)') && !el.closest('.topbar.is-site')) R.fonts.push(`${c.fontSize} ${c.fontWeight}`);
      if (el.matches('.btn.is-icon') && Math.abs(r.width - r.height) > 1 && !el.closest('.cal-head')) R.square.push(Math.round(r.width) + 'x' + Math.round(r.height));
      if (el.matches('.sheet-acts .btn, .dialog-b .btn') && el.scrollWidth > el.clientWidth + 1) R.cut.push(own);
    }
    const bar = col.querySelector('.topbar.is-site'), brand = bar.querySelector('.topbar-brand').getBoundingClientRect(), act = bar.querySelector('.btn').getBoundingClientRect();
    const links = [...bar.querySelectorAll('.topbar-link')].filter(a => a.getBoundingClientRect().width).map(a => a.getBoundingClientRect());
    R.bar = [brand, ...links, act].every((a, i, all) => all.slice(i + 1).every(b => a.right <= b.left + 1 || b.right <= a.left + 1));
  }
  return out;
}

// a chart's bars and a calendar's day cells keep their figures inside on purpose: shown on hover, or in the day's panel
function wide() {
  const W = document.documentElement.clientWidth, out = [], cut = [];
  // a finger's unseen room around a button is no word cut: taken away while measuring
  const room = document.createElement('style'); room.textContent = '* { --touch-x: 0px !important; --touch-y: 0px !important; }'; document.head.append(room);
  const scrolls = e => { for (let s = e.parentElement; s && s !== document.body; s = s.parentElement) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(s).overflowX)) return true; } return false; };
  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || c.position === 'fixed') continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if ((r.right > W + 1 || r.left < -1) && !scrolls(el) && !el.closest('[aria-hidden=true], .visually-hidden')) out.push((el.className || el.tagName).toString().slice(0, 40));
    // a button without words, a box on a photo with a finger's room around it, has nothing to cut
    if (el.matches('.btn, button, input:not([type=checkbox]):not([type=radio]):not([type=range]), select, .pill') && (el.textContent || el.value || '').trim() && el.scrollWidth > el.clientWidth + 1 && c.textOverflow !== 'ellipsis' && !el.closest('.chart-heat-scroll, .chart-bars, .cal-cell'))
      cut.push((el.textContent || el.value || el.className).trim().slice(0, 30));
  }
  room.remove();
  return { scroll: document.documentElement.scrollWidth, out: out.slice(0, 6), cut: cut.slice(0, 6) };
}

// the showcase itself on a phone: its menu stays at the top and lights the part on screen, the situations and the
// rules wait folded, the search leads to a piece
async function page(b, base) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/index.html?folded'); await p.waitForLoadState('networkidle'); await still(p);
  const state = () => p.evaluate(() => {
    const col = document.querySelector('#themes > .theme[data-theme="atelier"]'), h = c => col.querySelector(`:scope > .cat[data-cat="${c}"]`);
    const kids = c => { const out = []; for (let n = h(c).nextElementSibling; n && !n.matches('.cat'); n = n.nextElementSibling) out.push(n.hidden); return out; };
    const nav = document.querySelector('.cat-nav'), lit = nav.querySelector('a[aria-current="true"]');
    return { bank: [h('bank').getAttribute('aria-expanded'), kids('bank').every(x => x), kids('bank').length], studio: [h('studio').getAttribute('aria-expanded'), kids('studio').every(x => !x)],
      rules: document.getElementById('regles').classList.contains('is-folded'), navTop: Math.round(nav.getBoundingClientRect().top), lit: lit && lit.dataset.cat,
      reste: !!col.querySelector('.cat[data-cat="reste"]'), y: Math.round(scrollY) };
  });
  await p.waitForFunction(() => !document.querySelector('[data-news]').hidden, null, { timeout: 5000 }).catch(() => {});
  const release = await p.evaluate(async () => { const top = (await (await fetch('CHANGELOG.md')).text()).match(/^## (\S+)/m)[1];
    return [ds.release, top, document.querySelector('h1 [data-release]').textContent, [...document.querySelectorAll('[data-news-rows] .row-title')].map(x => x.firstChild.textContent),
      [...document.querySelectorAll('[data-news-rows] small')].map(x => x.textContent), document.querySelector('[data-news] .go-link').href]; });
  assert(release[0] && release[0] === release[1] && release[2] === 'version ' + release[0] && release[3].length === 3 && release[3][0] === release[0]
    && release[4].every(x => x.length > 10 && /\.$/.test(x)) && /CHANGELOG\.md$/.test(release[5]),
    'vitrine : le titre dit la version chargée, celle du haut du CHANGELOG, et « Nouveautés » ses trois dernières, chacune par sa première phrase, puis l’historique', release);
  const boot = await p.evaluate(() => [!document.getElementById('boot'), !!document.querySelector('.boot[data-loading]'), document.querySelector('[data-news]').hidden]);
  assert(boot.join() === 'true,false,false', 'vitrine : l’écran de chargement couvre la page jusqu’à ce qu’elle soit entière, nouveautés comprises, puis s’en va', boot);
  let r = await state();
  assert(r.bank[0] === 'false' && r.bank[1] && r.bank[2] > 3 && r.studio[0] === 'false' && r.rules && !r.lit && !r.reste,
    'vitrine : Bank, Studio et Selecta repliées à la première visite, les règles aussi, plus de « Tout le reste »', r);
  await p.evaluate(() => document.querySelector('#theme-atelier .cat[data-cat="graphiques"]').scrollIntoView()); await still(p);
  r = await state();
  assert(r.navTop === 0 && r.lit === 'graphiques', 'vitrine : le menu reste en haut de l’écran et allume la catégorie à l’écran', r);
  await p.tap('#theme-atelier .cat[data-cat="bank"]'); await still(p);
  await p.evaluate(() => { location.hash = '#cat-studio'; }); await still(p);
  r = await state();
  const kept = await p.evaluate(() => [localStorage.getItem('ds-showcase-open:bank'), localStorage.getItem('ds-showcase-open:studio')].join());
  assert(r.bank[0] === 'true' && !r.bank[1] && r.studio.join() === 'true,true' && kept === '1,1', 'vitrine : un toucher sur Bank l’ouvre, l’adresse de Studio l’ouvre, et la page s’en souvient', [r, kept]);
  await p.evaluate(() => scrollTo(0, 0));
  await p.tap('[data-find] input'); await p.keyboard.type('thumb-x'); await still(p);
  const list = await p.evaluate(() => [...document.querySelectorAll('[data-find] .picker-list button, [data-find] .picker-list [role="option"]')].map(x => x.textContent.trim()).slice(0, 3));
  await p.keyboard.press('Enter'); await still(p);
  const found = await p.evaluate(() => { const k = [...document.querySelectorAll('#theme-atelier code')].find(c => c.textContent === '.thumb-x'), r = k.getBoundingClientRect();
    return r.top > document.querySelector('.cat-nav').getBoundingClientRect().bottom && r.bottom < innerHeight; });
  assert(list.length && /thumb-x/.test(list[0]) && found, 'vitrine : chercher « thumb-x » le propose et y mène, sous le menu', [list, found]);
  assert(!errors.length, 'vitrine : aucune erreur ' + JSON.stringify(errors));
  await p.close();
}

async function tools(b, base) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/index.html?theme=both'); await p.waitForLoadState('networkidle'); await still(p);
  const col = '.theme[data-theme="atelier"] ';
  const dr = [await p.evaluate(() => document.querySelector('[data-drawer="demo-side-atelier"]').classList.contains('is-open'))];
  await p.click(col + '[data-drawer-close]');
  dr.push(await p.evaluate(() => [document.querySelector('[data-drawer="demo-side-atelier"]').classList.contains('is-open'), document.querySelector('[data-drawer-toggle="demo-side-atelier"]').getAttribute('aria-expanded'), localStorage.getItem('demo-side-atelier')].join()));
  await p.click(col + '[data-drawer-toggle]');
  dr.push(await p.evaluate(() => document.querySelector('[data-drawer="demo-side-atelier"]').classList.contains('is-open')));
  assert(JSON.stringify(dr) === '[true,"false,false,0",true]', 'page vitrine, ds.drawer : ouvert d’abord, sa croix le ferme, son onglet le rouvre, l’appareil s’en souvient ' + JSON.stringify(dr));
  await p.click(col + '[data-tools="status"] summary');
  const st = await p.evaluate(c => { const d = document.querySelector(c + '[data-tools="status"] details.status'); return [d.open, d.querySelector('summary').textContent, d.querySelectorAll('li .status-name').length, d.querySelectorAll('li.is-late').length]; }, col);
  assert(JSON.stringify(st) === '[true,"2 sources à jour sur 3",3,1]', 'page vitrine, ds.status : une ligne qui dit tout, une ligne par source une fois ouverte ' + JSON.stringify(st));
  await p.click(col + '[data-tools="jobs"] [data-job="journal"]');
  await p.waitForSelector(col + '[data-tools="jobs"] .log-line', { timeout: 5000 }).catch(() => {});
  const jb = await p.evaluate(c => [document.querySelectorAll(c + '[data-tools="jobs"] .job').length, [...document.querySelectorAll(c + '[data-tools="jobs"] .job > .name .sync-dot')].map(d => d.getAttribute('aria-label')).join('|'),
    (document.querySelector(c + '[data-tools="jobs"] .log-line') || {}).textContent || ''], col);
  assert(jb[0] === 3 && jb[1] === 'dernier passage en erreur|dernier passage en erreur|pas encore passé' && /Lecture de BoursoBank/.test(jb[2]), 'page vitrine, ds.jobs : trois synchros, leur état en mots, le journal lu au serveur ' + JSON.stringify(jb));
  const jp = await p.evaluate(c => { const li = [...document.querySelectorAll(c + '[data-tools="jobs"] .job-parts li')], bad = li.find(x => x.classList.contains('is-bad'));
    return [li.length, li.map(x => x.querySelector('.sync-dot').getAttribute('aria-label')).join('|'), bad && getComputedStyle(bad.querySelector('.job-part-when')).color === getComputedStyle(document.querySelector(c + '[data-tools="jobs"] .job-sum.is-bad')).color,
      li[0].querySelector('.job-part-name').textContent, li.map(x => (x.querySelector('label.switch input') || {}).ariaLabel || '').join('|'),
      li.map(x => x.querySelector('label.switch input').checked).join(), li[2].classList.contains('is-off'), document.querySelectorAll(c + '[data-tools="jobs"] .subs').length,
      Math.round(li[0].querySelector('label.switch').getBoundingClientRect().left) === Math.round(li[0].getBoundingClientRect().left)]; }, col);
  assert(JSON.stringify(jp) === '[3,"dernier passage réussi|dernier passage en erreur|en pause",true,"Comptes · 4 fois par jour","Comptes|Placements|Cartes cadeaux","true,true,false",true,0,true]',
    'page vitrine, ds.jobs : les lignes d’une synchro, chacune son point, celle en échec en rouge, celle arrêtée en gris, chacune son interrupteur en tête ' + JSON.stringify(jp));
  await p.click(col + 'a[href^="#analyse"]'); await still(p);
  const ro = await p.evaluate(c => [location.hash, document.querySelector(c + '[data-tools="route"]').textContent], col);
  await p.click(col + '[data-tools-go=""]'); await still(p);
  const ro2 = await p.evaluate(c => document.querySelector(c + '[data-tools="route"]').textContent, col);
  await p.click(col + '[data-tools-seek]'); await p.waitForFunction(() => { const a = document.querySelector('[data-anchor="agenda-atelier"]'), r = a.getBoundingClientRect(); return r.top >= -2 && r.top < innerHeight / 2 && a.classList.contains('is-lit'); }, null, { timeout: 4000, polling: 100 }).catch(() => {});
  const sk = await p.evaluate(c => { const a = document.querySelector('[data-anchor="agenda-atelier"]'), r = a.getBoundingClientRect(); return [r.top >= -2 && r.top < innerHeight / 2, a.classList.contains('is-lit')]; }, col);
  assert(ro[0] === '#analyse/patreon-alexis?compte=hb' && ro[1] === 'analyse / patreon-alexis · {"compte":"hb"}' && ro2 === '—' && sk.join() === 'true,true',
    'page vitrine, ds.route et ds.seek : un lien lu par ds.route, l’adresse vidée par ds.route.go ; l’agenda retrouvé et allumé ' + JSON.stringify([ro, ro2, sk]));
  const pp = await p.evaluate(() => {
    const pip = document.querySelector('.sum-line .sum-name > .pip.is-bad'), line = pip.closest('.sum-line'), name = line.querySelector('.sum-name');
    const fig = line.querySelector('.sum-fig').getBoundingClientRect(), n = name.getBoundingClientRect(), r = pip.getBoundingClientRect(), cs = getComputedStyle(pip);
    const bad = getComputedStyle(document.documentElement).getPropertyValue('--bad').trim();
    const probe = document.createElement('i'); probe.style.color = bad; document.body.append(probe); const want = getComputedStyle(probe).color; probe.remove();
    return [cs.backgroundColor === want, Math.round(r.width), Math.abs(fig.top + fig.height / 2 - (n.top + n.height / 2)) < 2, r.left < fig.left, pip.title, pip.getAttribute('role'),
      [...document.querySelectorAll('.pip:not(.filter-pip):not(.newver-pip)')].filter(x => x.closest('dl.spec')).every(x => x.title)];
  });
  assert(JSON.stringify(pp) === '[true,7,true,true,"Lecture en échec à 6h00","img",true]',
    'page vitrine, le point rouge : après le nom d’une ligne, rouge, le solde gardé en face, ses mots au survol ' + JSON.stringify(pp));
  const tileSel = '.tile.is-link.is-see';
  await p.mouse.move(0, 0);
  const see = async () => p.evaluate(sel => { const t = document.querySelector(sel), dt = t.querySelector('dt'), a = getComputedStyle(dt, '::after');
    return [a.visibility, /circle/.test(a.maskImage || a.webkitMaskImage), Math.round(dt.querySelector('a').getBoundingClientRect().left - t.getBoundingClientRect().left), Math.round(dt.getBoundingClientRect().height)]; }, tileSel);
  const seeOff = await see(); await p.hover(tileSel); const seeOn = await see(); await p.mouse.move(0, 0);
  assert(seeOff[0] === 'hidden' && seeOn[0] === 'visible' && seeOff[1] && seeOff[2] === seeOn[2] && seeOff[3] === seeOn[3],
    'page vitrine, la case qui filtre : pas de flèche, un œil après son titre seulement sous la souris, le titre immobile ' + JSON.stringify([seeOff, seeOn]));
  // « pk l'oeil n'est pas centré avec le txt ? » (2 December 2026: 0.75px low); averaged over four quarter-pixel shifts
  // of the page, since the icon's box lands on a whole pixel and the letters do not (as on GitHub's machine)
  {
    const q = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 4 }); await q.goto(base + '/index.html?theme=both'); await q.waitForLoadState('networkidle'); await still(q);
    const sels = ['#theme-atelier', '#theme-vitrine'].flatMap(t => [t + ' [data-demo-tiles] .tile.is-link:not(.is-see)', t + ' [data-demo-tiles] .tile.is-link.is-see']), sum = sels.map(() => 0);
    for (const shift of [0, 0.25, 0.5, 0.75]) {
      await q.evaluate(v => { document.body.style.paddingTop = v + 'px'; }, shift); await still(q);
      for (const [n, sel] of sels.entries()) {
        await q.hover(sel);
        const box = await q.evaluate(s => { const t = document.querySelector(s).getBoundingClientRect(), dt = document.querySelector(s + ' dt').getBoundingClientRect(), a = document.querySelector(s + ' dt a').getBoundingClientRect();
          return { top: dt.top - t.top, bottom: dt.bottom - t.top, left: dt.left - t.left, split: a.right - t.left }; }, sel);
        const png = await q.locator(sel).screenshot();
        sum[n] += await q.evaluate(async ({ b64, box }) => {
          const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
          const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, c.width, c.height).data, y0 = Math.round(box.top * 4), y1 = Math.round(box.bottom * 4), x0 = Math.round(box.left * 4), cut = Math.round(box.split * 4), o = (y0 * c.width + x0) * 4;
          const ink = (xa, xb) => { let top = -1, bot = -1; for (let y = y0; y < y1; y++) { for (let x = xa; x < xb; x++) { const i = (y * c.width + x) * 4;
            if (Math.abs(d[i] - d[o]) + Math.abs(d[i + 1] - d[o + 1]) + Math.abs(d[i + 2] - d[o + 2]) > 120) { if (top < 0) { top = y; } bot = y; break; } } } return (top + bot) / 2; };
          return (ink(cut + 2, c.width - 2) - ink(x0, cut)) / 4;
        }, { b64: png.toString('base64'), box });
      }
    }
    const off = sum.map(v => Math.round(v / 4 * 100) / 100);
    assert(off.every(o => Math.abs(o) <= 0.5), 'page vitrine, la flèche et l’œil d’une case au milieu des capitales de son titre, Atelier puis Vitrine (écart en px) ' + JSON.stringify(off));
    await q.close();
  }
  for (const opts of [{ viewport: { width: 1440, height: 900 } }, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }]) {
    const q = await b.newPage(opts); await q.goto(base + '/index.html?theme=both'); await q.waitForLoadState('networkidle'); await still(q);
    const moved = await q.evaluate(() => [...document.querySelectorAll('.card > .ct')].filter(t => t.querySelector(':scope > :is(.ct-tools, .periodpick)') && t.getBoundingClientRect().height).map(t => {
      const words = () => { const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() && !n.parentElement.closest('.ct-tools, .periodpick') ? 1 : 3 }), r = document.createRange();
        r.selectNodeContents(w.nextNode()); return r.getBoundingClientRect().top; };
      const tools = t.querySelectorAll(':scope > :is(.ct-tools, .periodpick)'), was = words(); tools.forEach(x => { x.style.display = 'none'; }); const now = words(); tools.forEach(x => { x.style.display = ''; });
      return { t: t.textContent.trim().slice(0, 24), d: Math.round((was - now) * 10) / 10 }; }));
    assert(moved.length >= 8 && moved.every(m => Math.abs(m.d) <= 0.5), `${opts.viewport.width}px, le titre d’une carte reste à sa place avec ses outils ou sans (${moved.length} titres) ` + JSON.stringify(moved.filter(m => Math.abs(m.d) > 0.5)));
    const tl = await q.evaluate(() => [...document.querySelectorAll('.ct > :is(button, a).ct-tools')].filter(x => x.getBoundingClientRect().height).map(x => [x.className,
      x.classList.contains('go-link') ? Math.round(x.getBoundingClientRect().height - parseFloat(getComputedStyle(x).getPropertyValue('--control-h'))) : 0, getComputedStyle(x).cursor]));
    assert(tl.filter(x => x[0].includes('go-link')).length >= 2 && tl.every(x => x[1] === 0 && x[2] === 'pointer'),
      `${opts.viewport.width}px, un bouton ou un lien dans le titre d’une carte, la main sous le pointeur, le lien aussi haut qu’un bouton ` + JSON.stringify(tl.filter(x => x[1] || x[2] !== 'pointer')));
    if (!opts.hasTouch) {
      const steps = async sel => { const l = q.locator(sel + ' >> visible=true').first(); await l.hover(); await still(q);
        return l.evaluate(x => getComputedStyle(x.querySelector('.ico')).transform); };
      const plus = await steps('.ct > .go-link.ct-tools'), arrow = await steps('.go-link:has(use[href$="#i-arrow-right"])');
      assert(plus === 'none' && arrow !== 'none', 'page vitrine, sous le pointeur la flèche d’un lien avance, le « + » d’un lien dans un titre reste en place ' + JSON.stringify([plus, arrow]));
    }
    // « quand on clique sur la ligne, ce soit comme si on avait cliqué sur le nom » (8.33.0)
    const whole = await q.evaluate(() => [...document.querySelectorAll('ul.rows[data-whole] > li.is-link')].filter(li => li.getBoundingClientRect().height).map(li => {
      li.scrollIntoView({ block: 'center' });
      const name = li.querySelector('.row-title > a'), at = (x, y) => document.elementFromPoint(x, y), r = li.getBoundingClientRect(), mid = el => { const b = el.getBoundingClientRect(); return at(b.left + b.width / 2, b.top + b.height / 2); };
      const icon = li.querySelector(':scope > .icon-link'), ib = icon.getBoundingClientRect();
      return { line: getComputedStyle(name).textDecorationLine, tag: mid(li.querySelector('.tag')) === name, small: mid(li.querySelector('small')) === name,
        end: at(ib.left - 12, r.top + r.height / 2) === name, icon: icon.contains(mid(icon)) }; }));
    assert(whole.length === 4 && whole.every(w => w.line === 'none' && w.tag && w.small && w.end && w.icon),
      `${opts.viewport.width}px, une ligne qui s’ouvre en entier par le lien de son nom, son icône à part ` + JSON.stringify(whole));
    // « un petit bouton à côté de chaque ligne de réseau », pour copier (13.3.0): at the right of its line, its target wider on a touch screen
    const copy = await q.evaluate(() => [...document.querySelectorAll('[id^="g-copy-"] > li')].filter(li => li.getBoundingClientRect().height).map(li => {
      li.scrollIntoView({ block: 'center' });
      const b = li.querySelector(':scope > button.icon-link'), r = b.getBoundingClientRect(), l = li.getBoundingClientRect();
      return { right: Math.round(l.right - parseFloat(getComputedStyle(li).paddingRight) - r.right), last: li.lastElementChild === b,
        wide: document.elementFromPoint(r.left - 8, r.top + r.height / 2) === b, tall: document.elementFromPoint(r.left + r.width / 2, r.top - 6) === b }; }));
    assert(copy.length >= 2 && copy.every(c => Math.abs(c.right) <= 1 && c.last && c.wide === !!opts.hasTouch && c.tall === !!opts.hasTouch),
      `${opts.viewport.width}px, le bouton qui copie au bout de sa ligne, à droite, sa cible élargie sur un écran tactile ` + JSON.stringify(copy));
    const tags = await q.evaluate(() => [...document.querySelectorAll('ul.rows[data-whole] .row-title > .row-tags')].filter(t => t.getBoundingClientRect().height).map(t => {
      const n = t.parentElement.querySelector(':scope > a').getBoundingClientRect(), ts = [...t.children].map(x => x.getBoundingClientRect());
      return { under: ts[0].top >= n.bottom - 1, oneLine: ts.every(b => Math.abs(b.top - ts[0].top) < 2) }; }));
    const phone = opts.viewport.width <= 768;
    // in a theme's narrow column, Camille's two tags do not fit beside her name: they go under it together; in a wide one,
    // every row's tags stand beside its name
    assert(tags.length === 4 && tags.every(t => t.oneLine) && (phone ? tags.every(t => t.under) : tags.filter(t => !t.under).length >= 2),
      `${opts.viewport.width}px, les étiquettes d’une ligne ${phone ? 'sous son nom' : 'à côté de son nom'}, ensemble ` + JSON.stringify(tags));
    const subs = await q.evaluate(() => [...document.querySelectorAll('[data-build="subtabs"] > .tabs.is-sub')].map(t => {
      const cs = getComputedStyle(t), on = t.querySelector('[aria-selected="true"]'), off = t.querySelector('[aria-selected="false"]'),
        top = getComputedStyle(t.parentElement.previousElementSibling.querySelector('.tabs'));
      const bs = [...t.querySelectorAll('button')].map(b => b.getBoundingClientRect());
      // underlined since 9.0.8: no frame, the chosen one on its gold line
      return { box: cs.borderTopWidth === '0px' && cs.backgroundColor === 'rgba(0, 0, 0, 0)', bare: getComputedStyle(off).borderTopWidth === '0px' && getComputedStyle(off).backgroundImage === 'none',
        chosen: getComputedStyle(on).backgroundImage !== 'none' && getComputedStyle(on).color !== getComputedStyle(off).color, lighter: top.backgroundColor !== cs.backgroundColor,
        oneLine: bs.every(b => Math.abs(b.top - bs[0].top) < 2), dot: !!t.querySelector('.tabn'), end: Math.round(t.getBoundingClientRect().right - t.lastElementChild.getBoundingClientRect().right) }; }));
    assert(subs.length === 2 && subs.every(x => x.box && x.bare && x.chosen && x.lighter && x.oneLine && x.dot && x.end === 0),
      `${opts.viewport.width}px, le second niveau d’onglets, plus léger que le premier : souligné, « Modèles » au bout ` + JSON.stringify(subs));
    if (opts.hasTouch) {
      const cap = await q.evaluate(() => [...document.querySelectorAll('.photogrid > .has-tools')].filter(t => t.querySelector(':scope > .tile-caption') && t.querySelector(':scope > .tile-acts'))
        .map(t => Math.round(t.querySelector(':scope > .tile-acts').getBoundingClientRect().top - t.querySelector(':scope > .tile-caption').getBoundingClientRect().bottom)));
      assert(cap.length >= 1 && cap.every(g => g >= 0), 'téléphone, la légende d’une photo au-dessus de la barre de ses boutons ' + JSON.stringify(cap));
    }
    await q.close();
  }
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const q = w === 1440 ? p : await b.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    if (q !== p) { await q.goto(base + '/index.html?theme=both'); await q.waitForLoadState('networkidle'); await still(q); }
    await q.click(col + '[data-studio="listopen"]');
    const sel = col + '[data-studio="listsheet"]';
    await q.waitForFunction(s => !document.querySelector(s).hidden, sel);
    await q.evaluate(s => Promise.all(document.querySelector(s + ' .sheet-panel').getAnimations().map(a => a.finished)), sel);
    const at = () => q.evaluate(s => { const el = document.querySelector(s), pn = el.querySelector('.sheet-panel'), r = pn.getBoundingClientRect(), hd = el.querySelector('.sheet-head').getBoundingClientRect(), ls = el.querySelector('.sheet-list');
      return { w: Math.round(r.width), h: Math.round(r.height), head: Math.round(hd.top), rows: el.querySelectorAll('.sheet-list li').length, scroll: ls.scrollTop, tall: ls.scrollHeight > ls.clientHeight, page: pn.scrollTop }; }, sel);
    const a1 = await at();
    // « l'écart en haut de la première ligne est vraiment trop petit » (23 November 2026)
    const gaps = await q.evaluate(s => { const el = document.querySelector(s), line = el.querySelector('.sheet-head > h4.sect.is-ruled').getBoundingClientRect().bottom;
      return [...el.querySelectorAll('.sheet-list > ul.rows > li')].slice(0, 3).map((li, i) => Math.round(li.firstElementChild.getBoundingClientRect().top - (i ? li.getBoundingClientRect().top + 1 : line))); }, sel);
    assert(gaps.length === 3 && gaps[0] > 0 && gaps.every(g => g === gaps[0]), `${w}px, la première ligne sous un titre souligné a la même place au-dessus que les suivantes ` + JSON.stringify(gaps));
    await q.evaluate(s => { document.querySelector(s + ' .sheet-list').scrollTop = 300; }, sel); await still(q);
    const a2 = await at();
    const nets = await q.evaluate(s => { const pk = document.querySelector(s + ' .periodpick'), tb = pk.querySelector('.tabs'), bs = [...tb.querySelectorAll('button')];
      return { menu: getComputedStyle(pk.querySelector('.periodpick-list')).display, shown: bs.every(b => b.offsetWidth > 0),
        line: new Set(bs.map(b => Math.round(b.getBoundingClientRect().top))).size === 1, whole: bs.every(b => b.scrollWidth <= b.clientWidth + 1),
        inside: Math.round(tb.getBoundingClientRect().right) <= Math.round(document.querySelector(s + ' .sheet-panel').getBoundingClientRect().right) }; }, sel);
    await q.click(sel + ' .periodpick button[data-value="instagram"]');
    await q.waitForFunction(s => { const tb = document.querySelector(s + ' .periodpick .tabs'), b = tb.querySelector('[aria-pressed="true"]'), n = tb.getBoundingClientRect(), r = b.getBoundingClientRect();
      return r.left >= n.left - 1 && r.right <= n.right + 1; }, sel, { timeout: 3000 }).catch(() => {}); await still(q);
    const seen = await q.evaluate(s => { const tb = document.querySelector(s + ' .periodpick .tabs'), b = tb.querySelector('[aria-pressed="true"]'), n = tb.getBoundingClientRect(), r = b.getBoundingClientRect();
      return r.left >= n.left - 1 && r.right <= n.right + 1; }, sel);
    await q.click(sel + ' .periodpick button[data-value="bluesky"]');
    await still(q);
    const a3 = await at();
    await q.keyboard.press('Escape');
    const ok = a1.rows === 24 && a1.tall && a2.scroll > 0 && a2.head === a1.head && a2.page === 0 && a3.rows === 1 && a3.h === a1.h && a3.w === a1.w
      && (w === 1440 ? a1.w === 720 && a1.h === 640 : a1.w === w)
      && nets.menu === 'none' && nets.shown && nets.line && nets.whole && nets.inside && seen;
    assert(ok, `page vitrine, une liste dans sa fenêtre (${w}px) : même hauteur d’un réseau à l’autre, son haut reste quand sa liste défile, ${w === 1440 ? '720px de large, 640px de haut' : 'toute la largeur'}, ses réseaux en onglets sur une ligne qui défile, le choisi en vue ` + JSON.stringify([a1, a2, a3, nets, seen]));
    if (q !== p) await q.close();
  }
  // « s'il y a un espace, il faut qu'il soit au-dessus des boutons » (6 December 2026)
  for (const [w, h] of [[1440, 900], [375, 812]]) {
    const q = w === 1440 ? p : await b.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    if (q !== p) { await q.goto(base + '/index.html?theme=both'); await q.waitForLoadState('networkidle'); await still(q); }
    const pinned = [];
    for (const [open, sheet] of [['formopen', 'formsheet'], ['fitopen', 'fitsheet']]) {
      const sel = col + `[data-studio="${sheet}"]`;
      await q.click(col + `[data-studio="${open}"]`);
      await q.waitForFunction(s => !document.querySelector(s).hidden, sel);
      await q.evaluate(s => Promise.all(document.querySelector(s + ' .sheet-panel').getAnimations().map(a => a.finished)), sel);
      pinned.push(await q.evaluate(s => { const pn = document.querySelector(s + ' .sheet-panel'), r = pn.getBoundingClientRect(), cs = getComputedStyle(pn), acts = pn.querySelector('.sheet-acts');
        const btns = [...acts.querySelectorAll('.btn')].map(x => x.getBoundingClientRect()), last = acts.previousElementSibling.getBoundingClientRect();
        const top = Math.min(...btns.map(x => x.top)), bottom = Math.max(...btns.map(x => x.bottom));
        return { h: Math.round(r.height), under: Math.round(r.bottom - parseFloat(cs.borderBottomWidth) - parseFloat(cs.paddingBottom) - bottom), above: Math.round(top - last.bottom), scroll: pn.scrollHeight > pn.clientHeight }; }, sel));
      await q.keyboard.press('Escape');
    }
    const [form, fit] = pinned;
    assert(form.under === 0 && fit.under === 0 && !form.scroll && form.above > fit.above && fit.above >= 14 && fit.h < form.h && (w === 1440 ? form.h === 640 : true),
      `${w}px, les boutons d’une fenêtre restent collés en bas, le vide au-dessus d’eux ; un petit formulaire reste aussi haut que ce qu’il montre ` + JSON.stringify(pinned));
    if (q !== p) await q.close();
  }
  const cg = await p.evaluate(c => { const t = document.querySelector(c + '[data-tools="colgroups"]'), heads = [...t.querySelectorAll('thead tr.is-group th.tbl-colgroup-start')];
    const pad = el => parseFloat(getComputedStyle(el).paddingLeft), line = th => { const r = th.getBoundingClientRect(), a = getComputedStyle(th, '::after'); return [r.left + parseFloat(a.left), r.right - parseFloat(a.right)]; };
    const lines = heads.map(line), cells = [...t.querySelectorAll('tbody tr:first-child td')];
    return { lines: lines.map(l => l.map(Math.round)), apart: lines.slice(1).map((l, i) => Math.round(l[0] - lines[i][1])), starts: cells.filter(td => td.classList.contains('tbl-colgroup-start')).map(pad),
      others: cells.filter(td => !td.classList.contains('tbl-colgroup-start')).map(pad), fit: (() => { const w = t.parentElement, was = w.style.width; w.style.width = '2000px'; const f = t.getBoundingClientRect().width < 1000; w.style.width = was; return f; })(),
      words: heads.map(th => { const r = document.createRange(); r.selectNodeContents(th); return Math.round(r.getBoundingClientRect().left - line(th)[0]); }) }; }, col);
  assert(cg.lines.length === 3 && cg.apart.every(g => g >= 60) && cg.starts.every(x => x === 40) && cg.others.every(x => x === 0) && cg.words.every(x => x === 0) && cg.fit,
    'page vitrine, les groupes de colonnes d’un tableau : chacun à part du précédent, son trait de son premier mot à sa dernière colonne, coupé avant le suivant, le tableau à sa largeur ' + JSON.stringify(cg));
  await p.click(col + '[data-tools="stream"]');
  await p.waitForFunction(c => /Reçu\u00a0: Bonjour/.test(document.querySelector(c + '[data-tools="streamed"]').textContent), col, { timeout: 5000 }).catch(() => {});
  await p.click(col + '[data-tools="stream"]');
  const sm = await p.evaluate(c => [...document.querySelectorAll(c + '[data-tools="streamed"] .row-place')].map(x => x.textContent).reverse(), col);
  assert(sm[0] === 'En attente du serveur…' && sm.includes('Relié au serveur.') && sm.includes('Reçu\u00a0: Bonjour') && sm[sm.length - 1] === 'Arrêté.', 'page vitrine, ds.stream : relié, un événement reçu, puis arrêté ' + JSON.stringify(sm));
  const steady = async () => p.evaluate(c => [...document.querySelectorAll(c + '[data-tools="steady"]')].map(h => { const t = h.querySelector('.periodtitle').getBoundingClientRect(), r = h.getBoundingClientRect(); return [Math.round(r.height), Math.round(t.top - r.top)]; }), col);
  const sd1 = await steady();
  await p.setViewportSize({ width: 375, height: 812 }); await still(p);
  const sd2 = await steady();
  await p.setViewportSize({ width: 1440, height: 900 });
  assert(JSON.stringify(sd1[0]) === JSON.stringify(sd1[1]) && JSON.stringify(sd2[0]) === JSON.stringify(sd2[1]), 'page vitrine, .periodhead.is-steady : avec ou sans flèches, la même tête, sur ordinateur et téléphone ' + JSON.stringify([sd1, sd2]));
  const step = async () => p.evaluate(c => { const h = document.querySelector(c + '[data-tools="step"] .ct'), n = h.querySelector('.periodnav.is-step'), t = h.querySelector('.ico').getBoundingClientRect(),
    r = h.getBoundingClientRect(), b = n.getBoundingClientRect(), a = [...n.querySelectorAll('.btn.is-icon')].map(x => x.getBoundingClientRect()), m = n.querySelector('.pill').getBoundingClientRect();
    return { under: Math.round(b.top - t.bottom), left: Math.round(b.left - r.left), right: Math.round(r.right - b.right), ends: [Math.round(a[0].left - b.left), Math.round(b.right - a[1].right)], fill: Math.round(a[1].left - a[0].right - m.width), oneLine: Math.round(a[0].top) === Math.round(a[1].top) && Math.round(m.top) === Math.round(a[0].top) }; }, col);
  const st1 = await step();
  await p.setViewportSize({ width: 375, height: 812 }); await still(p);
  const st2 = await step();
  await p.setViewportSize({ width: 1440, height: 900 });
  assert(st1.under < 0 && st1.right === 0 && st1.oneLine && st2.under > 0 && st2.left === 0 && st2.right === 0 && st2.ends.join() === '0,0' && st2.fill <= 16 && st2.oneLine,
    'page vitrine, .periodnav.is-step : au bout du titre sur ordinateur, sur sa propre ligne d’un bord à l’autre sur téléphone ' + JSON.stringify([st1, st2]));
  const fm = await p.evaluate(c => [...document.querySelectorAll(c + '[data-tools="formats"] .row-value')].map(x => x.textContent), col);
  const thisYear = await p.evaluate(() => ds.today().slice(0, 4));
  assert(fm.length === 13 && fm[0] === '9 novembre 2026' && fm[1] === (thisYear === '2026' ? '9 nov.' : '9 nov. 2026') && fm[2] === '18 avr. 2025' && fm[3] === '18 avr.' && fm[4] === '9h05'
    && /^aujourd’hui à|^aujourd'hui à|^hier à/.test(fm[5]) && /^il y a /.test(fm[6])
    && fm[8] === '1\u00a0235' && fm[9] === '−12,30€' && fm[10] === '12,3\u00a0%' && fm[11] === '1,2M' && /^\d{4}-\d{2}-\d{2}$/.test(fm[12]),
    'page vitrine, les formats (dates, heures, chiffres) ' + JSON.stringify(fm));
  await p.selectOption(col + '[data-b="ops"] .pill.is-filter select', 'bourso');
  const pl = await p.evaluate(c => { const l = document.querySelector(c + '[data-b="ops"] .pill.is-filter'); return [l.querySelector('.pill-value').textContent, l.classList.contains('is-on')]; }, col);
  assert(pl.join() === 'BoursoBank,true', 'page vitrine, ds.pills : la pilule dit le choix de son menu et s’allume ' + JSON.stringify(pl));
  assert(!errors.length, 'page vitrine : aucune erreur ' + JSON.stringify(errors));
  await p.close();
}

function touch() {
  const SEL = '.btn.is-icon, .btn.is-pill, .toast-close, .sheet-close, .tabs button, .tabs > a, .tabs > label, .pill, .tile-acts .btn, .go-link.is-quiet';
  const shown = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const px = v => parseFloat(v) || 0;
  const targets = [...document.querySelectorAll(SEL)].filter(shown).map(e => {
    const r = e.getBoundingClientRect();
    if (e.matches('.pill')) { const s = e.querySelector('select'); return { e, r: s ? s.getBoundingClientRect() : r }; }
    const c = getComputedStyle(e, '::before');
    if (c.content === 'none' || c.position !== 'absolute') return { e, r };
    const x = r.left + px(getComputedStyle(e).borderLeftWidth) + px(c.left), y = r.top + px(getComputedStyle(e).borderTopWidth) + px(c.top);
    return { e, r: { left: x, top: y, right: x + px(c.width), bottom: y + px(c.height), width: px(c.width), height: px(c.height) } };
  });
  const name = e => e.tagName.toLowerCase() + [...e.classList].map(c => '.' + c).join('') + '«' + (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 20) + '»';
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
  const out = { n: targets.length, less: [], over: [], covers: [], big: 0 };
  for (const t of targets) {
    const own = t.e.getBoundingClientRect(), c = getComputedStyle(t.e);
    if (t.r.width < own.width - px(c.borderLeftWidth) - px(c.borderRightWidth) - 0.5 || t.r.height < own.height - px(c.borderTopWidth) - px(c.borderBottomWidth) - 0.5) out.less.push(name(t.e));
    if (t.r.width >= 43.5 && t.r.height >= 43.5) out.big++;
  }
  out.photo = targets.filter(t => t.e.matches('.tile-acts .btn') && getComputedStyle(t.e.parentElement).opacity === '1').map(t => Math.round(t.r.height));
  out.quiet = targets.filter(t => t.e.matches('.go-link.is-quiet')).map(t => Math.round(t.r.height));
  for (let i = 0; i < targets.length; i++) for (let j = i + 1; j < targets.length; j++) {
    const a = targets[i], b = targets[j];
    if (!a.e.contains(b.e) && !b.e.contains(a.e) && hit(a.r, b.r)) out.over.push(name(a.e) + ' × ' + name(b.e));
  }
  const others = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary')].filter(shown);
  for (const t of targets) for (const o of others)
    if (!t.e.contains(o) && !o.contains(t.e) && !targets.some(x => x.e === o) && hit(t.r, o.getBoundingClientRect())) out.covers.push(name(t.e) + ' sur ' + name(o));
  // a box on a photo grows on a touch screen, which moves what follows it
  // (a photo's buttons left out: without a touch screen they wait for the pointer, laid out another way)
  out.at = targets.filter(t => !t.e.matches('.tile-acts .btn')).map(t => { const r = t.e.getBoundingClientRect(), o = t.e.parentElement.getBoundingClientRect();
    return [Math.round(r.left - o.left), Math.round(r.top - o.top), Math.round(r.width), Math.round(r.height)].join(); }).join(' ');
  return out;
}

(async () => {
  await new Promise(ok => server.listen(0, ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const b = await launch();
  for (const [name, opts] of [['ordinateur', { viewport: { width: 1440, height: 900 } }], ['téléphone', { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }]]) {
    const p = await b.newPage(opts);
    await p.goto(base + '/index.html?theme=both'); await p.waitForLoadState('networkidle'); await still(p);
    const all = await p.evaluate(look);
    for (const [theme, R] of Object.entries(all)) {
      const heights = [...new Set(R.controls)];
      assert(!R.faint.length, `${name}, ${theme} : chaque mot se lit sur ce qui est dessous ` + JSON.stringify(R.faint.slice(0, 6)));
      assert(!R.small.length, `${name}, ${theme} : aucun texte sous 11px ` + JSON.stringify(R.small.slice(0, 6)));
      assert(heights.length === 1 && heights[0] === (theme === 'vitrine' ? 45 : 34), `${name}, ${theme} : champs, menus et boutons à la même hauteur ` + JSON.stringify(heights));
      const fonts = [...new Set(R.fonts)];
      assert(fonts.length === 1, `${name}, ${theme} : les boutons dans une seule taille de texte ` + JSON.stringify(fonts));
      assert(!R.square.length, `${name}, ${theme} : un bouton d'icône est carré ` + JSON.stringify(R.square.slice(0, 6)));
      assert(R.bar, `${name}, ${theme} : la barre du site garde son nom, ses liens et son bouton à part`);
      assert(!R.cut.length, `${name}, ${theme} : aucun bouton de fiche ou de fenêtre coupé ` + JSON.stringify(R.cut));
    }
    const pt = await p.evaluate(() => ['atelier', 'vitrine'].map(t => {
      const q = s => document.querySelector(s), r = s => q(s).getBoundingClientRect(), seen = s => q(s).offsetParent !== null;
      const hero = r('#demo-hero-tools-' + t), back = r('#demo-hero-tools-' + t + ' > .back-link'),
        btns = [...document.querySelectorAll('#demo-hero-tools-' + t + ' > .page-tools > .btn')].map(b => b.getBoundingClientRect());
      const head = r('#demo-page-tools-' + t), title = r('#demo-page-tools-' + t + ' .title-1'), tools = r('#demo-page-tools-' + t + ' > .page-tools');
      return { theme: t, top: [...new Set(btns.map(b => Math.round(b.top - back.top)))], high: [...new Set(btns.map(b => Math.round(b.height - back.height)))],
        square: btns.every(b => Math.abs(b.width - b.height) < 1), edge: Math.round((hero.right - btns[btns.length - 1].right) - (back.left - hero.left)),
        line: tools.top < title.bottom && tools.bottom > title.top, right: Math.round(head.right - tools.right),
        phone: [seen('#demo-phone-only-' + t + ' > .phone-only'), seen('#demo-phone-only-' + t + ' > .phone-hidden')] };
    }));
    const onPhone = name === 'téléphone';
    for (const x of pt) assert(x.top.join() === '0' && x.high.join() === '0' && x.square && x.edge === 0 && x.line && x.right === 0 && x.phone.join() === String([onPhone, !onPhone]),
      `${name}, ${x.theme} : les outils d’une page en icônes, dans le coin d’une couverture face au retour (même hauteur, même écart au bord) et sur la ligne de son titre ; ${onPhone ? 'la pièce du téléphone montrée, sa jumelle cachée' : 'la pièce du téléphone cachée, sa jumelle montrée'} ` + JSON.stringify(x));
    const mo = await p.evaluate(() => [...document.querySelectorAll('.theme')].map(th => {
      const acts = th.querySelector('.card > .msg + .acts'), msg = acts.previousElementSibling, tbl = acts.nextElementSibling;
      const card = th.querySelector('[data-tools="sortmenu"]'), ct = card.querySelector(':scope > .ct'), plain = acts.closest('.card').querySelector(':scope > .ct');
      const r = e => e.getBoundingClientRect(), mb = e => parseFloat(getComputedStyle(e).marginBottom);
      return { theme: th.dataset.theme, under: Math.round(r(acts).top - r(msg).bottom), table: Math.round(r(tbl).top - r(acts).bottom),
        menu: card.querySelector('.tbl-sortmenu').offsetParent !== null, room: Math.round(mb(ct) - mb(plain)) };
    }));
    for (const x of mo) assert(x.under === 12 && x.table === 16 && x.menu === onPhone && (onPhone ? x.room > 0 : x.room === 0),
      `${name}, ${x.theme} : les boutons d’un message 12 px sous lui, le tableau 16 px sous eux ; le menu de tri dans le titre d’une carte ${onPhone ? 'montré, avec sa place' : 'caché, le titre à la place d’un titre sans outils'} ` + JSON.stringify(x));
    if (name === 'téléphone') {
      for (const page of ['/index.html?theme=both', '/site.html']) {
        if (page !== '/index.html?theme=both') { await p.goto(base + page); await p.waitForLoadState('networkidle'); await still(p); }
        const w = await p.evaluate(wide);
        assert(w.scroll <= 375 && !w.out.length && !w.cut.length, `téléphone de 375px, ${page} : rien ne dépasse, aucun bouton, champ ou menu coupé ` + JSON.stringify(w));
      }
      for (const page of ['/index.html?theme=both', '/settings.html', '/settings.html?theme=vitrine']) {
        await p.goto(base + page); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
        const t = await p.evaluate(touch);
        const m = await b.newPage({ viewport: { width: 375, height: 812 }, isMobile: true });
        await m.goto(base + page); await m.waitForLoadState('networkidle'); await m.evaluate(() => document.fonts.ready);
        const fine = await m.evaluate(touch); await m.close();
        assert(!page.startsWith('/index.html') || (t.photo.length >= 4 && t.photo.every(h => h >= 44)), 'téléphone de 375px, les boutons posés sur une photo (« Supprimer ») ont 44 px de cible ' + JSON.stringify(t.photo));
        assert(!page.startsWith('/index.html') || (t.quiet.length >= 2 && t.quiet.every(h => h >= 44)), 'téléphone de 375px, le lien discret (« Tout retirer ») a 44 px de cible ' + JSON.stringify(t.quiet));
        assert(t.n > 5 && !t.less.length && t.big > t.n / 3 && !t.over.length && !t.covers.length && t.at === fine.at,
          `téléphone de 375px, ${page} : une cible de 44 px pour le doigt autour des boutons d’icône, des croix, des onglets et des pilules là où leur rangée a la place, aucune sur une autre ni sur ce qu’un doigt touche, rien n’a bougé ` + JSON.stringify({ n: t.n, big: t.big, less: t.less, over: t.over, covers: t.covers, moved: t.at !== fine.at }));
      }
    }
    await p.close();
  }
  for (const theme of ['atelier', 'vitrine']) for (const [w0, h] of [[360, 740], [375, 812], [1280, 900]]) {
    const w = w0, at = theme === 'vitrine' ? 'Vitrine, ' : '';
    const q = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 769, hasTouch: w < 769 });
    const errors = []; q.on('pageerror', e => errors.push(e.message));
    await q.goto(base + '/settings.html' + (theme === 'vitrine' ? '?theme=vitrine' : '')); await q.waitForLoadState('networkidle'); await still(q);
    for (const sel of ['[data-job="settings"]', '.job-settings-more > summary', '[data-job="journal"]']) {
      const n = await q.locator(sel).count();
      for (let i = 0; i < n; i++) { await q.locator(sel).nth(i).click(); await still(q); }
    }
    const wd = await q.evaluate(wide);
    const order = await q.evaluate(() => [...document.querySelectorAll('.wrap > section.card > .ct')].map(t => t.textContent).join(' / ')
      + ' · ' + [...document.querySelectorAll('.wrap > section.card')].pop().querySelector('.btn:last-child').className);
    assert(wd.scroll <= w && !wd.out.length && !wd.cut.length && order === 'Synchros / Réglages de l’appli / Affichage / Notifications / Connexions / Compte · btn is-danger' && !errors.length,
      `${at}${w}px, la page de réglages dans l’ordre commun, ses réglages ouverts : rien ne dépasse ni n’est coupé ` + JSON.stringify([wd, order, errors]));
    const out = await q.evaluate(() => [...document.querySelectorAll('.outrow')].filter(r => r.querySelector(':scope > .btn')).map(r => {
      const row = r.getBoundingClientRect(), b = r.querySelector(':scope > .btn:last-child').getBoundingClientRect();
      return [Math.round(row.width - b.width), Math.round(row.right - b.right)];
    }));
    assert(out.length === 1 && out.every(([gap, right]) => (w < 481 ? gap === 0 : gap > 0) && right === 0),
      `${at}${w}px, « Se déconnecter » ${w < 481 ? 'sur toute la ligne' : 'à droite, à sa largeur'} (largeur de la ligne moins le bouton, écart à droite) ` + JSON.stringify(out));
    const fl = await q.evaluate(() => {
      const x = (e, side) => Math.round(e.getBoundingClientRect()[side]), out = { past: [], boxes: [], units: [], lines: [], long: [] };
      for (const d of document.querySelectorAll('.field .def')) { const f = d.closest('.field'); if (x(d, 'right') > x(f, 'right') + 1 || x(d, 'left') < x(f, 'left') - 1) out.past.push(d.textContent.slice(0, 30)); }
      for (const g of document.querySelectorAll('.group')) {
        const fs = [...g.querySelectorAll(':scope > .field')].filter(f => f.querySelector('input[inputmode=numeric]')); if (fs.length < 2) continue;
        if (new Set(fs.map(f => x(f.querySelector('input'), 'left'))).size > 1) out.boxes.push(fs[0].querySelector('.lab').textContent);
        if (new Set(fs.filter(f => f.querySelector('.unit')).map(f => x(f.querySelector('.unit'), 'left'))).size > 1) out.units.push(fs[0].querySelector('.lab').textContent);
      }
      for (const u of document.querySelectorAll('.field .unit')) {
        const n = Math.round(u.getBoundingClientRect().height / parseFloat(getComputedStyle(u).lineHeight));
        if (n > (innerWidth < 769 ? 2 : 1)) out.lines.push(u.textContent + ' : ' + n);
        if (u.textContent.length > 15) out.long.push(n);
      }
      return out;
    });
    assert(!fl.past.length && !fl.boxes.length && !fl.units.length && !fl.lines.length && fl.long.length === 4,
      `${at}${w}px, les champs : la ligne sous un champ reste dans le champ, les cases d’un groupe en colonne et leurs unités après elles, une longue unité sur ${w < 769 ? 'deux lignes au plus' : 'une ligne'} ` + JSON.stringify(fl));
    const nt = await q.evaluate(() => {
      const box = document.createElement('div'); box.className = 'settings'; document.querySelector('#notifications').append(box);
      ds.notifications(box, { title: 'Ce qui me prévient', columns: [{ key: 'phone', label: 'Téléphone' }, { key: 'mail', label: 'Mail' }],
        kinds: [{ key: 'visit', name: 'Séance de sélection', level: 'discret', on: { phone: true, mail: null }, text: 'Quand un client a fini de regarder une galerie.' }] });
      const written = document.createElement('div'); written.className = 'settings'; document.querySelector('#notifications').append(written);
      written.innerHTML = '<div class="notify is-cols"><div class="notify-head"><h3 class="notify-title">Ce qui me prévient</h3><span class="notify-col">Téléphone</span><span class="notify-col">Mail</span></div>'
        + '<ul class="notify-kinds"><li class="notify-kind"><span class="notify-name"><span class="notify-kind-name">Nouvelles notes</span> <span class="tag notify-level">normal</span></span>'
        + '<span class="notify-cell"><label class="switch"><input type="checkbox" role="switch" aria-label="Nouvelles notes · Téléphone" checked></label></span>'
        + '<span class="notify-cell"><label class="switch"><input type="checkbox" role="switch" aria-label="Nouvelles notes · Mail"></label></span>'
        + '<span class="notify-text">Une séance où le client a écrit : une question peut attendre une réponse.</span></li></ul></div>';
      const r = [box, written].map(b => { const t = b.querySelector('.notify-text'), li = t.closest('li'), name = li.querySelector('.notify-name'), sw = li.querySelector('.notify-cell');
        return [Math.round(t.getBoundingClientRect().width) === Math.round(li.getBoundingClientRect().width), Math.round(t.getBoundingClientRect().top) >= Math.round(sw.getBoundingClientRect().bottom),
          Math.round(t.getBoundingClientRect().right) <= Math.round(name.getBoundingClientRect().right)]; });
      box.remove(); written.remove(); return r;
    });
    const phone = w < 769;
    assert(nt.every(r => phone ? r[0] && r[1] : !r[0] && r[2]),
      `${at}${w}px, les notifications en deux colonnes : la ligne d’une sorte ${phone ? 'sous ses interrupteurs, sur toute la largeur' : 'sous son nom, dans sa colonne'}, dessinée par ds.notifications et écrite par un serveur ` + JSON.stringify(nt));
    await q.close();
  }
  await tools(b, base);
  await page(b, base);
  // « tout est bon ? »: at 1440px the Vitrine theme's header bar ran past the page (16 December 2026)
  for (const w of [1024, 1280, 1366, 1440, 1536, 1680, 1920, 2560]) {
    const q = await b.newPage({ viewport: { width: w, height: 900 } });
    await q.goto(base + '/index.html'); await q.waitForLoadState('networkidle'); await still(q);
    const past = await q.evaluate(() => { const W = document.documentElement.clientWidth;
      return [...document.querySelectorAll('header.top')].filter(h => h.scrollWidth > h.clientWidth + 1 || h.getBoundingClientRect().right > W + 1).map(h => h.closest('section').id)
        .concat(document.documentElement.scrollWidth > W + 1 ? ['la page'] : []); });
    assert(!past.length, `index.html, ${w}px : rien ne dépasse de la page, la barre du haut de chaque thème tient dans sa colonne`, past);
    await q.close();
  }
  await b.close(); server.close();
})();
