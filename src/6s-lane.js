/* ============================================================
   The lane without us: what the people nobody plays do with each other,
   day after day, and why. Texts stand in 0c-de-lane.js under "#: ~key";
   the English half of those lines is what the game shows (laneTx).

   G.lv   log  what happened        [{ d, ic, t, a: ids, k }], 60 at most
          tie  what two have        { 'id:id': { k: pals feud steady engaged married affair hurt, d: since, c: cause } }
          plan what comes today     [[hour, kind, id, id, more]], drawn up at midnight; most of it can be seen (8o-lane.js)
          gos  rumours              { i, k, a: ids, d, w: whom they mix it up with, kn: { id: [how far from the truth 0-2, from whom] } }
          gone who left, and why    { n, d, t }   (the rest is explained in 6t-lane.js)
   home   lv   { w: wish, d: since, n: how often tried }, hol: back from the holiday on this day
   person idle without work until this day
   Households whose written story has not begun yet, and everybody who is busy
   with one, are left alone: they chat, and nothing in their lives changes.
   ============================================================ */
let laneBookC = null;
function laneBook() {
  if (laneBookC) return laneBookC; const B = laneBookC = {};
  for (const bl of DE_MORE.find(t => t.includes('\n#: ~')).split('\n#: ~').slice(1)) { const [h, ...ls] = bl.split('\n'), l = B[h.trim()] = []; for (const s of ls) { const i = s.indexOf(' = '); if (i < 0 || s[0] === '#') break; l.push(s.slice(0, i)); } }
  return B;
}
/** {p} is a first name, with long the whole one; {p2} is always short */
const laneFill = (t, v, long) => t.replace(/\{(\w)(\d?)\}/g, (m, c, n) => v[c]?.first ? long && !n ? full(v[c]) : v[c].first : v[c] ?? m), laneSaid = {}, laneTx = (k, v = {}, i, long) => { const l = laneBook()[k]; return l?.length ? laneFill(i == null ? laneSaid[k] = pick(l.length > 1 ? l.filter(t => t !== laneSaid[k]) : l) : l[i % l.length], v, long) : ''; };
const laneState = () => G.lv || (G.lv = { log: [], tie: {}, plan: [], gos: [], ears: [], gone: [], n: 1, next: G.t + 1500, seen: {} });
const laneTwo = k => k.split(':').map(i => byId(+i)), laneKey = (a, b) => a.id < b.id ? a.id + ':' + b.id : b.id + ':' + a.id, laneTie = (a, b) => laneState().tie[laneKey(a, b)], laneBond = (a, b, k, c) => { const o = laneTie(a, b); if (k) laneState().tie[laneKey(a, b)] = { k, d: day(), c: c || o?.c }; else delete laneState().tie[laneKey(a, b)]; };
/** all ties of p: [other, tie] */
const laneTies = p => Object.entries(laneState().tie).flatMap(([k, T]) => { const l = k.split(':').map(Number), i = l.indexOf(p.id), q = i >= 0 && byId(l[1 - i]); return q ? [[q, T]] : []; });
const laneLives = p => { const h = homeOf(p); return !!h && !h.played && h.id !== G.home && atHome(p); }, laneHomes = () => G.homes.filter(h => h.id !== G.home && !h.played && membersOf(h).length);
const laneDraw = (l, w) => { let s = 0; const W = l.map(x => { const v = Math.max(0, w(x)); s += v; return v; }); if (!s) return null; s *= Math.random(); return l[W.findIndex(v => (s -= v) < 0)] || null; };
/** who is in the middle of a story and must not be moved */
let laneHushT = -1, laneHushS = null;
function laneHush() {
  if (laneHushT === G.t && laneHushS) return laneHushS; const s = new Set(), C = G.cast || {}; laneHushT = G.t; laneHushS = s;
  for (const P of [G.plot, ...G.homes.map(h => h.id !== G.home && h.st?.plot)]) for (const x of P?.on || []) x.who.forEach(i => s.add(i));
  for (const h of G.homes) if (h.wait > day() && !h.played) membersOf(h).forEach(p => s.add(p.id));
  if (G.myst && !G.myst.end) for (const n of ['Otto', 'Odile']) if (C[n]) s.add(C[n]);
  const own = ownTale(); if (own && G.plot.done[own] == null && day() < 60) for (const [a, b] of TIES) { const p = byId(C[a]), q = byId(C[b]); if (p?.hh) q && s.add(q.id); else if (q?.hh && p) s.add(p.id); } return s;
}
const laneSoft = p => laneHush().has(p.id);
const LANEIC = { stay: '🧸', pals: '🤝', kids: '🛖', feud: '⚡', fall: '⚡', peace: '🕊️', couple: '💞', row: '🥣', engaged: '💍', wed: '💒', split: '💔', apart: '📦', found: '🕵️', mend: '🩹', jobless: '📉', newjob: '💼', soup: '🍲', hol: '🧳', back: '🐚', plants: '🪴', car: '🚙', house: '🏠', learn: '🎓', cup: '🏆', leave: '🚚', came: '🚚', crush: '😍', baby: '👶', giveup: '🍂', wish: '🌠', old: '📷', band: '🎸', lend: '🪜' };
/** something has happened. loud: it is in the news; otherwise only those who ask hear of it */
function laneTell(k, who, v = {}, loud = 1) {
  const S = laneState(), [p, q, r] = who, h = p && homeOf(p), one = h && k + ' one', t = laneTx(laneBook()[one] && membersOf(h).length < 2 ? one : k, { p, q, r, f: h?.n, ...v }, null, 1); if (!t) return null; const e = { d: day() + 1, ic: LANEIC[k] || '🏘️', t, a: who.filter(Boolean).map(x => x.id), k };
  S.log.unshift(e); S.log.length = Math.min(S.log.length, 60); if (loud) news(t, e.ic); return e;
}

/* ---------- what brings people together, and what does not. The number says how likely it is between these two ---------- */
const LANEGOOD = {
  ladder: (p, q) => 1 + (p.skills.mechanical + q.skills.mechanical) / 3, soup: (p, q) => (p.skills.cooking + q.skills.cooking) / 3, cards: (p, q) => (p.pers.playful + q.pers.playful - 8) / 2, music: (p, q) => (p.skills.creativity + q.skills.creativity) / 3, garden: (p, q) => (p.pers.neat + q.pers.neat - 8) / 3, chess: (p, q) => Math.min(p.skills.logic, q.skills.logic) - 1, jog: (p, q) => Math.min(p.pers.active, q.pers.active) - 5,
  quiet: (p, q) => 4 - Math.max(p.pers.outgoing, q.pers.outgoing), talk: (p, q) => Math.min(p.pers.outgoing, q.pers.outgoing) - 5, work: (p, q) => p.job && p.job.t === q.job?.t ? 6 : 0, knee: (p, q) => p.age === 'elder' && q.age === 'elder' ? 2.5 : 0, kids: (p, q) => grown(p) && grown(q) && kidsOf(p).some(k => !grown(k)) && kidsOf(q).some(k => !grown(k)) ? 3 : 0, bench: () => 1, rain: () => 1,
}, LANEKIDS = { sand: () => 2, hut: () => 2, snails: () => 2, song: (p, q) => p.age === 'teen' && q.age === 'teen' ? 4 : 0, bus: (p, q) => p.age === 'teen' && q.age === 'teen' ? 4 : 0, ball: (p, q) => Math.max(0, p.pers.active + q.pers.active - 9) / 2, lemon: () => 1.5 };
const LANEBAD = {
  hedge: (p, q) => Math.abs(p.pers.neat - q.pers.neat) / 2, bins: (p, q) => Math.abs(p.pers.neat - q.pers.neat) / 2, noise: (p, q) => Math.max(0, Math.abs(p.pers.playful - q.pers.playful) - 2) / 1.5, mower: (p, q) => Math.max(0, Math.abs(p.pers.active - q.pers.active) - 2) / 1.5, joke: (p, q) => Math.max(0, Math.abs(p.pers.playful - q.pers.playful) - 3), talk: (p, q) => Math.max(p.pers.outgoing - p.pers.nice, q.pers.outgoing - q.pers.nice, 0) / 1.5,
  parcel: () => 1, parking: () => 1, spoon: (p, q) => Math.max(p.skills.cooking, q.skills.cooking) / 3, move: (p, q) => Math.min(p.skills.logic, q.skills.logic) - 1, work: (p, q) => p.job && p.job.t === q.job?.t ? 4 : 0, borrow: () => 1.2, weather: (p, q) => 6 - Math.min(p.pers.nice, q.pers.nice) - 2,
}, LANEBADK = { ball: () => 2, marble: () => 2, tell: () => 1.5, side: () => 1.5, seat: (p, q) => p.age === 'teen' || q.age === 'teen' ? 2 : 0 };
const laneCause = (a, b, good) => { const T = grown(a) || grown(b) ? good ? LANEGOOD : LANEBAD : good ? LANEKIDS : LANEBADK; return laneDraw(Object.keys(T), k => T[k](a, b)) || (good ? 'bench' : 'parcel'); };
const laneWhy = (c, good) => c ? laneTx((good ? 'good ' : 'bad ') + c, {}, 0) : '';
const LANEUP = ['pals', 'steady', 'engaged', 'married', 'mend'];
/** the reason of a tie as a sentence */
const laneReason = T => T?.c ? laneWhy(T.c, LANEUP.includes(T.k)) : '';
const lanePals = p => laneTies(p).filter(([, T]) => T.k === 'pals').map(x => x[0]);
/** may these two become a couple, by their years? */
const laneYears = (a, b) => a.age === b.age ? Math.abs(a.days - b.days) < 13 : Math.abs((a.age === 'elder' ? 26 : 0) + a.days - (b.age === 'elder' ? 26 : 0) - b.days) < 11;
const laneMix = (a, b) => a.hid !== b.hid && (grown(a) === grown(b) ? a.age === b.age || grown(a) || Math.abs(STAGES.indexOf(a.age) - STAGES.indexOf(b.age)) < 2 : a.age === 'elder' && b.age === 'child' && a.pers.nice > 5);

/* ---------- two of them meet ---------- */
function laneMeet(a, b, push = 0) {
  if (!a || !b || !laneLives(a) || !laneLives(b)) return 0; const A = rel(a, b), B = rel(b, a), T = laneTie(a, b), soft = laneSoft(a) || laneSoft(b), f = (fancy(a, b) + fancy(b, a)) / 2;
  let v = 2.5 + f * 12 + rnd(-9, 9) + (a.pers.nice + b.pers.nice - 10) * .5 + (T?.k === 'pals' ? 6 : T?.k === 'feud' ? -8 : 0) + push - (unwell(a) || unwell(b) ? 2 : 0) - (a.idle || b.idle ? 2 : 0); if (soft) v = clamp(v, -4, 6) * .4;
  const good = v > 0, c = laneCause(a, b, good); feel(a, b, v, v * (grown(a) ? .55 : .8)); laneWhisper(a, b); if (soft) return v; const lo = Math.min(A.d, B.d), hi = Math.max(A.d, B.d), both = [a, b];
  if (T?.k === 'feud') { if (lo > -8) lanePeace(a, b, c); return v; }
  if (hi < -20 && !A.kin && !A.s && T?.k !== 'affair') { laneBond(a, b, 'feud', c); laneTell('feud', both, { t: laneWhy(c) }); laneRumour('feud', both); return v; }
  if (good) laneHeart(a, b, c); if (lo > 26 && A.l + B.l > 24 && !laneTie(a, b) && !A.kin && !A.s && lanePals(a).length < 3 && lanePals(b).length < 3) { laneBond(a, b, 'pals', c); laneTell(grown(a) || grown(b) ? 'pals' : 'kids', both, { t: laneWhy(c, 1) }); }
  if (T?.k === 'pals' && hi < -4) laneBond(a, b); return v;
}
function lanePeace(a, b, c, by) { laneBond(a, b); feel(a, b, 14, 6); laneTell('peace', [a, b, by], { t: laneTx(by ? 'peace by' : 'peace how', { p: a, q: b, r: by }) }); }
/** the people of the written stories do not die before somebody has opened them, so in old age they stand still */
const laneOurs = p => NEIGHBOURS.some(n => n.first === p.first && n.last === p.last), laneStays = p => p.age === 'elder' && laneOurs(p);
const laneFree = p => !partnerOf(p) && grown(p) && !p.svc && !(p.lvd > day() - 14), laneLate = p => p.age === 'elder' && (laneStays(p) ? p.lvd > day() - 60 : p.days > 6);
/** is there more to it? Whoever is spoken for thinks twice, and most think again */
function laneHeart(a, b, c) {
  if (!canRomance(a, b) || !laneYears(a, b) || laneLate(a) || laneLate(b)) return; const A = rel(a, b), B = rel(b, a); if (A.s) return;
  for (const [x, y, R] of [[a, b, A], [b, a, B]]) { const w = partnerOf(x), loyal = w && (rel(x, w).d > 12 || x.pers.nice > 4 || w.hh); if (!R.c && !loyal && R.d > 34 - fancy(x, y) * 26 && fancy(x, y) > .05 && chance(w ? .18 : x.age === 'elder' ? .2 : .5)) { R.c = 1; if (!w) laneRumour('crush', [x, y]); if (!laneState().log.some(e => e.k === 'crush' && e.a[0] === x.id && e.a[1] === y.id)) laneTell('crush', [x, y], {}, 0); } }
  if (!A.c || !B.c) return; const wa = partnerOf(a), wb = partnerOf(b); if (!wa && !wb) { if (chance(.7)) lanePair(a, b, c); return; }
  if (!laneTie(a, b) && !(wa?.hh || wb?.hh) && chance(.5)) { laneBond(a, b, 'affair', c); laneRumour('affair', [a, b]); }
}
function lanePair(a, b, c) { const A = rel(a, b), B = rel(b, a), old = laneTie(a, b); A.s = B.s = 'steady'; A.c = B.c = 1; feel(a, b, 18, 12); laneBond(a, b, 'steady', c); laneTell('couple', [a, b], { t: LANEKIDS[old?.c] ? laneTx('couple old') : laneWhy(c || old?.c || 'bench', 1) }); laneRumourEnd('crush', a, b); }

/* ---------- couples ---------- */
function laneCouples(folk) {
  const small = towns().filter(p => !grown(p) && homeOf(p)).length;
  for (const a of folk) { const b = partnerOf(a); if (!b || a.id > b.id || !folk.includes(b) || laneSoft(a) || laneSoft(b)) continue; const A = rel(a, b), B = rel(b, a), S = A.s, f = (fancy(a, b) + fancy(b, a)) / 2; let T = laneTie(a, b); if (!T || !['steady', 'engaged', 'married', 'hurt'].includes(T.k)) { laneBond(a, b, S); T = laneTie(a, b); }
    const n = day() - T.d, other = [a, b].some(p => laneTies(p).some(([, t]) => t.k === 'affair')); for (const R of [A, B]) { R.d = clamp(R.d + 5 + f * 5 - (other ? 6 : 0) - (T.k === 'hurt' ? -2 : 0)); R.l = clamp(R.l + 3.5 + f * 2 - (other ? 3 : 0)); }
    if (chance(.12 - f * .08 + (a.idle || b.idle ? .06 : 0))) laneState().plan.push([irnd(10, 20), 'row', a.id, b.id]); const v = (A.d + B.d) / 2;
    if (T.k === 'hurt') { if (v > 22) { laneBond(a, b, S, T.c); laneTell('mend', T.w === b.id ? [b, a] : [a, b]); } else if (v < -12 || n > 6 && chance(.12)) lanePart(a, b, 'affair'); continue; }
    if (S === 'steady' && n > 2 && v > 25 && chance(.26)) { A.s = B.s = 'engaged'; A.c = B.c = 2; laneBond(a, b, 'engaged'); laneTell('engaged', [a, b]); } else if (S === 'engaged' && n > 1 && chance(.4)) laneState().plan.push([irnd(12, 16), 'wed', a.id, b.id]);
    else if (v < (S === 'married' ? -14 : 2) && chance(.45)) lanePart(a, b, f < -.2 ? 'taste' : 'row'); else if (S !== 'married' && chance(.012)) lanePart(a, b, 'drift');
    else if (S === 'married' && a.hid === b.hid && membersOf(homeOf(a)).length < 6 && !membersOf(homeOf(a)).some(little) && a.days < 24 && b.days < 24 && a.age === 'adult' && b.age === 'adult' && small < 11 && G.people.length < 48 && v > 15 && chance((homeOf(a).lv?.w === 'child' ? .4 : .24) * (small < 6 ? 1.7 : small > 9 ? .4 : 1))) { const m = [a, b].find(p => p.g === 'f' && !p.preg); if (m && a.g !== b.g) { if (!a.preg && !b.preg) { expect(m, m === a ? b : a); laneRumour('baby', [m]); } } else if (a.g === b.g) offBirth(a, b); }
  }
}
/** who moves where when two marry: only the couple and the children who are not grown up, the others stay */
function laneWed(a, b) {
  const A = rel(a, b), B = rel(b, a); if (A.s !== 'engaged' || !canRomance(a, b) || !laneLives(a) || !laneLives(b)) return false; a.lvd = b.lvd = day(); A.s = B.s = 'married'; a.wed.push(b.id); b.wed.push(a.id); laneBond(a, b, 'married'); laneTell('wed', [a, b], { t: laneTx('wed how') }); feel(a, b, 20, 20);
  const ha = homeOf(a), hb = homeOf(b); if (ha === hb) return true; const kids = p => membersOf(homeOf(p)).filter(k => !grown(k) && k.parents.includes(p.id)), size = p => membersOf(homeOf(p)).length; let [x, y] = size(a) - kids(a).length > size(b) - kids(b).length ? [b, a] : [a, b]; // y moves in with x: whoever has fewer other people at home keeps the house
  const go = [y, ...kids(y)], hy = homeOf(y), left = membersOf(hy).filter(p => !go.includes(p)); if (left.length && !left.some(grown)) go.push(...left); const hx = homeOf(x); if (membersOf(hx).length + go.length > 8) { const both = [x, y, ...kids(x), ...kids(y)]; if (both.length > 8) return true; const h = addHome(x.last, both, { money: 2500 }); h.lv = null; } else { for (const p of go) p.hid = hx.id; if (!membersOf(hy).length) { hx.st.money += hy.st.money; G.homes = G.homes.filter(h => h !== hy); } }
  y.last = x.last; for (const k of kids(y)) if (k.parents.includes(y.id) && !k.parents.some(i => byId(i) && i !== y.id && i !== x.id)) k.last = x.last; G._kin = null; oneRoof(); return true;
}
function lanePart(a, b, why) {
  const A = rel(a, b), B = rel(b, a), was = A.s; a.lvd = b.lvd = day(); A.s = B.s = null; A.c = B.c = 0; for (const R of [A, B]) { R.d = clamp(Math.min(R.d, -10) - 8); R.l = clamp(R.l - 25); } laneBond(a, b, why === 'affair' ? 'feud' : null, why === 'affair' ? 'heart' : undefined); laneTell(was === 'married' ? 'apart' : 'split', [a, b], { t: laneTx('why ' + why) });
  if (was !== 'married' || a.hid !== b.hid) return; const m = membersOf(homeOf(a)), y = m.some(q => a.parents.includes(q.id)) ? b : m.some(q => b.parents.includes(q.id)) ? a : pick([a, b]), x = y === a ? b : a, kids = m.filter(k => !grown(k) && k.parents.includes(y.id) && (!k.parents.includes(x.id) || rel(k, y).l > rel(k, x).l + 5)); if (G.homes.length < 14) { const h = addHome(y.last, [y, ...kids], { money: Math.max(500, homeOf(x).st.money >> 1) }); h.k = pick(['studio', 'bungalow']); homeOf(x).st.money >>= 1; }
}
/** w has found out: by whom, and what now */
function laneFound(w, x, z, by) {
  laneBond(x, z); laneRumourEnd('affair', x, z); rel(x, z).c = rel(z, x).c = 0; laneBond(w, x, 'hurt', 'heart'); laneTie(w, x).w = w.id; const R = rel(w, x), Q = rel(w, z); R.d = clamp(R.d - 45); R.l = clamp(R.l - 15); R.f = Math.max(R.f || 0, G.t + 1440); rel(x, w).d = clamp(rel(x, w).d - 12); Q.d = clamp(Q.d - 50); Q.l = clamp(Q.l - 20); Q.met = rel(z, w).met = 1; rel(z, w).d = clamp(rel(z, w).d - 15); laneBond(w, z, 'feud', 'heart'); laneTell('found', [w, x, z], { t: by ? laneTx('found by', { r: by }) : laneTx('found how') });
  laneState().plan.push([irnd(Math.min(20, hour() + 1 | 0), 21), 'shout', w.id, x.id]);
}

/* ---------- work, money, wishes ---------- */
const laneTop = p => Object.keys(p.skills).sort((a, b) => p.skills[b] - p.skills[a])[0];
function laneWork(p) {
  if (p.age !== 'adult') p.idle = 0; if (p.age !== 'adult' || laneSoft(p)) return; if (p.idle) { if (day() < p.idle) return; const f = laneTies(p).filter(([q, T]) => T.k === 'pals' && q.job && !q.mate).map(x => x[0])[0]; p.idle = 0; p.job = f ? { t: f.job.t, level: Math.max(0, f.job.level - 3), perf: 20 } : null; if (!f) offJob(p); if (f) feel(p, f, 8, 5); laneTell('newjob', [p, f], { u: JOBS[p.job.t].t[p.job.level], t: f ? laneTx('job by', { q: f }) : laneTx('job how') }); return; }
  if (!p.job || p.mate) return; const lazy = 5 - p.pers.active, rude = 4 - p.pers.nice; if (!chance(.006 + Math.max(0, lazy) * .0015 + Math.max(0, rude) * .0015)) return; const c = lazy > 0 && chance(.5) ? 'late' : rude > 0 && chance(.6) ? 'cheek' : pick(['shut', 'robot']);
  const J = JOBS[p.job.t]; p.job = null; p.idle = day() + irnd(4, 9); laneTell('jobless', [p], { u: J.n, t: laneTx('job ' + c) }); laneRumour('jobless', [p]);
}
const laneS = p => { const q = partnerOf(p); return q ? rel(p, q).s : ''; };
/** what a household wants: may it be that? · is it done? · what it does for it today */
const LANEWISH = {
  car: { w: 2, if: (h, m) => h.st.money < 5000 && !h.car, ok: h => h.st.money > 5500 && (h.st.money -= 4200, h.car = irnd(0, 9), laneTell('car', [laneHead(h)]), 1) },
  house: { w: 2, if: (h, m) => m.length > 2 && ['studio', 'bungalow'].includes(h.k) && !h.lot, ok: (h, m) => h.st.money > 8500 && (h.st.money -= 6500, h.k = h.k === 'studio' || m.length < 4 ? 'bungalow' : 'cottage', laneTell('house', [laneHead(h)]), 1) },
  trip: { w: 1.4, if: h => !h.hol, ok: h => h.st.money > 2400 && chance(.3) && laneTrip(h) },
  child: { w: 2, if: (h, m) => m.length < 5 && m.some(p => p.age === 'adult' && p.days < 18 && laneS(p) === 'married' && partnerOf(p).hid === p.hid), ok: (h, m) => m.some(p => p.age === 'baby') },
  love: { w: 2.4, if: (h, m) => m.some(p => laneFree(p) && p.age === 'adult'), ok: (h, m) => m.some(p => ['steady', 'engaged'].includes(laneS(p))), do: (h, m) => { const p = m.find(p => laneFree(p) && p.age === 'adult'), q = p && laneDraw(towns().filter(q => laneLives(q) && laneFree(q) && canRomance(p, q) && laneYears(p, q)), q => Math.max(.05, fancy(p, q) + fancy(q, p) + .6 + (rel(p, q).d + rel(q, p).d) / 40)); if (q) laneAsk(h, 'flowers', p, q); } },
  peace: { w: 3, if: (h, m) => m.some(p => laneFeud(p)), ok: (h, m) => !m.some(p => laneFeud(p)), do: (h, m) => { const p = m.find(p => laneFeud(p)); if (p && p.pers.nice > 3) laneAsk(h, 'cake', p, laneFeud(p)); } },
  friend: { w: 2, if: (h, m) => m.some(big) && !m.some(p => laneTies(p).some(([, T]) => T.k === 'pals')), ok: (h, m) => m.some(p => laneTies(p).some(([, T]) => T.k === 'pals')), do: (h, m) => { const p = laneDraw(m.filter(big), p => p.pers.outgoing + 1), q = p && laneDraw(towns().filter(q => laneLives(q) && laneMix(p, q)), q => 1.2 + fancy(p, q) + fancy(q, p) + Math.max(0, rel(p, q).d) / 15); if (q) laneAsk(h, 'chat', p, q); } },
  cup: { w: 1.2, if: (h, m) => m.some(big), ok: h => h.lv.won, do: (h, m) => { const p = pick(m.filter(big)); if (p) { const s = laneTop(p); p.skills[s] = Math.min(10, p.skills[s] + .15); } } },
  work: { w: 4, if: (h, m) => m.some(p => p.idle), ok: (h, m) => !m.some(p => p.idle) },
  learn: { w: 1.3, if: (h, m) => m.some(big), ok: (h, m) => { const p = m.find(p => p.id === h.lv.p); return p && h.lv.s && p.skills[h.lv.s] >= h.lv.g && (laneTell('learn', [p], { t: laneTx('learn ' + h.lv.s) }, p.skills[h.lv.s] > 5 ? 1 : 0), 1); }, do: (h, m) => { const V = h.lv; let p = byId(V.p); if (!p || p.hid !== h.id) { p = pick(m.filter(big)); if (!p) return; V.p = p.id; V.s = pick(Object.keys(SKILLS)); V.g = Math.min(10, Math.floor(p.skills[V.s]) + 3); } p.skills[V.s] = Math.min(10, p.skills[V.s] + .28); } },
};
const laneHead = h => { const m = membersOf(h); return m.find(grown) || m[0]; }, laneFeud = p => laneTies(p).find(([q, T]) => T.k === 'feud' && laneLives(q))?.[0];
/** somebody sets out for somebody, for a reason */
const laneAsk = (h, k, p, q) => { if (laneSoft(p) || !chance(k === 'cake' ? .45 : .75)) return; h.lv.n = (h.lv.n || 0) + 1; laneState().plan.push([irnd(9, 19), k, p.id, q.id]); };
const LANECALM = { car: 1, cup: 1, learn: 1 };
function laneWishes() {
  for (const h of laneHomes()) {
    if (h.hol) continue; const m = membersOf(h), calm = !(h.wait > day()); // before their story begins they may wish for things, not for people
    if (!m.some(grown)) continue; let V = h.lv; if (V?.w && LANEWISH[V.w]) { const W = LANEWISH[V.w]; if (W.ok(h, m)) { h.lv = { w: '', d: day(), last: V.w }; continue; } if (day() - V.d > 26 && chance(.2)) { if (chance(.4)) laneTell('giveup', [laneHead(h)], { t: laneTx('wish ' + V.w) }, 0); h.lv = { w: '', d: day(), last: V.w }; continue; } if (LANECALM[V.w] || !m.some(p => laneSoft(p))) W.do?.(h, m); continue; }
    if (V && day() - V.d < 3) continue; const k = laneDraw(Object.keys(LANEWISH), k => k !== V?.last && (calm || LANECALM[k]) && LANEWISH[k].if(h, m) ? LANEWISH[k].w : 0); if (k) h.lv = { w: k, d: day() };
  }
}
/** the whole house goes away for some days. The flowers are somebody else's problem */
function laneTrip(h) {
  const m = membersOf(h); if (m.some(p => !atHome(p) || laneSoft(p) || p.preg || unwell(p)) || laneHomes().filter(h => h.hol).length) return 0; h.st.money -= 1300; h.hol = day() + irnd(3, 6); for (const p of m) p.away = { k: 'hol' }; const p = laneHead(h), n = irnd(0, laneBook().places.length - 1), f = m.flatMap(p => laneTies(p)).find(([q, T]) => T.k === 'pals' && laneLives(q) && grown(q))?.[0]; h.lv = { ...h.lv, pl: n, f: f?.id }; laneTell('hol', [p], { t: laneTx('places', {}, n) }); return 1;
}
function laneBack() {
  for (const h of G.homes) { if (!h.hol || h.hol > day() && !h.played && h.id !== G.home) continue; delete h.hol; const m = membersOf(h), S = laneState(); for (const p of m) if (p.away?.k === 'hol') { p.away = { k: 'off' }; p.needs.fun = 60; } if (h.played || h.id === G.home || !m.length) continue; const p = laneHead(h), f = byId(h.lv?.f); laneTell('back', [p], { t: laneTx('back how') }, 0);
    if (f && laneLives(f)) { const ok = chance(.3 + f.pers.neat * .07); laneTell(ok ? 'plants' : 'plants no', [f, p]); feel(f, p, ok ? 9 : -13, ok ? 6 : -5); if (!ok && !laneSoft(f) && !laneSoft(p) && Math.max(rel(f, p).d, rel(p, f).d) < 8) laneBond(f, p); } h.lv = h.lv?.w === 'trip' ? { w: '', d: day(), last: 'trip' } : h.lv; }
}
const LANECUP = [['cake', 'cooking'], ['sun', 'cleaning'], ['vase', 'creativity'], ['chess', 'logic'], ['kart', 'mechanical'], ['stairs', 'body'], ['speech', 'charisma']];
const laneCup = () => LANECUP[Math.floor((day() + 1) / 7) % LANECUP.length];
/** Saturday, three o'clock: a prize, one winner, and one who sees it differently */
function laneContest() {
  const S = laneState(), [k, s] = laneCup(), l = towns().filter(p => laneLives(p) && big(p)).map(p => [p.skills[s] + rnd(3) + (homeOf(p).lv?.w === 'cup' ? 1 : 0), p]).sort((a, b) => b[0] - a[0]), me = byId(S.cup); S.cup = 0; if (l.length < 2) return; const mine = me?.hh && !me.away ? me.skills[s] + rnd(3) + .8 : -1;
  if (mine > l[0][0]) { const v = 120; pay(v); laneTell('cup', [me, l[0][1]], { t: laneTx('cup ' + k), $: money(v) }); remember(me, '🏆', laneTx('cup ' + k), 1); me.aspS = clamp(me.aspS + 20); laneRep(k === 'cake' ? 'cook' : 'famous', 25, 'cup'); note(`${me.first} has won. There is a cup, and ${money(v)}`, '🏆', me); snd('fanfare'); return; }
  const [a, b] = [l[0][1], mine > l[1][0] ? me : l[1][1]]; laneTell('cup', [a, b], { t: laneTx('cup ' + k) }); if (homeOf(a).lv) homeOf(a).lv.won = 1; if (mine >= 0) { note(mine > l[1][0] ? `${me.first} came second. ${a.first} won, by a crumb` : `${me.first} took part. ${a.first} won`, '🥈', me); me.needs.fun = clamp(me.needs.fun + 15); return; } if (b.pers.nice < 7 && chance(.5) && b.hid !== a.hid && !laneSoft(a) && !laneSoft(b)) { feel(a, b, -14, -5); if (!laneTie(a, b) && Math.min(rel(a, b).d, rel(b, a).d) < -12) { laneBond(a, b, 'feud', 'cup'); laneTell('feud', [b, a], { t: laneWhy('cup') }); } }
}

/* ---------- coming and going ---------- */
function laneFlow() {
  const S = laneState(), D = day(), n = towns().filter(p => grown(p) && homeOf(p) && !homeOf(p).played && !laneStays(p)).length, all = towns().filter(p => homeOf(p)).length, H = laneHomes();
  if ((n > 13 || all > 27) && G.homes.length > 8 && !(S.left > D - 9)) {
    const mine = p => fam().some(q => kin(p, q) || rel(p, q).s || q.parents.includes(p.id) || p.parents.includes(q.id) || rel(q, p).c || rel(q, p).l > 65), l = H.filter(h => { const m = membersOf(h); return !h.wait && !h.hol && !(D < 90 && (h.tale || m.some(laneOurs))) && m.some(grown) && !m.some(p => laneSoft(p) || mine(p) || p.preg || p.mate || !atHome(p) || G.hearts.mail.some(x => x.a === p.id || x.b === p.id)); });
    const h = chance(.03 + Math.max(0, n - 13, all - 26) * .012 + (G.homes.length > 12 ? .08 : 0)) && laneDraw(l, h => 1 + membersOf(h).filter(p => laneFeud(p)).length * 2 + (membersOf(h).some(p => laneTies(p).some(([, T]) => T.k === 'pals')) ? 0 : 1.5) + (h.tale ? 0 : 1)); if (h) laneLeave(h);
  }
  if (all < 30 && G.homes.length < 14 && (n < 9 || all < 22 ? chance(.35) : n < 13 ? chance(.12) : G.homes.length < 9 ? chance(.12) : chance(.02))) { const m = laneCome(), p = m.find(grown); S.plan.push([irnd(9, 13), 'van', p.id, 0, 1]); laneTell('came', [p], { t: laneTx('came why') }, 0); }
  if (towns().filter(p => !grown(p) && homeOf(p)).length < 6 && chance(.1)) { const p = laneDraw(H.map(laneHead).filter(p => p?.age === 'elder' && !laneSoft(p) && laneLives(p) && membersOf(homeOf(p)).length < 4), p => p.pers.nice); if (p) { const k = laneKid(p.last, [p], pick(['child', 'child', 'teen']), p.hid, []); laneTell('stay', [p, k]); S.plan.push([irnd(9, 13), 'van', k.id, 0, 1]); } }
}
/** one more child in a house; without parents it is the grandchild */
function laneKid(last, l, age, hid, parents) { const k = mkPerson({ last, age, look: mixLook(l[0], l[1] || l[0], 'f'), parents, hid }); k.away = { k: 'off' }; k.bio = pick(BIOS); initRun(k); G.people.push(k); for (const p of l) { if (parents.length) setKin(p, k, 'child', 'parent'); else setKin(p, k, 'family'); for (const R of [rel(p, k), rel(k, p)]) { R.d = R.l = 55; R.met = 1; } } return k; }
/** new people. While there are few children on the lane, they bring some */
function laneCome() {
  const m = newcomers(), par = m.filter(grown), h = homeOf(m[0]); if (m[1]?.first === m[0].first) m[1].first = newName(m[1].g); if (m.some(p => !grown(p)) || towns().filter(p => !grown(p)).length > 5 || !chance(.75)) return m; const kids = [];
  for (let i = chance(.4) ? 2 : 1; i--;) { const k = laneKid(par[0].last, par, pick(['toddler', 'child', 'child', 'teen']), h.id, par.map(p => p.id)); for (const q of kids) setKin(q, k, 'sibling'); kids.push(k); }
  h.k = HOUSES[h.k] && m.length + kids.length > 3 && ['studio', 'bungalow'].includes(h.k) ? 'cottage' : h.k; oneRoof(); return [...m, ...kids];
}
function laneLeave(h) {
  const S = laneState(), m = membersOf(h), p = laneHead(h), f = m.map(p => laneFeud(p)).find(Boolean), c = f && chance(.7) ? 'feud' : pick(m.some(p => p.age === 'elder') ? ['sea', 'gran', 'quiet'] : ['sea', 'job', 'gran', 'quiet', 'inherit']), e = laneTell('leave', [p], { t: laneTx('leave ' + c, { q: f }), f: h.n }); S.left = day(); laneGone(p, laneTx('leave ' + c, { q: f }, 0), m.map(p => p.first).join(', ') + ' ' + h.n); S.van = [m.map(p => ({ first: p.first, last: p.last, g: p.g, age: p.age, look: p.look })), day()];
  const pal = fam().filter(q => m.some(p => rel(q, p).l > 25)).length; if (pal) S.card = [day() + irnd(6, 11), p.first, c]; for (const p of m) laneGo(p); G.homes = G.homes.filter(x => x !== h); if (e && pal) for (const q of fam()) if (big(q) && m.some(p => rel(q, p).d > 45)) remember(q, '🚚', `${p.first} moved away`, 0);
}
/** gone for good, but the family tree keeps whoever still has somebody here */
function laneGo(p) {
  const need = G.people.some(q => q !== p && q.hid !== p.hid && (q.parents.includes(p.id) || q.wed.includes(p.id) || p.parents.includes(q.id))); if (need) G.tree[p.id] = { id: p.id, first: p.first, last: p.last, g: p.g, age: p.age, look: p.look, parents: p.parents, wed: p.wed, born: p.born, died: day(), nice: p.pers.nice, how: 'left' };
  dropRig(p._r); if (p._cov) peopleG.remove(p._cov); G.people = G.people.filter(q => q !== p); for (const q of G.people) delete q.rel[p.id]; laneForget(p.id);
}
function laneForget(id) { const S = laneState(); for (const k in S.tie) if (k.split(':').includes(String(id))) delete S.tie[k]; S.gos = S.gos.filter(g => !g.a.includes(id)); for (const g of S.gos) { delete g.kn[id]; if (g.w === id) g.w = 0; } S.plan = S.plan.filter(x => x[2] !== id && x[3] !== id); }
listen('bury', (_, p) => { if (!G.lv) return; laneForget(p.id); if (!p.hh && !p.svc && homeOf(p)) laneGone(p, laneTx('died', {}, p.id)); });
const laneGone = (p, t, n) => { const l = laneState().gone; l.unshift({ n: n || full(p), d: day() + 1, t, i: p.id }); l.length = Math.min(l.length, 40); };

/* ---------- habits: what one can set one's watch by. [what, hour, day of the week or -1] ---------- */
const LANEHABIT = ['jog', 'mow', 'water', 'sweep', 'wash', 'step', 'lean', 'play', 'walk', 'ladder', 'post', 'paper'];
let laneHabT = -1, laneHab = {};
/** the most active runs, the tidiest mow and sweep, the old sit outside; every household has at most one of a kind */
function laneHabits() {
  if (laneHabT === day() + G.people.length * 1000) return laneHab; laneHabT = day() + G.people.length * 1000; laneHab = {}; const l = towns().filter(p => homeOf(p) && !homeOf(p).played && !little(p)), used = {}, give = (p, k, h, d = -1) => { if (p && !laneHab[p.id]) { laneHab[p.id] = [k, h, d]; used[k + p.hid] = 1; } }, top = f => [...l].filter(p => !laneHab[p.id]).sort((a, b) => f(b) - f(a) || a.id - b.id)[0], ad = p => p.age === 'adult' ? 1 : p.age === 'elder' ? .4 : -9;
  const run = top(p => p.pers.active * (p.age === 'adult' ? 1 : p.age === 'teen' ? .8 : 0)); if (run?.pers.active > 5) give(run, 'jog', 7); for (const p of l) if (p.age === 'elder' && p.pers.outgoing > 5) give(p, 'step', 10); for (const p of l) if (p.age === 'elder' && !used['sweep' + p.hid]) give(p, 'sweep', 9); for (const p of l) if (p.age === 'teen') give(p, 'lean', 18); for (const p of l) if (p.age === 'child') give(p, 'play', 15);
  for (const p of l.filter(p => ad(p) > 0 && !laneHab[p.id]).sort((a, b) => b.pers.neat - a.pers.neat)) { const m = partnerOf(p); if (m && !m.hh && m.hid === p.hid && !laneHab[m.id] && p.id % 2) { give(p, 'walk', 19); give(m, 'walk', 19); continue; } const k = [['mow', 11, 5], ['wash', 10, 0], ['water', 18], ['sweep', 9], ['step', 17], ['ladder', 14, 3]].find(([k], i) => !used[k + p.hid] && (i > 3 || p.pers.neat > 6 - i) && (k !== 'ladder' || p.skills.mechanical > 2)) || ['water', 18]; give(p, ...k); } return laneHab;
}
const laneHabit = p => laneHabits()[p.id];

/* ---------- midnight: what will come of today ---------- */
function laneDay() {
  const S = laneState(), D = day(); S.plan = []; laneHushS = null; laneBack(); for (const k in S.tie) { const l = laneTwo(k); if (l.some(p => !p)) delete S.tie[k]; else if (S.tie[k].k === 'affair' && (!l.some(p => partnerOf(p)) || rel(...l).s)) { delete S.tie[k]; laneRumourEnd('affair', ...l); } }
  laneHold(); const folk = towns().filter(laneLives), l = folk.filter(big); for (const p of l) laneWork(p); laneCouples(folk); laneWishes(); laneFlow();
  if (weekday() === 5) S.plan.push([15, 'cup', 0, 0]); const L2 = l.filter(laneLives), n = clamp(Math.round(L2.length * .42), 2, 10);
  for (let i = 0; i < n; i++) { const a = laneDraw(L2, p => 1 + p.pers.outgoing * .25), b = a && laneDraw(L2.filter(q => q !== a && laneMix(a, q)), q => .7 + Math.abs(rel(a, q).d) / 16 + (laneTie(a, q) ? 2 : 0) + (fancy(a, q) > .3 ? .7 : 0)); if (b) S.plan.push([irnd(9, 20), 'meet', a.id, b.id]); }
  for (const p of L2) if (unwell(p)) { const f = laneTies(p).find(([q, T]) => T.k === 'pals' && laneLives(q) && !unwell(q)); if (f && !(f[1].s > D - 9) && chance(.6)) { f[1].s = D; S.plan.push([irnd(10, 18), 'soup', f[0].id, p.id]); } }
  for (const [k, T] of Object.entries(S.tie)) if (T.k === 'affair') { const [x, z] = laneTwo(k), w = [x, z].map(p => [partnerOf(p), p]).find(e => e[0]); if (w && !w[0].hh && day() - T.d > 2 && chance(.05)) laneFound(w[0], w[1], w[1] === x ? z : x); }
  S.plan.sort((a, b) => a[0] - b[0]); S.gos = S.gos.filter(g => D - g.d < 16); if (S.card && D >= S.card[0]) { const [, n, c] = S.card; S.card = null; letterFrom(n, laneTx('card ' + c, { p: n })); } for (const k in G.rep) { G.rep[k] *= .95; if (G.rep[k] < 2) delete G.rep[k]; }
}
/** friends stay friends and quarrels stay quarrels, until something happens; a quarrel gets tired by itself */
function laneHold() {
  for (const [k, T] of Object.entries(laneState().tie)) { if (T.k !== 'pals' && T.k !== 'feud') continue; const [a, b] = laneTwo(k), n = day() - T.d, [d, l] = T.k === 'pals' ? [40, 34] : [Math.min(0, n * 1.7 - 46), -20]; for (const R of [rel(a, b), rel(b, a)]) { R.d = clamp(R.d + (d - R.d) * .22); R.l = clamp(R.l + (l - R.l) * .07); } if (T.k === 'pals' && n > 5 && chance(.007) && !laneSoft(a) && !laneSoft(b)) laneState().plan.push([irnd(10, 19), 'fall', a.id, b.id]); }
}
/** the hour has come for this entry of the plan */
function laneDo([, k, i, j]) {
  const S = laneState(), a = byId(i), b = byId(j); if (k === 'cup') return laneContest(); if (k === 'van' || !a || !b || !laneLives(a) || !laneLives(b)) return;
  if (k === 'meet' || k === 'chat') return laneMeet(a, b, k === 'chat' ? 5 : 0);
  if (k === 'fall') { const c = laneCause(a, b, 0); feel(a, b, -60, -30); laneBond(a, b, 'feud', c); laneTell('fall', [a, b], { t: laneWhy(c) }); laneRumour('feud', [a, b]); }
  if (k === 'flowers') { const v = laneMeet(a, b, 4 + fancy(b, a) * 8), R = rel(b, a); if (laneFree(a) && laneFree(b) && !rel(a, b).c && rel(a, b).d > 10 && fancy(a, b) > -.2) rel(a, b).c = 1; if (rel(a, b).c && !R.c && !laneSoft(b) && laneFree(b) && R.d > 18 && fancy(b, a) > -.1 && chance(.4)) R.c = 1; if (v > 0 && laneFree(a) && laneFree(b) && !laneSoft(a) && !laneSoft(b)) laneHeart(a, b); return v; }
  if (k === 'cake') { feel(a, b, 9 + b.pers.nice, 4); if (Math.min(rel(a, b).d, rel(b, a).d) > -18 && laneTie(a, b)?.k === 'feud') { lanePeace(a, b); return 1; } return laneTie(a, b)?.k === 'feud' ? 0 : 1; }
  if (k === 'soup') { feel(a, b, 9, 6); if (b.ill) b.ill.pts *= .7; laneTell('soup', [a, b], {}, chance(.5) ? 1 : 0); }
  if (k === 'row') { const c = laneCause(a, b, 0); feel(a, b, -9 - rnd(8), -2); if (chance(.35)) laneTell('row', [a, b], { t: laneTx('row why') }, chance(.4) ? 1 : 0); }
  if (k === 'wed') return laneWed(a, b);
}

/* ---------- rumours: they travel, and they change on the way ---------- */
function laneRumour(k, who, by) {
  const S = laneState(), G1 = S.gos; if (G1.some(g => g.k === k && g.a[0] === who[0]?.id)) return; const near = towns().filter(p => laneLives(p) && big(p) && !who.includes(p)), s = by || laneDraw(near, p => 1 + p.pers.outgoing + (who.some(w => w && rel(p, w).met) ? 3 : 0)); if (!s) return;
  G1.unshift({ i: S.n++, k, a: who.filter(Boolean).map(p => p.id), d: day(), kn: { [s.id]: [0, 0] } }); G1.length = Math.min(G1.length, 12);
}
const laneRumourEnd = (k, a, b) => { const S = laneState(); S.gos = S.gos.filter(g => !(g.k === k && g.a.includes(a.id) && (!b || g.a.includes(b.id)))); };
/** a and b talk, and one of them knows something */
function laneWhisper(a, b) {
  for (const g of [...laneState().gos]) for (const [p, q] of [[a, b], [b, a]]) {
    if (!g.kn[p.id] || g.kn[q.id] || g.a.includes(p.id) || !chance(.2 + p.pers.outgoing * .06 - p.pers.nice * .015)) continue;
    if (g.a.includes(q.id)) { if (g.k === 'crush' && g.a[1] === q.id && !laneSoft(q)) { const x = byId(g.a[0]), R = rel(q, x); if (laneFree(q) && laneFree(x) && fancy(q, x) > -.1 && canRomance(q, x) && laneYears(q, x) && chance(.6)) { R.c = 1; R.d = clamp(R.d + 12); laneHeart(q, x, 'talk'); } } continue; }
    if (g.k === 'affair' && !laneSoft(q)) { const x = g.a.map(byId).find(x => x && partnerOf(x) === q); if (x) { laneFound(q, x, byId(g.a.find(i => i !== x.id)), p); return; } }
    laneHand(g, p, q); break;
  }
}
/** p tells q. Now and then it grows a little on the way, and sometimes somebody mixes up the names */
function laneHand(g, p, q) { let n = g.kn[p.id][0]; if (n < 2 && chance(.3)) n++; if (n === 2 && !g.w) { const x = laneDraw(towns().filter(x => laneLives(x) && !g.a.includes(x.id) && x !== p && x !== q && x.age === byId(g.a[0])?.age), x => x.g === byId(g.a[0])?.g ? 3 : 1); if (x) g.w = x.id; else n = 1; } g.kn[q.id] = [n, p.id]; }
/** what q would say about it */
function laneTale(g, q) { const [n] = g.kn[q.id] || [0], [a, b] = g.a.map(info); if (!a) return ''; const wrong = n > 1 && g.w && byId(g.w); return laneTx(`g ${g.k} ${n > 0 ? 1 : 0}`, { p: wrong || a, q: b && b === wrong ? a : b, f: homeOf(a)?.n || G.fam }, g.i + n); }

listen('fillDefaults', () => { laneState(); });
buildHook('townDay', g => { g(); if (G.plot) laneDay(); });
listen('hourly', (_, H) => { const S = laneState(); if (!H) return; for (const x of S.plan.filter(x => x[0] <= H && !x[5])) { x[5] = 1; laneDo(x); } });
