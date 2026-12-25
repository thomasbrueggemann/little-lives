/* ============================================================
   Town, what one sees of it: menu and bill, fitting room, haggling,
   the holiday planner, the list of places and the outer ring of the map.
   Every unasked question has an entry in TWASK and comes back after loading.
   ============================================================ */
const TWASK = {}, twDlg = (p, k, o, ...v) => dialog({ ask: ['tw', p.id, k, ...v], ...o });
buildHook('askAgain', (g, a) => { if (a[0] !== 'tw') return g(a); const p = byId(a[1]); if (p) TWASK[a[2]]?.(p, ...a.slice(3)); });

/* ---------- at the table ---------- */
function twMenu(p, D, n) {
  const b = el('div', 'cards'); let close; const go = i => { D.m = i; note(twSay('menu-' + i), '🍽️', p); }; TWPRICE.forEach((v, i) => { const e = btn(`<i>${['🥣', '🍝', '🦪'][i]}</i><b>${['The soup of the day before', 'Something with a sauce', 'Seven courses, very small'][i]}</b><small>${money(v)} each, ${money(v * n)} together</small>`, () => { if (G.money < v * n) { snd('deny'); return; } close(); go(i); }, 'card' + (G.money < v * n ? ' off' : '')); b.append(e); });
  close = twDlg(p, 'menu', { ic: '🍽️', title: 'The menu', text: 'The waiter waits. It is what he is good at.', body: b, wide: 1, buttons: [['Just the soup', () => go(0)]] });
}
TWASK.menu = p => { const D = twD(); if (D) twMenu(p, D, twAtTab().length); };
function twBill(p, v) {
  twDlg(p, 'bill', { ic: '🧾', title: `The bill: ${money(v)}`, text: 'It lies there, folded, as if it were nothing.', esc: false, buttons: [['Pay', () => { pay(-v); twDineEnd(0, v); }], [`Pay and leave ${money(Math.ceil(v * .15))} on top`, () => { const t = Math.ceil(v * 1.15); pay(-t); twAll('reg', {}).twwaiter = (G.tw.reg.twwaiter || 0) + 1; twDineEnd(.35, t); }], ['Go through it line by line', () => { const l = twRoll(p, 'charisma', 4), q = l > 1 ? Math.round(v * .75) : v; learn(p, 'charisma', 6, 1); note(twSay(`bill-${l > 1 ? 2 : 0}`, { p: p.first, $: money(v - q) }), '🧾', p); pay(-q); twDineEnd(l > 1 ? 0 : -.7, q); }]] }, v);
}
TWASK.bill = (p, v) => twD() && twBill(p, v);

/* ---------- clothes, purse, notes, old things ---------- */
function twFitting(p, l, cb) { const b = el('div', 'cards'); let close; for (const [f, i] of l) b.append(btn(`<i>${f[1]}</i><b>${f[0]}</b><small>${money(twCost(f))}</small>`, () => { if (G.money < twCost(f)) { snd('deny'); return; } close(); cb(i); }, 'card' + (G.money < twCost(f) ? ' off' : ''))); close = dialog({ ic: '🪞', title: `What does ${p.first} try on?`, body: b, wide: 1, buttons: [['Nothing after all', NIL]] }); }
function twAsk(p, i, l, q, cb) { const F = TWFITS[i]; dialog({ ic: F[1], title: F[0], text: twSay(`mirror-${q ? 'q-' : ''}${l}`, { p: p.first, q: q?.first || '' }), buttons: [[`Take it (${money(twCost(F))})`, () => cb(true)], ['Back on the rail', NIL]], esc: () => cb(false) }); }
function twPurse(p, v, why, cb) {
  const q = twWith(p).find(q => !q.hh && old1(q) && rel(q, p).l > 20); dialog({ ic: '👛', title: 'The purse is at home', text: `It lies on the kitchen table, next to the shopping list. ${money(v)} are due, and a queue is forming behind ${p.first}.`, esc: () => cb('leave'), buttons: [['Smile and promise', () => { const l = twRoll(p, 'charisma', 3); note(twSay('purse-' + (l > 1 ? 2 : 0), { p: p.first }), '👛', p); learn(p, 'charisma', 8, 1); cb(l > 1 ? 'slate' : 'leave'); }], ...(q ? [[`Look at ${q.first}`, () => { note(twSay('purse-3', { p: p.first, q: q.first }), '👛', p); changeRel(q, p, -4, 0); cb('free'); }]] : []), ['Put everything back', () => cb('leave')]] });
}
function twJob(p, J, cb) { dialog({ ic: J[1], title: 'A note on the board', text: twSay('note-' + J[0]), buttons: [[`Do it (about ${money(J[3])})`, () => cb(true)], ['Leave it hanging', NIL]] }); }
function twHaggle(p, F, cb) {
  const o = thing(F.k), img = `<img class="twold" src="${thumb(F.k, 0)}" alt="">`, ask = (v, line, n) => { const b = el('div', 'twrow', img + `<p>${esc(twSay('tale-' + F.tale, { o, p: '' }))}</p><p><b>${esc(line)}</b></p>`), low = Math.max(5, Math.round(v * .55 / 5) * 5); dialog({ ic: '🏺', title: `${OBJ[F.k].n}, ${money(v)}`, body: b, esc: () => cb(0), buttons: [[`Pay ${money(v)}`, () => cb(v), '', () => G.money >= v], ...(n < 3 ? [[`Offer ${money(low)}`, () => { const l = twRoll(p, 'charisma', 3.5); learn(p, 'charisma', 10, 1); if (l === 3 || l === 2 && chance(.5)) { note(twSay('haggle-2', { p: p.first, $: money(low) }), '🤝', p); cb(low); } else ask(l ? Math.max(low, Math.round(v * .8 / 5) * 5) : Math.round(v * 1.1 / 5) * 5, twSay('haggle-' + (l ? 1 : 0)), n + 1); }]] : []), ['Walk away', () => { if (n < 2 && chance(.35)) ask(Math.round(v * .7 / 5) * 5, twSay('haggle-3'), 3); else cb(0); }]] }); };
  ask(F.v, twSay('haggle-start'), 0);
}

/* ---------- days out and holidays ---------- */
/** in the car on the way to the family day */
function twCar() { const k = pick(fam().filter(p => !p.away && p.age !== 'adult' && big(p))), p = fam().find(p => !p.away && grown(p)); if (k && p) TWASK.car(p, k.id); }
TWASK.car = (p, id) => {
  const k = byId(id); if (!k) return; const all = () => fam().filter(q => !q.away), end = (l, w) => { note(twSay(`car-${w}-${l}`, { p: p.first, q: k.first }), '🚗', p); score([-6, 4, 12][l]); for (const q of all()) { twFun(q, 'fun', [-12, 6, 18][l]); if (q !== p) changeRel(q, p, [-4, 2, 5][l], 1); } };
  twDlg(p, 'car', { ic: '🚗', title: 'On the back seat', text: twSay('car-0', { q: k.first }), esc: false, buttons: [['Sing something together', () => end(clamp(twRoll(p, 'creativity', 2), 0, 2), 'sing')], ['Count yellow cars', () => end(irnd(1, 2), 'cars')], ['“Not another word back there!”', () => end(p.pers.nice > 6 ? 0 : irnd(0, 1), 'hush')]] }, id);
};
/** once in every holiday something happens; two ways, each may go well */
const TWADV = { bay: ['🦭', 'The seal on the towel', 'Ask it politely', 'charisma', 'Move to the next bay', 'body'], alp: ['🌫️', 'Fog on the path', 'Follow the cow', 'logic', 'Sit down and sing', 'creativity'], brell: ['🏮', 'Which way was the hotel?', 'Follow the smell of soup', 'cooking', 'Ask everybody', 'charisma'] };
function twAdv(pl) { const l = fam().filter(p => !p.away && big(p) && old1(p)), p = l.find(p => p.id === G.sel) || l[0]; if (p) TWASK.adv(p, pl); }
TWASK.adv = (p, pl) => { const A = TWADV[pl], go = (i, s) => () => { const l = twRoll(p, s, 3) > 1 ? 1 : 0, t = twSay(`adv-${pl}-${i}${l}`, { p: p.first }), who = fam().filter(q => !q.away); note(t, A[0], p); for (const q of who) { twFun(q, 'fun', l ? 25 : -10); remember(q, A[0], t, l); if (q !== p) changeRel(q, p, 6, 5); } if (l) { p.aspS = clamp(p.aspS + 12); moment(A[0], A[1], who, 3, true); } chronicle(A[0], t); }; twDlg(p, 'adv', { ic: A[0], title: A[1], text: twSay('adv-' + pl, { p: p.first }), esc: false, buttons: [[A[2], go(1, A[3])], [A[4], go(2, A[5])]] }, pl); };
const TWPACK = { photo: ['A camera', '📷', 'Pictures for the book'], toy: ['A soft toy', '🧸', 'Nobody gets homesick'], rain: ['Umbrellas', '☂️', 'Bad weather does no harm'], cards: ['A pack of cards', '🃏', 'Better evenings'], bread: ['Sandwiches', '🥪', 'Everybody arrives in a good mood'] };
/** where to, who, how long, what goes into the suitcase, who waters the garden */
function openHoliday(p) {
  if (G.trip || G.event || G.out?.hol) { note('One thing at a time', '🧳'); return; } const able = fam().filter(q => canGo(q, 'home') && big(q)), who = new Set(able.map(q => q.id)), pack = new Set(['photo']), b = el('div', 'trip'), veg = homeLot().objs.some(o => o.type === 'veg' && o.g > 0), pal = towns().filter(q => atHome(q) && old1(q)).sort((a, c) => rel(c, p).l - rel(a, p).l).find(q => rel(q, p).l > 25); let k = 'bay', d = 2, wat = pal ? 1 : 0;
  const cost = () => twHolPrice(k, who.size, d) + (wat === 2 ? 25 : 0), ok = () => who.size && [...who].some(i => grown(byId(i))) && G.money >= cost(), small = () => fam().some(q => !who.has(q.id) && (little(q) || q.age === 'child')) && !fam().some(q => !who.has(q.id) && (grown(q) || q.age === 'teen')), seg = (t, l, v, f) => { const s = el('div', 'seg'); for (const [x, n] of l) { const e = btn(n, () => { f(x); redraw(b, draw); }, x === v ? 'on' : ''); e.setAttribute('aria-pressed', x === v); s.append(e); } b.append(el('h3', '', t), s); };
  const draw = () => {
    b.innerHTML = ''; const c = el('div', 'cards'); for (const q of ['bay', 'alp', 'brell']) { const P = PLACES[q], e = btn(`<i>${P.ic}</i><b>${P.n}</b><small>${P.d}</small><small>${money(P.price)} a night for each</small>`, () => { k = q; redraw(b, draw); }, 'card' + (q === k ? ' on' : '')); e.setAttribute('aria-pressed', q === k); c.append(e); } b.append(c); seg('How long?', [[1, 'One night'], [2, 'Two nights'], [3, 'Three nights']], d, x => d = x);
    b.append(el('h3', '', 'Who goes?')); const r = el('div', 'pickf'); for (const q of able) { const e = btn(`<img src="${portrait(q)}" alt=""><span>${esc(q.first)}</span>`, () => { who.has(q.id) ? who.delete(q.id) : who.add(q.id); redraw(b, draw); }, 'pf' + (who.has(q.id) ? ' on' : '')); e.setAttribute('aria-pressed', who.has(q.id)); r.append(e); } b.append(r, el('h3', '', 'Two things still fit into the suitcase')); const s = el('div', 'cards'); for (const q in TWPACK) { const T = TWPACK[q], e = btn(`<b>${T[1]} ${T[0]}</b><small>${T[2]}</small>`, () => { if (!pack.delete(q)) { if (pack.size > 1) pack.delete([...pack][0]); pack.add(q); } redraw(b, draw); }, 'card' + (pack.has(q) ? ' on' : '')); e.setAttribute('aria-pressed', pack.has(q)); s.append(e); } b.append(s);
    if (veg) seg('Who waters the garden?', [[0, 'Nobody'], ...(pal ? [[1, pal.first]] : []), [2, `Somebody for ${money(25)}`]], wat, x => wat = x); b.append(el('p', 'fee' + (ok() ? '' : ' bad'), `Together ${money(cost())}`), el('p', 'hint', small() ? 'Nobody would be left to look after the little ones. Take them along, or somebody has to stay.' : 'Work and school get a day off for it. Whoever stays at home goes on as usual.'));
  };
  draw(); dialog({ ic: '🧳', title: 'A holiday', body: b, wide: 1, buttons: [['Off we go', () => twHolStart({ k, ids: [...who], d, pack: [...pack], wat }), '', () => ok() && !small()], ['Not now', NIL]] });
}

/* ---------- the places as a list ---------- */
const twAgo = k => { const t = G.tw?.last?.[k]; if (t == null) return G.been?.[k] ? '' : 'Never been there'; const d = day() - Math.floor(t / 1440); return d < 1 ? 'You were there today' : d < 2 ? 'Last visit yesterday' : `Last visit ${d} days ago`; }, twProg = k => { const D = twDay(k); return D ? twSay(`day-${k}-${D.k}`) : ''; }, twSign = k => { const t = twProg(k); return t && `<small class="twprog">${twDay(k).ic} <span>${t}</span></small>`; };
const twHours = k => { const P = PLACES[k]; return isOpen(k) ? P.h[1] - P.h[0] > 23 ? 'Always open' : `Open until ${clockT(P.h[1])}` : `Opens at ${clockT(P.h[0])}`; }, twThere = k => (G.out?.pl === k ? present().filter(q => q.visit && !q.svc) : twTown()[k]?.map(byId) || []).filter(Boolean);
let twFind1 = ''; const twSort = { t: 'kind' };
TOWN.places[1] = (c, done) => {
  if (G.out) { const r = el('div', 'tline', `<b>${PLACES[G.out.pl].ic} You are at ${PLACES[G.out.pl].n}</b>`); r.append(btn('Go home', () => { done(); headHome(); }, 'mini')); c.append(r); }
  const top = el('div', 'twfind'), i = el('input'), s = btn(twSort.t === 'kind' ? 'By kind' : 'Last visited', () => { twSort.t = twSort.t === 'kind' ? 'last' : 'kind'; s.textContent = twSort.t === 'kind' ? 'By kind' : 'Last visited'; list(); }, 'mini'), g = el('div'); i.type = 'search'; i.placeholder = 'Search: a place, a person, something to do'; i.setAttribute('aria-label', i.placeholder); i.value = twFind1; i.oninput = () => { twFind1 = i.value; list(); }; i.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); }; top.append(i, s); c.append(top, g);
  const card = k => { const P = PLACES[k], o = isOpen(k), l = twThere(k).slice(0, 7), e = btn(`<b>${P.ic} ${P.n}</b><small>${P.d}</small>${twSign(k)}<small class="${o ? 'ok' : 'shut'}">${twHours(k)} · ${P.fee ? money(P.fee) + ' each' : 'free'}</small><small>${twAgo(k)}</small>${o && l.length ? faces(l, 5) : ''}`, () => { if (!o) { snd('deny'); return; } done(); goOut(k); }, 'card' + (o ? '' : ' off')); return e; };
  const list = () => {
    g.innerHTML = ''; const w = twFind1.trim().toLowerCase(), all = Object.keys(PLACES).filter(k => G.out?.pl !== k && (!w || [PLACES[k].n, PLACES[k].d, twProg(k), ...twThere(k).map(full), ...twDoes(k)].some(t => [t, tr2(t)].some(t => t.toLowerCase().includes(w))))), put = (t, l) => { if (!l.length) return; const q = el('div', 'cards'); q.append(...l.map(card)); g.append(el('h3', '', t), q); }; if (!all.length) g.append(el('p', 'hint', 'Nothing of that kind in this town. Not yet, says the town hall.'));
    if (twSort.t === 'last') put('Last visited', [...all].sort((a, b) => (G.tw?.last?.[b] ?? -1) - (G.tw?.last?.[a] ?? -1))); else for (const [t, ic, ks] of Object.values(TOWNG)) put(`${ic} <span>${t}</span>`, ks.split(',').filter(k => all.includes(k)));
  }; list();
};
const tr2 = t => Lang.t(t), twDoesC = {};
/** what one can do at a place, by name: for the search and for the card on the map */
const twDoes = k => twDoesC[k] || (twDoesC[k] = [...new Set(twHere(k))].map(a => ACTS[a].n)), twBest = k => TWPLAN[k].split(',').filter(a => ACTS[a]).slice(0, 5).map(a => ACTS[a].n), twHere = k => { const m = `; ${TWMORE[k] || ''}; ${twDay(k)?.add || ''}; ${k === 'oyster' ? 'dinetab 1;' : ''}${LOTS[k]}`, l = []; for (const t in OBJ) if (new RegExp(`['; ]${t} \\d`).test(m)) l.push(...OBJ[t].acts.filter(a => ACTS[a]?.n)); return l; };
/** where to go, in groups: fifteen names in one ring are too many */
const townMenu = (q, kind) => { const it = k => ({ n: PLACES[k].n, ic: PLACES[k].ic, f: () => goOut(k, q, kind) }), l = Object.values(TOWNG).map(([n, ic, ks]) => ({ n, ic, sub: ks.split(',').filter(k => isOpen(k) && G.out?.pl !== k).map(it) })).filter(e => e.sub.length).map(e => e.sub.length === 1 ? e.sub[0] : e); return l; };

/* ---------- the map: nine more places outside the ring of houses ---------- */
Object.assign(SIGNS, {
  oyster: () => [...[0, 1].map(i => rot(Lt([[0, 0], [1.6, .25], [1.75, .5], [0, .75]], i ? 'cer:#f7e8dc' : 'cer:#d8b8a8', 0, 0, 0), i ? -.75 : Math.PI)).map((m, i) => (m.position.y = i ? 1.35 : 1, m.position.z = i ? -.7 : 0, m)), S(.42, 'cer:#fffaf5', 0, 1.35, .2)], thread: () => [rot(G3(C(1.5, .3, 'plas:#e8604c'), new THREE.Mesh(new THREE.TorusGeometry(1.4, .16, 8, 24).rotateX(Math.PI / 2), mm('plas:#c94a38')).translateY(.3), ...[[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]].map(([x, z]) => C(.2, .36, 'plas:#5b2a22', x, 0, z))), Math.PI / 2)].map(m => (m.position.y = 1.8, m)),
  baths: () => [new THREE.Mesh(new THREE.TorusGeometry(1.25, .42, 12, 24), mm('plas:#f7f3ea')).translateY(1.8), ...[0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.25, .45, 12, 8, .6), mm('plas:#e8604c')); m.rotation.z = i * Math.PI / 2; m.position.y = 1.8; return m; })], moth: () => [...[-1, 1].flatMap(s => [rot(S(1, 'fab:#c9a86a', s * .95, 2.2, 0, 1, .72, .1), 0, 0, s * .5), rot(S(.7, 'fab:#a9824a', s * .7, 1.2, 0, 1, .75, .1), 0, 0, -s * .5)]), S(.3, 'fab:#5b4632', 0, 1.8, 0, .8, 3, .8), S(.35, tGlow('lamp', '#ffb45a'), 0, 3, 0)],
  museum: () => [B(3, .35, 1.2, 'stone:#e8e0cf', 0, 0, 0), ...[-1.1, -.37, .37, 1.1].map(x => C(.2, 1.7, 'stone:#f3ecdc', x, .35, 0)), B(3, .3, 1.2, 'stone:#e8e0cf', 0, 2.05, 0), rot(C(1.75, 1, 'stone:#d8ccb2', 0, 0, 0, 1.75, 3), Math.PI / 2).translateZ(-2.35)].slice(0, 6), station: () => [B(1.5, 1.1, .9, 'plas:#2f5f4a', -.5, .5, 0), rot(C(.5, 1.7, 'plas:#2f5f4a', .1, 1.05, 0), 0, 0, -Math.PI / 2), C(.16, .7, 'metal:#d9b45a', 1.4, 1.5, 0, .28), B(1, .9, 1, 'plas:#3b7259', -.75, 1.6, 0), ...[-.8, .1, 1].flatMap(x => [-.5, .5].map(z => rot(C(.36, .12, 'metal:#2b2c30', x, .4, z), Math.PI / 2)))],
});
buildHook('pickSpot', (g, s) => { g(s); if (!tmap || !s.place) return; const c = tmap.card, l = twThere(s.k), r = c.querySelector('.row'), h = c.querySelectorAll('p')[1]; if (h && PLACES[s.k].h[1] - PLACES[s.k].h[0] > 23) h.textContent = twHours(s.k); const q = el('div', 'twcard', `${twSign(s.k)}<p class="hint">${twBest(s.k).map(t => `<span>${t}</span>`).join(' · ')}</p><small>${twAgo(s.k)}</small>`); if (l.length) q.append(el('div', 'tline', `<small>There now:</small>${faces(l, 6)}`)); c.insertBefore(q, r); });

buildHook('townGround', g => {
  const r = g(), P = (q, m, x, z) => { const o = new THREE.Mesh(q.rotateX(-Math.PI / 2), m); o.position.set(x, .02, z); o.receiveShadow = true; r.add(o); return o; }, pave = tm('path', () => 0), at = k => spotAt(Object.keys(PLACES).indexOf(k)); P(new THREE.RingGeometry(37, 38, 96), pave, 0, 0); for (const k of Object.keys(PLACES).slice(6)) { const s = at(k); P(new THREE.PlaneGeometry(.9, 4), pave, s.x * .88, s.z * .88).rotation.y = s.a; } for (let i = 0; i < 5; i++) { const a = (i + 1) / 6 * Math.PI * 2; if (i !== 2) P(new THREE.PlaneGeometry(1, 15), pave, Math.sin(a) * 30, Math.cos(a) * 30).rotation.y = a; }
  const l = at('lake'), w = stdMat({ color: '#3f8fa8', roughness: .12 }, { snow: false }); P(new THREE.CircleGeometry(4.6, 40), w, l.x * 1.13, l.z * 1.13).scale.x = 1.5; const t = at('station'), f = townParts.loco(0).clone(), c = townParts.wagon(0).clone(); for (const [m, d] of [[f, 2], [c, -1.6]]) { m.scale.setScalar(.42); m.position.set(t.x * 1.13 + Math.cos(t.a) * d, .05, t.z * 1.13 - Math.sin(t.a) * d); m.rotation.y = t.a; r.add(m); } return r;
});

SPORTY.hike = 1;
/* ---------- small things on the screen ---------- */
/** the plan of a family day, and what is on today, in the chip at the top */
buildHook('drawChip', g => { g(); const c = $('#event'), E = G?.event, P = E?.plan; if (!c || c.hidden || !G.out || c.querySelector('.twplan')) return; const D = twDay(G.out.pl), t = P ? Object.keys(P).map(k => `<span class="${P[k] ? 'ok' : ''}" title="${esc(ACTS[k].n)}">${ACTS[k].ic}</span>`).join('') : D && !E ? `<span title="${esc(twSay(`day-${G.out.pl}-${D.k}`))}">${D.ic}</span>` : ''; if (t) c.insertBefore(el('div', 'twplan', t), c.children[1] || null); });
/** the people who work in town are more than furniture */
buildHook('personMenu', (g, q, x, y) => {
  const p = selP(), S = q.svc && Object.values(TWSTAFF).flat().concat([TWAUTHOR]).find(S => S[0] === q.svc); if (!S || !p) return g(q, x, y); const n = G.tw?.reg?.[q.svc] || 0; pie(x, y, { n: cap(S[1]), pic: portrait(q) }, [
    { n: 'Have a word', ic: '💬', f: () => order({ n: 'Have a word', ic: '💬', gen: function* (a) { if (!(yield* goto(a, around(q), 2))) return; stopAll(q); a.face = angTo(a, q.x, q.z); q.face = angTo(q, a.x, a.z); yield* wait(a, 9, { pose: 'talk', r: { social: 1.6, fun: .4 } }); note(twSay(`word-${n > 5 ? 'old' : n > 2 ? 'known' : 'new'}`, { q: q.first, p: a.first }), S[6], a); twAll('reg', {})[q.svc] = n + .5; } }) },
    { n: `Leave a tip (${money(10)})`, ic: '🪙', f: () => order({ n: 'Leave a tip', ic: '🪙', gen: function* (a) { if (G.money < 10 || !(yield* goto(a, around(q), 2))) return; pay(-10); snd('coins', a); bubble(q, '😊'); reactPose(q, 'bow'); twAll('reg', {})[q.svc] = n + 1; if (twD() && q.svc === 'twwaiter') G.tw.din.q += .3; yield* wait(a, 2, { pose: 'reachout' }); } }) },
    { n: 'Who is this?', ic: '👀', f: () => note(`${q.first}, ${S[1]}`, '👤', q) }]);
});
/** presents from the bag, in the menu of the person who gets one */
buildHook('swayMenu', (g, p, q) => { const l = g(p, q); if (p.hh && p.bag?.length && big(p) && big(q)) l.push({ n: 'Give a present', ic: '🎁', sub: [...new Set(p.bag)].map(k => ({ n: up1(TWGIFTS[k][0]), ic: TWGIFTS[k][1], f: () => order(twGiveAct(q, k)) })) }); return l; });
