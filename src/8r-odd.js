/* ============================================================
   The strange on the screen: a line above the needs of whoever has
   something, and a small notebook in the family book: what the household has
   met, and half-legible hints about what is still out there
   ============================================================ */
const oddLine = (p, c) => c.kept ? 'It has become quieter, and it stays' : c.did || G.t - c.t > 720 || G.oddb.seen['c:' + c.k]?.l > 1 ? ODDC[c.k].tip : ODDC[c.k].line(p, c);
listen('drawPanel', () => {
  const p = selP(), c = p && oddOf(p); if (tab !== 'needs' || !c) return; const K = ODDC[c.k], e = el('div', 'oddrow', `<i>${K.ic}</i><div><b>${esc(K.n)}</b><small></small></div>`); setTx(e.querySelector('small'), oddLine(p, c));
  if (oddMenu(p).length) e.append(btn('What helps', () => { const r = e.getBoundingClientRect(), p = selP(); if (oddOf(p)) pie(r.left + r.width / 2, Math.max(130, r.top - 160), { n: K.n, ic: K.ic }, oddMenu(p)); }, 'mini')); e.querySelector('div').onclick = () => openBook('odd'); $('#pbody').prepend(e);
});
let oddT = 0;
listen('updateUI', () => { const t = performance.now(); if (t < oddT || tab !== 'needs' || mode === 'title' || mode === 'cas') return; oddT = t + 500; const p = selP(), c = p && oddOf(p), e = $('#pbody .oddrow'); if (!c !== !e) { if (mode === 'live') ui('all'); return; } if (e) setTx(e.querySelector('small'), oddLine(p, c)); });

/** a hint in which some words cannot be read, unless l is 2 */
function oddSmudge(t, l) { const s = el('span', 'smudge'); s.setAttribute('translate', 'no'); Lang.t(t).split(/\[(.+?)\]/).forEach((w, i) => { if (!(i % 2) || l > 1) { s.append(w); return; } const e = el('em'); e.textContent = w.replace(/\S/g, () => pick([...'aeonrstuvwm'])); e.setAttribute('role', 'img'); e.setAttribute('aria-label', Lang.t('smudged')); s.append(e); }); return s; }
BOOK.odd = ['Odd things', c => {
  const b = G.oddb, all = Object.keys(ODDK), n = all.filter(k => b.seen[k]).length, H = { c: 'People', o: 'Things', v: 'Visitors', g: 'Ghosts' }; if (!Object.keys(b.hint).length && oddOn()) for (let i = 0; i < 4; i++) oddHint();
  c.append(el('p', 'hint', !oddOn() ? 'Strange things are switched off in the menu. What is written here stays.' : n ? 'Somebody has started to write it down. Some pages have been out in the rain.' : 'Nothing odd so far. That is odd enough. The first pages are here already, in a hand nobody knows.')); c.append(el('div', 'oddn', `<b>${n}</b><span>of ${all.length} met</span>`));
  for (const s in H) { const l = all.filter(k => ODDK[k].s === s), left = l.filter(k => !b.seen[k] && !b.hint[k]).length; c.append(el('h3', '', H[s]));
    for (const k of l.filter(k => b.seen[k])) { const K = ODDK[k], S = b.seen[k], e = el('div', 'mem odde', `<i>${K.ic}</i><span><b>${esc(K.n)}</b></span><small>Day ${S.d}</small>`), t = e.querySelector('span'); for (const x of S.l > 1 || s === 'v' || s === 'o' ? [K.why, K.tip] : ['How it came about nobody knows yet.', G.people.some(p => p.hh && p.oddc?.did && 'c:' + p.oddc.k === k) ? K.tip : '']) if (x) t.append(el('span', '', esc(x))); c.append(e); }
    for (const k of l.filter(k => !b.seen[k] && b.hint[k])) { const e = el('div', 'mem unk odde', '<i>✒️</i>'); e.append(oddSmudge(ODDK[k].clue, b.hint[k])); c.append(e); }
    if (left) c.append(el('p', 'oddmore', left > 1 ? `${left} pages are still empty` : 'One page is still empty')); }
}];
