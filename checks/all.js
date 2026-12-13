// Every check at once (9.0.0): one browser for all of them, the scripts side by side, each one's lines together once it
// ends, then those that failed. GitHub runs it before it sets a version's tag (.github/workflows/checks.yml).
// usage: node checks/all.js [name…] (Playwright installed); DS_JOBS sets how many run together (4)
const { chromium } = require('playwright');
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : fs.readdirSync(__dirname).filter(f => f.endsWith('.js') && !['all.js', 'serve.js'].includes(f)).map(f => f.replace(/\.js$/, ''));
(async () => {
  const server = await chromium.launchServer(), failed = [], start = Date.now();
  // the longest first, so that none is left to run alone at the end
  const long = ['letters', 'showcase', 'photo', 'coverage', 'behaviours', 'date', 'roles', 'site'];
  const queue = names.slice().sort((a, b) => (long.indexOf(a) + 1 || 99) - (long.indexOf(b) + 1 || 99)), jobs = +process.env.DS_JOBS || 4;
  const run = name => new Promise(done => {
    const t = Date.now(), child = spawn(process.execPath, [path.join(__dirname, name + '.js')], { env: Object.assign({}, process.env, { DS_BROWSER: server.wsEndpoint() }) });
    let out = '';
    child.stdout.on('data', d => { out += d; });
    child.stderr.on('data', d => { out += d; });
    child.on('close', code => {
      const bad = code !== 0 || /^ÉCHEC/m.test(out);
      if (bad) failed.push(name);
      console.log(`\n== ${name} · ${bad ? 'ÉCHEC' : 'ok'} · ${((Date.now() - t) / 1000).toFixed(1)} s\n` + out.trimEnd());
      done();
    });
  });
  await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => { while (queue.length) await run(queue.shift()); }));
  await server.close();
  console.log(`\n${names.length - failed.length} / ${names.length} vérifications passent en ${((Date.now() - start) / 1000).toFixed(0)} s` + (failed.length ? ' ; échouent : ' + failed.join(', ') : ''));
  process.exitCode = failed.length ? 1 : 0;
})();
