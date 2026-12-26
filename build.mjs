// node build.mjs writes two versions of the game:
//   Little Lives.html  one offline file, opens with a double click
//   docs/              the website, installable as an app
import { readFileSync as r, writeFileSync as w, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { slim, slimCss } from './slim.mjs';
const d = new URL('.', import.meta.url), read = f => r(new URL(f, d), 'utf8');
/** a source file as it goes into the page. What slim() cannot read goes in as it is; node build.mjs plain leaves all of them readable, for looking for faults */
const plain = process.argv.includes('plain'), tidy = f => { const s = read('src/' + f); if (plain) return s; try { const t = slim(s); new Script(t); return t; } catch (e) { console.warn(f, 'goes into the page as it is:', e?.message || 'slim() lost its way'); return s; } };
const js = readdirSync(new URL('src/', d)).filter(f => /^\d.*\.js$/.test(f)).sort();
const css = ['style', ...readdirSync(new URL('src/', d)).filter(f => /^style-.*\.css$/.test(f)).sort().map(f => f.slice(0, -4))];
const safe = s => s.replace(/<\/script/gi, '<\\/script');
const scripts = `<script>/* three.js r149, MIT licence, threejs.org */\n${safe(read('vendor/three.min.js'))}</script>\n<script>\n${safe(js.map(tidy).join('\n'))}\n</script>`;
const page = head => read('src/index.html').replace('/*STYLE*/', () => css.map(f => slimCss(read(`src/${f}.css`))).join('\n')).replace('<!--HEAD-->', () => head).replace('<!--SCRIPTS-->', () => scripts);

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
