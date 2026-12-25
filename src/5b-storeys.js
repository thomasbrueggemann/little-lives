/* ============================================================
   Storeys: stairs, upper floors, railings, the storey in view.
   A person or thing upstairs has z + STOREY for every storey, see the
   top of 5-world.js. A floor upstairs is any tile with flooring or
   inside a room; stairs cut their own opening into it.
   ============================================================ */

/* ---------- stairs ---------- */
const RISE = FLOORH / 14; // fourteen steps from floor to floor
/** enter, leave: the tile before the first and after the last step (leave is one storey up) · open: tiles that are open in the
    floor above · path: the line people walk · s0, tr: where along it the first step is, and how deep a step is */
const STAIRS = {
  stairs: { enter: [0, 2.5], leave: [0, -2.5], open: [[0, .5], [0, -.5], [0, -1.5]], path: [[0, 2.5], [0, -2.5]], s0: .69, tr: .28 },
  spiral: { enter: [.5, 1.5], leave: [-.5, 1.5], open: [[.5, .5], [.5, -.5], [-.5, -.5], [-.5, .5]], path: null, s0: 0, tr: 0 },
};
const SPIN = [-.58, 3.72]; // the spiral: from this angle to that, seen from above
{
  const P = STAIRS.spiral.path = [[.5, 1.5], [.53, .95]], n = 40, r = .64; let s = Math.hypot(.03, .55); const at = a => [Math.cos(a) * r, -Math.sin(a) * r]; for (let i = 0; i <= n; i++) P.push(at(lerp(...SPIN, i / n))); P.push([-.53, .95], [-.5, 1.5]);
  s += Math.hypot(P[2][0] - .53, P[2][1] - .95); STAIRS.spiral.s0 = s; STAIRS.spiral.tr = (SPIN[1] - SPIN[0]) * r / 13;
}
for (const k in STAIRS) { const S2 = STAIRS[k]; S2.len = 0; S2.at = [0]; for (let i = 1; i < S2.path.length; i++) S2.at.push(S2.len += Math.hypot(S2.path[i][0] - S2.path[i - 1][0], S2.path[i][1] - S2.path[i - 1][1])); }
const stairOf = o => STAIRS[OBJ[o.type].stair];
/** the point s metres along a stair: [x, z, height, facing], on the storey it starts from */
function stairAt(o, s) {
  const T = stairOf(o), P = T.path, on = s => { s = clamp(s, 0, T.len); let i = 1; while (i < P.length - 1 && T.at[i] < s) i++; const e = (s - T.at[i - 1]) / (T.at[i] - T.at[i - 1]); return toWorld(o, lerp(P[i - 1][0], P[i][0], e), lerp(P[i - 1][1], P[i][1], e)); };
  const [x, z] = on(s), a = on(s - .14), b = on(s + .14); return [x, z, RISE * clamp((s - T.s0) / T.tr + .5, 0, 14), Math.atan2(b[0] - a[0], b[1] - a[1])];
}
const cellAt = (o, [lx, lz], up) => { const [x, z] = toWorld(o, lx, lz); return [Math.floor(x + 1e-4), Math.floor(z + 1e-4) + (up ? STOREY : 0)]; };
const stairEnds = o => [cellAt(o, stairOf(o).enter), cellAt(o, stairOf(o).leave, 1)];
/** the edge between two neighbouring tiles */
const between = (a, b) => edgeTo(a[0], a[1], b[0] - a[0], b[1] - a[1]);
/** the edges somebody crosses when he steps onto a stair and off it */
function stairGates(o) { const T = stairOf(o), [a, b] = stairEnds(o), n = c => cellsOf(o).find(q => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) === 1); const u = n([b[0], b[1] - STOREY]); return [between(a, n(a)), between(b, [u[0], u[1] + STOREY])]; }
const cellsOf = o => { const [w, d] = foot(o), l = []; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) l.push([o.x + a, o.z + b]); return l; };

Object.assign(OBJ, {
  stairs: { n: 'Straight stairs', cat: 'build', p: 600, w: 1, d: 4, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26', '#7d8a96'], acts: [], stair: 'stairs', d1: 'Fourteen steps. Everybody counts them once.' },
  spiral: { n: 'Spiral stairs', cat: 'build', p: 950, w: 2, d: 2, env: 4, cols: ['#c98f55', '#f3efe6', '#5b3a26', '#7d8a96'], acts: [], stair: 'spiral', d1: 'Small, elegant, and the reason nobody ever moves the piano.' },
});
OBJKIND.stairs = OBJKIND.spiral = 'wood'; for (const t of ['tree', 'pine', 'pond', 'mailbox']) OBJ[t].ground = 1; // what grows or is dug stays on the ground floor
/** '' or why this cannot stand on that storey */
const rooted = (t, x, z) => { const d = OBJ[t]; if (z >= STOREY && d.ground) return 'That has to stand on the ground'; return (t === 'tree' || t === 'pine') && decked(x, z + STOREY) ? 'It would grow through the floor above' : ''; };
/** one tread of the spiral: a wedge, a little wider than its angle */
const wedge = (a, b, r) => put(geo(`wdg${a.toFixed(3)},${b.toFixed(3)},${r}`, () => { const s = new THREE.Shape(); s.moveTo(.03, 0); for (let i = 0; i <= 5; i++) s.lineTo(Math.cos(lerp(a, b, i / 5)) * r, Math.sin(lerp(a, b, i / 5)) * r); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 1, steps: 1 }).rotateX(-Math.PI / 2); }), WOOD, 0, 0, 0);
Object.assign(MODEL, {
  stairs: c => { const W = 'paint:#f3efe6', a = Math.atan2(RISE, .28), l = 13 * Math.hypot(RISE, .28), o = [put(geo('strcase', () => { const s = new THREE.Shape(); s.moveTo(-1.94, 0); for (let i = 0; i < 13; i++) { s.lineTo(-1.94 + .28 * i, RISE * (i + 1) - .03); s.lineTo(-1.94 + .28 * (i + 1), RISE * (i + 1) - .03); } s.lineTo(1.7, RISE * 14 - .03); s.lineTo(1.98, RISE * 14 - .03); s.lineTo(1.98, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .9, bevelEnabled: false, steps: 1 }).rotateY(Math.PI / 2).translate(-.45, 0, 0); }), W, 0, 0, 0)]; for (let i = 0; i < 14; i++) { const z = 1.95 - .28 * i - .14, y = RISE * (i + 1); o.push(R(.98, .035, i < 13 ? .31 : .33, c, 0, y - .035 + (i > 12 ? .012 : 0), z + (i < 13 ? .015 : -.005), .012)); }
    for (const x of [-.455, .455]) { o.push(rot(R(.05, .06, l + .1, c, x, .9 + RISE * 7.5 - .03, 1.81 - .28 * 6.5, .02), a)); for (let i = 0; i < 13; i++) { o.push(C(.011, .86, W, x, RISE * (i + 1), 1.81 - .28 * i, .011)); } o.push(B(.07, .98, .07, c, x, 0, 1.93), S(.045, c, x, 1.02, 1.93)); } return o; },
  spiral: c => { const W = 'paint:#f3efe6', o = [C(.055, FLOORH + 1, W, 0, 0, 0), S(.07, c, 0, FLOORH + 1.05, 0)], da = (SPIN[1] - SPIN[0]) / 13, H = []; for (let i = 0; i < 14; i++) { const a = SPIN[0] + da * i, y = RISE * (i + 1), t = wedge(-da * .62, da * .62, .93); t.material = mm(c); t.rotation.y = a; t.position.y = y - .05 + (i > 12 ? .012 : 0); o.push(t); const x = Math.cos(a) * .9, z = -Math.sin(a) * .9; o.push(C(.011, .9, W, x, y, z)); H.push(new THREE.Vector3(x, y + .92, z)); }
    o.push(put(geo('sprail', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(H), 60, .025, 8)), c, 0, 0, 0)); return o; },
});

/* ---------- what there is upstairs ---------- */
/** the highest storey with anything built on it */
function topLvl(l = L) { let t = 0, i = l.floor.length; while (i > LW * STOREY && !l.floor[i - 1]) i--; if (i > LW * STOREY) t = lvl(Math.floor((i - 1) / LW)); for (const k in l.walls) { const z = +k.slice(k.indexOf(',') + 1); if (z >= STOREY && lvl(z) > t) t = lvl(z); } return t; }
const decked = (x, z) => inLot(x, z) && !!(L.floor[idx(x, z)] || roomOf[idx(x, z)]);
/** openings above stairs (tile index: the stair), and the edges there that stay free of railings */
let holes = new Map(), gates = new Set(), holeSig = '';
function cutHoles() {
  const s = L.objs.filter(o => OBJ[o.type]?.stair), g = s.map(o => [o.type, o.x, o.z, o.r]).join(';'), same = g === holeSig; holeSig = g; holes = new Map(); gates = new Set();
  for (const o of s) { for (const c of stairOf(o).open) { const [x, z] = cellAt(o, c, 1); if (inLot(x, z)) holes.set(idx(x, z), o); } gates.add(stairGates(o)[1]); } return !same;
}
/** can one stand here at all? */
const solid = (x, z) => inLot(x, z) && (z < STOREY || (decked(x, z) && !holes.has(idx(x, z))));
/** stairs in the path grid: tile index → [[tile index, cost, stair, up], ...] */
const links = new Map();
function linkStairs() {
  links.clear(); const add = (a, b, c, o, up) => links.set(a, [...(links.get(a) || []), [b, c, o, up]]), shut = e => { const w = L.walls[e]; return w && w.t !== 1 && w.t !== 3; };
  for (const o of L.objs) if (OBJ[o.type]?.stair) { const [a, b] = stairEnds(o), [g1, g2] = stairGates(o); if (!walkable(...a) || !walkable(...b) || shut(g1) || shut(g2)) continue; const T = stairOf(o), c = (T.len - 13 * T.tr) + 13 * RISE * 2.4; add(pi(...a), pi(...b), c, o, true); add(pi(...b), pi(...a), c * .9, o, false); }
}
/** how far it is from a to b for somebody who cannot fly: with another storey in between it goes by the stairs */
function way(a, b) {
  const n = lvl(a.z), m = lvl(b.z), h = (p, x, z) => Math.hypot(p.x - x, p.z - z); if (n === m) return h(a, b.x, b.z); let d = 70;
  for (const [i, l] of links) { const z = Math.floor(i / PW); if (lvl(z) !== n) continue; for (const [j, c] of l) { const Z = Math.floor(j / PW), k = lvl(Z); if (k === m || (k > n) === (m > n)) d = Math.min(d, h(a, i % PW + PX, z) + c + (k === m ? h(b, j % PW + PX, Z) : 16)); } } return d;
}
/** tiles upstairs with nothing under them: a room below, or one next to it, has to carry them */
function loose() {
  const l = []; for (let n = 1; n <= topLvl(); n++) for (let z = n * STOREY; z < n * STOREY + LD; z++) for (let x = 0; x < LW; x++) if (decked(x, z)) { let ok = false; for (let a = -1; a < 2 && !ok; a++) for (let b = -1; b < 2 && !ok; b++) ok = roomAt(x + a, z + b - STOREY) > 0; if (!ok) l.push([x, z]); }
  return l;
}
/** tries a change of walls and floors on a copy: '' when everything upstairs still rests on something, otherwise the reason */
function fallsDown(change) {
  if (!topLvl() && !seen) return ''; const w = L.walls, f = L.floor; L.walls = {}; for (const k in w) L.walls[k] = { ...w[k] }; L.floor = [...f];
  try { change(); computeRooms(); if (loose().length || upperWalls().length) return seen ? 'Nothing holds this up. It needs a room below, or right next to it' : 'The upper storey rests on this. Take that down first'; return L.objs.some(o => o.z >= STOREY && cellsOf(o).some(c => !decked(...c))) ? 'Furniture stands there' : L.objs.some(o => rooted(o.type, o.x, o.z)) ? 'A tree is in the way' : ''; } finally { L.walls = w; L.floor = f; computeRooms(); }
}
/** walls upstairs that stand on nothing */
const upperWalls = () => Object.keys(L.walls).filter(k => { const z = +k.slice(k.indexOf(',') + 1); return z >= STOREY && !sides(k).some(([x, y]) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (roomAt(x + a, y + b - STOREY)) return true; return false; }); });
/** writes one tile of flooring; the list grows when somebody builds upwards */
function setFloor(i, f) { while (L.floor.length <= i) L.floor.push(0); L.floor[i] = f; }
/** the same lot without the empty end of its list */
const trimLot = l => { let i = l.floor.length; while (i > LW * LD && !l.floor[i - 1]) i--; return i < l.floor.length ? { ...l, floor: l.floor.slice(0, i) } : l; };

/* ---------- can stairs stand here? '' or the reason ---------- */
function stairStop(type, x, z, r, ignore) {
  const o = { type, x, z, r }, [a, b] = stairEnds(o), T = stairOf(o), w = k => L.walls[k] && ![1, 3].includes(L.walls[k].t), open = T.open.map(c => cellAt(o, c, 1)), [g1, g2] = stairGates(o);
  if (lvl(z) >= NLV - 1) return 'There is nothing above this storey'; if (!inLot(...a) || !solid(...a) || !inLot(...b)) return 'The stairs need a free tile at both ends'; if (w(g1)) return 'A wall is in the way of the first step'; if (w(g2)) return 'A wall upstairs is in the way of the last step';
  for (let i = 1; i < open.length; i++) if (L.walls[between(open[i - 1], open[i])]) return 'A wall upstairs is in the way'; if (type === 'spiral' && L.walls[between(open[3], open[0])]) return 'A wall upstairs is in the way';
  for (const q of L.objs) { if (q === ignore) continue; const D = OBJ[q.type]; if (D.stair) { for (const c of T.open) { const e = cellAt(o, c, 1); if (holes.get(idx(...e)) === q) return 'Other stairs come up there'; } } if (D.layer === 'item') continue; for (const [X, Z] of cellsOf(q)) if ([...open, ...(D.layer || D.soft ? [] : [a, b])].some(c => c[0] === X && c[1] === Z)) return lvl(Z) > lvl(z) ? 'Furniture upstairs is in the way' : 'The stairs need a free tile at both ends'; }
  return '';
}

/* ---------- floors, their edges and railings ---------- */
const slabMat = stdMat({ color: '#ece5d6', roughness: .7 }), railMat = stdMat({ color: '#f3efe6', roughness: .55 }), railTop = stdMat({ color: '#a9713f', roughness: .5 }), SLAB = .2, LIP = .085;
const boxQ = (Z, M, x0, y0, z0, x1, y1, z1) => { const f = [0, 0, 0, 0, 0, 0, 0, 0]; Z.quad(M, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], f); Z.quad(M, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], f); Z.quad(M, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], f); Z.quad(M, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], f); Z.quad(M, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], f); Z.quad(M, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], f); };
/** the four sides of a tile: direction, and the corner of the edge with the smaller coordinates */
const SIDES = [[1, 0, 1, 0], [-1, 0, 0, 0], [0, 1, 0, 1], [0, -1, 0, 0]];
/** the rim and the underside of an upper floor, the opening above stairs, and a railing wherever one could fall down */
function deckEdges(Z, n) {
  const Y = [-SLAB, .016], posts = new Set(), R2 = new Quads();
  for (let z = n * STOREY; z < n * STOREY + LD; z++) for (let x = 0; x < LW; x++) {
    if (!decked(x, z)) continue; const hole = holes.has(idx(x, z)); if (!hole && !roomAt(x, z - STOREY)) Z.quad(plainMat, [x, -SLAB, z], [x + 1, -SLAB, z], [x + 1, -SLAB, z + 1], [x, -SLAB, z + 1], [0, -1, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
    for (const [dx, dz, ex, ez] of SIDES) {
      const out = !decked(x + dx, z + dz), k = edgeTo(x, z, dx, dz), px = x + ex, pz = z + ez;
      if (out) { const s = (a, b) => !decked(x + a, z + b) ? LIP : 0; if (dx) boxQ(Z, slabMat, dx > 0 ? px : px - LIP, Y[0], pz - s(0, -1), dx > 0 ? px + LIP : px, Y[1], pz + 1 + s(0, 1)); else boxQ(Z, slabMat, px - s(-1, 0), Y[0], dz > 0 ? pz : pz - LIP, px + 1 + s(1, 0), Y[1], dz > 0 ? pz + LIP : pz); }
      if (hole) continue; const pit = holes.has(idx(x + dx, z + dz)) && inLot(x + dx, z + dz); if (pit) { const t = .012; if (dx) boxQ(Z, slabMat, dx > 0 ? px : px - t, Y[0], pz, dx > 0 ? px + t : px, .014, pz + 1); else boxQ(Z, slabMat, px, Y[0], dz > 0 ? pz : pz - t, px + 1, .014, dz > 0 ? pz + t : pz); }
      if ((!out && !pit) || L.walls[k] || gates.has(k)) continue; const i = .05, X = px - dx * i, W = pz - dz * i, h = .92; // a little inside the edge
      if (dx) { boxQ(R2, railTop, X - .035, h, pz, X + .035, h + .05, pz + 1); boxQ(R2, railMat, X - .015, .09, pz, X + .015, .13, pz + 1); for (let j = 1; j < 7; j++) boxQ(R2, railMat, X - .011, .13, pz + j / 7 - .011, X + .011, h, pz + j / 7 + .011); } else { boxQ(R2, railTop, px, h, W - .035, px + 1, h + .05, W + .035); boxQ(R2, railMat, px, .09, W - .015, px + 1, .13, W + .015); for (let j = 1; j < 7; j++) boxQ(R2, railMat, px + j / 7 - .011, .13, W - .011, px + j / 7 + .011, h, W + .011); }
      for (const e of [0, 1]) { const a = dx ? X : px + e, b = dx ? pz + e : W, q = a.toFixed(2) + ',' + b.toFixed(2); if (posts.has(q)) continue; posts.add(q); boxQ(R2, railMat, a - .035, .01, b - .035, a + .035, h + .09, b + .035); }
    }
  }
  R2.build(floorG.tier[n]);
}
/** upper floors shade what is below them, also while they are hidden */
function deckShade(q, n) { if (n) for (let z = n * STOREY; z < n * STOREY + LD; z++) for (let x = 0; x < LW; x++) if (decked(x, z) && !holes.has(idx(x, z))) q.quad(shadowOnly, [x, -.1, z + 1], [x + 1, -.1, z + 1], [x + 1, -.1, z], [x, -.1, z], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0]); }
/** the roof of one storey: over every room with nothing on top. Next to a higher storey it leans against the wall and stays below the windows */
function roofOver(room, deck, n, slope, base, M, g) {
  const oz = n * STOREY, over = n < NLV - 1 ? (x, z) => deck(x, z + oz + STOREY) : () => false, inside = (x, z) => room(x, z + oz) > 0 && !over(x, z); let any = false, meets = false;
  for (let z = 0; z < LD; z++) for (let x = 0; x < LW; x++) { if (over(x, z)) meets = true; else if (room(x, z + oz) > 0) any = true; } if (!any) return;
  const m = roofMesh(inside, LW, LD, slope, base, M, .42, meets ? (x, z) => over(x, z) ? room(x, z + oz + STOREY) ? 2 : 1 : 0 : undefined); m.position.z = oz; g.add(m); m.userData.own = undefined;
}

/* ---------- the storey in view ---------- */
let seen = 0, eyeY = 0; // eyeY: the height the camera looks at, on its way to the storey in view
/** the highest storey that is drawn: with the roof on one sees the whole house */
const topSeen = () => wallMode === 'roof' ? NLV - 1 : seen;
function showTiers() { const t = topSeen(); for (const g of [objG, wallG, floorG, peopleG]) g.tier.forEach((q, n) => q.visible = n <= t); }
/** how far up one can look: one empty storey more while building */
const topView = () => { const t = topLvl(); return mode === 'build' && t < NLV - 1 && rooms.length > 1 ? t + 1 : t; };
function showStorey(n) { n = clamp(n, 0, NLV - 1); if (n === seen) return false; seen = n; showTiers(); tileG.position.set(0, n * FLOORH, -n * STOREY); if (L) { rebuildWalls(); rebuildRoof(); } return true; }

/* ---------- walking up and down ---------- */
/** is somebody coming the other way, or only just ahead? */
const stairsBusy = (p, [, , o, up]) => G.people.some(q => q !== p && !q.away && !q._carried && q._st?.o === o && (q._st.up !== up || (up ? q._st.u : stairOf(o).len - q._st.u) < .8));
/** the way somebody takes over a stair: a step in the path that ends on another storey */
function* climbStairs(p, k, sp) {
  const [, , o, up] = k, T = stairOf(o), s = p._st = { o, up, u: up ? 0 : T.len }; let x = p.x, z = p.z, gone = false;
  try {
    while (up ? s.u < T.len : s.u > 0) {
      const dt = yield; if (!L.objs.includes(o)) { gone = true; break; } const flat = s.u < T.s0 - T.tr || s.u > T.s0 + 13.5 * T.tr; s.u += (up ? 1 : -1) * dt * sp * (flat ? 1 : 1.5 * T.tr);
      const q = stairAt(o, s.u); p.x = x = q[0]; p.z = z = q[1]; p.face = up ? q[3] : q[3] + Math.PI;
    }
  } finally { if (p._st === s) { p._st = null; if (p.x === x && p.z === z) { const c = gone ? findNearCell({ x: o.x + .5, z: o.z + .5 }) : stairEnds(o)[(s.u > T.len / 2) | 0]; p.x = c[0] + .5; p.z = c[1] + .5; } } }
}
/** cats take the stairs too, when there is something up there that is none of their business */
function catStairs(c, d) {
  const [X, Z] = c.path[0], k = !c.st && links.get(pi(Math.floor(c.x), Math.floor(c.z)))?.find(l => l[0] === pi(X, Z)); if (!c.st && !k) { c.path = []; c.s = 'sit'; c.t = 2; return; }
  const s = c.st || (c.st = { o: k[2], up: k[3], u: k[3] ? 0 : stairOf(k[2]).len }), n = stairOf(s.o).len; if (!L.objs.includes(s.o)) { const q = findNearCell({ x: s.o.x, z: s.o.z }); c.x = q[0] + .5; c.z = q[1] + .5; c.st = null; c.path = []; return; }
  s.u += (s.up ? .75 : -.85) * d; const q = stairAt(s.o, s.u); c.x = q[0]; c.z = q[1]; c.h = q[2]; c.f = q[3] + (s.up ? 0 : Math.PI); if (s.u > n || s.u < 0) { c.st = null; c.x = X + .5; c.z = Z + .5; c.path.shift(); }
}
/** the tile where somebody is standing or would step off the stairs */
const footing = p => p._st ? stairEnds(p._st.o)[(p._st.u > stairOf(p._st.o).len / 2) | 0] : [Math.floor(p.x), Math.floor(p.z)];

/* ---------- the body on the steps ---------- */
STEPS.stairs = STEPS.crawl = 1;
/** moves the visible body along the stair; true while it is still on it */
function stairBody(p, v, left) {
  const s = p._st, r = p._r; let c = v.cl; if (v.st) { peopleG.remove(v.st); v.st = null; }
  if (s && c?.o !== s.o) { const T = stairOf(s.o), u = s.up ? 0 : T.len; c = v.cl = { o: s.o, u: Math.abs(s.u - u) > 1.2 ? s.u : u, d: s.up ? 1 : -1, l: 0 }; const a = stairAt(s.o, c.u); c.x = v.x - a[0]; c.z = wzOf(v.z) - wzOf(a[1]); if (Math.hypot(c.x, c.z) > 1.6) c.x = c.z = 0; }
  if (!L.objs.includes(c.o)) { v.cl = null; return false; } const T = stairOf(c.o), up = s || lvl(p.z) > lvl(c.o.z), end = stairEnds(c.o)[up ? 1 : 0], goal = s ? s.u : up ? T.len : 0;
  if (!s && Math.hypot(p.x - end[0] - .5, p.z - end[1] - .5) > 4) { v.cl = null; v.x = p.x; v.z = p.z; return false; }
  const flat = c.u < T.s0 - 1.3 * T.tr || c.u > T.s0 + 13.4 * T.tr, cap = left * (s ? 3 : flat ? 2.2 : 1.1), du = clamp(goal - c.u, -cap, cap); c.u += du; if (Math.abs(du) > 1e-5) c.d = Math.sign(du); const [x, z, h, f] = stairAt(c.o, c.u), k = Math.exp(-left * 5); c.x *= k; c.z *= k;
  if (!s && Math.abs(goal - c.u) < .02) { v.cl = null; v.x = end[0] + .5; v.z = end[1] + .5; v.path = []; r.gy = 0; return false; }
  const meet = G.people.some(q => q !== p && !q.away && q._v?.cl?.o === c.o && q._v.cl.d !== c.d); c.l += ((meet ? .2 : 0) * Math.min(1, c.u, T.len - c.u) - c.l) * (1 - Math.exp(-left * 4)); const g = f + (c.d < 0 ? Math.PI : 0); // two people who meet both keep to the right
  v.x = x + c.x - Math.cos(g) * c.l; v.z = z + c.z + Math.sin(g) * c.l; v.bx = v.x; v.bz = v.z; v.path = []; v.key = 0; v.back = null; v.ox = v.oz = 0; v.u = v.pr = null; r.gy = h; r.st = { a: (c.u - T.s0) / T.tr, d: c.d, tr: T.tr }; const all4 = p.age === 'toddler' && !flat; p._show = flat ? 'walk' : all4 ? 'crawl' : 'stairs'; r.phase += Math.abs(du) * 4.3 / r.P.q; p._sy = 0; r.hop = 0; r.back = 0;
  p._f += turnTo((all4 ? f : g) - p._f) * (1 - Math.exp(-left * 10)); r.g.position.set(v.x, h, v.z); r.g.rotation.y = p._f; return true;
}
/** feet on the steps: every foot stays on its own step until the body has passed it, then it swings to the one after the next */
POSE.stairs = (T, t, r) => {
  const { a: tau, d, tr } = r.st || { a: 0, d: 1, tr: .28 }, q = r.P.q, A2 = .41, B3 = .402, a = d * tau, H = RISE * clamp(tau + .5, 0, 14), hh = d > 0 ? .85 : .83, st = .6, b = .72, top = m => RISE * clamp(d * m + 1, 0, 14), ez = (x) => x * x * (3 - 2 * x); r.bob = (hh - .9) * q; r.gait = 1;
  for (const [k, o] of [['L', 0], ['R', 1]]) {
    const c = (a + b - o) / 2, m = Math.floor(c) * 2 + o, w = c - Math.floor(c); let z = (m - a) * tr, y = top(m) - H; if (w > st) { const e = (w - st) / (1 - st), z1 = (m + 2 - a) * tr, y1 = top(m + 2) - H; z = lerp(z, z1, ez(e)); y = lerp(y, y1, ez(clamp(d > 0 ? e * 1.6 : e * 1.6 - .6, 0, 1))) + .06 * q * Math.sin(Math.PI * e); }
    z /= q; const Y = hh - y / q - .088, D = clamp(Math.hypot(z, Y), .2, .8105), th = Math.atan2(z, Y) + Math.acos(clamp((A2 * A2 + D * D - B3 * B3) / (2 * A2 * D), -1, 1)), kn = Math.PI - Math.acos(clamp((A2 * A2 + B3 * B3 - D * D) / (2 * A2 * B3), -1, 1));
    T['leg' + k][0] = -th; T['shin' + k][0] = kn; T['foot' + k][0] = th - kn + (w > st ? .25 * Math.sin(Math.PI * (w - st) / (1 - st)) : 0); T['leg' + k][2] = k === 'L' ? -.03 : .03;
  }
  const s = Math.cos(Math.PI * (a + b)) * .28; T.armL[0] = s; T.armR[0] = -s; T.foreL[0] = T.foreR[0] = -.45; T.chest[0] = d > 0 ? .13 : .02; T.head[0] = d > 0 ? -.05 : .22; T.root[1] = -s * .1;
};
/** very small people take the stairs on all fours, and come down backwards */
POSE.crawl = (T, t, r) => { const s = sin((r.st?.a || 0) * 2.6); T.root[0] = .75; r.drop = .3 * r.P.q; T.legL[0] = -1.5 - s * .4; T.legR[0] = -1.5 + s * .4; T.shinL[0] = 1.7 + s * .2; T.shinR[0] = 1.7 - s * .2; T.armL[0] = -1.6 + s * .45; T.armR[0] = -1.6 - s * .45; T.foreL[0] = T.foreR[0] = -.35; T.head[0] = -.55; r.gait = 1; };

/* ---------- pointing ---------- */
/** for every storey: from how far away on something above hides what is under the pointer. -1: not to be touched at all */
function coverAt(own) {
  const top = topSeen(), o = ray.ray.origin, out = []; let near = Infinity; const hit = (n, y) => { gPlane.constant = -n * FLOORH - y; return ray.ray.intersectPlane(gPlane, v3) ? [Math.floor(v3.x), Math.floor(v3.z) + n * STOREY] : null; };
  for (let n = NLV - 1; n >= 0; n--) {
    if (n < seen && !own) { const c = hit(n, WALLH); if (c && roomAt(...c) && !decked(c[0], c[1] + STOREY)) near = Math.min(near, v3.distanceTo(o)); }
    out[n] = n > top || (own && n !== seen) ? -1 : near; if (n && n <= top) { const c = hit(n, 0); if (c && solid(...c)) near = Math.min(near, v3.distanceTo(o)); }
  } return out;
}
/** where on the lot the player points to, on whichever storey that is; null on a roof */
function floorAt(px, py) {
  for (let n = topSeen(); n >= 0; n--) { if (n < seen) { aim(px, py); gPlane.constant = -n * FLOORH - WALLH; if (ray.ray.intersectPlane(gPlane, v3)) { const x = v3.x, z = v3.z + n * STOREY; if (roomAt(x, z) && !decked(Math.floor(x), Math.floor(z) + STOREY)) return null; } } const g = groundAt(px, py, n); if (!n || (g && solid(Math.floor(g[0]), Math.floor(g[1])))) return g; }
}

/* ---------- the switch ---------- */
const LVN = ['Ground floor', 'First floor', 'Second floor'];
/** one storey up or down. Above the top one comes the roof, and below the roof the top storey */
function stepStorey(d) {
  if (!G || film) return; const top = topView(); if (!top) return; snd('click'); closePie();
  if (d < 0 && wallMode === 'roof') { G.opts.walls = 'cut'; showStorey(top); setWallMode('cut'); } else if (d > 0 && seen >= top) { if (mode !== 'live' || wallMode === 'roof') return; G.opts.walls = 'roof'; setWallMode('roof'); } else { follow = null; showStorey(clamp(seen + d, 0, top)); }
  drawStoreys(); if (tool) hoverAgain();
}

/* ---------- building ---------- */
/** no wall crosses an opening above stairs, or shuts the way onto them */
const stairEdge = k => { const [a, b] = sides(k); if (gates.has(k) || (inLot(...a) && inLot(...b) && holes.has(idx(...a)) && holes.has(idx(...b)))) return true; return L.objs.some(o => OBJ[o.type]?.stair && stairGates(o)[0] === k); };
/** a new room upstairs gets boards, so that a terrace is left when its walls go */
function layBoards() { for (let z = seen * STOREY; seen && z < seen * STOREY + LD; z++) for (let x = 0; x < LW; x++) if (roomAt(x, z) && !L.floor[idx(x, z)]) setFloor(idx(x, z), 'oak'); }
/** when the last stairs to a storey are gone, whoever is up there comes down; so does a baby or a cat whose floor is gone */
function bringDown() {
  if (blockDirty) refreshBlock(); const way = new Set([0]), up = []; for (let n = 1; n < NLV; n++) for (const [i, l] of links) if (way.has(lvl(Math.floor(i / PW)))) for (const [j] of l) way.add(lvl(Math.floor(j / PW))); // which storeys the stairs reach from the ground
  const off = (x, z) => { const n = lvl(z); return n && (!way.has(n) || !solid(x, z)); }; for (const o of L.objs) if (o._cat && !o._cat.st && off(Math.floor(o._cat.x), Math.floor(o._cat.z))) { peopleG.remove(o._cat.rig.g); o._cat = null; }
  for (const p of present()) { if (p._carried || p._st) continue; const c = p._on?.o?.type ? p._on.exit || [p._on.o.x, p._on.o.z] : [Math.floor(p.x), Math.floor(p.z)], n = lvl(c[1]); if (!n || (way.has(n) && (p.age !== 'baby' || p._on || solid(...c)))) continue; stopAll(p); release(p); const q = findNearCell({ x: c[0], z: wzOf(c[1]) }, taken(p)); p.x = q[0] + .5; p.z = q[1] + .5; if (p.age === 'baby') lieAt(p, p.x, p.z, 0, 0); up.push(p); }
  const idle = L.objs.filter(o => OBJ[o.type].stair && ![...links.values()].some(l => l.some(k => k[2] === o))); if (idle.length) note('Nobody can use the stairs like this. They need a free tile at both ends', '🪜'); else if (!up.length && topLvl() && !way.has(topLvl())) note('Lovely up there, and nobody can get up. Stairs are under Build', '🪜');
  if (up.length) note(up.length > 1 ? `No stairs any more: ${up.map(p => p.first).join(', ')} had to climb down the drainpipe` : `No stairs any more: ${up[0].first} had to climb down the drainpipe`, '🪜', up[0]);
}
