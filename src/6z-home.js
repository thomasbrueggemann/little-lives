/* ============================================================
   Small things that had been missing at home: sitting down to read to a
   child, sulking in more than one way, a heater for the pool, the hose
   of the vacuum cleaner. New in saves: nothing but the activities.
   ============================================================ */

/* ---------- reading aloud: on a chair beside, or on the edge of the bed ---------- */
function* sitBy(p, q) {
  const room = roomAt(Math.floor(q.x), Math.floor(q.z));
  const c = L.objs.filter(o => ['chair', 'armchair'].includes(asT(o)) && lvl(o.z) === lvl(q.z) && Math.hypot(o.x + .5 - q.x, o.z + .5 - q.z) < 2.4 && roomAt(o.x, o.z) === room && freeSlot(p, o) >= 0).sort((a, b) => Math.hypot(a.x + .5 - q.x, a.z + .5 - q.z) - Math.hypot(b.x + .5 - q.x, b.z + .5 - q.z))[0];
  if (c && (yield* use(p, c))) return true;
  const bed = q._on?.o.type && OBJ[q._on.o.type].cat === 'bed' ? q._on.o : null;
  if (!bed) { p.face = angTo(p, q.x, q.z); return true; }
  // the cell beside the bed, on a long side, nearest the pillow
  const [w, d] = foot(bed), h = pillowOf(q), l = [];
  for (let x = bed.x - 1; x <= bed.x + w; x++) for (let z = bed.z - 1; z <= bed.z + d; z++) if ((x < bed.x || x >= bed.x + w) !== (z < bed.z || z >= bed.z + d) && walkable(x, z) && cost[pi(x, z)] < 4 && roomAt(x, z) === room) l.push([x, z]);
  l.sort((a, b) => Math.hypot(a[0] + .5 - h[0], a[1] + .5 - h[1]) - Math.hypot(b[0] + .5 - h[0], b[1] + .5 - h[1]));
  if (!l.length || !(yield* goto(p, [l[0]]))) return false; if (!q._on) return false;
  const [x, z] = cellOf(p), dx = x < bed.x ? 1 : x >= bed.x + w ? -1 : 0, dz = z < bed.z ? 1 : z >= bed.z + d ? -1 : 0;
  p._on = { o: {}, si: [], exit: [x, z] }; p.x = x + .5 + dx * .56; p.z = z + .5 + dz * .56; p._y = .56;
  // back to the bed, shoulders turned to whoever lies in it
  const out = Math.atan2(-dx, -dz), to = angTo(p, h[0], h[1]), a = Math.atan2(Math.sin(to - out), Math.cos(to - out)); p.face = out + clamp(a, -1.15, 1.15);
  return true;
}

/* ---------- sulking ---------- */
Object.assign(POSE, {
  bigsigh(T, t, r) { POSE.idle(T, t, r); const k = Math.max(0, Math.sin(t * 1.1)); T.chest[0] = -.12 * k + .1; T.head[0] = .2 - k * .34; T.armL[2] = .06 + k * .14; T.armR[2] = -.06 - k * .14; },
  sulkeat(T, t, r) { POSE.siteat(T, t, r); T.head[1] = .85; T.head[0] = .06; T.chest[1] = .22; },
});
REST.bigsigh = 1; SIT.sulkeat = 1; if (HANDS.siteat) HANDS.sulkeat = HANDS.siteat; if (STOOL.siteat !== undefined) STOOL.sulkeat = STOOL.siteat;
const sulkTell = (p, q, tx, ic) => { if (p.hh && !G.out && !(G.sulkN > G.t - 720)) { G.sulkN = G.t; note(tx, ic, p); } };
/** whoever p is cross with and can see */
const sulkAt = p => G.people.find(q => q !== p && !q.away && q.hh && !little(q) && (isMad(p, q) || rel(p, q).sil > G.t));
const sulkSofa = p => L.objs.find(o => isA(o, 'sofa') && !o._u?.some(Boolean) && freeSlot(p, o) >= 0);
function* sulkSleep(p, o) {
  if (!(yield* use(p, o))) return;
  const [x, z] = toWorld(o, 0, OBJ[o.type].lz ?? .06); o._u = [p.id, p.id]; p._on.si = [0, 1]; lieAt(p, x, z, .5, o.r * Math.PI / 2 + Math.PI / 2); pose(p, 'sleep');
  const q = partnerOf(p); if (q) sulkTell(p, q, `${p.first} is sleeping on the sofa and wants that noticed`, '🛋️');
  const s = G.t; yield* wait(p, 560, { pose: 'sleep', r: { energy: .28 - NEEDS.energy.dec, comfort: .12 }, tick: zzz(p), until: () => p.needs.energy > 92 || hour() >= 6.5 && hour() < 12 && G.t - s > 240 || p.needs.bladder < -75 || p.needs.hunger < -70 });
}
function* sulkDoor(p, q) {
  const here = roomAt(Math.floor(p.x), Math.floor(p.z)), l = [];
  for (let i = 0; i < 260 && l.length < 8; i++) { const x = irnd(1, LW - 2), z = irnd(1, LD - 2) + lvl(p.z) * STOREY, r = roomAt(x, z); if (r && r !== here && r !== roomAt(Math.floor(q.x), Math.floor(q.z)) && walkable(x, z) && cost[pi(x, z)] < 2) l.push([x, z]); }
  bubble(p, '💢'); if (typeof Voice !== 'undefined' && p._r) Voice.act(p, 'ugh');
  if (!l.length || !(yield* goto(p, l))) return;
  snd('doorshut', p, undefined, 2.2); sulkTell(p, q, `${p.first} has closed a door. With emphasis`, '🚪');
  p.face = angTo(p, q.x, q.z) + Math.PI; yield* wait(p, 25, { pose: 'arms', r: { fun: .1 }, until: () => p.needs.bladder < -50 || p.needs.hunger < -40 });
}
function* sulkSigh(p, q) {
  if (dist(p, q) > 2.5) { const g = beside([cellOf(q)], taken(p)).filter(c => roomAt(...c) === roomAt(Math.floor(q.x), Math.floor(q.z))); if (!g.length || !(yield* goto(p, g))) return; }
  p.face = angTo(p, q.x, q.z) + .9; sulkTell(p, q, `${p.first} sighs. ${q.first} is meant to hear it`, '😮‍💨');
  let n = 0; yield* wait(p, 12, { pose: 'bigsigh', tick: dt => { if ((n -= dt) < 0) { n = 3.5; bubble(p, '😮‍💨'); if (typeof Voice !== 'undefined' && p._r) Voice.act(p, 'ugh', .8); if (!asleep(q) && chance(.4)) bubble(q, pick(['🙄', '…', '😑'])); } } });
}
const sulkAct = (k, q, o) => ({ n: { couch: 'Sleep on the sofa', door: 'Sulk behind a closed door', sigh: 'Sigh loudly' }[k], ic: { couch: '🛋️', door: '🚪', sigh: '😮‍💨' }[k], key: 'sulk:' + k, auto: true, save: ['sulk', k, q.id, o?.id || 0], gen: a => k === 'couch' ? sulkSleep(a, o) : k === 'door' ? sulkDoor(a, q) : sulkSigh(a, q) });
RESUME.sulk = (p, k, id, oid) => { const q = byId(id), o = oid && objById(oid); return q && (k !== 'couch' || o) ? sulkAct(k, q, o) : null; };
function sulkNow(p) {
  if (!p.hh || little(p) || p._sulkT > G.t || G.out) return null;
  const pa = partnerOf(p);
  if (pa && !pa.away && bedtime(p) && p.needs.energy < 60 && (isMad(p, pa) || rel(p, pa).sil > G.t)) { const o = sulkSofa(p); if (o) { p._sulkT = G.t + 600; return sulkAct('couch', pa, o); } }
  if (p.needs.bladder < -10 || p.needs.hunger < -10 || p.needs.energy < -10 || bedtime(p)) return null;
  const q = sulkAt(p); if (!q) return null; p._sulkT = G.t + 110;
  // every temper has its way: the loud ones slam, the quiet ones sigh, the active ones go and hit the bag
  if (p.pers.active > 5 && chance(.3)) { const o = L.objs.find(o => o.type === 'punchbag' && freeSlot(p, o) >= 0); if (o) { bubble(p, '🥊'); return objAct('train', o, true); } }
  return chance(.35 + p.pers.outgoing * .04) ? sulkAct(chance(.5) ? 'door' : 'sigh', q) : null;
}
{ const f = decide; decide = function (p) { return sulkNow(p) || f(p); }; }
/* at the table one looks at everything but that person */
buildHook('everyMinute', g => {
  g(); if (!L) return;
  for (const p of G.people) {
    if (p._pose !== 'siteat' || !p.hh) continue; const q = sulkAt(p); if (!q || q.away || dist(p, q) > 3.2) continue;
    p._pose = 'sulkeat'; bubble(p, '…'); sulkTell(p, q, `At the table ${p.first} looks at everything except ${q.first}`, '🍽️');
  }
});

/* ---------- the pool heater: swimming when it is not summer ---------- */
const poolHeated = () => L.objs.some(o => o.type === 'poolheat' && !o.broken);
OBJ.poolheat = { n: 'Pool heater', cat: 'build', p: 850, w: 1, d: 1, env: -1, cols: ['#c9ced2', '#3f7f86', '#b8473a'], layer: undefined, acts: [], d1: 'Keeps the pool from freezing over, and the neighbours talking.' };
if (!OBJ.poolheat.layer) delete OBJ.poolheat.layer;
MODEL.poolheat = c => [R(.7, .62, .46, c, 0, .04, 0, .06), B(.62, .03, .4, 'metal:#8a9096', 0, .66, 0), ...[-.18, -.06, .06, .18].map(x => B(.05, .3, .01, INK, x, .34, .235)), C(.06, .03, '#fffdf6', 0, .14, .235), C(.035, .2, 'metal:#b8693a', -.24, .66, -.1), C(.035, .2, 'metal:#b8693a', .24, .66, -.1), B(.62, .04, .05, 'metal:#2c2e35', 0, 0, .18), B(.62, .04, .05, 'metal:#2c2e35', 0, 0, -.18)];
for (const n of ['addObj', 'removeObj']) buildHook(n, (g, a, ...r) => { const heat = (a?.type ?? a) === 'poolheat', v = g(a, ...r); if (heat && pools.length) rebuildFloors(); return v; });
{ const f = poolWarm; poolWarm = P => f(P) + (!P.room && poolHeated() ? (isWinter() ? 3.4 : 2.6) : 0); }
/* steam over the water on a cold day */
buildHook('everyMinute', g => {
  g(); if (!L || !pools.length || !poolHeated() || G.opts.season === 'summer' || speed > 2) return;
  for (const P of pools) if (!P.room && !P.ice) for (let i = 0; i < Math.min(4, P.cells.length / 4); i++) { const [x, z] = pick(P.cells); burst(x + rnd(), .05, z + rnd(), 1, ['#ffffff'], { v: .1, up: .35, g: -.05, size: .3, glow: .35, life: 2.4 }); }
});
/* the sporty and the hardy go in whatever the calendar says */
for (const k of ['swim', 'poolplay', 'pooldive']) { const f = TASTE[k]; TASTE[k] = p => f(p) + (whimHardy(p) && G.opts.season !== 'summer' && pools.some(P => !P.ice) ? 4 : 0); }

/* ---------- the vacuum cleaner has a hose ---------- */
const hoseV = new THREE.Vector3(), hoseU = new THREE.Vector3(0, 1, 0);
GEAR.vac.push(['vhose', () => Array.from({ length: 12 }, () => C(.022, 1, '#2c2e35', 0, -.5, 0)), 'g', (m, p, t) => {
  const r = p._r; r.b.handR.getWorldPosition(hoseV); r.g.worldToLocal(hoseV);
  const a = new THREE.Vector3(.4, .2, -.45 + Math.sin(t * 1.1) * .05), b = hoseV.clone(), c = new THREE.Vector3((a.x + b.x) * .5 + .2, .05, (a.z + b.z) * .5);
  const seg = m.userData.seg ||= (() => { const g = new THREE.CylinderGeometry(.022, .022, 1, 6); const mat = stdMat({ color: '#3a3d45', roughness: .6 }); while (m.children.length) m.remove(m.children[0]); return Array.from({ length: 12 }, () => { const s = new THREE.Mesh(g, mat); s.castShadow = true; m.add(s); return s; }); })();
  const at = u => new THREE.Vector3().copy(a).multiplyScalar((1 - u) * (1 - u)).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u);
  let q = at(0); for (let i = 0; i < 12; i++) { const n = at((i + 1) / 12), d = n.clone().sub(q), l = d.length(); seg[i].position.copy(q).addScaledVector(d, .5); seg[i].scale.set(1, l * 1.08, 1); seg[i].quaternion.setFromUnitVectors(hoseU, d.divideScalar(l || 1)); q = n; }
}]);
