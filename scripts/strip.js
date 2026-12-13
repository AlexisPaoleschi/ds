// What build.sh writes in dist/ without the comments of src/ (9.0.0): src/ keeps them, an app's copy is lighter.
// A comment that opens with /*! stays (the icons' licences). Strings, template literals and regular expressions are
// read as such, so that a // in an address or a /* in a string is kept.
// usage: node scripts/strip.js css|js < file > file
const kind = process.argv[2];
if (kind !== 'css' && kind !== 'js') { console.error('usage: node scripts/strip.js css|js'); process.exit(2); }
const src = require('fs').readFileSync(0, 'utf8');
const word = c => /[\w$\u0080-￿]/.test(c || '');
// after these words a / opens a regular expression; after any other word, a number or a closing bracket, it divides
const before = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);

function strip(s) {
  let out = '', i = 0;
  // one count of open braces for each ${…} of a template literal we are in
  const open = [];
  const quoted = q => { let j = i + 1; while (j < s.length && s[j] !== q && !(kind === 'js' && s[j] === '\n')) { if (s[j] === '\\') j++; j++; } return j + 1; };
  // a template literal's text from j, up to its end or its next ${
  const text = j => {
    while (j < s.length && s[j] !== '`') {
      if (s[j] === '\\') { j += 2; continue; }
      if (s[j] === '$' && s[j + 1] === '{') { open.push(0); return j + 2; }
      j++;
    }
    return j + 1;
  };
  const regexHere = () => {
    const t = out.slice(-40).replace(/\s+$/, ''), c = t.slice(-1);
    if (!c || /[(,=:[!&|?{};+\-*%<>~^]/.test(c)) return true;
    const w = (t.match(/(^|[^\w$.])([\w$]+)$/) || [])[2];
    return !!w && before.has(w);
  };
  // a comment gone from i to j: the line it filled with it, the spaces before it at the end of a line, else a space
  // between two words
  const drop = j => {
    const eol = s.indexOf('\n', j), rest = s.slice(j, eol < 0 ? s.length : eol), start = out.lastIndexOf('\n') + 1;
    if (rest.trim()) { if (word(out.slice(-1)) && word(s[j])) out += ' '; return j; }
    if (!out.slice(start).trim()) { out = out.slice(0, start); return eol < 0 ? s.length : eol + 1; }
    out = out.replace(/[ \t]+$/, '');
    return j;
  };
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '*') {
      const end = s.indexOf('*/', i + 2), j = end < 0 ? s.length : end + 2;
      if (s[i + 2] === '!') { out += s.slice(i, j); i = j; } else i = drop(j);
      continue;
    }
    if (kind === 'js' && c === '/' && d === '/') { let j = i; while (j < s.length && s[j] !== '\n') j++; i = drop(j); continue; }
    if (c === '"' || c === "'") { const j = quoted(c); out += s.slice(i, j); i = j; continue; }
    if (kind === 'css') { out += c; i++; continue; }
    if (c === '`') { const j = text(i + 1); out += s.slice(i, j); i = j; continue; }
    if (c === '{' && open.length) open[open.length - 1]++;
    if (c === '}' && open.length) {
      if (open[open.length - 1] === 0) { open.pop(); const j = text(i + 1); out += s.slice(i, j); i = j; continue; }
      open[open.length - 1]--;
    }
    if (c === '/' && regexHere()) {
      let j = i + 1, cls = false;
      while (j < s.length && (cls || s[j] !== '/') && s[j] !== '\n') { if (s[j] === '\\') j++; else if (s[j] === '[') cls = true; else if (s[j] === ']') cls = false; j++; }
      j++;
      while (word(s[j])) j++;
      out += s.slice(i, j); i = j; continue;
    }
    out += c; i++;
  }
  return out;
}

process.stdout.write(strip(src));
