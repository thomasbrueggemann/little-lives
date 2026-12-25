/* ============================================================
   How a body moves in the water and on the ice. The simulation only
   knows the tile somebody is in; everything here is picture.
   ============================================================ */
/** an arm that goes round and round: the angle may jump by a full turn without the arm swinging back */
const poolArm = (T, r, n, a) => { a = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI; const c = r.cur[n]; if (a - c[0] > Math.PI) c[0] += TAU; else if (a - c[0] < -Math.PI) c[0] -= TAU; T[n][0] = a; return a; };
const poolToes = (T, a = .9) => { T.footL[0] = T.footR[0] = a; };
Object.assign(POSE, {
  /** front crawl: one arm pulls while the other flies ahead, the body rolls along, every other stroke takes a breath */
  crawl(T, t, r) { const p = r.phase * .95, s = sin(p); T.root[0] = 1.5; T.chest[1] = s * .34; T.spine[1] = s * .12; for (const [n, o] of [['L', 0], ['R', Math.PI]]) { const a = poolArm(T, r, 'arm' + n, p + o), up = Math.max(0, sin(a)); T['fore' + n][0] = a > 0 ? -1.35 * up : -.5 * Math.max(0, sin(-a)); T['arm' + n][2] = (n === 'L' ? 1 : -1) * (.12 + .25 * up); } T.head[0] = -.42; T.neck[0] = -.2; T.head[1] = -Math.max(0, s) * 1.05 * (sin(p * .5) > 0 ? 1 : .15); const k = t * 11; T.legL[0] = sin(k) * .24; T.legR[0] = -sin(k) * .24; T.shinL[0] = .14 + Math.max(0, -sin(k - .8)) * .3; T.shinR[0] = .14 + Math.max(0, sin(k - .8)) * .3; poolToes(T); },
  /** breaststroke, with dignity */
  breast(T, t, r) { const c = r.phase * .8, k = .5 - .5 * cos(c), g = .5 - .5 * cos(c - 1.9); T.root[0] = 1.33 - k * .16; T.chest[0] = -.1 - k * .22; T.armL[0] = T.armR[0] = -2.95 + k * 1.5; T.armL[2] = .1 + sin(k * Math.PI) * .8; T.armR[2] = -T.armL[2]; T.foreL[0] = T.foreR[0] = -k * 1.5; T.neck[0] = -.4; T.head[0] = -.7; T.legL[0] = T.legR[0] = -g * .95; T.legL[2] = .06 + g * .5; T.legR[2] = -T.legL[2]; T.shinL[0] = T.shinR[0] = g * 1.75; poolToes(T, .9 - g * .9); },
  /** whoever has not learnt it yet swims like a dog, only less relaxed */
  paddle(T, t, r) { const k = t * 6.5; T.root[0] = .98; T.chest[0] = -.12; T.neck[0] = -.3; T.head[0] = -.55; T.armL[0] = -1.55 + sin(k) * .55; T.armR[0] = -1.55 - sin(k) * .55; T.foreL[0] = -.75 - cos(k) * .5; T.foreR[0] = -.75 + cos(k) * .5; T.legL[0] = -.15 + sin(k) * .5; T.legR[0] = -.15 - sin(k) * .5; T.shinL[0] = .55 - cos(k) * .4; T.shinR[0] = .55 + cos(k) * .4; poolToes(T, .5); },
  tread(T, t, r) { const k = t * 2.7 + r.seed; T.root[0] = .1; T.root[2] = sin(k * .5) * .03; T.armL[0] = -.5 + cos(k) * .16; T.armR[0] = -.5 - cos(k) * .16; T.armL[2] = .72 + sin(k) * .3; T.armR[2] = -.72 + sin(k) * .3; T.foreL[0] = T.foreR[0] = -.55; T.legL[0] = -.45 + sin(k) * .34; T.legR[0] = -.45 - sin(k) * .34; T.shinL[0] = .75 - cos(k) * .35; T.shinR[0] = .75 + cos(k) * .35; T.head[1] = sin(t * .4 + r.seed) * .3; T.head[0] = -.08; poolToes(T, .5); r.bob = sin(k * .8) * .025; },
  splash(T, t, r) { POSE.tread(T, t, r); const s = sin(t * 6.5); T.root[1] = s * .16; T.armR[0] = -1.35 + s * .5; T.foreR[0] = -.35 - s * .3; T.armL[0] = -1.2 - s * .5; T.foreL[0] = -.35 + s * .3; T.armL[2] = .3; T.armR[2] = -.3; T.head[0] = -.18; T.head[1] = 0; },
  float(T, t, r) { T.root[0] = -1.5 + sin(t * .7 + r.seed) * .03; T.root[2] = sin(t * .43) * .04; T.armL[2] = 1.25 + sin(t * .6) * .12; T.armR[2] = -1.25 - sin(t * .55) * .12; T.foreL[0] = T.foreR[0] = -.25; T.legL[2] = .16; T.legR[2] = -.16; T.shinL[0] = .12; T.shinR[0] = .2; T.head[0] = .1; T.chest[0] = -.06; poolToes(T, .7); r.bob = sin(t * 1.1 + r.seed) * .012; },
  help(T, t, r) { POSE.tread(T, t, r); const k = t * 7; T.armL[0] = T.armR[0] = 0; T.armL[2] = 2.55 + sin(k) * .35; T.armR[2] = -2.55 + sin(k + 1) * .35; T.foreL[0] = T.foreR[0] = -.25; T.head[0] = -.35; T.head[1] = sin(t * 1.3) * .5; r.bob = sin(t * 2.3) * .07 - .06; },
  /** head first: r.dv runs from 0 to 1 while it lasts */
  dive(T, t, r) { const n = r.dv || 0; T.root[0] = n < .12 ? n * 3 : n < .5 ? .36 + (n - .12) * 5.4 : lerp(2.4, 1.5, clamp((n - .5) * 3, 0, 1)); T.armL[0] = T.armR[0] = -3; T.armL[2] = -.12; T.armR[2] = .12; T.head[0] = .2; T.chest[0] = .1; poolToes(T, 1); T.shinL[0] = T.shinR[0] = n < .12 ? .5 : 0; },
  bomb(T, t, r) { T.root[0] = -.18; T.chest[0] = .4; T.legL[0] = T.legR[0] = -2.15; T.shinL[0] = T.shinR[0] = 2.25; T.armL[0] = T.armR[0] = -1.1; T.foreL[0] = T.foreR[0] = -.9; T.armL[2] = -.1; T.armR[2] = .1; T.head[0] = .1; },
  /** both hands on the edge, and up */
  hoist(T, t, r) { T.chest[0] = .42; T.spine[0] = .12; T.armL[0] = T.armR[0] = -.45; T.armL[2] = .3; T.armR[2] = -.3; T.foreL[0] = T.foreR[0] = -.12; T.legL[0] = -.95; T.shinL[0] = 1.3; T.legR[0] = -.1; T.shinR[0] = .3; T.head[0] = -.3; poolToes(T, .4); },
  ladder(T, t, r) { const s = sin(t * 5.5); T.root[0] = .06; T.armL[0] = -1.05 + s * .28; T.armR[0] = -1.05 - s * .28; T.foreL[0] = -.55 - s * .2; T.foreR[0] = -.55 + s * .2; T.legL[0] = -.45 - s * .42; T.legR[0] = -.45 + s * .42; T.shinL[0] = .75 + s * .4; T.shinR[0] = .75 - s * .4; T.head[0] = .12; },
  edgesit(T, t, r) { T.legL[0] = T.legR[0] = -1.42; T.shinL[0] = 1.28 + sin(t * 1.9 + r.seed) * .26; T.shinR[0] = 1.28 - sin(t * 1.9 + r.seed) * .26; T.legL[2] = .05; T.legR[2] = -.05; poolToes(T, .35); T.spine[0] = -.1; T.chest[0] = -.06; T.armL[0] = T.armR[0] = .42; T.armL[2] = .26; T.armR[2] = -.26; T.foreL[0] = T.foreR[0] = -.06; T.head[0] = .1; T.head[1] = sin(t * .37 + r.seed) * .35; },
  ringsit(T, t, r) { T.spine[0] = -.3; T.chest[0] = -.25; T.neck[0] = .2; T.head[0] = .16; T.head[1] = sin(t * .33 + r.seed) * .3; T.legL[0] = T.legR[0] = -1.3; T.legL[2] = .14; T.legR[2] = -.14; T.shinL[0] = .7 + sin(t * 1.3) * .12; T.shinR[0] = .7 - sin(t * 1.3) * .12; T.armL[2] = 1; T.armR[2] = -1; T.armL[0] = T.armR[0] = .1; T.foreL[0] = T.foreR[0] = -.5 + sin(t * .9) * .1; poolToes(T, .4); },
  airlie(T, t, r) { T.chest[0] = .12 + sin(t * 1.1) * .02; T.neck[0] = .3; T.armL[0] = -2.75; T.armL[2] = .75; T.foreL[0] = -2.2; T.armR[2] = -.35; T.foreR[0] = -.7; T.legL[0] = -.7; T.shinL[0] = 1.25; T.legR[0] = -.06; T.head[1] = sin(t * .3) * .2; },
  /** rubbing the hair dry, then the ears, because somebody always checks */
  towel(T, t, r) { const s = sin(t * 9); T.armL[0] = -2.35 + s * .12; T.armR[0] = -2.35 - s * .12; T.foreL[0] = -1.55 + s * .2; T.foreR[0] = -1.55 - s * .2; T.armL[2] = -.06; T.armR[2] = .06; T.head[0] = .22; T.head[2] = s * .07; },
  haul(T, t, r) { POSE.kneel(T, t, r); const s = .5 + .5 * sin(t * 3); T.chest[0] = .5 - s * .35; T.armL[0] = T.armR[0] = -.95 - s * .15; T.foreL[0] = T.foreR[0] = -.25 - s * .9; T.head[0] = -.05; },
  /** gliding: push, lean, let it run */
  skate(T, t, r) { const c = sin(r.phase * .62), a = Math.max(0, c), b = Math.max(0, -c); T.root[2] = c * .1; T.root[1] = c * .12; T.chest[0] = .2; T.spine[0] = .1; T.head[0] = -.2; T.legL[2] = .06 + b * .42; T.legL[0] = -.22 + b * .5; T.shinL[0] = .42 - b * .1; T.legR[2] = -.06 - a * .42; T.legR[0] = -.22 + a * .5; T.shinR[0] = .42 - a * .1; T.footL[0] = -.18; T.footR[0] = -.18; T.armL[0] = -c * .6; T.armR[0] = c * .6; T.armL[2] = .3; T.armR[2] = -.3; T.foreL[0] = T.foreR[0] = -.35; r.drop = .035; },
  wobble(T, t, r) { const s = sin(t * 5.3), q = sin(t * 8.1); T.root[2] = s * .09; T.root[0] = .1 + q * .1; T.chest[2] = -s * .16; T.armL[2] = 1.25 + q * .5; T.armR[2] = -1.25 + s * .5; T.armL[0] = s * .4; T.armR[0] = -q * .4; T.foreL[0] = T.foreR[0] = -.3; T.legL[0] = T.legR[0] = -.3; T.legL[2] = .14 + s * .06; T.legR[2] = -.14 + s * .06; T.shinL[0] = T.shinR[0] = .55; T.head[0] = .15; r.drop = .05; },
  spin(T, t, r) { T.armL[0] = T.armR[0] = -2.9; T.armL[2] = -.16; T.armR[2] = .16; T.foreL[0] = T.foreR[0] = -.35; T.legR[0] = -.7; T.shinR[0] = 1.5; T.head[0] = -.12; },
  icefall(T, t, r) { T.legL[0] = -1.45; T.legR[0] = -1.25; T.legL[2] = .3; T.legR[2] = -.25; T.shinL[0] = .15; T.shinR[0] = .5; T.chest[0] = .05; T.armL[0] = T.armR[0] = .5; T.armL[2] = .3; T.armR[2] = -.3; T.foreL[0] = T.foreR[0] = -.1; T.head[1] = sin(t * 4.5) * .22; T.head[0] = .12; },
});
SIT.edgesit = SIT.ringsit = SIT.icefall = 1; LIE.airlie = 1; STEPS.skate = STEPS.wobble = 1;
PROPS.towel = () => [G3(R(.36, .1, .3, 'fab:#f7f3ea', 0, 0, 0, .05), R(.37, .03, .31, 'fab:#4aa3d8', 0, .03, 0, .015)), 'R', [.1, -.09, -.02], [.5, .2, .9]];

/* ---------- where the body is ---------- */
/** hips, measured from the surface, for bodies that lie in the water; everybody else keeps the head out */
const POOLLIE = { crawl: -.1, breast: -.15, paddle: -.27, float: -.05 };
const poolStand = r => POOLY + .3 * r.P.q - r.P.tall, poolSkill = p => p.swim ?? (p.age === 'child' ? 0 : 4);
const poolStroke = p => poolSkill(p) < 2.5 ? 'paddle' : p.age === 'elder' || p.pers.active < 4 || p.needs.energy < -10 ? 'breast' : 'crawl';
/** ways in and out: seconds, then [part of the time, distance from the edge (land is minus), height (1 = in the water), pose, looking at the water 1 or at the land -1] */
const POOLWAY = {
  slip: [1.7, [0, -.42, 0, 'idle', 1], [.2, -.2, 0, 'crouch', 1], [.45, .02, .12, 'edgesit', 1], [.6, .12, .3, 'edgesit', 1], [.8, .42, 1.12, 'tread', 1], [1, .5, 1, 'tread', 1]],
  ladderin: [2.6, [0, -.5, 0, 'idle', -1], [.18, -.26, 0, 'idle', -1], [.34, .3, .12, 'ladder', -1], [.86, .42, .95, 'ladder', -1], [1, .55, 1, 'tread', -1]],
  stepsin: [2.2, [0, -.5, 0, 'walk', 1], [.2, 0, 0, 'walk', 1], [.8, .75, .8, 'walk', 1], [1, .9, 1, 'tread', 1]],
  hoist: [1.7, [0, .4, 1, 'tread', -1], [.2, .24, .9, 'hoist', -1], [.55, .16, .3, 'hoist', -1], [.75, -.12, 0, 'crouch', -1], [1, -.45, 0, 'idle', -1]],
  ladder: [2.4, [0, .5, 1, 'tread', -1], [.14, .4, .95, 'ladder', -1], [.7, .28, .14, 'ladder', -1], [.85, -.2, 0, 'walk', -1], [1, -.5, 0, 'walk', -1]],
  steps: [2, [0, .85, 1, 'tread', -1], [.2, .7, .8, 'walk', -1], [.8, 0, 0, 'walk', -1], [1, -.5, 0, 'walk', -1]],
  haul: [1.6, [0, .3, 1, 'help', -1], [.6, .1, .3, 'hoist', -1], [1, -.45, 0, 'crouch', -1]],
};
/** ladder or steps at this edge of the pool, for people who come from or go to land */
const poolRung = (lx, lz, wx, wz) => L.objs.find(o => (o.type === 'poolladder' || o.type === 'poolstair') && o.x === wx && o.z === wz && PSIDES[o.r & 3][0] === wx - lx && PSIDES[o.r & 3][1] === wz - lz);
/** the edge of the pool that is nearest to a point */
function poolEdgeNear(x, z, land) { let b = null, bd = 1e9; for (const P of pools) for (const e of poolRim(P)) { const mx = (e[0] + e[2]) / 2 + .5, mz = (e[1] + e[3]) / 2 + .5, d = Math.hypot(mx - x, mz - z) + (land ? Math.hypot(e[0] + .5 - land.x, e[1] + .5 - land.z) * .6 : 0); if (d < bd) { bd = d; b = e; } } return b; }
const poolWetNow = v => v && (v.wet || v.jump);
/** draws whoever is in the water, on the way in or on the way out. Returns false for everybody else */
function poolBody(p, dt) {
  const v = p._v; if (!v || p._carried || p._st || p.age === 'baby') return false; const fl = p._on?.o.type && OBJ[p._on.o.type].layer === 'float' ? p._on.o : null, on = p._on?.o.type && !fl; if (on && !v.jump) { v.wet = 0; return false; }
  const cx = Math.floor(p.x), cz = Math.floor(p.z), inW = fl ? !poolOf(fl.x, fl.z)?.ice : !p._on && waterAt(cx, cz); if (!inW && !v.wet && !v.jump) return false; if (v.n < frameNo - 1) { v.jump = null; v.x = p.x; v.z = p.z; v.wet = inW; p._f = p.face; if (!inW) return false; }
  const r = p._r, S = PACE[speed] || 0, left = dt * S; v.n = frameNo; v.u = null; v.px = null; v.path = []; v.key = 0; v.ox = v.oz = 0; let show = p._pose, y = 0, face = p.face, mv = 0; const W = poolStand(r);
  if (!v.jump && !!inW !== !!v.wet) { // over the edge
    const e = inW ? p._ent?.e || poolEdgeNear(v.x, v.z, null) : p._ent?.e || poolEdgeNear(v.x, v.z, p), k = p._ent?.k; p._ent = null; v.wet = inW ? 1 : 0;
    if (e) { const g = poolRung(...e), way = k || (inW ? g ? g.type === 'poolstair' ? 'stepsin' : 'ladderin' : 'slip' : g ? g.type === 'poolstair' ? 'steps' : 'ladder' : 'hoist'); v.jump = { k: way, t: 0, e, a: [v.x, v.z], y0: Math.max(0, p._sy || 0), s: 0 }; }
  }
  const J = v.jump; if (J) {
    const e = J.e, n = [e[2] - e[0], e[3] - e[1]], mx = (e[0] + e[2]) / 2 + .5, mz = (e[1] + e[3]) / 2 + .5, fw = Math.atan2(n[0], n[1]);
    if (J.k === 'dive' || J.k === 'bomb') {
      const D = J.y0 > .3 ? 1.25 : 1, tx = p.x, tz = p.z; J.t = Math.min(1, J.t + left / D); const q = J.t, d = Math.min(1, q / .5), hop = .28 + (J.y0 > .3 ? .22 : 0); v.x = lerp(J.a[0], lerp(J.a[0], tx, .72), d); v.z = lerp(J.a[1], lerp(J.a[1], tz, .72), d); if (q > .5) { const w = (q - .5) * 2; v.x = lerp(v.x, tx, w); v.z = lerp(v.z, tz, w); }
      const hip0 = J.y0 + r.P.hip, hipW = POOLY + (J.k === 'dive' ? .1 : .25), deep = J.k === 'dive' ? -.75 : -1, end = J.k === 'dive' ? POOLY - .1 : W + r.P.hip; const hip = q < .5 ? lerp(hip0, hipW, d * d) + hop * 4 * d * (1 - d) : q < .72 ? lerp(hipW, deep, sin((q - .5) / .22 * Math.PI / 2)) : lerp(deep, end, sin((q - .72) / .28 * Math.PI / 2));
      y = hip - r.P.hip; r.dv = q; show = J.k === 'dive' ? 'dive' : q < .7 ? 'bomb' : 'tread'; face = Math.hypot(tx - J.a[0], tz - J.a[1]) > .1 ? Math.atan2(tx - J.a[0], tz - J.a[1]) : fw; r.y = y; if (q > .46 && !J.s) { J.s = 1; poolSplash(v.x, v.z, J.k === 'bomb' ? 2.4 : 1, p); } if (q >= 1) v.jump = null;
    } else {
      const K = POOLWAY[J.k], [D, ...l] = K; if (!J.go) { const s = l[0][1], x = mx + n[0] * s, z = mz + n[1] * s, dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz), st = Math.min(d, left * (J.k.endsWith('in') || J.k === 'slip' ? 2.1 : 1.5)); if (d > .02) { v.x += dx / d * st; v.z += dz / d * st; mv = st; } if (d - st < .03) J.go = 1; const land = s < 0; show = d > .12 ? land ? 'walk' : poolStroke(p) : l[0][3]; y = land ? 0 : W; face = d > .12 ? Math.atan2(dx, dz) : l[0][4] > 0 ? fw : fw + Math.PI; if (speed > 1) J.go = 1; }
      else {
        J.t = Math.min(1, J.t + left / D); let i = 1; while (i < l.length - 1 && l[i][0] < J.t) i++; const a = l[i - 1], b = l[i], q = clamp((J.t - a[0]) / (b[0] - a[0] || 1), 0, 1), f = q * q * (3 - 2 * q), s = lerp(a[1], b[1], f), side = clamp((v.x - mx) * n[1] + (v.z - mz) * n[0], -.35, .35) * (1 - left * 2);
        v.x = mx + n[0] * s + Math.abs(n[1]) * side * Math.sign(n[1] || 1); v.z = mz + n[1] * s + Math.abs(n[0]) * side * Math.sign(n[0] || 1); y = W * lerp(a[2], b[2], f); show = b[3]; face = b[4] > 0 ? fw : fw + Math.PI; mv = Math.abs(b[1] - a[1]) * left / D * 2; if (show === 'edgesit') y = lerp(.05, -.25, clamp((J.t - .45) * 6, 0, 1));
        if (!J.s && s > .1 === (l[l.length - 1][1] > 0) && (l[l.length - 1][1] > 0 ? J.t > .7 : J.t > .1)) { J.s = 1; if (S && S < 9) { poolRipple(v.x, v.z, 1.4); burst(v.x, POOLY + .05, v.z, 9, ['#dff4fb', '#ffffff'], { v: .7, up: .9, size: .035, life: .7 }); snd('water', p); } } if (J.t >= 1) v.jump = null;
      }
    }
    if (v.jump && speed > 2) { J.t += .34; J.go = 1; if (J.t >= 1) v.jump = null; }
  } else {
    let tx = p.x, tz = p.z; if (fl) { const w = U.uTime.value, a = fl.id * 1.7; tx += sin(w * .21 + a) * .14; tz += cos(w * .17 + a) * .14; fl._ride = 1; } else for (const o of G.people) { if (o === p || o.away || !o._v?.wet || o._on) continue; const X = v.x - o._v.x, Z = v.z - o._v.z, d = Math.hypot(X, Z) || .01; if (d < .8) { const k = (.8 - d) * .5; tx += X / d * k; tz += Z / d * k; } }
    const dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), st = Math.min(d, left * 2.4); if (d > 1e-4) { v.x += dx / d * st; v.z += dz / d * st; } mv = st; const go = p._pose === 'walk' || p._pose === 'run' || d - st > .15, own = POSE[show] && (POOLLIE[show] || show === 'tread' || show === 'splash' || show === 'help'); if (d > .12 && go) face = Math.atan2(dx, dz);
    if (fl) { show = p._pose; const h = poolFloat(fl); y = h + (show === 'airlie' ? .16 : .02); face = p.face; const m = fl._m; m.position.set(v.x, h, v.z); if (d > .3) { m.position.set(p.x, h, p.z); show = poolStroke(p); y = W; face = Math.atan2(dx, dz); } else { p.face = fl.r * Math.PI / 2 + (OBJ[fl.type].slots[0].on[3] || 0) * Math.PI / 2 + sin(U.uTime.value * .13 + fl.id) * .5; m.rotation.y = p._f - (OBJ[fl.type].slots[0].on[3] || 0) * Math.PI / 2; } }
    else if (!own) show = go ? poolStroke(p) : 'tread'; if (!fl && show === 'spin') show = 'tread';
    if (S && S < 9 && !fl && (v.rp = (v.rp || 0) + left * (mv > .001 ? 1 : .45)) > .55) { v.rp = 0; const f = [sin(p._f), cos(p._f)], lie = POOLLIE[show] ? .5 : .1; poolRipple(v.x + f[0] * lie, v.z + f[1] * lie, show === 'splash' || show === 'help' ? 1.5 : mv > .001 ? 1 : .5); if (show === 'splash' || show === 'crawl' || show === 'help') burst(v.x + f[0] * .55, POOLY + .04, v.z + f[1] * .55, show === 'splash' ? 10 : 3, ['#e6f6fc', '#ffffff'], { v: .8, up: show === 'splash' ? 1.6 : .7, size: .03, life: .6 }); }
  }
  if (!fl && !J && POOLLIE[show] !== undefined) y = POOLY + POOLLIE[show] * r.P.q - r.P.hip; else if (!fl && !J) y = W;
  v.bx = v.x; v.bz = v.z; r.gy = 0; r.phase += mv * 4.3 / r.P.q; p._show = show; p._sy = y; r.hop = 0; r.back = 0; p._f += turnTo(face - p._f) * (1 - Math.exp(-dt * 8 * Math.max(1, speed))); const lie = show === 'airlie' ? 1.62 - r.P.tall / 2 : 0; r.g.position.set(v.x + sin(p._f) * lie, 0, v.z + cos(p._f) * lie); r.g.rotation.y = p._f; poolGear(p); return true;
}
/** armbands for whoever cannot swim yet, blades under the shoes on the ice */
function poolGear(p, ice) {
  const r = p._r, b = r.b, want = ice ? 'ice' : p.age === 'child' && poolSkill(p) < 3 ? 'band' : ''; if ((r._gear || '') === want) return; if (r._gearL) for (const m of r._gearL) m.removeFromParent(); r._gearL = []; r._gear = want; if (!want) return; const q = r.P.q;
  for (const s of ['L', 'R']) { const m = want === 'band' ? geoObj('armband', () => [put(geo('plband', () => new THREE.TorusGeometry(.052, .03, 10, 20).rotateX(Math.PI / 2).scale(1, 1.5, 1)), 'plas:#ff8a3d', 0, 0, 0)]) : geoObj('blade', () => [B(.012, .045, .27, STEEL, 0, 0, 0), B(.03, .012, .2, 'plas:#2c2e35', 0, .04, -.005)]); if (want === 'band') m.position.set(0, -.15 * q, 0); else m.position.set(0, -.085 * q - .03, .045 * q); m.scale.setScalar(q); b[(want === 'band' ? 'arm' : 'foot') + s].add(m); r._gearL.push(m); }
}
function poolSplash(x, z, k, p) { snd('splash', p, 0, Math.min(1.4, .6 + k * .3)); if (speed > 2) return; poolRipple(x, z, 2 * k); poolRipple(x, z, 1.4 * k); burst(x, POOLY + .1, z, Math.round(26 * k), ['#dff4fb', '#ffffff', '#bfe8f5'], { v: .7 + k * .35, up: 1.5 + k * .8, size: .045, life: .9 }); }
buildHook('bodyTo', (g, p, dt) => { if (pools.length && poolBody(p, dt)) return; g(p, dt); if (!pools.length || !p._r) return; const v = p._v, ice = STEPS[p._show] && (p._show === 'skate' || p._show === 'wobble') || p._show === 'spin' || p._show === 'icefall'; if (ice) { poolGear(p, 1); p._sy = (p._sy || 0) + POOLY + (SIT[p._show] ? 0 : .035); if (p._show === 'spin') { p._f += dt * 8 * (speed ? 1 : 0); p._r.g.rotation.y = p._f; } } else if (p._r._gear === 'ice' && !p._skate) poolGear(p); else if (v && p.age !== 'baby' && poolOf(Math.floor(v.x), Math.floor(v.z))?.ice && !p._on) p._sy = (p._sy || 0) + POOLY; });
