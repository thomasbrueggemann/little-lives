/* ============================================================
   Cars that belong to somebody: buying and parking them, going to work and
   into town with them, driving lessons, dirt, rust, thieves, and one wreck.
   A car on the road carries out: { k, by, until }; whoever sits in it carries
   away.car. What moves on the screen is only a picture of that, so a saved
   game can start again at any point.
   ============================================================ */
{ const { career, reward } = CATS; delete CATS.career; delete CATS.reward; Object.assign(CATS, { car: 'Cars', career, reward }); }
FLOORS.drive = ['Driveway paving', 4, 'stone', '#a9a7a2', '#97958f'];
const carSeats = k => CARS[k].seats.map(s => ({ on: [s[0], s[1], s[2], 0, 'sit'] })), CARDO = ['cartown', 'carspin', 'carlesson', 'carsit', 'carradio', 'musicoff', 'carwash', 'cartinker', 'repair', 'carhorn'];
Object.assign(OBJ, {
  carwreck: { n: 'Rusty Duchess', pn: 1, cat: 'car', car: 1, p: 650, w: 2, d: 5, env: -4, cols: ['#2f6f5a', '#7a1f2b', '#efe2c8', '#27405f'], slots: carSeats('carduchess'), acts: ['carbody', 'careng', 'carsit'], tr: { sk: 'mechanical' }, d1: 'Four wheels, two of them attached. Under the rust sleeps something with a past. Needs patience, and somebody to hold the torch.' },
  carpip: { n: 'Pip runabout', pn: 1, cat: 'car', car: 1, p: 1450, w: 2, d: 4, env: 1, rust: .75, cols: ['#8fc9bd', '#e2b93b', '#d8674f', '#e9e4d6'], slots: carSeats('carpip'), acts: CARDO, d1: 'Third owner. The second one left a map, half a sandwich and no explanation. Seats four who like each other.' },
  carjun: { n: 'Marlow saloon', pn: 1, cat: 'car', car: 1, p: 3900, w: 2, d: 5, env: 3, q: 1.15, cols: ['#3d5a98', '#8a8f94', '#7a1f2b', '#2f4f3f', '#e9e4d6'], slots: carSeats('carjun'), acts: CARDO, d1: 'So sensible that thieves ask twice. Seats five and has a cup holder for four of them.' },
  carbarge: { n: 'Barge estate', pn: 1, cat: 'car', car: 1, p: 6200, w: 2, d: 5, env: 3, q: 1.25, cols: ['#c9a35a', '#3f7f86', '#6b3f2f', '#d9d4c8'], slots: carSeats('carbarge'), acts: CARDO, d1: 'Room for eight, a cello and everything that was only going to stay in the boot until spring.' },
  carvesper: { n: 'Vesper sports car', pn: 1, cat: 'car', car: 1, p: 14800, w: 2, d: 4, env: 9, q: 1.7, cols: ['#c9302c', '#e9a13b', '#22252b', '#5b3a86'], slots: carSeats('carvesper'), acts: CARDO, d1: 'Seats two and one opinion. The boot holds a toothbrush. The neighbours will suddenly need to water something.' },
  carduchess: { n: 'Duchess', pn: 1, cat: 'classic', car: 1, p: 7200, w: 2, d: 5, env: 10, q: 1.5, sys: 1, cols: ['#2f6f5a', '#7a1f2b', '#efe2c8', '#27405f'], slots: carSeats('carduchess'), acts: CARDO, d1: 'Restored by hand, at weekends, with words that are not in the manual.' },
  carport: { n: 'Carport', cat: 'car', p: 480, w: 2, d: 5, env: 1, layer: 'roof', cols: ['#8a6a4c', '#e9e4d6', '#4a4f55'], acts: [], d1: 'A roof on six legs. Keeps off rain, rust and pigeons with a grudge.' },
  caralarm: { n: 'Car alarm', cat: 'car', p: 240, w: 1, d: 1, env: 0, cols: ['#3a3d42'], acts: [], d1: 'Watches every car within five steps. Goes off for thieves, and once a year for a hedgehog.' },
});
MODEL.carport = c => [...[-1, 1].flatMap(x => [-2.35, 0, 2.35].map(z => B(.09, 2.3, .09, 'wood:' + c, x * 1.02, 0, z))), ...[-1, 1].map(x => B(.08, .12, 5, 'wood:' + c, x * 1.02, 2.3, 0)), ...[-2.4, -1.6, -.8, 0, .8, 1.6, 2.4].map(z => B(2.2, .07, .07, 'wood:' + c, 0, 2.42, z)), (() => { const m = put(geo('carpr', () => new THREE.BoxGeometry(2.36, .025, 5.1)), '#ffffff', 0, 2.51, 0); m.material = geo('carpm', () => mat('#dfe9ec', { transparent: true, opacity: .34, roughness: .25, depthWrite: false })); return m; })()];
/** cars as small as on the map of the town; everywhere else they are built in 3b-cars.js */
for (const t in OBJ) if (OBJ[t].car) MODEL[t] = c => { const S = CARS[t === 'carwreck' ? 'carduchess' : t], p = 'gloss:' + (t === 'carwreck' ? '#8a5636' : c), l = [R(S.W * 1.9, S.belt - .28, S.L * 2, p, 0, .28, 0, .16), ...[-1, 1].flatMap(x => [S.wz ? S.wz[0] : 1, S.wz ? S.wz[1] : -1].map(z => R(.2, S.wr * 2, S.wr * 2, 'plas:#1d1f22', x * S.W * .88, 0, z, S.wr * .9)))]; if (!S.open) l.push(R(S.W * 1.6, .44, S.L * (S.van ? 1.35 : 1), 'plas:#2b353b', 0, S.belt - .02, S.van ? -.35 : -.15, .14), R(S.W * 1.5, .06, S.L * (S.van ? 1.2 : .7), p, 0, S.belt + .4, S.van ? -.35 : -.15, .03)); return l; };
for (const t in OBJ) if (OBJ[t].car) OBJ[t].ground = 1;
MODEL.caralarm = c => [C(.1, .05, STEEL, 0, 0, 0), C(.035, .95, 'metal:' + c, 0, 0, 0), R(.2, .26, .14, 'plas:' + c, 0, .9, 0, .03), S(.035, 'LAMP#ff5a45', 0, 1.2, 0), B(.12, .07, .01, 'plas:#cfd6d8', 0, 1.02, .072)];

/* ---------- small helpers ---------- */
const carHook = (n, f) => { const g = window[n]; window[n] = function (...a) { return f(g, ...a); }; };
const isCar = o => !!OBJ[o.type]?.car, carKind = t => t === 'carwreck' ? 'carduchess' : t, carById = id => homeLot()?.objs.find(o => o.id === id && isCar(o)), carColor = o => OBJ[o.type].cols[o.c || 0] || OBJ[o.type].cols[0];
const canDrive = p => grown(p) || (p.age === 'teen' && p.drv >= 100), inCar = (p, o) => p.away?.car === o.id;
/** at home, in one piece and not on its way */
const carHome = o => !o.out && !o._go && !o._run && !o.fire && !G.out && L?.objs.includes(o), carFine = o => carHome(o) && o.type !== 'carwreck' && !o.broken && !wayOf(o.type, o.x, o.z, o.r, o).block;
/** nobody small may be left alone when these people drive off */
const leavesKids = ids => fam().some(q => (little(q) || q.age === 'child') && !q.away && !ids.includes(q.id)) && !fam().some(q => !q.away && !ids.includes(q.id) && (grown(q) || q.age === 'teen'));
/** the best car for so many people: everybody has a seat, and the good one first */
const bestCar = n => carsHome().filter(carFine).sort((a, b) => (OBJ[b.type].slots.length >= n) - (OBJ[a.type].slots.length >= n) || (OBJ[a.type].slots.length >= n ? carWorth(b) - carWorth(a) : OBJ[b.type].slots.length - OBJ[a.type].slots.length))[0], carsHome = () => homeLot().objs.filter(isCar);
/** what a car is worth today: miles, days, rust and scratches count, except with a classic */
function carWorth(o) {
  const p = OBJ[o.type].p; if (o.type === 'carwreck') return Math.round(p * .8 + ((o.fix || 0) + (o.eng || 0)) * 16); const old = o.type === 'carduchess' ? 0 : Math.min(.55, Math.max(0, day() - (o.born ?? day())) * .012 + (o.km || 0) * .004);
  return Math.max(60, Math.round(p * .85 * (1 - old) * (1 - (o.wear || 0) * .0035) * (1 - Math.min(3, o.scr || 0) * .04) * (o.broken ? .8 : 1)));
}
/** what somebody pays for a thing one wants to get rid of */
const resale = o => isCar(o) ? carWorth(o) : OBJ[o.type].p * .8;

/* ---------- a place to park: a car needs a paved way that goes straight to the street ---------- */
/** the way of a car from its place to the street: what is in the way, which cells need paving, and what that costs */
function wayOf(t, x, z, r, me) {
  const [w, d] = foot({ type: t, r }), bare2 = []; let block = r & 1 ? 'turn' : z >= LD ? 'out' : null;
  for (let b = z; b < LD; b++) for (let a = x; a < x + w; a++) { if (!inLot(a, b)) { block ||= 'out'; continue; } const e = L.walls[edgeTo(a, b, 0, 1)], f = a > x && L.walls[edgeTo(a, b, -1, 0)]; if (e || f) block ||= 'wall'; if (!L.floor[idx(a, b)]) bare2.push(idx(a, b)); }
  if (!block) for (const o of L.objs) { if (o === me || OBJ[o.type].layer) continue; const [ow, od] = foot(o); if (x < o.x + ow && x + w > o.x && z + d < o.z + od && o.z < LD && o.z + od > z) { block = o; break; } } return { block, bare: bare2, cost: bare2.length * FLOORS.drive[1] };
}
/** is this on somebody's way to the street? */
const onDrive = (t, x, z, r, me) => { const [w, d] = foot({ type: t, r }); return z < LD && L.objs.some(o => { if (o === me || !isCar(o)) return false; const f = foot(o); return x < o.x + f[0] && x + w > o.x && z + d > o.z; }); };
carHook('canPlace', (g, t, x, z, r, me) => g(t, x, z, r, me) && (OBJ[t].car ? !wayOf(t, x, z, r, me).block : !!OBJ[t].layer || !onDrive(t, x, z, r, me)));
carHook('noRoom', (g, t, x, z, r) => {
  if (!OBJ[t].car) return !OBJ[t].layer && onDrive(t, x, z, r) ? 'The car needs this way to the street' : g(t, x, z, r); const b = wayOf(t, x, z, r).block, [w, d] = foot({ type: t, r }); if (x < 0 || z < 0 || x + w > LW || z + d > LD) return g(t, x, z, r);
  return wayText(b) || g(t, x, z, r);
});
const wayText = b => b === 'wall' ? 'A wall is in the way to the street' : b === 'fence' ? 'A fence is in the way to the street' : b === 'hedge' ? 'A hedge is in the way to the street' : b?.type ? `No way to the street: ${OBJ[b.type].n}` : '';
carHook('refreshBlock', g => { g(); for (const o of L.objs) if (isCar(o) && o.out) { const [w, d] = foot(o); for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) cost[pi(o.x + a, o.z + b)] = 1; } for (const i of carLane) cost[i] = -1; });
/** a car in the hand looks for the nearest place where it could stand */
carHook('placeCell', (g, at) => { const c = g(at), t = tool.t; if (!OBJ[t]?.car || canPlace(t, ...c, tool.r)) return c; let best = null, bd = 6.5; for (let a = -5; a < 6; a++) for (let b = -6; b < 7; b++) { const D = Math.hypot(a, b); if (D < bd && canPlace(t, c[0] + a, c[1] + b, tool.r)) { bd = D; best = [c[0] + a, c[1] + b]; } } return best || c; });
carHook('rotateHeld', (g, d) => g(OBJ[tool?.t]?.car ? 2 : d));
carHook('hoverTool', (g, ...a) => {
  const t = tool, D = OBJ[t?.t]; if (!D?.car || t.k !== 'place') return g(...a); if (!t._drive) { t._drive = 1; if (!t.moving) { t.r = 2; makeGhost(); $('#info').textContent = 'A car needs a paved way to the street. It is laid when you put the car down.'; } } g(...a); if (tool !== t || !t.at) return; const W = wayOf(t.t, ...t.at, t.r); if (t.ok) for (const i of W.bare) showCells(i % LW, Math.floor(i / LW), i % LW, Math.floor(i / LW));
  if (t.ok && W.cost) { const all = W.cost + (t.moving ? 0 : D.p); costAt(all > G.money ? `Not enough money: ${money(all)}` : t.moving ? `${money(W.cost)} for the driveway` : `${money(D.p)} and ${money(W.cost)} for the driveway`, all > G.money); }
});
carHook('toolUp', (g, ...a) => {
  const t = tool, D = OBJ[t?.t]; if (!D?.car || t.k !== 'place') return g(...a); hoverTool(a[0], a[1], a[3]); const W = t.at && t.ok ? wayOf(t.t, ...t.at, t.r) : null, m = t.moving; if (W && G.money < W.cost + (m ? 0 : D.p)) { snd('deny'); note('Not enough money', '🙅'); return; }
  const n = L.objs.length; g(...a); const o = L.objs[L.objs.length - 1]; if (!W || L.objs.length <= n || o.type !== t.t) return; if (W.cost) { pay(-W.cost); for (const i of W.bare) L.floor[i] = 'drive'; rebuildFloors(); refreshRooms(); blockDirty = true; } drawAprons(); if (!m) newCar(o);
});
function newCar(o) {
  o.born = day(); o.km = 0; o.wear = o.type === 'carpip' ? 42 : 0; o.dirt = o.type === 'carpip' ? 30 : o.type === 'carwreck' ? 70 : 0; const n = OBJ[o.type].n; for (const p of fam()) if (big(p) && !p.away) remember(p, '🚗', `The day the ${n} came home`, 1);
  if (o.type === 'carwreck') note('Click the wreck to work on its body and its engine. Two people get on faster than one', '🔧'); else if (!G.st.car) note('The car takes you to work and into town now. Click it for more', '🚗'); G.st.car = 1;
}

/* ---------- what stands and moves on the screen ---------- */
carHook('objModel', (g, t, c) => { if (!OBJ[t]?.car) return g(t, c); const m = buildCar(carKind(t), carColor({ type: t, c })); dressCar(m, { type: t, wear: t === 'carpip' ? 42 : 0, dirt: t === 'carwreck' ? 40 : 0 }); return m; });
const carHostOf = o => o._run?.g || o._kerb?.g || (o.out ? null : o._m), carAtLocal = (g, x, z) => { const c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y); return [g.position.x + x * c + z * s, g.position.z - x * s + z * c]; };
const carDoorZ = k => (CARS[k].door[0] + CARS[k].door[1]) / 2;
/** the same car once more, for driving; the parked one hides meanwhile */
function ownEntity(o, x) { const k = carKind(o.type), g = buildCar(k, carColor(o)), c = { g, k, own: o.id, o, v: 0, len: CARS[k].L, x, path: carPath(o), jolt: o._go?.k === 'lesson' }; dressCar(g, o); scene.add(g); cars.push(c); o._run = c; return c; }
function ownOut(o) { const c = ownEntity(o, center(o)[0]); Object.assign(c, { dir: 1, ph: 'yard', s: 0, on: 0 }); carStand(c.g, ...center(o), o.r * Math.PI / 2); blockDirty = true; lotVer++; return c; }
function ownIn(o) { const c = ownEntity(o, -45); Object.assign(c, { dir: -1, ph: 'lane', on: 1, v: 9 }); carStand(c.g, -45, ROADZ, Math.PI / 2); return c; }
function dropRun(o) { const c = o._run; o._run = null; if (!c) return; freeLane(c); scene.remove(c.g); const i = cars.indexOf(c); if (i >= 0) cars.splice(i, 1); }
const TOWNX = 4;
function kerbCar(k, color, x, more) { const g = buildCar(k, color, more.low); carStand(g, x, KERBSIDE, Math.PI / 2); scene.add(g); const c = { g, k, x, len: CARS[k].L, v: 0, ...more }; kerbCars.push(c); return c; }
/** nobody is passing just now */
const roadFree = x => !cars.some(c => (c.on ?? 1) && c.x > x - 13 && c.x < x + 6.5);
/** leaves the kerb and joins the traffic */
function kerbOff(c) { const i = kerbCars.indexOf(c); if (i >= 0) kerbCars.splice(i, 1); Object.assign(c, { stop: c.x, left: true, here: true, park: 0, on: 1 }); cars.push(c); return c; }
/** once a frame: parked cars, their doors and lamps, and the drives that lead to them */
function tendCars(dt) {
  if (!G || !L) return; for (const o of L.objs) if (isCar(o) && o._m) { const c = o._run; dressCar(o._m, o); if (c) dressCar(c.g, o); o._m.visible = !o.out && !c; if (c && c.dir > 0 && c.x > 69) { o._run = null; for (const p of G.people) if (p._ride?.o === o) p._ride = null; } carDoors(c ? c.g : o._m, o, dt); if (!c) carLights(o._m, o._go && dark > .35 ? 1 : o._blink > 0 && (o._blink -= dt) % .7 > .35 ? 2 : 0); if (speed && !o.out && o.music && G.t - (o.on || -99) < 1 && chance(dt * 1.4)) { const [x, z] = center(o); burst(x, 1.4, z, 1, ['#ffd36b', '#ff8fa8', '#8fd3ff'], { v: .3, up: .8, g: -.1, size: .09 }); } }
  if (G.out?.car) { const o = carById(G.out.car); if (o && !o._kerb && !o._run) o._kerb = kerbCar(carKind(o.type), carColor(o), TOWNX, { o }); if (o?._kerb) { dressCar(o._kerb.g, o); carDoors(o._kerb.g, o, dt); } }
  for (const c of [...kerbCars]) if (c.who) { const q = byId(c.who); carDoors(c.g, c, dt); if ((!q || q.away || q.hh) && !(q?._ride?.c === c && q._ride.t < 1) && roadFree(c.x)) { if (q) q.kx = null; kerbOff(c); snd('cardrive', c.g.position); } }
  if (aprons.n !== apronKey()) drawAprons();
}
/** the doors open while somebody gets in or out */
function carDoors(g, o, dt) { const u = g.userData, S = CARS[u.k], z = carDoorZ(u.k); u.doors.forEach((d, i) => { const s = i ? -1 : 1, [X, Z] = carAtLocal(g, s * (S.W + .25), z), open = G.people.some(p => { const r = p._ride; if (r && (r.o === o || r.c === o)) return r.t < 1 && r.s === s; const v = p._v; return !p.away && v && (v.path?.length || p._on?.o !== o) && (p._on?.o === o || v.car === o) && Math.hypot(v.x - X, v.z - Z) < .95; }); const a = d.rotation.y + ((open ? -s * 1.05 : 0) - d.rotation.y) * (1 - Math.exp(-dt * 9)); if (open !== !!d.userData.open) { d.userData.open = open; snd('cardoor', { x: X, z: Z }); } d.rotation.y = Math.abs(a) < .002 ? 0 : a; }); }
/** people in a car that is on its way are away for the game, but one can see them */
const RIDEP = { d: 'drive', p: 'sit' };
carHook('syncView', (g, dt, t) => {
  g(dt, t); const go = speed ? Math.min(3, speed === 1 ? 1 : 2.2) : 0; for (const p of G.people) {
    const R0 = p._ride; if (!R0) continue; const g2 = R0.c ? R0.c.g : carHostOf(R0.o); if (!g2?.parent || !(p.away || R0.c) || p.away?.k === 'home') { p._ride = null; if (p.away && p._r) p._r.g.visible = false; continue; } if (!p._r) freshRig(p); const r = p._r, k = g2.userData.k, s = CARS[k].seats[R0.i] || CARS[k].seats[0], [x, z] = carAtLocal(g2, s[0], s[2]); R0.t = Math.min(1, (R0.t ?? 1) + dt * go * 1.7); const e = R0.t * R0.t * (3 - 2 * R0.t), f = R0.from || [x, z], q = r.P.q;
    r.g.visible = true; r.g.position.set(lerp(f[0], x, e), g2.position.y, lerp(f[1], z, e)); r.g.rotation.y = g2.rotation.y; p._f = g2.rotation.y; r.hop = 0; r.face.s = .5; animate(r, R0.t < .35 ? 'idle' : R0.i ? 'sit' : 'drive', r.tt = (r.tt || p.id) + dt * go, dt * (speed ? 1 : .0001) || .0001, e * (s[1] + (1 - q) * .2));
  }
});
POSE.drive = (T, t, r) => { POSE.sit(T, t, r); T.legL[0] = T.legR[0] = -1.32; T.shinL[0] = T.shinR[0] = .8; const a = Math.sin(t * .8 + r.seed) * .06; T.armL[0] = -.92 + a; T.armR[0] = -.92 - a; T.foreL[0] = T.foreR[0] = -.62; T.armL[2] = -.1; T.armR[2] = .1; T.head[1] = Math.sin(t * .5 + r.seed) * .16; };
for (const [n, s] of [['carkissL', 1], ['carkissR', -1]]) POSE[n] = (T, t, r) => { POSE.sit(T, t, r); T.chest[2] = -s * .2; T.spine[2] = -s * .16; T.head[1] = s * 1.05; T.chest[1] = s * .35; T.head[2] = -s * .06; T[s > 0 ? 'armL' : 'armR'][0] = -1.05; T[s > 0 ? 'foreL' : 'foreR'][0] = -.9; };
Object.assign(SIT, { drive: 1, carkissL: 1, carkissR: 1 });
/** somebody who sits down in a parked car goes in and out through its door */
carHook('wayOnto', (g, p, v) => {
  const o = p._on.o; if (!OBJ[o.type]?.car) return g(p, v); const S = CARS[carKind(o.type)], a = o.r * Math.PI / 2, lx = (v.x - center(o)[0]) * Math.cos(a) - (v.z - center(o)[1]) * Math.sin(a), s = Math.sign(lx) || 1, [x, z] = toWorld(o, s * (S.W + .26), carDoorZ(carKind(o.type)));
  return [[{ x, z, walk: 1, f: a - s * Math.PI / 2 }, { x: p.x, z: p.z, dur: .8, late: 'idle', f: a }], [{ x, z, dur: .7, pose: 'idle', y: 0 }]];
});
/* where a drive meets the street the kerb is lowered */
PROPS.sponge = () => [G3(R(.13, .07, .09, 'fab:#f2cf4a', 0, -.045, .02, .02)), 'R', [0, -.1, .02], [0, 0, 0]];
const aprons = new THREE.Group(); aprons.n = ''; const apronKey = () => L.objs.reduce((s, o) => isCar(o) ? s + o.x + ',' : s, G.out ? 'o' : 'h');
function drawAprons() {
  aprons.n = apronKey(); if (!aprons.parent) scene.add(aprons); wipe(aprons); if (G.out) return; const Z = new Quads(), M = floorMat('drive'), K = geo('carkerb', () => stdMat({ color: '#b9b3a7', roughness: .92 }, { snow: 1.6 })), UP = [0, 1, 0], P = [[LD + 1.55, .056], [LD + 1.98, .118], [LD + 2.2, .118], [LD + 2.62, .008]];
  for (const o of L.objs) if (isCar(o)) { const a = o.x + .02, b = o.x + foot(o)[0] - .02, q = (m, z0, y0, z1, y1) => Z.quad(m, [a, y1, z1], [b, y1, z1], [b, y0, z0], [a, y0, z0], UP, [a / 2, -z1 / 2, b / 2, -z1 / 2, b / 2, -z0 / 2, a / 2, -z0 / 2]); q(M, LD - .02, .013, LD + .1, .096); q(M, LD + .1, .096, LD + .3, .056); q(M, LD + .3, .056, LD + 1.55, .056); for (let i = 0; i < 3; i++) { const [z0, y0] = P[i], [z1, y1] = P[i + 1]; q(K, z0, y0, z1, y1); for (const [x, n] of [[a, -1], [b, 1]]) { const c = [[x, 0, n > 0 ? z1 : z0], [x, 0, n > 0 ? z0 : z1], [x, n > 0 ? y0 : y1, n > 0 ? z0 : z1], [x, n > 0 ? y1 : y0, n > 0 ? z1 : z0]]; Z.quad(K, ...c, [n, 0, 0], [0, 0, 1, 0, 1, 1, 0, 1]); } } }
  Z.build(aprons, false); aprons.children.forEach(m => { m.receiveShadow = true; });
}
carHook('clearWorld', g => { for (const o of [...(L?.objs || []), ...(G?.out?.lot?.objs || [])]) if (OBJ[o.type]?.car) o._run = o._go = o._kerb = null; if (G) for (const p of G.people) p._ride = null; kerbCars.forEach(c => scene.remove(c.g)); kerbCars.length = 0; carLane.clear(); g(); wipe(aprons); aprons.n = ''; });

/* ---------- getting in and out ---------- */
/** where to stand to open a door */
function carDoorCells(o) {
  const g = carHostOf(o) || o._m, k = carKind(o.type), S = CARS[k], z = carDoorZ(k); if (o._kerb) return [[TOWNX, LD + 1], [TOWNX + 1, LD + 1], [TOWNX - 1, LD + 1], [TOWNX + 2, LD + 1], [TOWNX, LD], [TOWNX + 1, LD]].filter(c => walkable(...c));
  const pts = [1, -1].map(s => carAtLocal(g, s * (S.W + .5), z)), all = cellsAround(o), l = all.filter(c => pts.some(q => Math.hypot(c[0] + .5 - q[0], c[1] + .5 - q[1]) < 1.35)); return l.length ? l : all;
}
/** walks to the car, opens the door and sits down. R: { k, by, until, n, l lesson, each: { id: [k, until] } } */
function* boardCar(p, o, R) {
  p._rush = 1; let ok; try { ok = yield* goto(p, carDoorCells(o), 0, 1); } finally { p._rush = 0; } const g = carHostOf(o); if (!ok || !g || (R !== o._go && R.k !== 'car')) { (R.miss ||= []).push(p.id); if (!ok) note(`${p.first} cannot get to the car`, '🚧', p, 1); return false; }
  const k = carKind(o.type), S = CARS[k], a = g.rotation.y, lx = (p.x - g.position.x) * Math.cos(a) - (p.z - g.position.z) * Math.sin(a), s = lx < 0 ? -1 : 1, pt = carAtLocal(g, s * (S.W + .27), carDoorZ(k)); p.face = angTo(p, ...pt); if (p._v) { p._v.path = [{ x: pt[0], z: pt[1], walk: 1, f: a - s * Math.PI / 2 }]; p._v.t = 0; for (let w = 0; p._v?.path?.length && w < 1.6; w += yield) pose(p, 'idle'); }
  const used = G.people.filter(q => q !== p && q._ride?.o === o).map(q => q._ride.i), i = p.id === R.by ? 0 : OBJ[o.type].slots.findIndex((x, j) => j && !used.includes(j)); if (i < 0) return false; const e = R.each?.[p.id] || [R.k, R.until];
  p._ride = { o, i, s, from: pt, t: 0 }; p.away = { k: e[0], until: e[1], n: R.n, car: o.id }; o.music = 0; return true;
}
/** out of the car, next to the door, not into somebody */
function stepOut(p, o, i = 0) {
  const g = carHostOf(o) || o._m, k = carKind(o.type), S = CARS[k], s = o._kerb ? 1 : (S.seats[i]?.[0] || -1) < 0 ? -1 : 1, t = taken(p), l = carDoorCells(o).sort((a, b) => { const q = carAtLocal(g, s * (S.W + .5), carDoorZ(k)); return Math.hypot(a[0] + .5 - q[0], a[1] + .5 - q[1]) - Math.hypot(b[0] + .5 - q[0], b[1] + .5 - q[1]); }), c = l.find(c => !t.has(pi(...c))) || !o._kerb && cellsAround(o).find(c => !t.has(pi(...c))); if (c) { p.x = c[0] + .5; p.z = c[1] + .5; } else toKerb(p);
  const sd = (p.x - g.position.x) * Math.cos(g.rotation.y) - (p.z - g.position.z) * Math.sin(g.rotation.y) < 0 ? -1 : 1, seat = carAtLocal(g, S.seats[i]?.[0] || 0, S.seats[i]?.[2] || 0), [x, z] = carAtLocal(g, sd * (S.W + .27), carDoorZ(k)); p._ride = null; if (!p._r) freshRig(p); p._f = g.rotation.y; p.face = angTo({ x, z }, p.x, p.z); if (speed < 3) p._v = { x: seat[0], z: seat[1], car: o, path: [{ x, z, dur: .55, pose: 'idle', y: 0 }, { x: p.x, z: p.z, walk: 1, f: p.face }], key: 0, back: null, t: 0, ox: 0, oz: 0, n: frameNo };
}
/** several people are to leave with the car. each: { id: [away.k, until] } */
function carParty(o, by, ids, k, until, n, ic, each) {
  const R0 = o._go = { k, by, ids, until, n, each, t: G.t }; for (const id of ids) { const q = byId(id); if (q._hold) q._hold = null; stopAll(q); if (q._on) release(q); enqueue(q, carAct(o, R0, ic)); } return R0;
}
const carAct = (o, R0, ic = '🚗') => ({ n: R0.n, ic, auto: false, key: 'commute', run: R0, save: ['carparty', o.id, R0.by, R0.ids, R0.k, R0.until, R0.n, R0.each || 0, ic], gen: q => boardCar(q, o, R0) });
RESUME.carparty = (p, id, by, ids, k, until, n, each, ic) => { const o = carById(id); if (!o || o.out || G.out || G.t > until) return null; const R0 = o._go || (o._go = { k, by, ids, until, n, each: each || undefined, t: G.t }); return carAct(o, R0, ic); };
/** the car does not start: more likely the more it is worn */
function carFails(o, p) { if (!chance(Math.max(0, ((o.wear || 0) - 38) / 62) * .2)) return false; o.broken = true; snd('carfail', o); note(`The ${OBJ[o.type].n} will not start. It sounds like an offended duck`, '🔧', p, 1); return true; }
/** a car that leaves takes nobody along by mistake: whoever sits in it or works on it stops */
function carClear(o) { for (const q of G.people) if (!q.away && (q._on?.o === o || q._cur?.a.o === o)) { finish(q, true); if (q._on) release(q); } }
/** a minute later: is everybody in? Then off, or out again */
function carGo(o) {
  const lift = q => { const k = o._go.each?.[q.id]?.[0] || o._go.k; if (k === 'work') q.jDay = day() - 1; if (k === 'school') q.wDay = day() - 1; };
  const R0 = o._go, l = R0.ids.map(byId).filter(Boolean), inn = l.filter(q => inCar(q, o)), wait = l.filter(q => !q.away && (q._cur?.a.run === R0 || q._q.some(a => a.run === R0))); if (wait.length && G.t < R0.t + 45) return; for (const q of wait) { q._q = q._q.filter(a => a.run !== R0); if (q._cur?.a.run === R0) finish(q, true); } for (const q of l) if (wait.includes(q) || R0.miss?.includes(q.id)) lift(q); if (R0.miss) o._no = G.t; if (!inn.length) { o._go = null; return; }
  const d = inn.find(q => q.id === R0.by) || inn.find(canDrive); if (!d || (R0.l && inn.length < 2) || (R0.k !== 'lesson' && !canDrive(d)) || wayOf(o.type, o.x, o.z, o.r, o).block || carFails(o, d)) { carOff(o, inn); return; }
  for (const q of inn) if (q._ride) q._ride.i = q === d ? 0 : q._ride.i || 1; for (const q of inn) if (q !== d) { if (q.away.k === d.away.k && Math.abs(q.away.until - d.away.until) < 50) q.away.until = d.away.until; else delete q.away.car; }
  carClear(o); o.out = { k: R0.k, by: d.id, until: d.away.until }; o.music = 0; snd('carstart', o); if (speed < 3) ownOut(o); else for (const q of inn) q._ride = null; o._go = null; blockDirty = true; lotVer++;
}
/** everybody out again; whoever has to be somewhere takes the lift */
function carOff(o, inn) { o._go = null; o._no = G.t; const D = day(); for (const q of inn) { const k = q.away.k, i = q._ride?.i || 0; q.away = null; stepOut(q, o, i); if (k === 'work') q.jDay = D - 1; if (k === 'school') q.wDay = D - 1; } if (o.broken) for (const q of inn) if (grown(q)) { bubble(q, '😤'); break; } }
/** the car is back in its place */
function carParked(o) { const k = o.out?.k; dropRun(o); o.out = null; blockDirty = true; lotVer++; if (o._m) o._m.visible = true; if (k !== 'found') { o.km = (o.km || 0) + 1; o.wear = Math.min(100, (o.wear || 0) + rnd(1, 2.2) * (o.type === 'carpip' ? 1.3 : o.type === 'carvesper' ? .8 : 1)); o.dirt = Math.min(100, (o.dirt || 0) + rnd(4, 9) * (isWinter() ? 1.5 : 1)); } if (L.objs.includes(o)) { refreshBlock(); const [w, d] = foot(o), a = cellsAround(o); for (const p of present()) if (!p._on && !p._carried && p.x > o.x && p.x < o.x + w && p.z > o.z && p.z < o.z + d && a.length) { const c = a.sort((x, y) => Math.hypot(x[0] + .5 - p.x, x[1] + .5 - p.z) - Math.hypot(y[0] + .5 - p.x, y[1] + .5 - p.z))[0]; p.x = c[0] + .5; p.z = c[1] + .5; } } }
/** somebody is out with the family car: true when the usual rules for coming home have to wait */
function carAway(p) {
  const a = p.away, o = carById(a.car); if (a.k === 'car') return false; if (!o || o.out?.k === 'stolen') { delete a.car; return false; } if (!o.out) { if (o._go) return true; if (canDrive(p) && a.until) o.out = { k: a.k, by: p.id, until: a.until }; else { delete a.car; return false; } }
  if (G.out) { if (G.t >= a.until) { o.out = null; delete a.car; } return false; } const c = o._run; if (c?.dir > 0 && G.t < a.until + 20) return true; if (G.t < a.until - 5) return true;
  if (c?.dir > 0) dropRun(o); if (!o._run && speed < 3) { ownIn(o).t0 = G.t; for (const q of G.people) if (inCar(q, o)) q._ride = { o, i: q.id === o.out.by ? 0 : 1 + G.people.filter(w => inCar(w, o) && w.id !== o.out.by).indexOf(q), t: 1 }; }
  const r = o._run; if (G.t < a.until || (r && !r.here && speed < 3 && G.t - r.t0 < 60)) return true; const k = o.out.k, by = o.out.by, l = G.people.filter(q => inCar(q, o)).map(q => [q, q._ride?.i || (q.id === by ? 0 : 1)]); snd('caroff', o); carParked(o); for (const [q, i] of l) backFrom(q, o, i, l); if (k !== 'work') ui('all'); return true;
}
carHook('tickPerson', (g, p, dt) => { if (p.away?.car && carAway(p)) return; return g(p, dt); });
/** what happens to somebody who gets out */
function backFrom(p, o, i, l) {
  const k = p.away.k; if (k === 'work' || k === 'school') { comeHome(p); if (!p.away) stepOut(p, o, i); return; } p.away = null; release(p); stepOut(p, o, i); if (k === 'spin') return spinDone(p, o, l.map(x => x[0])); if (k === 'lesson') return lessonDone(p, o, l.map(x => x[0]));
}

/* ---------- to work and to school ---------- */
carHook('dailyRoutine', (g, p) => { if (p.hh && !p.brk && !p.away && p.job && !G.out && !G.trip && p.jDay !== day() && workday(p) && canDrive(p)) workByCar(p); return g(p); });
function workByCar(p) {
  const h = hour(), D = day(), [s, e] = jobH(p); if (h < s - .7 || h >= s + 1) return; const o = bestCar(1); if (!o || o._no > G.t - 180 || leavesKids([p.id]) && fam().some(q => q.age === 'child' && !q.away && isSchoolDay() && q.wDay !== D && h < 7)) return; const at = v => D * 1440 + v * 60, n = OBJ[o.type].slots.length, each = { [p.id]: ['work', at(e)] }, kids = [], mates = [];
  for (const q of fam()) { if (q === p || q.away || q.brk || unwell(q) && q.ill.dec !== D || Object.keys(each).length >= n) continue; if (schoolAge(q) && isSchoolDay() && q.wDay !== D && h >= 7 && h < 8.7) { q.wDay = D; each[q.id] = ['school', at(14.5)]; kids.push(q); } else if (q.job && workday(q) && q.jDay !== D && Math.abs(jobH(q)[0] - s) <= 1 && !(canDrive(q) && carsHome().filter(carFine).length > 1)) { q.jDay = D; each[q.id] = ['work', at(jobH(q)[1])]; mates.push(q); } }
  p.jDay = D; const who = [...kids, ...mates]; note(mates.length ? `${p.first} drives to work and takes ${who.map(q => q.first).join(' and ')} along` : kids.length ? `${p.first} drives to work and drops ${kids.map(q => q.first).join(' and ')} at school` : `${p.first} drives to work`, '🚗', p); carParty(o, p.id, [p.id, ...who.map(q => q.id)], 'work', at(e), 'Drive to work', '🚗', each); }

/* ---------- into town ---------- */
carHook('travel', (g, to, ids, guests = [], kind = null) => {
  const was = G.trip; g(to, ids, guests, kind); const T = G.trip; if (!T || T === was) return; const who = T.ids.map(byId), d = who.find(p => grown(p)) || who.find(canDrive), o = d && (G.out ? G.out.car && carById(G.out.car) : bestCar(who.length)); if (!o) return;
  T.car = o.id; T.by = d.id; T.fit = [d, ...who.filter(p => p !== d)].slice(0, OBJ[o.type].slots.length).map(p => p.id); const c = T._c; if (T.fit.length === T.ids.length) { scene.remove(c.g); cars.splice(cars.indexOf(c), 1); T._c = null; } else c.need -= T.fit.length; if (!G.out) o._go = { k: 'trip', ids: T.fit, t: G.t, by: d.id };
});
/** the family car is out of the question after all */
function tripTaxi(T, o) { for (const id of T.fit || []) { const p = byId(id); if (!p) continue; if (p.away?.car) { const i = p._ride?.i || 0; p.away = null; if (o) stepOut(p, o, i); } p._trip = null; stopAll(p); } if (o?._go?.k === 'trip') o._go = null; T.fit = T.car = null; T.t = G.t; if (!T._c || !cars.includes(T._c)) { T._c = sendCar('#3d8a86', CURB[0], 50); T._c.need = 0; } T._c.need += T.ids.length; note('A taxi is coming instead', '🚕'); }
carHook('tickTrip', g => {
  const T = G.trip, o = T.car && carById(T.car); if (T.fit) { if (!o || (!T.off && !G.out && (o.broken || o.out))) tripTaxi(T, o); else { if (!G.out && !T.off && !o._go) o._go = { k: 'trip', ids: T.fit, t: G.t, by: T.by }; for (const id of T.fit) { const p = byId(id); if (p?.hh && !p.away && p._trip !== T.t && !p._cur?.a.trip && !p._q.some(a => a.trip)) { p._trip = T.t; stopAll(p); if (p._on) release(p); enqueue(p, { n: 'Get in the car', ic: '🚗', trip: 1, auto: false, gen: q => boardCar(q, o, { k: 'car', until: null, n: 'On the way', by: T.by }) }); } } } }
  const r = g(); if (!G.trip && T && o?._go?.k === 'trip') o._go = null; return r;
});
carHook('travelNow', g => {
  const T = G.trip, o = T?.fit && carById(T.car), inn = o ? T.fit.map(byId).filter(p => p && inCar(p, o)) : [], d = inn.find(p => p.id === T.by) || inn.find(canDrive);
  if (d && !T._gone) {
    if (!T.off) { if (G.out && speed < 3 && o._kerb && !roadFree(TOWNX)) return; if (!G.out && carFails(o, d)) { tripTaxi(T, o); return; } T.off = G.t; chipSig = ''; d._ride && (d._ride.i = 0); snd('carstart', G.out ? { x: TOWNX, z: LD + 3 } : o); if (speed < 3) { if (G.out) { const c = o._kerb; o._kerb = null; if (c) { o._run = kerbOff(c); c.own = o.id; c.o = o; c.dir = 1; c.ph = 'lane'; } } } if (!G.out) { carClear(o); o._go = null; o.out = { k: 'trip', by: d.id }; if (speed < 3) ownOut(o); } }
    if (speed < 3 && o._run && o._run.x < LW + 4 && G.t - T.off < 60) return; T._gone = 1; }
  const lost = inn.length && !d, out0 = G.out?.car; g(); for (const p of G.people) p._ride = null; for (const q of carsHome()) q._run = q._kerb = null;
  if (G.out) { const c = d ? o.id : null; if (out0 && out0 !== c) { const q = carById(out0); if (q) q.out = null; } if (lost && o) o.out = null; if (c) { G.out.car = c; tendCars(0); for (const p of inn) if (!p.away) stepOut(p, o, T.fit.indexOf(p.id)); } else delete G.out.car; autosave(); return; }
  const home = d && L.objs.find(q => q.id === o.id); if (!home) return; home.out = { k: 'trip', by: d.id, until: G.t }; for (const p of inn) if (!p.away) p.away = { k: 'ride', until: G.t, n: 'On the way home', car: home.id }; if (speed > 2) for (const p of inn) if (p.away?.car) carAway(p);
});

carHook('drawChip', g => { g(); if (G.trip?.off && !$('#event').hidden && !G.event) { $('#event button')?.remove(); const b = $('#event b'); if (b) setTx(b, '🚗 On the way'); } });

/* ---------- once a minute, once a day ---------- */
function carRules() {
  if (G.out) return; for (const o of L.objs) { if (!isCar(o)) continue; if (o._go && o._go.k !== 'trip') carGo(o); const u = o.out; if (!u) { if (o._go && o._go.k === 'trip' && !G.trip) o._go = null; continue; }
    if (u.k === 'stolen') { if (G.t > (u.back || u.t + 2880) && hour() > 9 && hour() < 19) carFound(o); } else if (u.k === 'found') { const c = o._run; if (!c && speed < 3 && !u.in) { u.in = G.t; ownIn(o); } else if (!c || c.here || G.t - u.in > 60 || speed > 2) { carParked(o); note(`The police brought back the ${OBJ[o.type].n}. The radio is on a channel nobody here admits to`, '🚓'); } } else if (!G.trip && !o._run && !G.people.some(p => inCar(p, o))) carParked(o); }
}
carHook('everyMinute', g => { g(); carRules(); });
function carDaily() { if (G.out) return; for (const o of L.objs) if (isCar(o) && !o.out) { const roof = L.objs.some(q => q.type === 'carport' && Math.abs(q.x - o.x) < 2 && Math.abs(q.z - o.z) < 4) || roomAt(o.x + .5, o.z + .5) > 0; if (!roof) o.dirt = Math.min(100, (o.dirt || 0) + 4); if (o.type === 'carpip' && !roof) o.wear = Math.min(100, (o.wear || 0) + .5); } }
carHook('hourly', (g, h) => { g(h); if (h === 4 && G) carDaily(); });

/* ---------- a drive for no reason, and driving lessons ---------- */
const freeMate = (p, f) => fam().filter(q => q !== p && big(q) && !q.away && !asleep(q) && !q._hold && !q._busySoc && !dueSoon(q) && q.needs.energy > -20 && (!q._cur || q._cur.a.auto) && f(q)).sort((a, b) => rel(p, b).d - rel(p, a).d)[0];
const learner = p => p.age === 'teen' && !(p.drv >= 100), tutorOf = p => learner(p) ? [freeMate(p, grown), p] : [p, freeMate(p, learner)];
Object.assign(ACTS, {
  cartown: { n: 'Drive into town', ic: '🗺️', ok: (p, o) => carFine(o) && !G.trip && fam().some(q => canDrive(q) && !q.away) && big(p), gen: function* (p) { if (p.hh) openMap(); } },
  carspin: { n: 'Go for a drive', ic: '🛣️', ad: { fun: 40, social: 4 }, auto: (p, o) => G.event || leavesKids([p.id]) || dueSoon(p) || hourDark() || isWinter() && !(p.pers.active > 7) || o.spin > G.t - 1200 ? -99 : 0, ok: (p, o) => carFine(o) && canDrive(p) && p.hh && !G.trip, gen: function* (p, o, x, A) {
    const q = freeMate(p, q => rel(p, q).d > 5 && (little(q) ? 0 : 1) && !(leavesKids([p.id, q.id]))) || (leavesKids([p.id]) ? freeMate(p, q => q.age === 'child') : null), ids = [p.id, ...(q && OBJ[o.type].slots.length > 1 ? [q.id] : [])]; if (leavesKids(ids)) { note('Somebody has to stay with the children', '🧸', p); return; } o.spin = G.t; const R0 = o._go = A.run = { k: 'spin', by: p.id, ids, until: G.t + 80, n: 'Go for a drive', t: G.t }; if (q && ids.length > 1) { stopAll(q); if (q._on) release(q); enqueue(q, carAct(o, R0)); } yield* boardCar(p, o, R0); } },
  carlesson: { n: 'Driving lesson', nm: p => { const [t, s] = tutorOf(p); return !t || !s ? 'Driving lesson' : learner(p) ? `Driving lesson with ${t.first}` : `Teach ${s.first} to drive`; }, ic: '🔰', ad: { fun: 1 }, auto: (p, o) => p.age === 'teen' && !G.event && !hourDark() && !(o.spin > G.t - 1000) && weekday() > 4 && !dueSoon(p) ? 9 : -99, ok: (p, o) => { if (!carFine(o) || G.trip || !p.hh || !big(p) || OBJ[o.type].slots.length < 2) return false; const [t, s] = tutorOf(p); return !!t && !!s; }, gen: function* (p, o, x, A) {
    const [t, s] = tutorOf(p); if (!t || !s) return; if (leavesKids([t.id, s.id])) { note('Somebody has to stay with the children', '🧸', p); return; } o.spin = G.t; const R0 = o._go = A.run = { k: 'lesson', l: 1, by: s.id, ids: [s.id, t.id], until: G.t + 90, n: 'Driving lesson', t: G.t }, q = p === t ? s : t; stopAll(q); if (q._on) release(q); enqueue(q, carAct(o, R0, '🔰')); yield* boardCar(p, o, R0); } },
  carsit: { n: 'Sit in the car', nm: (p, o) => { const q = carMate(p, o); return q ? `Sit in the car with ${q.first}` : 'Sit in the car'; }, ic: '🚙', ad: { fun: 14, comfort: 14, social: 8 }, auto: (p, o) => p._sat > G.t - 480 ? -99 : p.age === 'teen' && !isWinter() ? 3 : isWinter() || hourDark() && !partnerOf(p) ? -30 : 0, ok: (p, o) => carHome(o) && p.hh && big(p), gen: function* (p, o) {
    const q = carMate(p, o); p._sat = G.t; if (q) { q._sat = G.t; stopAll(q); if (q._on) release(q); enqueue(q, { n: 'Sit in the car', ic: '🚙', auto: false, gen: function* (a) { if (yield* use(a, o, 1)) yield* wait(a, 55, { until: () => p._on?.o !== o && !p._cur?.a.o, r: { comfort: .5 } }); } }); } if (!(yield* use(p, o, 0))) return; const s0 = G.t; p._cur.a.o = o; if (!q) { yield* wait(p, 30, { r: { fun: .7, comfort: .9 }, tick: dt => { if (chance(dt * .12)) bubble(p, pick(['🛣️', '🎵', '🗺️', '💭'])); }, until: () => enough(p, s0) }); ev(p, 'do:carsit'); return; }
    yield* wait(p, 14, { until: () => q._on?.o === o }); if (q._on?.o !== o) return; const talk = dt => { if (chance(dt * .25)) { const a = chance(.5) ? p : q; a._talk = performance.now() + 900; a._pose = 'sittalk'; (a === p ? q : p)._pose = 'sit'; bubble(a, pick(['💬', '😄', '🛣️', '🎵', '⭐', '🍟'])); if (chance(.4)) babble(a); } };
    yield* wait(p, 26, { tick: dt => { talk(dt); q.needs.social = clamp(q.needs.social + dt); }, r: { social: 1.1, fun: .6, comfort: .5 }, until: () => q._on?.o !== o }); if (q._on?.o !== o) return; changeRel(p, q, 6, 2); changeRel(q, p, 6, 2); ev(p, 'do:carsit'); ev(q, 'do:carsit');
    if (canRomance(p, q) && (partnerOf(p) === q || !partnerOf(p) && !partnerOf(q) && rel(p, q).d > 40)) { p.face = q.face = o.r * Math.PI / 2; p._pose = 'carkissL'; q._pose = 'carkissR'; let w = 0; snd('smack', p); while (w < 6 && q._on?.o === o) { w += yield; p._pose = 'carkissL'; q._pose = 'carkissR'; if (chance(.12)) burst((p.x + q.x) / 2, 1.3, (p.z + q.z) / 2, 1, ['#ff8fa8', '#ffb3c4'], { v: .25, up: .8, g: 0, size: .09 }); } if (q._on?.o === o) q._pose = 'sit'; p._pose = 'sit'; changeRel(p, q, 9, 5); changeRel(q, p, 9, 5); for (const [a, b] of [[p, q], [q, p]]) { ev(a, 'carkiss', b.id); a.needs.social = clamp(a.needs.social + 12); } if (!rel(p, q).ck) { rel(p, q).ck = rel(q, p).ck = 1; remember(p, '💋', `Steamed up the windows with ${q.first}`, 1); remember(q, '💋', `Steamed up the windows with ${p.first}`, 1); note(`${p.first} and ${q.first} have steamed up the windows`, '💋', p); } } } },
  carradio: { n: 'Listen to the car radio', ic: '📻', ad: { fun: 34, comfort: 8 }, auto: (p, o) => isWinter() ? -25 : p.age === 'teen' ? 3 : -4, ok: (p, o) => carHome(o) && !o.broken && p.hh && big(p), gen: function* (p, o) { if (!(yield* use(p, o))) return; const s0 = o.on = G.t; o.music = 1; snd('radio', o); yield* wait(p, 45, { r: { fun: .85, comfort: .6 }, tick: dt => { o.on = G.t; if (chance(dt * .16)) bubble(p, pick(['🎵', '🎶', '😎'])); }, until: () => !o.music || enough(p, s0) }); o.music = 0; ev(p, 'do:carsit'); } },
  carhorn: { n: 'Honk', ic: '📯', ok: (p, o) => carHome(o) && !o.broken && p.hh && big(p), gen: function* (p, o) { if (!(yield* use(p, o, 0))) return; snd('horn', o); yield* wait(p, 3, { r: { fun: 4 } }); snd('horn', o); bubble(p, '📯'); const a = present().find(q => q !== p && asleep(q) && q.age !== 'baby'); if (a) { stopAll(a); note(`${a.first} is awake now, thank you`, '📯', p); changeRel(a, p, -4, 0); } } },
  carwash: { n: 'Wash the car', ic: '🧽', ad: { fun: 5 }, auto: (p, o) => (o.dirt || 0) > 55 && !hourDark() && !isWinter() ? 4 + p.pers.neat * .8 : -99, ok: (p, o) => carHome(o) && (o.dirt || 0) > 10 && big(p) && p.hh, gen: function* (p, o) {
    const all = cellsAround(o); snd('water', o); for (let i = 0; i < 4 && o.dirt > 0; i++) { const c = all.filter((q, j) => j % 4 === i); if (!(yield* goto(p, c.length ? c : all, 0, 1))) return; const [x, z] = center(o), bx = clamp(p.x, o.x + .15, o.x + foot(o)[0] - .15), bz = clamp(p.z, o.z + .3, o.z + foot(o)[1] - .3); p.face = angTo(p, x, bz); const d0 = o.dirt || 0; yield* wait(p, 9 / (1 + p.skills.cleaning * .06), { pose: 'scrub', prop: 'sponge', skill: 'cleaning', r: { fun: p.age === 'child' ? 1.2 : .5, hygiene: -.2 }, tick: dt => { o.dirt = Math.max(0, o.dirt - dt * 5 * (1 + p.skills.cleaning * .06)); if (chance(dt * 5)) burst(lerp(p.x, bx, .8), rnd(.5, 1.1), lerp(p.z, bz, .8), 2, ['#ffffff', '#dff3ff', '#bfe4f5'], { v: .4, up: .7, size: .08, g: 1.4 }); } }); }
    if (o.dirt < 25) { o.dirt = 0; ev(p, 'do:carwash'); const [x, z] = center(o); burst(x, 1.2, z, 14, ['#ffffff', '#fff3c4'], { v: 1.2, up: .8, size: .07, glow: 2.2, w: 6 }); if (chance(.4)) note(`The ${OBJ[o.type].n} shines. Rain is expected`, '🧽', p); } } },
  cartinker: { n: 'Tinker with the car', ic: '🔧', ad: { fun: 8 }, auto: (p, o) => (o.wear || 0) > 30 && p.skills.mechanical >= 2 && !hourDark() ? 5 + p.skills.mechanical * .4 : -99, ok: (p, o) => carHome(o) && !o.broken && (o.wear || 0) > 5 && big(p) && p.age !== 'child' && p.hh, gen: function* (p, o) {
    if (!(yield* goto(p, bonnetCells(o)))) return; const [x, z] = carAtLocal(o._m, 0, CARS[carKind(o.type)].L - .6); p.face = angTo(p, x, z); yield* wait(p, 70, { pose: 'cook', prop: 'wrench', skill: 'mechanical', rate: 1.2, r: { fun: p.skills.mechanical > 4 ? .5 : .1, hygiene: -.25 }, tick: dt => { o.wear = Math.max(0, o.wear - dt * (.22 + p.skills.mechanical * .07)); if (chance(dt * .5)) burst(x, .95, z, 3, ['#ffd36b', '#ffffff'], { glow: 3, size: .03, g: 4 }); }, until: () => o.wear <= 0 }); ev(p, 'do:cartinker'); note(o.wear < 8 ? `The ${OBJ[o.type].n} runs like new. Two screws were left over` : `The ${OBJ[o.type].n} runs better`, '🔧', p); } },
  carbody: { n: 'Work on the body', nm: (p, o) => `Work on the body (${Math.round(o.fix || 0)}%)`, ic: '🔨', ad: { fun: 10 }, auto: (p, o) => !hourDark() && (p.skills.mechanical >= 1 || p.asp === 'knowledge') ? 4 : -99, ok: (p, o) => carHome(o) && (o.fix || 0) < 100 && big(p) && p.age !== 'child' && p.hh && !busyAt(p, 'carbody', o), gen: (p, o) => wreckWork(p, o, 'fix') },
  careng: { n: 'Work on the engine', nm: (p, o) => `Work on the engine (${Math.round(o.eng || 0)}%)`, ic: '⚙️', ad: { fun: 10 }, auto: (p, o) => !hourDark() && (p.skills.mechanical >= 1 || p.asp === 'knowledge') ? 4 : -99, ok: (p, o) => carHome(o) && (o.eng || 0) < 100 && big(p) && p.age !== 'child' && p.hh && !busyAt(p, 'careng', o), gen: (p, o) => wreckWork(p, o, 'eng') },
});
/* an order may have waited in the queue while somebody else took the car */
for (const k of ['cartown', 'carspin', 'carlesson', 'carsit', 'carradio', 'carhorn', 'carwash', 'cartinker', 'carbody', 'careng']) { const A = ACTS[k], g = A.gen; A.gen = function* (p, o, x, a) { if (OBJ[o.type].acts.includes(k) && A.ok(p, o)) return yield* g(p, o, x, a); bubble(p, '🤷'); if (o.out || o._run) note('The car is on the road right now', '🚗', p); }; }
const busyAt = (p, k, o) => G.people.some(q => q !== p && !q.away && q._cur?.a.key === k && q._cur.a.o === o);
/** who comes along to sit in the car: the partner, or somebody one likes */
const carMate = (p, o) => OBJ[o.type].slots.length < 2 ? null : (q => q && !q.away && q !== p && !asleep(q) && !q._hold && !q._busySoc && (q.hh || q.visit) && (!q._cur || q._cur.a.auto) ? q : null)(partnerOf(p)) || present().filter(q => q !== p && big(q) && !q.svc && !q.ghost && !asleep(q) && !q._hold && !q._busySoc && (q.hh || q.visit) && (!q._cur || q._cur.a.auto) && rel(p, q).d > 25).sort((a, b) => rel(p, b).d - rel(p, a).d)[0];
/** in front of the bonnet, or beside it when the nose stands against a wall */
const bonnetCells = o => { const [x, z] = carAtLocal(o._m, 0, CARS[carKind(o.type)].L + .3), all = cellsAround(o), l = all.filter(c => Math.hypot(c[0] + .5 - x, c[1] + .5 - z) < 1.15); return l.length ? l : all.sort((a, b) => Math.hypot(a[0] + .5 - x, a[1] + .5 - z) - Math.hypot(b[0] + .5 - x, b[1] + .5 - z)).slice(0, 3); };
/** hours of work on the wreck. Two people, one on the body and one on the engine, get on better, and get on with each other */
function* wreckWork(p, o, k) {
  const eng = k === 'eng', all = cellsAround(o); if (!(yield* goto(p, eng ? bonnetCells(o) : all, 0, 1))) return; const S = CARS.carduchess, at = eng ? carAtLocal(o._m, 0, S.L - .7) : null, mate = () => present().find(q => q !== p && q._cur?.a.o === o && (q._cur.a.key === 'carbody' || q._cur.a.key === 'careng')); let turn = 0; const face = () => { const [cx, cz] = center(o); p.face = at ? angTo(p, ...at) : Math.abs(p.x - cx) > foot(o)[0] / 2 ? (p.x < cx ? Math.PI / 2 : -Math.PI / 2) : (p.z < cz ? 0 : Math.PI); }; face();
  const was = o[k] || 0; let told = 0; yield* wait(p, p._cur?.a.auto ? 80 : 200, { pose: eng ? 'cook' : 'scrub', prop: eng ? 'wrench' : 'sponge', skill: 'mechanical', rate: 1.35, r: { fun: .25 + p.skills.mechanical * .05, hygiene: -.35 }, tick: dt => {
    const q = mate(); o[k] = Math.min(100, (o[k] || 0) + dt * (.045 + p.skills.mechanical * .009) * (q ? 1.35 : 1)); if (q && p.id < q.id) { const A = rel(p, q), B1 = rel(q, p); A.d = clamp(A.d + .08 * dt); B1.d = clamp(B1.d + .08 * dt); A.l = clamp(A.l + .02 * dt); B1.l = clamp(B1.l + .02 * dt); p.needs.social = clamp(p.needs.social + .4 * dt); q.needs.social = clamp(q.needs.social + .4 * dt); if (chance(dt * .05)) bubble(pick([p, q]), pick(['🔩', '😄', '🔧', '💡', '🎵'])); }
    if ((turn += dt) > 45 && !eng) turn = 0; if (chance(dt * .8)) { const [x, z] = at || [lerp(p.x, center(o)[0], .4), lerp(p.z, clamp(p.z, o.z + .4, o.z + foot(o)[1] - .4), .8)]; eng ? burst(x, .95, z, 3, ['#ffd36b', '#ffffff'], { glow: 3, size: .03, g: 4 }) : burst(x, .7, z, 3, ['#b5673a', '#8a4a2c', '#d9c4a8'], { v: .5, up: .5, size: .05, g: 3 }); } if (chance(dt * .02) && !told) { told = 1; bubble(p, pick(['🤔', '🔩', '😤'])); }
  }, until: () => o[k] >= 100 || p.needs.energy < -45 || p.needs.hunger < -50 || p.needs.bladder < -55 });
  o._did = { ...o._did, [p.id]: 1 }; o.by = [...new Set([...(o.by || []), p.id])]; if ((o.fix || 0) >= 100 && (o.eng || 0) >= 100) return carReborn(o, p); const tell = [[50, 'The wreck stands on four wheels of its own', '🛞'], [85, 'The rust is gone. What is left is a car', '🎨']]; if (!eng) for (const [v, t, ic] of tell) if (was < v && o.fix >= v) note(t, ic, p); if (eng && was < 60 && o.eng >= 60) { snd('carfail', o); note('The engine coughed. It has not done that for thirty years', '⚙️', p); } if (o[k] >= 100 && was < 100) note(eng ? 'The engine runs. Now the body' : 'The body is done. Now the engine', eng ? '⚙️' : '🎨', p);
}
/** the wreck is a car again, and not just any car */
function carReborn(o, p) {
  if (o.type !== 'carwreck') return; o.type = 'carduchess'; o.wear = 0; o.dirt = 0; o.scr = 0; o.born = day(); delete o.fix; delete o.eng; o._h = null; meshObj(o); refreshRooms(); lotVer++; const [x, z] = center(o), who = (o.by || [p.id]).map(byId).filter(q => q?.hh); snd('fanfare'); snd('carstart', o); burst(x, 1.4, z, 60, ['#ffd36b', '#ffffff', '#8fd3ff'], { v: 2.2, up: 2.2, size: .1, glow: 2, w: 9 }); note('The Duchess is back on the road, after thirty years in a barn', '🏆', p); for (const q of who) { remember(q, '🏆', 'Brought the Duchess back to life', 1); ev(q, 'carreborn'); q.aspPts = (q.aspPts || 0) + 1500; if (!q.away && !asleep(q) && q !== p) enqueue(q, { n: 'Celebrate', ic: '🎉', auto: true, gen: function* (a) { yield* wait(a, 5, { pose: 'cheer' }); } }); }
  for (let i = 0; i < who.length; i++) for (const q of who) if (q !== who[i]) changeRel(who[i], q, 15, 10); if (typeof moment === 'function') moment('🏆', 'The Duchess is back on the road', who, 4); G.st.reborn = 1;
}
function spinDone(p, o, l) {
  const q = l.find(w => w !== p); p.needs.fun = clamp(p.needs.fun + 45 * (OBJ[o.type].q || 1)); p.needs.social = clamp(p.needs.social + (q ? 25 : 0)); ev(p, 'do:carspin'); bump(p, 'drives'); if (q) changeRel(p, q, 8, 3); if (p !== l[0]) return;
  note(q ? pick([`${p.first} and ${q.first} drove until the road ended, and talked all the way`, `${p.first} and ${q.first} counted cows. They do not agree on the number`, `${p.first} and ${q.first} took the long way. Twice`]) : pick([`${p.first} drove to the lake and back. The lake is still there`, `${p.first} missed the turning and found a very good bakery`, `${p.first} overtook a tractor. The farmer waved`, `${p.first} sang all the way. Nobody heard it, luckily`]), '🛣️', p);
}
/** a lesson: nerves, a skill, sometimes a bollard, and at the end a licence */
function lessonDone(p, o, l) {
  const s = l.find(q => q.age === 'teen'), t = l.find(q => q !== s); if (!s || !t || p !== s) return; const calmT = t.pers.nice * .9 + t.skills.mechanical * .5, was = s.drv || 0; s.drv = Math.min(100, was + 22 + calmT + rnd(0, 7) + s.skills.logic * .8); learn(s, 'mechanical', 40); s.needs.fun = clamp(s.needs.fun + 30); t.needs.comfort = clamp(t.needs.comfort - 25); changeRel(s, t, t.pers.nice > 4 ? 8 : -3, 3); changeRel(t, s, 5, 3); for (const q of [s, t]) ev(q, 'carlesson', q === s ? t.id : s.id);
  if (chance(.42 - was * .0025)) { o.scr = Math.min(3, (o.scr || 0) + 1); snd('bad'); note(`${s.first} met a bollard. The bollard is fine`, '💥', s, 1); t._mad = t.pers.nice < 5 ? G.t : t._mad; ev(t, 'carscratch'); if (!s.scrd) { s.scrd = 1; remember(s, '💥', 'The bollard came out of nowhere', 0); } s.drv = Math.min(99, s.drv); return; }
  if (s.drv >= 100) { snd('fanfare'); note(`${s.first} has a driving licence. ${t.first} has a glass of water`, '🔰', s); remember(s, '🔰', `Learned to drive from ${t.first}`, 1); remember(t, '🔰', `Taught ${s.first} to drive, and lived`, 1); ev(s, 'carlicence'); ev(t, 'carlicence'); s.aspPts = (s.aspPts || 0) + 500; if (typeof moment === 'function') moment('🔰', `${s.first} has a driving licence`, [s, t], 3); return; }
  note(was < 25 ? `${s.first} stalled eleven times. ${t.first} counted, but only aloud up to ten` : was < 50 ? `${s.first} went round the roundabout four times, by choice` : `${s.first} parked between two lamp posts. Both still stand`, '🔰', s);
}

/* ---------- thieves ---------- */
const carGuard = o => L.objs.some(q => q.type === 'caralarm' && Math.hypot(q.x + .5 - center(o)[0], q.z + .5 - center(o)[1]) < 5.5);
{ const task = SVC.burglar.task; SVC.burglar.task = (q, c) => {
  if (c.d.car === undefined) { const l = L.objs.filter(o => isCar(o) && carFine(o) && !roomAt(o.x + .5, o.z + .5) && !o._u?.some(Boolean)); c.d.car = l.length && day() > (G.st.thief ?? 0) + 14 && chance(.6) ? pick(l).id : 0; } const o = c.d.car && !c.d.seen && L.objs.find(o => o.id === c.d.car); if (o && carHome(o)) return { n: 'Sneak about', ic: '🎭', gen: p => carTheft(p, o, c) }; return task(q, c); }; }
function* carTheft(p, o, c) {
  if (!(yield* goto(p, carDoorCells(o)))) { c.d.car = 0; return; } p.face = angTo(p, ...center(o)); yield* wait(p, 7, { pose: 'crouch', prop: 'wrench', tick: dt => { if (chance(dt * .3)) bubble(p, '🤫'); } }); c.d.car = 0; if (!carHome(o)) return; G.st.thief = day();
  if (carGuard(o)) { o._blink = 14; snd('caralarm', o); c.d.seen = 1; bubble(p, '😱'); note('The car alarm! The thief is running, and the whole street is awake', '🎭', null, 1); for (const q of fam()) if (!q.away && big(q) && asleep(q)) stopAll(q); G.st.guarded = 1; goHome(p); return; }
  carClear(o); p._ride = { o, i: 0, s: 1, from: [p.x, p.z], t: 0 }; p.away = { k: 'off' }; const w = carWorth(o); o.out = { k: 'stolen', t: G.t, back: chance(.72) ? G.t + rnd(700, 2600) : 0, w }; snd('carstart', o); if (speed < 3) ownOut(o); else p._ride = null; blockDirty = true; lotVer++; note(`Somebody is driving off in the ${OBJ[o.type].n}. It is none of you`, '🎭', null, 1); for (const q of fam()) { ev(q, 'carstolen'); if (big(q)) remember(q, '🎭', `The ${OBJ[o.type].n} was stolen`, 0); }
}
/** the police find it, or the insurance pays */
function carFound(o) { if (o.out.back) { o.out = { k: 'found' }; o.dirt = Math.min(100, (o.dirt || 0) + 45); o.wear = Math.min(100, (o.wear || 0) + 10); if (chance(.5)) o.scr = Math.min(3, (o.scr || 0) + 1); return; } const v = Math.round((o.out.w || carWorth(o)) * .7); pay(v); note(`The ${OBJ[o.type].n} is gone for good. The insurance pays ${money(v)}`, '✉️', null, 1); removeObj(o); lotVer++; refreshRooms(); }

/* ---------- the neighbours have cars too ---------- */
const hasCar = q => grown(q) && !q.svc && !q.ghost && !q.head && (q.id * 37 + 11) % 10 < 4, carLookOf = q => [['carpip', 'carjun', 'carbarge', 'carjun'][q.id % 4], ['#6a8f7a', '#7f8a94', '#a8553f', '#d8d2c2', '#50648a'][q.id % 5]];
/** a free piece of kerb, away from drives, bus stop and other cars */
const kerbSpot = () => [23.5, 3, 31.5, -5, -13].find(x => !kerbCars.some(k => Math.abs(k.x - x) < 7.9) && !cars.some(c => c.park && Math.abs(c.stop - x) < 7.9) && !L.objs.some(o => { if (!isCar(o)) return false; const z = carPath(o).zone; return x > z[0] - 4.8 && x < z[1] + 4.8; }));
carHook('invite', (g, q, ...a) => { const was = q.away; g(q, ...a); if (!was || q.away || G.out || speed > 2 || !hasCar(q) || kerbCars.filter(c => c.who).length + cars.filter(c => c.park).length > 1) return; const x = kerbSpot(); if (x === undefined) return; const [k, col] = carLookOf(q), c = sendCar(col, x, 0, k); c.park = 1; c.who = q.id; c.x = Math.min(-30, ...cars.filter(o => o !== c && o.x < -15).map(o => o.x - 8)); q.kx = x; q.x = Math.floor(x) + .5; q.z = LD + 1.5; q._ride = { c, i: 0, t: 1 }; q._q.unshift({ n: 'On the way', ic: '🚗', auto: false, gen: function* (p) { for (let w = 0; w < 30 && !c.here && p._ride; w += yield) pose(p, 'idle'); if (p._ride) { if (!c.here) { c.x = c.stop; carStand(c.g, c.x, KERBSIDE, Math.PI / 2); } visitorOut(p, c); } } }); });
function visitorOut(p, c) { const S = CARS[c.k], z = carDoorZ(c.k), s = S.seats[0], a = carAtLocal(c.g, s[0], s[2]), b = carAtLocal(c.g, S.W + .27, z); p._ride = null; const t = taken(p), l = [0, 1, -1, 2].map(i => [Math.floor(c.x) + i, LD + 1]), at = l.find(q => !t.has(pi(...q))) || l[0]; p.x = at[0] + .5; p.z = at[1] + .5; p._v = { x: a[0], z: a[1], car: c, path: [{ x: b[0], z: b[1], dur: .55, pose: 'idle', y: 0 }, { x: p.x, z: p.z, walk: 1, f: Math.PI }], key: 0, back: null, t: 0, ox: 0, oz: 0, n: frameNo }; }
carHook('goHome', (g, q) => { const c = kerbCars.find(c => c.who === q.id); if (!c || G.out) { q.kx = null; return g(q); } q.visit = null; stopAll(q); enqueue(q, { n: 'Go home', ic: '🏠', auto: false, gen: function* (p) { bubble(p, '👋'); if (p.hh) return; const x = Math.floor(c.x); yield* goto(p, [[x, LD + 1], [x + 1, LD + 1], [x - 1, LD + 1]]); if (p.hh) return; if (!kerbCars.includes(c)) p.kx = null; if (kerbCars.includes(c)) { p._ride = { c, i: 0, s: 1, from: [p.x, p.z], t: 0 }; p.away = { k: 'off' }; snd('carstart', p); } else p.away = { k: 'off' }; } }); });
/** after loading, visitors who came by car find it where they left it */
carHook('wakeUp', (g, run) => { g(run); if (!G.out) for (const q of G.people) if (q.kx != null) { if (q.away || q.hh || !hasCar(q)) q.kx = null; else kerbCar(...carLookOf(q), q.kx, { who: q.id, low: 1 }); } });

/* ---------- dreams, fears and goals ---------- */
const ownsCar = () => homeLot()?.objs.some(o => isCar(o) && o.type !== 'carwreck'), theCar = () => ownsCar() ? [null] : [];
WANTS.push(
  ['buy:car', () => 'Buy a car', '🚗', 2200, { fortune: 3, popularity: 2, pleasure: 2, family: 1, romance: 1, knowledge: 1 }, p => p.age !== 'child' && !ownsCar() && G.money > 900 ? [null] : []],
  ['do:carspin', () => 'Go for a drive', '🛣️', 500, { pleasure: 4, romance: 2, popularity: 1, growup: 1, fortune: 1 }, p => canDrive(p) ? theCar() : []],
  ['carkiss', q => `Kiss ${q} in the car`, '💋', 1100, { romance: 5, pleasure: 1 }, p => ownsCar() ? names(others(p, q => canRomance(p, q) && rel(p, q).d > 45 && (!partnerOf(p) || partnerOf(p) === q))) : []],
  ['carlicence', () => 'Get a driving licence', '🔰', 1800, { growup: 5, popularity: 3, pleasure: 2, fortune: 2, knowledge: 2, family: 1, romance: 2 }, p => learner(p) ? theCar() : []],
  ['carlesson', q => `Teach ${q} to drive`, '🔰', 900, { family: 4 }, p => grown(p) && ownsCar() ? names(kidsOf(p).filter(k => k.hh && learner(k))) : []],
  ['carreborn', () => 'Restore the Rusty Duchess', '🏆', 5000, { knowledge: 5, fortune: 2, pleasure: 1, family: 1 }, p => p.age !== 'child' && homeLot()?.objs.some(o => o.type === 'carwreck') ? [null] : []],
  ['do:carwash', () => 'Wash the car', '🧽', 300, { family: 1, growup: 2, fortune: 1 }, () => homeLot()?.objs.some(o => isCar(o) && o.dirt > 30 && o.type !== 'carwreck') ? [null] : []]);
FEARS.push(['carstolen', () => 'The car being stolen', '🎭', 1600, p => p.age !== 'child' && ownsCar() ? [null] : []], ['carscratch', () => 'A scratch in the paint', '💥', 700, p => grown(p) && ownsCar() && fam().some(learner) ? [null] : []]);
GOALS.push(['car', 'Own a car', '🚗', 150, () => ownsCar()], ['reborn', 'Restore the Rusty Duchess', '🏆', 600, () => G.st.reborn]);
/** a car under a carport is what somebody means who clicks the roof */
carHook('objMenu', (g, o, x, y) => {
  if (o.type === 'carport') o = L.objs.find(q => isCar(q) && !q.out && Math.abs(q.x - o.x) < 2 && Math.abs(q.z - o.z) < 5) || o; if (!isCar(o)) return g(o, x, y); if (o.out || o._run) return; const b = o.type !== 'carwreck' && wayText(wayOf(o.type, o.x, o.z, o.r, o).block); if (b) note(b, '🚧', null, 1); return g(o, x, y);
});
/** undo builds the lot anew: a car on the move goes on with the new thing, or disappears with it */
carHook('undo', g => { const was = L.objs.filter(o => isCar(o) && (o._run || o._go || o._kerb)); g(); for (const a of was) { const o = L.objs.find(q => q.id === a.id), c = a._run; if (o === a) continue; if (!o) { if (c) dropRun(a); continue; } Object.assign(o, { _run: c, _go: a._go, _kerb: a._kerb }); for (const k of [c, a._kerb]) if (k) k.o = o; for (const p of G.people) if (p._ride?.o === a) p._ride.o = o; } });
/** a car that is on the road, or about to be, can be neither moved nor sold */
carHook('moveObj', (g, o) => { if (isCar(o) && (o.out || o._run || o._go)) { snd('deny'); note('The car is on the road right now', '🚗'); return; } return g(o); });
