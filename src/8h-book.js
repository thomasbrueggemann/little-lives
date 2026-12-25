/* ============================================================
   The family book: what has become of everybody
   Album with captions of one's own, chronicle, letters, the stories of the
   lane, and what is known about the night of the Lantern Fair.
   Everything in it is kept by 6c-story.js.
   ============================================================ */
/** the few sentences about a household: written by the player, or known from the start */
const storyOf = h => (h.id === G.home ? G.tale : h.st?.tale) || LANE[h.tale || (h.id === 1 && G.myst?.elias ? 'apple' : '')]?.tx || '', ownWords = h => !!(h.id === G.home ? G.tale : h.st?.tale), myHome = () => G.homes.find(h => h.id === G.home);
/** a household of the lane introduces itself */
function openTale(k) { const l = fam(); if (LANE[k]) dialog({ ic: '📖', title: `The ${G.fam} family`, text: LANE[k].tx, body: el('div', 'cast big', faces(l, 6)), wide: 1, buttons: [['Let’s see', NIL], ['The other families', () => openBook('lane')]] }); }
/** a question with room for more than a name */
function askText(title, was, max, f, more = {}) {
  const b = el('div', 'writes'), a = el('textarea'); if (more.top) b.append(more.top); a.maxLength = max; a.value = Lang.t(was); a.setAttribute('aria-label', title); a.setAttribute('translate', 'no'); b.append(a);
  dialog({ ic: more.ic || '✒️', title, body: b, wide: more.wide, buttons: [['Keep it like this', () => { const v = a.value.trim().replace(/\s+/g, ' '); if (v !== Lang.t(was)) f(v); more.back?.(); }], ...(more.buttons || []), ['Back', () => more.back?.(), 'ghost']] }); if (!touch) a.focus();
}
const words = (t, own, tag = 'p', c = '') => { const e = el(tag, c, own ? null : esc(t)); if (own) { e.setAttribute('translate', 'no'); e.textContent = t; } return e; };
/** one page of the album, larger, with its caption */
function openPic(p) {
  const top = el('div', 'print', `<img src="${p.u}" alt=""><small>${p.ic} Day ${p.d}</small>`); askText('A picture for the album', p.t, 110, v => { if (v) { p.t = v; p.own = 1; } }, { ic: p.ic, top, wide: 1, back: () => openBook('album'), buttons: [['Tear it out', () => dialog({ ic: '🗑️', title: 'Tear out this picture?', text: 'It is gone for good. The memory stays.', buttons: [['Leave it in', () => openPic(p)], ['Tear it out', () => { G.pics = G.pics.filter(q => q !== p); openBook('album'); }]] }), 'ghost']] });
}
const BOOK = {
  album: ['Album', (c, done) => {
    const h = myHome(), s = storyOf(h), t = el('div', 'intro'); t.append(words(s || 'Nobody has written down yet who these people are. The first sentence is always the hardest.', ownWords(h)), btn('Write it yourself', () => { done(); askText(`The story of the ${G.fam} family`, s, 420, v => { G.tale = v; }, { ic: '📖', wide: 1, back: () => openBook('album') }); }, 'mini')); c.append(t);
    const r = el('div', 'bar1'); r.append(el('small', '', 'The album takes a picture by itself when something big happens. A click on a picture changes its caption.'), btn('📷 Take a picture', () => { done(); const u = expose(camera), p = selP(); if (!u) { note('That picture is only fog', '📷', null, 1); return; } keepPic(u, p && !p.away ? `${p.first}, day ${day() + 1}` : `Marrow Lane, day ${day() + 1}`, '📷', 5); snd('want'); openPic(G.pics[0]); }, 'mini')); c.append(r);
    const g = el('div', 'album'); for (const p of G.pics) { if (p.u) { const e = btn(`<img src="${p.u}" alt="">`, () => { done(); openPic(p); }, 'pic'); e.append(words(p.t, p.own, 'span'), el('small', '', `Day ${p.d}`)); g.append(e); } else g.append((e => { e.append(words(p.t, p.own, 'span'), el('small', '', `Day ${p.d}`)); return e; })(el('div', 'pic blank', `<i>${p.ic}</i>`))); } c.append(G.pics.length ? g : el('p', 'hint', 'No pictures yet. Somebody only has to do something they will regret.'));
  }],
  chron: ['Chronicle', c => {
    let g0 = 0; const n = Math.max(1, ...G.chron.map(e => e.g || 1)); if (!G.chron.length) c.append(el('p', 'hint', 'Nothing yet that one would tell the grandchildren.'));
    for (const e of G.chron) { if (n > 1 && (e.g || 1) !== g0) { g0 = e.g || 1; c.append(el('h3', '', `Generation ${g0}`)); } c.append(el('div', 'mem', `<i>${e.ic}</i><span>${esc(e.t)}</span><small>Day ${e.d}</small>`)); }
    const p = fam().find(grown) || fam()[0]; if (p) c.prepend(btn('<i>🌳</i><span>Family tree</span>', () => openTree(p.id), 'mem treeb'));
  }],
  post: ['Letters', c => {
    if (!G.post.length) c.append(el('p', 'hint', 'No letters. Whoever does something for others gets some, and whoever does something to them too.')); for (const e of G.post) { const l = el('div', 'letter' + (e.n ? ' new' : '')); l.append(el('p', '', esc(e.t)), el('small', '', `Day ${e.d}`)); c.append(l); e.n = 0; }
  }],
  lane: ['The lane', (c, done) => {
    c.append(el('p', 'hint', 'Every family here has a story, and somebody who had better not hear it. A family that nobody plays has to get on with it alone.'));
    for (const h of [...G.homes].sort((a, b) => (b.id === G.home) - (a.id === G.home))) { const m = membersOf(h), me = h.id === G.home, s = storyOf(h); if (!m.length) continue; const r = el('div', 'home tale' + (me ? ' on' : ''), `${faces(m, 6)}<div><b>${esc(homeName(h))}</b></div>`); r.firstChild.nextSibling.append(words(s || 'An ordinary family. That is what they all say.', s && ownWords(h)));
      if (!me) r.append(btn('Play', () => { if (G.out || G.trip) { note('Go home first', '🏠'); return; } dialog({ ic: '🏡', title: `Play ${homeName(h).replace(/^The/, 'the')}?`, text: `${homeName(myHome())} waits for you, exactly as you leave it now.`, buttons: [['Move over', () => { done(); busy('Crossing the street…', () => switchHome(h.id)); }], ['Stay', NIL]] }); }, 'mini')); c.append(r); }
  }],
  fair: ['The Lantern Fair', c => {
    const M = G.myst || { c: {} }, l = Object.keys(CLUES).filter(k => k !== 'boat' || M.elias), n = l.filter(k => M.c[k]).length;
    c.append(el('p', 'intro', 'Ten years ago Ambrose Fennel rowed out on the pond in Linden Park to put a lantern on the water. When it got light again the boat was empty. The cash box of the Lantern Fair was missing, too.'));
    for (const k of l) c.append(M.c[k] ? el('div', 'mem', `<i>${CLUES[k][0]}</i><span>${CLUES[k][1]}</span><small>Day ${M.c[k]}</small>`) : el('div', 'mem unk', '<i>❓</i><span>Somebody on the lane knows something here</span>'));
    c.append(el('p', 'hint', M.end === 'home' ? 'Ambrose Fennel was Otto Brown, the lodger four doors away. He is back home. The fifth plate is in use.' : M.end === 'own' ? 'Ambrose Fennel was Otto Brown, the lodger four doors away. He uses his own name again and knocks before he comes in.' : M.end === 'kept' ? 'You know who Otto Brown is. Otto Brown knows that you know. There is cake on Fridays.' : n > 3 ? 'That is enough to put two and two together. Give it a day.' : 'People talk when they like somebody: about old times, about secrets, about others. Whoever knows something will let it slip sooner or later.'));
  }],
};
let bookTab = 'album';
function openBook(t) {
  if (!G) return; if (mode !== 'live') setMode('live'); if (BOOK[t]) bookTab = t; const b = el('div', 'town book'), s = el('div', 'seg'), c = el('div', 'tbody'); let close; b.append(s, c);
  const draw = () => { s.innerHTML = c.innerHTML = ''; c.scrollTop = 0; for (const k in BOOK) { const e = btn(BOOK[k][0] + (k === 'post' && k !== bookTab && G.post.some(l => l.n) ? ' •' : ''), () => { bookTab = k; redraw(s, draw); }, k === bookTab ? 'on' : ''); e.setAttribute('aria-pressed', k === bookTab); s.append(e); } BOOK[bookTab][1](c, () => close()); }; draw(); close = dialog({ ic: '📖', title: 'The family book', body: b, wide: 1, own: 1 });
}
TOWN.tales = ['Stories', (c, done) => BOOK.lane[1](c, done)];
listen('drawPanel', () => { if (tab === 'story' && selP()) $('#pbody .treeb')?.before(btn(`<i>📖</i><span>Family book</span>${G.post.some(l => l.n) ? '<em>📬</em>' : ''}`, () => openBook(G.post.some(l => l.n) ? 'post' : ''), 'mem treeb')); });
OBJ.mailbox.acts.push('post');
ACTS.post = { n: 'Read the letters', ic: '📬', ok: p => p.hh && !G.out && G.post.length > 0 && big(p), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 1); openBook('post'); } };
