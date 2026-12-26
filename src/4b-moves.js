/* ============================================================
   Extra poses and props, added to POSE, SIT, LIE and PROPS
   ============================================================ */
Object.assign(POSE, {
  strum(T, t, r) { POSE.idle(T, t, r); T.armL[0] = -.75; T.armL[2] = .55; T.foreL[0] = -1.3; T.armR[0] = -.35; T.armR[2] = .1; T.foreR[0] = -1.15 + sin(t * 9) * .22; T.head[0] = .16 + sin(t * 4.5) * .06; T.head[1] = .25; T.chest[2] = sin(t * 2.2) * .05; },
  box(T, t, r) { const s = sin(t * 6), a = Math.max(0, s), b = Math.max(0, -s); T.legL[0] = -.25; T.shinL[0] = .35; T.legR[0] = .15; T.shinR[0] = .25; T.armL[0] = -.9 - a * .6; T.foreL[0] = -2 + a * 1.75; T.armR[0] = -.9 - b * .6; T.foreR[0] = -2 + b * 1.75; T.chest[1] = s * .3; T.chest[0] = .12; T.head[0] = .05; r.bob = abs(sin(t * 6)) * .02; },
  swing(T, t, r) { const s = sin(t * 2.1 + r.seed); T.root[0] = r.sway = s * .34; T.spine[0] = -.16; T.chest[0] = -.1; T.legL[0] = T.legR[0] = -1.4; T.shinL[0] = T.shinR[0] = 1.1 - s * .8; T.armL[0] = T.armR[0] = -.6; T.foreL[0] = T.foreR[0] = -1.7; T.armL[2] = .2; T.armR[2] = -.2; T.head[0] = -.1 - s * .1; },
  fish(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.95 + sin(t * .7) * .05; T.foreR[0] = -.55; T.armL[0] = -.8; T.foreL[0] = -.9; T.armL[2] = -.25; T.head[0] = .14; T.head[1] = sin(t * .4) * .12; },
  shake(T, t, r) { T.armL[0] = T.armR[0] = -1.2 + sin(t * 13) * .16; T.foreL[0] = T.foreR[0] = -1.3; T.armL[2] = -.2; T.armR[2] = .2; T.chest[2] = sin(t * 6) * .06; T.head[2] = sin(t * 3) * .08; },
  drink(T, t, r) { POSE.idle(T, t, r); const e = Math.max(0, sin(t * .9)); T.armR[0] = -.4 - e * .5; T.foreR[0] = -1.2 - e * .95; T.head[0] = -e * .18; T.armL[0] = -.1; },
  climb(T, t) { const s = sin(t * 3); T.armL[0] = -2.5 - s * .35; T.armR[0] = -2.5 + s * .35; T.foreL[0] = -.5 + s * .3; T.foreR[0] = -.5 - s * .3; T.legL[0] = -.8 + s * .5; T.legR[0] = -.8 - s * .5; T.shinL[0] = 1.1 - s * .4; T.shinR[0] = 1.1 + s * .4; T.head[0] = -.35; T.root[2] = s * .06; },
  chin(T, t, r) { const s = (sin(t * 2.4) + 1) / 2; T.armL[2] = 2.75 - s * .45; T.armR[2] = -2.75 + s * .45; T.foreL[2] = s * 1.1; T.foreR[2] = -s * 1.1; T.shinL[0] = T.shinR[0] = .9; T.legL[0] = T.legR[0] = -.12; r.bob = s * .26; },
  drum(T, t, r) { POSE.sit(T, t, r); const a = sin(t * 11), b = sin(t * 11 + 2); T.armL[0] = -.85 + a * .16; T.armR[0] = -.85 + b * .16; T.foreL[0] = -.95 + a * .35; T.foreR[0] = -.95 + b * .35; T.armL[2] = .22; T.armR[2] = -.22; T.head[0] = .1 + abs(sin(t * 5.5)) * .16; T.chest[2] = sin(t * 2.7) * .05; },
  pour(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.85; T.foreR[0] = -.55 + sin(t * 1.6) * .06; T.chest[0] = .14; T.chest[1] = sin(t * .8) * .3; T.head[0] = .25; },
  ride(T, t, r) { POSE.sit(T, t, r); T.legL[0] = T.legR[0] = -.85; T.legL[2] = .42; T.legR[2] = -.42; T.shinL[0] = T.shinR[0] = 1.05; T.root[0] = sin(t * 2.2) * .05; r.bob = sin(t * 2.2) * .03; },
  sneak(T, t, r) { POSE.walk(T, t, r); T.chest[0] = .38; T.head[0] = -.25; T.armL[0] = T.armR[0] = -.7; T.foreL[0] = T.foreR[0] = -1.4; },
  kiss(T, t) { T.armL[0] = T.armR[0] = -1.25; T.foreL[0] = T.foreR[0] = -.7; T.armL[2] = -.42; T.armR[2] = .42; T.head[2] = .3; T.head[0] = .04; T.root[2] = sin(t * 1.3) * .015; },
  tickle(T, t, r) { POSE.idle(T, t, r); T.armL[0] = T.armR[0] = -1; T.foreL[0] = T.foreR[0] = -.5; T.head[0] = .1; T.head[2] = sin(t * 5) * .06; },
  pillow(T, t, r) { const a = (sin(t * 5 + r.seed) + 1) / 2, e = a * a; T.armR[0] = -.8 - e * 1.8; T.armR[2] = -.15; T.foreR[0] = -.25 - e * .7; T.armL[0] = -1.1; T.foreL[0] = -1.3; T.armL[2] = -.1; T.chest[1] = .35 - e * .8; T.chest[0] = .22 - e * .3; T.head[0] = -.05; T.head[1] = -T.chest[1] * .7; T.legL[0] = -.3; T.shinL[0] = .35; T.legR[0] = .22; T.shinR[0] = .2; },
  tend(T, t, r) { T.legL[0] = T.legR[0] = -.12; T.shinL[0] = T.shinR[0] = 1.69; T.footL[0] = T.footR[0] = .7; T.spine[0] = .14; T.head[0] = .3; T.armL[0] = T.armR[0] = -.8; T.foreL[0] = T.foreR[0] = -.7; r.drop = .415 * r.P.q; },
  tendread(T, t, r) { POSE.read(T, t, r); T.legL[0] = T.legR[0] = -.12; T.shinL[0] = T.shinR[0] = 1.69; T.footL[0] = T.footR[0] = .7; r.drop = .415 * r.P.q; },
  peek(T, t, r) { POSE.tend(T, t, r); T.head[0] = .12; T.head[2] = sin(t * 2) * .12; },
  carried(T, t) { T.legL[0] = T.legR[0] = -1.15; T.legL[2] = .55; T.legR[2] = -.55; T.shinL[0] = T.shinR[0] = 1; T.armL[0] = T.armR[0] = -2.3; T.armL[2] = .12; T.armR[2] = -.12; T.foreL[0] = T.foreR[0] = -.3; T.head[2] = .3; T.head[1] = .35 + sin(t * .6) * .2; T.head[0] = .1; },
  curl(T, t, r) { POSE.sleep(T, t, r); T.legL[0] = T.legR[0] = -.95; T.legL[2] = .12; T.legR[2] = -.12; T.shinL[0] = T.shinR[0] = 1.6; T.footL[0] = T.footR[0] = .3; },
  ghost(T, t, r) { T.armL[0] = T.armR[0] = -1.35 + sin(t * 1.2) * .1; T.foreL[0] = T.foreR[0] = -.2; T.head[2] = sin(t * .9) * .14; T.legL[0] = .15 + sin(t * .8) * .08; T.legR[0] = .3 + sin(t * .8 + 1) * .08; T.shinL[0] = T.shinR[0] = .4; r.bob = .16 + sin(t * 1.5) * .05; },
});
Object.assign(SIT, { swing: 1, drum: 1, ride: 1 }); LIE.curl = 1;
Object.assign(PROPS, {
  guitar: () => [G3(R(.3, .1, .34, 'wood:#c98f55', 0, -.05, -.16, .05), R(.23, .1, .26, 'wood:#c98f55', 0, -.05, .1, .05), B(.045, .03, .5, 'wood:#5b3a26', 0, .035, .42), B(.08, .025, .13, 'wood:#5b3a26', 0, .035, .72)), 'both', [-.08, -.17, .175], [-Math.PI / 2, 1.22, Math.PI]],
  rod: () => [G3(C(.009, 1.5, 'wood:#7a5436', 0, 0, 0, .004), C(.016, .16, INK, 0, -.05, 0), S(.03, STEEL, .02, .12, 0)), 'R', [0, -.1, .02], [1.05, 0, 0]],
  can: () => [G3(C(.075, .14, 'metal:#6aa39a', 0, -.1, .1), rot(C(.014, .2, 'metal:#6aa39a', 0, -.04, .17), .9), C(.03, .02, 'metal:#6aa39a', 0, .07, .35), B(.02, .02, .14, 'metal:#6aa39a', 0, .06, .08)), 'R', [.03, -.09, -.08], [Math.PI / 2, 0, 0]],
  sack: () => [G3(S(.17, 'fab:#8a7355', 0, -.16, 0, 1, 1.15, .9), C(.04, .07, 'fab:#8a7355', 0, .02, 0, .06)), 'R', [0, -.1, .02]],
  glass: () => [G3(Lt([[0, 0], [.03, 0], [.038, .1], [.034, .1], [.027, .006], [0, .006]], glass('#f6b0a0', .7)), rot(C(.003, .13, 'plas:#e8604c', .012, .04, 0), 0, 0, -.2), cone(.035, .02, 'fab:#f2b84b', -.02, .11, 0, 8)), 'R', [.052, -.075, -.045], [Math.PI / 2, 0, 0]],
  pillow: () => [R(.36, .46, .12, 'fab:#fffaf0', 0, -.3, 0, .055), 'R', [.02, -.08, .02], [.35, 0, 0]],
  sticks: () => [rot(C(.006, .32, 'wood:#e2c9a4', 0, 0, 0), 1.3), 'R', [0, -.1, .03]],
});

/* ---------- winter ---------- */
const WARM = { suit: 1, hoodie: 1, jacket: 1, turtleneck: 1 };
/** the same person, dressed for the snow */
const warmLook = l => ({ ...l, top: WARM[l.top] ? l.top : l.topc % 3 ? 'jacket' : 'hoodie', bottom: isDress(l) || /skirt|shorts/.test(l.bottom) ? 'trousers' : l.bottom, botc: isDress(l) ? 3 : l.botc, shoes: 2 });
/** who is out in the snow; the coat stays on for a moment indoors */
function wrapUp(p) { if (!isWinter()) return false; const [x, z] = p._on?.o.type ? center(p._on.o) : [p.x, p.z]; if (!roomAt(x, z)) p._cold = G.t; return p._cold !== undefined && G.t - p._cold < 5 && G.t >= p._cold; }

/* ---------- the last step ----------
   The simulation knows cells and seats. What you see is worked out here: people walk up to a thing until they can
   reach it, sit down and get up in passing, climb into bed from the side, and give way to each other. */
const PACE = [0, 1, 4, 20], STEPS = { walk: 1, run: 1, sneak: 1 }, SOFT = { sofa: .24, armchair: .24, recliner: .3, bench: .1 };
const turnTo = d => Math.atan2(sin(d), cos(d));
/** where to stand at a thing (e = its front edge) and where the hands go, seen from the person: x to their right, y up, z towards them */
const REACH = {
  fridge: { e: .36, L: [-.32, 1.12, .38, 'in'] }, larder: { e: .36, L: [-.08, 1.1, .4, 'in'], R: [.08, 1.1, .4, 'in'] },
  stove: { e: .42, R: [.22, .925, .33, 'in', .025, 6], L: [-.3, .92, .4, 'down'] }, range: { e: .42, R: [.24, .935, .31, 'in', .025, 6], L: [-.3, .93, .4, 'down'] },
  grill: { e: .3, R: [.1, .8, .32, 'in', .025, 4] }, oven: { e: .41, R: [.09, .95, .34, 'down', .03, 3], L: [-.11, .93, .36, 'down'] },
  ksink: { e: .44, L: [-.09, .95, .14, 'in', .03, 5], R: [.09, .95, .14, 'in', .045, 7] }, basin: { e: .12, L: [-.07, .92, -.05, 'in', .02, 5], R: [.07, .92, -.05, 'in', .03, 7] },
  dishwasher: { e: .4, L: [-.16, .66, .42, 'down'], R: [.16, .66, .42, 'down'] }, dresser: { e: .14, L: [-.06, 1.02, .17, 'in', .02, 2], R: [.06, 1.02, .17, 'in', .02, 2.6] },
  phone: { e: .17 }, bookcase: { e: -.1 }, crate: { e: .16 }, mirror: { e: .1 }, cake: { e: .34 }, telescope: { e: .4, L: [-.12, 1.2, .3, 'up'] }, skeleton: { e: .12 }, guitar: { e: .3 }, cap: { e: .24, L: [-.1, 1.1, .16, 'in', .02, 2], R: [.1, 1.1, .16, 'in', .02, 2] },
  easel: { e: .24, R: [.04, 1.04, .32, 'in', .11, 1.7] }, espresso: { e: .24, L: [-.24, 1.03, .1, 'in'], R: [0, 1.03, .1, 'in', .02, 3] }, bar: { e: .44, L: [-.18, 1.09, .38, 'down'], R: [.18, 1.09, .38, 'down'] },
  pinball: { e: .8, L: [-.37, .87, .6, 'down', .012, 9], R: [.37, .87, .6, 'down', .012, 7] }, bench2: { e: .36, c: 1, L: [-.2, .94, .08, 'down'], R: [.14, .98, .06, 'in', .06, 8] },
  punchbag: { e: .4 }, aquarium: { e: .16, c: 1, R: [.1, 1.5, .02, 'down', .03, 4] }, moneytree: { e: .3, L: [-.16, 1.05, .22, 'in', .05, 2], R: [.16, 1.2, .2, 'in', .06, 2.6] }, elixir: { e: .28 },
  veg: { e: .5, c: 1, L: [-.16, .28, .24, 'down', .05, 3], R: [.16, .28, .24, 'down', .06, 3.6] }, sandbox: { e: 1.02, L: [-.12, .22, .82, 'down', .04, 3], R: [.12, .2, .8, 'down', .06, 4] }, toybox: { e: .2 },
  pond: { e: 1 }, fountain: { e: 1.02 }, wheel: { e: .24, L: [-.17, .76, .03, 'in', .012, 3], R: [.17, .76, .03, 'in', .012, 3] }, lab: { e: .36, c: 1, L: [-.27, 1, .02, 'in', .01, 2], R: [.05, 1.02, .16, 'in', .05, 3] },
  globe: { e: .36, L: [-.24, .98, .2, 'in'], R: [.2, 1.04, .22, 'in', .05, 1.4] }, safe: { e: .36, c: 0, R: [-.06, .58, .36, 'in', .015, 3], L: [-.3, .6, .32, 'in'] }, till: { e: .42 }, stall: { e: .46 }, mailbox: { e: .28 },
  toilet: { e: .3, R: [.07, .47, .14, 'down', .07, 8], L: [-.2, .44, .16, 'down'] }, shower: { e: .5, R: [.1, 1.2, .52, 'fwd', .2, 4] }, tub: { e: .46, R: [.1, .64, .32, 'down', .1, 6], L: [-.2, .62, .4, 'down'] },
};
const BACK = { eat: .22, read: .24, drink: .14, phone: .08 }; // room for elbows, plates and books
const STOOL = { telescope: .3, ksink: .2, bar: .24, lab: .16 }; // small people bring something to stand on
const LOW = { toilet: 1, tub: 1 }, REST = { talk: 1, listen: 1, cheer: 1, laugh: 1, cry: 1, wave: 1, eat: 1, read: 1, phone: 1, drink: 1, shake: 1, dance: 1, flail: 1, argue: 1, hug: 1, hold: 1, kneel: 1, flirt: 1, sing: 1, box: 1, speech: 1, fish: 1, pour: 1, strum: 1, crouch: 1, sweep: 1, idle: 1, desperate: 1, tired: 1, hungry: 1 }; // hands that have something better to do
/** the thing somebody stands at: its middle line, and the direction from it to them */
function standAt(p) {
  const o = p._use || p._cur?.a.o; if (p._on || !o || !o.type || !(REACH[o.type] || REACH[asT(o)]) || STEPS[p._pose] || !L.objs.includes(o)) return null;
  const [w, d] = foot(o), [cx, cz] = center(o), dx = p.x - clamp(p.x, o.x, o.x + w), dz = p.z - clamp(p.z, o.z, o.z + d); if (Math.abs(dx) + Math.abs(dz) > .8 || Math.abs(dx) + Math.abs(dz) < .2) return null;
  const n = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)], R = REACH[o.type] || REACH[asT(o)]; let l = n[0] ? p.z - cz : p.x - cx; if (R.c && Math.abs(l) < .6) l = 0; const side = n[0] ? o.r & 1 ? 0 : 1 : o.r & 1; // side: standing at the short end
  return { o, R, n, x: cx + (n[0] ? 0 : l), z: cz + (n[0] ? l : 0), e: side && !['pond', 'sandbox', 'fountain'].includes(o.type) ? Math.max(.2, R.s || R.e) : R.e };
}
/** the points somebody passes on the way onto a seat, into a bed or bath, and back out.
    pl: the feet stay on this point while the body goes onto the seat (dn) or up from it, sy: height of the seat */
function wayOnto(p, v) {
  const o = p._on.o, d = OBJ[o.type], P = p._r.P, f = [sin(p.face), cos(p.face)], s = [f[1], -f[0]], at = (a, b, x = p.x, z = p.z) => ({ x: x + f[0] * a + s[0] * b, z: z + f[1] * a + s[1] * b }), open = q => walkable(Math.floor(q.x), Math.floor(q.z));
  let sg = Math.sign((v.x - p.x) * s[0] + (v.z - p.z) * s[1]) || 1; const seat = SIT[OBJ[o.type].slots[p._on.si[0]]?.on[4]];
  if (d.cat === 'bed') { const b = P.tall - 1.62 - P.hip; if (!open(at(b, sg))) sg = -sg; if (!open(at(b, sg))) return [[{ ...at(.45, 0), walk: 1, f: p.face }, { x: p.x, z: p.z, dur: .8 }], [{ ...at(.45, 0), dur: .7, pose: 'idle', y: 0 }]];
    const out = p.face + sg * Math.PI / 2, E = { ...at(b, sg * .36), f: out, pose: 'sit', y: p._y }, F = { ...at(b, sg * .8), f: out }; return [[{ ...F, walk: 1 }, { ...E, dur: .55, pl: F, dn: 1, sy: p._y }, { x: p.x, z: p.z, dur: .75 }], [{ ...E, dur: .7 }, { ...F, dur: .5, pose: 'idle', y: 0, pl: F, sy: p._y }]]; }
  if (isA(o, 'tub') || o.type === 'hottub' || isA(o, 'crib')) { const x = p._on.exit; return [[{ x: p.x, z: p.z, dur: 1, hop: .55, late: 'idle' }], [{ x: x[0] + .5, z: x[1] + .5, dur: .9, hop: .55, pose: 'idle', y: 0 }]]; }
  if (seat && !isA(o, 'crib')) { const soft = SOFT[asT(o)] ? .41 * (1 - P.q) : 0, W = soft + .42 * P.q; let F = at(W, 0), G = null; const S0 = at(soft, 0), sit = { ...S0, dur: .55, pl: F, dn: 1, sy: p._y, k: soft }, rise = { dur: .5, pose: 'idle', y: 0, sy: p._y }; // small ones sit further out on a deep seat
    if (!open(at(.62, 0))) { if (!open(at(0, sg * .62))) sg = -sg; const side = open(at(0, sg * .62)), [ow, od] = foot(o), own = q => q.x >= o.x && q.x < o.x + ow && q.z >= o.z && q.z < o.z + od;
      if (side && own(at(.62, 0))) { const out = p.face + sg * Math.PI / 2; F = at(0, sg * .42 * P.q); return [[{ ...F, walk: 1, f: out }, { x: p.x, z: p.z, dur: .55, f: out, pl: F, dn: 1, sy: p._y }, { x: p.x, z: p.z, dur: .4 }], [{ x: p.x, z: p.z, dur: .35, f: out, pose: 'sit', y: p._y }, { ...F, ...rise, f: out, pl: F }]]; } // a seat at its own desk: sideways onto it, then the legs swing under the desk
      if (!side && open(at(-.62, 0))) { F = at(-.5, 0); return [[{ ...F, walk: 1, f: p.face }, { x: p.x, z: p.z, dur: .5 }], [{ ...F, dur: .4, f: p.face, pose: 'idle', y: 0 }]]; }
      F = sit.pl = at(Math.min(W, .36), 0); if (side) G = at(Math.min(W, .36), sg * .6); } // from the side, between the seat and the table
    return [[...(G ? [{ ...G, walk: 1, f: Math.atan2(F.x - G.x, F.z - G.z) }] : []), { ...F, walk: 1, f: p.face }, sit], [{ ...F, ...rise, f: p.face, pl: F }, ...(G ? [{ ...G, walk: 1, f: Math.atan2(G.x - F.x, G.z - F.z) }] : [])]]; }
  return [[{ x: p.x, z: p.z, walk: 1, f: p.face }], null];
}
let frameNo = 0;
/** who somebody is busy with, and with what: hug, kiss, tickle, feed ... */
function pairOf(p) { const m = p._hold || (p._busySoc ? G.people.find(w => w._hold === p) : null), k = m && (p._hold ? m : p)._cur?.a.key; return m && !m.away && m._r && typeof k === 'string' ? [m, k.slice(k.indexOf(':') + 1), !p._hold] : null; }
const NEAR = { feed: 1, change: 1, bathe: 1, story: 1, peek: 1, talk: 1, walk: 1, potty: 1 };
/** moves two people as close to each other as what they do needs: arms, lips or a bottle must reach */
function closeUp(p, v, m, k, first, show) {
  const q = p._r.P.q, mq = m._r.P.q, dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz) || 1, to = (D, w) => { const s = (d - D) * w / d; v.px = p.x + dx * s; v.pz = p.z + dz * s; }; if (p._on || (m._on && !first) || d > 1.8) return show;
  if (show === 'hug') { const b = o => .165 * o._r.P.q * (1 + .5 * Math.max(0, (o.look?.build ?? .5) - .5)); to(b(p) + b(m), .5); return k === 'kiss' ? 'kiss' : show; }
  if (k === 'tickle' && first && !m._on) { to(.3 * q + .2 * mq, 1); return show === 'talk' ? 'tickle' : show; }
  if (k === 'pillow' && !m._on) { to(1.05, .5); return show === 'flail' || show === 'laugh' ? 'pillow' : show; }
  if (first && little(m) && NEAR[k]) { if (m._on) { to(.68, 1); return show; } to(m.age === 'baby' ? .2 * q + .24 : k === 'walk' || k === 'potty' || k === 'talk' ? .8 : .56, 1); return show === 'crouch' ? show : k === 'story' ? 'tendread' : k === 'peek' ? 'peek' : 'tend'; }
  return show;
}
/** babies and carried toddlers: laid down, picked up and put down in passing, and held by the body one sees */
function kidTo(p, v, dt, S) {
  const c = p._carried, C = c?._r, r = p._r, up = c && p.age === 'toddler', f = c ? [sin(c._f), cos(c._f)] : null, a = c ? (up ? .16 : .2) * C.P.q : 0; let x = p.x, z = p.z, y = p._y, face = p.face;
  if (c) { x = C.g.position.x + f[0] * a; z = C.g.position.z + f[1] * a; y = up ? C.P.q * .98 : p._y; face = up ? c._f + Math.PI : c._f + Math.PI / 2; } if (c && !up) { x += f[1] * .055 * C.P.q; z -= f[0] * .055 * C.P.q; } if (p.age === 'baby') { const k = 1.62 - r.P.tall / 2; x += sin(face) * k; z += cos(face) * k; }
  const n = v.kn === undefined || Math.hypot(v.x - x, v.z - z) > 2.4 ? 1 : 1 - Math.exp(-dt * S * (c && v.kn > .98 ? 40 : 6)); v.kn = c ? Math.min(1, (v.c === c ? v.kn || 0 : 0) + dt * S * 1.5) : 0; v.c = c; v.x += (x - v.x) * n; v.z += (z - v.z) * n; v.y = v.y === undefined ? y : v.y + (y - v.y) * n;
  p._f += turnTo(face - p._f) * n; p._show = up ? 'carried' : p._pose; p._sy = up ? v.y - r.P.hip : v.y; r.hop = 0; r.back = 0; v.u = null; v.path = []; r.gy = c && C ? C.gy || 0 : 0; r.g.position.set(v.x, r.gy, v.z); r.g.rotation.y = p._f;
}
/** moves the visible body of p towards where the simulation has it; leaves the pose to show in p._show and its height in p._sy */
function bodyTo(p, dt) {
  const r = p._r, q = r.P.q, on = p._on?.o.type ? p._on : null, key = on ? on.o.id * 10 + on.si[0] + 1 : 0, S = PACE[speed] || 0; let v = p._v, left = dt * S, mv = 0, show = p._pose, y = p._y, face = p.face, hop = 0; r.plant = null;
  const kid = p._carried || p.age === 'baby'; if (!v || v.n < frameNo - 1 || (!kid && !v.cl && !p._st && (v.c || (!v.path.length && Math.hypot(v.x - p.x, v.z - p.z) > 4)))) { v = p._v = { x: p.x, z: p.z, path: [], key, back: null, t: 0, ox: 0, oz: 0 }; if (key) v.back = wayOnto(p, on.exit ? { x: on.exit[0] + .5, z: on.exit[1] + .5 } : p)[1]; p._f = p.face; }
  v.n = frameNo; v.u = null; if (kid) return kidTo(p, v, dt, S); if ((p._st || v.cl) && stairBody(p, v, left)) return; const pr = v.pr = pairOf(p); v.px = null; if (pr) show = closeUp(p, v, ...pr, show);
  if (key !== v.key) { const up = v.key && v.back && !v.path[0]?.walk ? v.back : []; v.path = [...up]; v.back = null; if (key) { const [a, b] = wayOnto(p, up.length ? up[up.length - 1] : v); v.path.push(...a); v.back = b; } v.t = 0; v.key = key; }
  while (v.path.length) {
    const k = v.path[0]; if (k.walk) { const dx = k.x - v.x, dz = k.z - v.z, d = Math.hypot(dx, dz), sp = 2.1 * (.4 + .6 * q); if (d > sp * left) { v.x += dx / (d || 1) * sp * left; v.z += dz / (d || 1) * sp * left; mv += sp * left; left = 0; show = 'walk'; y = 0; face = d > .05 ? Math.atan2(dx, dz) : k.f; break; } v.x = k.x; v.z = k.z; left -= d / sp; mv += d; v.path[0] = { x: k.x, z: k.z, f: k.f, dur: Math.abs(turnTo(k.f - p._f)) * .12 + .01, pose: 'idle', y: 0 }; v.t = 0; continue; }
    if (!v.t) v.a = [v.x, v.z]; const n = Math.min(1, v.t + left / k.dur), e = n * n * (3 - 2 * n); left -= (n - v.t) * k.dur; v.t = Math.max(n, 1e-6); v.x = lerp(v.a[0], k.x, e); v.z = lerp(v.a[1], k.z, e); show = k.late && n < .6 ? k.late : k.pose || (k.dn && SIT[(p._pose || '').replace(/^co:\w+:/, '')] ? 'sit' : p._pose); y = k.late && n < .6 ? 0 : k.y ?? p._y; face = k.f ?? p.face; hop = (k.hop || 0) * sin(Math.PI * n); if (k.pl) r.plant = { x: k.pl.x - v.x, z: k.pl.z - v.z, e: k.dn ? e : 1 - e, y: k.sy, n, S }; if (n === 1 && k.k !== undefined) v.k = k.k; if (k.pl && !k.dn && v.ch?._m) { const m = v.ch._m.position, d = (v.k || 0) * (1 - e); [m.x, m.z] = center(v.ch); m.x += sin(k.f) * d; m.z += cos(k.f) * d; } if (n < 1) break; v.path.shift(); v.t = 0;
  }
  if (!v.path.length && key) { const f = [sin(p.face), cos(p.face)], tp = asT(on.o); let k = tp === 'bench' ? -.05 : SOFT[tp] && SIT[show] ? .41 * (1 - q) : tp === 'carousel' ? -.2 : 0; if (tp === 'chair') { const c = [Math.floor(p.x + f[0]), Math.floor(p.z + f[1])]; v.tb = L.objs.find(t => ['table', 'counter', 'desk'].includes(asT(t)) && c[0] >= t.x && c[0] < t.x + foot(t)[0] && c[1] >= t.z && c[1] < t.z + foot(t)[1]); if (v.tb) k = .13; } v.k = (v.k || 0) + (k - (v.k || 0)) * (1 - Math.exp(-dt * 9)); v.x = p.x + f[0] * v.k; v.z = p.z + f[1] * v.k; if (tp === 'chair' && v.tb) { const m = on.o._m.position; [m.x, m.z] = center(on.o); m.x += f[0] * v.k; m.z += f[1] * v.k; v.ch = on.o; } if (tp === 'carousel' && show === 'sit') show = 'ride'; if (tp === 'crib' && show === 'sleep') show = 'curl'; if (show === 'swing') { const a = r.sway || 0, m = on.o._m.userData.seats?.[on.si[0]]; hop = 1.64 * (1 - cos(a)); v.x -= f[0] * 1.64 * sin(a); v.z -= f[1] * 1.64 * sin(a); if (m) { m.rotation.x = a; v.sw = m; } } if (show === 'soak') y = .8 - .56 * q; if (show === 'bath') y = Math.max(y, .66 - .46 * q); }
  if (v.sw && !(key && show === 'swing')) { v.sw.rotation.x *= Math.exp(-dt * 3); if (abs(v.sw.rotation.x) < .01) { v.sw.rotation.x = 0; v.sw = null; } }
  if (v.path.length || key) ; else if (v.ch) { const m = v.ch._m?.position; if (m) [m.x, m.z] = center(v.ch); v.ch = v.tb = null; v.k = 0; } else v.k = 0;
  if (!v.path.length && !key) {
    const u = v.u = p._hold || p._busySoc ? null : standAt(p); let bx = p.x, bz = p.z; if (u) { const z = u.e + .245 * q + .02 + (BACK[p._pose] || 0); bx = u.x + u.n[0] * z; bz = u.z + u.n[1] * z; if (LOW[asT(u.o)] && show === 'scrub') show = 'crouch'; } else if (v.px !== null) { bx = v.px; bz = v.pz; }
    const up = u && q < .8 && !STEPS[p._pose] && STOOL[u.o.type]; if (up) { y = up; if (!v.st) { v.st = geoObj('stool', () => [R(.42, .05, .32, WOOD, 0, .95, 0, .02), legs(.15, .1, .95, WOOD, .025)]); peopleG.add(v.st); v.st.scale.y = up; } v.st.position.set(bx, 0, bz); v.st.rotation.y = p._f; } else if (v.st) { peopleG.remove(v.st); v.st = null; }
    v.bx = bx; v.bz = bz; let ax = 0, az = 0; const go = STEPS[p._pose], f = [sin(p.face), cos(p.face)], rt = [-f[1], f[0]];
    if (!LIE[p._pose]) for (const o of G.people) { // pass on the right, and never stand inside one another
      if (o === p || o.away || o._on || o._carried || o.age === 'baby' || !o._v || o._hold === p || p._hold === o || o._nudge || p._nudge) continue; const X = bx - (o._v.bx ?? o.x), Z = bz - (o._v.bz ?? o.z), d = Math.hypot(X, Z); if (d > (go ? 1.1 : .62)) continue;
      if (go) { const lon = X * f[0] + Z * f[1], lat = X * rt[0] + Z * rt[1], w = clamp(1.5 - Math.abs(lon) / .7, 0, 1), sd = Math.abs(lat) > .12 ? Math.sign(lat) : STEPS[o._pose] && cos(p.face - o.face) > .3 && p.id > o.id ? -1 : 1, k = Math.max(0, .56 - Math.abs(lat)) * w * (STEPS[o._pose] ? .55 : .75); ax += rt[0] * sd * k; az += rt[1] * sd * k; }
      else { const k = (.6 - d) / 2 * (STEPS[o._pose] ? .4 : 1); if (k > 0) { const a = p.id < o.id ? 1 : -1, nx = d > .04 ? X / d : rt[0] * a, nz = d > .04 ? Z / d : rt[1] * a; ax += nx * k; az += nz * k; } }
    }
    if (ax || az) { const cx = Math.floor(p.x), cz = Math.floor(p.z), m = (a, dx, dz) => clamp(a, -(canStep(cx, cz, -dx, -dz) ? .34 : .16), canStep(cx, cz, dx, dz) ? .34 : .16); ax = m(ax, 1, 0); az = m(az, 0, 1); }
    const ks = 1 - Math.exp(-dt * S * 7); v.ox += (ax - v.ox) * ks; v.oz += (az - v.oz) * ks; const tx = bx + v.ox, tz = bz + v.oz, dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), cap = left * (p._pose === 'run' ? 5.2 : 3) * (LIE[p._pose] ? 3 : 1), st = Math.min(d, cap); if (d > 1e-5) { v.x += dx / d * st; v.z += dz / d * st; } mv += st;
    if (d - st > .06 && !LIE[show]) { if (!go) show = 'walk'; face = Math.atan2(dx, dz); }
  } else v.bx = p.x, v.bz = p.z;
  r.gy = 0; r.phase += mv * 4.3 / q; p._show = show; p._sy = y; r.hop = hop; r.back = key && SIT[show] && !v.path.length && SOFT[on.o.type] || 0;
  p._f += turnTo(face - p._f) * (1 - Math.exp(-dt * 10 * Math.max(1, speed))); r.g.position.set(v.x, 0, v.z); r.g.rotation.y = p._f;
}

/** whoever stands about, sits, eats or walks by now and then turns the head to somebody near for a moment, sooner to one who moves or talks */
const HEED = { idle: 1.1, sit: 1.1, siteat: .8, slump: .9, walk: .75 };
function heed(p, dt) {
  const r = p._r, H = r.heed || (r.heed = { t: rnd(1, 5), w: 0, x: 0, y: 0, q: null }); if (!speed) return; const max = p._busySoc || p._hold || p.age === 'baby' || film?.l?.includes(p) ? 0 : HEED[(p._show || '').replace(/^co:\w+:/, '')] || 0, g = r.g.position;
  const to = q => { const h = q._r.g.position, dx = h.x - g.x, dz = h.z - g.z; return [turnTo(Math.atan2(dx, dz) - p._f), Math.hypot(dx, dz)]; }, sees = q => q !== p && !q.away && q._r && q._r.g.visible && !LIE[q._show] && !q._carried;
  if ((H.t -= dt) < 0) { let best = 0; const was = H.q; H.q = null; if (!was && max) for (const q of G.people) if (sees(q)) { const [a, d] = to(q); if (d < .5 || d > 4 || Math.abs(a) > max + .25) continue; const k = (STEPS[q._pose] || q._pose === 'tk' || q._pose === 'talk' ? 2.5 : 1) / (.6 + d) * rnd(.6, 1); if (k > best) { best = k; H.q = q; } } H.t = H.q ? rnd(1.2, 3.2) : rnd(2, 7); }
  if (H.q && (!max || !sees(H.q))) H.q = null; let on = 0;
  if (H.q) { const [a, d] = to(H.q), R = H.q._r; if (Math.abs(a) < max + .5) { on = 1; const k = 1 - Math.exp(-dt * 6), y = clamp(a, -max, max), x = clamp(Math.atan2(r.y + r.P.tall - R.y - R.P.tall, Math.max(.5, d)), -.35, .4); if (H.w < .05) { H.y = y; H.x = x; } else { H.y += (y - H.y) * k; H.x += (x - H.x) * k; } } }
  H.w += (on - H.w) * (1 - Math.exp(-dt * (max ? 4.5 : 9)));
}

/* ---------- hands that touch what they use ---------- */
const _im = new THREE.Matrix4(), _bm = new THREE.Matrix4(), _qa = new THREE.Quaternion(), _qf = new THREE.Quaternion(), _qh = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _qp = new THREE.Quaternion(), XAX = new THREE.Vector3(1, 0, 0), [_w, _d, _k, _u, _fw, _x, _y, _z, _fd, _pn, _g] = Array.from({ length: 11 }, () => new THREE.Vector3());
/** how a hand is held: where the fingers point and where the palm looks; [towards the middle, up, forward] */
const HOLD = { down: [[.12, -.12, 1], [0, -1, .05]], in: [[.25, .05, 1], [1, 0, -.2]], up: [[.35, .05, 1], [0, 1, 0]], fwd: [[0, 1, .15], [0, -.15, 1]], face: [[.45, .8, -.1], [.5, 0, -.9]], cup: [[.75, .05, .65], [.65, 0, -.75]], back: [[.85, .3, .3], [.2, 0, -1]], rail: [[.2, .8, .5], [.6, -.3, .7]], ear: [[.05, .85, .5], [1, 0, 0]], fret: [[-.2, .75, .3], [.3, .2, -.9]], akimbo: [[.25, -.55, .75], [1, 0, .1]], cross: [[1, .1, -.3], [.2, 0, -1]], pocket: [[.42, -1, 0], [1, .3, -.1]], clasp: [[.8, -.6, .05], [.1, -.1, -1]] };
const ELBOW = { akimbo: [1, .15, -.45], cross: [1, -.55, .1], pocket: [.45, -.1, -1], clasp: [1, -.25, -.35], in: [.5, -.8, -.45], back: [1, -.15, 0], fwd: [.8, -.7, -.1], ear: [.45, -.6, .7], cup: [.7, -.8, .15], face: [.5, -.8, .3] }; // which way it points
/** bends one arm so that its palm lies at `to` (world), facing as `how` says */
function armTo(p, k, to, how, dt, on) {
  const r = p._r, P = r.P, s = k === 'L' ? 1 : -1, I = r.ik || (r.ik = { L: { w: 0, p: new THREE.Vector3() }, R: { w: 0, p: new THREE.Vector3() } }), m = I[k]; m.w += ((on ? 1 : 0) - m.w) * (1 - Math.exp(-dt * 9)); if (m.w < .02) { if (!on) m.w = 0; if (!on) return; }
  const A = r.b['arm' + k], F = r.b['fore' + k], H = r.b['hand' + k], C = r.b.chest, a = P.a, b = P.fo; _im.copy(C.matrixWorld).invert();
  if (on) { m.how = how; const cs = cos(p._f), sn = sin(p._f), dir = (o, v) => { const x = -s * v[0], y = v[1], z = v[2]; return o.set(x * cs + z * sn, y, -x * sn + z * cs).transformDirection(_im); }; dir(_fd, HOLD[how][0]); dir(_pn, HOLD[how][1]); const kh = m.w < .06 || !m.fd ? 1 : 1 - Math.exp(-dt * 14); (m.fd = m.fd || new THREE.Vector3()).lerp(_fd, kh).normalize(); (m.pn = m.pn || new THREE.Vector3()).lerp(_pn, kh).normalize(); _w.copy(to).applyMatrix4(_im).addScaledVector(_fd, -.075 * P.t); if (m.w < .06) m.p.copy(_w); else m.p.lerp(_w, 1 - Math.exp(-dt * 18)); }
  _d.copy(m.p).sub(A.position); const D0 = _d.length(), D = clamp(D0, Math.abs(a - b) + .04, (a + b) * .992); _d.divideScalar(D0 || 1); const pole = ELBOW[how || m.how] || ELBOW.in; _k.set(s * pole[0], pole[1], pole[2]).addScaledVector(_d, -_k.dot(_d)).normalize();
  const ca = clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1), sa = Math.sqrt(1 - ca * ca); _u.copy(_d).multiplyScalar(ca).addScaledVector(_k, sa); _fw.copy(_d).multiplyScalar(D).addScaledVector(_u, -a).normalize();
  const c = clamp(_u.dot(_fw), -1, 1); _z.copy(_fw).addScaledVector(_u, -c); if (_z.lengthSq() < 1e-6) _z.copy(_k).negate(); _z.normalize(); _y.copy(_u).negate(); _x.crossVectors(_y, _z); _qa.setFromRotationMatrix(_bm.makeBasis(_x, _y, _z)); _qf.setFromAxisAngle(XAX, -Math.acos(c));
  _y.copy(m.fd).negate(); _x.copy(m.pn).multiplyScalar(-s); _x.addScaledVector(_y, -_x.dot(_y)).normalize(); _z.crossVectors(_x, _y); _qh.setFromRotationMatrix(_bm.makeBasis(_x, _y, _z)); _qi.copy(_qa).multiply(_qf).invert().multiply(_qh); _qh.identity(); const an = _qh.angleTo(_qi); if (an > 1.45) _qi.slerp(_qh, 1 - 1.45 / an); // a wrist only turns so far
  const e = m.w * m.w * (3 - 2 * m.w); A.quaternion.slerp(_qa, e); F.quaternion.slerp(_qf, e); H.quaternion.slerp(_qi, e);
}
/** what the hands of somebody do who stands about: 1 loosely clasped, 2 on the hip, 3 arms crossed, 4 in the pockets, 5 at the chin */
function idleHands(r, p, body, hd) {
  const P = r.P, q = P.q, t = P.t, h = r.stand, y = v => r.y + v * q, fat = 1 + .1 * Math.max(0, P.bu), bust = P.f ? .025 : 0, pants = !/skirt|kilt/.test(p.look.bottom) && !isDress(p.look), mine = r.side > 0;
  r.b.root.updateWorldMatrix(true, false); const hip = (x, v, z) => new THREE.Vector3(x, v * q - P.hip, z).applyMatrix4(r.b.root.matrixWorld); // the hips shift with the weight, hands on them go along
  if (h === 2) { const a = [hip(r.side * Math.max(.162 * t * fat, (r.hipW || 0) + .022), 1.03, .012), 'akimbo']; return mine ? [a, null] : [null, a]; }
  const out = (z, f) => Math.max(z * t * fat, (r.front?.[f] || 0) + z * t - .125 * t); // outside the belly, the coat and the wide skirt
  if (h === 3) return [[body(-.1 * t, y(1.19), out(.158 + bust, 1)), 'cross'], [body(.105 * t, y(1.165), out(.19 + bust, 1)), 'cross']];
  if (h === 4 && pants) { const x = (r.seatW || .16 * t * fat) - .034 * t; return [[hip(x, .865, .045 * t), 'pocket'], mine ? [hip(-x, .865, .045 * t), 'pocket'] : null]; } // the wrist outside the cloth, the fingers inside
  if (h === 5) { const a = [hd(-.012 * r.side, -.122, .1), 'face'], b = [body(-r.side * .06 * t, y(1.09), (.15 + bust) * t * fat), 'cross']; return mine ? [b, a] : [a, b]; }
  return [[hip(.028, .91, out(.165, 0)), 'clasp'], [hip(-.022, .895, out(.18, 0)), 'clasp']];
}
/** the hands of somebody who tickles, feeds, washes or plays with a small child */
function pairHands(p, r, v, n, t, body, hd, L, R) {
  const [m, k, first] = v.pr, M = m._r, mg = M.g.position, cs = cos(p._f), sn = sin(p._f), at = (a, x, y, z) => new THREE.Vector3(a.x + x * cs + z * sn, a.y + y, a.z - x * sn + z * cs);
  if (n === 'tickle') { const h = new THREE.Vector3(mg.x, M.y + 1.12 * M.P.q, mg.z); return [[at(h, .15 * M.P.q + sin(t * 15) * .02, sin(t * 11) * .04, -.03), 'in'], [at(h, -.15 * M.P.q + sin(t * 14) * .02, sin(t * 12 + 1) * .04, -.03), 'in']]; }
  if (n === 'peek') { const s = clamp(sin(t * 1.5) * 3, 0, 1); return [L = hd(.05, .01, .13), R = hd(-.05, .01, .13)].map((a, i) => [a.lerp(body((i ? -1 : 1) * .3, r.y + 1.3, .28), s), s > .5 ? 'fwd' : 'face']); }
  if (first && little(m) && (n === 'tend' || (m._on && (n === 'cook' || n === 'scrub')))) {
    M.b.head.updateWorldMatrix(true, false); const h = new THREE.Vector3(0, .02, .06).applyMatrix4(M.b.head.matrixWorld), b = new THREE.Vector3().setFromMatrixPosition(M.b.chest.updateWorldMatrix(true, false) || M.b.chest.matrixWorld), lie = LIE[m._show];
    if (k === 'feed') return [[lie ? at(b, .06, .06, 0) : at(b, .1, 0, 0), lie ? 'down' : 'in'], [h.add(new THREE.Vector3(lie ? 0 : -sn * .1, lie ? .12 : .03, lie ? 0 : -cs * .1)), 'in']];
    const w = sin(t * 5) * .06; return [[at(b, .08, lie ? .06 : -.02, 0), lie ? 'down' : 'in'], [at(b, -.06 + w, lie ? .08 : .04 + w * .5, lie ? sin(t * 3.3) * .05 : -.05), lie ? 'down' : 'in']];
  }
  return [L, R];
}
const lotObjs = () => L.objs; // in grips L is the left hand
/** finds out what the hands of p are doing in the pose that is shown, and puts them there */
const HANDSOF = {}; // a movement laid over another one whose hands go on with what they do
function grips(p, t, dt) {
  const r = p._r, P = r.P, q = P.q, v = p._v, n = HANDSOF[p._show] || p._show, prop = r.propName, seated = SIT[n] && !v.path.length; let L = null, R = null, lean = 0; if (p.age === 'baby') return;
  const g = r.g.position, cs = cos(p._f), sn = sin(p._f), hy = r.y + P.hip, body = (x, y, z) => new THREE.Vector3(g.x + x * cs + z * sn, y + g.y, g.z - x * sn + z * cs), wag = (h, i) => h[4] ? [sin(t * h[5] + i * 2) * h[4], cos(t * h[5] * 1.3 + i) * h[4] * .6] : [0, 0];
  r.b.head.updateWorldMatrix(true, false); const hd = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(r.H.matrixWorld), o = v.key && p._on?.o.type ? p._on.o : null, ob = (x, y, z) => { const [X, Z] = toWorld(o, x, z); return new THREE.Vector3(X, y, Z); }; r.H.updateMatrix(); r.H.matrixWorld.multiplyMatrices(r.b.head.matrixWorld, r.H.matrix);
  const sip = e => { const a = body(-.1, r.y + 1.12 * q, .27 * q), m = hd(-.012, -.085, .155); return [a.lerp(m, e), 'cup']; }, ch = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(r.b.chest.matrixWorld);
  if (seated && n !== 'soak' && n !== 'bath') {
    const th = s => [body(s * .1 * P.w, hy + .098 * P.t + .3 * q * (r.knee || 0), .3 * q), 'down']; if (n !== 'swing' && n !== 'drum') { L = th(1); R = th(-1); }
    if (o && (isA(o, 'armchair') || o.type === 'recliner') && !OBJ[o.type].bare && q > .8 && n === 'sit') { L = [ob(.36, .665, .2), 'down']; if (p.id % 3) R = [ob(-.36, .665, .2), 'down']; }
    if (n === 'sittalk') R = null; if (n === 'drum') L = R = null;
    if (o?.type === 'computer' && n !== 'sit' && n !== 'sittalk') { L = [ob(.045 - .06, .8 + Math.max(0, sin(t * 17)) * .012, -.4), 'down']; R = sin(t * .7 + p.id) > .75 ? [ob(-.31, .79, -.42), 'down'] : [ob(-.155, .8 + Math.max(0, sin(t * 15 + 1)) * .012, -.4), 'down']; }
    if (n === 'piano' && o) { L = [ob(-.24 + sin(t * .9) * .12, .81 + Math.max(0, sin(t * 9)) * .02, -.32), 'down']; R = [ob(.22 + sin(t * .7 + 1) * .16, .81 + Math.max(0, sin(t * 11)) * .02, -.32), 'down']; if (o) [L, R] = [R, L]; }
    if (n === 'think') { const m = (t * .14 + p.id * .37) % 1; if (o && m > .8) { const s = Math.sign(OBJ[o.type].slots[p._on.si[0]].on[0]) || 1; R = [ob(s * (.12 + .1 * sin(p.id + Math.floor(t * .14))), .87, .12 * sin(p.id * 3 + Math.floor(t * .14))), 'down']; } else R = [hd(-.01, -.125, .1), 'face']; if (o) { const s = Math.sign(OBJ[o.type].slots[p._on.si[0]].on[0]) || 1; L = [ob(s * .34, .745, s * .2), 'down']; } }
    if (n === 'ride' && o) { L = [ob(.015, 1.2, .06), 'in']; R = [ob(-.015, 1.32, .06), 'in']; }
    if (n === 'swing') { const a = r.sway || 0, h = .5 * q + .06, s = x => body(x * .185, hy + h * cos(a), h * sin(a) + .01); L = [s(1), 'in']; R = [s(-1), 'in']; }
  }
  if (n === 'siteat' || n === 'eat') {
    const e = Math.max(0, sin(t * 2.2)) ** .7, tb = seated && v.tb; if (prop === 'plate') { const c = tb ? body(.03, .775, .5) : body(.09, r.y + (seated ? 1.03 : 1.04) * q, .3 * q), m = hd(-.02, -.07, .15); if (tb && lotObjs().some(o => o.type === 'dish' && o.y && Math.hypot(o._m.position.x - c.x, o._m.position.z - c.z) < .3)) c.y += .05; L = tb ? [body(.17, .8, .43), 'down'] : [c.clone().setY(c.y - .02), 'up']; R = [c.clone().add(body(-.06, .08, -.02).sub(body(0, 0, 0))).lerp(m, e), 'cup']; v.pl = tb ? c : null; } else { L = null; R = sip(e); }
  } else v.pl = null;
  if (n === 'drink') R = sip(Math.max(0, Math.min(1, sin(t * .9) * 1.6)));
  if (LIE[n]) L = R = null;
  if (prop === 'book' && (n === 'read' || n === 'sitread' || n === 'tendread')) { L = [ch(.125, -.045, .262 * (.35 + .65 * q)), 'up']; R = [ch(-.125, -.045, .262 * (.35 + .65 * q)), 'up']; }
  if (n === 'phone') { R = [hd(-.115, -.02, .02), 'ear']; }
  if (n === 'strum') { L = [ch(.36 + sin(t * .8) * .05, .015, .2), 'fret']; R = [ch(-.1, -.14 + sin(t * 9) * .045, .235), 'back']; }
  if (n === 'shake') { const c = ch(0, .02 + sin(t * 13) * .035, .27 * q); L = [c.clone().add(body(.045, 0, 0).sub(body(0, 0, 0))), 'cup']; R = [c.add(body(-.045, 0, 0).sub(body(0, 0, 0))), 'cup']; }
  const br = prop === 'broom' && n === 'sweep' && [body(-.06, r.y + 1.1 * q, .33 * q), body(sin(t * 3.6) * .24, r.y, .82 * q)]; if (br) { L = [br[0].clone().lerp(br[1], .08), 'in']; R = [br[0].clone().lerp(br[1], .34), 'in']; } // both hands on the stick, the brush on the floor
  const kid = p._busySoc && G.people.find(w => w._carried === p); if (kid && kid.age === 'toddler') { L = [body(.05, .96 * q, .27 * q), 'up']; R = [body(-.04, 1.2 * q, .33 * q), 'back']; } else if (kid) { L = [body(.15 * q, .995 * q, .25), 'up']; R = [body(-.215 * q, 1.015 * q, .23), 'up']; } else if (n === 'hold') { L = [body(.17 * q, 1.03 * q, .25), 'up']; R = [body(-.13 * q, 1.0 * q, .23), 'up']; }
  if (v.pr && !v.path.length) [L, R] = pairHands(p, r, v, n, t, body, hd, L, R);
  if (n === 'hug' || n === 'kiss') { const w = v.pr?.[0]; if (w && dist(p, w) < .8) { if (n === 'kiss') { const dy = P.tall - w._r.P.tall; lean = .1 + clamp(dy, 0, .3) * .5; r.b.head.rotation.x += clamp(dy, -.2, .2) * 1.4; } const h = Math.min(1.24 * w._r.P.q, 1.3 * q); L = [body(.1, h + .05, Math.max(.3, Math.hypot(w._r.g.position.x - g.x, w._r.g.position.z - g.z) + .1)), 'back']; R = [body(-.1, h - .1, Math.max(.3, Math.hypot(w._r.g.position.x - g.x, w._r.g.position.z - g.z) + .1)), 'back']; } }
  if (prop === 'plate' && (STEPS[n] || n === 'idle')) L = [body(.12, r.y + 1.03 * q, .31 * q), 'up'];
  const u = v.u; if (u && !v.path.length && !STEPS[n] && (!REST[n] || (LOW[asT(u.o)] && p._pose === 'scrub') || ((u.o.type === 'veg' || u.o.type === 'sandbox' || u.o.type === 'safe') && n === 'crouch') || (u.o.type === 'aquarium' && n === 'pour') || (u.o.type === 'globe' && n === 'talk'))) {
    const to = h => { const [a, b] = wag(h, h === u.R.L ? 0 : 1); return [new THREE.Vector3(u.x + u.n[1] * (h[0] + a) + u.n[0] * (h[2] + b), h[1] + (h[3] === 'fwd' ? b : 0), u.z - u.n[0] * (h[0] + a) + u.n[1] * (h[2] + b)), h[3]]; };
    if (u.R.L) L = to(u.R.L); if (u.R.R) R = to(u.R.R); if (prop === 'pan' && u.R.R) R[0].y += .01;
  }
  if (n === 'idle' && r.stand && !prop && !L && !R && !v.path.length && !u && !v.pr) [L, R] = idleHands(r, p, body, hd);
  if (HANDS[n] && (STEPS[n] || !v.path.length)) [L, R] = HANDS[n](p, t, { ...playEye(p, body), L, R });
  for (const h of [L, R]) if (h) { const X = Math.hypot(h[0].x - g.x, h[0].z - g.z), Y = h[0].y - g.y - hy, l = (P.a + P.fo) * .96 + .06 * P.t, S = P.shy - P.hip; for (let f = 0; f < 1.15; f += .06) { lean = Math.max(lean, f); if (Math.hypot(X - S * sin(f), Y - S * cos(f)) < l) break; } }
  if (u?.o.type === 'telescope' && n === 'star') lean = Math.acos(clamp((1.44 - P.hip) / (.72 * q), .6, 1));
  r.lean = LIE[n] || n === 'crouch' ? 0 : lean > .05 ? lean : 0;
  r.b.chest.updateWorldMatrix(false, false); const slow = n === 'idle' ? .3 : 1; armTo(p, 'L', L?.[0], L?.[1], dt * slow, L); armTo(p, 'R', R?.[0], R?.[1], dt * slow, R);
  if (r.prop && prop === 'plate') { if (v.pl) { r.b.handL.updateWorldMatrix(true, false); r.prop.position.copy(v.pl).applyMatrix4(_im.copy(r.b.handL.matrixWorld).invert()); } else r.prop.position.set(-.035, -.08, .01); }
  if (br) { _y.copy(br[0]).sub(br[1]).normalize(); _x.set(cs, 0, -sn).addScaledVector(_y, sn * _y.z - cs * _y.x).normalize(); _z.crossVectors(_x, _y); _bm.makeBasis(_x, _y, _z).setPosition(br[1].addScaledVector(_y, .86 * q)); r.b.handR.updateWorldMatrix(true, false); _bm.premultiply(_im.copy(r.b.handR.matrixWorld).invert()).decompose(r.prop.position, r.prop.quaternion, _w); r.prop.scale.setScalar(q); }
}

/** a duvet that follows the body under it, from the feet to the chest, with the sheet folded over it */
function duvet(P, c) {
  const q = P.q, foot = .8 + P.tall - 1.62, g = new THREE.PlaneGeometry(.88, 1.32, 26, 44); g.rotateX(-Math.PI / 2); g.translate(0, 0, .285); const a = g.attributes.position, K = [[-.3, 0], [-.05, .03], [.02, .2], [.12, .165], [.28, .1], [.49, .13], [.75, .13], [.95, .15], [1.2, .17], [2, .17]];
  const top = (x, z) => { const u = (foot - z) / q; let k = 1; while (k < K.length - 1 && u > K[k][0]) k++; const e = clamp((u - K[k - 1][0]) / (K[k][0] - K[k - 1][0]), 0, 1), h = lerp(K[k - 1][1], K[k][1], e * e * (3 - 2 * e)), w = (u > .7 ? .3 : .23 + .035 * clamp((.22 - u) / .1, 0, 1)) * (.3 + .7 * q), hem = clamp((.44 - abs(x)) / .1, 0, 1) * clamp((.945 - z) / .1, 0, 1); return h * Math.exp(-((x / w) ** 4)) * (.55 + .45 * q) + hem * (.035 + .009 * sin(x * 31 + sin(z * 17) * 2) + .008 * sin(z * 23 + x * 9)) - .03 * (1 - hem); };
  for (let i = 0; i < a.count; i++) a.setY(i, top(a.getX(i), a.getZ(i))); g.computeVertexNormals();
  const f = new THREE.PlaneGeometry(.86, .19, 26, 4); f.rotateX(-Math.PI / 2); f.translate(0, 0, -.31); const b = f.attributes.position; for (let i = 0; i < b.count; i++) b.setY(i, top(b.getX(i), b.getZ(i)) + (b.getZ(i) > -.22 ? -.01 : .012)); f.computeVertexNormals();
  return [put(g, 'fab:' + c, 0, 0, 0), put(f, 'fab:#fffaf0', 0, 0, 0)];
}
