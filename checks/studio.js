// Studio's components in a real browser: the calendar and its views, the charts and their marks, the rankings, mini-tiles,
// verdicts and period selector, the « new version » light, the live stream and the device's copy.
// usage: node checks/studio.js (Playwright installed); it serves the repository itself on a free port
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.woff2': 'font/woff2' };
// the server's live stream: refused once (a restart), then open, telling the version on line and a change
let streams = 0, polls = 0;
const server = http.createServer((req, res) => {
  if (req.url === '/api/stream') {
    streams += 1;
    if (streams === 1) { res.writeHead(503); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('event: version\ndata: {"version":"2.18.0"}\n\n');
    res.write('event: changed\ndata: {"changed":5}\n\n');
    res.write('event: jobs\ndata: plain words\n\n');
    return;
  }
  if (req.url === '/api/status') { polls += 1; res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{"changed":5}'); }
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
const assert = (ok, what) => { if (!ok) { console.log('ÉCHEC', what); process.exitCode = 1; } else console.log('ok  ', what); };
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + server.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/New_York' });
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(String(e)));
  await p.goto(base + '/checks/studio.html');
  await p.waitForFunction(() => window.ready);

  // the calendar: a month of cells from Monday, today and the selected day, a cell's lines and its « +N »
  const month = await p.evaluate(() => {
    const cells = [...document.querySelectorAll('#cal .cal-cell')], t = document.querySelector('#cal .cal-cell.is-today'), busy = document.querySelector('.cal-cell[data-day="2026-11-12"]');
    const nine = document.querySelector('.cal-cell[data-day="2026-11-09"]');
    return { title: document.querySelector('#cal .periodtitle h3').textContent, cells: cells.length, first: cells[0].dataset.day, off: cells.filter(c => c.classList.contains('is-off')).length,
      today: t.dataset.day, sel: document.querySelector('#cal .cal-cell.is-selected').dataset.day, current: t.getAttribute('aria-current'), dow: document.querySelector('.cal-dow').textContent,
      lines: busy.querySelectorAll('.cal-line').length, more: busy.querySelector('.cal-more').textContent, dots: busy.querySelector('.cal-more-dots').textContent,
      marks: [...nine.querySelectorAll('.cal-mark')].map(m => m.className), codes: [...nine.querySelectorAll('.cal-code')].map(c => c.textContent), count: nine.querySelector('.cal-count').textContent,
      late: nine.querySelector('.cal-line.is-late .cal-lt').textContent, timed: [...nine.querySelectorAll('.cal-lt')].map(x => x.textContent),
      color: getComputedStyle(nine.querySelector('.cal-mark')).backgroundColor, label: nine.getAttribute('aria-label') };
  });
  console.log('      ' + JSON.stringify(month));
  assert(month.title === 'novembre 2026' && month.cells === 42 && month.first === '2026-10-26' && month.off === 12 && month.today === '2026-11-09' && month.sel === '2026-11-09'
    && month.current === 'date' && month.dow === 'lunmarmerjeuvensamdim', 'le mois : six semaines entières depuis le lundi, les jours d’octobre et de décembre estompés, aujourd’hui choisi');
  assert(month.lines === 8 && month.more === '+2' && month.dots === '+7', 'une case pleine : huit lignes puis « +2 » ; sur téléphone trois points puis « +7 »');
  assert(JSON.stringify(month.marks) === JSON.stringify(['cal-mark', 'cal-mark is-open', 'cal-mark is-thick', 'cal-mark is-bar', 'cal-mark is-dot'])
    && JSON.stringify(month.codes) === '["P","IG"]' && month.count === '2/4' && month.late === 'Preview Léa' && month.color === 'rgb(73, 143, 238)',
    'les marques : carré plein ou vide, barre fine ou épaisse, point ; les codes, le compte, le retard en rouge, la couleur du jeton');
  assert(month.timed.includes('10h00 Shooting Zoé') && month.timed.includes('Série Irina') && month.label === 'lundi 9 novembre, 5 éléments', 'dans une case, l’heure des seules barres ; la case dit son jour et combien');
  // what runs over several days: one bar across its days, at the same height in each, its title where it starts and on the
  // Monday it goes on to, reaching over the gap between two cells
  const run = await p.evaluate(() => {
    const bar = k => document.querySelector(`.cal-cell[data-day="${k}"] .cal-line.is-run`), box = k => bar(k).getBoundingClientRect();
    return { kinds: ['2026-11-13', '2026-11-14', '2026-11-15'].map(k => bar(k).className.replace('cal-line is-run', '').trim()),
      titles: ['2026-11-13', '2026-11-14', '2026-11-20', '2026-11-23', '2026-11-24'].map(k => (bar(k).querySelector('.cal-lt') || {}).textContent || ''),
      level: Math.abs(box('2026-11-13').top - box('2026-11-14').top) < 1 && Math.abs(box('2026-11-14').top - box('2026-11-15').top) < 1,
      joined: Math.round(box('2026-11-14').left - box('2026-11-13').right), lines: document.querySelectorAll('.cal-cell[data-day="2026-11-14"] .cal-line').length };
  });
  assert(JSON.stringify(run.kinds) === '["is-first","","is-last"]' && JSON.stringify(run.titles) === '["Paris avec Jules","","Berlin","Berlin",""]'
    && run.level && run.joined === 0 && run.lines === 1, 'ce qui dure plusieurs jours : une barre d’un jour à l’autre, à la même hauteur, son titre au début et au lundi ' + JSON.stringify(run));
  const panel1 = await p.evaluate(() => { const d = document.querySelector('#cal .cal-day'); return { t: d.querySelector('.cal-day-t').textContent, today: d.classList.contains('is-today'), rows: d.querySelectorAll('ul.rows > li').length,
    late: d.querySelector('.tag.is-bad').textContent, place: d.querySelector('.row-place').textContent, time: d.querySelector('.row-date').textContent }; });
  assert(panel1.t === 'lundi 9 novembre' && panel1.today && panel1.rows === 5 && panel1.late === 'pas publié' && panel1.place === 'Annecy' && panel1.time === '16h00', 'le panneau du jour choisi, sous le mois : son titre, une ligne par élément');
  await p.locator('.cal-cell[data-day="2026-11-12"]').click();
  const panel2 = await p.evaluate(() => ({ t: document.querySelector('#cal .cal-day-t').textContent, rows: document.querySelectorAll('#cal .cal-day ul.rows > li').length,
    done: document.querySelectorAll('#cal .cal-day li.is-done').length, sel: document.querySelector('.cal-cell.is-selected').dataset.day, focus: document.activeElement.dataset.day, change: changes[changes.length - 1] }));
  assert(panel2.t === 'jeudi 12 novembre' && panel2.rows === 10 && panel2.done === 5 && panel2.sel === '2026-11-12' && panel2.focus === '2026-11-12'
    && JSON.stringify(panel2.change) === JSON.stringify({ view: 'month', value: '2026-11-12', from: '2026-10-26', to: '2026-12-07' }), 'un clic sur une case ouvre son jour en dessous, garde le curseur, et dit la période à lire');
  // the arrows, « Aujourd’hui », the month picker
  const title = () => p.evaluate(() => document.querySelector('#cal .periodtitle h3').textContent);
  await p.locator('#cal button[aria-label="Suivant"]').click();
  const next = await title();
  await p.locator('#cal button[aria-label="Précédent"]').click(); await p.locator('#cal button[aria-label="Précédent"]').click();
  const prev = await title();
  await p.locator('#cal .cal-nav .btn', { hasText: 'Aujourd’hui' }).click();
  const back = await p.evaluate(() => [document.querySelector('#cal .periodtitle h3').textContent, cal.state().value]);
  assert(next === 'décembre 2026' && prev === 'octobre 2026' && back[0] === 'novembre 2026' && back[1] === '2026-11-09', 'les flèches changent de mois, « Aujourd’hui » ramène au jour');
  await p.locator('#cal .periodtitle').click();
  const open = await p.evaluate(() => [!document.querySelector('.cal-jump').hidden, document.querySelector('#cal .periodtitle').getAttribute('aria-expanded'), document.querySelectorAll('.cal-months button').length,
    document.querySelector('.cal-months button[aria-pressed="true"]').textContent]);
  // the year, written between its arrows: the one before goes to 2025
  await p.locator('.cal-jump [data-dp="prev"]').click();
  await p.locator('.cal-months button', { hasText: 'mars' }).click();
  const jumped = await p.evaluate(() => [document.querySelector('#cal .periodtitle h3').textContent, document.querySelector('.cal-jump').hidden, cal.state().value]);
  await p.locator('#cal .periodtitle').click();
  await p.keyboard.press('Escape');
  const shut = await p.evaluate(() => [document.querySelector('.cal-jump').hidden, document.activeElement.classList.contains('periodtitle')]);
  await p.locator('#cal .periodtitle').click();
  await p.mouse.click(1200, 880);
  const outside = await p.evaluate(() => document.querySelector('.cal-jump').hidden);
  assert(open[0] && open[1] === 'true' && open[2] === 12 && open[3] === 'nov.' && jumped[0] === 'mars 2025' && jumped[1] && jumped[2] === '2025-03-01' && shut[0] && shut[1] && outside,
    'le titre ouvre le choix du mois : l’année, douze mois ; un mois y mène, Échap et un clic ailleurs le ferment');
  // the week and the list
  await p.evaluate(() => cal.set({ value: '2026-11-09' }));
  await p.locator('#cal .tabs button', { hasText: 'Semaine' }).click();
  const week = await p.evaluate(() => ({ title: document.querySelector('#cal .periodtitle h3').textContent, cols: document.querySelectorAll('.cal-wcol').length, today: document.querySelector('.cal-wcol.is-today').dataset.day,
    rows: document.querySelectorAll('.cal-wcol.is-today ul.rows > li').length, empty: document.querySelectorAll('.cal-wcol .empty-note').length, tab: document.querySelector('#cal .tabs [aria-selected="true"]').textContent, state: cal.state() }));
  await p.locator('#cal button[aria-label="Suivant"]').click();
  const week2 = await p.evaluate(() => cal.state());
  assert(week.title === '9 nov. – 15 nov.' && week.cols === 7 && week.today === '2026-11-09' && week.rows === 5 && week.empty === 2 && week.tab === 'Semaine'
    && week.state.from === '2026-11-09' && week.state.to === '2026-11-16' && week2.value === '2026-11-16', 'la semaine : sept colonnes, celle d’aujourd’hui en or ; la flèche avance d’une semaine');
  await p.evaluate(() => cal.set({ view: 'list', value: '2026-11-09' }));
  const list1 = await p.evaluate(() => [...document.querySelectorAll('#cal .cal-day')].map(d => d.dataset.day));
  await p.locator('.cal-prev').click();
  const list2 = await p.evaluate(() => ({ days: [...document.querySelectorAll('#cal .cal-day')].map(d => d.dataset.day), state: cal.state(), focus: document.activeElement.classList.contains('cal-prev'),
    open: document.querySelector('.cal-prev').getAttribute('aria-expanded'), none: document.querySelector('.cal-day[data-day="2026-11-10"] .empty-note').textContent }));
  assert(list1.length === 8 && list1[0] === '2026-11-09' && list1[7] === '2026-11-16' && list2.days.length === 15 && list2.days[0] === '2026-11-02' && list2.state.from === '2026-11-02'
    && list2.focus && list2.open === 'true' && list2.none === 'Rien ce jour-là.', 'la liste : huit jours depuis le jour choisi, la semaine d’avant dépliée au-dessus');

  // a group (an item with a count): its title, its count, then its codes, which a narrow cell lets go; ready: a page
  // still reading the days asked for keeps the month on screen, and moves once it has them
  const held = await p.evaluate(() => {
    const box = document.createElement('div');
    box.id = 'cal2';
    document.querySelector('.wrap').append(box);
    window.have = false;
    window.cal2 = ds.calendar(box, { today: '2026-11-09', ready: s => have || s.value < '2026-12-01', items: k => k === '2026-11-10'
      ? [{ title: 'Halloween', color: '--c-bleu', count: '1/3', codes: ['IG', 'X'] }, { title: 'Série Irina', color: '--c-bleu', codes: ['P'] }] : [] });
    const lines = [...box.querySelectorAll('.cal-cell[data-day="2026-11-10"] .cal-line')].map(l => [...l.children].map(x => x.className.split(' ')[0]).join(' '));
    cal2.go(1);
    const during = [box.querySelector('.periodtitle h3').textContent, cal2.state().value, box.querySelectorAll('.cal-cell[data-day="2026-11-10"]').length];
    cal2.draw();
    const still = box.querySelector('.periodtitle h3').textContent;
    have = true;
    cal2.draw();
    const after = [box.querySelector('.periodtitle h3').textContent, box.querySelectorAll('.cal-cell[data-day="2026-12-31"]').length];
    cal2.go(-1);
    return { lines, during, still, after };
  });
  await p.setViewportSize({ width: 1000, height: 900 });
  const narrow = await p.evaluate(() => [...document.querySelectorAll('#cal2 .cal-cell[data-day="2026-11-10"] .cal-code')].map(c => getComputedStyle(c).display));
  await p.setViewportSize({ width: 1280, height: 900 });
  console.log('      ' + JSON.stringify([held.lines, narrow]));
  await p.evaluate(() => document.getElementById('cal2').remove());
  assert(JSON.stringify(held.lines) === '["cal-mark cal-lt cal-count cal-code cal-code","cal-mark cal-code cal-lt"]' && JSON.stringify(narrow) === '["none","none","grid"]',
    'un groupe : son titre, son compte, puis ses codes, que la case étroite laisse tomber ; un élément seul garde ses codes avant le titre');
  assert(held.during[0] === 'novembre 2026' && held.during[1] === '2026-12-01' && held.during[2] === 1 && held.still === 'novembre 2026'
    && held.after[0] === 'décembre 2026' && held.after[1] === 1, 'ready : le mois affiché reste tant que l’appli lit le suivant, puis le calendrier y passe');

  // the curve: one point per day, the highest and lowest values, the first and last days
  const ln = await p.evaluate(() => ({ points: document.querySelector('#line polyline').getAttribute('points').split(' ').length, rules: document.querySelectorAll('#line .chart-rule').length,
    y: [...document.querySelectorAll('#line .chart-line-y span')].map(s => s.textContent), x: [...document.querySelectorAll('#line .chart-line-x span')].map(s => s.textContent),
    stroke: getComputedStyle(document.querySelector('#line polyline')).stroke, label: line.getAttribute('aria-label'), none: lineNone === null && !document.getElementById('line-none').children.length }));
  assert(ln.points === 30 && ln.rules === 2 && JSON.stringify(ln.y) === '["1 258","1 200"]' && JSON.stringify(ln.x) === '["1er oct.","30 oct."]' && ln.stroke === 'rgb(73, 143, 238)'
    && /^Courbe du 1er oct\. au 30 oct\. : de 1 200 à 1 258, au plus haut [\d ]+, au plus bas [\d ]+\.$/.test(ln.label) && ln.none, 'la courbe : un point par jour, le plus haut et le plus bas, le premier et le dernier jour, la couleur de la série, et la phrase lue ' + JSON.stringify([ln.y, ln.label]));
  // tall: its ground filled, the dashed level and its name, a dot on each day given, its middle day; the bubble follows the pointer
  const pr = await p.evaluate(() => ({ tall: price.classList.contains('is-tall'), area: !!document.querySelector('#price .chart-area'), ref: document.querySelector('#price .chart-ref-l').textContent,
    marks: document.querySelectorAll('#price .chart-mark').length, x: [...document.querySelectorAll('#price .chart-line-x span')].map(s => s.textContent),
    height: Math.round(document.querySelector('#price .chart-line-svg').getBoundingClientRect().height), hidden: document.querySelector('#price .chart-tip').hidden }));
  await p.locator('#price').scrollIntoViewIfNeeded();
  const plot = await p.locator('#price .chart-line-plot').boundingBox();
  await p.mouse.move(plot.x + plot.width - 1, plot.y + plot.height / 2);
  const tip = await p.evaluate(() => { const t = document.querySelector('#price .chart-tip'), r = t.getBoundingClientRect(), b = document.querySelector('#price .chart-line-plot').getBoundingClientRect();
    return { text: t.textContent, shown: !t.hidden, inside: r.right <= b.right + 1 }; });
  await p.mouse.move(0, 0);
  const gone = await p.evaluate(() => document.querySelector('#price .chart-tip').hidden);
  assert(pr.tall && pr.area && pr.ref === 'prix de revient 6,05€' && pr.marks === 2 && JSON.stringify(pr.x) === '["1er oct.","15 oct.","30 oct."]' && pr.height === 180 && pr.hidden
    && tip.shown && tip.text === '30 oct. · 6,29€' && tip.inside && gone,
    'la courbe haute : son fond, son niveau en pointillé et son nom, un point par achat, son jour du milieu ; la bulle suit le pointeur, dans la courbe ' + JSON.stringify([pr, tip]));
  // a price every 15 minutes (8.17.0): its days under the curve and in the sentence read, its day and time in the bubble
  const pw = await p.evaluate(() => ({ x: [...document.querySelectorAll('#price-week .chart-line-x span')].map(s => s.textContent), label: priceWeek.getAttribute('aria-label') }));
  await p.locator('#price-week').scrollIntoViewIfNeeded();
  const wplot = await p.locator('#price-week .chart-line-plot').boundingBox();
  await p.mouse.move(wplot.x + 1, wplot.y + wplot.height / 2);
  const wfirst = await p.evaluate(() => document.querySelector('#price-week .chart-tip').textContent);
  await p.mouse.move(wplot.x + wplot.width - 1, wplot.y + wplot.height / 2);
  const wlast = await p.evaluate(() => document.querySelector('#price-week .chart-tip').textContent);
  await p.mouse.move(0, 0);
  assert(JSON.stringify(pw.x) === '["2 nov.","4 nov.","6 nov."]' && /^Courbe du 2 nov\. au 6 nov\. : /.test(pw.label) && wfirst === '2 nov. à 9h00 · 6,10€' && wlast === '6 nov. à 17h30 · 6,27€',
    'un cours toutes les 15 minutes : ses jours sous la courbe et dans la phrase lue, le jour et l’heure dans la bulle ' + JSON.stringify([pw, wfirst, wlast]));
  // floor: the scale goes down to 0, the level (Bank's margin) above it at its true height
  const fl = await p.evaluate(() => {
    const h = document.createElement('div'); h.style.maxWidth = '600px'; document.body.appendChild(h);
    ds.chart.line(h, [{ x: '2026-11-01', v: 1000 }, { x: '2026-11-02', v: 400 }, { x: '2026-11-03', v: 800 }], { tall: true, floor: 0, ref: { v: 100, label: 'marge 100' }, format: v => v + ' €' });
    const out = { y: [...h.querySelectorAll('.chart-line-y span')].map(s => s.textContent), ref: parseFloat(h.querySelector('.chart-ref-l').style.top) };
    h.remove();
    return out;
  });
  assert(JSON.stringify(fl.y) === '["1000 €","0 €"]' && fl.ref > 80 && fl.ref < 95, 'floor : l’échelle descend jusqu’à 0, la marge posée à sa vraie hauteur au-dessus ' + JSON.stringify(fl));
  // what is foreseen: the curve solid up to today, dashed after, on a paler ground; today a rule with its name
  const ah = await p.evaluate(() => {
    const lines = [...document.querySelectorAll('#ahead polyline')], rule = document.querySelector('#ahead .chart-now');
    return { lines: lines.map(l => l.getAttribute('points').split(' ').length), dash: lines.map(l => getComputedStyle(l).strokeDasharray),
      grounds: document.querySelectorAll('#ahead .chart-area').length, paler: document.querySelectorAll('#ahead .chart-area.is-ahead').length,
      at: rule && Math.round(parseFloat(rule.style.left)), name: rule && rule.textContent };
  });
  assert(JSON.stringify(ah.lines) === '[12,19]' && ah.dash[0] === 'none' && ah.dash[1] !== 'none' && ah.grounds === 2 && ah.paler === 1 && ah.at === 38 && ah.name === 'aujourd’hui',
    'ce qui est prévu : la courbe pleine jusqu’à aujourd’hui, en pointillé après, sur un fond plus pâle ; aujourd’hui un trait et son nom ' + JSON.stringify(ah));
  // the bars: one per month, a round scale, the average, the figures, the parts, the month running, a click
  const br = await p.evaluate(() => {
    const cols = [...document.querySelectorAll('#bars .chart-bar')], avg = document.querySelector('#bars .chart-bars-avg i');
    return { n: cols.length, buttons: cols.every(c => c.tagName === 'BUTTON'), ticks: [...document.querySelectorAll('#bars .chart-bars-axis span')].map(s => s.textContent), avg: avg.style.bottom,
      on: document.querySelector('#bars .chart-bar.is-on').title, live: document.querySelectorAll('#bars .chart-bar.is-live').length, parts: document.querySelectorAll('#bars .chart-bar-stack i').length,
      fig: cols[0].querySelector('.chart-bar-v').textContent, h: cols[11].querySelector('.chart-bar-fill').style.height, labels: cols.map(c => c.querySelector('.chart-bar-l').textContent), dense: bars.classList.contains('is-dense'),
      // the average's value at the end of its line, beyond the last bar and within the chart (8.27.0)
      avgv: [...document.querySelectorAll('#bars .chart-bars-avg > span > span')].map(s => s.textContent).join(' '),
      avgClear: (() => { const v = document.querySelector('#bars .chart-bars-avg > span').getBoundingClientRect(), last = cols[11].getBoundingClientRect(), box = bars.getBoundingClientRect(), line = avg.getBoundingClientRect();
        return v.left >= last.right && v.right <= box.right + 0.5 && v.top < line.top && v.bottom > line.top && line.right <= last.right + 0.5; })() };
  });
  console.log('      ' + JSON.stringify(br));
  await p.locator('#bars .chart-bar').nth(3).click();
  const br2 = await p.evaluate(() => [picked, document.querySelectorAll('#bars .chart-bar.is-on').length, document.querySelector('#bars .chart-bar.is-on').getAttribute('aria-pressed')]);
  assert(br.n === 12 && br.buttons && JSON.stringify(br.ticks) === '["0","500€","1k€","1,5k€","2k€"]' && br.avg === '60%' && br.live === 1 && br.parts === 24 && br.fig === '1k' && br.h === '77.5%'
    && br.labels[0] === 'déc' && br.labels[1] === 'janv 26' && br.labels[2] === 'févr' && !br.dense && br.on === 'nov · 1,6k€ (en cours)' && br.avgv === 'moy. 1,2k€' && br.avgClear
    && JSON.stringify(br2) === '[["2026-03"],1,"true"]', 'les barres : une par mois sur une échelle ronde, la moyenne et sa valeur au bout de sa ligne, les parts, le mois en cours hachuré ; un clic en choisit une');
  const long = await p.evaluate(() => ({ n: barsLong.querySelectorAll('.chart-bar').length, dense: barsLong.classList.contains('is-dense'), divs: barsLong.querySelectorAll('div.chart-bar').length,
    labels: [...barsLong.querySelectorAll('.chart-bar-l')].map(l => l.textContent).filter(Boolean) }));
  assert(long.n === 30 && long.dense && long.divs === 30 && JSON.stringify(long.labels) === '["2025","2026"]', 'trente mois : serrés, les chiffres au survol, seules les années nommées, sans clic sans pick');
  // several curves: one path each, its last value on its right, the months under them, a legend that calls back,
  // the pointer showing the day and each value (8.2.0)
  const many = await p.evaluate(() => ({ paths: lines.querySelectorAll('.chart-path').length, areas: lines.querySelectorAll('.chart-area').length,
    ends: [...lines.querySelectorAll('.chart-lines-end')].map(e => e.textContent).join('|'), months: [...lines.querySelectorAll('.chart-lines-x span')].map(m => m.textContent).join('|'),
    keys: lines.querySelectorAll('.chart-lines-key[aria-pressed="true"]').length, label: lines.getAttribute('aria-label') }));
  await p.locator('#lines .chart-lines-key').nth(1).click();
  const box = await p.locator('#lines .chart-lines-plot').boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  const tipLines = await p.evaluate(() => [toggled.join(), lines.querySelectorAll('.chart-lines-tip > span').length, !lines.querySelector('.chart-lines-tip').hidden]);
  assert(many.paths === 2 && many.areas === 1 && many.ends.split('|').length === 2 && /sept\|oct\|nov/.test(many.months) && many.keys === 2 && /2\scourbes/.test(many.label)
    && JSON.stringify(tipLines) === '["b",2,true]', 'plusieurs courbes : une échelle, leurs dernières valeurs, les mois, la légende qui rappelle la page, le jour sous le pointeur ' + JSON.stringify([many, tipLines]));
  // points other than days (8.11.0): weeks over eight years mark each year where its first week is; months over a year
  // mark the months, the bubble saying a point's date as the page writes it
  const span = await p.evaluate(() => {
    const at = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
    const weeks = Array.from({ length: 52 * 8 }, (_, i) => at(2018, 0, 3 + i * 7)), months = Array.from({ length: 12 }, (_, i) => at(2025, 11 + i, 1));
    const a = document.createElement('div'), b = document.createElement('div');
    a.style.width = b.style.width = '358px';
    document.body.append(a, b);
    ds.chart.lines(a, [{ key: 'w', label: 'Total', color: '--accent', points: weeks.map((x, i) => ({ x, v: 1000 + i })) }], { format: v => v + '€' });
    ds.chart.lines(b, [{ key: 'in', label: 'Entrées', color: '--good', points: months.map((x, i) => ({ x, v: 2000 + i * 10 })) },
      { key: 'out', label: 'Sorties', color: '--bad', points: months.map((x, i) => ({ x, v: 1800 - i * 10 })) }], { format: v => v + '€', formatDay: x => x.slice(0, 7) });
    const marks = el => [...el.querySelectorAll('.chart-lines-x span')].map(m => m.textContent).join('|');
    // laid out (8.11.1): no shown mark touches the one before it, all one step apart (8.11.2)
    return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
      const all = [...a.querySelectorAll('.chart-lines-x span')], kept = all.filter(m => !m.hidden);
      const shown = kept.map(m => m.getBoundingClientRect()), at = kept.map(m => all.indexOf(m));
      const apart = shown.every((r, i) => !i || r.left >= shown[i - 1].right + 6);
      const even = at[0] === 0 && at.every((x, i) => i < 2 || x - at[i - 1] === at[1] - at[0]);
      const out = [marks(a), marks(b), apart && even, shown.length];
      a.remove(); b.remove();
      done(out);
    })));
  });
  assert(span[0] === '2018|2019|2020|2021|2022|2023|2024|2025' && span[1] === 'déc|févr|avr|juin|août|oct' && span[2] && span[3] >= 4,
    'des semaines sur huit ans : chaque année à sa première semaine, aucune ne touchant la précédente, d’un pas égal ; des mois sur un an : les mois ' + JSON.stringify(span));
  // drawn hidden, in a tab not open yet: its marks are thinned once it shows (8.12.0: they were thinned only when drawn
  // shown, Bank's Analyse being drawn before it is opened)
  const late = await p.evaluate(() => {
    const at = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
    const c = document.createElement('div');
    c.style.width = '358px';
    c.hidden = true;
    document.body.append(c);
    ds.chart.lines(c, [{ key: 'w', label: 'Total', color: '--accent', points: Array.from({ length: 52 * 8 }, (_, i) => ({ x: at(2018, 0, 3 + i * 7), v: 1000 + i })) }]);
    return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
      c.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const kept = [...c.querySelectorAll('.chart-lines-x span:not([hidden])')].map(m => m.getBoundingClientRect());
        const apart = kept.every((r, i) => !i || r.left >= kept[i - 1].right + 6);
        c.remove();
        done([apart, kept.length]);
      }));
    })));
  });
  assert(late[0] && late[1] >= 2 && late[1] < 8, 'dessiné caché, dans un onglet pas encore ouvert : ses marques s’espacent une fois qu’il se montre ' + JSON.stringify(late));
  // eleven curves packed under 10k: their last values stay beside the plot, never on one another, the largest kept; one
  // with no room near its curve is left to the legend (8.3.1). Bank's accounts on a phone ran down onto the legend
  const crowd = await p.evaluate(() => {
    const holder = document.createElement('div');
    holder.style.width = '358px';
    document.body.append(holder);
    const days = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10));
    const ends = [28004, 23056, 9848, 9585, 9276, 7897, 3936, 1728, 338, 244, 0];
    ds.chart.lines(holder, ends.map((v, k) => ({ key: 'k' + k, label: 'Compte ' + k, color: '--c-bleu',
      points: days.map((x, i) => ({ x, v: k === 5 && i === 0 ? 31000 : v })) })), { short: v => String(v) });
    const plot = holder.querySelector('.chart-lines-plot').getBoundingClientRect();
    const boxes = [...holder.querySelectorAll('.chart-lines-end')].map(e => { const b = e.getBoundingClientRect(); return { t: e.textContent, top: b.top, bottom: b.bottom, mid: (b.top + b.bottom) / 2 }; });
    const inside = boxes.every(b => b.mid >= plot.top - 0.5 && b.mid <= plot.bottom + 0.5);
    const apart = boxes.every((b, i) => boxes.every((c, j) => i === j || b.bottom <= c.top + 0.5 || c.bottom <= b.top + 0.5));
    holder.remove();
    return { texts: boxes.map(b => b.t), inside, apart };
  });
  assert(crowd.inside && crowd.apart && crowd.texts.length < 11 && crowd.texts.length >= 4 && crowd.texts[0] === '28004' && crowd.texts.includes('23056') && crowd.texts.includes('9848'),
    'onze courbes serrées : leurs dernières valeurs restent à côté du graphique, sans se toucher, les plus grandes gardées ' + JSON.stringify(crowd));
  // two accounts side by side: given the same top, the smaller takes the larger's scale (8.1.0)
  const sh = await p.evaluate(() => [barsSmall, barsShared, bars].map(b => [...b.querySelectorAll('.chart-bars-axis span')].map(s => s.textContent).join('|')));
  assert(sh[0] !== sh[2] && sh[1] === sh[2], 'deux graphiques côte à côte : avec le même top, la même échelle ' + JSON.stringify(sh));
  // the year of days: a square per day, coloured by count, the future left out, the weeks' figures, the legend
  const ht = await p.evaluate(() => {
    const days = [...document.querySelectorAll('#heat .chart-heat-days .heat-day')];
    return { n: days.length, one: days.filter(d => d.classList.contains('is-1')).map(d => d.dataset.day), two: days.filter(d => d.classList.contains('is-2')).map(d => d.dataset.day),
      future: days.filter(d => d.classList.contains('is-future')).length, out: days.filter(d => d.classList.contains('is-out')).length, first: days[0].dataset.day, last: days[days.length - 1].dataset.day,
      below: [...document.querySelectorAll('#heat .chart-heat-below span')].filter(s => s.textContent).length, months: [...document.querySelectorAll('#heat .chart-heat-months span')].filter(s => s.textContent).length,
      legend: document.querySelectorAll('#heat .chart-heat-legend .heat-day').length, title: document.querySelector('#heat .heat-day[data-day="2026-11-09"]').title,
      color: getComputedStyle(document.querySelector('#heat .chart-heat-days .heat-day.is-2')).backgroundColor };
  });
  console.log('      ' + JSON.stringify(ht));
  assert(ht.n === 371 && ht.first === '2025-11-10' && ht.last === '2026-11-15' && JSON.stringify(ht.one) === '["2025-11-10","2026-11-02","2026-11-08"]' && JSON.stringify(ht.two) === '["2026-06-01","2026-11-09"]'
    && ht.future === 6 && ht.out === 172 && ht.below === 6 && ht.months === 12 && ht.legend === 3 && ht.title === '9 nov. · 2' && ht.color === 'rgb(241, 69, 63)',
    'l’année de jours : 53 semaines de 7 cases, pâles, colorées, pleines ; l’avenir laissé de côté, le chiffre des semaines, la légende');
  // a week's figure can say more on hover: {text, title}
  const said = await p.evaluate(() => {
    const box = document.createElement('div');
    ds.chart.heat(box, counts, { to: '2026-11-09', below: ws => ws === '2026-11-02' ? { text: '+12', title: 'semaine du 2 nov. · +12' } : null });
    const s = [...box.querySelectorAll('.chart-heat-below span')].filter(x => x.textContent);
    return s.map(x => x.textContent + '|' + x.title);
  });
  assert(JSON.stringify(said) === '["+12|semaine du 2 nov. · +12"]', 'le chiffre d’une semaine dit plus au survol');
  const sk = await p.evaluate(() => ({ n: spark.children.length, h: [...spark.children].map(i => i.style.height), split: [...split.querySelectorAll('.chart-split-bar i')].map(i => i.style.width),
    legend: [...split.querySelectorAll('.chart-split-legend span')].map(s => s.textContent) }));
  assert(sk.n === 3 && JSON.stringify(sk.h) === '["25%","50%","75%"]' && JSON.stringify(sk.split) === '["75%","25%"]' && sk.legend[0] === 'Abonnements750€75%',
    'les petites barres des stories, à leur hauteur ; la barre partagée et sa légende ' + JSON.stringify(sk));

  // rankings, mini-tiles, verdicts
  const rk = await p.evaluate(() => {
    const cols = document.querySelectorAll('#ranks .rank-col');
    return { cols: cols.length, rows: cols[0].querySelectorAll('li').length, top: cols[0].querySelectorAll('li.is-top').length, n: [...cols[0].querySelectorAll('.rank-n')].map(x => x.textContent).join(''),
      share: cols[0].querySelectorAll('.rank-bar')[1].style.getPropertyValue('--share'), href: cols[0].querySelector('a.rank-t').target, note: cols[0].querySelector('.rank-note').textContent,
      plain: cols[1].querySelectorAll('.rank-n').length, verdict: cols[1].querySelector('.verdict').className, empty: cols[2].querySelector('.empty-note').textContent,
      side: getComputedStyle(document.getElementById('ranks')).gridAutoFlow };
  });
  assert(rk.cols === 3 && rk.rows === 4 && rk.top === 3 && rk.n === '1234' && rk.share === '0.667' && rk.href === '_blank' && rk.note === '30 jours' && rk.plain === 0
    && rk.verdict === 'verdict is-good' && rk.empty === 'Rien sur cette période.' && rk.side === 'column', 'les classements côte à côte : la place, les trois premiers en or, la barre de part, sans place, vide');
  const vd = await p.evaluate(() => verdicts.map(v => [v.className, v.textContent]));
  assert(JSON.stringify(vd) === JSON.stringify([['verdict is-good', '×1,4'], ['verdict is-mid', '×1'], ['verdict is-bad', '×0,6'], ['verdict is-good is-tall', '×1,3'], ['verdict is-none', ''],
    ['verdict is-soon is-tall', 'Prévudans 5j'], ['verdict is-good is-tall', '×1,612 345 likes']]),
    'les verdicts en rapport (8.9.0, « ×1,4 ») : vert, jaune, rouge, la place gardée sans chiffre, et celui à venir ' + JSON.stringify(vd));
  const vw = await p.evaluate(() => [new Set(verdicts.slice(0, 3).map(v => Math.round(v.getBoundingClientRect().width))).size, Math.round(verdicts[0].getBoundingClientRect().width), verdicts[0].title]);
  assert(vw[0] === 1 && vw[1] > 0 && vw[2] === 'fort par rapport à un post habituel', 'les trois cases aussi larges l’une que l’autre, « fort par rapport à un post habituel » sous le pointeur ' + JSON.stringify(vw));
  // the one still to come: in gold, as large as a tall one beside it
  const soon = await p.evaluate(() => { const a = verdicts[3].getBoundingClientRect(), b = verdicts[5].getBoundingClientRect(), c = getComputedStyle(verdicts[5]);
    return [Math.round(a.width) === Math.round(b.width), c.color === getComputedStyle(document.documentElement).getPropertyValue('--accent-text').trim() || c.color, verdicts[5].title]; });
  assert(soon[0] && soon[2] === 'prévu le 28 novembre', 'un verdict à venir : son mot en or, aussi large qu’un grand verdict ' + JSON.stringify(soon));
  // the figure under the ratio (8.10.0): on its own small line, inside a box as wide as the others, read out with it
  const of = await p.evaluate(() => { const v = verdicts[6], s = v.querySelector('small'), a = v.getBoundingClientRect(), b = s.getBoundingClientRect();
    return [Math.round(a.width) === Math.round(verdicts[3].getBoundingClientRect().width), b.top >= v.firstChild.parentNode.getBoundingClientRect().top + 8, b.left >= a.left && b.right <= a.right,
      v.scrollWidth <= v.clientWidth, v.getAttribute('aria-label')]; });
  assert(of[0] && of[1] && of[2] && of[3] && of[4] === '×1,6, 12 345 likes, fort par rapport à un post habituel',
    'le chiffre sous le rapport : sur sa petite ligne, dans une case aussi large que les autres, lu avec lui ' + JSON.stringify(of));
  const mt = await p.evaluate(() => { const box = document.querySelector('#mini .minitiles'), t = box.querySelector('.tile');
    return { n: box.querySelectorAll('.tile').length, flow: getComputedStyle(box).gridAutoFlow, tiles: box.matches('dl.tiles.is-compact.is-fit'),
      unit: !!t.querySelector('dd .tile-unit'), note: !!box.querySelector('.tile .tile-note'), widths: [...box.querySelectorAll('.tile')].map(x => Math.round(x.getBoundingClientRect().width)),
      // the room between the unit's icon and its words, as a row's figure (.fig) leaves it
      gap: (() => { const u = t.querySelector('.tile-unit'), i = u.querySelector('.ico').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(u.lastChild);
        return Math.round(r.getBoundingClientRect().left - i.right); })() }; });
  assert(mt.n === 4 && mt.flow === 'column' && mt.tiles && mt.unit && mt.note && new Set(mt.widths).size === 1 && mt.gap === 4,
    'les mini-tuiles sont les petites cases (.tiles.is-compact.is-fit), sur une ligne sur ordinateur, toutes aussi larges, 4px entre l’icône de l’unité et ses mots ' + JSON.stringify(mt));
  // the period selector: buttons on a computer
  await p.locator('#period .tabs button', { hasText: '1 an' }).click();
  const pp = await p.evaluate(() => ({ periods, pressed: document.querySelector('#period [aria-pressed="true"]').textContent, list: getComputedStyle(document.querySelector('.periodpick-list')).display,
    value: document.querySelector('.periodpick-list select').value, shown: document.querySelector('.periodpick-list .pill-value').textContent }));
  assert(JSON.stringify(pp.periods) === '[365]' && pp.pressed === '1 an' && pp.list === 'none' && pp.value === '365' && pp.shown === '1 an', 'le choix de période : des boutons sur ordinateur, le choisi allumé');

  // the « new version » light, then the live stream: refused once, open again, its events read
  const v1 = await p.evaluate(() => [light.seen('2.17.0'), document.getElementById('reload').classList.contains('is-on'), getComputedStyle(document.querySelector('.newver-pip')).display,
    document.getElementById('reload').getAttribute('aria-label')]);
  await p.evaluate(() => {
    window.got = []; window.opens = 0;
    window.live = ds.stream('/api/stream', { version: d => light.seen(d.version), changed: d => got.push(d), jobs: d => got.push(d) },
      { open: () => opens++, retry: 150, poll: () => fetch('/api/status'), every: 300 });
  });
  await p.waitForFunction(() => window.got.length >= 2, null, { timeout: 5000 });
  const v2 = await p.evaluate(() => [document.getElementById('reload').classList.contains('is-on'), getComputedStyle(document.querySelector('.newver-pip')).display,
    document.getElementById('reload').getAttribute('aria-label'), JSON.stringify(got), opens]);
  assert(!v1[0] && !v1[1] && v1[2] === 'none' && v1[3] === 'Recharger la page' && v2[0] && v2[1] === 'block' && v2[2] === 'Nouvelle version du site : recharger la page',
    'le témoin : éteint sur la même version, allumé (point d’or) quand le serveur en annonce une autre');
  assert(streams === 2 && v2[3] === '[{"changed":5},"plain words"]' && v2[4] === 1, 'le direct : refusé une fois (redémarrage), rouvert seul, ses messages lus en JSON ou en mots ' + streams);
  await p.evaluate(() => { live.source().close(); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForFunction(() => window.opens >= 2, null, { timeout: 5000 });
  await p.waitForTimeout(700);
  const polled = polls;
  await p.evaluate(() => live.close());
  await p.waitForTimeout(700);
  assert(streams === 3 && polled >= 2 && polls <= polled + 1, 'fermé en arrière-plan, rouvert quand la page revient ; la relève régulière ; close() arrête tout ' + JSON.stringify([streams, polled, polls]));

  // the device's copy: kept, read back, gone; then a page opening on it before the server answers
  const kp = await p.evaluate(async () => {
    const value = { rows: [{ title: 'Série Irina', at: new Date(Date.UTC(2026, 10, 9)) }], n: 3 };
    const out = { put: await ds.keep.put('agenda', value), ok: await ds.keep.ok(), missing: await ds.keep.get('none') };
    const back = await ds.keep.get('agenda');
    out.back = back.rows[0].title === 'Série Irina' && back.rows[0].at instanceof Date && back.n === 3;
    out.other = await ds.keep.open('studio').get('agenda');
    out.del = await ds.keep.del('agenda');
    out.gone = await ds.keep.get('agenda');
    out.bad = await ds.keep.put('fn', { f: () => 1 });
    const draws = [];
    await ds.keep.fresh('page', () => new Promise(r => setTimeout(() => r({ n: 1 }), 100)), (v, how) => draws.push([v.n, how.copy]));
    out.first = JSON.stringify(draws);
    return out;
  });
  await p.reload(); await p.waitForFunction(() => window.ready);
  const kp2 = await p.evaluate(async () => {
    const draws = [];
    const v = await ds.keep.fresh('page', () => new Promise(r => setTimeout(() => r({ n: 2 }), 300)), (v, how) => draws.push([v.n, how.copy, typeof how.at]));
    return { draws: JSON.stringify(draws), v: v.n, kept: (await ds.keep.get('page')).value.n };
  });
  assert(kp.put && kp.ok && kp.missing === null && kp.back && kp.other === null && kp.del && kp.gone === null && kp.bad === false && kp.first === '[[1,false]]',
    'la copie de l’appareil : gardée et relue telle quelle, à part d’une autre base, effacée ; une valeur impossible à garder répond false ' + JSON.stringify(kp));
  assert(kp2.draws === '[[1,true,"number"],[2,false,null]]'.replace('null', '"undefined"') && kp2.v === 2 && kp2.kept === 2,
    'à la visite suivante, la page s’ouvre tout de suite sur la copie, puis sur la réponse du serveur, qui est gardée ' + kp2.draws);
  // a device that keeps nothing: no IndexedDB, or one that never answers (some private windows)
  const none = await b.newPage();
  await none.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true }); });
  await none.goto(base + '/checks/studio.html'); await none.waitForFunction(() => window.ready);
  const nk = await none.evaluate(async () => {
    const draws = [];
    const out = [await ds.keep.put('a', 1), await ds.keep.get('a'), await ds.keep.ok()];
    await ds.keep.fresh('page', () => Promise.resolve({ n: 9 }), (v, how) => draws.push([v.n, how.copy]));
    return out.concat(JSON.stringify(draws));
  });
  await none.close();
  const hang = await b.newPage();
  await hang.addInitScript(() => { const db = window.indexedDB; db.open = () => ({}); });
  await hang.goto(base + '/checks/studio.html'); await hang.waitForFunction(() => window.ready);
  const hk = await hang.evaluate(async () => { const t = Date.now(), v = await ds.keep.get('a'); return [v, Date.now() - t]; });
  await hang.close();
  assert(JSON.stringify(nk) === '[false,null,false,"[[9,false]]"]' && hk[0] === null && hk[1] >= 2900 && hk[1] < 4500,
    'sans IndexedDB, ou avec un qui ne répond jamais : rien de gardé, la page attend le serveur, comme à une première visite ' + JSON.stringify([nk, hk]));

  // on a phone: the dots, the week stacked, the period list, the year scrolled to its end, two rows of mini-tiles
  await p.setViewportSize({ width: 375, height: 812 });
  await p.evaluate(() => cal.set({ view: 'month', value: '2026-11-12' }));
  await p.waitForTimeout(100);
  const ph = await p.evaluate(() => {
    const cell = document.querySelector('.cal-cell[data-day="2026-11-12"]'), mark = cell.querySelector('.cal-mark'), extra = cell.querySelector('.cal-line.is-extra');
    return { lt: getComputedStyle(cell.querySelector('.cal-lt')).display, code: getComputedStyle(document.querySelector('.cal-cell[data-day="2026-11-09"] .cal-code')).display,
      w: getComputedStyle(mark).width, round: getComputedStyle(mark).borderRadius, extra: getComputedStyle(extra).display, more: getComputedStyle(cell.querySelector('.cal-more')).display,
      dots: getComputedStyle(cell.querySelector('.cal-more-dots')).display, shown: [...cell.querySelectorAll('.cal-line')].filter(l => getComputedStyle(l).display !== 'none').length,
      bar: getComputedStyle(document.querySelector('.cal-cell[data-day="2026-11-09"] .cal-mark.is-bar')).borderRadius,
      list: getComputedStyle(document.querySelector('.periodpick-list')).display, tabs: getComputedStyle(document.querySelector('#period .tabs')).display,
      pill: document.querySelector('.periodpick-list').matches('label.pill') && getComputedStyle(document.querySelector('.periodpick-list select')).opacity,
      scroll: document.querySelector('.chart-heat-scroll').scrollLeft, sw: document.querySelector('.chart-heat-scroll').scrollWidth > document.querySelector('.chart-heat-scroll').clientWidth,
      mini: getComputedStyle(document.querySelector('#mini .minitiles')).gridTemplateColumns.split(' ').length, ranks: getComputedStyle(document.getElementById('ranks')).gridAutoFlow,
      wide: document.documentElement.scrollWidth };
  });
  console.log('      ' + JSON.stringify(ph));
  assert(ph.lt === 'none' && ph.code === 'none' && ph.w === '6px' && ph.round === '50%' && ph.bar === '50%' && ph.extra === 'none' && ph.shown === 3 && ph.more === 'none' && ph.dots === 'block',
    'sur téléphone, une case ne garde que des points de couleur, trois au plus, puis « +N »');
  await p.locator('#period select').selectOption('0');
  const pp2 = await p.evaluate(() => [JSON.stringify(periods), document.querySelector('#period [aria-pressed="true"]').textContent, document.querySelector('.periodpick-list .pill-value').textContent]);
  assert(/flex/.test(ph.list) && ph.pill === '0' && ph.tabs === 'none' && pp2[0] === '[0]' && pp2[1] === 'Tout' && pp2[2] === 'Tout',
    'sur téléphone, le choix de période devient la pilule (« Tout ▾ »), qui allume aussi le bouton ' + JSON.stringify(pp2));
  await p.evaluate(() => { heat.querySelector('.chart-heat-scroll').scrollLeft = 0; });
  await p.evaluate(() => ds.chart.heat(document.getElementById('heat'), counts, { color: '--c-rouge', to: '2026-11-09' }));
  await p.waitForTimeout(100);
  const sc = await p.evaluate(() => { const s = document.querySelector('#heat .chart-heat-scroll'); return [s.scrollLeft, s.scrollWidth - s.clientWidth]; });
  assert(sc[1] > 0 && Math.abs(sc[0] - sc[1]) <= 1 && ph.mini === 2 && ph.ranks === 'row' && ph.wide <= 375, 'sur téléphone, l’année défile de côté, ouverte sur ses dernières semaines ; deux rangs de mini-tuiles, les classements l’un sous l’autre, rien ne dépasse');
  // on a phone the last values keep their column, as wide as the longest of them, nothing blank on its right; the months
  // under the plot, as wide as it; no mark passes the right edge (8.12.1: six characters of the page's font left a
  // blank on the right of « 93k€ »)
  await p.bringToFront();
  await p.waitForTimeout(200);
  const lw = await p.evaluate(() => {
    const c = document.querySelector('#lines .chart-lines'), box = c.getBoundingClientRect(), plot = c.querySelector('.chart-lines-plot').getBoundingClientRect();
    const col = c.querySelector('.chart-lines-ends').getBoundingClientRect(), x = c.querySelector('.chart-lines-x').getBoundingClientRect();
    const ends = [...c.querySelectorAll('.chart-lines-end')].map(e => e.getBoundingClientRect());
    const shown = [...c.querySelectorAll('.chart-lines-x span:not([hidden])')].map(m => m.getBoundingClientRect());
    return { n: ends.length, fit: ends.length > 0 && Math.abs(Math.max(...ends.map(r => r.right)) - box.right) < 1 && Math.abs(Math.max(...ends.map(r => r.width)) - col.width) < 1,
      xs: Math.abs(x.left - plot.left) < 1 && Math.abs(x.width - plot.width) < 1, inside: shown.every(r => r.left >= x.left - 0.5 && r.right <= x.right + 0.5),
      marks: shown.length, plot: Math.round(plot.width / box.width * 100) };
  });
  assert(lw.n >= 1 && lw.fit && lw.xs && lw.inside && lw.marks >= 2 && lw.plot >= 85,
    'sur téléphone, la colonne des dernières valeurs a la largeur de la plus longue, rien de vide à sa droite ; les mois aussi larges que le graphique, aucune marque ne dépasse le bord ' + JSON.stringify(lw));
  await p.evaluate(() => cal.set({ view: 'week' }));
  const wk = await p.evaluate(() => getComputedStyle(document.querySelector('.cal-week')).gridTemplateColumns.split(' ').length);
  assert(wk === 1, 'sur téléphone, les jours de la semaine l’un sous l’autre');
  // in English: the calendar's and the verdicts' words
  const en = await p.evaluate(() => {
    document.documentElement.lang = 'en';
    const holder = document.createElement('div'); document.body.append(holder);
    ds.calendar(holder, { today: '2026-11-09', items: () => [] });
    const out = [[...holder.querySelectorAll('.tabs button')].map(b => b.textContent).join(' '), holder.querySelector('.cal-nav .btn:not(.is-icon)').textContent, holder.querySelector('.periodtitle h3').textContent,
      holder.querySelector('.cal-day-t').textContent, ds.verdict(null, 1.5, { words: true }).title];
    document.documentElement.lang = 'fr'; holder.remove();
    return out;
  });
  assert(JSON.stringify(en) === JSON.stringify(['Month Week List', 'Today', 'November 2026', 'Monday 9 November', 'strong against a usual post']), 'en anglais : les vues, « Today », le mois, le jour, les verdicts ' + JSON.stringify(en));
  assert(errors.length === 0, 'aucune erreur dans la page ' + errors.join(' '));
  await b.close();
  server.close();
})();
