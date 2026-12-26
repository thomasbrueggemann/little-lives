/* ============================================================
   Looking after somebody with one choice, and nobody gets lost.
   p.care = { ids: [patients], at: { id: G.t of the last visit } } is a standing
   order: whoever has it looks in again and again until the patient is well, the
   order is taken back, or the helper's own needs come first.
   q.ill.bed = 1: stays in bed until better; q.ill.carer = who was asked.
   The single actions are in 6h-ill.js, the menus in 8y-care.js.
   ============================================================ */
const nursSick = q => !!q && unwell(q) && !little(q);
const nursUrgent = p => Math.min(p.needs.hunger, p.needs.energy) < -30 || p.needs.bladder < -40;
const nursHas = (p, q) => !!p.care?.ids.includes(q.id);
const nursFor = q => G.people.find(p => nursHas(p, q));
const nursInBed = q => q._cur?.a.key === 'rest' || inBed(q);

/** p takes q on; p may be q */
function nursStart(p, q, quiet) {
  const c = p.care || (p.care = { ids: [], at: {} }); if (!c.ids.includes(q.id)) c.ids.push(q.id); delete c.at[q.id];
  if (p !== q) for (const o of G.people) if (o !== p && nursHas(o, q)) nursStop(o, q);
  q.ill.bed = 1; if (p !== q) q.ill.carer = p.id; if (q.hh && dueOut(q)) callSick(q);
  if (!quiet) { note(p === q ? `${p.first} is going to be a model patient, and the nurse as well` : `${p.first} is looking after ${q.first}, until further notice`, '💞', p); bubble(p, '💞'); }
  if (!p.away && !p._q.some(a => a.key === 'ill:care') && p._cur?.a.key !== 'ill:care') enqueue(p, nursAct(q.id)); ui('all');
}
/** take it back: q, or everybody */
function nursStop(p, q) {
  if (!p.care) return; const gone = q ? [q.id] : p.care.ids; const mine = a => a?.key === 'ill:care' && (!q || a.to === q.id);
  p._q = p._q.filter(a => !mine(a)); if (mine(p._cur?.a)) finish(p, true); p.care.ids = p.care.ids.filter(i => !gone.includes(i)); if (!p.care.ids.length) delete p.care; ui('all');
}
/** the patient may get up */
function nursUp(q) { if (!q.ill) return; delete q.ill.bed; delete q.ill.carer; for (const o of G.people) if (nursHas(o, q)) nursStop(o, q); if (q._cur?.a.key === 'rest') stopAll(q); ui('all'); }

/** one look in: bed, medicine, something warm, blanket, and a while beside the bed */
function* nursVisit(p, id) {
  const q = byId(id); if (!nursSick(q) || q.away || !p.care) { bubble(p, '💭'); return; } p.care.at[id] = G.t;
  const step = function* (k, gap) { if (nursSick(q) && !q.away && !nursUrgent(p) && sinceIll(q, k) > gap && NURSE[k].ok(p, q)) yield* NURSE[k].do(p, q); p._carry = null; };
  if (p !== q && !nursInBed(q) && !asleep(q)) { yield* step('bed', -1); for (let w = 0; w < 30 && !inBed(q) && q._cur?.a.key === 'rest'; w += yield) pose(p, 'idle'); }
  if (G.meds < 1 && nursSick(q) && q.ill.k !== 'hic' && PHONE.meds.ok(p)) PHONE.meds.f(p);
  yield* step('med', 480);
  if (under(q) || q.ill?.k === 'lungs') yield* step('temp', 420);
  yield* step('look', 1300);
  if (nursSick(q) && q.needs.hunger < 55 && !(G.food?.n > 0 && G.t < G.food.until) && NURSE.soup.ok(p, q) && sinceIll(q, 'soup') > 240) yield* step('soup', 240); else yield* step('tea', 220);
  if (p !== q && inBed(q)) yield* step('tuck', 300);
  if (p !== q && nursSick(q) && !q.away && !nursUrgent(p) && (yield* toBedside(p, q))) {
    yield* ownSpot(p); if (q.away) return; p.face = angTo(p, q.x, q.z); const kid = under(q);
    yield* wait(p, asleep(q) ? 8 : 30, { pose: 'read', prop: 'book', r: { fun: .15, social: .5 }, tick: dt => { q.needs.social = clamp(q.needs.social + .9 * dt); if (kid) q.needs.fun = clamp(q.needs.fun + .7 * dt); if (!asleep(q) && chance(dt * .08)) bubble(chance(.6) ? p : q, pick(kid ? ['📖', '🐉', '😊'] : ['📖', '😌', '💬'])); }, until: () => !nursSick(q) || q.away || nursUrgent(p) || dist(p, q) > 3 });
    if (nursSick(q)) nursedBy(p, q, 'sat', 0, 2, 1);
  }
  if (p !== q) bubble(p, '💞');
  if (p === q && nursSick(q) && !nursInBed(q)) { const o = sickbed(p); if (o) enqueue(p, objAct('rest', o, true)); bubble(p, '🛌'); }
}
const nursAct = id => { const q = byId(id); return { n: `Look after ${q?.first || ''}`, ic: '💞', who: q?.first, to: id, key: 'ill:care', save: ['lookafter', id], gen: p => nursVisit(p, id) }; };
RESUME.lookafter = (p, id, paid) => { if (paid) G.stock++; return nursHas(p, { id }) && nursSick(byId(id)) ? nursAct(id) : null; };
/** the portion for the soup has left the fridge: a game saved now gives it back and takes it again */
function nursPaid(p, q, v) { const a = p._cur?.a; if (!a) return; if (a.save?.[0] === 'lookafter') a.save = v ? ['lookafter', a.save[1], 1] : ['lookafter', a.save[1]]; else if (v) a.save = ['ill', 'soup', q.id, 1]; }

/** a friend from the lane, or whoever is here already */
function nursFriend(p) { return G.people.filter(q => !q.hh && !q.svc && !q.ghost && !q.head && grown(q) && (atHome(q) || !q.away && q.visit) && !unwell(q) && rel(p, q).met && rel(p, q).l > -5).sort((a, b) => rel(p, b).l - rel(p, a).l)[0]; }
function nursCall(p, q) {
  if (atHome(q)) invite(q, `comes to look after ${p.first}`); q.visit = G.t + 420; if (p.ill) p.ill.asked = day(); nursStart(q, p, 1); if (p.ill) p.ill.carer = q.id; note(`${q.first} is coming to look after ${p.first}, with a face like a district nurse`, '💞', p); ui('all');
}

/** once a minute: who has to look in, whose visit is over */
function nursRules() {
  const h = hour(), night = h < 6.5 || h > 22.6;
  for (const q of G.people) {
    const I = q.ill; if (!I?.bed || !q.hh) continue; if (q.hh && !q.away && !G.out && dueOut(q) && I.dec !== day()) callSick(q);
    const c = I.carer && byId(I.carer); if (c && !c.hh && atHome(c) && h > 9 && h < 17 && I.asked !== day() && nursSick(q) && sev(q) > .2 && !q.away && !G.out) nursCall(q, c);
  }
  for (const p of G.people) {
    const c = p.care; if (!c) continue; c.ids = c.ids.filter(i => byId(i)?.ill); if (!c.ids.length) { delete p.care; if (!p.hh && p.visit) p.visit = Math.min(p.visit, G.t + 20); continue; }
    if (p.away || G.out || p._hold || asleep(p) && p._cur && !p._cur.a.auto) continue; const l = c.ids.map(byId).filter(q => nursSick(q) && !q.away); if (!l.length) continue;
    if (!p.hh && p.visit && h > 8 && h < 21.5) p.visit = Math.max(p.visit, G.t + 45);
    if (unwell(p) && !l.includes(p) && sev(p) > .5) continue;
    if (p._cur && !p._cur.a.auto || p._q.some(a => !a.auto) || nursUrgent(p) || p.hh && dueSoon(p) || asleep(p) && !(l.some(q => q !== p && under(q) && sev(q) > .6) && p.needs.energy > 20)) continue;
    const q = l.sort((a, b) => sev(b) - sev(a)).find(q => { const t = G.t - (c.at[q.id] ?? -9999); if (night) return t > 240 && sev(q) > .65; if (p === q) return t > 240; return t > 110 || t > 45 && (!nursInBed(q) && !asleep(q) || q.needs.hunger < 0); });
    if (q) enqueue(p, nursAct(q.id));
  }
}
/* the patient stays put, and comes back after whatever forced them up */
{ const f = oddAct; oddAct = function (p) {
  const I = p.ill; if (I?.bed && unwell(p) && big(p) && p.hh && !G.out && !p.brk) {
    if (sev(p) < .12 || I.k === 'hic') delete I.bed; else {
      if (p.needs.bladder < -15) { const t = nearest(p, 'toilet'); if (t && ACTS.pee.ok(p, t)) return objAct('pee', t, true); }
      else if (p.needs.hunger > -25) { const o = sickbed(p); if (o) return objAct('rest', o, true); }
    }
  }
  return f(p);
}; }
{ const g = ACTS.rest.gen; ACTS.rest.gen = function* (p, o, ...a) { if (p.ill && p._cur && !p._cur.a.auto) p.ill.bed = 1; yield* g(p, o, ...a); }; }
{ const f = everyMinute; everyMinute = function () { f(); nursRules(); kinGuard(); }; }

/* ---------- nobody disappears ----------
   Everybody leaves the family for a reason that leaves a mark: the tree (died),
   far (gone abroad), or _left set by the ways of moving out. Whoever goes
   without one is fetched back, and so is whoever is away with no way home. */
let kinSeen = null, kinOf = null, kinHome = 0;
const kinLeft = q => { q._left = 1; };
{ const f = moveOut; moveOut = function (ids) { const h = f(ids); if (h) ids.map(byId).forEach(q => q && !q.hh && kinLeft(q)); return h; }; }
{ const f = takeAway; takeAway = function (kids) { kids.forEach(kinLeft); return f(kids); }; }
{ const f = homecoming; homecoming = function (how) { const l = fam(); f(how); l.forEach(q => !q.hh && kinLeft(q)); }; }
function kinBack(q, why) {
  q.hh = true; q.hid = G.home; delete q.far; q.visit = null; q._stuck = 0; if (!G.people.includes(q)) G.people.push(q); if (!q._r) freshRig(q); q._q = []; finish(q, true); release(q);
  if (G.out) q.away = { k: 'home' }; else { q.away = null; toKerb(q); if (little(q)) { const c = insideCell(); q.x = c[0] + .5; q.z = c[1] + .5; if (q.age === 'baby') lieAt(q, q.x, q.z, 0, 0); } }
  (window.T ? console.error : console.warn)(`family guard: ${q.first} (${q.id}) ${why}, day ${day() + 1} ${hour().toFixed(1)}h`); note(`${q.first} is back. For a while nobody could say where`, '🧭', q); ui('all');
}
function kinGuard() {
  if (kinOf !== G || kinHome !== G.home) { kinOf = G; kinHome = G.home; kinSeen = null; }
  const now = fam(); if (kinSeen) for (const [id, q] of kinSeen) if (!now.some(p => p.id === id) && !G.tree[id] && !q.far && !q._left && !q.ghost) kinBack(q, 'had left the family without a reason');
  kinSeen = new Map(fam().map(p => [p.id, p]));
  for (const p of kinSeen.values()) {
    delete p._left; const a = p.away; const lost = a && a.k !== 'car' && !a.car && !((a.k === 'home' || a.k === 'lost') && G.out) && !(a.until && G.t < a.until + 900);
    p._stuck = lost ? (p._stuck || 0) + 1 : 0; if (p._stuck > 45) kinBack(p, `was away (${a.k}) with no way back`);
  }
}
