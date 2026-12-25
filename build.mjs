// node build.mjs writes two versions of the game:
//   Little Lives.html  one offline file, opens with a double click
//   docs/              the website, installable as an app
import { readFileSync as r, writeFileSync as w, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const d = new URL('.', import.meta.url), read = f => r(new URL(f, d), 'utf8');
/* Files whose blanks and comments stay out of the page: about a fifth smaller. Strings, templates and regular expressions are left as they are. */
const TIGHT = /-(pets|street)\.js$/;
function tight(s) {
  let o = '', i = 0, K = [0], P = 0; const n = s.length, W = /[\w$]/, last = () => o[o.length - 1] || '';
  const str = q => { let j = i + 1; while (s[j] !== q) { if (s[j] === '\\') j++; j++; } const r = s.slice(i, j + 1); i = j + 1; return r; };
  const tpl = () => { let r = '`'; i++; while (s[i] !== '`') { if (s[i] === '\\') { r += s[i] + s[i + 1]; i += 2; } else if (s[i] === '$' && s[i + 1] === '{') { i += 2; let d = 1, a = i; while (d) { const c = s[i]; if (c === "'" || c === '"') str(c); else if (c === '`') tpl(); else { if (c === '{') d++; if (c === '}') d--; i++; } } r += '${' + tight(s.slice(a, i - 1)) + '}'; } else r += s[i++]; } i++; return r + '`'; };
  while (i < n) {
    if (s.startsWith('const ', i) && /[;{}\n]|^$/.test(last())) { if (last() === ';' && P) { o = o.slice(0, -1) + ','; i += 6; } else { o += 'const '; i += 6; } K[0] = 1; P = 0; continue; } // const a = 1; const b = 2 becomes const a = 1, b = 2
    const c = s[i]; if (!/\s/.test(c)) P = 0; if (c === ';') { P = K[0]; K[0] = 0; } if ('({['.includes(c)) K.unshift(0); if (')}]'.includes(c)) { K.shift(); } if (c === "'" || c === '"') { o += str(c); continue; } if (c === '`') { o += tpl(); continue; }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i) + 2; continue; } if (c === '/' && s[i + 1] === '/') { i = s.indexOf('\n', i); if (i < 0) i = n; continue; }
    if (c === '/' && /[=(,:;!&|?{}\[>\n]|^$/.test(last())) { let j = i + 1, k = 0; while (s[j] !== '/' || k) { if (s[j] === '\\') j++; else if (s[j] === '[') k = 1; else if (s[j] === ']') k = 0; j++; } j++; while (/[a-z]/.test(s[j])) j++; o += s.slice(i, j); i = j; continue; }
    if (/\s/.test(c)) { let j = i, nl = 0; while (j < n && /\s/.test(s[j])) { if (s[j] === '\n') nl = 1; j++; } if (s[j] === '/' && (s[j + 1] === '*' || s[j + 1] === '/')) { if (nl && last() !== '\n' && last() !== ' ') o += '\n'; i = j; continue; } const a = last(), b = s[j] || ''; i = j; if (!a || a === '\n') continue; if (a === ' ') { continue; } if (nl) { if (!/[;,{(\[\n]/.test(a)) o += '\n'; continue; } if (W.test(a) && W.test(b) || (a === b && /[+\-]/.test(a)) || (W.test(a) && b === '\\')) o += ' '; else if (b === '.' && /\d/.test(s[j + 1] || '') && W.test(a)) o += ' '; continue; }
    if (c === '}' && last() === ';' && !/[);]/.test(o[o.length - 2])) o = o.slice(0, -1); o += c; i++;
  } return o;
}
const js = readdirSync(new URL('src/', d)).filter(f => /^\d.*\.js$/.test(f)).sort();
const css = ['style', ...readdirSync(new URL('src/', d)).filter(f => /^style-.*\.css$/.test(f)).sort().map(f => f.slice(0, -4))];
const safe = s => s.replace(/<\/script/gi, '<\\/script');
const scripts = `<script>/* three.js r149, MIT licence, threejs.org */\n${safe(read('vendor/three.min.js'))}</script>\n<script>\n${safe(js.map(f => TIGHT.test(f) && !/^0/.test(f) ? tight(read('src/' + f)) : read('src/' + f)).join('\n'))}\n</script>`;
const page = head => read('src/index.html').replace('/*STYLE*/', () => css.map(f => read(`src/${f}.css`)).join('\n')).replace('<!--HEAD-->', () => head).replace('<!--SCRIPTS-->', () => scripts);

const single = page(`<link rel="icon" href="data:image/svg+xml;base64,${Buffer.from(read('pwa/logo.svg')).toString('base64')}">`);
w(new URL('Little Lives.html', d), single); console.log('Little Lives.html', (single.length / 1e6).toFixed(2), 'MB');

const icons = readdirSync(new URL('pwa/icons/', d)).filter(f => /\.(png|svg)$/.test(f)).sort(), manifest = read('pwa/manifest.webmanifest'), sw = read('pwa/sw.js');
const web = v => page(`<meta name="version" content="${v}">
<meta name="description" content="A 3D life simulation in the browser. Create a family, build a house and see what happens.">
<meta property="og:title" content="Little Lives"><meta property="og:type" content="website">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Little Lives">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml"><link rel="icon" href="icons/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">`);
const h = createHash('sha256').update(web('')).update(manifest).update(sw); for (const f of icons) h.update(r(new URL('pwa/icons/' + f, d)));
const version = h.digest('hex').slice(0, 12), out = new URL('docs/', d); mkdirSync(new URL('icons/', out), { recursive: true });
w(new URL('index.html', out), web(version)); w(new URL('manifest.webmanifest', out), manifest); w(new URL('.nojekyll', out), '');
for (const f of icons) copyFileSync(new URL('pwa/icons/' + f, d), new URL('icons/' + f, out));
w(new URL('sw.js', out), sw.replace('__VERSION__', version).replace('__FILES__', JSON.stringify(['./', 'manifest.webmanifest', ...icons.map(f => 'icons/' + f)])));
console.log('docs/', 'version', version);
