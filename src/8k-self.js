/* ============================================================
   Who somebody is, on the screen: the tab "Me" in the panel, a card about
   other people with what is known of them so far, and the pastimes in the
   menu of the selected person. The rules are in 6n-self.js
   ============================================================ */
{ const T = { ...TABS }; for (const k in T) delete TABS[k]; for (const k in T) { TABS[k] = T[k]; if (k === 'wants') TABS.me = 'Me'; } }

/** what the third line of a hobby says */
const selfStep = (q, k) => { const v = hobbyStepAt(hobbyLv(q, k)); return v > 3 ? 'The whole lane asks for advice' : v > 2 ? HOBBIES[k].trick : v > 1 || q.me.c[k] != null ? HOBBIES[k].club : v ? 'Likes it a lot' : 'Now and then'; };
/** the pastimes p could begin right now, for a menu */
const selfCan = (p, f) => Object.keys(PASTIMES).filter(k => f(PASTIMES[k], k) && (!PASTIMES[k].ok || PASTIMES[k].ok(p)) && !(G.out && !PASTIMES[k].out) && selfHas(PASTIMES[k])).map(k => ({ n: PASTIMES[k].n, ic: PASTIMES[k].ic, f: () => order(selfDo(k, false)) }));
function selfMenu(p) {
  const it = selfDear(p).map(h => ({ n: HOBBIES[h].n, ic: HOBBIES[h].ic, sub: selfCan(p, S => S.h === h) })).filter(e => e.sub.length).slice(0, 6), own = selfCan(p, (S, k) => S.w ? S.w(p, moodOf(p)) > 0 && (!S.q || hasQuirk(p, S.q)) : S.q ? hasQuirk(p, S.q) : !S.h && (k === p.me.f.rm || k === p.me.f.re));
  if (own.length) it.push({ n: 'Just be yourself', ic: '🙃', sub: own }); return it;
}
{ const f = personMenu; personMenu = function (q, x, y) {
  const p = selP(); if (!p || !q.me || q.svc || q.ghost || little(q)) return f(q, x, y); withPie(l => {
    if (q === p) { const sub = !p.away && !little(p) ? selfMenu(p) : []; if (sub.length) l.splice(Math.min(2, l.length), 0, { n: 'Pass the time', ic: '🪀', sub }); return []; }
    const w = l.find(e => e.n === 'Who is this?'), it = { n: w ? w.n : `What is ${q.first} like?`, ic: '🔎', f: () => openSelf(q) }; if (w) l.splice(l.indexOf(w), 1, it); else l.push(it); return [];
  }, () => f(q, x, y));
}; }

/** furniture that has been given a name says so in its menu */
{ const f = objMenu; objMenu = function (o, x, y) { if (!o.nm) return f(o, x, y); const g = pie; pie = (a, b, t, l, back) => g(a, b, back ? t : { ...t, n: `${o.nm} · ${t.n}` }, l, back); try { f(o, x, y); } finally { pie = g; } }; }

/** everything p knows about q, as pieces for the panel or a window */
function selfCard(p, q) {
  const b = el('div', 'selfc'), me = q.me, own = p === q || p.hh && q.hh, R = p.rel[q.id] || {}, near = own || R.met, kn = own ? q.int : (R.k || '').split(' ').filter(Boolean), qk = knownQuirks(p, q), A = el('div', 'sc'), C = el('div', 'sc'), part = (t, c, to) => { const e = el('section', c || ''); if (t) e.append(el('h4', '', t)); to.append(e); return e; };
  const top = part('', 'words', b), P = q.pers, md = own || (R.d || 0) > 10 ? moodOf(q) : null; if (md) top.append(el('em', 'md', `<i>${SELFMOODS[md].ic}</i><span>${SELFMOODS[md].n}</span>`));
  if (near) { for (const k of Object.keys(TRAITS).filter(k => Math.abs(P[k] - 5) > 1).sort((a, c) => Math.abs(P[c] - 5) - Math.abs(P[a] - 5)).slice(0, 3)) top.append(el('em', '', `<span>${TRAITS[k][P[k] > 5 ? 1 : 0]}</span>`)); if (me.f.am) top.append(el('em', '', `<i>${me.f.am < 0 ? '🌅' : '🦉'}</i><span>${me.f.am < 0 ? 'Early bird' : 'Night owl'}</span>`)); } if (!top.children.length) top.append(el('em', '', '<span>A little of everything</span>'));
  const hb = selfDear(q).filter(k => me.h[k] >= 1.6).slice(0, own ? 4 : (R.d || 0) > 12 ? 2 : near || me.c[selfDear(q)[0]] != null ? 1 : 0); if (hb.length) { const s = part('Hobbies', 'hobs', A); for (const k of hb) { const H = HOBBIES[k], html = `<i>${H.ic}</i><div><b>${H.n}</b><small>${selfStep(q, k)}</small><div class="meter"><i style="width:${me.h[k] * 10}%"></i></div></div>`, l = q === selP() && !q.away && !little(q) ? selfCan(q, S => S.h === k) : [], e = l.length ? btn(html, () => { const r = e.getBoundingClientRect(); pie(r.left + r.width / 2, Math.max(150, r.top - 150), { n: H.n, ic: H.ic }, l); }, 'hob') : el('div', 'hob', html); if (me.w?.[k]) e.append(el('u', '', ['🥇', '🥈', '🥉'][me.w[k] - 1])); s.append(e); } }
  b.append(A, C); const s2 = part('Quirks', 'qks', C); for (const k of qk) s2.append(el('div', 'qk', `<i>${QUIRKS[k].ic}</i><div><b>${QUIRKS[k].n}</b><small>${QUIRKS[k].t}</small></div>`)); const miss = me.q.length - qk.length; if (miss) s2.append(el('p', 'hint', miss > 1 ? `${miss} things are still a secret. Talk, or watch closely` : 'One thing is still a secret. Talk, or watch closely'));
  const s3 = part('', 'habs', A), s4 = part('', 'habs', C), row = (t, v, c) => (c ? s4 : s3).append(el('div', 'hab', `<small>${t}</small><span>${v}</span>`)), tp = k => `<q>${TOPICS[k][1]}<b>${TOPICS[k][0]}</b></q>`, lk = k => `<q><b>${LIKES[k][0]}</b></q>`;
  if (kn.length) row('Loves to talk about', kn.map(tp).join(''), 1); if (own || (R.n || '').includes(q.ugh)) if (TOPICS[q.ugh]) row('Cannot hear about', tp(q.ugh), 1); if (own) {
    const F = me.f, o = F.seat && objById(F.seat); row('In the morning', `<q>${PASTIMES[F.rm].ic}<b>${PASTIMES[F.rm].n}</b></q>`); row('Before going to bed', `<q>${PASTIMES[F.re].ic}<b>${PASTIMES[F.re].n}</b></q>`); if (RECIPES[F.dish]) row('Favourite dish', `<q>${RECIPES[F.dish][1]}<b>${RECIPES[F.dish][0]}</b></q>`); row('Favourite song', `<q>🎵<b>${SELFSONGS[F.song]}</b></q>`); row('Favourite colour', `<q><s style="background:${SELFCOLS[F.col][1]}"></s><b>${SELFCOLS[F.col][0]}</b></q>`);
    if (o) row('Own seat', `<q>👑<b>${o.nm ? o.nm + ' · ' : ''}${OBJ[o.type].n}</b></q>`); if (me.n) row('Collection', `<q>${SELFFINDS[F.find][1]}<b>${SELFFINDS[F.find][0]}</b> ${me.n}</q>`);
  }
  if ((grown(q) || q.age === 'teen') && q.likes?.length && (own || (R.l || 0) > 25)) { row('Finds attractive', q.likes.filter(k => LIKES[k]).map(lk).join(''), 1); if (LIKES[q.dislike]) row('Is put off by', lk(q.dislike), 1); } return b;
}
listen('drawPanel', () => { const p = selP(); if (tab !== 'me' || !p) return; const b = $('#pbody'); if (little(p) || !p.me) { b.innerHTML = ''; b.append(el('p', 'hint', 'Too small to be anybody in particular. That starts soon enough')); return; } b.append(selfCard(p, p)); });
let selfUi = 0; listen('updateUI', () => { if (tab !== 'me' || mode === 'title' || mode === 'cas') return; const t = performance.now(); if (t < selfUi) return; selfUi = t + 4000; if (!$('#pbody').matches(':hover') && !held && !$('#pie')) drawPanel(); });
function openSelf(q) { const p = selP(); if (!p) return; const b = el('div'); if (q.bio && !q.hh) b.append(el('p', 'bio', esc(q.bio))); b.append(selfCard(p, q)); dialog({ title: full(q), ic: `<img class="selfpic" src="${portrait(q)}" alt="">`, body: b }); }

/* ---------- a click on a portrait also answers the question where that person is ---------- */
function selfShow(p) {
  if (!p || p.away || !p._r || mode === 'title' || mode === 'cas' || film || tmap) return; const n = lvl(footing(p)[1]), s = toScreen(p.x, wyOf(p.z) + 1, wzOf(p.z)), r = $('#panel').getBoundingClientRect(), wide = r.width < innerWidth * .7;
  if (n === seen && s && s[0] > innerWidth * .06 && s[0] < innerWidth * .94 && s[1] > innerHeight * .1 && s[1] < (wide ? innerHeight * .94 : Math.min($('#family').getBoundingClientRect().top, r.top)) && !(wide && s[0] < r.right && s[1] > r.top)) { if (!asleep(p)) bubble(p, '👋'); } else focusOn(p);
}
$('#family').addEventListener('click', e => { const f = e.target.closest?.('.face'); if (f?.dataset.id) selfShow(byId(+f.dataset.id)); });

/* LOOKS: sport clothes for sport without a machine */
Object.assign(SPORTY, { 'my:jacks': 1 });
