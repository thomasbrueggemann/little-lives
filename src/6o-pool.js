/* ============================================================
   What people do with a pool: swim, play, race, learn it, sit at the
   edge, get into trouble and out again; and skate on it in winter.
   Saved: p.swim (0 to 10, how well somebody swims), p.sos (minutes in
   poolTrouble), P.o in L.objs is the pool itself.
   ============================================================ */
const poolFor = o => pools.find(P => P.o === o || P.set.has(o.z * LW + o.x)), poolIn = p => !p._on && waterAt(Math.floor(p.x), Math.floor(p.z));
const poolLadders = P => L.objs.filter(o => (o.type === 'poolladder' || o.type === 'poolstair') && P.set.has(o.z * LW + o.x));
/** edges with room to stand on the land side */
const poolShore = P => poolRim(P).filter(([lx, lz, wx, wz]) => walkable(lx, lz) && inLot(lx, lz) && canStep(wx, wz, lx - wx, lz - wz));
const poolOpen = o => { const P = poolFor(o); return P && !P.ice ? P : null; };
/** strong enough to climb out over the edge without a ladder */
const poolStrong = p => p.needs.energy > (p.age === 'child' || p.age === 'elder' ? 5 : -35);
/** can p leave the water by its own strength? */
const poolExit = (p, P) => { const l = poolShore(P); return l.some(e => poolRung(...e)) || (poolStrong(p) && l.length > 0); };
/** a straight way through the water, or one round the corners */
function poolWay(P, a, b) {
  const fl = new Set(L.objs.filter(o => OBJ[o.type].layer === 'float').flatMap(o => cellsOf(o).map(c => c[1] * LW + c[0]))); for (const c of [a, b]) fl.delete(c[1] * LW + c[0]); const ok = (x, z) => P.set.has(z * LW + x) && !fl.has(z * LW + x); const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4); let free = true; for (let i = 1; i <= n && free; i++) free = ok(Math.round(lerp(a[0], b[0], i / n)), Math.round(lerp(a[1], b[1], i / n))); if (free) return [b];
  const from = new Map([[a[1] * LW + a[0], null]]), st = [a]; while (st.length) { const c = st.shift(); if (c[0] === b[0] && c[1] === b[1]) { const l = []; for (let q = c; q; q = from.get(q[1] * LW + q[0])) l.unshift(q); l.shift(); return l; } for (const [x, z] of PSIDES) { const X = c[0] + x, Z = c[1] + z, k = Z * LW + X; if (ok(X, Z) && !from.has(k)) { from.set(k, c); st.push([X, Z]); } } } return [b];
}
const poolBusy = (P, p) => new Set(present().filter(q => q !== p && poolIn(q)).map(q => pi(...cellOf(q))));
/** swimming to a tile. sp: tiles a minute */
function* poolSwim(p, P, c, sp = 1, tick) {
  for (const [gx, gz] of poolWay(P, cellOf(p), c)) { const tx = gx + .5, tz = gz + .5; for (; ;) { const d = Math.hypot(tx - p.x, tz - p.z); if (d < .02) break; const dt = yield; p.face = angTo(p, tx, tz); if (!POOLLIE[p._pose]) p._pose = poolStroke(p); const st = sp * dt; tick?.(dt); if (d <= st) { p.x = tx; p.z = tz; break; } p.x += (tx - p.x) / d * st; p.z += (tz - p.z) / d * st; } }
}
const poolPace = p => (.55 + poolSkill(p) * .055) * (p.age === 'child' ? .8 : p.age === 'elder' ? .75 : 1) * (p.needs.energy < -20 ? .75 : 1);
/** what being in the water does to somebody while the time passes */
function poolTick(p, dt, hard = 1) { p._suit = G.t + 14; p._wet = G.t; const n = p.needs; n.hygiene = clamp(n.hygiene + .5 * dt); n.energy = clamp(n.energy - .09 * hard * dt); n.comfort = clamp(n.comfort + .12 * dt); p.swim = Math.min(10, poolSkill(p) + dt * .006 * hard); }
/** into the water. how: slip, dive or bomb; the board if one is asked for and free. Returns the pool or null */
function* poolEnter(p, o, how, want) {
  let P = poolOpen(o); if (!P) return null; if (poolIn(p)) return P; p._suit = G.t + 40; const board = how !== 'slip' && want ? want : null; let e = null;
  if (board) { const c = poolDeck(board), f = PSIDES[board.r & 3], l = [[f[1], -f[0]], [-f[1], f[0]], [-f[0], -f[1]]].map(([a, b]) => [c[0] + a, c[1] + b]).filter(q => walkable(...q) && inLot(...q)); if (!l.length || !(yield* goto(p, l))) { noWay(p, o); return null; }
    if (!L.objs.includes(board)) return null; for (let w = 0; w < 12 && present().some(q => q !== p && q._board === board.id); w += yield) pose(p, 'idle'); p._board = board.id; const exit = cellOf(p), at = (d, y) => { p.x = c[0] + .5 + f[0] * d; p.z = c[1] + .5 + f[1] * d; p._y = y; p.face = Math.atan2(f[0], f[1]); };
    try { p._on = { o: {}, si: [], exit }; at(-.35, .3); pose(p, 'idle'); yield* wait(p, .8); at(-.1, .57); yield* wait(p, .7); for (let d = 0; d < 1.6;) { d += .9 * (yield); at(Math.min(d, 1.6), .57); } if (how === 'dive') { bubble(p, poolSkill(p) > 6 ? '😎' : '😬'); yield* wait(p, 1.2, { pose: 'idle' }); } P = poolOpen(o); const to = [c[0] + f[0] * 2, c[1] + f[1] * 2]; const far = [to[0] + f[0], to[1] + f[1]]; if (!P || !P.set.has(to[1] * LW + to[0])) return null; p._on = null; p._ent = { k: how, e: [...c, c[0] + f[0], c[1] + f[1]] }; p._y = 0; const g = P.set.has(far[1] * LW + far[0]) ? far : to; p.x = g[0] + .5; p.z = g[1] + .5; } finally { p._board = null; if (p._on) release(p); } yield* wait(p, 1.4, { pose: 'tread' }); return P;
  }
  let l = poolShore(P); if (!l.length) { noWay(p, o); return null; } const rung = l.filter(e => poolRung(...e)); if (how === 'slip' && rung.length && (p.age === 'elder' || p.age === 'child' || chance(.6))) l = rung; const busy = poolBusy(P, p); const deep = how !== 'slip' ? l.filter(e => P.set.has((e[3] * 2 - e[1]) * LW + e[2] * 2 - e[0])) : []; if (deep.length) l = deep; const free = l.filter(e => !busy.has(pi(e[2], e[3]))); if (free.length) l = free;
  if (!(yield* goto(p, l.map(e => [e[0], e[1]])))) { noWay(p, o); return null; } P = poolOpen(o); const c = cellOf(p); e = P && l.find(e => e[0] === c[0] && e[1] === c[1]); if (!e || !P.set.has(e[3] * LW + e[2])) return null;
  p.face = Math.atan2(e[2] - e[0], e[3] - e[1]); yield* wait(p, how === 'slip' ? .4 : 1, { pose: 'idle' }); if (!poolOpen(o)) return null; const f = [e[2] - e[0], e[3] - e[1]], far = [e[2] + f[0], e[3] + f[1]], g = how !== 'slip' && P.set.has(far[1] * LW + far[0]) ? far : [e[2], e[3]]; p._ent = { k: how === 'slip' ? null : how, e }; p.x = g[0] + .5; p.z = g[1] + .5; pose(p, 'tread'); yield* wait(p, how === 'slip' ? 2.4 : 1.2, { pose: 'tread' }); return P;
}
/** out of the water by the best way there is, and dry. Returns false when there is none */
function* poolLeave(p, dry = true) {
  const P = poolOf(...cellOf(p)); if (!P || P.ice) return true; const l = poolShore(P); if (!l.length) return false; const t = taken(p), c = cellOf(p), rung = l.filter(e => poolRung(...e)); if (!rung.length && !poolStrong(p)) return false;
  const cst = e => Math.hypot(e[2] - c[0], e[3] - c[1]) + (t.has(pi(e[0], e[1])) ? 5 : 0) + (poolRung(...e) ? 0 : p.age === 'elder' || p.age === 'child' || p.needs.energy < 0 ? 30 : 3), e = l.sort((a, b) => cst(a) - cst(b))[0];
  yield* poolSwim(p, P, [e[2], e[3]], poolPace(p), dt => poolTick(p, dt)); if (!walkable(e[0], e[1])) return false; p._ent = { k: null, e }; p.x = e[0] + .5; p.z = e[1] + .5; pose(p, 'idle'); yield* wait(p, 2.6, { pose: 'idle' }); if (!dry) return true; p._suit = G.t + 12; yield* ownSpot(p); yield* wait(p, 5, { pose: 'towel', prop: 'towel', r: { comfort: 1 } }); if (window.dress) { p._suit = 0; dress(p, 'bath', 9); } pose(p, 'idle'); p._suit = 0; return true;
}
/** when somebody has had enough of the water */
const poolDone = (p, a, max) => p.needs.energy < (a?.auto ? 0 : -25) || p.needs.bladder < -55 || p.needs.hunger < -50 || (a?.auto && p.needs.fun > 97) || G.t - a._t0 > max;
const poolTell = (p, k, t, ic, v = 1) => { if (p.hh && !(p.st[k] > 0)) { bump(p, k); remember(p, ic, t, v); return true; } bump(p, k); return false; };
/** the frame for everything that happens in the water: get in, do it, get out */
function* poolBout(p, o, a, how, want, body) { a._t0 = G.t; const P = yield* poolEnter(p, o, how, want); if (!P) return false; const mates = present().filter(q => q !== p && poolIn(q)); for (const q of mates) { rel(p, q).met = 1; rel(q, p).met = 1; } let r = false; r = yield* body(P); yield* poolLeave(p); return r ?? true; }
const poolBoard = P => L.objs.find(o => o.type === 'divingboard' && P.set.has(cellsOf(o).map(c => c[1] * LW + c[0]).find(i => P.set.has(i)) ?? -1));
const poolWarm = P => (G.event?.k === 'poolparty' ? 2.5 : 0) + (P.room ? 1 : ({ summer: 2.4, spring: -.5, autumn: -1.2 }[G.opts.season] ?? (new Date().getMonth() > 4 && new Date().getMonth() < 8 ? 2.4 : -.6)) - (hourDark() ? 2.5 : 0) - (hour() < 9 ? 1.5 : 0));
const poolFit = (p, o) => { const P = poolFor(o); return P && !P.ice && (p.needs.energy > (p.hh ? 25 : 0)) && p.needs.hunger > -20 && p.needs.bladder > -20 && !p.preg && !(p.ill && G.t >= p.ill.t0) && (poolLadders(P).length || (p.age !== 'child' && p.age !== 'elder')) && !(p._dip > G.t - 200); };
/** the longest lane that is free: [from, to] */
function poolLane(P, p) { const used = new Set(present().filter(q => q !== p && q._lane).map(q => q._lane)); let b = null, bl = -1; for (const [x, z] of P.cells) for (const [a, c] of [[1, 0], [0, 1]]) { if (P.set.has((z - c) * LW + x - a) && x - a >= 0) continue; let n = 0; while (P.set.has((z + c * (n + 1)) * LW + x + a * (n + 1)) && x + a * (n + 1) < LW) n++; const k = x + ',' + z + ',' + a, s = n - (used.has(k) ? 4 : 0) - (L.objs.some(o => OBJ[o.type].layer === 'float' && cellsOf(o).some(q => (a ? q[1] === z && q[0] >= x && q[0] <= x + n : q[0] === x && q[1] >= z && q[1] <= z + n))) ? 2 : 0) + rnd(.5); if (s > bl) { bl = s; b = [[x, z], [x + a * n, z + c * n], k]; } } return b; }

/* ---------- activities ---------- */
const POOLACT = {
  swim: { n: 'Swim lengths', ic: '🏊', ad: { fun: 26, hygiene: 6 }, v: 1, ok: (p, o) => big(p) && !!poolOpen(o), auto: (p, o) => poolFit(p, o) ? -3 : -99,
    gen: function* (p, o, x, a) {
      yield* poolBout(p, o, a, poolSkill(p) > 4 && chance(.5) ? 'dive' : 'slip', null, function* (P) { const l = poolLane(P, p); let n = 0; p._lane = l[2]; try { yield* poolSwim(p, P, l[0], poolPace(p), dt => poolTick(p, dt)); while (!poolDone(p, a, a.auto ? 70 : 200) && poolOpen(o) === P) { yield* poolSwim(p, P, l[n % 2 ? 0 : 1], poolPace(p), dt => { poolTick(p, dt, 2); learn(p, 'body', dt, .8); p.needs.fun = clamp(p.needs.fun + (.25 + p.pers.active * .05) * dt); }); n++; if (P.cells.length < 4) yield* wait(p, 2, { pose: 'tread' }); } } finally { p._lane = null; }
        if (n > 5) { ev(p, 'do:swim'); poolTell(p, 'swum', 'Swam in our own pool for the first time', '🏊'); if (n >= 40 && p.hh && !(p.st.lengths > 0)) { bump(p, 'lengths'); remember(p, '🏅', `Swam ${n} lengths without stopping`, 1); note(`${p.first} swam ${n} lengths and will mention it at every meal`, '🏅', p); } } }); p._dip = G.t;
    } },
  poolplay: { n: 'Splash about', ic: '💦', ad: { fun: 44, social: 14, hygiene: 4 }, v: 1, ok: (p, o) => big(p) && !!poolOpen(o), auto: (p, o) => poolFit(p, o) ? -2 : -99,
    gen: function* (p, o, x, a) {
      yield* poolBout(p, o, a, p.age === 'child' || p.pers.playful > 6 ? 'bomb' : 'slip', null, function* (P) { let who = null; while (!poolDone(p, a, a.auto ? 60 : 180) && poolOpen(o) === P) {
        const q = pick(present().filter(q => q !== p && poolIn(q) && !q._lane && q._pose !== 'help')), busy = poolBusy(P, p), near = q ? P.cells.filter(c => Math.hypot(c[0] + .5 - q.x, c[1] + .5 - q.z) < 2.3 && !busy.has(pi(...c))) : P.cells.filter(c => !busy.has(pi(...c))); if (near.length) yield* poolSwim(p, P, pick(near), poolPace(p), dt => poolTick(p, dt)); if (q && poolIn(q)) { p.face = angTo(p, q.x, q.z); who = q; }
        yield* wait(p, rnd(5, 9), { pose: q ? 'splash' : pick(['splash', 'tread', 'float']), r: { fun: q ? 1.5 : .9 }, tick: dt => { poolTick(p, dt); if (q && poolIn(q) && dist(p, q) < 3) { p.needs.social = clamp(p.needs.social + .8 * dt); const R = rel(p, q); R.d = clamp(R.d + .1 * dt); if (chance(dt * .12)) { bubble(p, pick(['💦', '😄', '🌊'])); snd('laugh', p); } } } }); }
        ev(p, 'do:poolplay'); if (who && p.hh) { const k = 'splashed' + who.id; if (!(p.st[k] > 0)) { bump(p, k); remember(p, '💦', `Water fight with ${who.first}. Everybody claims to have won`, 1); } } }); p._dip = G.t;
    } },
  poolfloat: { n: 'Drift on your back', ic: '🌤️', ad: { fun: 14, comfort: 26 }, v: 1, ok: (p, o) => big(p) && p.age !== 'child' && !!poolOpen(o), auto: (p, o) => poolFit(p, o) ? (p.asp === 'pleasure' ? 0 : -4) : -99,
    gen: function* (p, o, x, a) { yield* poolBout(p, o, a, 'slip', null, function* (P) { const busy = poolBusy(P, p), c = pick(P.cells.filter(c => !busy.has(pi(...c)))) || cellOf(p); yield* poolSwim(p, P, c, poolPace(p), dt => poolTick(p, dt)); p.face = rnd(6.28); let k = 0; yield* wait(p, a.auto ? 50 : 120, { pose: 'float', r: { fun: .45, comfort: .8 }, tick: dt => { poolTick(p, dt, .3); p.face += dt * .05; if (hourDark() && !P.room && p.hh && !k && G.t - a._t0 > 25) { k = 1; poolTell(p, 'stars', 'Lay in the water at night and counted stars. Stopped at eleven', '🌌'); bubble(p, '🌌'); } }, until: () => poolDone(p, a, 200) || poolOpen(o) !== P }); ev(p, 'do:poolfloat'); }); p._dip = G.t; } },
  poolsit: { n: 'Dangle your feet in the water', ic: '🦶', ad: { comfort: 16, fun: 12 }, v: 1, ok: (p, o) => big(p) && !!poolOpen(o), auto: (p, o) => { const P = poolFor(o); return P && !P.ice && !(p._dip > G.t - 60) ? poolWarm(P) - 1 : -99; },
    gen: function* (p, o, x, a) {
      const P = poolOpen(o); if (!P) return; const t = taken(p), mate = present().find(q => q !== p && q._pose === 'edgesit'); let l = poolShore(P).filter(e => !poolRung(...e) && !t.has(pi(e[0], e[1]))); if (!l.length) return void noWay(p, o); if (mate) { const n = l.filter(e => Math.hypot(e[0] + .5 - mate.x, e[1] + .5 - mate.z) < 2.4); if (n.length) l = n; }
      if (!(yield* goto(p, l.map(e => [e[0], e[1]])))) return void noWay(p, o); const c = cellOf(p), e = l.find(e => e[0] === c[0] && e[1] === c[1]); if (!e || !poolOpen(o)) return; p._suit = G.t + 14; const f = [e[2] - e[0], e[3] - e[1]]; p.face = Math.atan2(f[0], f[1]); p._on = { o: {}, si: [], exit: c }; p.x = c[0] + .5 + f[0] * .4; p.z = c[1] + .5 + f[1] * .4; p._y = -.03; p._edge = 1; p._suit = G.t + 14;
      try { yield* wait(p, a.auto ? 45 : 120, { pose: 'edgesit', r: { comfort: .7, fun: .3 }, tick: dt => { p._suit = G.t + 14; const q = present().find(q => q !== p && q._pose === 'edgesit' && dist(p, q) < 2.6); if (q) { p.needs.social = clamp(p.needs.social + .7 * dt); const R = rel(p, q); R.met = 1; R.d = clamp(R.d + .1 * dt); if (chance(dt * .08)) bubble(p, pick(['💬', '🙂', '🌊'])); } if (chance(dt * .25)) poolRipple(p.x + f[0] * .45, p.z + f[1] * .45, .8); }, until: () => poolOpen(o) !== P || (a.auto && p.needs.comfort > 92 && p.needs.fun > 80) || worn(p) }); ev(p, 'do:poolsit'); } finally { p._edge = 0; }
    } },
  poolrace: { n: 'Race somebody', ic: '🏁', v: 1, ok: (p, o) => { const P = poolOpen(o); return big(p) && P && P.cells.length > 5 && poolRivals(p).length > 0; }, to: (p, o) => poolRivals(p).map(q => ({ n: q.first, ic: '🏁', f: () => order(poolRace(q, o)) })), gen: function* (p, o, x, a) { const q = pick(poolRivals(p)); if (q) yield* poolRace(q, o).gen(p); } },
  poolteach: { n: 'Teach swimming', ic: '🛟', ok: (p, o) => (grown(p) || p.age === 'teen') && p.hh && !!poolOpen(o) && poolSkill(p) > 2.5 && poolPupils(p).length > 0, to: (p, o) => poolPupils(p).map(q => ({ n: q.first, ic: '🛟', f: () => order(poolLesson(q, o)) })), ad: { social: 12, fun: 6 }, auto: (p, o) => poolFit(p, o) && poolPupils(p).some(q => q.age === 'child' && !q._cur && poolFit(q, o)) ? poolWarm(poolFor(o)) + (p.asp === 'family' ? 5 : 1) : -99, gen: function* (p, o, x, a) { const q = pick(poolPupils(p).filter(q => !q._cur || q._cur.a.auto)); if (q) yield* poolLesson(q, o, a.auto).gen(p); } },
  pooldive: { n: 'Dive in', ic: '🤿', ad: { fun: 34 }, v: 1, ok: (p, o) => big(p) && !!poolUnder(o), auto: (p, o) => { const P = poolUnder(o); return P && poolFit(p, P.o) ? poolWarm(P) + p.pers.active * .4 - 3 : -99; }, gen: (p, o, x, a) => poolJumps(p, o, a, 'dive') },
  poolbomb: { n: 'Cannonball', ic: '💣', ad: { fun: 40 }, v: 1, ok: (p, o) => big(p) && p.age !== 'elder' && !!poolUnder(o), auto: (p, o) => { const P = poolUnder(o); return P && poolFit(p, P.o) ? poolWarm(P) + p.pers.playful * .45 - (p.age === 'child' ? 1 : 3) : -99; }, gen: (p, o, x, a) => poolJumps(p, o, a, 'bomb') },
  poolring: { n: 'Float in the ring', ic: '🍩', ad: { fun: 26, comfort: 12 }, v: 1, ok: (p, o) => big(p) && !!poolOpen(o), auto: (p, o) => poolFit(p, o) ? poolWarm(poolFor(o)) + (p.age === 'child' ? 3 : 0) : -99, gen: (p, o, x, a) => poolDrift(p, o, a) },
  poolair: { n: 'Doze on the air mattress', ic: '🏖️', ad: { comfort: 30, fun: 12 }, v: 1, ok: (p, o) => big(p) && !!poolOpen(o), auto: (p, o) => poolFit(p, o) ? poolWarm(poolFor(o)) + (p.pers.active < 5 ? 2 : 0) : -99, gen: (p, o, x, a) => poolDrift(p, o, a) },
  poolskate: { n: 'Skate on the ice', ic: '⛸️', ad: { fun: 40 }, v: 1, ok: (p, o) => big(p) && !!poolFor(o)?.ice, auto: (p, o) => p.needs.energy > 0 && !p.preg && !(p._dip > G.t - 180) ? (p.age === 'child' ? 3 : p.age === 'elder' ? -5 : 0) + (p.pers.active - 5) * .4 - (hourDark() ? 2 : 0) : -99, gen: (p, o, x, a) => poolSkates(p, o, a) },
};
for (const k in POOLACT) POOLACT[k].water = 1;
Object.assign(ACTS, POOLACT); OBJ.pool.acts.push('swim', 'poolplay', 'poolfloat', 'poolsit', 'poolrace', 'poolteach', 'poolskate');
Object.assign(TASTE, { swim: p => 1 + p.pers.active * .42, poolplay: p => 2 + p.pers.playful * .35 + (p.age === 'child' ? 2 : 0), poolfloat: p => 3.4 - p.pers.active * .1, poolsit: () => 2.4, pooldive: p => 1.5 + p.pers.active * .3, poolbomb: p => 1 + p.pers.playful * .35, poolring: () => 3, poolair: p => 4 - p.pers.active * .15, poolskate: p => 2.6 + p.pers.active * .25 });
for (const k of ['swim', 'poolplay', 'poolfloat']) { const f = TASTE[k]; TASTE[k] = p => f(p) + (pools[0] ? poolWarm(pools[0]) : 0); }
if (typeof HOBBY_OF !== 'undefined') Object.assign(HOBBY_OF, { swim: 'sport', pooldive: 'sport', poolskate: 'sport', poolrace: 'sport' });
WANTS.push(
  ['do:swim', () => 'Swim some lengths', '🏊', 500, { pleasure: 3, knowledge: 1, growup: 2, family: 1 }, () => poolThere() ? [null] : []],
  ['do:poolplay', () => 'Splash about in the pool', '💦', 500, { growup: 4, pleasure: 3, popularity: 2, family: 2 }, () => poolThere() ? [null] : []],
  ['do:skate', () => 'Skate on the frozen pool', '⛸️', 600, { growup: 4, romance: 2, pleasure: 2, family: 2 }, () => poolHome() && isWinter() ? [null] : []],
  ['poolwin', () => 'Win a swimming race', '🏁', 1100, { popularity: 3, fortune: 1, growup: 2, pleasure: 1 }, p => poolThere() && fam().length > 1 ? [null] : []],
  ['pooldug', () => 'Own a swimming pool', '🏖️', 2600, { pleasure: 3, fortune: 3, popularity: 3 }, () => !poolHome() && G.money > 6000 ? [null] : []],
  ['poolparty', () => 'Throw a great pool party', '🍹', 3000, { popularity: 6, pleasure: 3, romance: 1 }, () => poolThere() ? has('phone') : []]);
FEARS.push(['sos', () => 'Not getting out of the pool again', '🆘', 1500, p => poolThere() && poolSkill(p) < 4 ? [null] : []]);
function poolHome() { return homeLot().objs.some(o => o.type === 'pool'); }
function poolThere() { return poolHome() && !(isWinter() && !(pools[0]?.room)); }
const poolUnder = o => { const c = cellsOf(o).find(c => poolAt(...c)), P = c && poolOf(...c); return P && !P.ice ? P : null; };
const poolRivals = p => present().filter(q => q !== p && big(q) && !q.ghost && !q.svc && (q.hh || q.visit) && !asleep(q) && !q._hold && !q._busySoc && !offNow(q) && !q.preg && q.needs.energy > -10 && (p.age !== 'child' || q.hh || q.age === 'child' || q.age === 'teen'));
const poolPupils = p => present().filter(q => q !== p && q.hh && big(q) && poolSkill(q) < 4 && poolSkill(q) < poolSkill(p) - 1 && !asleep(q) && !q._hold);
/** from the board: a few jumps, each with its own verdict */
function* poolJumps(p, o, a, how) {
  const P0 = poolUnder(o); if (!P0) return; a._t0 = G.t; const max = a.auto ? irnd(2, 3) : 4; for (let i = 0; i < max; i++) {
    const P = yield* poolEnter(p, P0.o, how, o); if (!P) break; poolTick(p, 1); const s = poolSkill(p) + rnd(-3, 3), bad = how === 'dive' && s < 2.5; p.needs.fun = clamp(p.needs.fun + (bad ? 2 : 12)); learn(p, 'body', 4, .8); if (how === 'dive') p.swim = Math.min(10, poolSkill(p) + .05);
    const see = present().filter(q => q !== p && big(q) && !asleep(q) && dist(p, q) < 7); for (const q of see) { if (bad || how === 'bomb') { bubble(q, bad ? '😂' : '💦'); q._smile = G.t + 6; } else if (s > 7) { bubble(q, '👏'); rel(q, p).d = clamp(rel(q, p).d + 1.5); } }
    if (bad) { bubble(p, '😖'); p.needs.comfort = clamp(p.needs.comfort - 8); if (poolTell(p, 'belly', 'Dived in, belly first. It could be heard three gardens away', '🤕', 0)) note(`${p.first} dived in, belly first. It could be heard three gardens away`, '🤕', p); } else if (how === 'bomb') { bubble(p, '💣'); if (see.length) poolTell(p, 'bombs', 'Emptied half the pool with one cannonball', '💣'); } else if (s > 8) { bubble(p, '😎'); poolTell(p, 'dives', 'A perfect dive. The water hardly noticed', '🤿'); }
    ev(p, 'do:' + (how === 'bomb' ? 'poolplay' : 'swim')); const last = i === max - 1 || poolDone(p, a, 60); if (!(yield* poolLeave(p, last))) break; if (last) break; } p._dip = G.t;
}
/** on the ring or the air mattress */
function* poolDrift(p, o, a) {
  const P = yield* poolEnter(p, o, 'slip'); if (!P || !L.objs.includes(o)) return; a._t0 = G.t; const c = [o.x, o.z]; yield* poolSwim(p, P, c, poolPace(p), dt => poolTick(p, dt)); if (!L.objs.includes(o) || freeSlot(p, o) < 0) { yield* poolLeave(p); return; }
  sitOn(p, o, 0); const nap = o.type === 'airbed'; let z = 0; yield* wait(p, a.auto ? 55 : 150, { r: { comfort: .9, fun: .5 }, tick: dt => { p._suit = G.t + 14; if (nap && !z && G.t - a._t0 > 30 && p.pers.active < 6) { z = 1; bubble(p, '💤'); } if (nap && z && isWinter() === false && !P.room && hour() > 11 && hour() < 16 && !p._burnt && chance(dt * .01)) { p._burnt = 1; poolTell(p, 'sunburn', 'Fell asleep on the air mattress. The front is red now, the back is not', '🦞', 0); bubble(p, '🦞'); } }, until: () => !L.objs.includes(o) || poolOpen(o) !== P || worn(p) || (a.auto && p.needs.comfort > 95 && p.needs.fun > 85) });
  ev(p, 'do:poolfloat'); release(p); o._ride = 0; yield* poolLeave(p); p._dip = G.t;
}
/** two people, one pool, one winner. S is what both of them know about it */
function poolRace(q, o, S, auto = false) {
  const act = { n: `Race ${q.first}`, ic: '🏁', key: 'poolrace', o, auto, run: 1, save: ['poolback'] }; act.gen = function* (p) {
    if (!S) { S = { ids: [p.id, q.id], ready: 0, t: G.t, win: null, n: 0 }; if (q._hold || asleep(q) || offNow(q)) { note(`${q.first} has no time for a race`, '🏁', q); return; } if (!(poolRaceYes(q, p))) { bubble(q, '🙅'); note(`${q.first} would rather not race ${p.first} today`, '🏁', q); return; } if (q._cur && !q._cur.a.lock) finish(q, true); enqueue(q, poolRace(p, o, S), true); }
    const i = S.ids.indexOf(p.id), f = byId(S.ids[1 - i]); p._suit = G.t + 60; const P = yield* poolEnter(p, o, 'slip'); if (!P) { S.off = 1; return; } if (!S.l) { let l = null, n = -1; for (const [x, z] of P.cells) for (const [a, c] of [[1, 0], [0, 1]]) { let k = 0; while (P.set.has((z + c * (k + 1)) * LW + x + a * (k + 1)) && x + a * (k + 1) < LW) k++; const side = P.set.has((z + a) * LW + x + c) && P.set.has((z + c * k + a) * LW + x + a * k + c); if (k + (side ? 2 : 0) > n) { n = k + (side ? 2 : 0); l = [[x, z], [x + a * k, z + c * k], side ? [c, a] : [0, 0]]; } } S.l = l; } const off = i ? S.l[2] : [0, 0], A = [S.l[0][0] + off[0], S.l[0][1] + off[1]], B = [S.l[1][0] + off[0], S.l[1][1] + off[1]];
    yield* poolSwim(p, P, A, poolPace(p) * 1.2, dt => poolTick(p, dt)); p.face = angTo(p, B[0] + .5, B[1] + .5); S.ready |= 1 << i; for (let w = 0; S.ready !== 3 && !S.off && w < 45; w += yield) { poolTick(p, .1, 0); if (p._pose !== 'tread') pose(p, 'tread'); p.face = angTo(p, B[0] + .5, B[1] + .5); } if (S.ready !== 3 || S.off) { S.off = 1; yield* poolLeave(p); return; }
    yield* wait(p, 1.5, { pose: 'tread' }); if (!i) { snd('horn'); bubble(p, '🏁'); } const sp = poolPace(p) * rnd(1.25, 1.75) + p.skills.body * .03; for (let k = 0; k < 4 && poolOpen(o) === P; k++) yield* poolSwim(p, P, k % 2 ? A : B, sp, dt => { poolTick(p, dt, 3); learn(p, 'body', dt, 1); });
    const won = S.win == null; if (won) S.win = p.id; yield* wait(p, 5, { pose: won ? 'splash' : 'tread' }); p.needs.fun = clamp(p.needs.fun + (won ? 28 : 12)); p.needs.social = clamp(p.needs.social + 14); const R = rel(p, f); R.met = 1; R.d = clamp(R.d + (won ? 4 : p.pers.nice < 4 ? -2 : 3)); bubble(p, won ? '🏆' : p.pers.nice < 4 ? '😤' : '🤝');
    if (won) { snd('fanfare', p); ev(p, 'poolwin'); if (p.hh || f.hh) note(`${p.first} beats ${f.first} by a nose`, '🏁', p); if (p.hh && !(p.st['raced' + f.id] > 0)) { bump(p, 'raced' + f.id); remember(p, '🏁', `Beat ${f.first} in the pool`, 1); } bump(p, 'races'); } else if (p.hh && !(p.st['lost' + f.id] > 0)) { bump(p, 'lost' + f.id); remember(p, '🏁', `Lost a swimming race against ${f.first}. It was the wind`, 0); }
    yield* poolLeave(p); p._dip = G.t;
  }; return act;
}
const poolRaceYes = (q, p) => q.needs.energy > -5 && (rel(q, p).d > -20) && chance(.55 + q.pers.playful * .04 + q.pers.active * .03);
/** one patient grown-up, one child with armbands */
function poolLesson(q, o, auto = false, S) {
  const act = { n: S ? 'Learn to swim' : `Teach ${q.first} to swim`, ic: '🛟', key: 'poolteach', o, auto, run: 1, save: ['poolback'] }; act.gen = function* (p) {
    if (!S) { if (q._hold || asleep(q) || (q._cur && !q._cur.a.auto)) { note(`${q.first} has no time for a lesson`, '🛟', q); return; } S = { t: p.id, ok: 0, end: 0 }; if (q._cur && !q._cur.a.lock) finish(q, true); enqueue(q, poolLesson(p, o, auto, S), true); }
    const T = S.t === p.id, P = yield* poolEnter(p, o, 'slip'); if (!P) { S.end = 1; return; } S.ok++; for (let w = 0; S.ok < 2 && !S.end && w < 45; w += yield) { poolTick(p, .1, 0); if (p._pose !== 'tread') pose(p, 'tread'); }
    if (S.ok < 2 || S.end) { S.end = 1; yield* poolLeave(p); return; } const t0 = G.t, was = Math.floor(poolSkill(T ? q : p));
    while (!S.end && G.t - t0 < 75 && poolOpen(o) === P && poolIn(q) && p.needs.energy > -20 && q.needs.energy > -20) {
      if (T) { const c = P.cells.map(c => [Math.abs(Math.hypot(c[0] + .5 - q.x, c[1] + .5 - q.z) - 2), c]).sort((a, b) => a[0] - b[0])[0][1]; yield* poolSwim(p, P, c, poolPace(p), dt => poolTick(p, dt)); p.face = angTo(p, q.x, q.z); yield* wait(p, 7, { pose: 'tread', r: { social: .6 }, tick: dt => { poolTick(p, dt, .5); p.face = angTo(p, q.x, q.z); const R = rel(p, q); R.d = clamp(R.d + .18 * dt); learn(p, 'charisma', dt, .4); if (chance(dt * .1)) bubble(p, pick(['👍', '🙂', '🛟'])); } }); }
      else { const g = P.cells.filter(c => Math.hypot(c[0] + .5 - q.x, c[1] + .5 - q.z) < 1.8 && Math.hypot(c[0] + .5 - q.x, c[1] + .5 - q.z) > .7); if (g.length) yield* poolSwim(p, P, pick(g), poolPace(p) * .8, dt => poolTick(p, dt)); p.face = angTo(p, q.x, q.z); yield* wait(p, 3, { pose: 'tread', r: { fun: .8, social: .5 }, tick: dt => { poolTick(p, dt, .5); const R = rel(p, q); R.d = clamp(R.d + .22 * dt); } }); p.swim = Math.min(6, poolSkill(p) + .14 + poolSkill(q) * .012); if (chance(.3)) bubble(p, pick(['😬', '💪', '😄'])); if (was < 3 && poolSkill(p) >= 3) { S.end = 1; sparkle(p); snd('skill'); note(`${p.first} swims without armbands. ${q.first} only swallowed a little water`, '🏊', p); remember(p, '🏊', `Learned to swim. ${q.first} stood by`, 1); remember(q, '🛟', `Taught ${p.first} to swim`, 1); ev(p, 'do:swim'); ev(q, 'care'); } }
    }
    S.end = 1; yield* poolLeave(p); p._dip = G.t;
  }; return act;
}

/* ---------- ice ---------- */
/** gliding over the frozen pool; whoever is good at it turns pirouettes, whoever is not studies the ice from close by */
function* poolSkates(p, o, a) {
  const P0 = poolFor(o); if (!P0?.ice || !(yield* goto(p, poolShore(P0).map(e => [e[0], e[1]])))) return void noWay(p, o); p._skate = 1; a._t0 = G.t; let fell = 0; const good = () => (p.st.ice || 0) * .4 + p.skills.body * .5 + (p.age === 'child' ? 1 : 0);
  try { while (!poolDone(p, a, a.auto ? 60 : 200)) {
    const P = poolFor(o); if (!P?.ice) break; const mate = present().find(q => q !== p && q._skate && poolAt(...cellOf(q))), l = P.cells.filter(c => (Math.hypot(c[0] + .5 - p.x, c[1] + .5 - p.z) > 1.2 || P.cells.length < 4) && walkable(...c) && !L.objs.some(o => OBJ[o.type].layer === 'float' && cellsOf(o).some(q => q[0] === c[0] && q[1] === c[1]))); if (!l.length) break; const c = pick(l), sp = 1 + Math.min(good(), 8) * .12;
    for (const [gx, gz] of poolAt(...cellOf(p)) ? poolWay(P, cellOf(p), c) : [poolShore(P).filter(e => e[0] === cellOf(p)[0] && e[1] === cellOf(p)[1]).map(e => [e[2], e[3]])[0] || c, c]) for (; ;) { const dx = gx + .5 - p.x, dz = gz + .5 - p.z, d = Math.hypot(dx, dz), dt = yield; if (d < .02) break; p.face = Math.atan2(dx, dz); p._pose = good() < 1.2 ? 'wobble' : 'skate'; const st = Math.min(d, sp * dt); p.x += dx / d * st; p.z += dz / d * st; p.needs.fun = clamp(p.needs.fun + .75 * dt); p.needs.energy = clamp(p.needs.energy - .06 * dt); learn(p, 'body', dt, .5); if (chance(dt * .5) && speed < 3) burst(p.x, POOLY + .03, p.z, 2, ['#ffffff'], { v: .3, up: .25, size: .025, life: .5 }); if (chance(dt * .2)) snd('skate', p); if (mate) { p.needs.social = clamp(p.needs.social + .7 * dt); const R = rel(p, mate); R.met = 1; R.d = clamp(R.d + .08 * dt); } }
    if (chance(.16 / (1 + good()))) { fell++; snd('fall', p); bubble(p, '😵'); burst(p.x, POOLY + .1, p.z, 12, ['#ffffff'], { v: .8, up: .7, size: .04, life: .7 }); p.needs.comfort = clamp(p.needs.comfort - 7); for (const q of present()) if (q !== p && dist(p, q) < 7 && big(q) && !asleep(q)) { bubble(q, '😂'); q._smile = G.t + 6; } yield* wait(p, 4.5, { pose: 'icefall' }); } else if (good() > 3 && chance(.35)) { yield* wait(p, 3.2, { pose: 'spin', r: { fun: 2 } }); for (const q of present()) if (q !== p && dist(p, q) < 7 && big(q) && !asleep(q) && chance(.5)) bubble(q, '👏'); }
  } } finally { p._skate = 0; p.st.ice = Math.min(12, (p.st.ice || 0) + .6); }
  ev(p, 'do:skate'); p._dip = G.t; if (p.hh) { if (fell > 2 && !(p.st.icefell > 0)) { bump(p, 'icefell'); remember(p, '⛸️', `Went skating and got to know the ice from close by, ${fell} times`, 0); } else poolTell(p, 'skated', 'Skated on our own pool', '⛸️'); } const P = poolFor(o); if (P && poolAt(...cellOf(p)) && poolShore(P).length) yield* goto(p, poolShore(P).map(e => [e[0], e[1]]));
}

/* ---------- trouble ---------- */
/** nobody sinks by surprise here: first a call for help, then somebody runs */
function poolSos(p) {
  return { n: 'Call for help', ic: '🆘', key: 'faint', lock: 1, run: 1, auto: false, save: ['poolsos'], gen: function* (q) {
    for (; ;) { const P = poolOf(...cellOf(q)); if (!P || P.ice || !poolIn(q)) { q.sos = 0; return; } if (poolShore(P).some(e => poolRung(...e)) && !q._pull) { yield* poolLeave(q); q.sos = 0; bubble(q, '😮‍💨'); return; } const dt = yield; q._pose = 'help'; q._suit = G.t + 14; q.needs.energy = Math.max(q.needs.energy, -92); if (chance(dt * .16)) { bubble(q, '🆘'); poolRipple(q.x, q.z, 1.5); } if (chance(dt * .05)) snd('cry', q); }
  } };
}
/** the one who heard it runs, kneels down and pulls */
function poolRescue(q) {
  return { n: `Pull ${q.first} out`, ic: '🛟', key: 'rescue', run: 1, lock: 1, auto: false, save: ['poolpull', q.id], gen: function* (p) {
    const P = poolOf(...cellOf(q)); if (!P || !poolIn(q)) return; const l = poolShore(P); if (!l.length) { p._noPull = G.t; return; } p._rush = 1; const c = cellOf(q); l.sort((a, b) => Math.hypot(a[2] - c[0], a[3] - c[1]) - Math.hypot(b[2] - c[0], b[3] - c[1])); const t = taken(p), near = l.filter(e => !t.has(pi(e[0], e[1]))).slice(0, 6); if (!(yield* goto(p, (near.length ? near : l).map(e => [e[0], e[1]]), 1))) { p._noPull = G.t; note(`${p.first} cannot get to the pool to help`, '🚧', p, 1); return; }
    const m = cellOf(p), e = l.find(e => e[0] === m[0] && e[1] === m[1]); if (!e || !poolIn(q)) return; p.face = Math.atan2(e[2] - e[0], e[3] - e[1]); q._pull = 1; bubble(p, '🛟'); try { let g = 0; while (Math.hypot(e[2] + .5 - q.x, e[3] + .5 - q.z) > .05 && g < 25) { const dt = yield, dx = e[2] + .5 - q.x, dz = e[3] + .5 - q.z, d = Math.hypot(dx, dz), st = Math.min(d, .7 * dt); g += dt; if (p._pose !== 'haul') pose(p, 'haul'); q.x += dx / d * st; q.z += dz / d * st; } yield* wait(p, 2, { pose: 'haul' }); } finally { q._pull = 0; } if (!poolIn(q)) return; poolSaved(q, p, e);
    yield* wait(p, 3, { pose: 'haul' }); pose(p, 'idle');
  } };
}
/** q is on dry land again */
function poolSaved(q, p, e) {
  const bad = (q.sos || 0) > 60; q.sos = 0; if (e) { const no = taken(q), f = [[e[1] - e[3], e[2] - e[0]], [e[3] - e[1], e[0] - e[2]]].map(([a, b]) => [e[0] + a, e[1] + b]).find(c => walkable(...c) && !no.has(pi(...c)) && canStep(e[0], e[1], c[0] - e[0], c[1] - e[1])) || [e[0], e[1]]; q._ent = { k: 'haul', e }; q.x = f[0] + .5; q.z = f[1] + .5; } else { const c = findNearCell(q); q.x = c[0] + .5; q.z = c[1] + .5; }
  if (q._cur) finish(q, true); q._q = []; q.needs.energy = Math.max(q.needs.energy, -70); q.needs.comfort = clamp(q.needs.comfort - 25); ev(q, 'sos'); if (p) { const R = rel(q, p); R.met = 1; R.d = clamp(R.d + 14); R.l = clamp((R.l || 0) + 8); rel(p, q).d = clamp(rel(p, q).d + 5); if (q.hh) remember(q, '🛟', `${p.first} pulled me out of the pool`, bad ? 0 : 1); if (p.hh) remember(p, '🛟', `Pulled ${q.first} out of the pool`, 1); note(`${p.first} pulled ${q.first} out of the water. A ladder would be cheaper than a scare like that`, '🛟', q); }
  enqueue(q, { n: 'Catch breath', ic: '😮‍💨', auto: false, gen: function* (a) { a._suit = G.t + 14; yield* wait(a, 2); yield* wait(a, 9, { pose: 'towel', prop: 'towel', r: { comfort: 1.5 } }); a._suit = 0; } });
}
/** once a minute: who is in the water, who has to come out, who is in poolTrouble, who helps */
function poolRules() {
  if (!pools.length || G.out) return; for (const o of L.objs) if (o.type === 'puddle' && poolAt(o.x, o.z)) { removeObj(o); break; }
  for (const p of present()) {
    if (p.age === 'baby' || p.age === 'toddler' || p._carried || p._dying) continue; const wet = poolIn(p) && !p._on; if (!wet) { if (p.sos) p.sos = 0; continue; } const P = poolOf(...cellOf(p)); if (!P) continue; const k = p._cur?.a.key, water = k && ACTS[k]?.water; p._suit = G.t + 14; if (!water && k !== 'faint') poolTick(p, .6, .6);
    if (k === 'faint' && p._cur.a.lock) { poolTrouble(p, P); continue; } if (!poolExit(p, P)) { if (p._cur || p._q.length) { p._q = []; if (!p._hold) finish(p, true); } if (p._hold) continue; enqueue(p, poolSos(p)); poolTrouble(p, P); continue; }
    if (p.needs.energy < -40 && k !== 'poolout') { if (!p._hold) { stopAll(p); enqueue(p, { n: 'Get out of the water', ic: '🥵', key: 'poolout', auto: false, save: ['poolback'], gen: function* (q) { yield* poolLeave(q); } }); } }
    else if (!p._cur && !p._q.length && p._idle > 3) enqueue(p, { n: 'Get out of the water', ic: '🏊', key: 'poolout', auto: true, save: ['poolback'], gen: function* (q) { yield* poolLeave(q); } });
  }
}
function poolTrouble(p, P) {
  p.sos = (p.sos || 0) + 1; const s = p.sos, child = p.age === 'child' || p.age === 'teen'; if (s === 1) { snd('alarm'); if (p.hh) follow = p; note(`${p.first} cannot get out of the pool and is calling for help`, '🆘', p, 1); } else if (s === 90) note(`${p.first} is still in the pool and very tired. A ladder or steps would help at once`, '🆘', p, 1); else if (s === 240 && !child) note(`${p.first} cannot hold on for ever. Put a ladder into the pool`, '🆘', p, 1); else if (s === 480 && !child) note(`Last warning: ${p.first} is losing all strength in the pool`, '🆘', p, 1);
  const on = present().some(q => q._cur?.a.key === 'rescue' || q._q.some(a => a.key === 'rescue')); if (!on && s % 3 === 1) {
    const l = present().filter(q => q !== p && !little(q) && q.age !== 'child' && !q.ghost && !q.svc && !q._carried && !q._dying && !(poolIn(q) && !q._on) && !(q._noPull > G.t - 60) && (q.hh || q.visit)), q = l.filter(q => !asleep(q) || s > 10).sort((a, b) => (asleep(a) ? 20 : 0) + dist(a, p) - (asleep(b) ? 20 : 0) - dist(b, p))[0]; if (q && !q._hold && !q._cur?.a.lock) { stopAll(q); if (q._on) release(q); enqueue(q, poolRescue(p), true); return; }
    if (!l.length && s > (hourDark() ? 120 : 45) && !G.trip) { const n = pick(towns().filter(q => atHome(q) && big(q) && q.age !== 'child' && !(q._noPull > G.t - 600))); if (n && s < 400) { bring(n, chance(.5) ? -8 : LW + 8); n.visit = G.t + 120; note(`${n.first} from next door heard the shouting and comes running`, '🏃', n); enqueue(n, poolRescue(p), true); return; } }
  }
  if ((child || !p.hh || p.age === 'elder' && s < 600) && s >= 260 && (child || !p.hh)) { note(`The fire brigade lifted ${p.first} out of the pool and left a leaflet about ladders`, '🚒', p); poolSaved(p, null, null); if (p.hh && G.money > 80) pay(-80); return; }
  if (s >= 600 && p.hh && !child) { p.sos = 0; die(p, 'did not get out of the pool', 'water'); }
}
Object.assign(RESUME, { poolsos: p => poolSos(p), poolpull: (p, id) => { const q = byId(id); return q && !q.away && poolIn(q) ? poolRescue(q) : null; }, poolback: p => poolIn(p) ? { n: 'Get out of the water', ic: '🏊', key: 'poolout', auto: true, save: ['poolback'], gen: function* (q) { yield* poolLeave(q); } } : null });
SHADE.water = ['#5fd0e8', .45]; HAUNTS.water = g => { const P = pools[0]; return P && !P.ice && poolShore(P).length ? [poolShore(P).map(e => [e[0], e[1]]), () => { poolSplash(P.cells[0][0] + .5, P.cells[0][1] + .5, 1.6, g); return `${g.first}’s ghost has been swimming. There are no wet footprints`; }] : HAUNTS.age(g); };

/* ---------- hooks into the rest ---------- */
buildHook('everyMinute', g => { g(); poolRules(); });
/** in the water nobody walks at walking speed */
buildHook('tickPerson', (g, p, dt) => { if (pools.length && !p.away && !p._on && (p._pose === 'walk' || p._pose === 'run') && poolIn(p)) { dt *= p._pose === 'run' ? .4 : .5; } g(p, dt); });
/** swimwear: from the way to the water until the towel has done its work */
const poolDress = p => pools.length && p.age !== 'baby' && p.age !== 'toddler' && !p.away && !p._skate && (p._suit > G.t || poolWetNow(p._v)) && p._pose !== 'sleep' && !p.svc;
buildHook('dressFor', (g, p) => { if (!poolDress(p) || p.ghost) return g(p); const s = p._pose; p._pose = 'soak'; g(p); p._pose = s; });
buildHook('fillDefaults', (g, G) => { g(G); for (const p of G.people) if (p.swim === undefined) p.swim = p.age === 'child' || p.age === 'toddler' || p.age === 'baby' ? 0 : 3 + (p.id * 7 % 5); });

/* ---------- a party at the pool ---------- */
EVENTS.poolparty = { n: 'Pool party', ic: '🍹', w: ['The pool party fell into the water', 'A pool party with more towels than guests', 'A good pool party', 'A really great pool party', 'A legendary pool party. Somebody’s trousers are still in the tree'] }; PARTY.poolparty = [120, 'Pool party'];
buildHook('startParty', (g, p, k = 'party') => { if (k !== 'poolparty') return g(p, k); const l = towns().filter(q => atHome(q) && big(q) && !((q.rel[p.id]?.d || 0) < -20)).sort((a, b) => (p.rel[b.id]?.d || 0) - (p.rel[a.id]?.d || 0)).slice(0, 5); startEvent(k, p, [], 300, l.map((q, i) => ({ id: q.id, t: G.t + 4 + i * 9 }))); note('Pool party! Something to eat, some music, and the first one in the water wins', '🍹', p); snd('fanfare'); });
buildHook('endEvent', g => { const E = G.event, h = E?.k === 'poolparty' && evLevel(E.s) > 2 && byId(E.host); g(); if (h) ev(h, 'poolparty'); });
{ const e = { sub: 1, n: 'Pool party ($120)', ic: '🍹', g: 'Throw a party', ok: p => G.money >= 120 && !G.event && !G.out && hour() > 9 && hour() < 21 && pools.some(P => !P.ice), f: p => { pay(-120); startParty(p, 'poolparty'); } }, l = Object.entries(PHONE), at = l.findIndex(q => q[0] === 'wedding') + 1; for (const k of Object.keys(PHONE)) delete PHONE[k]; for (const [k, v] of [...l.slice(0, at), ['poolparty', e], ...l.slice(at)]) PHONE[k] = v; }
/** the teams SELF and LOOKS: whoever loves sport is drawn to the water */
if (typeof HOBBY_OF !== 'undefined') Object.assign(HOBBY_OF, { swim: 'sport', pooldive: 'sport', poolskate: 'sport' });
