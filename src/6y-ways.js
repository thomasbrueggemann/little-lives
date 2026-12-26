/* Ways: a home in which nobody gets to the fridge or the toilet any more, because furniture stands there.
   It is said as soon as the shopping is done, and again every few hours, with the name of the thing in the way.
   Before it gets serious somebody pushes that thing aside. Walls without a door stay as they are. */
/** what has to be within reach: [need, said below, pushed aside below, one of these] */
const BASICS = [['hunger', 25, 5, ['fridge']], ['bladder', 15, -10, ['toilet']], ['energy', 0, -25, ['bed1', 'bed2']], ['hygiene', 0, -30, ['shower', 'tub']]];
const startCell = p => p._on?.exit || p._on?.o.type && cellsAround(p._on.o)[0] || footing(p);
const canReach = (p, o) => p._on?.o === o || !!findPath(...startCell(p), cellsAround(o));
/** what nobody pushes aside: what grows, floats, leads upstairs or is in use */
const steadfast = o => { const d = OBJ[o.type]; return !!d.stair || d.w * d.d > 8 || /tree|pine|hedge|bush|pool|pond|mailbox|grave|^car/.test(o.type) || !!o.fire || present().some(p => p._on?.o === o || p._use === o); };
/** the things between p and o, the nearest first: [] when the way is free, null when only walls are left */
function standsBetween(p, o) {
  if (blockDirty) refreshBlock(); const at = new Map(), goals = [], [w, d] = foot(o);
  for (const q of L.objs) if (q !== o && !OBJ[q.type].layer && !OBJ[q.type].soft) for (const c of cellsOf(q)) if (inLot(...c) && cost[pi(...c)] < 0) at.set(pi(...c), q);
  for (const [i, q] of at) cost[i] = steadfast(q) ? 88 : /bath|kitchen/.test(OBJ[q.type].cat) ? 60 : 25; // as if one could climb over it, so that the way with the fewest things is found, and rather past a shelf than past a sink
  for (const [x, z] of cellsOf(o)) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b; if (!(X >= o.x && X < o.x + w && Z >= o.z && Z < o.z + d) && !L.walls[edgeTo(x, z, a, b)] && walkable(X, Z) && (at.has(pi(X, Z)) || cost[pi(X, Z)] < 5)) goals.push([X, Z]); }
  const way = findPath(...startCell(p), goals); refreshBlock(); return way && [...new Set(way.map(c => at.get(pi(...c))).filter(Boolean))];
}
/** the nearest place for q from where it no longer stands between p and o and takes nothing else away from anybody */
function placeAside(p, q, o, n) {
  const was = [q.x, q.z], [cx, cz] = center(q).map(Math.floor), rm = roomAt(cx, cz), z0 = lvl(q.z) * STOREY, from = startCell(p), all = () => pocket(...from, 1e6), key = c => c.join(), l = [];
  const fronts = () => { const s = all(), f = new Set(s.has(key(CURB)) ? ['out'] : []); for (const e of L.objs) if (e !== q && !OBJ[e.type].layer && OBJ[e.type].slots) { if (cellsAround(e).some(c => s.has(key(c)))) f.add(e.id); if (e !== o && OBJ[e.type].slots.some(t => t.at && s.has(key(slotCell(e, t))))) f.add(e.id + 'f'); } return f; };
  const had = fronts(); for (let z = z0; z < z0 + LD; z++) for (let x = 0; x < LW; x++) if (x !== q.x || z !== q.z) l.push([Math.hypot(x - q.x, z - q.z) + (roomAt(x, z) === rm ? 0 : 14), x, z]);
  l.sort((a, b) => a[0] - b[0]); let tries = 0, best = null;
  for (const [, x, z] of l) {
    if (!canPlace(q.type, x, z, q.r, q)) continue; if (++tries > 90) break; q.x = x; q.z = z; blockDirty = true; const left = standsBetween(p, o);
    if (left && left.length < n) { const now = fronts(), lost = [...had].filter(k => !now.has(k)); if (!lost.length) { best = [x, z]; break; } if (!best && !lost.some(k => k === 'out' || !/f$/.test(k))) best = [x, z]; }
  }
  [q.x, q.z] = was; blockDirty = true; refreshBlock(); return best;
}
function* shoveTo(p, q, [x, z]) {
  const a = [...center(q), q.r], [w, d] = foot(q), load = OBJ[q.type].layer ? [] : L.objs.filter(e => e.y && e.x >= q.x && e.x < q.x + w && e.z >= q.z && e.z < q.z + d), near = roomAt(x, z) === roomAt(q.x, q.z) && Math.hypot(x - q.x, z - q.z) < 5;
  q.x = x; q.z = z; q._u = []; meshObj(q); q._veg = null; vegShow(q); unload(q, load, a); refreshRooms(); lotVer++; refreshBlock(); resettle(); snd('place');
  if (near) { const l = [q, ...load].map(e => [e, e._m, e._m.position.x, e._m.position.z]), [cx, cz] = center(q), X = a[0] - cx, Z = a[1] - cz, at = k => { for (const [e, m, mx, mz] of l) if (e._m === m) { m.position.x = mx + X * (1 - k); m.position.z = mz + Z * (1 - k); } }; at(0); try { yield* wait(p, 3, { pose: 'shoveit', tick: (dt, t) => at(Math.min(1, t / 3)) }); } finally { at(1); } }
}
/** both feet planted, one behind, the weight on straight arms; it gives in small jerks */
POSE.shoveit = (T, t, r) => { const e = Math.max(0, sin(t * 3.4)) ** 2; T.legL[0] = -.62 - e * .06; T.shinL[0] = .78 + e * .08; T.footL[0] = -.16; T.legR[0] = .5 + e * .05; T.shinR[0] = .1; T.footR[0] = -.3; T.spine[0] = .2 + e * .05; T.chest[0] = .16 + e * .05; T.neck[0] = -.08; T.head[0] = .12 + e * .1; T.armL[0] = T.armR[0] = -1.62 + e * .08; T.armL[2] = .06; T.armR[2] = -.06; T.foreL[0] = T.foreR[0] = -.42 + e * .22; };
const pushAside = o => ({ n: 'Clear the way', ic: '💪', key: 'clearway', auto: true, gen: function* (p) {
  for (let i = 0; i < 5; i++) {
    const l = L.objs.includes(o) && standsBetween(p, o), q = l && l[0]; if (!q || steadfast(q) || !(yield* goto(p, cellsAround(q)))) return; if (!L.objs.includes(q)) continue;
    const [cx, cz] = center(q); p.face = angTo(p, cx, cz); bubble(p, '💪'); yield* wait(p, 3, { pose: 'shoveit' }); if (!L.objs.includes(q) || steadfast(q)) continue;
    const to = placeAside(p, q, o, standsBetween(p, o)?.length || 0); if (!to) { p._bad.way = G.t; return; }
    yield* shoveTo(p, q, to); note(`${p.first} has pushed the ${thing(q.type)} aside.${l.length < 2 ? ` The way to the ${thing(o.type)} is free again` : ''}`, '💪', p);
  }
} });
/** H: the hour; without it the shopping has just been done, then every way counts at once */
function lostWays(H) {
  if (!G || G.out || G.trip) return; const here = fam().filter(p => !p.away && big(p) && !p._carried && (p._on || walkable(...startCell(p)))), said = G._ways || (G._ways = {}), now = H == null;
  for (const [k, low, act, kinds] of BASICS) {
    const u = L.objs.filter(o => kinds.some(t => isA(o, t))), p = u.length && here.sort((a, b) => a.needs[k] - b.needs[k]).find(p => (now || p.needs[k] < low) && !u.some(o => canReach(p, o))); if (!p) continue;
    const [o, by] = u.map(o => [o, standsBetween(p, o)]).sort((a, b) => (a[1]?.length ?? 99) - (b[1]?.length ?? 99))[0]; if (by && !by.length) continue;
    if (now || !(said[k] > G.t - 170)) { said[k] = G.t; note(`${p.first} cannot get to the ${thing(o.type)}. ${by ? thingInWay(by[0].type) : 'There is no way there, no door and no stairs'}`, '🚧', p, 1); }
    if (now || !G.opts.will || p.needs[k] >= act) continue; const able = [p, ...here].filter(q => !asleep(q) && !q._hold).sort((a, b) => (a.age === 'child') - (b.age === 'child')), busy = [...new Set(able)].flatMap(q => [q._cur?.a, ...q._q].map(a => a?.key));
    const q = by && !steadfast(by[0]) && able.find(q => !(q._bad.way > G.t - 170)); if (q) { if (!busy.includes('clearway')) enqueue(q, pushAside(o)); continue; }
    if (k !== 'hunger' || supperSoon(p) || busy.includes('phone')) continue; const ph = q => L.objs.find(o => isA(o, 'phone') && !o.broken && canReach(q, o)), t = able.find(q => (grown(q) || q.age === 'teen') && PHONE.pizza.ok(q) && ph(q)); if (t) enqueue(t, { ...phoneAct('pizza', ph(t)), auto: true }); // nobody pushes a wall aside, but the pizza comes to the street
  }
}
