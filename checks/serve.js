const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain' };
function send(req, res) {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}
function serve(handle) { return http.createServer(handle || send); }
// every page's clock at noon in Paris on 13 December 2026: from 1 January 2027 the checks' dates of 2026 would say
// their year, and a version's tag would wait on the calendar
const day = Date.parse('2026-12-13T11:00:00Z');
function pin(shift) {
  const Real = Date, real = Real.now.bind(Real);
  function Pinned(...a) {
    if (!new.target) return new Real(Pinned.now()).toString();
    return a.length ? new Real(...a) : new Real(Pinned.now());
  }
  // not enumerable, as Date's own: Playwright's clock (date.js) copies the enumerable ones over its own
  const own = { now: () => real() + shift, parse: Real.parse, UTC: Real.UTC };
  for (const k in own) Object.defineProperty(Pinned, k, { value: own[k], writable: true, configurable: true });
  Pinned.prototype = Real.prototype;
  Object.defineProperty(Pinned, 'name', { value: 'Date' }); Object.defineProperty(Pinned, 'length', { value: 7 });
  Object.defineProperty(Real.prototype, 'constructor', { value: Pinned, writable: true, configurable: true });
  globalThis.Date = Pinned;
}
// every check sees the vitrine's folded parts open, as before they folded; a page asked with ?folded keeps them as a
// visitor first finds them
function unfold() {
  try {
    if (/[?&]folded\b/.test(location.search)) return;
    for (const k of ['ds-showcase-open:bank', 'ds-showcase-open:studio', 'ds-showcase-open:selecta', 'ds-fold:ds-showcase-rules'])
      if (localStorage.getItem(k) == null) localStorage.setItem(k, '1');
  } catch (e) {}
}
async function launch() {
  const { chromium } = require('playwright');
  const b = await (process.env.DS_BROWSER ? chromium.connect(process.env.DS_BROWSER) : chromium.launch());
  const shift = day - Date.now(), context = b.newContext.bind(b);
  // browser.newPage goes through newContext too
  b.newContext = async options => { const c = await context(options); await c.addInitScript(pin, shift); await c.addInitScript(unfold); return c; };
  return b;
}
async function still(page, most = 4000) {
  // the showcase's first load gone
  await page.waitForFunction(() => !document.querySelector('.boot[data-loading]'), null, { timeout: 10000 }).catch(() => {});
  await page.waitForFunction(() => document.fonts.status === 'loaded' && !document.getAnimations().some(a => a.playState === 'running'
    && a.effect && a.effect.getComputedTiming().endTime !== Infinity), null, { timeout: most, polling: 'raf' }).catch(() => {});
  await page.evaluate(most => new Promise(ok => {
    const boxes = [document.scrollingElement, ...document.querySelectorAll('*')].filter(e => e && (e.scrollHeight > e.clientHeight || e.scrollWidth > e.clientWidth));
    const end = performance.now() + most;
    let last = null, same = 0;
    const tick = () => {
      const now = boxes.map(e => e.scrollLeft + ',' + e.scrollTop).join(';');
      same = now === last ? same + 1 : 0; last = now;
      if (same >= 3 || performance.now() > end) ok(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), most).catch(() => {});
}
module.exports = { root, types, send, serve, launch, still };
