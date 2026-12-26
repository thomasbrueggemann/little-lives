// Takes comments, indentation and needless blanks out of a script for the page: an eighth smaller. Strings, templates and regular expressions
// stay as they are, and so does every line break that code may depend on. test/slim.mjs proves for all files that nothing else has changed.
export function slim(src) {
  let out = '', i = 0, prev = ''; const word = /[\w$\u0080-\uffff]/;
  const put = t => { out += t; prev = t.at(-1); };
  const string = q => { const a = i++; while (src[i] !== q) { if (i >= src.length) throw 0; i += src[i] === '\\' ? 2 : 1; } put(src.slice(a, ++i)); };
  const template = () => { let a = i++; while (src[i] !== '`') { if (i >= src.length) throw 0; if (src[i] === '\\') { i += 2; continue; } if (src[i] === '$' && src[i + 1] === '{') { put(src.slice(a, i += 2)); code('}'); a = i++; continue; } i++; } put(src.slice(a, ++i)); };
  const regexAt = () => { if (!prev || /[(,=:[!&|?{};+\-*%<>~^\n]/.test(prev)) return true; const w = /(?:^|[^\w$.])(return|typeof|case|in|of|yield|delete|void|do|else)\s*$/.exec(out.slice(-12)); return !!w; };
  const regex = () => { const a = i++; let c = 0; while (src[i] !== '/' || c) { if (i >= src.length) throw 0; if (src[i] === '\\') i++; else if (src[i] === '[') c = 1; else if (src[i] === ']') c = 0; i++; } i++; while (/[a-z]/.test(src[i] || '')) i++; put(src.slice(a, i)); };
  const code = end => { let d = 0; while (i < src.length) { const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; } if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 2; continue; }
    if (/\s/.test(c)) { let nl = 0; for (;;) { if (/\s/.test(src[i] || '')) { if (src[i] === '\n') nl = 1; i++; } else if (src[i] === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; } else if (src[i] === '/' && src[i + 1] === '*') i = src.indexOf('*/', i) + 2; else break; } const n = src[i] || '';
      if (nl) { if (out && prev !== '\n' && !/[{,;([]/.test(prev)) { out += '\n'; } else if (prev === '}' ) out += '\n'; } else if (word.test(prev) && word.test(n) || '+-'.includes(n) && n === prev || prev === '/' && n === '/' || /\d/.test(prev) && n === '.' || word.test(prev) && n === '#') { out += ' '; } continue; }
    if (c === '"' || c === "'") { string(c); continue; } if (c === '`') { template(); continue; } if (c === '/' && regexAt()) { regex(); continue; }
    if (c === '{') d++; if (c === '}') { if (end && !d) return; d--; } if (word.test(c)) { const a = i; while (word.test(src[i] || '')) i++; put(src.slice(a, i)); continue; } put(c); i++; } };
  code(''); return out;
}
/** the same for a style sheet */
export const slimCss = s => s.replace(/\/\*[^]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();
