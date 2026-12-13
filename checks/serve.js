// What every check shares: the repository served on a free port, the browser (one for all when checks/all.js runs
// them), and the wait for a page at rest instead of a fixed pause (9.0.0).
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain' };
// a file of the repository, or 404
function send(req, res) {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}
// handle(req, res) answers what a check makes up and calls send for the rest
function serve(handle) { return http.createServer(handle || send); }
// the browser checks/all.js shares (DS_BROWSER), else one of the check's own
async function launch() {
  const { chromium } = require('playwright');
  return process.env.DS_BROWSER ? chromium.connect(process.env.DS_BROWSER) : chromium.launch();
}
// a page at rest: its fonts in, no transition or animation running but an endless one (a spinner), nothing scrolling
// (three frames alike)
async function still(page, most = 4000) {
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
