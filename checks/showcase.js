// The showcase itself (index.html), both themes, on a computer and on a phone: what the study of 2.24.0 found stays fixed.
// Every word reads on what is under it (4.5:1, 3:1 from 24px; the site's gold and its quiet grey are kept by choice), none is under 11px, a field and a button side by side are
// as high as each other, the site's bar keeps its name clear of its action, and no button of a sheet or a window is cut.
// On a 375px phone neither index.html nor site.html scrolls sideways, and no button, field or menu is cut (3.1.0).
// A card's title stays where it is with tools on its line or without, and a photo's caption above its buttons (7.3.1).
// The settings page (settings.html) shows the common order, its pieces open, without anything cut at 375px (8.5.0), in
// both themes (8.6.0).
// The tools the showcase shows work there (3.1.0): the drawer, the sources' state, the syncs and their journal, the
// address after # and a card found again, the live feed, the steady period head, the formats, the avatars, a pill.
// usage: node checks/showcase.js (Playwright installed); it serves the repository itself on a free port
const { serve, send, launch, still } = require('./serve');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
// the live feed's stream, and a sync's journal, as an app's server would send them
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

// runs in the page: what each theme's column shows
function look() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  // a colour as the screen draws it, whatever the way it is written (a mix in oklab included)
  const px = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = 'rgba(0,0,0,0)'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  // the ground under a word: its layers down to the first opaque one; none when a photo or a gradient is under it
  const ground = el => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e);
      if (c.backgroundImage !== 'none') return null; const bg = px(c.backgroundColor); if (bg[3] > 0) { layers.push(bg); if (bg[3] === 1) break; } }
    return layers.reverse().reduce((acc, l) => acc ? over(l, acc) : l, null); };
  const out = {};
  for (const col of document.querySelectorAll('.theme')) {
    const R = out[col.dataset.theme] = { faint: [], small: [], controls: [], cut: [], fonts: [], square: [] };
    // a word in the site's gold, or on it in white, keeps it: a choice made knowing it reads less on white (2.2:1), left out
    const gold = px(getComputedStyle(col).getPropertyValue('--accent').trim()), onGold = bg => bg && [0, 1, 2].every(i => Math.abs(bg[i] - gold[i]) <= 2);
    const golds = ['--accent', '--accent-strong'].map(t => px(getComputedStyle(col).getPropertyValue(t).trim())), inGold = fg => golds.some(g => [0, 1, 2].every(i => Math.abs(fg[i] - g[i]) <= 2));
    // the site's quiet grey (60% of ink) keeps it too, though it reads 4.3 to 4.5:1 on the beige: a choice, left out
    const quiet = col.dataset.theme === 'vitrine' ? px(getComputedStyle(col).getPropertyValue('--faint').trim()) : null,
      inQuiet = fg => quiet && [0, 1, 2].every(i => Math.abs(fg[i] - quiet[i]) <= 2) && Math.abs(fg[3] - quiet[3]) <= .02;
    for (const el of col.querySelectorAll('*')) {
      const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) continue;
      // hidden by a parent faded out (a tile's buttons on its veil, shown under the pointer)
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
      // every field, menu and button: one height, the selection bar's and the side panel's too (4.0.0: no small button
      // any more); only the site's large call to act (.is-large), a field inside a menu and the period's menu on a phone
      // (a gold word on its card's title line, no box, 7.7.0) stand apart, and a page's tools over a hero, as high as the
      // way back in the other corner (8.28.0)
      if (el.matches('.btn:not(.is-large), .pill:not(.periodpick-list), input:not([type=checkbox]):not([type=radio]):not([type=range]), select:not(.pill select):not(.is-select select)')
        && !el.closest('.hero-acts, .hero > .page-tools, .cal-head, .search-field, .topbar.is-site')) R.controls.push(Math.round(r.height));
      // and one font for the buttons (the button role; a menu's words are small text, checks/roles.js); a button of one icon, square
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

// runs in the page: the page's width, what sticks out of it (outside a box that scrolls), and a control cut short (a
// chart's bars and a calendar's day cells keep their figures inside on purpose: shown on hover, or in the day's panel)
function wide() {
  const W = document.documentElement.clientWidth, out = [], cut = [];
  // (a finger's unseen room around a button is no word cut: taken away while measuring)
  const room = document.createElement('style'); room.textContent = '* { --touch-x: 0px !important; --touch-y: 0px !important; }'; document.head.append(room);
  const scrolls = e => { for (let s = e.parentElement; s && s !== document.body; s = s.parentElement) { if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(s).overflowX)) return true; } return false; };
  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden' || c.position === 'fixed') continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if ((r.right > W + 1 || r.left < -1) && !scrolls(el) && !el.closest('[aria-hidden=true], .visually-hidden')) out.push((el.className || el.tagName).toString().slice(0, 40));
    // (a button without words, a box on a photo with a finger's room around it, has nothing to cut)
    if (el.matches('.btn, button, input:not([type=checkbox]):not([type=radio]):not([type=range]), select, .pill') && (el.textContent || el.value || '').trim() && el.scrollWidth > el.clientWidth + 1 && c.textOverflow !== 'ellipsis' && !el.closest('.chart-heat-scroll, .chart-bars, .cal-cell'))
      cut.push((el.textContent || el.value || el.className).trim().slice(0, 30));
  }
  room.remove();
  return { scroll: document.documentElement.scrollWidth, out: out.slice(0, 6), cut: cut.slice(0, 6) };
}

// the tools the showcase shows, used as a person would, in the Atelier column
async function tools(b, base) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto(base + '/index.html?theme=both'); await p.waitForLoadState('networkidle'); await still(p);
  const col = '.theme[data-theme="atelier"] ';
  // the drawer: open the first time on a computer; its cross and its tab close and open it, the device remembers
  const dr = [await p.evaluate(() => document.querySelector('[data-drawer="demo-side-atelier"]').classList.contains('is-open'))];
  await p.click(col + '[data-drawer-close]');
  dr.push(await p.evaluate(() => [document.querySelector('[data-drawer="demo-side-atelier"]').classList.contains('is-open'), document.querySelector('[data-drawer-toggle="demo-side-atelier"]').getAttribute('aria-expanded'), localStorage.getItem('demo-side-atelier')].join()));
  await p.click(col + '[data-drawer-toggle]');
  dr.push(await p.evaluate(() => document.querySelector('[data-drawer="demo-side-atelier"]').classList.contains('is-open')));
  assert(JSON.stringify(dr) === '[true,"false,false,0",true]', 'page vitrine, ds.drawer : ouvert d’abord, sa croix le ferme, son onglet le rouvre, l’appareil s’en souvient ' + JSON.stringify(dr));
  // the sources' state: a line, then a row per source once opened, the late one marked
  await p.click(col + '[data-tools="status"] summary');
  const st = await p.evaluate(c => { const d = document.querySelector(c + '[data-tools="status"] details.status'); return [d.open, d.querySelector('summary').textContent, d.querySelectorAll('li .status-name').length, d.querySelectorAll('li.is-late').length]; }, col);
  assert(JSON.stringify(st) === '[true,"2 sources à jour sur 3",3,1]', 'page vitrine, ds.status : une ligne qui dit tout, une ligne par source une fois ouverte ' + JSON.stringify(st));
  // the syncs: three, their state in words; « Journal » reads the job's lines from the server
  await p.click(col + '[data-tools="jobs"] [data-job="journal"]');
  await p.waitForSelector(col + '[data-tools="jobs"] .log-line', { timeout: 5000 }).catch(() => {});
  const jb = await p.evaluate(c => [document.querySelectorAll(c + '[data-tools="jobs"] .job').length, [...document.querySelectorAll(c + '[data-tools="jobs"] .job > .name .sync-dot')].map(d => d.getAttribute('aria-label')).join('|'),
    (document.querySelector(c + '[data-tools="jobs"] .log-line') || {}).textContent || ''], col);
  assert(jb[0] === 3 && jb[1] === 'dernier passage en erreur|dernier passage en erreur|pas encore passé' && /Lecture de BoursoBank/.test(jb[2]), 'page vitrine, ds.jobs : trois synchros, leur état en mots, le journal lu au serveur ' + JSON.stringify(jb));
  // a job's parts: one line each, its dot said in words, the one that failed in red, the one that is off greyed; each its
  // own switch at its head, by its name, heard by the line's name, no row of switches apart (8.0.0, 8.0.1)
  const jp = await p.evaluate(c => { const li = [...document.querySelectorAll(c + '[data-tools="jobs"] .job-parts li')], bad = li.find(x => x.classList.contains('is-bad'));
    return [li.length, li.map(x => x.querySelector('.sync-dot').getAttribute('aria-label')).join('|'), bad && getComputedStyle(bad.querySelector('.job-part-when')).color === getComputedStyle(document.querySelector(c + '[data-tools="jobs"] .job-sum.is-bad')).color,
      li[0].querySelector('.job-part-name').textContent, li.map(x => (x.querySelector('label.switch input') || {}).ariaLabel || '').join('|'),
      li.map(x => x.querySelector('label.switch input').checked).join(), li[2].classList.contains('is-off'), document.querySelectorAll(c + '[data-tools="jobs"] .subs').length,
      Math.round(li[0].querySelector('label.switch').getBoundingClientRect().left) === Math.round(li[0].getBoundingClientRect().left)]; }, col);
  assert(JSON.stringify(jp) === '[3,"dernier passage réussi|dernier passage en erreur|en pause",true,"Comptes · 4 fois par jour","Comptes|Placements|Cartes cadeaux","true,true,false",true,0,true]',
    'page vitrine, ds.jobs : les lignes d’une synchro, chacune son point, celle en échec en rouge, celle arrêtée en gris, chacune son interrupteur en tête ' + JSON.stringify(jp));
  // the address: written without the page jumping, read back, then emptied; a card found again and lit
  await p.click(col + 'a[href^="#analyse"]'); await still(p);
  const ro = await p.evaluate(c => [location.hash, document.querySelector(c + '[data-tools="route"]').textContent], col);
  await p.click(col + '[data-tools-go=""]'); await still(p);
  const ro2 = await p.evaluate(c => document.querySelector(c + '[data-tools="route"]').textContent, col);
  await p.click(col + '[data-tools-seek]'); await p.waitForFunction(() => { const a = document.querySelector('[data-anchor="agenda-atelier"]'), r = a.getBoundingClientRect(); return r.top >= -2 && r.top < innerHeight / 2 && a.classList.contains('is-lit'); }, null, { timeout: 4000, polling: 100 }).catch(() => {});
  const sk = await p.evaluate(c => { const a = document.querySelector('[data-anchor="agenda-atelier"]'), r = a.getBoundingClientRect(); return [r.top >= -2 && r.top < innerHeight / 2, a.classList.contains('is-lit')]; }, col);
  assert(ro[0] === '#analyse/patreon-alexis?compte=hb' && ro[1] === 'analyse / patreon-alexis · {"compte":"hb"}' && ro2 === '—' && sk.join() === 'true,true',
    'page vitrine, ds.route et ds.seek : un lien lu par ds.route, l’adresse vidée par ds.route.go ; l’agenda retrouvé et allumé ' + JSON.stringify([ro, ro2, sk]));
  // the red pip (8.13.0): after a line's name, red, the line's figure kept on its line; it says what it means when hovered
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
  // a tile that filters (.tile.is-link.is-see, 8.14.0): no arrow, an eye after its title only under the pointer, its
  // title not moved when it shows
  const tileSel = '.tile.is-link.is-see';
  await p.mouse.move(0, 0);
  const see = async () => p.evaluate(sel => { const t = document.querySelector(sel), dt = t.querySelector('dt'), a = getComputedStyle(dt, '::after');
    return [a.visibility, /circle/.test(a.maskImage || a.webkitMaskImage), Math.round(dt.querySelector('a').getBoundingClientRect().left - t.getBoundingClientRect().left), Math.round(dt.getBoundingClientRect().height)]; }, tileSel);
  const seeOff = await see(); await p.hover(tileSel); const seeOn = await see(); await p.mouse.move(0, 0);
  assert(seeOff[0] === 'hidden' && seeOn[0] === 'visible' && seeOff[1] && seeOff[2] === seeOn[2] && seeOff[3] === seeOn[3],
    'page vitrine, la case qui filtre : pas de flèche, un œil après son titre seulement sous la souris, le titre immobile ' + JSON.stringify([seeOff, seeOn]));
  // the arrow of a tile that opens and the eye of one that filters sit in the middle of the capitals of its title, measured
  // on the ink (« pk l'oeil n'est pas centré avec le txt ? », 2 December 2026: they sat 0.75px low, on the small letters);
  // averaged over four quarter-pixel shifts of the page, since the icon's box lands on a whole pixel and the letters do not
  // (a page 0.75px lower put it 1px higher, as on GitHub's machine)
  {
    const q = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 4 }); await q.goto(base + '/index.html'); await q.waitForLoadState('networkidle'); await still(q);
    const sels = ['#theme-atelier', '#theme-vitrine'].flatMap(t => [t + ' [data-demo-tiles] .tile.is-link:not(.is-see)', t + ' [data-demo-tiles] .tile.is-link.is-see']), sum = sels.map(() => 0);
    for (const shift of [0, 0.25, 0.5, 0.75]) {
      await q.evaluate(v => { document.body.style.paddingTop = v + 'px'; }, shift); await still(q);
      for (const [n, sel] of sels.entries()) {
        await q.hover(sel);
        // measured on the whole tile, the arrow hanging in its margin when the word fills the label (8.14.1)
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
  // a list in its window (.sheet.is-list, 4.11.0): as high from one network to the other, 720 × 640px on a computer like every sheet, the
  // whole width on a phone; its head stays while its list scrolls
  // a card's title sits at the same place with a tool on its line or without (a button, a period list, a month's
  // arrows): its words do not move when its tools are taken away, in both themes, on a computer and on a phone
  // (« les titres, qu'il y ait un truc ou pas, toujours avec le même écart vers le haut », 27 November 2026); and on a
  // touch screen a photo's caption stands above the bar of its buttons, not under it
  for (const opts of [{ viewport: { width: 1440, height: 900 } }, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }]) {
    const q = await b.newPage(opts); await q.goto(base + '/index.html?theme=both'); await q.waitForLoadState('networkidle'); await still(q);
    const moved = await q.evaluate(() => [...document.querySelectorAll('.card > .ct')].filter(t => t.querySelector(':scope > :is(.ct-tools, .periodpick)') && t.getBoundingClientRect().height).map(t => {
      const words = () => { const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() && !n.parentElement.closest('.ct-tools, .periodpick') ? 1 : 3 }), r = document.createRange();
        r.selectNodeContents(w.nextNode()); return r.getBoundingClientRect().top; };
      const tools = t.querySelectorAll(':scope > :is(.ct-tools, .periodpick)'), was = words(); tools.forEach(x => { x.style.display = 'none'; }); const now = words(); tools.forEach(x => { x.style.display = ''; });
      return { t: t.textContent.trim().slice(0, 24), d: Math.round((was - now) * 10) / 10 }; }));
    assert(moved.length >= 8 && moved.every(m => Math.abs(m.d) <= 0.5), `${opts.viewport.width}px, le titre d’une carte reste à sa place avec ses outils ou sans (${moved.length} titres) ` + JSON.stringify(moved.filter(m => Math.abs(m.d) > 0.5)));
    // a button or a link that is a card title's tool keeps the hand under the pointer, and a link there (« + Nouveau
    // voyage », .go-link.ct-tools, 8.31.0) is as high as a button of its theme; on a computer, under the pointer, its
    // « + » stays put while the arrow of a link « Tout voir → » steps on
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
    // a plain row that opens as a whole (8.33.0, « quand on clique sur la ligne, ce soit comme si on avait cliqué sur
    // le nom »): its name in the row's ink, not underlined; a touch on its tag, its second line or its empty end lands on
    // the name's link, one on its icon on the icon
    const whole = await q.evaluate(() => [...document.querySelectorAll('ul.rows[data-whole] > li.is-link')].filter(li => li.getBoundingClientRect().height).map(li => {
      li.scrollIntoView({ block: 'center' });
      const name = li.querySelector('.row-title > a'), at = (x, y) => document.elementFromPoint(x, y), r = li.getBoundingClientRect(), mid = el => { const b = el.getBoundingClientRect(); return at(b.left + b.width / 2, b.top + b.height / 2); };
      const icon = li.querySelector(':scope > .icon-link'), ib = icon.getBoundingClientRect();
      return { line: getComputedStyle(name).textDecorationLine, tag: mid(li.querySelector('.tag')) === name, small: mid(li.querySelector('small')) === name,
        end: at(ib.left - 12, r.top + r.height / 2) === name, icon: icon.contains(mid(icon)) }; }));
    assert(whole.length === 4 && whole.every(w => w.line === 'none' && w.tag && w.small && w.end && w.icon),
      `${opts.viewport.width}px, une ligne qui s’ouvre en entier par le lien de son nom, son icône à part ` + JSON.stringify(whole));
    // a row's tags kept together (.row-tags, 8.34.0): beside the name on a computer, on their own line under it on a phone,
    // all on one line there, never one alone
    const tags = await q.evaluate(() => [...document.querySelectorAll('ul.rows[data-whole] .row-title > .row-tags')].filter(t => t.getBoundingClientRect().height).map(t => {
      const n = t.parentElement.querySelector(':scope > a').getBoundingClientRect(), ts = [...t.children].map(x => x.getBoundingClientRect());
      return { under: ts[0].top >= n.bottom - 1, oneLine: ts.every(b => Math.abs(b.top - ts[0].top) < 2) }; }));
    const phone = opts.viewport.width <= 768;
    // (on a computer, in the vitrine's narrow column, Camille's two tags do not fit beside her name: they go under it together)
    assert(tags.length === 4 && tags.every(t => t.oneLine) && (phone ? tags.every(t => t.under) : tags.filter(t => !t.under).length === 2),
      `${opts.viewport.width}px, les étiquettes d’une ligne ${phone ? 'sous son nom' : 'à côté de son nom'}, ensemble ` + JSON.stringify(tags));
    // a second level of tabs (.tabs.is-sub, 8.35.0): no box of its own, each tab framed, the chosen one on a chosen
    // thing's colours, lighter than the tabs above it, on one line that scrolls on a phone
    const subs = await q.evaluate(() => [...document.querySelectorAll('[data-build="subtabs"] > .tabs.is-sub')].map(t => {
      const cs = getComputedStyle(t), on = t.querySelector('[aria-selected="true"]'), off = t.querySelector('[aria-selected="false"]'),
        top = getComputedStyle(t.parentElement.previousElementSibling.querySelector('.tabs'));
      const bs = [...t.querySelectorAll('button')].map(b => b.getBoundingClientRect());
      return { box: cs.borderTopWidth === '0px' && cs.backgroundColor === 'rgba(0, 0, 0, 0)', framed: getComputedStyle(off).borderTopWidth === '1px',
        chosen: getComputedStyle(on).backgroundColor !== getComputedStyle(off).backgroundColor, lighter: top.backgroundColor !== cs.backgroundColor,
        oneLine: bs.every(b => Math.abs(b.top - bs[0].top) < 2), dot: !!t.querySelector('.tabn') }; }));
    assert(subs.length === 2 && subs.every(x => x.box && x.framed && x.chosen && x.lighter && x.oneLine && x.dot),
      `${opts.viewport.width}px, le second niveau d’onglets, plus léger que le premier ` + JSON.stringify(subs));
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
    // under the head's ruled line, the first post has as much room above it as the next ones under their hairline
    // (« l'écart en haut de la première ligne est vraiment trop petit », 23 November 2026)
    const gaps = await q.evaluate(s => { const el = document.querySelector(s), line = el.querySelector('.sheet-head > h4.sect.is-ruled').getBoundingClientRect().bottom;
      return [...el.querySelectorAll('.sheet-list > ul.rows > li')].slice(0, 3).map((li, i) => Math.round(li.firstElementChild.getBoundingClientRect().top - (i ? li.getBoundingClientRect().top + 1 : line))); }, sel);
    assert(gaps.length === 3 && gaps[0] > 0 && gaps.every(g => g === gaps[0]), `${w}px, la première ligne sous un titre souligné a la même place au-dessus que les suivantes ` + JSON.stringify(gaps));
    await q.evaluate(s => { document.querySelector(s + ' .sheet-list').scrollTop = 300; }, sel); await still(q);
    const a2 = await at();
    // the networks as tabs on a phone too (.is-tabs), on one line that scrolls sideways inside the window (.tabs.is-scroll)
    const nets = await q.evaluate(s => { const pk = document.querySelector(s + ' .periodpick'), tb = pk.querySelector('.tabs'), bs = [...tb.querySelectorAll('button')];
      return { menu: getComputedStyle(pk.querySelector('.periodpick-list')).display, shown: bs.every(b => b.offsetWidth > 0),
        line: new Set(bs.map(b => Math.round(b.getBoundingClientRect().top))).size === 1, whole: bs.every(b => b.scrollWidth <= b.clientWidth + 1),
        inside: Math.round(tb.getBoundingClientRect().right) <= Math.round(document.querySelector(s + ' .sheet-panel').getBoundingClientRect().right) }; }, sel);
    // the last network chosen, at the far end: brought into view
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
  // a form in its window (8.22.0): the window keeps its size, its buttons stay at the bottom, the room a short form
  // leaves above them (« s'il y a un espace, il faut qu'il soit au-dessus des boutons », 6 December 2026); a small form
  // (.is-fit) stays as tall as what it shows; measured on its lowest and highest buttons, since four of them leave less
  // than 1px at 375px and go on two rows where the letters come out a little wider (GitHub's machine)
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
  // a table's column groups (8.15.0): each group apart from the one before (40px more than between two of its columns),
  // the line under each group's name ending before the next one's begins, and the table at its own width, not the page's
  const cg = await p.evaluate(c => { const t = document.querySelector(c + '[data-tools="colgroups"]'), heads = [...t.querySelectorAll('thead tr.is-group th.tbl-colgroup-start')];
    const pad = el => parseFloat(getComputedStyle(el).paddingLeft), line = th => { const r = th.getBoundingClientRect(), a = getComputedStyle(th, '::after'); return [r.left + parseFloat(a.left), r.right - parseFloat(a.right)]; };
    const lines = heads.map(line), cells = [...t.querySelectorAll('tbody tr:first-child td')];
    return { lines: lines.map(l => l.map(Math.round)), apart: lines.slice(1).map((l, i) => Math.round(l[0] - lines[i][1])), starts: cells.filter(td => td.classList.contains('tbl-colgroup-start')).map(pad),
      others: cells.filter(td => !td.classList.contains('tbl-colgroup-start')).map(pad), fit: (() => { const w = t.parentElement, was = w.style.width; w.style.width = '2000px'; const f = t.getBoundingClientRect().width < 1000; w.style.width = was; return f; })(),
      words: heads.map(th => { const r = document.createRange(); r.selectNodeContents(th); return Math.round(r.getBoundingClientRect().left - line(th)[0]); }) }; }, col);
  assert(cg.lines.length === 3 && cg.apart.every(g => g >= 60) && cg.starts.every(x => x === 40) && cg.others.every(x => x === 0) && cg.words.every(x => x === 0) && cg.fit,
    'page vitrine, les groupes de colonnes d’un tableau : chacun à part du précédent, son trait de son premier mot à sa dernière colonne, coupé avant le suivant, le tableau à sa largeur ' + JSON.stringify(cg));
  // the live feed: linked, an event received, then stopped
  await p.click(col + '[data-tools="stream"]');
  await p.waitForFunction(c => /Reçu\u00a0: Bonjour/.test(document.querySelector(c + '[data-tools="streamed"]').textContent), col, { timeout: 5000 }).catch(() => {});
  await p.click(col + '[data-tools="stream"]');
  const sm = await p.evaluate(c => [...document.querySelectorAll(c + '[data-tools="streamed"] .row-place')].map(x => x.textContent).reverse(), col);
  assert(sm[0] === 'En attente du serveur…' && sm.includes('Relié au serveur.') && sm.includes('Reçu\u00a0: Bonjour') && sm[sm.length - 1] === 'Arrêté.', 'page vitrine, ds.stream : relié, un événement reçu, puis arrêté ' + JSON.stringify(sm));
  // the steady period head: its arrows keep their room when they lead nowhere, the titles stay at the same height
  const steady = async () => p.evaluate(c => [...document.querySelectorAll(c + '[data-tools="steady"]')].map(h => { const t = h.querySelector('.periodtitle').getBoundingClientRect(), r = h.getBoundingClientRect(); return [Math.round(r.height), Math.round(t.top - r.top)]; }), col);
  const sd1 = await steady();
  await p.setViewportSize({ width: 375, height: 812 }); await still(p);
  const sd2 = await steady();
  await p.setViewportSize({ width: 1440, height: 900 });
  assert(JSON.stringify(sd1[0]) === JSON.stringify(sd1[1]) && JSON.stringify(sd2[0]) === JSON.stringify(sd2[1]), 'page vitrine, .periodhead.is-steady : avec ou sans flèches, la même tête, sur ordinateur et téléphone ' + JSON.stringify([sd1, sd2]));
  // a month between its arrows at the end of a card's title: on the title's line and at its end on a computer; on a phone,
  // a line of its own under the title, from the card's left edge to its right, the arrows at both ends (5.20.0)
  const step = async () => p.evaluate(c => { const h = document.querySelector(c + '[data-tools="step"] .ct'), n = h.querySelector('.periodnav.is-step'), t = h.querySelector('.ico').getBoundingClientRect(),
    r = h.getBoundingClientRect(), b = n.getBoundingClientRect(), a = [...n.querySelectorAll('.btn.is-icon')].map(x => x.getBoundingClientRect()), m = n.querySelector('.pill').getBoundingClientRect();
    return { under: Math.round(b.top - t.bottom), left: Math.round(b.left - r.left), right: Math.round(r.right - b.right), ends: [Math.round(a[0].left - b.left), Math.round(b.right - a[1].right)], fill: Math.round(a[1].left - a[0].right - m.width), oneLine: Math.round(a[0].top) === Math.round(a[1].top) && Math.round(m.top) === Math.round(a[0].top) }; }, col);
  const st1 = await step();
  await p.setViewportSize({ width: 375, height: 812 }); await still(p);
  const st2 = await step();
  await p.setViewportSize({ width: 1440, height: 900 });
  assert(st1.under < 0 && st1.right === 0 && st1.oneLine && st2.under > 0 && st2.left === 0 && st2.right === 0 && st2.ends.join() === '0,0' && st2.fill <= 16 && st2.oneLine,
    'page vitrine, .periodnav.is-step : au bout du titre sur ordinateur, sur sa propre ligne d’un bord à l’autre sur téléphone ' + JSON.stringify([st1, st2]));
  // the formats, and the avatars with their initial
  const fm = await p.evaluate(c => [...document.querySelectorAll(c + '[data-tools="formats"] .row-value')].map(x => x.textContent), col);
  const av = await p.evaluate(c => [...document.querySelectorAll(c + '[data-tools="avatars"] .avatar')].map(x => x.textContent).join(''), col);
  // a short date says its year only when it is not this one (9.0.0)
  const thisYear = await p.evaluate(() => ds.today().slice(0, 4));
  assert(fm.length === 13 && fm[0] === '9 novembre 2026' && fm[1] === (thisYear === '2026' ? '9 nov.' : '9 nov. 2026') && fm[2] === '18 avr. 2025' && fm[3] === '18 avr.' && fm[4] === '9h05'
    && /^aujourd’hui à|^aujourd'hui à|^hier à/.test(fm[5]) && /^il y a /.test(fm[6])
    && fm[8] === '1\u00a0235' && fm[9] === '−12,30€' && fm[10] === '12,3\u00a0%' && fm[11] === '1,2M' && /^\d{4}-\d{2}-\d{2}$/.test(fm[12]) && av === 'BRFH',
    'page vitrine, les formats (dates, heures, chiffres) et les avatars ' + JSON.stringify([fm, av]));
  // a pill says its menu's choice and lights while it holds one (ds.pills)
  await p.selectOption(col + '[data-b="ops"] .pill.is-filter select', 'bourso');
  const pl = await p.evaluate(c => { const l = document.querySelector(c + '[data-b="ops"] .pill.is-filter'); return [l.querySelector('.pill-value').textContent, l.classList.contains('is-on')]; }, col);
  assert(pl.join() === 'BoursoBank,true', 'page vitrine, ds.pills : la pilule dit le choix de son menu et s’allume ' + JSON.stringify(pl));
  assert(!errors.length, 'page vitrine : aucune erreur ' + JSON.stringify(errors));
  await p.close();
}

// a finger's room on a touch screen (9.0.0): the unseen target around an icon button, a cross, a tab or a pill, 44px
// where its row leaves room, never over another target nor over anything else a finger taps
function touch() {
  const SEL = '.btn.is-icon, .btn.is-pill, .toast-close, .sheet-close, .tabs button, .tabs > a, .tabs > label, .pill';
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
    // (inside its border, where a target starts)
    const own = t.e.getBoundingClientRect(), c = getComputedStyle(t.e);
    if (t.r.width < own.width - px(c.borderLeftWidth) - px(c.borderRightWidth) - 0.5 || t.r.height < own.height - px(c.borderTopWidth) - px(c.borderBottomWidth) - 0.5) out.less.push(name(t.e));
    if (t.r.width >= 43.5 && t.r.height >= 43.5) out.big++;
  }
  for (let i = 0; i < targets.length; i++) for (let j = i + 1; j < targets.length; j++) {
    const a = targets[i], b = targets[j];
    if (!a.e.contains(b.e) && !b.e.contains(a.e) && hit(a.r, b.r)) out.over.push(name(a.e) + ' × ' + name(b.e));
  }
  const others = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, summary')].filter(shown);
  for (const t of targets) for (const o of others)
    if (!t.e.contains(o) && !o.contains(t.e) && !targets.some(x => x.e === o) && hit(t.r, o.getBoundingClientRect())) out.covers.push(name(t.e) + ' sur ' + name(o));
  // each one's size and place in its row (a box on a photo grows on a touch screen, which moves what follows it)
  out.at = targets.map(t => { const r = t.e.getBoundingClientRect(), o = t.e.parentElement.getBoundingClientRect();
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
    // a page's tools (8.28.0): over a hero, in its top right corner, square, as high and as low as the way back in its
    // top left one, as far from the edge; in a page's head, on the right of its title, on the title's line, a phone too;
    // a piece for a phone only seen on a phone, its twin for wider screens seen on a computer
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
    // what to do about a message, as buttons under it (8.29.0): 12px under the message, the table 16px under them; a
    // card title's tools for a phone only (the table's sort menu): seen and given their room on a phone, hidden on a
    // computer, where the title keeps the room of a title without tools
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
      // the same pages with a mouse at the same width: nothing a finger's room adds moves on the screen
      for (const page of ['/index.html?theme=both', '/settings.html', '/settings.html?theme=vitrine']) {
        await p.goto(base + page); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
        const t = await p.evaluate(touch);
        const m = await b.newPage({ viewport: { width: 375, height: 812 }, isMobile: true });
        await m.goto(base + page); await m.waitForLoadState('networkidle'); await m.evaluate(() => document.fonts.ready);
        const fine = await m.evaluate(touch); await m.close();
        assert(t.n > 5 && !t.less.length && t.big > t.n / 3 && !t.over.length && !t.covers.length && t.at === fine.at,
          `téléphone de 375px, ${page} : une cible de 44 px pour le doigt autour des boutons d’icône, des croix, des onglets et des pilules là où leur rangée a la place, aucune sur une autre ni sur ce qu’un doigt touche, rien n’a bougé ` + JSON.stringify({ n: t.n, big: t.big, less: t.less, over: t.over, covers: t.covers, moved: t.at !== fine.at }));
      }
    }
    await p.close();
  }
  // the settings page in its common order (8.5.0), every sync's settings and their « Avancé » open: nothing sticks out or
  // is cut, on a 360 and a 375px phone and on a computer, and each section is there in its order; in both themes (8.6.0)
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
    // the buttons that end the page (8.14.2): on a phone the whole width of their row, as the tests above them; on a
    // computer « Se déconnecter » keeps its own width, on the right
    const out = await q.evaluate(() => [...document.querySelectorAll('.outrow')].filter(r => r.querySelector(':scope > .btn')).map(r => {
      const row = r.getBoundingClientRect(), b = r.querySelector(':scope > .btn:last-child').getBoundingClientRect();
      return [Math.round(row.width - b.width), Math.round(row.right - b.right)];
    }));
    assert(out.length === 1 && out.every(([gap, right]) => (w < 481 ? gap === 0 : gap > 0) && right === 0),
      `${at}${w}px, « Se déconnecter » ${w < 481 ? 'sur toute la ligne' : 'à droite, à sa largeur'} (largeur de la ligne moins le bouton, écart à droite) ` + JSON.stringify(out));
    // the fields (8.5.1): the line under a field wraps inside its field, in a card or in a sync's settings (it ran past
    // them on a phone); in a group, every box in one column and every unit after them, a long unit (« vérifications
    // ratées d'affilée », « min sans rien faire ») on one line on a computer, two at most on a phone
    const fl = await q.evaluate(() => {
      const x = (e, side) => Math.round(e.getBoundingClientRect()[side]), out = { past: [], boxes: [], units: [], lines: [], long: [] };
      for (const d of document.querySelectorAll('.field .def')) { const f = d.closest('.field'); if (x(d, 'right') > x(f, 'right') + 1 || x(d, 'left') < x(f, 'left') - 1) out.past.push(d.textContent.slice(0, 30)); }
      for (const g of document.querySelectorAll('.group')) {
        // the figures' boxes (a text or a choice a server writes stands in a column of its own, 8.6.0)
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
    // the notifications in two columns (8.5.1): on a phone, a kind's line under its switches, the whole width of its
    // row, as ds.notifications draws it and as a server writes it; on a computer under its name, in the name's column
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
  await b.close(); server.close();
})();
