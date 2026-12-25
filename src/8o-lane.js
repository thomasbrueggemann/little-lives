/* ============================================================
   The lane, seen and heard: what happens on the pavement and in the gardens
   next door, who is who, and the people who ring the bell.

   What the neighbours do outside is played by doubles: Object.create(person)
   with a place, a pose and a body of its own. The person stays "away", so the
   simulation knows nothing of it; a click turns the double into a visitor.
   A scene is a generator per double; laneGo1, laneDo1 are its words.
   ============================================================ */

/* ---------- things they carry, and what stands around ---------- */
Object.assign(PROPS, {
  lanebox: () => [G3(R(.44, .3, .34, 'paper:#c69a63', 0, -.12, 0, .01), B(.445, .012, .07, 'paper:#e2c79a', 0, .178, 0), B(.12, .06, .004, 'paper:#fff6e2', -.1, 0, .172)), 'both', [0, -.12, .36]],
  lanebag: () => [G3(R(.3, .24, .12, 'fab:#c9713a', 0, -.12, 0, .03), R(.31, .13, .125, 'fab:#b5602c', 0, .0, .004, .03), B(.05, .04, .01, 'metal:#e2c79a', 0, .02, .07), rot(B(.035, .62, .012, 'fab:#8a4a24', -.13, .12, -.02), 0, 0, -.42), B(.13, .1, .02, 'paper:#fff6e2', .05, .1, .0), B(.13, .1, .02, 'paper:#dfe9f2', -.04, .12, -.02)), 'both', [.2, -.36, .16], [0, .5, 0]],
  lanepaper: () => [G3(C(.03, .26, 'paper:#ece6d6', 0, -.13, 0), C(.031, .03, 'paper:#c9364f', 0, -.02, 0)), 'R', [0, -.1, .03], [1.4, 0, .2]],
  laneshovel: () => [G3(C(.012, 1.05, 'wood:#c98f55', 0, -.62, 0), rot(R(.4, .3, .02, 'metal:#5a86a8', 0, -.86, .05, .01), .25), B(.13, .025, .025, 'wood:#c98f55', 0, .43, 0)), 'R', [0, -.08, 0]],
  lanecake: () => [G3(Lt([[0, 0], [.13, 0], [.15, .018], [.13, .01], [0, .01]], 'cer:#ffffff', 0, 0, 0), Lt([[0, .01], [.11, .01], [.115, .06], [.1, .085], [0, .08]], 'stone:#a9713f'), ...[0, 1, 2, 3, 4, 5].map(i => S(.017, 'plas:#7a3a6b', Math.cos(i * 1.05) * .07, .09, Math.sin(i * 1.05) * .07)), S(.02, 'plas:#7a3a6b', 0, .092, 0)), 'both', [0, -.02, .34]],
  laneflowers: () => [G3(cone(.075, .2, 'paper:#f3e6cf', 0, -.02, 0, 12).rotateX(Math.PI), ...[[0, 0, '#d9364f'], [.05, .02, '#f2b84b'], [-.045, .03, '#e88fb0'], [.01, -.05, '#f2b84b'], [.02, .055, '#d9364f'], [-.03, -.035, '#fff3e0']].flatMap(([x, z, c]) => [S(.03, 'fab:' + c, x, .16 + Math.abs(x) * .3, z), C(.003, .12, 'leaf:#4c8a4a', x * .6, .04, z * .6)])), 'R', [0, -.09, .06], [.5, 0, 0]],
  laneladder: () => [G3(...[-.17, .17].map(y => B(.035, .05, 2.1, 'wood:#d9a96a', 0, y, 0)), ...[-.85, -.5, -.15, .2, .55, .9].map(z => C(.014, .34, 'wood:#c98f55', 0, -.16, z))), 'both', [.33, -.42, .1]],
  lanepot: () => [G3(C(.13, .14, 'metal:#c9364f', 0, -.02, 0), C(.135, .02, 'metal:#8f2433', 0, .12, 0), S(.02, STEEL, 0, .15, 0), ...[-.15, .15].map(x => B(.05, .02, .05, 'metal:#8f2433', x, .08, 0))), 'both', [0, -.04, .33]],
  lanecase: () => [G3(R(.12, .36, .5, 'fab:#7a4a3a', 0, -.42, 0, .03), B(.125, .37, .03, 'fab:#c98f55', 0, -.42, .13), B(.125, .37, .03, 'fab:#c98f55', 0, -.42, -.13), rot(B(.02, .02, .14, 'fab:#5b3a26', 0, -.045, 0), 0)), 'R', [0, -.1, .02]],
});
const LANETHING = {
  mower: () => [R(.46, .2, .56, 'plas:#c9353f', 0, .09, 0, .06), R(.24, .14, .26, 'plas:#2f3a3c', 0, .27, .06, .04), ...[[-.25, .2], [.25, .2], [-.25, -.2], [.25, -.2]].map(([x, z]) => C(.09, .05, 'plas:#23282a', 0, 0, 0).rotateZ(1.57).translateX(.09).translateY(-x - .025).translateZ(z)), ...[-.19, .19].map(x => rot(B(.022, .95, .022, STEEL, x, .2, -.26), -.62)), B(.42, .026, .026, 'plas:#23282a', 0, .965, -.82)],
  line: () => [...[-1.5, 1.5].flatMap(x => [C(.035, 1.95, 'wood:#c9b08a', x, 0, 0), B(.05, .05, .5, 'wood:#c9b08a', x, 1.86, 0)]), ...[-.2, .2].map(z => B(3, .008, .008, 'plas:#f5f1e6', 0, 1.9, z))],
  boxes: () => [R(.5, .4, .42, 'paper:#c69a63', 0, 0, 0, .01), R(.42, .32, .36, 'paper:#b98a52', .06, .41, .02, .01), R(.4, .5, .4, 'paper:#d0a873', .52, 0, .06, .01), B(.505, .012, .08, 'paper:#e2c79a', 0, .4, 0), C(.12, .03, 'fab:#5a86a8', .52, .51, .06), C(.03, .5, 'metal:#d9b45a', .52, .53, .06), cone(.17, .2, 'fab:#f3e6cf', .52, 1.0, .06, 14)],
  chalk: () => [[0, 0], [.42, 0], [.84, -.21], [.84, .21], [1.26, 0], [1.68, -.21], [1.68, .21], [2.1, 0]].flatMap(([x, z], i) => { const c = ['#f7f3ea', '#f2b8c6', '#bfe0f0', '#f5e08a'][i % 4]; return [[0, .2, .4, .03], [0, -.2, .4, .03], [.2, 0, .03, .43], [-.2, 0, .03, .43]].map(([a, b, w, d]) => B(w, .004, d, 'paper:' + c, x + a, .052, z + b)); }),
  ball: () => [S(.13, 'plas:#e9e4d6', 0, .13, 0), ...[[0, 1, 0], [.8, .3, .5], [-.8, .3, .5], [0, -.2, 1], [.5, .3, -.8], [-.5, .3, -.8]].map(([x, y, z]) => S(.045, 'plas:#2f3a3c', x * .1, .13 + y * .1, z * .1))],
  bucket: () => [Lt([[0, 0], [.1, 0], [.13, .22], [.12, .22], [.09, .01]], 'plas:#4aa3d8'), S(.11, 'plas:#f4f8fa', 0, .19, 0, 1, .35, 1)],
};
const LANEWASH = [['#d9486b', .36, .5], ['#f5f1e6', .3, .62], ['#4aa3d8', .42, .46], ['#f2b84b', .22, .3], ['#6bbf73', .34, .56], ['#8a6bbf', .14, .22], ['#8a6bbf', .14, .22]];
const laneMesh = k => geoObj('lane' + k, LANETHING[k]);
POSE.lanepush = (T, t, r) => { POSE.walk(T, t, r); T.armL[0] = T.armR[0] = -.75; T.foreL[0] = T.foreR[0] = -.35; T.chest[0] = .16; T.chest[1] = 0; T.head[0] = -.05; };
POSE.lanehandL = (T, t, r) => { POSE.walk(T, t, r); T.armL[0] = -.08; T.armL[2] = .42; T.foreL[0] = -.12; T.foreL[2] = -.1; T.head[1] = .28; };
POSE.lanehandR = (T, t, r) => { POSE.walk(T, t, r); T.armR[0] = -.08; T.armR[2] = -.42; T.foreR[0] = -.12; T.foreR[2] = .1; T.head[1] = -.2; };
POSE.laneside = (T, t, r) => { POSE.walk(T, t, r); T.armR[0] = -.06; T.armR[2] = -.16; T.foreR[0] = -.12; };
POSE.lanehang = (T, t, r) => { POSE.idle(T, t, r); const s = sin(t * 2.2) * .1; T.armL[0] = T.armR[0] = -2.45 + s; T.armL[2] = .12; T.armR[2] = -.12; T.foreL[0] = T.foreR[0] = -.35; T.head[0] = -.32; };
POSE.lanelean = (T, t, r) => { POSE.idle(T, t, r); T.root[2] = .05; T.armR[0] = -.5; T.foreR[0] = -1.7; T.armL[2] = .12; T.foreL[0] = -.4; T.head[0] = .3; T.head[1] = -.1; };
POSE.lanehop = (T, t, r) => { POSE.idle(T, t, r); const k = Math.abs(sin(t * 5)); T.legL[0] = -.5; T.shinL && (T.shinL[0] = 1.2); T.armL[2] = .9 + k * .3; T.armR[2] = -.9 - k * .3; T.chest[0] = .08; };

/* ---------- the doubles ---------- */
const laneCast = []; let laneLast = 0, laneBubs = []; // scenes that are being played
const lanePlayers = () => laneCast.flatMap(s => s.on), laneMax = () => gfx.q > 1 ? 5 : 3;
/** is there anybody to watch? Not in town, not while time flies */
const laneSeen = () => G && !G.out && !G.trip && mode !== 'title' && mode !== 'cas' && speed < 3;
function laneDouble(p, x, z) {
  const a = Object.create(p); Object.assign(a, { real: p, away: null, x, z, face: 0, _f: 0, _r: null, _pose: 'idle', _pic: null, _wear: null, _seen: null, _on: null, _v: null, _cold: undefined, _prop: null, _cur: null, _q: [], _hold: null, _rate: 1 });
  freshRig(a); a._r.g.position.set(x, 0, z); a._r.g.visible = false; return a;
}
const laneOff = s => { for (const a of s.on) dropRig(a._r); for (const m of s.things) peopleG.remove(m); s.on = []; s.things = []; const i = laneCast.indexOf(s); if (i >= 0) laneCast.splice(i, 1); };
function laneClear() { for (const s of [...laneCast]) laneOff(s); for (const b of laneBubs) b.el.remove(); laneBubs = []; }
/** starts a scene: who, where each begins, and what each one does (a, scene) => generator */
function lanePlay(k, l, start, acts) {
  l = l.filter(Boolean); if (!laneSeen() || laneCast.length > 2 || lanePlayers().length + l.length > laneMax() || l.some(p => !p.away || lanePlayers().some(a => a.real === p))) return null;
  const s = { k, on: [], things: [], t: G.t, v: {} }; s.on = l.map((p, i) => laneDouble(p, ...start[i])); s.it = s.on.map((a, i) => acts[i](a, s)); laneCast.push(s); return s;
}
const laneAdd = (s, k, x, z, r = 0) => { const m = typeof k === 'string' ? laneMesh(k) : k; m.position.set(x, 0, z); m.rotation.y = r; peopleG.add(m); s.things.push(m); return m; };
/* the words of the scenes; dt is time on the lane in minutes */
function* laneGo1(a, x, z, v = 1.5, pose = 'walk', prop) {
  if (prop !== undefined) a._prop = prop; a._pose = pose; const q = a._r.P.q; let D = Math.hypot(x - a.x, z - a.z); while (D > .02) { const dt = yield, st = Math.min(D, v * (.45 + .55 * q) * dt); a.face = Math.atan2(x - a.x, z - a.z); a.x += (x - a.x) / D * st; a.z += (z - a.z) / D * st; a._r.phase += st * 4.3 / q; D = Math.hypot(x - a.x, z - a.z); } a._pose = 'idle';
}
function* laneDo1(a, pose, n, o = {}) { if (o.prop !== undefined) a._prop = o.prop; a._pose = pose; if (o.at) a.face = Math.atan2(o.at.x - a.x, o.at.z - a.z); if (o.face !== undefined) a.face = o.face; let k = rnd(2); while (n > 0) { const dt = yield; n -= dt; if (o.bub && (k -= dt) < 0) { k = rnd(3, 5.5); laneBub(a, pick(o.bub)); } o.tick?.(dt); } }
const laneWait = function* (f, max = 40, a, pose) { if (a) a._pose = pose || 'idle'; while (!f() && max > 0) max -= yield; };
function laneBub(a, ic) { if (speed > 1 && chance(.5)) return; let b = laneBubs.find(b => b.a === a); if (!b) { b = { a, el: el('div', 'bub') }; b.el.setAttribute('aria-hidden', 'true'); $('#overs').append(b.el); laneBubs.push(b); } b.el.innerHTML = ic; b.t = 2.4; }
const LANEX = [-14, LW + 14]; // where the pavement of this lot ends
const laneOut = function* (a, v, pose, prop) { yield* laneGo1(a, LANEX[a.x > LW / 2 ? 1 : 0], LD + .7, v, pose, prop); };

/* ---------- where they live: the houses one can see from here ---------- */
const LANESEAT = [4, 5, 1, 2, 0, 3, 6, 7]; // homes[] of 5-world.js, the two beside us first
const laneNext = () => G.homes.filter(h => h.id !== G.home && membersOf(h).length).sort((a, b) => a.id - b.id).slice(0, 8); let laneHouse = h => { const i = laneNext().indexOf(h); return i < 0 ? -1 : LANESEAT[i]; };
/** the front garden of the house beside us in which these people live, or of any of the two: side −1 left, 1 right */
let laneYard = p => { const i = p ? laneHouse(homeOf(p)) : -1; return i === 4 ? -1 : i === 5 ? 1 : 0; };
const laneYX = (s, x) => s < 0 ? x - 17 : LW + 17 - x; // x counts from the outer edge of the garden, 0 to 12

/** where p does things in front of the house: u 0 to 12 across, v 13.8 at the door to 22.5 on the pavement. Works for the houses beside us and for those across the road; far: only if one can see the house at all */
function laneGarden(p, far) { const s = laneYard(p), h = homeOf(p), i = h ? laneHouse(h) : -1, d = [-8.5, 6, 19, 33, 0, 0, 47.5, -24][i]; if (!s && i >= 0) return { s: 1, o: 1, x: u => d + (u - 4.5) * .55, z: v => 33.2 - (v - 13.8) * .33, f: a => Math.PI - a }; if (!s && !far) return null; const t = s || (chance(.5) ? 1 : -1); return { s: t, x: u => laneYX(t, u), z: v => v, f: a => a }; }

/* ---------- the scenes ---------- */
const LANETALK = ['🌦️', '🥕', '🎸', '🚗', '👶', '🍲', '🐈', '📦', '📰', '🧦'], LANEANGRY = ['💢', '😤', '🗯️', '🙄', '🌳', '📦'], laneSide = () => cam.tx > LW / 2 === chance(.75) ? 1 : -1;
const LANESHOW = {
  /** two at the edge of our lawn: they meet, talk, and part as friends or not */
  chat(a, b, good) {
    const s = laneSide(), x = s < 0 ? rnd(-3.4, -1.6) : LW + rnd(1.4, 3), z = LD + .62, n = rnd(18, 30); return lanePlay('chat', [a, b], [[s < 0 ? -14 : LW + 13, z], [s < 0 ? LW + 6 : -7, LD + 1.4]], [function* (A, S) {
      yield* laneGo1(A, x - .45, z); S.v.a = 1; yield* laneWait(() => S.v.b, 30, A); A.face = Math.PI / 2; yield* laneDo1(A, 'wave', 2, { at: S.on[1] }); for (let i = 0; i < n / 5; i++) yield* laneDo1(A, i % 2 ? 'listen' : good ? 'talk' : 'argue', 5, { at: S.on[1], bub: i % 2 ? null : good ? LANETALK : LANEANGRY }); if (good) yield* laneDo1(A, good > 1 ? 'hug' : 'laugh', 3, { at: S.on[1], bub: ['😄'] }); else yield* laneDo1(A, 'folded', 3, { bub: ['😠'] }); S.v.z = 1; yield* laneOut(A);
    }, function* (B, S) { yield* laneGo1(B, x + .42 - (good > 1 ? .3 : 0), z + .02); S.v.b = 1; yield* laneWait(() => S.v.a, 30, B); B.face = -Math.PI / 2; yield* laneDo1(B, 'wave', 2); for (let i = 0; i < n / 5; i++) yield* laneDo1(B, i % 2 ? good ? 'talk' : 'argue' : 'listen', 5, { at: S.on[0], bub: i % 2 ? good ? LANETALK : LANEANGRY : null }); if (good) yield* laneDo1(B, good > 1 ? 'hug' : 'laugh', 3, { at: S.on[0] }); else yield* laneDo1(B, 'flail', 2); yield* laneGo1(B, s < 0 ? LW + 13 : -13, LD + 1.4, good ? 1.5 : 2.1); }]);
  },
  /** a couple goes for a walk: hand in hand, or with some air in between */
  walk(a, b) {
    const T = laneTie(a, b), cold = T?.k === 'hurt' || rel(a, b).d < 10, s = chance(.5) ? 1 : -1, x0 = s > 0 ? -14 : LW + 14, z = LD + .95; const go = (A, S, i) => function* () { const st = [LW * .3, LW * .62][s > 0 ? 0 : 1] + rnd(-3, 3), dz = cold ? 0 : i ? -.27 : .27, lag = cold && i ? -s * 2.6 : 0, P = cold ? 'walk' : (i ? 1 : -1) * s > 0 ? 'lanehandR' : 'lanehandL'; A.z = z + dz; A.x = x0 + lag; yield* laneGo1(A, st + lag, z + dz, 1.15, P); if (cold) yield* laneDo1(A, i ? 'folded' : 'idle', 5, { bub: ['💭', '😔'] }); else yield* laneDo1(A, i ? 'laugh' : 'talk', 6, { at: S.on[1 - i], bub: ['❤️', '😄', '🌙'] }); yield* laneGo1(A, -x0 + LW + lag, z + dz, 1.15, P); }();
    return lanePlay('walk', [a, b], [[x0, z], [x0, z]], [(A, S) => go(A, S, 0), (B, S) => go(B, S, 1)]);
  },
  jog(p) { const s = chance(.5) ? -1 : 1, W = isWinter() ? 2.6 : 3.3; return lanePlay('jog', [p], [[s < 0 ? -14 : LW + 14, LD + .8]], [function* (A) { for (let i = 0; i < 3; i++) { yield* laneGo1(A, (i % 2 ? s : -s) < 0 ? -13 : LW + 13, LD + .8, W, 'run'); yield* laneDo1(A, i < 2 ? 'hips' : 'tired', 3, { bub: ['💦', '⏱️'] }); } }]); },
  /** something to do in the front garden, or for lack of one on the pavement */
  mow(p) { const Y = laneGarden(p); return Y && lanePlay('mow', [p], [[Y.x(4.5), Y.z(13.8)]], [function* (A, S) { const m = laneAdd(S, 'mower', A.x, A.z); S.v.after = () => { m.position.set(A.x + Math.sin(A.face) * .86, 0, A.z + Math.cos(A.face) * .86); m.rotation.y = A.face; }; for (let i = 0; i < 6; i++) { const z = 15.2 + i * .85, x = Y.x(i % 2 ? 8.4 : 1.4); yield* laneGo1(A, x, Y.z(z), 1.3, 'lanepush'); yield* laneGo1(A, x, Y.z(z + .85), 1.1, 'lanepush'); if (chance(.3)) laneBub(A, '🌱'); } }]); },
  water(p) { const Y = laneGarden(p, 1); return lanePlay('water', [p], [[Y.x(4.5), Y.z(13.9)]], [function* (A) { for (let i = 0; i < 4; i++) { yield* laneGo1(A, Y.x(5.2 + i * 1.9), Y.z(20.5), 1.2, 'walk', 'can'); yield* laneDo1(A, 'pour', 6, { face: Y.f(0), tick: dt => { if (chance(dt * 5)) burst(A.x, .5, A.z + cos(A.face) * .5, 2, ['#bfe6ff'], { v: .2, up: .3, g: 3, size: .04 }); } }); } yield* laneDo1(A, 'hips', 4, { face: Y.f(0), bub: ['🌷'] }); yield* laneGo1(A, Y.x(4.5), Y.z(13.9)); }]); },
  /** leaves, snow or just dust: whatever lies in front of the house */
  sweep(p) { const Y = laneGarden(p, 1), W = isWinter(); return lanePlay('sweep', [p], [[Y.x(12.4), Y.z(15)]], [function* (A) { yield* laneGo1(A, Y.x(14), Y.z(21), 1.4, 'walk', W ? 'laneshovel' : 'broom'); for (let i = 0; i < 5; i++) { yield* laneGo1(A, Y.x(13.4 - i * 1.7), Y.z(LD + .5), 1.2); yield* laneDo1(A, 'sweep', 7, { face: Y.f(Y.s * 1.2), tick: dt => { if (chance(dt * 4)) burst(A.x + Math.sin(A.face) * .6, .1, A.z + .3, 2, W ? ['#ffffff', '#eef6fb'] : ['#c98f55', '#a9713f', '#d9b25e'], { v: .7, up: .7, g: 2, size: .06 }); } }); } yield* laneDo1(A, 'hips', 3, { face: Y.f(0), bub: ['😮‍💨'] }); yield* laneGo1(A, Y.x(13), Y.z(15)); }]); },
  /** the washing goes up piece by piece and stays until the evening */
  wash(p) { const Y = laneGarden(p); return Y && lanePlay('wash', [p], [[Y.x(4.5), Y.z(13.9)]], [function* (A, S) { const X = Y.x(Y.o ? 10.5 : 6), Z = Y.z(16.8); laneAdd(S, 'line', X, Z); for (let i = 0; i < LANEWASH.length; i++) { const [c, w, h] = LANEWASH[i], x = X - 1.2 + i * .4; yield* laneGo1(A, x, Z + .52, 1.2); yield* laneDo1(A, 'lanehang', 3.4, { face: Math.PI }); const m = laneAdd(S, geoObj('lanew' + i, () => [B(w, h, .014, 'fab:' + c, 0, -h, 0), B(.02, .06, .02, 'wood:#d9a96a', -w * .35, -.03, 0), B(.02, .06, .02, 'wood:#d9a96a', w * .35, -.03, 0)]), x, Z + .2); m.position.y = 1.9; } yield* laneDo1(A, 'hips', 3, { bub: ['☀️'] }); yield* laneGo1(A, Y.x(4.5), Y.z(13.9)); A._r.g.visible = false; A.gone = 1; yield* laneWait(() => hour() > 18, 420); }]); },
  /** the children of the lane: hopping, or a ball */
  play(a, b, c) {
    const s = laneSide(), X = s < 0 ? -6.2 : LW + 3.4, z = LD + .95, ball = chance(.5), l = [a, b, c].filter(Boolean); return lanePlay('play', l, l.map((p, i) => [s < 0 ? -13 - i : LW + 12 + i, z]), l.map((p, i) => function* (A, S) {
      yield* laneGo1(A, X + (ball ? i * 2.1 : -.5 - i * .6), z + (i > 1 ? -.3 : 0), 2.4, 'run'); if (!ball) { if (!i) laneAdd(S, 'chalk', X + .2, z); yield* laneDo1(A, 'idle', 2 + i * 9, { face: Math.PI / 2 }); for (let n = 0; n < 3; n++) { yield* laneHop(A, X + 2.4, z); A.face = -Math.PI / 2; yield* laneDo1(A, 'cheer', 2, { bub: ['⭐', '😄'] }); yield* laneGo1(A, X - .6 - i * .5, z - .55, 2.2, 'run'); yield* laneDo1(A, chance(.4) ? 'laugh' : 'idle', 8, { face: Math.PI / 2, bub: ['👟', '3️⃣', '🙃'] }); } }
      else { if (!i) { const m = laneAdd(S, 'ball', X + 1, z); let t = 0; S.v.after = dt => { t += dt * .8; const k = Math.floor(t) % 2, u = t % 1, x0 = S.on[0].x + .35, x1 = (S.on[1]?.x ?? X + 2) - .35; m.position.set(k ? lerp(x1, x0, u) : lerp(x0, x1, u), Math.abs(sin(u * Math.PI)) * .5, z + .02); m.rotation.x += dt * 4; m.rotation.z -= dt * 5; }; } A.face = i ? -Math.PI / 2 : Math.PI / 2; for (let n = 0; n < 7; n++) yield* laneDo1(A, n % 2 === i % 2 ? 'cheer' : 'idle', 4, { bub: ['⚽', '😄', '🥅'] }); }
      yield* laneGo1(A, s < 0 ? -14 : LW + 14, z, 2.4, 'run');
    }));
  },
  /** somebody brings something to somebody: flowers, cake, soup. good: it is welcome */
  bring(a, b, what, good) {
    const s = laneYard(b) || laneSide(), X = laneYX(s, 14.6), Z = LD + .6; return lanePlay('bring', [a, b], [[s < 0 ? LW + 8 : -8, LD + 1.1], [laneYX(s, 12.6), 14.6]], [function* (A, S) {
      yield* laneGo1(A, X - s * .5, Z, 1.4, what === 'laneflowers' || what === 'lanecase' ? 'walk' : 'carry', what); S.v.a = 1; yield* laneWait(() => S.v.b, 30, A, 'idle'); yield* laneDo1(A, what === 'laneflowers' ? 'flirt' : 'talk', 5, { at: S.on[1], bub: [what === 'laneflowers' ? '💐' : what === 'lanecake' ? '🍰' : '🍲'] }); A._prop = null; S.on[1]._prop = what; S.v.g = 1; if (good) { yield* laneDo1(A, 'cheer', 3, { bub: ['😊'] }); yield* laneDo1(A, 'talk', 9, { at: S.on[1], bub: LANETALK }); } else yield* laneDo1(A, 'sigh', 6, { bub: ['💔', '😔'] }); yield* laneGo1(A, s < 0 ? LW + 8 : -8, LD + 1.1, good ? 1.5 : 1);
    }, function* (B, S) { yield* laneWait(() => S.v.a, 40, B); yield* laneGo1(B, X + s * .5, 21.4, 1.5); yield* laneGo1(B, X + s * .42, Z, 1.5); S.v.b = 1; yield* laneDo1(B, 'listen', 4, { at: S.on[0] }); yield* laneWait(() => S.v.g, 9, B, 'listen'); if (good) { yield* laneDo1(B, 'laugh', 3, { bub: ['😊', '🥰'] }); yield* laneDo1(B, 'listen', 8, { at: S.on[0] }); } else { yield* laneDo1(B, 'folded', 5, { bub: ['🙅'] }); } yield* laneGo1(B, laneYX(s, 12.6), 14.6, 1.4, 'walk'); }]);
  },
  /** a couple has words in the front garden. bag: one of them comes out with a suitcase */
  row(a, b, bag) {
    const s = laneYard(a) || laneSide(), x = laneYX(s, 6.4), z = 18.4; return lanePlay('row', [a, b], [[laneYX(s, 5), 14.2], [laneYX(s, 4), 14.4]], [function* (A, S) { yield* laneGo1(A, x - .5, z, 2.1); for (let i = 0; i < 4; i++) yield* laneDo1(A, i % 2 ? 'folded' : 'argue', 5, { at: S.on[1], bub: i % 2 ? null : LANEANGRY }); yield* laneDo1(A, bag ? 'cry' : 'folded', 6, { face: 0, bub: ['💢'] }); yield* laneGo1(A, laneYX(s, 4.5), 14.2, 2); },
      function* (B, S) { yield* laneGo1(B, x + .5, z, 1.9, 'walk', bag ? 'lanecase' : null); for (let i = 0; i < 4; i++) yield* laneDo1(B, i % 2 ? 'argue' : 'listen', 5, { at: S.on[0], bub: i % 2 ? LANEANGRY : null }); if (!bag && chance(.5)) { yield* laneDo1(B, 'sigh', 5, { at: S.on[0], bub: ['🕊️', '😔'] }); yield* laneGo1(B, laneYX(s, 4), 14.4); return; } yield* laneGo1(B, laneYX(s, 14.6), 20.8, 1.6); yield* laneOut(B, 1.4); }]);
  },
  /** boxes between a house and a van; inn: they arrive */
  van(l, inn) {
    const s = laneSide(), X = laneYX(s, 14.8), D = [laneYX(s, 5), 14.2], c = sendCar(inn ? '#e9e4d6' : '#5a86a8', X + 1, 75, 'carbus'); const S = lanePlay('van', l.slice(0, 3), l.slice(0, 3).map((p, i) => inn ? [X - 1 - i * .7, LD + 1] : [D[0] + i * .6, D[1] + .4]), l.slice(0, 3).map((p, i) => function* (A, S) { if (!i) laneAdd(S, 'boxes', inn ? laneYX(s, 7) : X - 1.6, inn ? 15.2 : LD + .5); const kid = p.age === 'child' || p.age === 'toddler'; yield* laneWait(() => c.here, 40, A); yield* laneDo1(A, 'idle', i * 4); for (let n = 0; n < 3; n++) { if (kid) { yield* laneDo1(A, 'cheer', 6, { bub: ['📦', '🏠'] }); yield* laneGo1(A, D[0] + rnd(4) * -s, 17 + rnd(3), 2.4, 'run'); continue; } const go = [[laneYX(s, 14.4), 20.6], [X - i * .5, LD + .9]], P = inn ? go.reverse() : go; if (inn) { yield* laneGo1(A, ...P[0], 1.5, 'walk', null); yield* laneDo1(A, 'heave', 3); yield* laneGo1(A, ...P[1], 1.2, 'carry', 'lanebox'); yield* laneGo1(A, ...D, 1.2, 'carry'); yield* laneDo1(A, 'idle', 2, { prop: null }); yield* laneGo1(A, ...P[1], 1.6); } else { yield* laneGo1(A, ...P[0], 1.2, 'carry', 'lanebox'); yield* laneGo1(A, ...P[1], 1.2, 'carry'); yield* laneDo1(A, 'idle', 2, { prop: null }); yield* laneGo1(A, ...P[0], 1.6); yield* laneGo1(A, ...D, 1.6); } } if (!inn) { yield* laneGo1(A, laneYX(s, 14.4), 20.6, 1.4); yield* laneGo1(A, X - i * .6, LD + .9, 1.3); yield* laneDo1(A, 'wave', 4, { face: Math.PI, bub: ['👋'] }); } })); if (!S) c.wait = 6; return S;
  },
  /** on the front step: a cup, a look at the world */
  step(p) { const Y = laneGarden(p, 1); return lanePlay('step', [p], [[Y.x(4.5), Y.z(13.7)]], [function* (A) { A._prop = 'cup'; yield* laneGo1(A, Y.x(11.5), Y.z(20.4), 1.1); for (let i = 0; i < 5; i++) { yield* laneDo1(A, 'drink', 4, { face: Y.f(-Y.s * .5) }); yield* laneDo1(A, chance(.3) ? 'wave' : 'idle', 5, { bub: ['☕', '👀', '🐦'] }); } yield* laneGo1(A, Y.x(4.5), Y.z(13.7), 1.1); }]); },
  /** the ladder walks from house to house. Nobody knows any more whose it is */
  ladder(p) { const s = chance(.5) ? 1 : -1; return lanePlay('ladder', [p], [[s > 0 ? -14 : LW + 14, LD + .9]], [function* (A) { yield* laneGo1(A, LW / 2 + rnd(-5, 5), LD + .9, 1.25, 'laneside', 'laneladder'); yield* laneDo1(A, 'idle', 4, { bub: ['🪜', '😮‍💨'] }); yield* laneGo1(A, s > 0 ? LW + 14 : -14, LD + .9, 1.25, 'laneside'); }]); },
  /** the post: to our mailbox, a look at what is inside, and on */
  post(p) { const m = L.objs.find(o => o.type === 'mailbox'), x = (m?.x ?? 11) + .5, s = chance(.5) ? 1 : -1; return lanePlay('post', [p], [[s > 0 ? -14 : LW + 14, LD + .8]], [function* (A) { yield* laneGo1(A, x - s * .55, LD + .55, 1.6, 'walk', 'lanebag'); yield* laneDo1(A, 'cook', 5, { face: Math.PI + s * .5, bub: ['✉️', '📮', '🔎'] }); if (chance(.5)) yield* laneDo1(A, 'wave', 3, { face: Math.PI }); yield* laneGo1(A, s > 0 ? LW + 14 : -14, LD + .8, 1.6); }]); },
  /** the paper child runs and throws. It mostly lands by the mailbox */
  paper(p) { const m = L.objs.find(o => o.type === 'mailbox'), x = (m?.x ?? 11) + .5; return lanePlay('paper', [p], [[-14, LD + 1.1]], [function* (A, S) { yield* laneGo1(A, x - 2.6, LD + 1.1, 2.9, 'run', 'lanepaper'); yield* laneDo1(A, 'cheer', .7, { face: 2.2 }); A._prop = null; const n = laneAdd(S, bake(PROPS.lanepaper()[0]), A.x, A.z); let t = 0; S.v.after = dt => { if (t >= 1) return; t = Math.min(1, t + dt * 1.1); n.position.set(lerp(x - 2.6, x + .5, t), 1.3 - 1.27 * t * t + sin(t * Math.PI) * .7, lerp(LD + 1.1, LD - .6, t)); n.rotation.set(1.57, 0, t * 9); if (t >= 1) snd('drop'); }; yield* laneGo1(A, LW + 14, LD + 1.1, 2.9, 'run'); A.gone = 1; A._r.g.visible = false; yield* laneWait(() => 0, 45); }]); },
  lean(p) { const x = -3 + .35; return lanePlay('lean', [p], [[-14, LD + .8]], [function* (A) { yield* laneGo1(A, x + .1, LD + 1.15, 1.3); yield* laneDo1(A, 'lanelean', 34, { prop: 'phone', face: .5, bub: ['🎵', '📱', '🙄', '💬'] }); A._prop = null; yield* laneGo1(A, -14, LD + .8, 1.3); }]); },
};
/** hops along the chalk squares */
function* laneHop(A, x, z) { A.face = Math.PI / 2; const x0 = A.x; for (let i = 1; i <= 6; i++) { const a = A.x, b = lerp(x0, x, i / 6); let t = 0; A._pose = i % 3 ? 'lanehop' : 'cheer'; while (t < 1) { t += (yield) * 1.6; A.x = lerp(a, b, Math.min(1, t)); A.z += (z - A.z) * .2; A._hop = sin(Math.min(1, t) * Math.PI) * .22; } A._hop = 0; } }

/* ---------- every frame ---------- */
function laneFrame(dt, t) {
  const dm = clamp(G.t - laneLast, 0, .7); laneLast = G.t; if (!laneCast.length && !laneBubs.length) return; if (!laneSeen() && speed > 0 || G.out) { laneClear(); return; }
  for (const s of [...laneCast]) {
    if (G.t - s.t > 460 || s.on.some(a => a.real.id >= 0 && (!G.people.includes(a.real) || !a.real.away))) { laneOff(s); continue; }
    if (dm) { let left = 0; s.it.forEach((it, i) => { if (!it) return; if (it.next(s.v.began ? dm : 0).done) { s.it[i] = null; const a = s.on[i]; a.gone = 1; } else left++; }); s.v.began = 1; s.v.after?.(dm); if (!left) { laneOff(s); continue; } }
    for (const a of s.on) {
      const g = a._r.g, sc = !a.gone && toScreen(a.x, .8, a.z), see = !!sc && sc[0] > -90 && sc[0] < innerWidth + 90 && sc[1] > -60 && sc[1] < innerHeight + 120; g.visible = see; if (!see) continue; dressFor(a); const r = a._r, W = PACE[speed] ? Math.min(3, PACE[speed]) : 0; a._f += turnTo(a.face - a._f) * (1 - Math.exp(-dt * 9 * Math.max(1, W))); r.g.visible = true; r.gy = 0; r.hop = a._hop || 0; r.g.position.set(a.x, 0, a.z); r.g.rotation.y = a._f; if (r.propName !== a._prop) setProp(r, a._prop);
      const f = r.face, sad = ['cry', 'sigh', 'folded'].includes(a._pose), mad = a._pose === 'argue'; f.s = sad ? -.6 : mad ? -.7 : .5; f.b = mad ? -1 : a._pose === 'cry' ? 1 : 0; f.o = ['talk', 'argue'].includes(a._pose) ? .25 + .5 * Math.abs(sin(t * 12 + a.id)) : ['laugh', 'cheer'].includes(a._pose) ? .8 : 0; animate(r, a._pose, r.tt = (r.tt || a.id) + dt * W, dt * (speed ? 1 : .0001) || .0001, 0); laneNotice(a, s, dt);
    }
  }
  laneBubs = laneBubs.filter(b => { b.t -= dt * (speed ? 1 : 0); const a = b.a, s = a._r?.g.visible && toScreen(a.x, a._r.P.tall + .2, a.z); if (b.t <= 0 || !s || a.gone) { b.el.remove(); return false; } b.el.style.transform = `translate(${s[0]}px,${s[1]}px) translate(-50%,-100%)`; b.el.style.opacity = Math.min(1, b.t * 3); return true; });
}
/** whoever has been watched for a while has a habit one knows */
function laneNotice(a, s, dt) { a._see = (a._see || 0) + dt; if (a._see > 2.5 && LANEHABIT.includes(s.k)) laneState().seen[a.real.id] = 1; }
buildHook('syncView', (g, dt, t) => { g(dt, t); if (G?.lv) laneFrame(dt, t); });
buildHook('clearWorld', g => { laneClear(); g(); });

/* ---------- a click on somebody out there ---------- */
/** the double under this point of the screen */
function lanePick(px, py) {
  let best = null, bd = 1e9; if (!laneCast.length) return null; aim(px, py); for (const a of lanePlayers()) { if (!a._r?.g.visible) continue; const P = a._r.P, s = .3 * P.t + .08; bx3.min.set(a.x - s, 0, a.z - s); bx3.max.set(a.x + s, P.tall, a.z + s); const q = ray.ray.intersectBox(bx3, v3); if (q) { const d = q.distanceTo(ray.ray.origin); if (d < bd) { bd = d; best = a; } } } return best;
}
buildHook('pickAt', (g, x, y, no) => { const h = g(x, y, no); if (no || h?.p) return h; const a = lanePick(x, y); return a ? { p: a.real, lane: a } : h; });

/* ---------- when something is to be seen ---------- */
const laneQueue = [], laneShow = (k, ...v) => { if (laneSeen()) laneQueue.push([G.t + rnd(1, 35), k, v]); };
buildHook('laneDo', (g, x) => {
  const v = g(x), [, k, i, j] = x, S = laneState(), a = byId(i), b = byId(j); if (k === 'van') { if (x[4] && a && laneLives(a)) laneShow('van', membersOf(homeOf(a)), 1); return v; } if (!a || !b || !a.away || !b.away) return v;
  if (k === 'meet' || k === 'chat') { if (!grown(a) && !grown(b) && v > 0 && a.age !== 'teen') laneShow('play', a, b); else laneShow('chat', a, b, v > 9 && laneTie(a, b)?.k === 'pals' ? 2 : +(v > 0)); }
  if (k === 'fall') laneShow('chat', a, b, 0); if (k === 'flowers') laneShow('bring', a, b, 'laneflowers', v > 0); if (k === 'cake') laneShow('bring', a, b, 'lanecake', v); if (k === 'soup') laneShow('bring', a, b, 'lanepot', 1); if (k === 'row') laneShow('row', a, b); if (k === 'shout') laneShow('row', a, b, 1); if (k === 'wed' && v) laneShow('wed', a, b); return v;
});
/** the habits of the hour, and people who move out */
function laneHour(H) {
  if (!laneSeen()) return; const S = laneState(), W = weekday(), hab = laneHabits(), l = Object.keys(hab).map(i => byId(+i)).filter(p => p && laneLives(p) && !unwell(p) && hab[p.id][1] === H && (hab[p.id][2] < 0 || hab[p.id][2] === W)), kids = l.filter(p => hab[p.id][0] === 'play'), rest = l.filter(p => hab[p.id][0] !== 'play').sort(() => rnd() - .5);
  if (H === 10 && S.van?.[1] === day()) { laneShow('van', S.van[0].map((p, i) => ({ ...p, id: -1 - i, away: { k: 'far' } }))); S.van = null; return; }
  if (kids.length > 1 && !(isWinter() && chance(.4))) laneShow('play', ...kids.sort(() => rnd() - .5).slice(0, 3)); let n = 0; for (const p of rest) { const k = hab[p.id][0]; if (['mow', 'water', 'wash'].includes(k) && isWinter() || n > 1) continue; if (k === 'walk') { const q = partnerOf(p); if (q && p.id < q.id && !q.hh && laneLives(q)) { laneShow('walk', p, q); n++; } continue; } laneShow(k, p); n++; }
}
listen('hourly', (_, H) => { laneHour(H); if (H === 10 && weekday() < 6 && !G.out) laneShow('post', laneCrew('post')); if (H === 7 && weekday() === 6 && !G.out) laneShow('paper', laneCrew('paper')); });
listen('everyMinute', () => { for (let i = laneQueue.length - 1; i >= 0; i--) { const [t, k, v] = laneQueue[i]; if (G.t < t) continue; laneQueue.splice(i, 1); if (G.t - t < 30) LANESHOW[k](...v); } });
LANESHOW.wed = (a, b) => { const s = LANESHOW.walk(a, b); if (s) { s.k = 'wed'; for (const x of s.on) if (typeof dress === 'function') dress(x, 'formal', 200); s.v.after = dt => { if (chance(dt * 3)) burst(s.on[0].x, 2.1, s.on[0].z, 5, ['#fff3e0', '#e88fb0', '#f2b84b', '#ffffff'], { v: .8, up: .8, g: 1.2, size: .05 }); }; } return s; };

/* ---------- a double becomes a person ---------- */
/** the scene is over: whoever we talk to stays, the others go on their way */
function laneReal(a) { const s = laneCast.find(s => s.on.includes(a)); if (!s) return; for (const o of s.on) { const q = o.real; if (q.id < 0 || !atHome(q) || o.gone) continue; const x = clamp(o.x, -12, LW + 12), f = o._f; laneLast = G.t; bring(q, x); q.x = x; q.z = clamp(o.z, LD + .5, LD + 1.5); q._f = q.face = f; if (o !== a) goHome(q); } laneOff(s); }
buildHook('personMenu', (g, q, x, y) => {
  const p = selP(), a = lanePlayers().find(a => a.real === q && !a.gone), svc = q.svc; if (!p || q.ghost) return g(q, x, y); if (a && q.id < 0) return; const more = [], hear = q.hh ? [] : laneState().ears.filter(e => !e.v && e.a.includes(q.id) && G.t - e.d * 1440 < 20000), ow = !q.hh && G.owe.find(e => e.i === q.id);
  if (hear.length && !a && !q.away) more.push({ n: 'Ask whether it is true', ic: '👂', f: () => order(laneAskAct(q, hear[0])) }); if (ow && day() > ow.d && !q.away) more.push({ n: 'Ask for something back', ic: '🪜', f: () => { laneBackAsk(p, q, ow); } });
  if (!q.hh && (homeOf(q) || q.crewk)) more.push({ n: 'Who is who', ic: '🕸️', f: () => { laneWho = q.id; openTown('who'); } });
  if (svc && q.crewk) { q.svc = null; const v = q.visit; q.visit = q.visit || 1; try { withPie(l => more, () => g(q, x, y)); } finally { q.svc = svc; q.visit = v; } return; }
  withPie(l => { if (a) for (const e of l) if (e.n === 'Say hello') { const f = e.f; e.f = () => { laneReal(a); f(); }; } return more; }, () => g(q, x, y));
});

/* ---------- lights: every house over there has its own evening ---------- */
let laneGlow = null;
listen('updateLamps', (_, h) => {
  if (!homes.length || !G.homes) return; if (!laneGlow) laneGlow = homes.map(o => { const m = winGlow.clone(); m.onBeforeCompile = winGlow.onBeforeCompile; m.customProgramCacheKey = winGlow.customProgramCacheKey; o[0].traverse(q => { if (q.isMesh && q.material === winGlow) q.material = m; }); return m; });
  const l = laneNext(), H = hour(); laneGlow.forEach((m, i) => { const h = l[LANESEAT.indexOf(i)]; let k = .75; if (h) { const w = membersOf(h), old = w.some(p => p.age === 'elder'), late = w.some(p => p.pers.playful > 6), on = !h.hol && w.some(atHome); k = !on ? 0 : H > (old ? 22 : late ? 25 : 23.3) - (h.id % 3) * .4 || H < (late ? 1 : 0) ? 0 : 1; if (H < 6 && h.id * 7 % 11 === Math.floor(H * 2)) k = .7; if (H < 8 && H > 5.2 + h.id % 4 * .4) k = 1; } m.emissiveIntensity = winGlow.emissiveIntensity * k; });
});

/* ---------- the paper ---------- */
function openPaper() {
  const S = laneState(), P = S.pap, b = el('div', 'lpap'), add = (t, h, c = '') => b.append(el(t, c, h)); if (!P) { note('Nothing has happened on this street yet. Give it a day.', '📰'); return; } P.r = 1; let close; add('small', `Number ${P.n} · Day ${P.d}`); if (P.l.length) P.l.forEach(([ic, t], i) => add(i ? 'p' : 'h3', `<i>${ic}</i> ${esc(t)}`)); else add('h3', 'The hedge has grown by a finger’s width. Otherwise it was a quiet week.');
  if (P.s.length || P.u) { add('h4', 'It is said'); for (const t of P.s) add('p', esc(t), 'said'); if (P.u) add('p', esc(laneTx('g us ' + P.u + ' 0', { f: G.fam })), 'said'); } const D = P.d + 5 - day(); if (D > 0 && LANECUP[P.c]) { add('h4', `On Saturday at three: ${laneTx('cup ' + LANECUP[P.c][0])}`); const me = byId(S.cup), r = el('div'); if (me) r.append(el('small', '', `${esc(me.first)} is taking part`)); else r.append(btn('Take part', () => { const p = selP(); if (!p || !big(p)) return snd('deny'); S.cup = p.id; snd('want'); note(`${p.first} is taking part`, '🏆', p); r.innerHTML = ''; r.append(el('small', '', `${esc(p.first)} is taking part`)); }, 'mini')); b.append(r); }
  add('h4', 'Small ads'); for (const i of P.ads) add('p', esc(i), 'ad'); add('h4', 'The stars'); for (const p of fam().filter(big).slice(0, 6)) b.append(el('div', 'mem', `<img src="${portrait(p)}" alt=""><span>${esc(laneStars(p))}</span><small>${signOf(p)[1]}</small>`)); dialog({ ic: '📰', title: 'The Hedge', text: 'The weekly paper of the lane', body: b, wide: 1, buttons: [['Close', NIL]] });
}
OBJ.mailbox.acts.push('lanepaper');
ACTS.lanepaper = { n: 'Read “The Hedge”', ic: '📰', ad: { fun: 14 }, auto: p => G.lv?.pap && p.lpap !== G.lv.pap.n && grown(p) && hour() < 13 ? 4 + p.skills.logic : -99, ok: p => p.hh && !G.out && big(p) && !!G.lv?.pap, gen: function* (p, o) { const own = !p._cur?.a.auto; if (!(yield* use(p, o))) return; p.lpap = G.lv.pap.n; yield* wait(p, own ? 2 : 14, { pose: 'read', prop: 'book', r: { fun: .7 }, tick: dt => { if (chance(dt * .12)) bubble(p, pick(['📰', '😄', '🙄', '🤔'])); } }); if (own) openPaper(); } };
{ const f = TOWN.news[1]; TOWN.news[1] = (c, d) => { f(c, d); if (G.lv?.pap) c.prepend(btn('<i>📰</i><span>Read “The Hedge”</span>', openPaper, 'mem treeb')); }; }

/* ---------- who is who ---------- */
let laneWho = 0; const LANETIEC = { pals: ['#3fae5a', '🤝', 0], feud: ['#d9364f', '⚡', 1], steady: ['#e07aa0', '💞', 2], engaged: ['#d9538a', '💍', 3], married: ['#b8386e', '💒', 4], affair: ['#8a6bbf', '🤫', 5], hurt: ['#e9a13b', '🩹', 6], kin: ['#9aa7a5', '🏡', 7] };
/** everybody p has something with: [who, what, why]. What is secret stays so until one has heard of it */
function laneLinks(p) {
  const out = new Map(), S = laneState(), put = (q, k, c = '') => { if (q && q !== p && !out.has(q.id)) out.set(q.id, [q, k, c]); }, m = partnerOf(p); if (m) put(m, rel(p, m).s in LANETIEC ? rel(p, m).s : 'steady', laneReason(laneTie(p, m))); for (const [q, T] of laneTies(p)) if (T.k !== 'affair' || S.ears.some(e => e.k === 'affair' && e.a.includes(p.id) && e.a.includes(q.id))) put(q, T.k === 'mend' ? 'married' : T.k, laneReason(T));
  for (const q of G.people) { const R = p.rel[q.id]; if (!R || q === p || q.ghost) continue; if (R.kin) put(q, 'kin'); else if ((p.hh || q.hh) && R.d > 42 && rel(q, p).d > 32) put(q, 'pals'); else if ((p.hh || q.hh) && R.d < -30) put(q, 'feud'); } return [...out.values()].slice(0, 10);
}
function laneState1(p) { const h = homeOf(p), l = [], t = laneBook(), V = h?.lv, H = !p.hh && laneHabit(p), i = p.crewk === 'post' ? 10 : p.crewk === 'paper' ? 11 : H && laneState().seen[p.id] ? LANEHABIT.indexOf(H[0]) : -1; if (p.crewk) l.push(LANECREW[p.crewk].ic + ' ' + p.bio); else if (p.idle) l.push('📉 Out of work'); else if (p.job) l.push(`${JOBS[p.job.t].ic} ${laneJob(p)}`); if (h?.hol) l.push('🧳 On holiday'); if (i >= 0) l.push('⏰ ' + t.hab[i]); if (V?.w && !p.hh && fam().some(q => q.rel[p.id]?.met)) l.push(`🌠 Wish: ${t['wish ' + V.w][0]}`); return l; }
TOWN.who = ['People', (c, done) => {
  const S = laneState(), B = laneBook(), all = G.people.filter(p => !p.ghost && !p.svc && (p.hh || homeOf(p) || p.crewk)), draw = () => {
    const at = c.scrollTop; c.innerHTML = ''; const p = byId(laneWho) || selP() || all[0]; if (!p) return; const L1 = laneLinks(p), R = el('div', 'lring'), n = L1.length, pos = L1.map((_, i) => { const a = (i + .5) / n * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * 39, 50 + Math.sin(a) * 37]; }), face = (q, x, y, k) => { const e = btn(`<img src="${portrait(q)}" alt=""><b>${esc(q.first)}</b>`, () => { laneWho = q.id; draw(); c.scrollTop = 0; }, k); e.style.left = x + '%'; e.style.top = y + '%'; R.append(e); };
    R.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${L1.map(([, k], i) => `<line x1="50" y1="50" x2="${pos[i][0]}" y2="${pos[i][1]}" stroke="${LANETIEC[k][0]}" ${k === 'feud' || k === 'hurt' ? 'stroke-dasharray="7 6"' : k === 'affair' ? 'stroke-dasharray="2 6"' : ''}/>`).join('')}</svg>${L1.map(([, k], i) => `<i style="left:${(50 + pos[i][0]) / 2}%;top:${(50 + pos[i][1]) / 2}%">${LANETIEC[k][1]}</i>`).join('')}`; L1.forEach(([q], i) => face(q, ...pos[i], '')); face(p, 50, 50, 'me'); c.append(R);
    const h = homeOf(p), box = el('div', 'lwho', `<b>${esc(full(p))}</b>`); for (const t of laneState1(p)) box.append(el('small', '', esc(t))); if (h && !p.hh) box.append(btn('Visit them', () => { done(); laneVisitHome(h); }, 'mini')); c.append(box); if (!n) c.append(el('p', 'hint', `Nobody here for whom ${esc(p.first)} would cross the road, or change sides.`));
    for (const [q, k, w] of L1) if (k !== 'kin') c.append(el('div', 'mem' + (k === 'feud' ? ' bad' : ''), `<img src="${portrait(q)}" alt=""><span><b translate="no">${esc(q.first)}</b> <em>${B.ties[LANETIEC[k][2]]}</em>${w ? `<br><span>${esc(w)}</span>` : ''}</span>`)); for (const e of S.log.filter(e => e.a.includes(p.id)).slice(0, 4)) c.append(el('div', 'mem', `<i>${e.ic}</i><span>${esc(e.t)}</span><small>Day ${e.d}</small>`));
    if (p.hh) { c.append(el('h3', '', 'What they say about you')); const T = laneTop3(); if (!T.length) c.append(el('p', 'hint', 'Nothing yet. That is almost suspicious.')); for (const k of T.slice(0, 4)) { const w = G.repw?.[k] && B['because ' + G.repw[k]]?.[0]; c.append(el('div', 'mem' + (['noisy', 'scandal', 'sharp', 'stingy', 'gossip'].includes(k) ? ' bad' : ''), `<i>${LANEREP[k]}</i><span>${B['rep ' + k][0]}${w ? `<br><small>${w}</small>` : ''}</span>`)); } const O = G.owe.filter(e => byId(e.i)); if (O.length) c.append(el('h3', '', 'Lent')); for (const e of O) c.append(el('div', 'mem', `<i>🪜</i><span>${B.lend[e.x]}, to ${esc(byId(e.i).first)}</span><small>Day ${e.d + 1}</small>`)); }
    const H = S.ears.filter(e => p.hh || e.a.includes(p.id)); if (H.length) c.append(el('h3', '', 'What we have heard')); for (const e of H.slice(0, 8)) c.append(el('div', 'mem' + (e.v < 0 ? ' bad' : ''), `<i>${e.v > 0 ? '✅' : e.v < 0 ? '🪿' : '👂'}</i><span>${esc(e.t)}<br><small>${e.v > 0 ? 'That was true' : e.v < 0 ? 'That was nonsense' : `Day ${e.d}, from ${esc(e.n || '')}`}</small></span>`));
    c.append(el('h3', '', 'Everybody'), el('p', 'hint', 'Tap somebody to see who they belong to.')); const g = el('div', 'lall'); for (const q of [...all].sort((a, b) => !!b.hh - !!a.hh || (a.hid || 1e9) - (b.hid || 1e9))) { const e = btn(`<img src="${portrait(q)}" alt=""><b>${esc(q.first)}</b>`, () => { laneWho = q.id; draw(); c.scrollTop = 0; }, q === p ? 'on' : ''); g.append(e); } c.append(g);
    if (S.gone.length) c.append(el('h3', '', 'No longer here')); for (const e of S.gone.slice(0, 20)) c.append(el('div', 'mem', `<i>🍂</i><span><b translate="no">${esc(e.n)}</b><br><span>${esc(e.t)}</span></span><small>Day ${e.d}</small>`)); c.scrollTop = at;
  }; draw();
}];
buildHook('pickSpot', (g, s) => { g(s); const r = tmap && s.h && !s.own && tmap.card.querySelector('.row'); if (r) r.append(btn('Visit them', () => { closeMap(); laneVisitHome(s.h); }, 'ghost'), btn('Who is who', () => { laneWho = laneHead(s.h)?.id; closeMap(); openTown('who'); }, 'ghost')); });
