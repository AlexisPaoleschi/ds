// No letter cut by its box (8.30.0): a line cut short with « … » clips at its box, and a line height of 1, or even 1.3,
// shaved the accent of an É or the foot of a g (the g of « Voyages » under its icon in the tab bar).
// Every shortened line of the showcase's pages, in both themes, on a phone and on a computer, and the five views of
// Bank's tab bar, are given « Égypte » (the highest accent, the lowest feet) and drawn twice, as they are and unclipped:
// the two drawings, half a line above and below the box, are the same.
// usage: node checks/letters.js (Playwright installed); it serves the repository itself on a free port
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
const assert = (ok, what) => { if (!ok) { console.log('ÉCHEC', what); process.exitCode = 1; } else console.log('ok  ', what); };
const PAGES = ['index.html', 'gallery-client.html', 'gallery-dashboard.html'];

// runs in the page: every shortened line shown gets the word and a number
function mark(word) {
  let n = 0;
  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el);
    if (c.textOverflow !== 'ellipsis' || c.display === 'none' || c.visibility === 'hidden' || !el.getBoundingClientRect().height) continue;
    if (![...el.childNodes].some(t => t.nodeType === 3 && t.textContent.trim())) continue;
    el.textContent = word; el.dataset.letters = ++n;
  }
  return n;
}

// two drawings differ where a pixel changes by more than a faint shade: changing how a box clips can redraw its letters a
// shade apart (2 out of 255 on the viewer's name), a cut letter changes them whole
async function differs(page, a, b) {
  return page.evaluate(async ([a, b]) => {
    const px = async s => { const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob());
      const c = new OffscreenCanvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height).data; };
    const [x, y] = await Promise.all([px(a), px(b)]);
    if (x.length !== y.length) return true;
    for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 32) return true;
    return false;
  }, [a.toString('base64'), b.toString('base64')]);
}

// the line drawn as it is, then clipped further out; cut when the two differ
async function cut(page, loc) {
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  const box = await loc.boundingBox(), vp = page.viewportSize();
  if (!box || box.y < 0 || box.y + box.height > vp.height) return null;
  const info = await loc.evaluate(el => { const c = getComputedStyle(el);
    for (const [k, v] of [['background', 'none'], ['border-color', 'transparent'], ['box-shadow', 'none'], ['outline', 'none']]) el.style.setProperty(k, v, 'important');
    return { half: parseFloat(c.fontSize) / 2, what: `${el.tagName.toLowerCase()}${[...el.classList].map(k => '.' + k).join('')} dans ${el.parentElement.tagName.toLowerCase()}${[...el.parentElement.classList].map(k => '.' + k).join('')} ${c.fontSize}/${c.lineHeight}` }; });
  // above and below the line, 1px in from its sides: the corner of an A or a V a quarter of a pixel past a box that hugs
  // its word is not what is looked for here
  const top = Math.max(0, box.y - info.half), left = Math.max(0, box.x + 1);
  const clip = { x: left, y: top, width: Math.min(box.x + box.width - 1, vp.width) - left, height: Math.min(vp.height, box.y + box.height + info.half) - top };
  const a = await page.screenshot({ clip, animations: 'disabled' });
  // a place that changes on its own (a live part beside it) can't be compared: left out, and said
  if (await differs(page, a, await page.screenshot({ clip, animations: 'disabled' }))) { await loc.evaluate(el => { for (const k of ['background', 'border-color', 'box-shadow', 'outline']) el.style.removeProperty(k); }); return { moving: true, what: info.what }; }
  // the same box, still shortened, nothing moved: it only clips half a line further out
  await loc.evaluate(el => { el.style.setProperty('overflow', 'clip', 'important'); el.style.setProperty('overflow-clip-margin', '.5em', 'important'); });
  const b = await page.screenshot({ clip, animations: 'disabled' });
  await loc.evaluate(el => { for (const k of ['overflow', 'overflow-clip-margin', 'background', 'border-color', 'box-shadow', 'outline']) el.style.removeProperty(k); });
  return { cut: await differs(page, a, b), what: info.what };
}

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  for (const [w, h] of [[375, 812], [1280, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    for (const p of PAGES) {
      await page.goto(base + p, { waitUntil: 'load' });
      await page.waitForTimeout(500);
      await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }' });
      // a row's second lines cut short as an app does (Bank's bills and trip lists, Studio's days of stories) (8.30.1), with
      // .one-line since 9.0.0
      await page.evaluate(() => document.querySelectorAll('ul.rows .row-title small, ul.rows .row-label').forEach(e => e.classList.add('one-line')));
      // the check itself sees a cut: a line of height 1 clipped at its box
      if (p === PAGES[0] && w === 375) {
        await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', '<p id="letters-self" style="display: block; width: 200px; margin: 40px; line-height: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">Égypte</p>'));
        const self = await cut(page, page.locator('#letters-self'));
        assert(self && self.cut, 'la vérification voit une ligne de hauteur 1 qui coupe ses lettres');
        // .one-line keeps them, even on a line of height 1 (9.0.0)
        await page.evaluate(() => document.getElementById('letters-self').insertAdjacentHTML('afterend', '<span id="letters-one" class="one-line" style="width: 200px; margin: 40px; line-height: 1">Égypte Égypte Égypte Égypte</span>'));
        const one = await cut(page, page.locator('#letters-one'));
        const shape = await page.evaluate(() => { const e = document.getElementById('letters-one'), c = getComputedStyle(e); return [c.textOverflow, c.whiteSpace, e.getClientRects().length]; });
        assert(one && !one.cut && shape.join() === 'ellipsis,nowrap,1', 'une ligne .one-line, même de hauteur 1 : une ligne, « … », l’accent d’un É et le pied d’un g entiers ' + JSON.stringify(shape));
        await page.evaluate(() => { document.getElementById('letters-self').remove(); document.getElementById('letters-one').remove(); });
      }
      const n = await page.evaluate(mark, 'Égypte');
      const bad = [], moving = [];
      for (let i = 1; i <= n; i++) {
        const r = await cut(page, page.locator(`[data-letters="${i}"]`));
        if (r && r.moving) moving.push(r.what); else if (r && r.cut) bad.push(r.what);
      }
      if (moving.length) console.log('      laissées de côté, à côté d’une partie qui bouge seule :', JSON.stringify([...new Set(moving)]));
      assert(n > 0 && moving.length < n / 10 && !bad.length, `${p} à ${w}px : ${n} lignes raccourcies, aucune ne coupe l’accent d’un É ni le pied d’un g` + (bad.length ? ' ' + JSON.stringify([...new Set(bad)]) : ''));
    }
    // Bank's tab bar on a phone: five views, each name shortened when it must be
    if (w === 375) {
      await page.goto(base + 'checks/behaviours.html', { waitUntil: 'load' });
      await page.waitForTimeout(300);
      await page.evaluate(() => { const bar = document.querySelector('.tabs.is-bar'), one = bar.querySelector('button');
        while (bar.querySelectorAll('button').length < 5) bar.append(one.cloneNode(true));
        bar.querySelectorAll('.tab-label').forEach((l, i) => { l.textContent = ['Comptes', 'Opérations', 'Analyse', 'Placements', 'Voyages'][i]; l.dataset.tab = i; }); });
      const bad = [];
      for (let i = 0; i < 5; i++) { const r = await cut(page, page.locator(`[data-tab="${i}"]`)); if (!r || r.cut) bad.push(i); }
      assert(!bad.length, 'la barre de Bank à cinq vues : le p de « Comptes », le y et le g de « Voyages » entiers ' + JSON.stringify(bad));
    }
    await ctx.close();
  }
  await browser.close();
  server.close();
})();
