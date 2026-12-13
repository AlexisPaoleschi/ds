// The files each app loads, in a real browser: a page of Selecta's (ds.css and ds.js alone) gets the bubble, the window
// and the forms that ask, the tables (in ds.css since 2.40, for Selecta's lists), the sheet, the search picker and its
// pills, a settings page's switch, connections and fields (in ds.js and ds.css since 4.25.0), and nothing of the tools
// (no calendar, date picker or filters' panel rule, no ds.calendar, no ds-tools file asked for); a page of Bank's (ds-tools.css, ds-icons.js, ds-tools.js after ds.css and ds.js) gets the tools and
// the icons, put in the page by their own file, the calendar's and the date picker's arrows being the sprite's chevrons;
// the site's way to the icons (icons.svg, with no script) draws them too. And the screen widths of every stylesheet.
// usage: node checks/bundles.js (Playwright installed); it serves the repository itself on a free port
const { serve, send, launch, still } = require('./serve');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
// an app's copy, each file named with its version as sync.sh writes it: /app/ds-9.9.9.js is dist/ds.js
const server = serve((req, res) => {
  if (req.url === '/app/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end('<!doctype html>'); }
  req.url = req.url.replace(/^\/app\/((?:ds(?:-[a-z]+)?|icons))-9\.9\.9\./, '/dist/$1.');
  send(req, res);
});
const assert = (ok, what) => { if (!ok) { console.log('ÉCHEC', what); process.exitCode = 1; } else console.log('ok  ', what); };
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// a source as dist/ has it: without its comments (scripts/strip.js, 9.0.0)
const stripped = f => require('child_process').execFileSync(process.execPath, [path.join(root, 'scripts/strip.js'), f.endsWith('.css') ? 'css' : 'js'], { input: read(f) }).toString();

// the screen widths of src/rules.json (the apps' tests read the same list in dist/ds-rules.json); 956px only in the site
// kit, for a phone held sideways (orientation: landscape)
const WIDTHS = JSON.parse(read('src/rules.json')).widths.map(String);
const SITE_KIT = ['sitebase', 'sitebar', 'banners', 'event', 'home', 'eventslist', 'newsletter', 'testimonials', 'sitetext'];
function widths() {
  const wrong = [];
  for (const f of fs.readdirSync(path.join(root, 'src')).filter(f => f.endsWith('.css'))) {
    const css = read('src/' + f).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/@media\s*([^{]+)\{/g)) {
      for (const query of m[1].split(',')) {
        for (const w of query.match(/\d+(?=px)/g) || []) {
          const sideways = w === '956' && /orientation:\s*landscape/.test(query) && SITE_KIT.includes(f.replace('.css', ''));
          if (!WIDTHS.includes(w) && !sideways) wrong.push(f + ': ' + query.trim());
        }
      }
    }
  }
  return wrong;
}

// the icons: four sizes and no other (--ico-s 12px, --ico-sm 14px, --ico-m 16px, --ico-l 20px, 4.9.0); no icon of ds
// sized in pixels, a message's icon one of them too (the charts' pictures are not icons)
// the one picture drawn with an icon that is neither an icon nor a pictogram: the phone held sideways, 80px
const ILLUSTRATIONS = ['.landscape-warning-icon'];
function iconSizes() {
  const wrong = [];
  const tokens = read('src/tokens.css');
  const scale = [...tokens.matchAll(/(--ico-[\w-]+)\s*:\s*([^;]+);/g)].map(m => m[1] + '=' + m[2].trim());
  if (scale.join() !== '--ico-s=12px,--ico-sm=14px,--ico-m=16px,--ico-l=20px') wrong.push('tokens: ' + scale.join(' '));
  const pictos = [...tokens.matchAll(/(--picto-[\w-]+)\s*:\s*([^;]+);/g)].map(m => m[1] + '=' + m[2].trim());
  if (pictos.join() !== '--picto-s=24px,--picto-m=32px,--picto-l=48px') wrong.push('tokens: ' + pictos.join(' '));
  for (const m of tokens.matchAll(/--msg-icon\s*:\s*([^;]+);/g)) if (!/^var\(--ico-[\w-]+\)$/.test(m[1].trim())) wrong.push('tokens: --msg-icon ' + m[1]);
  for (const f of fs.readdirSync(path.join(root, 'src')).filter(f => f.endsWith('.css'))) {
    const css = read('src/' + f).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel = m[1].trim();
      // an icon: .ico, an svg, or a class of its own named for one (.scroll-arrow, .social-banner-icon); the site's
      // pictograms take --picto-* (24, 32, 48px, 4.10.0), the same check
      const last = sel.split(',').map(x => x.trim().split(/[\s>+~]+/).pop());
      const named = last.some(x => /\.[\w-]*(-icon|-arrow)\b/.test(x));
      if ((!/(\.ico|svg)\b/.test(sel) && !named) || /chart-/.test(sel) || last.every(x => ILLUSTRATIONS.some(k => x.includes(k)))) continue;
      for (const d of m[2].matchAll(/(?<![\w-])(width|height)\s*:\s*([^;]+)/g)) if (/\d(px|em|rem)\b/.test(d[2])) wrong.push(f + ': ' + sel + ' ' + d[1] + ': ' + d[2].trim());
    }
  }
  return wrong;
}

(async () => {
  const wrong = widths();
  const sizes = iconSizes();
  assert(!sizes.length, 'les icônes en quatre tailles seulement (12, 14, 16, 20px), les pictogrammes du site en trois (24, 32, 48px), jamais en pixels ' + sizes.join(' | '));
  assert(!wrong.length, 'les largeurs d’écran de src/rules.json partout, 956px couché dans le seul kit du site ' + wrong.join(' | '));
  // the rules the apps' tests read: the same widths, the tokens a page may set among those ds names or reads, the sixteen
  // roles, the classes and animations of the stylesheets
  const rules = JSON.parse(read('dist/ds-rules.json')), version = read('VERSION').trim();
  assert(rules.version === version && rules.widths.join() === WIDTHS.join() && rules.roles.length === 16 && rules.classes.includes('alphabet') && rules.classes.includes('tbl')
    && rules.animations.length > 0 && rules.tokens.includes('--card-flow') && rules.knobs.every(k => /^--[a-z][\w-]*$/.test(k)) && rules.site.classes.includes('social-banner'),
    'dist/ds-rules.json : la version, les largeurs, les jetons qu’une page peut régler, les seize rôles, les classes et les animations ' + JSON.stringify({ version: rules.version, widths: rules.widths, roles: rules.roles.length }));
  // dist/ without the comments of src/ (9.0.0): each script the same to the token, each stylesheet the same but its
  // comments; no comment left but the icons' licences; every bundle a script that parses
  const acorn = require('acorn');
  const tokens = code => [...acorn.tokenizer(code, { ecmaVersion: 'latest' })].map(t => t.type.label + ' ' + (t.value === undefined ? '' : t.value)).join('\n');
  const notes = code => { const c = []; acorn.parse(code, { ecmaVersion: 'latest', onComment: (block, text) => c.push(text) }); return c; };
  const sources = fs.readdirSync(path.join(root, 'src')).filter(f => /\.(js|css)$/.test(f)).map(f => 'src/' + f);
  const differ = sources.filter(f => { const was = read(f), now = stripped(f);
    if (f.endsWith('.css')) return was.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '') !== now.replace(/\s+/g, '') || /\/\*/.test(now);
    return tokens(was) !== tokens(now) || notes(now).some(t => !t.startsWith('!')); });
  const bundles = ['ds.js', 'ds-tools.js', 'ds-icons.js', 'ds-photo.js', 'ds-site.js'], broken = bundles.filter(b => { try { acorn.parse(read('dist/' + b), { ecmaVersion: 'latest' }); return false; } catch (e) { return true; } });
  const kept = notes(read('dist/ds-icons.js')).filter(t => t.startsWith('!'));
  assert(!differ.length && !broken.length && kept.length === 1 && /ISC License[\s\S]*MIT License[\s\S]*CC0 1\.0/.test(kept[0])
    && ['ds.css', 'ds-tools.css', 'ds-site.css', 'ds.js', 'ds-tools.js', 'ds-photo.js', 'ds-site.js'].every(b => (read('dist/' + b).match(/\/\*/g) || []).length === 1),
    'dist/ sans les commentaires de src/ : le même code, au signe près ; la ligne de tête et les licences des icônes gardées ; chaque script se lit ' + JSON.stringify({ differ, broken, kept: kept.length }));
  // the bundles: the sprite out of ds.js, all of it in ds-icons.js and in icons.svg; the tools out of ds.css and ds.js
  const ids = t => [...t.matchAll(/<symbol id="(i-[\w-]+)"/g)].map(m => m[1]);
  const inJs = ids(read('dist/ds-icons.js')), inSvg = ids(read('dist/icons.svg'));
  assert(!/<symbol/.test(read('dist/ds.js')) && inJs.length === 214 && inJs.join() === inSvg.join(),
    'les icônes hors de ds.js : les 214, les mêmes dans ds-icons.js et dans icons.svg ' + JSON.stringify([inJs.length, inSvg.length]));
  // each tools' file is in ds-tools.css or ds-tools.js, and nowhere in ds.css or ds.js; the photos' in ds-photo.js only; the
  // tables and the lists of rows (Selecta's too, since 4.14.0) in ds.css
  const has = (dist, src) => read('dist/' + dist).includes(stripped('src/' + src).trim());
  const toolsCss = ['period', 'periodpick', 'datepick', 'reorder', 'live', 'panel', 'status', 'figures', 'chart', 'calendar'].map(n => n + '.css');
  const toolsJs = ['tools', 'table', 'calendar', 'chart', 'figures', 'reorder', 'datepick', 'live'].map(n => n + '.js');
  // the sheet, the search picker and its pills, a settings page's pieces: in ds.css and ds.js for every app (4.25.0)
  const sharedCss = ['pick', 'sheet', 'settings'].map(n => n + '.css'), sharedJs = ['sheet', 'pick', 'settings'].map(n => n + '.js');
  const misplaced = toolsCss.filter(f => has('ds.css', f) || !has('ds-tools.css', f)).concat(toolsJs.filter(f => has('ds.js', f) || !has('ds-tools.js', f)),
    ['viewer.js', 'photogrid.js'].filter(f => has('ds.js', f) || !has('ds-photo.js', f)), ['icons.js'].filter(f => has('ds.js', f) || !has('ds-icons.js', f)),
    ['core.js', 'ds.js'].filter(f => has('ds-tools.js', f)), ['table.css', 'rows.css'].concat(sharedCss).filter(f => !has('ds.css', f) || has('ds-tools.css', f)),
    sharedJs.filter(f => !has('ds.js', f) || has('ds-tools.js', f)));
  assert(!misplaced.length, 'les outils dans ds-tools.css et ds-tools.js seulement, les tableaux, les listes (4.14.0), la fenêtre, le choix dans une liste et les réglages (4.25.0) dans ds.css et ds.js, la visionneuse dans ds-photo.js, les icônes dans ds-icons.js, ds.js et son noyau une seule fois ' + misplaced.join(' '));

  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await launch();
  const errors = [];

  // ---------- a page of Selecta's: ds.css and ds.js, nothing else ----------
  const sel = await b.newPage({ viewport: { width: 1280, height: 800 } });
  sel.on('pageerror', e => errors.push('selecta ' + e));
  const asked = []; sel.on('request', r => asked.push(r.url().replace(base, '')));
  await sel.setContent(`<!doctype html><html lang="fr" data-theme="vitrine"><head><meta charset="utf-8">
    <link rel="stylesheet" href="${base}/dist/ds.css"><script src="${base}/dist/ds.js" defer></script></head><body>
    <form id="del" data-confirm="Supprimer ce client ?" data-confirm-ok="Supprimer" action="#parti"><button class="btn is-danger" type="submit">Supprimer</button></form>
    <dl class="tiles is-compact"><div class="tile"><dt>Photos</dt><dd>42</dd></div></dl><div class="msg">Un message</div></body></html>`);
  await sel.waitForFunction(() => window.ds && window.ds.toast);
  const selecta = await sel.evaluate(async dsCss => {
    ds.toast({ type: 'good', text: 'Sélection terminée' });
    const asking = ds.confirm({ title: 'Supprimer ?', text: 'Pour de bon', ok: 'Supprimer', danger: true });
    await new Promise(r => setTimeout(r, 300));
    const shown = { toast: !!document.querySelector('.toasts .toast'), dialog: !!document.querySelector('.dialog') };
    document.querySelector('.dialog .btn:not(.is-danger), .dialog button').click();
    await asking;
    return { ...shown, tools: ['calendar', 'chart', 'drawer', 'busy', 'datePick', 'sortable', 'viewer', 'jobs'].filter(n => n in ds),
      shared: ['sheet', 'picker', 'pills', 'switch', 'conn', 'conns', 'fields'].filter(n => typeof ds[n] === 'function').length,
      // what the page's stylesheet holds, read from the file (a page cannot read the rules of a stylesheet of another origin)
      sharedRules: ['.pill', '.sheet-panel', '.picker-opt', 'label.switch'].filter(s => dsCss.includes(s)).length,
      rules: ['.cal-cell', '.datepick', '.side-layout'].filter(s => dsCss.includes(s)), tables: (() => { const t = document.createElement('table'); t.className = 'tbl'; document.body.append(t); const v = getComputedStyle(t).borderCollapse; t.remove(); return v === 'collapse'; })(), sprite: !!document.getElementById('ds-icons'),
      compact: getComputedStyle(document.querySelector('.tile dd')).fontSize };
  }, read('dist/ds.css').replace(stripped('src/chosen.css').trim(), '').replace(/\/\*[\s\S]*?\*\//g, ''));
  // (the chosen gold, src/chosen.css, closes both stylesheets on purpose: its .cal-cell.is-selected is not a tool's rule)
  await sel.click('#del button'); await still(sel);
  const selAsk = await sel.evaluate(() => !!document.querySelector('.dialog'));
  assert(selecta.toast && selecta.dialog && selAsk && !selecta.tools.length && !selecta.rules.length && !selecta.sprite
      && selecta.tables && !asked.some(u => /ds-(tools|icons|photo)/.test(u)) && selecta.compact === '28px' && selecta.shared === 7 && selecta.sharedRules === 4,
    'une page de Selecta (ds.css et ds.js seuls) : la bulle, la fenêtre, le formulaire qui demande, la fenêtre du bas, le choix dans une liste et les réglages ; aucun outil, aucune règle des outils, aucun autre fichier ' + JSON.stringify(selecta));

  // ---------- a page with the icons' file only, as Selecta's: the icons ds.js draws point at it (9.0.0) ----------
  const own = await b.newPage({ viewport: { width: 1280, height: 800 } });
  own.on('pageerror', e => errors.push('fichier ' + e));
  await own.goto(base + '/app/'); // the same origin as the file, which <use> asks for
  await own.setContent(`<!doctype html><html lang="fr" data-theme="vitrine"><head><meta charset="utf-8">
    <link rel="stylesheet" href="${base}/app/ds-9.9.9.css"><script src="${base}/app/ds-9.9.9.js" defer></script></head><body></body></html>`);
  await own.waitForFunction(() => window.ds && window.ds.toast);
  await own.evaluate(() => { ds.toast({ type: 'good', text: 'Sélection terminée' }); document.body.append(ds.ico('cal')); });
  const drawn = await own.waitForFunction(() => {
    const u = document.querySelector('.toast-close use'), c = document.querySelector('body > svg.ico use');
    return u && u.getBBox().width > 0 && c.getBBox().width > 0 && [u.getAttribute('href'), c.getAttribute('href')];
  }, null, { timeout: 5000 }).then(h => h.jsonValue()).catch(() => null);
  assert(drawn && drawn.join() === `${base}/app/icons-9.9.9.svg#i-close,${base}/app/icons-9.9.9.svg#i-cal`,
    'une page sans la planche, avec le seul fichier icons-X.Y.Z.svg (Selecta) : la croix de ds.toast et ds.ico visent ce fichier, à côté de ds-X.Y.Z.js, et sont dessinées ' + JSON.stringify(drawn));

  // ---------- a page of Bank's: the tools and the icons, each in its file ----------
  const bank = await b.newPage({ viewport: { width: 1280, height: 800 } });
  bank.on('pageerror', e => errors.push('bank ' + e));
  await bank.goto(base + '/checks/bundles.html');
  await bank.waitForFunction(() => window.ready);
  const tools = await bank.evaluate(() => {
    const drawn = sel => [...document.querySelectorAll(sel)].map(u => ({ href: u.getAttribute('href'), w: Math.round(u.getBBox().width) }));
    return { symbols: document.querySelectorAll('#ds-icons symbol').length, wallet: Math.round(document.querySelector('#wallet use').getBBox().width),
      site: Math.round(document.querySelector('#site use').getBBox().width),
      cal: drawn('#cal .cal-arrows .btn.is-icon use'), dp: drawn('#dp .dp-step use'),
      text: [...document.querySelectorAll('#cal .cal-arrows .btn.is-icon, #dp .dp-step')].map(x => x.textContent.trim()).join(''),
      // square, as high as the views beside them
      square: [...document.querySelectorAll('#cal .cal-arrows .btn.is-icon')].map(x => { const r = x.getBoundingClientRect(), row = x.closest('.periodnav').getBoundingClientRect();
        return Math.abs(r.width - r.height) < 0.5 && Math.abs(r.height - row.height) < 0.5; }),
      fns: ['calendar', 'chart', 'sheet', 'drawer', 'busy', 'datePick', 'picker', 'sortable'].filter(n => typeof ds[n] === 'function' || (ds[n] && typeof ds[n] === 'object')).length };
  });
  assert(tools.symbols === 214 && tools.wallet > 0 && tools.fns === 8, 'une page de Bank : les 214 icônes mises dans la page par ds-icons.js, dessinées ; les outils de ds-tools.js ' + JSON.stringify([tools.symbols, tools.wallet, tools.fns]));
  assert(tools.site > 0, 'le fichier icons.svg, sans script, comme sur le site : l’icône est dessinée');
  assert(tools.cal.map(x => x.href).join() === '#i-chevron-left,#i-chevron-right' && tools.dp.map(x => x.href).join() === '#i-chevron-left,#i-chevron-right'
      && tools.cal.concat(tools.dp).every(x => x.w > 0) && !tools.text && tools.square.every(Boolean),
    'les flèches du calendrier et du choix de dates sont les chevrons de la planche, dessinés, dans des boutons carrés aussi hauts que la ligne ' + JSON.stringify(tools));

  assert(!errors.length, 'aucune erreur dans les pages ' + errors.join(' | '));
  await b.close();
  server.close();
})();
