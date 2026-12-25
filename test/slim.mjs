// node --expose-internals test/slim.mjs   does the page still hold the same program after slim()? Compares the syntax tree of every source file before and after
import { createRequire } from 'node:module'; import { readFileSync, readdirSync } from 'node:fs'; import { slim } from '../slim.mjs';
const acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn'), src = new URL('../src/', import.meta.url); let bad = 0, a = 0, b = 0;
const tree = s => JSON.stringify(acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script' }), (k, v) => k === 'start' || k === 'end' ? undefined : typeof v === 'bigint' ? 'big' + v : v instanceof RegExp ? String(v) : v);
for (const f of readdirSync(src).filter(f => /^\d.*\.js$/.test(f)).sort()) {
  const s = readFileSync(new URL(f, src), 'utf8'); let why = ''; try { const t = slim(s), x = tree(s), y = tree(t); a += s.length; b += t.length; if (x !== y) { let i = 0; while (x[i] === y[i]) i++; why = 'changed at ' + x.slice(Math.max(0, i - 80), i + 60); } } catch (e) { why = e?.message || 'slim() lost its way'; }
  if (why) { bad++; console.log(f, why); }
}
console.log(bad ? bad + ' files are not the same' : 'every file is the same program', `${(a / 1e6).toFixed(2)} -> ${(b / 1e6).toFixed(2)} MB`); process.exitCode = bad ? 1 : 0;
