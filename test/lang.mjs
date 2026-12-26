// Lists every text that can reach the screen without a German version.
//   node build.mjs && node test/lang.mjs            about a minute, the list at the end is what is left to do in src/0b-de.js
//   node test/lang.mjs --source                     only the first part, a few seconds
//   node test/lang.mjs --source --old               also lists German lines whose English has been changed or removed
//   node test/lang.mjs --all                        also prints every text that was seen, English and German side by side
// Part 1 reads the sources: every string and template, with its variants, goes through the translation of the
// real game, with sample names, numbers and words in place of the ${…}. Part 2 plays in German for many days,
// opens every panel, menu, window and place, and notes what stays English.
import { open } from './cdp.mjs'; import { readFileSync, readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const DIR = fileURLToPath(new URL('..', import.meta.url)), PORT = +(process.env.PORT || 9407), arg = a => process.argv.includes('--' + a);

/* Texts that never need German: names, codes and words that only the program sees. Add to it when the list shows more of them. */
const IGNORE = [/^(at|in) Brell$|^Life wish:$|^, \u0001 first and last\.$/, /^(sch|shop|day|haggle) [\w \u0001+-]+$|^\u0001 by \u0001 lies on the market/, /^(use strict|Little Lives|Deutsch|English|Ctrl|Escape|Enter|Tab|Shift|Arrow\w+|Control|Backspace|Home|End|Page\w+)$/, /^(dark brown$|could not resume|Offline play is not available:|first frame|goal \u0001$|action \u0001$|Invite$|ghost \w+$|turns )/, /^((good|bad|peace|couple|wed|why|found|job|learn|wish|back|plants|cup|came|card|row|true|adv|lend|crew|because|rep) [\w\u0001]+|\u0001 one|🌠 Wish: \u0001)$/, /\w\|\w/, /^D[-+=]\.?\d/, /^(place|home)( own)? here( shut)?$|^hint about$|^has forgotten where$|\w:\d+\/\//, /^[a-z]{2}[A-Z]\w+( [a-z]{2}[A-Z]\w+)+$/, // …class names, chords, floors
  /^(coffee tv tvs|chair table counter|nightstand lamp|mirror lamp|computer phone lamp|bed0 crate|lantern grill|spice smoothie|repair studymech|speech drink$|dance workout|stargaze chess|novel paint|studyclean|mend repair|wood boards|tiles fliesen|carpet teppich|brick backstein|stripes streifen|flowers blumen|stone stein|pattern muster)/]; // things, activities and search words of the catalogue
const CSS = new Set([...readdirSync(new URL('../src/', import.meta.url)).filter(f => f.endsWith('.css')).map(f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('').matchAll(/\.([a-z][\w-]*)/g)].map(m => m[1]).concat('gone'));
const ENGINE = /^(2|3|4|5|7)/; // these files show nothing but the names of the quality levels: only whole sentences count there

/* ---------- part 1: the sources ---------- */
const ANY = '\u0001';
function tokens(src) {
  const out = []; let i = 0;
  const template = () => { const parts = ['']; i++; while (src[i] !== '`') { if (src[i] === '\\') { parts[parts.length - 1] += unesc(); } else if (src[i] === '$' && src[i + 1] === '{') { i += 2; const inner = scan('}'); parts.push(inner, ''); } else parts[parts.length - 1] += src[i++]; } i++; return parts; };
  const unesc = () => { const c = src[++i]; i++; if (c === 'n') return '\n'; if (c === 'u') { const m = /^(?:\{([\da-f]+)\}|([\da-f]{4}))/i.exec(src.slice(i, i + 9)); i += m[0].length; return String.fromCodePoint(parseInt(m[1] || m[2], 16)); } return c === '\n' ? '' : c; };
  const scan = end => {
    const l = []; for (;;) {
      if (i >= src.length) return l; const c = src[i]; if (/\s/.test(c)) { i++; continue; } if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; } if (src.startsWith('/*', i)) { i = src.indexOf('*/', i) + 2; continue; }
      const at = i, prev = l[l.length - 1];
      if (c === end) { i++; return l; }
      if (c === '"' || c === "'") { let s = ''; i++; while (src[i] !== c) s += src[i] === '\\' ? unesc() : src[i++]; i++; l.push({ k: 'str', v: s, at }); continue; }
      if (c === '`') { l.push({ k: 'tpl', v: template(), at }); continue; }
      if (c === '/' && (!prev || prev.k === 'op' && !/^[)\]}]$/.test(prev.v) || prev.k === 'id' && /^(return|typeof|case|in|of)$/.test(prev.v))) { let cls = 0; i++; while (src[i] !== '/' || cls) { if (src[i] === '\\') i++; else if (src[i] === '[') cls = 1; else if (src[i] === ']') cls = 0; i++; } i++; while (/[a-z]/.test(src[i])) i++; l.push({ k: 'id', v: '/re/', at }); continue; }
      if (/[({[]/.test(c)) { i++; const e = { '(': ')', '[': ']', '{': '}' }[c]; l.push({ k: 'grp', v: c, in: scan(e), at }); continue; }
      if (/[\w$]/.test(c)) { let s = ''; while (i < src.length && /[\w$.]/.test(src[i])) s += src[i++]; l.push({ k: 'id', v: s, at }); continue; }
      const op = /^(=>|\?\?=?|\|\|=?|&&=?|[=!]==?|\+\+|--|[-+*/%<>]=|\?\.(?!\d)|\.\.\.|\*\*)/.exec(src.slice(i, i + 3))?.[0] || c; i += op.length; l.push({ k: 'op', v: op, at });
    }
  };
  return scan('');
}
const is = (t, v) => t?.k === 'op' && t.v === v, CUT = /^([,;]|=>|=|\+=|\|\|=|\?\?=)$/;
function texts(src, found) {
  const used = new Set(), cap = l => [...new Set(l)].slice(0, 40);
  /** all the strings an expression can become, ANY for what only the running game knows */
  function values(l) {
    if (!l.length) return [ANY]; let d = 0; const q = l.findIndex(t => is(t, '?'));
    if (q >= 0) { let c = q + 1; for (; c < l.length; c++) { if (is(l[c], '?')) d++; if (is(l[c], ':')) { if (!d) break; d--; } } texts2(l.slice(0, q)); return cap([...values(l.slice(q + 1, c)), ...values(l.slice(c + 1))]); }
    const split = v => { const out = [[]]; for (const t of l) if (is(t, v)) out.push([]); else out.at(-1).push(t); return out; };
    for (const v of ['||', '??']) if (l.some(t => is(t, v))) return cap(split(v).flatMap(values)); if (l.some(t => is(t, '&&'))) { const p = split('&&'); p.slice(0, -1).forEach(texts2); return cap(['', ...values(p.at(-1))]); }
    if (l.some(t => t.k === 'op' && /^([=!]==?|[<>]=?|[-*/%])$/.test(t.v))) { texts2(l, 1); return [ANY]; }
    if (l.some(t => is(t, '+'))) return split('+').map(values).reduce((a, b) => cap(a.flatMap(x => b.map(y => x + y))), ['']);
    if (l.length === 1) { const t = l[0]; if (t.k === 'str') { used.add(t); return [t.v]; } if (t.k === 'tpl') { used.add(t); return t.v.reduce((a, p, i) => { const b = i % 2 ? values(p) : [p]; return cap(a.flatMap(x => b.map(y => x + y))); }, ['']); } if (t.k === 'grp' && t.v === '(') { used.add(t); return values(t.in); } }
    texts2(l, 1); return [ANY];
  }
  function texts2(l, inner) { // looks for expressions inside a list of tokens
    let seg = []; const flush = () => {
      let s = seg; seg = []; while (s.length && s[0].k === 'id' && /^(return|const|let|case|yield|await|throw|new|else|do)$/.test(s[0].v)) s = s.slice(1); if (s[1] && is(s[1], ':') && (s[0].k === 'id' || s[0].k === 'str')) s = s.slice(2); if (!s.length) return;
      if (!inner && s.some(t => t.k === 'str' || t.k === 'tpl' || t.k === 'op')) { for (const v of values(s)) if (v !== ANY) found(v, (s.find(t => t.k === 'str' || t.k === 'tpl') || s[0]).at); } else for (const t of s) { if (used.has(t)) continue; if (t.k === 'grp') texts2(t.in); else if (t.k === 'str' || t.k === 'tpl') { for (const v of values([t])) if (v !== ANY) found(v, t.at); } }
    };
    for (const t of l) { if (t.k === 'op' && CUT.test(t.v)) flush(); else { seg.push(t); if (t.k === 'grp' && t.v === '{') flush(); } } flush();
  }
  texts2(tokens(src));
}
/** the pieces of a string that stand on the page by themselves */
function pieces(s) {
  const out = []; s = s.replace(/\u0001+/g, ANY); if (/<kbd>|<b>/.test(s) && !/<(?!\/?(kbd|b)>)|^<b>[^<]*<\/b>$/.test(s)) return [s.trim()]; s.replace(/<p[^>]*>((?:(?!<\/p>).)*<(?:b|kbd)>.*?)<\/p>/g, (_, t) => (out.push(t), '<p>')).split(/<(?=[a-z/!\u0001])[^>]*>/).forEach(t => out.push(t));
  for (const m of s.matchAll(/(?:title|aria-label|placeholder|alt)="([^"]*)"/g)) out.push(m[1]); return out.map(t => t.replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
}
const wordy = (t, engine) => {
  const s = t.replaceAll(ANY, ' '); if (!/\p{L}{2}/u.test(s) || /[{};=#\\]|\w\(|\)\.|^[.:[]|^M[\d.-]+[ ,]|^[\w-]+[.:/][\w./-]+$|::|\b(px|rem|deg|var|vec\d|rgba?|uniform|http|solid|sans)\b/.test(s) || IGNORE.some(r => r.test(t)) || t.split(' ').every(w => CSS.has(w))) return false;
  if (engine) return /^[A-Z]/.test(t) && t.split(' ').length > 3; return /^[“"+−–]?\s*\p{Lu}\p{Ll}/u.test(t) || t.split(' ').filter(w => /^[\p{L}’'-]{2,}[,.!?:]?$/u.test(w)).length > 1 || t.includes(ANY) && /[\p{L}]{3}/u.test(s) && /\s/.test(t);
};
const list = new Map(), names = [];
for (const f of readdirSync(DIR + 'src').filter(f => /^\d.*\.js$/.test(f) && !/^0/.test(f)).sort()) { const src = readFileSync(DIR + 'src/' + f, 'utf8'); for (const m of src.matchAll(/\b(?:first|last): '([^']+)'|\bnames: \[([^\]]+)\]/g)) names.push(...(m[1] || m[2].replace(/'/g, '')).split(/, */)); texts(src, (v, at) => { for (const t of pieces(v)) if (wordy(t, ENGINE.test(f)) && !list.has(t)) list.set(t, `${f}:${src.slice(0, at).split('\n').length}`); }); }
for (const t of pieces(readFileSync(DIR + 'src/index.html', 'utf8').replace(/<!--.*?-->/gs, ''))) if (wordy(t)) list.set(t, 'index.html');

/** the English side of every line in the German file, with sample words in its slots */
const WORD = { p: 'Clara', q: 'Theo', r: 'Juno', P: 'Clara and Theo', f: 'Vineyard', n: '12', m: '7', k: '3', $: '$500', c: '12:30', d: '14:00', h: 'her', a: 'a', o: 'Gas stove', O: 'Gas stove, Telescope', t: 'Cooking', u: 'just now', v: 'Hunger', x: 'abc', y: 'def' }, shapes = {}, stale = [], all = readdirSync(DIR + 'src').filter(f => /\.(js|html)$/.test(f) && f !== '0b-de.js').map(f => readFileSync(DIR + 'src/' + f, 'utf8')).join('\n').toLowerCase();
/** is x in the sources, in one piece or as two that are put together there? */
const found = x => { if (all.includes(x)) return true; for (let i = x.length - 1; i > 0; i--) if (all.includes(x.slice(0, i))) return i > 3 && all.includes(x.slice(i)); return false; };
for (const l of readdirSync(DIR + 'src').filter(f => /^0[bc]-de.*\.js$/.test(f)).sort().flatMap(f => readFileSync(DIR + 'src/' + f, 'utf8').split('`')[1].split('\n'))) { const i = l.indexOf(' = '); if (i < 0 || l[0] === '#') continue; const k = l.slice(0, i).replace(/^\[.*?\] |^@/, ''); if (k.split(/\{.\d?\}/).some(x => !found(x.toLowerCase()))) stale.push(k); if (/\{.\d?\}/.test(k)) (shapes[k.replace(/\{.\d?\}/g, ANY)] ||= []).push(k.replace(/\{(.)\d?\}/g, (_, s) => WORD[s])); }

/* ---------- part 2: one step after the other in the running game ---------- */
const STEPS = [
  function setup() { // helpers that live in the page
    window.X = {
      shut: () => { document.querySelectorAll('.veil').forEach(v => { v.remove(); modal--; }); closePie(); },
      nap: ms => new Promise(r => setTimeout(r, ms || 0)),
      /** a pie menu with everything that opens from it */
      async pie(open) { const was = pie, all = []; pie = (x, y, t, items, back) => { all.push([t, items]); }; try { open(); } finally { pie = was; } const go = async (t, items) => { for (let i = 0; i < Math.max(1, items.length); i += 6) { pie(700, 400, t, items.slice(i, i + 6)); await X.nap(); closePie(); } for (const e of items) if (e.sub) await go({ n: e.n, ic: e.ic }, e.sub); }; for (const a of all) await go(...a); await X.nap(); },
      /** plays n hours in small steps and looks at the panel in between */
      async play(n) { const TABS = ['needs', 'wants', 'people', 'skills', 'work', 'story', 'me']; for (let i = 0; i < n && G; i++) { T.run(1 / 24); if (!G) return; if (i % 3 === 0) { const f = fam(); G.sel = f[(i / 3 | 0) % f.length]?.id; tab = TABS[(i / 3 | 0) % 7]; ui('all'); uiT = 0; updateUI(.1); } await X.nap(); } },
      async look() { for (const p of [...fam()]) { G.sel = p.id; for (const t of ['needs', 'wants', 'me', 'people', 'skills', 'work', 'story']) { tab = t; ui('all'); updateUI(.1); await X.nap(); } openTree(p.id); await X.nap(); X.shut(); } for (const t in TOWN) { openTown(t); await X.nap(); X.shut(); } },
    };
  },
  async function titleAndMenus() { drawTitle(); help(true); help(); loadCode(); choosePlace('All three places are taken', 'Choose the family that makes room for a new one.', () => { }); await X.nap(); X.shut(); cannotOpen(new Error('This save is damaged')); await X.nap(); X.shut(); },
  async function creating() {
    openCas(); const m = cas.m[0]; for (const [age, g] of [['adult', 'f'], ['elder', 'm'], ['teen', 'f'], ['child', 'm'], ['toddler', 'f'], ['baby', 'm']]) { cas.m.push(Object.assign(blank(age), { g, first: { f: 'Vera', m: 'Emil' }[g] + age.slice(0, 1), rel: {} })); cas.i = cas.m.length - 1; for (const t of ['who', 'face', 'hair', 'wear', 'self']) { cas.tab = t; drawCas(); await X.nap(); } if (cas.m.length > 5) cas.m.splice(1, 1); }
    cas.tab = 'wear'; cas.i = 0; for (const top of TOPS) { m.look.top = top; drawCas(); await X.nap(); } chooseHouse(); await X.nap(); X.shut(); endCas(); mode = 'x';
  },
  async function family() { // everybody from the baby to the grandparents, some with a job
    slot = 1; const P = (first, g, age, asp) => Object.assign(blank(age), { first, g, asp: asp || (['adult', 'elder', 'teen'].includes(age) ? 'family' : 'growup') }); await T.start({ name: 'Vineyard', members: [P('Clara', 'f', 'adult'), P('Theo', 'm', 'adult', 'romance'), P('Juno', 'f', 'teen', 'popularity'), P('Emil', 'm', 'child'), P('Mina', 'f', 'toddler'), P('Bo', 'm', 'elder', 'knowledge')] }, 'cottage');
    G.money = 90000; await X.look(); const [a, b, c] = fam(), J = Object.keys(JOBS); a.job = { t: J[0], level: 1, perf: 60, off: [0, 3] }; b.job = { t: J[4], level: 3, perf: 60 }; c.job = { t: 'culinary', level: 0, perf: 20, pt: 1 }; await X.look(); G.opts.aging = true;
  },
  async function buying() {
    setMode('buy'); for (const k in CATS) { buyCat = k; drawCatalog(); await X.nap(); } for (const t in OBJ) { $('#info').textContent = OBJ[t].d1 || ''; const l = lockOf(t); if (l) note(l, '🔒'); await X.nap(); } pickItem('sofa'); drawToolbar(); await X.nap(); setMode('build'); for (const k of ['room', 'wall', 'door', 'window', 'arch', 'raze', 'floor', 'paper']) { clearTool(); tool = { k, f: k === 'floor' ? 'oak' : 'sage' }; drawCatalog(); drawToolbar(); await X.nap(); } clearTool(); setMode('live');
  },
  async function menusOfThings() { // one of each thing on the lawn, and what everybody can do with it
    const f = fam(), was = [...L.objs], town = G.people.filter(q => !q.hh && !q.svc); f.forEach(p => { p.away = null; Object.assign(p.skills, { cooking: 9, mechanical: 6, creativity: 6, body: 6, charisma: 6, logic: 6, cleaning: 6 }); town.slice(0, 5).forEach((q, i) => { Object.assign(rel(p, q), { d: 30 + i * 14, l: 20 + i * 15, met: 1 }); Object.assign(rel(q, p), { d: 30 + i * 14, l: 20 + i * 15, met: 1 }); }); });
    for (const t in OBJ) { const o = { id: 1e6, type: t, x: 1, z: 1, r: 0, c: 0, name: 'Clara Vineyard' }; for (const p of f) { G.sel = p.id; for (const x of [{}, { broken: 1 }, { dirt: 60, g: 5 }, { g: 2 }]) { if (p !== f[0] && x.g === 2) continue; const q = { ...o, ...x }; try { await X.pie(() => objMenu(q, 700, 400)); } catch (e) { T.err.push(t + ' ' + e.message); } } } }
    for (const p of f) { G.sel = p.id; for (const q of [...f, ...town.slice(0, 7)]) for (const v of q.hh ? [0] : [0, 1]) { const s = q.visit; q.visit = v ? G.t + 99 : 0; try { await X.pie(() => personMenu(q, 700, 400)); } catch (e) { T.err.push('menu ' + e.message); } q.visit = s; } if (big(p)) { openJobs(p); chooseAspiration(p); openShop(p); await X.nap(); X.shut(); } } L.objs.length = was.length; G.sel = f[0].id;
  },
  async function dialogs() { menu(); await X.nap(); X.shut(); openMoveOut(); openTown('places'); for (const k in PLACES) { try { const t = G.t; G.t = Math.floor(G.t / 1440) * 1440 + 20 * 60; goOut(k); G.t = Math.floor(G.t / 1440) * 1440 + 13 * 60; goOut(k, G.people.find(q => !q.hh && !q.svc && q.rel), 'outing'); G.t = t; } catch (e) { T.err.push('out ' + e.message); } await X.nap(); X.shut(); } showSaved(); extinct(); await X.nap(); X.shut(); for (const k of ['tab', 'other']) { try { otherTab(k); } catch (e) { } await X.nap(); X.shut(); } cannotSave(); showCode('abc', 'This page is not allowed to save files. Copy this code and keep it somewhere safe; it does the same.'); await X.nap(); X.shut(); },
  async function somePlay() { G.opts.will = true; await X.play(60); },
  async function visitors() { for (const k in SVC) { try { call(k, 1); } catch (e) { T.err.push(k + ' ' + e.message); } await X.play(2); for (const q of G.people.filter(q => q.svc || q.ghost)) { try { await X.pie(() => personMenu(q, 700, 400)); } catch (e) { T.err.push('svc ' + e.message); } note(`${q.first}, ${SVC[q.svc]?.n || ''}`); await X.nap(); } } },
  async function outings() { const p = fam()[0], pal = G.people.find(q => !q.hh && !q.svc && q.age === 'adult'); for (const k of Object.keys(PLACES).slice(0, 4)) { if (G.out) { headHome(); await X.play(3); } X.shut(); if (hour() < PLACES[k].h?.[0]) await X.play(PLACES[k].h[0] - hour() + 1); try { travel(k, [p.id], pal ? [pal.id] : [], 'outing'); } catch (e) { T.err.push(k + ' ' + e.message); } await X.play(4); for (const o of L.objs.filter(o => o.type === 'counter' || o.type === 'stall').slice(0, 2)) await X.pie(() => objMenu(o, 700, 400)); drawChip(); } headHome(); await X.play(4); },
  async function lifeAndDeath() { for (const s of [2, 30, 55, 80, 99]) for (const k in EVENTS) { const p = fam().find(big), q = G.people.find(q => !q.hh && !q.svc && !q.ghost); startEvent(k, p, [q.id], 200); G.event.s = s; drawChip(); await X.nap(); endEvent(); await X.nap(); X.shut(); } for (const p of [...fam()]) { try { growUp(p); } catch (e) { T.err.push('grow ' + e.message); } await X.nap(); X.shut(); } const e = fam().find(p => p.age === 'elder'); if (e) { die(e, 'died peacefully of old age'); await X.nap(); X.shut(); } try { birth(); } catch (e) { } await X.nap(); X.shut(); await X.play(6); },
  async function moreDays() { G.opts.aging = true; await X.play(24 * 6); await X.look(); menu(); await X.nap(); X.shut(); },
  async function gone() { gameOver(); await X.nap(); X.shut(); },
];

/* A gap the game does not know, {T} for example, or a gap that only the German half has: such a line never matches, or shows its braces */
{
  const main = readFileSync(DIR + 'src/0-lang.js', 'utf8'), block = /const SLOT = \{([\s\S]*?)\n\s*\};/.exec(main)[1], known = new Set([...block.matchAll(/(?:^|[\s,])([\w$]): '/g)].map(m => m[1]).concat([...'qrmkduvy'])); let odd = 0;
  for (const f of readdirSync(DIR + 'src').filter(f => /^0[bc]-de.*\.js$/.test(f))) readFileSync(DIR + 'src/' + f, 'utf8').split('\n').forEach((l, i) => {
    const at = l.indexOf(' = '); if (at < 0 || /^\s*(const|let|return|\/[/*]|\*)|=>/.test(l)) return; const en = l.slice(0, at), gaps = [...en.matchAll(/\{([^}]*)\}/g)].map(m => m[1]), own = [...l.slice(at + 3).matchAll(/\{([^}]*)\}/g)].map(m => m[1].split(/[.?:|]/)[0]);
    const bad = gaps.filter(g => !/^.\d?$/.test(g) || !known.has(g[0])).concat(own.filter(g => !gaps.includes(g))); if (bad.length) { odd++; console.log(`  ${f}:${i + 1}  gap {${bad.join('}, {')}} does not exist: ${l.slice(0, 120)}`); }
  }); console.log(`${odd} German lines with a gap that can never be filled`);
}

/* ---------- the page ---------- */
const b = await open(PORT, [1440, 900]), URL_ = process.env.URL_ || 'file://' + encodeURI(DIR + 'Little Lives.html');
try {
  await b.go(URL_); await b.ev(`store.set('seen', '1'); Lang.set('de'); ${readFileSync(DIR + 'test/harness.js', 'utf8')}; await T.ready(); 1`);
  await b.ev(`window.SEEN = new Map(); window.LEFT = new Map(); Lang.spy = (en, de, gaps, e) => { SEEN.set(en, de); for (const g of /[{}]/.test(de) ? [en] : gaps) if (!LEFT.has(g)) LEFT.set(g, [en, (e.closest('[id]')?.id || '') + ' ' + e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ').join('.') : '')]); }; 1`);
  const left = await b.ev(`(${check})(${JSON.stringify([...list])}, ${JSON.stringify(names)}, ${JSON.stringify(shapes)})`);
  console.log(`\n${left.length} of ${list.size} texts in the sources have no German version${left.length ? ':' : '.'}`); for (const [t, at] of left) console.log(`  ${at.padEnd(18)} ${t.replaceAll(ANY, '{…}')}`);
  if (arg('old')) console.log(`\n${stale.length} lines of the German file whose English is not in the sources (a few may be put together there from parts):\n  ${stale.join('\n  ')}`);
  if (!arg('source')) {
    await b.ev('LEFT.clear(); SEEN.clear(); 1'); for (const step of STEPS) { try { await b.ev(`await (${step})(); 1`); } catch (e) { console.log('!', String(step).slice(0, 60), e.message.slice(0, 300)); } }
    const [n, l, all, err] = await b.ev('[SEEN.size, [...LEFT], [...SEEN], T.err.slice(0, 5)]');
    console.log(`\n${l.length} of ${n} texts that were on the screen stayed English${l.length ? ':' : '.'}`); for (const [t, [en, at]] of l) console.log(`  ${JSON.stringify(t)}${en === t ? '' : '  in  ' + JSON.stringify(en)}  (${at.trim()})`);
    if (arg('all')) { console.log('\nEverything that was seen:'); for (const [en, de] of all) console.log(`  ${en}  =  ${de}`); } if (err.length || b.log.some(x => x.startsWith('EXC'))) console.log('\nErrors:', err, b.log.filter(x => x.startsWith('EXC')));
  }
} finally { b.close(); }

/** in the page: tries sample words in the gaps until the translation finds everything */
function check(list, names, shapes) {
  const GAP = '\u0001', name = new Set([...NAMES.f, ...NAMES.m, ...LASTS, ...names]), out = [];
  const bits = list.map(l => l[0]).filter(t => /^[a-z]/.test(t) && !t.includes(GAP)); // "came to the party": the end of a sentence that begins somewhere else
  const SAMPLE = ['Clara', 'Ctrl', 'She', '12', 'Chat', 'Theo', '$500', 'Gas stove', 'Linden Park', 'Tomato soup', 'Cooking', '12:30', 'Tycoon', 'Clara, Theo', 'her', 'just now', 'Vineyard', 'today 12:30', 'toddler', 'elder', 'the Vineyard family', 'The Vineyard family', 'Clara & Theo Vineyard', 'learned to talk', 'starved', ...bits], FRAME = ['Clara ~', 'Clara and Theo ~!', 'Taught Clara: ~', 'Clara ~. She will be missed', '~ Clara'];
  let box = document.body.appendChild(document.createElement('p')), used = 0; // a paragraph that was translated as a whole is never looked at again: after one with bold words in it comes a new one
  const has = t => { LEFT.clear(); if (used) { box.remove(); box = document.body.appendChild(document.createElement('p')); } used = /<\w/.test(t); if (/<\w/.test(t)) box.innerHTML = t; else box.textContent = t; Lang.show(box); return !LEFT.size && (!/<\w/.test(t) || box.innerHTML !== t); };
  /** the numbers of the combinations of samples for n gaps, always the same ones, in three heaps: only ordinary samples, one end of a sentence among them, more than one. All the ways to read a text are tried with the first heap before the next one is touched: with 300 such ends a way that leads nowhere costs 40,000 tries */
  const heaps = {}, heap = (n, C, N) => heaps[n] ||= (() => { const l = [[], [], []], own = N - bits.length; for (let i = 0; i < Math.min(C * N ** (n - 1), n > 3 ? 3e3 : 4e4); i++) { let k = i, e = 0; for (let j = 1; j <= n; j++) { const m = j > 1 ? N : C; if (k % m >= own) e++; k = Math.floor(k / m); } l[Math.min(e, 2)].push(i); } return l; })();
  cas = { name: 'Vineyard', i: 0, m: [{ first: 'Clara', last: 'Vineyard', g: 'f' }, { first: 'Theo', last: 'Vineyard', g: 'm' }] }; // the game has to know somebody, or no sentence about a person is found
  let deep = 0; const fits = (t, last) => {
    const p = t.split(GAP), n = p.length - 1; if (!n) return has(t) || /^[a-z]/.test(t) && has(t[0].toUpperCase() + t.slice(1)) || FRAME.some(f => has(f.replace('~', t))); if ((shapes[t] || shapes[t.replace(/\.$/, '')])?.some(has)) return true; const one = t.replace(/\u0001( \u0001)+/g, GAP); if (one !== t && fits(one, last)) return true;
    for (const by of [' · ', /(?<=[.!?]) /]) { const l = t.split(by); if (l.length > 1 && l.every(x => !x.replaceAll(GAP, '').trim() || fits(x))) return true; } if (!last && t.startsWith(GAP + ' ') && n > 1 && fits(t.slice(2), 1)) return true;
    if (!last && /^[a-z]/.test(t) && fits(GAP + ' ' + t, 1)) return true;
    const own = t.match(/\p{L}{3,}/gu) || [], still = t.match(/\p{L}+ \p{L}+ \p{L}+/gu) || [], N = SAMPLE.length, C = n > 2 ? 8 : N; for (const i of heap(n, C, N).slice(0, deep + 1).flat()) { let k = i, s = p[0]; for (let j = 1; j <= n; j++) { const m = j > 1 ? N : C; s += SAMPLE[k % m] + p[j]; k = Math.floor(k / m); } if (has(s) && !(own.length && own.every(w => box.textContent.match(/\p{L}+/gu)?.includes(w))) && !still.some(w => box.textContent.includes(w))) return true; } return false;
  };
  for (const [t, at] of list) if (!name.has(t)) { for (deep = 0; deep < 3 && !fits(t);) deep++; if (deep > 2) out.push([t, at]); } cas = null; box.remove(); LEFT.clear(); return out;
}
