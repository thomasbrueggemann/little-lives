/* ============================================================
   How it can end, and what stays: fires that spread, electric shocks,
   fright, ghosts who remember what happened to them, and the officer who
   comes when nobody looks after the children.
   In the family tree a person keeps: how  'age' | 'hunger' | 'fire' | 'shock' | 'fright'
   ============================================================ */

/* ---------- electricity ---------- */
/** a slip while repairing: the first shock of the day is a warning, unless somebody is worn out */
function zap(p) {
  const weak = p.zapD === day() || p.needs.energy < -50; p.zapD = day(); burst(p.x, 1.2, p.z, 50, ['#ffe14a', '#ffffff', '#9fe0ff'], { v: 1.4, up: 1.8, glow: 3, size: .05 });
  if (weak && p.hh && !G.out) { die(p, 'touched the wrong wire once too often', 'shock'); return; }
  note(`${p.first} got a small electric shock`, '⚡', p, 1); p.needs.hygiene = -60; p.needs.energy = clamp(p.needs.energy - 30); p.needs.comfort = clamp(p.needs.comfort - 30);
}

/* ---------- fire ---------- */
const burnable = o => { const d = OBJ[o.type]; return !o.fire && !o.broken && !o.out && !o._run && !d.layer && !d.stair && !['garden', 'bath'].includes(d.cat) && !['urn', 'puddle', 'dish', 'mailbox', 'cake', 'swag'].includes(o.type) && roomAt(o.x + .5, o.z + .5) > 0; };
/** the flames are out: p was in time, or nobody was */
function burnt(o, p) {
  o.fire = null; if (OBJ[o.type].acts?.includes('repair')) { o.broken = true; if (p) note('The fire is out. That thing needs a repair now', '🧯', p); return; }
  if (p) { note(`The fire is out, and the ${thing(o.type)} survived it`, '🧯', p); return; } for (const i of o._u || []) if (byId(i)) stopAll(byId(i)); removeObj(o); lotVer++; refreshRooms(); note(`Nothing is left of the ${thing(o.type)} but ashes`, '🔥', null, 1);
}
/** once a minute while something burns */
function burnRules() {
  const F = L.objs.filter(o => o.fire); if (!F.length) { for (const p of fam()) p._burn = 0; return; } const own = present().filter(p => p.hh && big(p));
  if (F.length < 4) for (const o of F) if (G.t - o.fire > 22 && chance(.035)) { const [x, z] = center(o), n = L.objs.filter(q => burnable(q) && Math.hypot(center(q)[0] - x, center(q)[1] - z) < 1.9 && roomAt(q.x + .5, q.z + .5) === roomAt(o.x + .5, o.z + .5))[0] || (chance(.3) ? L.objs.find(q => burnable(q) && lvl(q.z) === lvl(o.z) + 1 && Math.hypot(center(q)[0] - x, center(q)[1] - z - STOREY) < 1.6) : 0); if (n) { n.fire = G.t; note(`The fire has reached the ${thing(n.type)}`, '🔥', null, 1); snd('alarm'); break; } }
  const busy = present().filter(p => [p._cur?.a, ...p._q].some(a => a?.n === 'Put out the fire')).length; if (busy < F.length) { const p = own.filter(q => q.age !== 'child' && !asleep(q) && !q._hold && !q.brk && ![q._cur?.a, ...q._q].some(a => a?.n === 'Put out the fire'))[0], o = F[busy] || F[0]; if (p && G.opts.will) { stopAll(p); enqueue(p, { n: 'Put out the fire', ic: '🧯', auto: false, gen: q => extinguish(q, o) }); } }
  for (const p of own) {
    const o = F.find(o => { const [x, z] = center(o); return Math.hypot(p.x - x, p.z - z) < 1.35; }); if (!o) { p._burn = Math.max(0, (p._burn || 0) - .3); continue; } p._burn = (p._burn || 0) + 1; if (asleep(p) && p._burn > 4) stopAll(p);
    if (Math.round(p._burn) === 14) { p._burn += .6; p.needs.hygiene = Math.min(p.needs.hygiene, -70); p.needs.comfort = clamp(p.needs.comfort - 50); note(`${p.first} is getting burnt. Get away from the fire!`, '🔥', p, 1); snd('bad'); if (G.opts.will && !p._hold) { stopAll(p); enqueue(p, { n: 'Run outside', ic: '🏃', auto: false, gen: function* (a) { yield* goto(a, [doorCell().out], 1); yield* wait(a, 15, { pose: 'cry' }); } }); } }
    if (p._burn > 28) { p._burn = 0; die(p, 'did not get away from the fire', 'fire'); return; }
  }
}

/* ---------- ghosts: colour by cause, temper by character and by how the memorial is kept ---------- */
const SHADE = { age: ['#dbe8ff', .42], hunger: ['#cfe8c4', .24], fire: ['#ff8a4a', .5], shock: ['#ffe65a', .5], fright: ['#c08cff', .46] };
/** 0 at peace, 1 restless, 2 angry */
const temper = u => { const t = G.tree[u.who]; return clamp((t.how && t.how !== 'age' ? 1 : 0) + ((t.nice ?? 5) < 4 ? 1 : 0) - ((t.nice ?? 5) > 7 ? 1 : 0) + (day() - Math.max(u.seen ?? -99, t.died) > 4 ? 1 : 0) - (day() - (u.seen ?? -99) < 2 ? 1 : 0), 0, 2); };
/** what a ghost does in the house; each only once a night with a message */
const HAUNTS = {
  hunger: g => { const o = L.objs.find(o => isA(o, 'fridge')); return o && [cellsAround(o), () => { if (G.stock < 1) return; G.stock = Math.max(0, G.stock - irnd(1, 2)); bubble(g, '🍗'); snd('open', g); return `${g.first}’s ghost has been at the fridge`; }]; },
  fire: g => { const o = L.objs.find(o => isA(o, 'stove') && !o.broken); return o && [cellsAround(o), () => { const [x, z] = center(o); burst(x, 1.1, z, 40, ['#ff8a4a', '#ffd36b'], { v: .5, up: 1.4, g: -.3, glow: 2.6 }); if (g.mad < 2 || !chance(.3)) return; o.broken = true; return `${g.first}’s ghost blew out the ${thing(o.type)}`; }]; },
  shock: g => { const o = pick(L.objs.filter(o => ['tv', 'stereo', 'computer'].some(t => isA(o, t)) && !o.broken)); return o && [cellsAround(o), () => { const [x, z] = center(o); burst(x, 1, z, 40, ['#ffe65a', '#ffffff'], { v: 1, up: 1.4, glow: 3, size: .04 }); snd('zap'); if (g.mad > 1 && chance(.35)) { o.broken = true; return `${g.first}’s ghost shorted out the ${thing(o.type)}`; } o.on = G.t; if (isA(o, 'stereo')) o.music = 1; for (const q of present()) if (q.hh && big(q) && asleep(q) && dist(q, g) < 6 && roomAt(q.x, q.z) === roomAt(g.x, g.z)) stopAll(q); return `${g.first}’s ghost switched on the ${thing(o.type)}`; }]; },
  fright: g => { const q = pick(present().filter(q => q.hh && big(q) && asleep(q))); return q && [around(q), () => { if (dist(q, g) > 3 || !asleep(q)) return; bubble(g, '👻'); stopAll(q); return `${g.first}’s ghost woke ${q.first}`; }]; },
  age: g => { const o = pick(L.objs.filter(o => o.type === 'dish' || o.type === 'puddle')); return o && g.mad < 1 && [[[o.x, o.z], ...cellsAround(o)].filter(c => walkable(...c)), () => { if (!L.objs.includes(o)) return; removeObj(o); burst(o.x + .5, .8, o.z + .5, 20, ['#dbe8ff', '#ffffff'], { v: .4, up: .9, g: -.2, glow: 1.6 }); return `${g.first}’s ghost has been tidying up. Old habits`; }]; },
};
function haunting(g) { const H = HAUNTS[g.how] || HAUNTS.age, h = H(g); if (!h || !h[0].length) return null; return { n: 'Haunt', ic: '👻', auto: true, gen: function* (a) { if (!(yield* goto(a, h[0]))) return; a._pose = 'ghost'; yield* wait(a, 3); const t = h[1](); if (t && !a.told) { a.told = 1; note(t, '👻', a); } yield* wait(a, 4); } }; }
/** too much for a weak heart */
const scared = (q, g) => g.mad > 1 && !G.out && (q.age === 'elder' ? q._mood < 0 : grown(q) && q._mood < -40 && q.needs.energy < -40) && chance(.35);

/** somebody in another house died: children and close friends get a share */
function heirs(p) {
  const l = G.people.filter(q => q !== p && q.hh && big(q) && (q.parents.includes(p.id) || p.wed.includes(q.id) || p.rel[q.id]?.l > 55)), h = homeOf(p); if (!l.length) return; const v = Math.round(clamp((h?.st.money || 2000) * .5 / l.length, 200, 4000) / 50) * 50;
  for (const q of l) { pay(v); note(`${p.first} left ${q.first} ${money(v)}`, '📜', q); }
}

/* ---------- children nobody looks after ---------- */
const under = p => little(p) || p.age === 'child', minders = () => fam().filter(p => grown(p) || p.age === 'teen');
SVC.warden = {
  n: 'the child welfare officer', names: ['Hedda', 'Konrad'], look: { top: 'suit', topc: 9, bottom: 'trousers', botc: 9, glasses: 2 }, car: '#6a7486', max: 200, start: q => note(`${q.first} from child welfare is here, with a folder`, '📁', q),
  task: (q, c) => {
    const kids = fam().filter(p => under(p) && !p.away), bad = kids.filter(p => (p.negl || 0) > 240 || !minders().length); if (!kids.length || c.d.out) return;
    if (!bad.length) { c.d.out = 1; return { n: 'Look around', ic: '📁', gen: function* (h) { yield* goto(h, around(kids[0])); yield* wait(h, 12, { pose: 'read', prop: 'book' }); note('This time the officer only wrote things down', '📁', h); } }; }
    return { n: 'Take the children along', ic: '📁', gen: function* (h) { yield* goto(h, around(bad[0])); yield* wait(h, 8, { pose: 'talk' }); c.d.out = 1; takeAway(fam().filter(under)); } };
  },
};
/** they grow up with another family in the street and may come to visit */
function takeAway(kids) {
  if (!kids.length) return; const n = kids.map(p => p.first).join(' and '); let h = G.homes.find(h => h.id !== G.home && !h.played && membersOf(h).some(grown) && membersOf(h).length + kids.length <= 8); if (!h) { newcomers(); h = G.homes[G.homes.length - 1]; }
  for (const p of kids) { if (p._hold) stopAll(p._hold); p._carried = null; stopAll(p); release(p); p.hh = false; p.hid = h.id; p.negl = 0; p.visit = null; p.crib = null; p.away = { k: 'off' }; p.wants = []; p.fears = []; remember(p, '📁', 'Moved in with another family', 0); }
  for (const q of fam()) { ev(q, 'taken'); if (!big(q)) continue; if (kids.some(k => k.parents.includes(q.id))) q.aspS = clamp(q.aspS - 60); remember(q, '📁', `The officer took ${n}`, 0); }
  note(`The officer took ${n}. The ${h.n} family looks after them now`, '📁', null, 1); news(`The ${h.n} family took in ${n}`, '📁'); snd('sad'); if (!byId(G.sel)?.hh) G.sel = fam()[0]?.id; ui('all'); if (!fam().length) extinct();
}
function childRules() {
  if (G.out || G.trip) return; const alone = !minders().length;
  for (const p of fam()) {
    if (!under(p) || p.away) continue; const n = p.needs, bad = n.hunger < -80 || (little(p) && n.hygiene < -92 && n.social < -60); p.negl = clamp((p.negl || 0) + (bad ? 1 : -2), 0, 999);
    if (p.negl === 120 && p._nd !== day()) { p._nd = day(); note(`${p.first} is badly neglected. People in the street begin to talk`, '📁', p, 1); }
    if ((p.negl > 420 || alone) && call('warden', alone ? 60 : 30)) note(alone ? 'No grown-ups left in the house. Child welfare is on the way' : `Somebody called child welfare about ${p.first}. There is still half an hour`, '📁', p, 1);
  }
}
FEARS.push(['taken', () => 'Losing the children', '📁', 4000, p => grown(p) && kidsOf(p).some(k => k.hh && under(k)) ? [null] : []]);

/** what the newer rules look at once a game minute */
function everyMinute() { for (const p of fam()) { moodRules(p); bellyRules(p); } burnRules(); childRules(); schoolRules(); }
