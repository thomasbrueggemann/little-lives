/* ============================================================
   Matters of the heart: crushes and love, jealousy and fury that cools off
   by itself, and three days of waiting for a baby.
   In rel(a, b):  c  1 = a has a crush on b, 2 = a loves b
                  f  a is furious with b until this minute
   In a person:   preg { t0, t: due, by: other parent, k: known, sp: sick spells, lab: it has started }
   ============================================================ */
/** the feeling in front of a relationship in the list of people */
const heartWord = R => { const t = R.f > G.t ? '💢 Furious' : R.c > 1 ? '❤️ In love' : R.c ? '😍 Crush' : ''; return t && `<small>${t}</small>`; };
const isMad = (w, x) => !!x && (w.rel[x.id]?.f || 0) > G.t;
/** how high the score must stand for a to fall for b: tastes and character decide, so it may stay one-sided */
const crushAt = (a, b) => 70 - a.likes.filter(k => LIKES[k]?.[1](b)).length * 8 + (LIKES[a.dislike]?.[1](b) ? 12 : 0) - (a.asp === 'romance' ? 8 : 0);
/** after something tender: do they feel more than before? */
function hearts(a, b) {
  const up = []; for (const [x, y] of [[a, b], [b, a]]) { const R = rel(x, y), at = crushAt(x, y); if (!R.c && R.d >= at) R.c = 1; else if (R.c === 1 && R.l >= at - 8 && R.d > 45) R.c = 2; else continue; up.push([x, y, R.c]); }
  for (const [x, y, c] of up) { ev(x, c > 1 ? 'love' : 'crush', y.id); if (x.hh) remember(x, c > 1 ? '❤️' : '😍', c > 1 ? `In love with ${y.first}` : `Fell for ${y.first}`, 1); bubble(x, c > 1 ? '❤️' : '😍'); }
  if (!up.length || !(a.hh || b.hh)) return; snd('want'); const [x, y, c] = up[0]; if (up.length > 1 && up[1][2] === c) note(c > 1 ? `${x.first} and ${y.first} are in love` : `${x.first} and ${y.first} have fallen for each other`, c > 1 ? '❤️' : '😍', x); else for (const [x, y, c] of up) note(c > 1 ? `${x.first} is in love with ${y.first}` : `${x.first} has fallen for ${y.first}`, c > 1 ? '❤️' : '😍', x);
}
/** what the heart adds to acceptChance(p, q): q decides about p */
function heartSays(p, q, S) { const R = q.rel[p.id] || {}; return (isMad(q, p) ? S === SOCIAL.sorry ? -12 : -75 : 0) + (S.rom && R.c ? R.c * 8 : 0) + (S.status === 'engaged' ? R.c > 1 ? 20 : -20 : 0); }

/** how much a makes of something nice (v > 0) or nasty that happened with b; so two people may see it differently */
const takes = (a, b, v) => little(a) || little(b) ? 1 : v > 0 ? clamp(.92 + a.likes.filter(k => LIKES[k]?.[1](b)).length * .12 + (a.pers.nice - 5) * .025 - (LIKES[a.dislike]?.[1](b) ? .14 : 0), .7, 1.25) : clamp(1 - (a.pers.nice - 5) * .05, .75, 1.25);

/* ---------- fury ---------- */
SOCIAL.slap = { n: 'Slap', ic: '🖐️', cat: 'Mean', mean: 1, mad: 1, up: [-16, -6], dur: 5, b: ['💢', '🖐️'], pose: 'box' };
function fury(w, x, hours) { const R = rel(w, x); R.f = Math.max(R.f || 0, G.t + hours * 60 * (1.4 - w.pers.nice * .08)); w._mad = G.t; }
/** an apology that was accepted takes a night off the anger */
function calmDown(w, x) { const R = rel(w, x); if (R.f > G.t) R.f = Math.max(G.t + 1, R.f - 720); }
/** p and q were tender with each other: who saw it? */
function caught(p, q) {
  for (const w of present()) {
    if (w === p || w === q || w.ghost || w.svc || !big(w) || asleep(w) || dist(w, p) > 9 || roomAt(w.x, w.z) !== roomAt(p.x, p.z)) continue; const c = partnerOf(w) === p ? p : partnerOf(w) === q ? q : null, o = c === p ? q : p;
    if (!c) { const h = [p, q].find(x => w.rel[x.id]?.c && canRomance(w, x)); if (h && w._jeal !== day()) { w._jeal = day(); changeRel(w, h === p ? q : p, -14, -4); bubble(w, '💔'); } continue; }
    const known = isMad(w, c) && isMad(w, o), R = rel(w, c); changeRel(w, c, known ? -12 : -45, known ? -4 : -18); changeRel(w, o, known ? -8 : -30, known ? -2 : -10); bubble(w, '💔'); w._mad = G.t; if (known) continue;
    fury(w, c, R.s === 'married' ? 48 : 30); fury(w, o, 24); note(`${w.first} saw everything`, '💔', w, 1); ev(w, 'cheated', c.id); if (w.hh) remember(w, '💔', `Caught ${c.first} with ${o.first}`, 0); if (R.s !== 'married') breakUp(w, c);
    if (!w._hold && (G.opts.will || !w.hh)) { stopAll(w); enqueue(w, socialAct('slap', c, true)); }
  }
}
/** once an hour anger that has run out turns back into something better */
function coolOff() { for (const p of G.people) for (const i in p.rel) { const R = p.rel[i]; if (!R.f || R.f > G.t) continue; R.f = 0; const q = byId(+i); if (!q) continue; for (const r of [R, rel(q, p)]) { r.d = clamp(r.d + 18); r.l = clamp(r.l + 5); } if (p.hh || q.hh) note(`${p.first} is no longer furious with ${q.first}`, '🕊️', p); } }
/** at midnight: the lifetime score follows the daily one a little, and feelings nobody looks after fade */
function drift(p, id, R) { const v = clamp((R.d - R.l) * .05, -1.2, 1.2); if (v > 0 || !R.kin) R.l = clamp(R.l + v); if (R.c === 1 && R.d < 35) R.c = 0; if (R.c === 2 && R.l < 35) R.c = 0; }

/* ---------- waiting for a baby ---------- */
const BELLY = { hunger: 1.5, energy: 1.35, bladder: 1.5, comfort: 1.3 }, bellyOf = p => p.preg ? G.t - p.preg.t0 > 2700 ? 2 : G.t - p.preg.t0 > 1300 ? 1 : 0 : 0;
/** at home until the baby is here, on full pay */
const onLeave = p => !!p.preg && (bellyOf(p) > 0);
/** three days, and preferably not in the middle of the night */
function dueAt(t) { let d = t + 4320 + irnd(-120, 120); const h = (d / 60) % 24; if (h < 7 || h > 20.5) d += ((h < 7 ? 7 : 31) - h) * 60 + irnd(30, 240); return d; }
const expect = (m, f) => { m.preg = { t0: G.t, t: dueAt(G.t), by: f.id, sp: 0 }; };
function* wishBaby(p, q) {
  yield* doSocial(p, q, 'hug'); if (dist(p, q) > 2.5) return; if (rel(p, q).d < 40 || isMad(q, p)) { bubble(q, '🙅'); return; } if (p.preg || q.preg || G.stork) { note('There is already one on the way', '🍼', p); return; }
  const m = [p, q].find(x => x.g === 'f' && x.age === 'adult'), f = [p, q].find(x => x.g === 'm'); for (const x of [p, q]) bubble(x, m && f ? '❤️' : '👶'); burst(p.x, 1.8, p.z, 50, ['#ffd9e2', '#cfe8ff', '#ffffff'], { v: 1.3, up: 2 });
  if (m && f) { if (chance(f.age === 'elder' ? .5 : .8)) { expect(m, f); snd('want'); note(`${p.first} and ${q.first} wished for a baby. Something in the air says yes`, '🍼', p); } else { snd('no', p); note(`${p.first} and ${q.first} wished for a baby. Not this time`, '🍼', p); } return; }
  G.stork = { t: G.t + 1440 + rnd(0, 300), par: [p.id, q.id] }; snd('want'); note(`${p.first} and ${q.first} wrote to the stork. Expect a delivery tomorrow`, '🪽', p);
}
/** the same body in another size, without a jump */
function reshape(p) { const o = p._r; freshRig(p); if (o) for (const k of ['phase', 'cur', 'y', 'lay', 'tt', 'fNow']) if (o[k] !== undefined) p._r[k] = o[k]; if (o?.propName) setProp(p._r, o.propName); }
function bellyRules(p) {
  const B = p.preg; if (!B || p.away || p._dying) return; const s = bellyOf(p), idle = !p._hold && !p._busySoc && !p._rush && !asleep(p) && (!p._cur || p._cur.a.auto);
  if (!B.k && (G.t - B.t0 > 420 || B.sp) && !asleep(p)) { B.k = 1; note(`${p.first} is expecting a baby!`, '🍼', p); snd('fanfare'); for (const x of [p, byId(B.by)]) if (x?.hh) { remember(x, '🍼', 'A baby is on the way', 1); x.aspS = clamp(x.aspS + (x.asp === 'family' ? 25 : 5)); } }
  if (s !== (p.look.preg || 0)) { p.look.preg = s; if (p._r) reshape(p); if (s === 1) note(p.job && !p.job.pt ? `${p.first}’s belly is showing. From now on at home, on full pay` : `${p.first}’s belly is showing`, '🍼', p); }
  if (s < 2 && B.sp < 5 && idle && hour() > 6 && hour() < 20 && G.t - (B.sick || B.t0) > 200 && chance(.012)) { B.sp++; B.sick = G.t; stopAll(p); enqueue(p, queasy()); }
  if (G.out || G.trip) return; if (!B.warn && B.t - G.t < 420 && !asleep(p)) { B.warn = 1; note(`${p.first} can feel it: the baby comes today`, '🍼', p); }
  if (G.t < B.t || p._hold) return; if (p._cur?.a.key !== 'labour') { stopAll(p); p._q = []; if (p._cur) return; enqueue(p, labour()); }
}
const queasy = () => ({ n: 'Feel sick', ic: '🤢', key: 'sick', auto: true, gen: function* (a) { bubble(a, '🤢'); const t = nearest(a, 'toilet'), l = t && freeSlot(a, t) >= 0 ? cellsAround(t) : null; if (l) yield* goto(a, l, 1); if (t && l) { const [x, z] = center(t); a.face = angTo(a, x, z); } yield* wait(a, 9, { pose: 'crouch', r: { hygiene: -2, hunger: -1.5, comfort: -1.5 }, tick: dt => { if (chance(dt * .3)) bubble(a, '🤢'); } }); } });
const labour = () => ({ n: 'Have the baby', ic: '👶', key: 'labour', lock: 1, auto: false, gen: function* (a) {
  if (!a.preg) return; if (!a.preg.lab) { a.preg.lab = 1; note('The baby is coming!', '👶', a); snd('alarm'); }
  for (const q of present()) if (q !== a && q.hh && big(q) && !q._hold && !q._busySoc && (!asleep(q) || q.id === a.preg.by)) { stopAll(q); enqueue(q, { n: 'Panic', ic: '😱', auto: true, gen: function* (b) { bubble(b, '😱'); yield* goto(b, around(a), 1); b.face = angTo(b, a.x, a.z); yield* wait(b, 24, { pose: b.pers.active > 5 ? 'flail' : 'cheer', until: () => !a.preg }); if (!a.preg) yield* wait(b, 6, { pose: 'cheer' }); } }); }
  for (let i = 0; i < 4; i++) yield* wait(a, 4, { pose: i % 2 ? 'cry' : 'flail', tick: dt => { if (chance(dt * .4)) bubble(a, pick(['💢', '😤', '💪', '🌊'])); } }); deliver(a); yield* wait(a, 6, { pose: 'cheer' });
} });
function deliver(p) {
  const B = p.preg; if (!B) return; p.preg = null; delete p.look.preg; if (p._r) reshape(p); const n = p.needs; n.energy = clamp(n.energy - 35); n.hunger = clamp(n.hunger - 25); n.bladder = Math.max(n.bladder, 30);
  if (chance(.1) && famNext() < 7) birth([p.id, B.by], 2); birth([p.id, B.by], 1); // its question comes to lie on top, so the first one is named first
}

/* ---------- the same behind closed doors ---------- */
function offBirth(a, b) {
  const k = mkPerson({ age: 'baby', last: a.last, look: mixLook(a, b, 'f'), parents: [a.id, b.id], hid: a.hid }); k.away = { k: 'off' }; initRun(k); G.people.push(k); for (const p of [a, b]) { setKin(p, k, 'child', 'parent'); for (const T of [rel(p, k), rel(k, p)]) { T.d = 60; T.l = 45; T.met = 1; } } for (const q of kidsOf(a)) if (q !== k) setKin(q, k, 'sibling');
  for (const q of fam()) if (a.parents.includes(q.id) || b.parents.includes(q.id)) { setKin(q, k, 'family'); rel(q, k).met = rel(k, q).met = 1; ev(q, 'grandchild'); remember(q, '👶', `Became a grandparent: ${k.first}`, 1); note(`${full(a)} and ${b.first} have a baby: ${k.first}`, '👶', q); } news(`${full(a)} and ${full(b)} have a baby, ${k.first}`, '👶');
}
/** bellies of the neighbours; families you have played wait for you */
function townBellies() { for (const p of towns()) { if (!p.preg || homeOf(p)?.played) continue; if (G.t < p.preg.t) { const s = bellyOf(p); if (s !== (p.look.preg || 0) && atHome(p)) { p.look.preg = s; dropRig(p._r); p._r = null; } continue; } const f = byId(p.preg.by); p.preg = null; delete p.look.preg; dropRig(p._r); p._r = null; if (membersOf(homeOf(p) || { id: -1 }).length < 8) offBirth(p, f || p); } }
