// dist/ds-rules.json: what the apps' design system tests read instead of a copy of their own (9.0.0): the screen
// widths and the tokens a page may set (src/rules.json), and, read from the stylesheets, every token, text role, class
// and animation of the design system.
// usage: node scripts/rules.js <version> (scripts/build.sh runs it)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), dist = f => fs.readFileSync(path.join(root, 'dist', f), 'utf8');
const given = JSON.parse(fs.readFileSync(path.join(root, 'src/rules.json'), 'utf8'));
const bare = css => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '').replace(/"[^"]*"|'[^']*'/g, '""');
const sorted = set => [...set].sort();
function read(files) {
  const tokens = new Set(), classes = new Set(), animations = new Set();
  for (const f of files) {
    const css = bare(dist(f));
    for (const m of css.matchAll(/(--[\w-]+)\s*:/g)) tokens.add(m[1]);
    for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) animations.add(m[1]);
    for (const m of css.replace(/\{[^{}]*\}/g, '{}').matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)) classes.add(m[1]);
  }
  return { tokens, classes, animations };
}
const apps = read(['ds.css', 'ds-tools.css']), site = read(['ds-site.css']);
const roles = sorted(new Set([...apps.tokens].map(t => (t.match(/^--type-([a-z0-9-]+)-size$/) || [])[1]).filter(Boolean)));
const out = {
  version: process.argv[2],
  widths: given.widths,
  knobs: given.knobs.slice().sort(),
  roles,
  tokens: sorted(apps.tokens),
  classes: sorted(apps.classes),
  animations: sorted(apps.animations),
  site: { tokens: sorted(site.tokens), classes: sorted(site.classes), animations: sorted(site.animations) }
};
fs.writeFileSync(path.join(root, 'dist/ds-rules.json'), JSON.stringify(out, null, 1) + '\n');
