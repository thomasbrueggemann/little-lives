/* ============================================================
   The old school on the hill: an evening with the headteacher decides.
   Good food, tidy rooms and pleasant company fill the meter of G.event
   (k 'school'). Pupils carry priv: 1.
   ============================================================ */
EVENTS.school = { n: 'School visit', ic: '🏫', w: ['The visit was a disaster', 'A stiff visit', 'A decent visit. Decent is not enough', 'A very good visit', 'A splendid visit'] };
const HEAD = { names: ['Augusta', 'Cornelius'] };
/** one and the same person every time, who can also be met in the street */
function headTeacher() { let q = G.people.find(p => p.head); if (!q) { const g = pick(['f', 'm']); q = mkPerson({ g, age: 'elder', first: HEAD.names[+(g === 'm')], last: 'Wetherby', pers: [9, 5, 3, 2, 5], asp: 'knowledge', look: { top: 'suit', topc: 9, bottom: g === 'f' ? 'pencil skirt' : 'trousers', botc: 9, glasses: 1, hair: g === 'f' ? 'bun' : 'side part', hairc: 7 }, bio: 'Runs the old school on the hill. Notices dust.' }); q.head = 1; q.away = { k: 'off' }; initRun(q); G.people.push(q); } return q; }
const pupils = () => fam().filter(p => schoolAge(p) && !p.priv);
PHONE.school = { n: 'Invite the headteacher', ic: '🏫', ok: p => grown(p) && !G.out && !G.event && !G.school && hour() > 7 && hour() < 16 && !(G.schoolNo > day()) && pupils().length > 0 && atHome(headTeacher()), f: p => { G.school = { host: p.id, t: day() * 1440 + 17 * 60 }; note('The headteacher comes at five. Cook something good, tidy up and be charming', '🏫', p); } };
function schoolRules() {
  const S = G.school; if (!S) { const E = G.event; if (E?.k === 'school' && E.s >= 80) endEvent(); return; } if (G.out || G.trip) { if (G.t > S.t + 60) { G.school = null; G.schoolNo = day() + 2; note('The headteacher rang the bell, and nobody was at home', '🏫', null, 1); } return; }
  if (!carHere(S, S.t, '#4a3f63', CURB[0] - 3, 10)) return; const c = S._c, h = byId(S.host), q = headTeacher(); G.school = null; if (!h?.hh || G.event || !atHome(q) || !pupils().length) return;
  invite(q, 'has come to look at the family'); q.x = CURB[0] - 2.5; q.visit = G.t + 330; q.needs.hunger = 20; outOf(q, c); q._saw = []; startEvent('school', h, [q.id], 300); G.event.s = 20; ui('all');
}
/** the guest wants to eat, and to see every room */
function headAct(q) {
  const E = G.event; if (E?.k !== 'school' || !E.ids.includes(q.id)) return null; const saw = q._saw || (q._saw = []);
  if (G.food?.n > 0 && G.t < G.food.until && !E.fed) { const v = G.food.q; return { n: 'Eat', ic: '🍽️', key: 'eatserved', auto: true, gen: function* (a) { E.fed = 1; yield* grabFood(a); if (G.event !== E) return; score(clamp(v * 3.4, 4, 30)); bubble(a, v > 6 ? '🤩' : v > 3 ? '😋' : '😕'); } }; }
  const l = rooms.map((r, i) => i).filter(i => i && rooms[i] && !saw.includes(i)); if (!l.length || chance(.2)) return null; const r = pick(l), cs = []; for (let z = 0; z < ROWS; z++) for (let x = 0; x < LW; x++) if (roomOf[idx(x, z)] === r && walkable(x, z)) cs.push([x, z]); saw.push(r); if (!cs.length) return null;
  return { n: 'Look around', ic: '🔍', auto: true, gen: function* (a) {
    if (!(yield* goto(a, [pick(cs)]))) return; yield* wait(a, 7, { pose: 'think', tick: dt => { if (chance(dt * .2)) bubble(a, '🔍'); } }); if (G.event !== E) return;
    const here = L.objs.filter(o => roomOf[idx(o.x, o.z)] === r), mess = here.filter(o => o.type === 'dish' || o.type === 'puddle' || o.broken || (o.dirt || 0) > 50).length, v = clamp(roomScore(a.x, a.z) * .09, -8, 8) - Math.min(9, mess * 3); score(v); bubble(a, mess ? '🧹' : v > 3 ? '😍' : v > 0 ? '🙂' : '😒');
  } };
}
function schoolDone(E, l) {
  const h = byId(E.host), k = pupils(); if (!k.length) return; if (l < 3) { G.schoolNo = day() + 3; note('No place at the old school this time. In three days you may try again', '🏫', h, 1); return; }
  for (const p of k) { p.priv = 1; p.grade = Math.min(p.grade, 80); remember(p, '🏫', 'Got a place at the old school', 1); } for (const q of fam()) for (const p of k) if (big(q)) ev(q, 'private', p.id);
  note(`The old school on the hill takes ${k.map(p => p.first).join(' and ')}. It expects homework`, '🏫', h); snd('fanfare');
}
/** a day at the old school: more to learn, less patience */
function schoolDay(p) { if (!p.priv) return; learn(p, pick(['logic', 'charisma', 'creativity']), 30); if (p.grade < 40) { p.priv = 0; note(`The old school sends ${p.first} back to the ordinary one`, '🏫', p, 1); remember(p, '🏫', 'Had to leave the old school', 0); } }
WANTS.push(['private', q => `See ${q} get into the old school`, '🏫', 3000, { family: 3, fortune: 3, knowledge: 3 }, p => grown(p) ? names(kidsOf(p).filter(k => k.hh && schoolAge(k) && !k.priv)) : []]);
