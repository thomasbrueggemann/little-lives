/* ============================================================
   The lot: floors, walls, rooms, roof, objects, paths, camera,
   and the neighbourhood around it
   ============================================================ */
let L = null;                                   // current lot: {floor, walls, objs, nid}
const idx = (x, z) => z * LW + x, inLot = (x, z) => x >= 0 && z >= 0 && x < LW && z < ROWS && z % STOREY < LD;
/* Storeys. The simulation is flat: what stands upstairs has z + STOREY for each storey above the ground, so
   distances, rooms, walls and paths of different storeys never touch. Only drawing and pointing lift it into place. */
const STOREY = 40, FLOORH = 2.8, NLV = 3, ROWS = (NLV - 1) * STOREY + LD;
const lvl = z => Math.max(0, Math.floor(z / STOREY)), wyOf = z => lvl(z) * FLOORH, wzOf = z => z - lvl(z) * STOREY; // storey, height of its floor, z in the world
const newLot = () => ({ floor: new Array(LW * LD).fill(0), walls: {}, objs: [], nid: 1 });
const WKH = new Array(16640).fill(''), WKV = WKH.slice(); // names that were asked for before: putting them together costs more than looking up the wall
const wk = (o, x, z) => { const i = (z + 2) * 128 + x + 32; if (i < 0 || i >= 16640 || x < -32 || x > 95 || x % 1 || z % 1) return o + x + ',' + z; const T = o === 'h' ? WKH : WKV; return T[i] ||= Object.keys({ [(o === 'h' ? 'h' : 'v') + x + ',' + z]: 1 })[0]; }; // 'h3,4' north edge of cell · 'v3,4' west edge
const edgeTo = (x, z, dx, dz) => dx === 1 ? wk('v', x + 1, z) : dx === -1 ? wk('v', x, z) : dz === 1 ? wk('h', x, z + 1) : wk('h', x, z);
/** a group with one layer for each storey: things are added with the z of the simulation, and their layer lifts them into place */
function layered() {
  const g = new THREE.Group(); g.tier = []; for (let n = 0; n < NLV; n++) { const t = new THREE.Group(); g.tier.push(t); g.add(t); }
  g.add = m => { g.tier[Math.min(NLV - 1, lvl(m.position.z))].add(m); return g; }; g.remove = m => { m?.removeFromParent(); return g; }; g.clear = () => { g.tier.forEach(t => t.clear()); return g; }; g.lift = on => g.tier.forEach((t, n) => t.position.set(0, on ? n * FLOORH : 0, on ? -n * STOREY : 0)); g.lift(1);
  g.sort = () => g.tier.forEach((t, n) => { for (let i = t.children.length; i--;) if (lvl(t.children[i].position.z) !== n) g.add(t.children[i]); }); return g;
}
const lotG = new THREE.Group(), objG = layered(), wallG = layered(), roofG = layered(), shadowG = layered(), peopleG = layered();
scene.add(lotG, objG, wallG, roofG, shadowG, peopleG);
const shadowOnly = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
let roomOf = new Uint8Array(LW * ROWS), rooms = [];   // room 0 is outdoors
const roomAt = (x, z) => { x = Math.floor(x); z = Math.floor(z); return inLot(x, z) ? roomOf[idx(x, z)] : 0; };

/* ---------- mesh builder that groups quads by material ---------- */
class Quads {
  constructor() { this.m = new Map(); }
  quad(mat, a, b, c, d, n, uv) {
    let o = this.m.get(mat); if (!o) this.m.set(mat, o = { p: [], n: [], u: [], i: [] });
    const s = o.p.length / 3; o.p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) o.n.push(...n); o.u.push(...uv); o.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  build(g, shadow = true) {
    for (const [M, o] of this.m) {
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); q.setIndex(o.i);
      const m = new THREE.Mesh(q, M); m.castShadow = shadow; m.receiveShadow = true; g.add(m);
    }
  }
}
function wipe(g) { if (g.tier) return g.tier.forEach(wipe); for (const c of [...g.children]) { g.remove(c); if (c.isMesh && c.userData.own !== false) c.geometry.dispose(); } }

/* ---------- rooms ---------- */
function computeRooms() {
  roomOf.fill(0); rooms = [{ cells: 0, win: 0, env: 0 }];
  for (let n = 0; n <= topLvl(); n++) {
    const oz = n * STOREY, seen = new Uint8Array((LW + 2) * (LD + 2)), I = (x, z) => (z - oz + 1) * (LW + 2) + x + 1;
    const flood = (sx, sz, id) => {
      const st = [[sx, sz]]; seen[I(sx, sz)] = 1; let n = 0;
      while (st.length) {
        const [x, z] = st.pop(); n++; if (id && inLot(x, z)) roomOf[idx(x, z)] = id;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = z + dz; if (a < -1 || b < oz - 1 || a > LW || b > oz + LD || seen[I(a, b)]) continue; const w = L.walls[edgeTo(x, z, dx, dz)]; if (w && w.t !== 3) continue; seen[I(a, b)] = 1; st.push([a, b]); }
      }
      return n;
    };
    flood(-1, oz - 1, 0);
    for (let z = oz; z < oz + LD; z++) for (let x = 0; x < LW; x++) if (!seen[I(x, z)]) { const id = rooms.length; rooms.push({ cells: 0, win: 0, env: 0, lamps: 0 }); rooms[id].cells = flood(x, z, id); }
  }
  for (const k in L.walls) if (L.walls[k].t === 2) { const [a, b] = sides(k); for (const c of [a, b]) { const r = inLot(...c) ? roomOf[idx(...c)] : 0; if (r) rooms[r].win++; } }
  refreshRooms();
}
function sides(k) { const [x, z] = k.slice(1).split(',').map(Number); return k[0] === 'h' ? [[x, z - 1], [x, z]] : [[x - 1, z], [x, z]]; }
/** room score, daylight and lamp light; also written into the texture every shader reads */
function refreshRooms() {
  if (cutHoles()) { rebuildFloors(); rebuildWalls(); }
  for (const r of rooms) { r.env = 0; r.lamps = 0; }
  const top = topLvl(); for (let z = 0; z < top * STOREY + LD; z++) if (z % STOREY < LD) for (let x = 0; x < LW; x++) if (L.floor[idx(x, z)]) rooms[roomOf[idx(x, z)]].env += .45;
  const tall = new Uint8Array(LW * ROWS);
  for (const o of L.objs) { const d = OBJ[o.type], [w, dd] = foot(o), r = roomAt(o.x + .01, o.z + .01), R = rooms[r]; R.env += d.env * (o.broken ? .3 : 1) - (o.dirt > 60 ? 4 : 0); if (d.light) R.lamps += 1; if (!d.layer && !['tree', 'pine', 'mailbox', 'lantern', 'veg', 'swing', 'swag'].includes(o.type)) for (let a = 0; a < w; a++) for (let b = 0; b < dd; b++) if (inLot(o.x + a, o.z + b)) tall[idx(o.x + a, o.z + b)] = 1; }
  for (let n = 0; n < NLV; n++) for (let y = -1; y <= LD; y++) for (let x = -1; x <= LW; x++) { // one storey above the other
    const z = y + n * STOREY, i = ((n * (LD + 2) + y + 1) * (LW + 2) + x + 1) * 4, inn = y >= 0 && y < LD && inLot(x, z), r = inn ? roomOf[idx(x, z)] : 0, R = rooms[r];
    roomTexData[i] = r; roomTexData[i + 1] = r ? 255 * clamp(.42 + R.win / Math.sqrt(R.cells) * .75, .42, 1) : 255; roomTexData[i + 2] = inn && (L.floor[idx(x, z)] || r || tall[idx(x, z)]) ? 255 : 0; roomTexData[i + 3] = r ? 255 * clamp(R.lamps / Math.sqrt(R.cells) * 2.4, 0, 1) : 0;
  }
  roomTex.needsUpdate = true;
}
const roomScore = (x, z) => { const r = roomAt(x, z); if (!r) return 25 + clamp(rooms[0].env * .35, -40, 35) - (window.G && (hour() < 6 || hour() > 21) ? 25 : 0); const R = rooms[r]; return clamp(-45 + R.env / Math.pow(R.cells, .62) * 14 + Math.min(20, R.win * 7) - (hourDark() && !R.lamps ? 35 : 0)); };

/* ---------- walls ---------- */
const WT = .12, LOWH = .2;
let wallMode = 'cut', camSig = '', doorLeaves = [];
const capMat = stdMat({ color: '#d9d2c4', roughness: .9 }), plainMat = stdMat({ color: '#f7f3ea', roughness: .6 });
const winModel = () => geoObj('win', () => [B(.78, .06, .2, CREAM, 0, .8, 0), B(.84, .07, .17, CREAM, 0, 2.03, 0), B(.06, 1.24, .17, CREAM, -.38, .83, 0), B(.06, 1.24, .17, CREAM, .38, .83, 0), B(.03, 1.18, .05, CREAM, 0, .85, 0), B(.7, .03, .05, CREAM, 0, 1.5, 0), B(.7, 1.18, .012, glass('#d8eef6', .22), 0, .85, 0)]);
const doorFrame = () => geoObj('dfr', () => [B(.07, 2.14, .18, CREAM, -.43, 0, 0), B(.07, 2.14, .18, CREAM, .43, 0, 0), B(.93, .08, .18, CREAM, 0, 2.1, 0), B(.86, .02, .16, WOOD, 0, 0, 0)]);
const doorLeaf = c => geoObj('dlf' + c, () => [B(.79, 2.07, .045, c, .395, .02, 0), ...[.03, -.03].flatMap(z => [R(.52, .62, .02, shade(c, .88), .395, 1.25, z, .01), R(.52, .8, .02, shade(c, .88), .395, .2, z, .01), S(.028, 'metal:#d9b45a', .72, 1.03, z * 1.8)])]);
function geoObj(k, f) { return (geoCache['o' + k] || (geoCache['o' + k] = bake(G3(f())))).clone(); }
function wallIsLow(k) {
  if (wallMode !== 'cut' && wallMode !== 'down') return false;
  const n = lvl(+k.slice(k.indexOf(',') + 1)); if (n !== seen) return false; if (wallMode === 'down') return true; const [dx, dz] = viewSig(), [a, b] = sides(k); if (roomAt(...a) && roomAt(...b)) return true; const far = k[0] === 'h' ? (dz > 0 ? b : dz < 0 ? a : null) : (dx > 0 ? b : dx < 0 ? a : null);
  return !!far && inLot(...far) && roomOf[idx(...far)] > 0;
}
const viewSig = () => { const dx = -Math.sin(cam.yaw), dz = -Math.cos(cam.yaw); return [Math.abs(dx) > .38 ? Math.sign(dx) : 0, Math.abs(dz) > .38 ? Math.sign(dz) : 0]; };
function wallSegments(t) { return t === 1 || t === 3 ? [[0, .06, 0, WALLH], [.94, 1, 0, WALLH], [.06, .94, 2.14, WALLH]] : t === 2 ? [[0, .13, 0, WALLH], [.87, 1, 0, WALLH], [.13, .87, 0, .84], [.13, .87, 2.04, WALLH]] : [[0, 1, 0, WALLH]]; }
function rebuildWalls() {
  wipe(wallG); wipe(shadowG); doorLeaves = []; const QD = wallG.tier.map(() => new Quads()), SH = wallG.tier.map(() => new Quads()), low = {}; for (const k in L.walls) low[k] = wallIsLow(k);
  for (const k in L.walls) {
    const w = L.walls[k], h = k[0] === 'h', [x, z] = k.slice(1).split(',').map(Number), lo = low[k], top = lo ? LOWH : WALLH, n = lvl(z), Qd = QD[n], Sh = SH[n], on = n <= topSeen();
    const ends = [0, 1].map(e => { const vx = h ? x + e : x, vz = h ? z : z + e, col = h ? wk('h', x + (e ? 1 : -1), z) : wk('v', x, z + (e ? 1 : -1)), perp = h ? [wk('v', vx, vz), wk('v', vx, vz - 1)] : [wk('h', vx, vz), wk('h', vx - 1, vz)]; const pw = perp.filter(q => L.walls[q]); return { col: L.walls[col], colLow: low[col], perp: pw.length, perpLow: pw.every(q => low[q]) }; });
    const P = (a, y, s) => h ? [x + a, y, z + s * WT / 2] : [x + s * WT / 2, y, z + a];
    const nA = h ? [0, 0, -1] : [-1, 0, 0], nB = h ? [0, 0, 1] : [1, 0, 0], pm0 = n ? paperUp : paperMat, MA = pm0(w.a || 'siding'), MB = pm0(w.b || 'siding');
    const draw = (Z, segs, H, real) => { for (let [a0, a1, y0, y1] of segs) {
      if (y0 >= H) continue; y1 = Math.min(y1, H); const u0 = (h ? x : z) + a0, u1 = (h ? x : z) + a1; let A0 = a0, A1 = a1, c0 = a0 > 0, c1 = a1 < 1;
      if (a0 === 0) { if (!ends[0].col && ends[0].perp) A0 = -WT / 2; c0 = ends[0].col ? ends[0].colLow && !lo : !ends[0].perp || (ends[0].perpLow && !lo); }
      if (a1 === 1) { if (!ends[1].col && ends[1].perp) A1 = 1 + WT / 2; c1 = ends[1].col ? ends[1].colLow && !lo : !ends[1].perp || (ends[1].perpLow && !lo); }
      const uv = [u0, y0 / WALLH, u1, y0 / WALLH, u1, y1 / WALLH, u0, y1 / WALLH], f = [0, 0, 0, 0, 0, 0, 0, 0];
      const qd = (M, a, b, c, d, n, t) => { const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], cr = (e1[1] * e2[2] - e1[2] * e2[1]) * n[0] + (e1[2] * e2[0] - e1[0] * e2[2]) * n[1] + (e1[0] * e2[1] - e1[1] * e2[0]) * n[2]; cr > 0 ? Z.quad(M, a, b, c, d, n, t) : Z.quad(M, d, c, b, a, n, [t[6], t[7], t[4], t[5], t[2], t[3], t[0], t[1]]); };
      qd(real ? MA : shadowOnly, P(A0, y0, -1), P(A1, y0, -1), P(A1, y1, -1), P(A0, y1, -1), nA, uv); qd(real ? MB : shadowOnly, P(A0, y0, 1), P(A1, y0, 1), P(A1, y1, 1), P(A0, y1, 1), nB, uv);
      const cm = real ? (y1 >= H - .001 ? capMat : plainMat) : shadowOnly; qd(cm, P(A0, y1, -1), P(A1, y1, -1), P(A1, y1, 1), P(A0, y1, 1), [0, 1, 0], f); if (y0 > 0) qd(cm, P(A0, y0, -1), P(A1, y0, -1), P(A1, y0, 1), P(A0, y0, 1), [0, -1, 0], f);
      const nx = h ? [1, 0, 0] : [0, 0, 1], nm = nx.map(v => -v), pm = real ? plainMat : shadowOnly; if (c0) qd(pm, P(A0, y0, -1), P(A0, y0, 1), P(A0, y1, 1), P(A0, y1, -1), nm, f); if (c1) qd(pm, P(A1, y0, -1), P(A1, y0, 1), P(A1, y1, 1), P(A1, y1, -1), nx, f);
    } };
    if (on) draw(Qd, w.t === 2 && lo ? [[0, 1, 0, LOWH]] : wallSegments(w.t, w, k), top, true); draw(Sh, wallSegments(w.t, w, k), WALLH, false);
    if (!on) continue; const place = m => { m.position.set(h ? x + .5 : x, 0, h ? z : z + .5); m.rotation.y = h ? 0 : Math.PI / 2; m.traverse(q => q.userData.own = false); wallG.add(m); return m; };
    if (openPlace(w, k, lo, place)) continue;
    if (w.t === 2 && !lo) place(w.s ? homeWin(w.s) : winModel());
    if (w.t === 1 || w.t === 3) { if (!lo) place(w.t === 3 && homeParts.arch[w.s]?.() || doorFrame()); if (w.t === 1) { const out = roomAt(sides(k)[0][0], sides(k)[0][1]) === 0 || roomAt(sides(k)[1][0], sides(k)[1][1]) === 0; const d = new THREE.Group(), leaf = w.s ? homeLeaf(w.s, out) : doorLeaf(out ? 'paint:#2f7f78' : 'wood:#e2c9a4'); d.add(leaf); place(d); leaf.position.x = -.395; leaf.visible = !lo; doorLeaves.push({ leaf, x: h ? x + .5 : x, z: h ? z : z + .5, a: 0 }); } }
  }
  QD.forEach((q, n) => q.build(wallG.tier[n], false)); SH.forEach((q, n) => { deckShade(q, n); q.build(shadowG.tier[n]); shadowG.tier[n].children.forEach(m => m.receiveShadow = false); });
  for (const o of L.objs) if (OBJ[o.type].layer === 'wall' && o._m) o._m.visible = !low[backEdge(o)];
}
const backEdge = o => { const f = dirOf(o.r); return edgeTo(o.x, o.z, -f[0], -f[1]); };

/* ---------- floors and roof ---------- */
const floorG = layered(); scene.add(floorG);
function rebuildFloors() {
  wipe(floorG); const top = topLvl();
  for (let n = 0; n <= top; n++) { const Z = new Quads(); for (let z = n * STOREY; z < n * STOREY + LD; z++) for (let x = 0; x < LW; x++) { const i = idx(x, z), f = L.floor[i]; if (holes.has(i) || !(f || roomOf[i])) continue; quadF(Z, f ? floorMat(f) : stdFloor, x, z); } if (n) deckEdges(Z, n); Z.build(floorG.tier[n], false); }
}
const stdFloor = stdMat({ color: '#a49a88', roughness: 1 });
const quadF = (Z, M, x, z) => Z.quad(M, [x, .012, z + 1], [x + 1, .012, z + 1], [x + 1, .012, z], [x, .012, z], [0, 1, 0], [x / 2, -(z + 1) / 2, (x + 1) / 2, -(z + 1) / 2, (x + 1) / 2, -z / 2, x / 2, -z / 2]);
let shingleMat;
const shingles = (a, b) => pbr(512, 512, (x, hx, w) => { x.fillStyle = a; x.fillRect(0, 0, w, w); for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const X = k * 128 + (r % 2 ? 64 : 0) + ((r * 37) % 20), y = r * 64; x.fillStyle = shade((k + r * 3) % 4 ? a : b, .82 + ((r * 5 + (k + 6) * 3) % 7) * .06).split(':')[1]; x.fillRect(X, y, 125, 64); const g = hx.createLinearGradient(0, y, 0, y + 64); g.addColorStop(0, '#222'); g.addColorStop(1, '#fff'); hx.fillStyle = g; hx.fillRect(X, y, 125, 64); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(X, y, 125, 5); } speck(x, w, w, 5000, 'rgba(0,0,0,.12)', 3); }, .92, .03);
/** hip roof over any footprint: height = distance to the nearest outside corner */
function roofMesh(inside, W, D, slope, base, M, eave = .42, join) {
  const vx = (x, z) => z * (W + 1) + x, dist = new Float32Array((W + 1) * (D + 1)).fill(-1), In = (x, z) => x >= 0 && z >= 0 && x < W && z < D && inside(x, z), On = join ? (x, z) => In(x, z) || join(x, z) === 2 : In; let q = []; // join: 1 is a floor beside the roof, 2 a wall it leans on
  for (let z = 0; z <= D; z++) for (let x = 0; x <= W; x++) if (!(On(x, z) && On(x - 1, z) && On(x, z - 1) && On(x - 1, z - 1))) { dist[vx(x, z)] = 0; q.push([x, z]); }
  while (q.length) { const n = []; for (const [x, z] of q) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Z = z + b; if (X >= 0 && Z >= 0 && X <= W && Z <= D && dist[vx(X, Z)] < 0) { dist[vx(X, Z)] = dist[vx(x, z)] + 1; n.push([X, Z]); } } q = n; }
  if (join) { let m = 0; for (let z = 0; z <= D; z++) for (let x = 0; x <= W; x++) if ([[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([a, b]) => In(x + a, z + b)) && [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([a, b]) => join(x + a, z + b) === 2)) m = Math.max(m, dist[vx(x, z)]); if (m) slope = Math.min(slope, .86 / m); }
  const p = [], u = [], tri = (a, b, c) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0], top = Math.abs(nx) + Math.abs(nz) < 1e-5; if (ny < 0) [b, c] = [c, b]; for (const v of [a, b, c, a, c, b]) { p.push(...v); top ? u.push(v[0] / 1.6, v[2] * .75) : Math.abs(nx) > Math.abs(nz) ? u.push(v[2] / 1.6, v[1] / slope * .75) : u.push(v[0] / 1.6, v[1] / slope * .75); } };
  const V = (x, z) => [x, base + dist[vx(x, z)] * slope, z], E = (x, z) => { let ox = 0, oz = 0; for (const [a, b, c, d] of [[0, 0, 1, 1], [-1, 0, -1, 1], [0, -1, 1, -1], [-1, -1, -1, -1]]) if (!In(x + a, z + b) && !join?.(x + a, z + b)) { ox += c; oz += d; } return [x + Math.sign(ox) * eave, base - eave * slope, z + Math.sign(oz) * eave]; };
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { if (!In(x, z)) continue; const a = V(x, z), b = V(x + 1, z), c = V(x + 1, z + 1), d = V(x, z + 1); if (Math.abs(a[1] - c[1]) >= Math.abs(b[1] - d[1])) { tri(a, b, c); tri(a, c, d); } else { tri(b, c, d); tri(b, d, a); }
    for (const [dx, dz, A, B2] of [[0, -1, [x, z], [x + 1, z]], [1, 0, [x + 1, z], [x + 1, z + 1]], [0, 1, [x + 1, z + 1], [x, z + 1]], [-1, 0, [x, z + 1], [x, z]]]) if (!In(x + dx, z + dz) && !join?.(x + dx, z + dz)) { const s = V(...A), t = V(...B2), s2 = E(...A), t2 = E(...B2), s3 = [s2[0], s2[1] - .13, s2[2]], t3 = [t2[0], t2[1] - .13, t2[2]]; tri(s, t, t2); tri(s, t2, s2); tri(s2, t2, t3); tri(s2, t3, s3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, M); m.castShadow = m.receiveShadow = true; return m;
}
function rebuildRoof() {
  wipe(roofG); if (rooms.length < 2) return; if (!shingleMat) { shingleMat = shingles('#8a5a4a', '#6f4a42'); }
  const flat = new Quads(), plan = mode === 'build' && wallMode !== 'roof'; // while building upstairs the rooms below get a flat lid, which shows where one can build
  for (let n = 0; n <= topLvl() || n < seen; n++) if (plan && n < seen) { for (let z = n * STOREY; z < n * STOREY + LD; z++) for (let x = 0; x < LW; x++) if (roomAt(x, z) && !decked(x, z + STOREY)) boxQ(flat, slabMat, x, wyOf(z) + WALLH, wzOf(z), x + 1, wyOf(z) + WALLH + .1, wzOf(z) + 1); } else roofOver((x, z) => roomOf[idx(x, z)], (x, z) => decked(x, z), n, .62, WALLH + .045, wallMode === 'roof' || n < seen ? shingleMat : shadowOnly, roofG.tier[n]);
  if (plan && seen) flat.build(roofG.tier[0]);
}
function rebuildLot() { computeRooms(); rebuildWalls(); rebuildFloors(); rebuildRoof(); blockDirty = true; if (seen > topView()) showStorey(topView()); showTiers(); window.onStoreys?.(); }
function setWallMode(m) { wallMode = m; showTiers(); rebuildWalls(); rebuildRoof(); }

/* ---------- objects ---------- */
const dirOf = r => [[0, 1], [1, 0], [0, -1], [-1, 0]][r & 3];
const foot = o => { const d = OBJ[o.type]; return o.r & 1 ? [d.d, d.w] : [d.w, d.d]; };
const center = o => { const [w, d] = foot(o); return [o.x + w / 2, o.z + d / 2]; };
const toWorld = (o, lx, lz) => { const [cx, cz] = center(o), a = o.r * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return [cx + lx * c + lz * s, cz - lx * s + lz * c]; };
const objY = o => o.y || 0;
function meshObj(o) {
  if (o._m) o._m.removeFromParent(); const [cx, cz] = center(o); o._m = objModel(o.type, o.c || 0); o._m.position.set(cx + (o.ox || 0), .012 + objY(o), cz + (o.oz || 0)); o._m.rotation.y = o.r * Math.PI / 2;
  if (OBJ[o.type].layer === 'rug') o._m.children.forEach(m => m.castShadow = false);
  if (!o._h) { const bb = new THREE.Box3().setFromObject(objModel(o.type, 0)); o._h = Math.max(.12, bb.max.y); }
  objG.add(o._m); return o._m;
}
function addObj(type, x, z, r = 0, c = 0, extra) { const o = { id: L.nid++, type, x, z, r, c, ...extra }; o._u = []; L.objs.push(o); meshObj(o); blockDirty = true; return o; }
function removeObj(o) { objG.remove(o._m); L.objs = L.objs.filter(q => q !== o); blockDirty = true; if (!OBJ[o.type].layer) for (const q of L.objs) if (q.y && cellsOf(o).some(c => c[0] === q.x && c[1] === q.z)) { q.y = 0; meshObj(q); } }
const objById = id => L.objs.find(o => o.id === id);
const tallType = {}; // things that would hide a picture on the wall behind them
const isTall = t => tallType[t] ??= new THREE.Box3().setFromObject(objModel(t, 0)).max.y > 1.5;
/** the four sides of a cell */
const cellRim = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => edgeTo(x, z, a, b));
function canPlace(type, x, z, r, ignore) {
  const d = OBJ[type], [w, dd] = foot({ type, r });
  for (let a = 0; a < w; a++) for (let b = 0; b < dd; b++) { if (!solid(x + a, z + b)) return false; if (a && L.walls[wk('v', x + a, z + b)]) return false; if (b && L.walls[wk('h', x + a, z + b)]) return false; }
  if (rooted(type, x, z) || (d.stair && stairStop(type, x, z, r, ignore))) return false;
  if (d.layer === 'wall') { const e = backEdge({ x, z, r }), w = L.walls[e]; if (!w || w.t) return false; if (d.cat === 'decor' && L.objs.some(o => { const [ow, od] = foot(o); return o !== ignore && !OBJ[o.type].layer && x >= o.x && x < o.x + ow && z >= o.z && z < o.z + od && isTall(o.type); })) return false; }
  if (!d.layer) for (let a = 0; a < w; a++) for (let b = 0; b < dd; b++) for (const e of cellRim(x + a, z + b)) { const t = L.walls[e]?.t; if (t === 1 || t === 3) return false; } // doors stay free
  if (!d.layer && isTall(type)) for (const o of L.objs) if (o !== ignore && OBJ[o.type].layer === 'wall' && OBJ[o.type].cat === 'decor' && o.x >= x && o.x < x + w && o.z >= z && o.z < z + dd) return false;
  for (const o of L.objs) { if (o === ignore) continue; const e = OBJ[o.type]; if ((e.layer || '') !== (d.layer || '') || e.layer === 'item') continue; const [ow, od] = foot(o); if (x < o.x + ow && x + w > o.x && z < o.z + od && z + dd > o.z) return false; }
  if (!d.layer) for (const p of allPeople()) if (!p.away && p.x > x && p.x < x + w && p.z > z && p.z < z + dd && !p._on) return false;
  return true;
}

/* ---------- path finding on an extended grid that includes the pavement ---------- */
const PX = -14, PW = LW + 28, PD = ROWS; let blockDirty = true; const cost = new Float32Array(PW * PD);
const pi = (x, z) => z * PW + x - PX;
function refreshBlock() {
  blockDirty = false; cutHoles(); const top = topLvl(); cost.fill(-1); for (let z = 0; z < LD + 2; z++) for (let x = PX; x < PX + PW; x++) cost[pi(x, z)] = z >= LD ? 1 : inLot(x, z) ? (L.floor[idx(x, z)] ? 1 : 1.35) : -1;
  for (let n = 1; n <= top; n++) for (let z = n * STOREY; z < n * STOREY + LD; z++) for (let x = 0; x < LW; x++) if (solid(x, z)) cost[pi(x, z)] = 1;
  for (const o of L.objs) { const d = OBJ[o.type]; if (d.layer) continue; const [w, dd] = foot(o); for (let a = 0; a < w; a++) for (let b = 0; b < dd; b++) if (inLot(o.x + a, o.z + b)) cost[pi(o.x + a, o.z + b)] = d.soft ? 5 : -1; }
  linkStairs();
}
const walkable = (x, z) => x >= PX && x < PX + PW && z >= 0 && z < PD && cost[pi(x, z)] > 0 && cost[pi(x, z)] < 90;
const canStep = (x, z, dx, dz) => { if (!walkable(x + dx, z + dz) && !(waterAt(x + dx, z + dz) && waterAt(x, z))) return false; const e = edgeTo(x, z, dx, dz), w = L.walls[e]; return (!w || w.t === 1 || w.t > 2) && !(L.fence && fenceShut(e)); };
const pathD = new Float64Array(PW * PD), pathF = new Int32Array(PW * PD), pathS = new Uint32Array(PW * PD), pathT = new Uint32Array(PW * PD), heapD = [], heapI = []; let pathN = 0; // kept between calls: S and T say which entries belong to this one
function findPath(sx, sz, goals) {
  if (blockDirty) refreshBlock(); const D = pathD, F = pathF, me = ++pathN; let hn = 0, any = false; for (const g of goals) if (walkable(g[0], g[1])) { pathT[pi(g[0], g[1])] = me; any = true; }
  if (!any || sx < PX || sx >= PX + PW || sz < 0 || sz >= PD) return null;
  const push = (d, i) => { let c = hn++; while (c) { const p = (c - 1) >> 1; if (heapD[p] <= d) break; heapD[c] = heapD[p]; heapI[c] = heapI[p]; c = p; } heapD[c] = d; heapI[c] = i; };
  const go = (j, i, nd) => { if (pathS[j] !== me || nd < D[j]) { pathS[j] = me; D[j] = nd; F[j] = i; push(nd, j); } };
  const slant = (x, z, i, d, dx, dz) => { if (cost[pi(x + dx, z)] < 4 && cost[pi(x, z + dz)] < 4 && canStep(x + dx, z, 0, dz) && canStep(x, z + dz, dx, 0)) { const j = pi(x + dx, z + dz); go(j, i, d + 1.42 * cost[j]); } };
  const s = pi(sx, sz); pathS[s] = me; D[s] = 0; F[s] = -1; push(0, s);
  while (hn) {
    const d = heapD[0], i = heapI[0]; if (--hn) { const ld = heapD[hn], li = heapI[hn]; let c = 0; for (; ;) { let n = 2 * c + 1; if (n >= hn) break; if (n + 1 < hn && heapD[n + 1] < heapD[n]) n++; if (ld <= heapD[n]) break; heapD[c] = heapD[n]; heapI[c] = heapI[n]; c = n; } heapD[c] = ld; heapI[c] = li; }
    if (d > D[i]) continue; if (pathT[i] === me) { const out = []; let c = i; while (c !== s) { out.push([c % PW + PX, Math.floor(c / PW)]); c = F[c]; } return out.reverse(); }
    const x = i % PW + PX, z = Math.floor(i / PW);
    const e = canStep(x, z, 1, 0), w = canStep(x, z, -1, 0), so = canStep(x, z, 0, 1), n = canStep(x, z, 0, -1);
    if (e) go(i + 1, i, d + cost[i + 1]); if (w) go(i - 1, i, d + cost[i - 1]); if (so) go(i + PW, i, d + cost[i + PW]); if (n) go(i - PW, i, d + cost[i - PW]);
    if (e && so) slant(x, z, i, d, 1, 1); if (e && n) slant(x, z, i, d, 1, -1); if (w && so) slant(x, z, i, d, -1, 1); if (w && n) slant(x, z, i, d, -1, -1);
    const up = links.get(i); if (up) for (const [j, c] of up) if (cost[j] > 0) go(j, i, d + c);
  }
  return null;
}
/** free cells next to an object that are not cut off by a wall */
function cellsAround(o) {
  if (blockDirty) refreshBlock(); const [w, d] = foot(o), out = [];
  for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = o.x + a + dx, z = o.z + b + dz; if (x >= o.x && x < o.x + w && z >= o.z && z < o.z + d) continue; const W = L.walls[edgeTo(o.x + a, o.z + b, dx, dz)]; if (W || !walkable(x, z) || cost[pi(x, z)] >= 5) continue; out.push([x, z]); }
  return out;
}

/* ---------- camera ---------- */
const cam = { x: 13, z: 13, yaw: 0, pitch: .85, dist: 24, tx: 13, tz: 13, tyaw: .5, tpitch: .8, tdist: 22 };
function updateCamera(dt) {
  const k = 1 - Math.exp(-dt * 9); cam.tx = clamp(cam.tx, -6, LW + 6); cam.tz = clamp(cam.tz, -4, LD + 8); cam.tdist = clamp(cam.tdist, 4, 46); eyeY += (seen * FLOORH - eyeY) * k; cam.tpitch = clamp(cam.tpitch, .16, 1.45);
  cam.x += (cam.tx - cam.x) * k; cam.z += (cam.tz - cam.z) * k; cam.yaw += (cam.tyaw - cam.yaw) * k; cam.pitch += (cam.tpitch - cam.pitch) * k; cam.dist += (cam.tdist - cam.dist) * k;
  const h = Math.cos(cam.pitch) * cam.dist, y = eyeY + lerp(1.25, .5, clamp((cam.dist - 4) / 20, 0, 1)); camera.position.set(cam.x + Math.sin(cam.yaw) * h, Math.max(.5, y + Math.sin(cam.pitch) * cam.dist), cam.z + Math.cos(cam.yaw) * h); camera.lookAt(cam.x, y, cam.z); for (const [H, x, z, a, b, c] of homes) H.visible = Math.abs(camera.position.x - x) > a || Math.abs(camera.position.z - z) > b || camera.position.y > c; // never look out from inside a neighbour's house
  const s = viewSig().join(); if (s !== camSig) { camSig = s; if (L && wallMode === 'cut') rebuildWalls(); }
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), gPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v3 = new THREE.Vector3(), bx3 = new THREE.Box3();
function aim(px, py) { ndc.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera); }
/** the ground, or the floor of the storey in view, under the pointer */
function groundAt(px, py, n = seen) { aim(px, py); gPlane.constant = -n * FLOORH; return ray.ray.intersectPlane(gPlane, v3) ? [v3.x, v3.z + n * STOREY] : null; }
/** the wall the player sees under the pointer, and the floor right before it */
function wallAt(px, py) { const g = groundAt(px, py), o = ray.ray.origin, t = WT / 2; let bd = g ? v3.distanceTo(o) : 1e9, best = null; for (const k in L.walls) { const h = k[0] === 'h', [x, zz] = k.slice(1).split(',').map(Number); if (lvl(zz) !== seen) continue; const z = wzOf(zz), y = wyOf(zz), u = zz - z; bx3.min.set(h ? x : x - t, y, h ? z - t : z); bx3.max.set(h ? x + 1 : x + t, y + (wallIsLow(k) ? LOWH : WALLH), h ? z + t : z + 1); if (ray.ray.intersectBox(bx3, v3) && v3.distanceTo(o) < bd) { bd = v3.distanceTo(o); best = { k, g: h ? [v3.x, zz + Math.sign(o.z - z) * .3] : [x + Math.sign(o.x - x) * .3, v3.z + u] }; } } return best; }
/** nearest person or object under the pointer */
function pickAt(px, py, noPeople) {
  aim(px, py); const under = coverAt(noPeople); let best = null, bd = 1e9, real = null, rd = 1e9; const test = (x0, y0, z0, x1, y1, z1, hit, bias = 0) => { const n = lvl(z0 + .5), Y = n * FLOORH, Z = n * STOREY; if (under[n] < 0) return; bx3.min.set(x0, y0 + Y, z0 - Z); bx3.max.set(x1, y1 + Y, z1 - Z); const q = ray.ray.intersectBox(bx3, v3); if (q) { const d = q.distanceTo(ray.ray.origin) + bias; if (d < bd && d < under[n]) { bd = d; best = hit; } if (!hit.o && d < rd && d < under[n]) { rd = d; real = hit; } } }; // on a lower storey only what no floor or roof covers
  if (!noPeople) for (const p of allPeople()) { if (p.away || !p._r) continue; const P = p._r.P, s = .24 * P.t + .06; if (p._r.lay > .5) { const y = p._r.y, a = p.face, L2 = P.tall * .5; const cx = p.x - Math.sin(a) * L2 * .3, cz = p.z - Math.cos(a) * L2 * .3; test(cx - .45, y - .1, cz - .45, cx + .45, y + .35, cz + .45, { p }, -1.2); } else { const y = p._st && p._r.g.position.y; test(p.x - s, Math.max(0, p._r.y) + y || 0, p.z - s, p.x + s, p._r.y + P.tall + (y || 0), p.z + s, { p }, -.6); } }
  if (!noPeople) petBoxes(test);
  for (const o of L.objs) { const d = OBJ[o.type]; if (d.layer === 'rug' || (o._m && !o._m.visible)) continue; const [w, dd] = foot(o); if (d.layer === 'wall' || d.layer === 'win') { const f = dirOf(o.r), cx = o.x + .5 - f[0] * .43, cz = o.z + .5 - f[1] * .43; test(cx - .43 * Math.abs(f[1]) - .04, 1.2, cz - .43 * Math.abs(f[0]) - .04, cx + .43 * Math.abs(f[1]) + .04, 1.95, cz + .43 * Math.abs(f[0]) + .04, { o }); } else test(o.x + .08, objY(o) + (d.layer === 'ceil' ? 1.7 : 0), o.z + .08, o.x + w - .08, objY(o) + (o._h || 1), o.z + dd - .08, { o }, d.layer === 'item' ? -.5 : 0);
    if (o._m && under[lvl(o.z)] >= 0) { const q = ray.intersectObject(o._m, true).find(q => q.object.isMesh && q.object.visible), r = q ? q.distance - (d.layer === 'item' ? .5 : 0) : 1e9; if (r < rd && r < under[lvl(o.z)]) { rd = r; real = { o }; } } } // what one really sees there goes before the box around a thing: a floor lamp is a pole, not a wardrobe
  return real || best;
}
function toScreen(x, y, z) { v3.set(x, y, z).project(camera); return v3.z > 1 ? null : [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; }

/* ---------- neighbourhood ---------- */
const lampSpots = [], homes = [];  // street lights, and the houses next door
let grass, snowPts; const winGlow = stdMat({ color: '#9fb6c4', emissive: '#ffcf8a', emissiveIntensity: 0, roughness: .08 }, { snow: false }), streetGlow = stdMat({ color: '#fff1d0', emissive: '#ffd9a0', emissiveIntensity: 0 }, { snow: false });
function buildScenery() {
  const g = new THREE.Group(); scene.add(g); const add = (geo, m, x = 0, y = 0, z = 0, sh) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.receiveShadow = true; q.castShadow = !!sh; g.add(q); return q; };
  const ground = add(new THREE.PlaneGeometry(300, 300), stdMat({ color: '#5d7d3a', roughness: 1 }, { color: FIELDS })); ground.geometry.rotateX(-Math.PI / 2); ground.position.set(13, -.01, 11);
  const flat = (w, d, m, x, y, z) => { const q = new THREE.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); const u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 2, u.getY(i) * d / 2); return add(q, m, x, y, z); };
  const asphalt = stdMat({ color: '#54565b', roughness: .92 }, { snow: .8, color: FIELDS });
  const paving = pbr(512, 512, (x, hx, w) => { x.fillStyle = '#c3bcae'; x.fillRect(0, 0, w, w); speck(x, w, w, 9000, 'rgba(80,70,60,.13)', 3); speck(x, w, w, 6000, 'rgba(255,255,255,.18)', 3); for (const i of [0, 256]) { x.fillStyle = '#8f887b'; x.fillRect(i, 0, 6, w); x.fillRect(0, i, w, 6); hx.fillStyle = '#333'; hx.fillRect(i, 0, 8, w); hx.fillRect(0, i, w, 8); } }, .9, .012, 1.5);
  flat(290, 5.4, asphalt, 13, .004, LD + 4.9); for (const z of [LD + 1.05, LD + 8.7]) flat(290, 1.95, paving, 13, .045, z);
  const curb = stdMat({ color: '#b5afa3', roughness: .9 }, { snow: 1.6 }); add(new THREE.BoxGeometry(290, .11, .14), curb, 13, 0, LD + 2.1, 1); add(new THREE.BoxGeometry(290, .11, .14), curb, 13, 0, LD + 7.66, 1); add(new THREE.BoxGeometry(290, .09, .06), curb, 13, 0, LD + .06); add(new THREE.BoxGeometry(290, .09, .06), curb, 13, 0, LD + 9.7);
  const dash = new Quads(), dashM = stdMat({ color: '#e9e4d4', roughness: .8 }, { snow: .8 }), M = new THREE.Matrix4(); for (let i = 0; i < 80; i++) { const x = -129 + i * 3.6; dash.quad(dashM, [x, .009, LD + 4.97], [x + 1.7, .009, LD + 4.97], [x + 1.7, .009, LD + 4.84], [x, .009, LD + 4.84], [0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0]); } dash.build(g, false);

  const roofs = [shingles('#5d6672', '#4a525e'), shingles('#7b4b3c', '#93604c'), shingles('#4f5b4c', '#64715e')];
  const house = (X, Z, w, d, face, paper, rf, storeys = 1) => {
    const H = new THREE.Group(), Qd = new Quads(), M = paperMat(paper), h = WALLH * storeys;
    for (let s = 0; s < storeys; s++) for (const [x0, z0, x1, z1, n] of [[0, d, w, d, [0, 0, 1]], [w, 0, 0, 0, [0, 0, -1]], [w, d, w, 0, [1, 0, 0]], [0, 0, 0, d, [-1, 0, 0]]]) { const l = Math.hypot(x1 - x0, z1 - z0), y = s * WALLH; Qd.quad(M, [x0, y, z0], [x1, y, z1], [x1, y + WALLH, z1], [x0, y + WALLH, z0], n, [0, 0, l, 0, l, 1, 0, 1]); }
    Qd.build(H); H.add(roofMesh(() => true, w, d, .66, h, roofs[rf], .5)); const parts = [], W = 'paint:#f7f3ea';
    const win = (x, y, z, r) => { const q = G3(B(1.02, .08, .2, W, 0, 0, 0), B(1.02, .08, .16, W, 0, 1.3, 0), B(.08, 1.3, .16, W, -.47, .04, 0), B(.08, 1.3, .16, W, .47, .04, 0), B(.04, 1.26, .1, W, 0, .06, 0), B(.9, .04, .1, W, 0, .7, 0), B(.9, 1.28, .05, winGlow, 0, .06, 0)); q.position.set(x, y, z); q.rotation.y = r; parts.push(q); };
    for (let s = 0; s < storeys; s++) { const y = s * WALLH + .85; for (let i = 1.5; i < w - .5; i += 2.4) { if (!s && Math.abs(i - w / 2) < 1) continue; win(i, y, d, 0); win(i, y, 0, 0); } for (let i = 1.6; i < d - .5; i += 2.8) { win(0, y, i, Math.PI / 2); win(w, y, i, Math.PI / 2); } }
    const door = G3(B(1.1, 2.2, .12, W, 0, 0, .02), B(.92, 2.08, .14, ['paint:#b8473a', 'paint:#2f6f8a', 'paint:#d9a52e'][rf], 0, 0, .04), S(.04, 'metal:#d9b45a', .34, 1, .13), B(1.8, .16, 1.1, 'stone:#b8b2a6', 0, 0, .5), B(1.9, .1, 1.2, W, 0, 2.36, .5), C(.06, 2.3, W, -.82, .1, .95), C(.06, 2.3, W, .82, .1, .95)); door.position.set(w / 2, 0, d); parts.push(door); const ch = B(.7, 1.7, .7, 'stone:#a65f49', w * .72, h + d * .12, d * .45); parts.push(ch);
    H.add(bake(G3(parts))); H.position.set(X, 0, Z); if (face) { H.rotation.y = Math.PI; H.position.set(X + w, 0, Z + d); } g.add(H); homes.push([H, X + w / 2, Z + d / 2, w / 2 + 1.2, d / 2 + 1.2, h + 2.8]);
  };
  house(-13, LD + 12, 9, 7, 1, 'sidblue', 0, 2); house(1, LD + 12.5, 10, 7, 1, 'siding', 1); house(15, LD + 12, 8, 8, 1, 'brick', 2, 2); house(28, LD + 12.5, 10, 7, 1, 'sidblue', 1); house(-17, 5, 9, 8, 0, 'siding', 2, 2); house(LW + 7, 5, 10, 8, 0, 'brick', 0); house(43, LD + 12, 9, 7, 1, 'siding', 0, 2); house(-29, LD + 12, 10, 7, 1, 'siding', 2);

  const inst = (type, ci, spots) => { leafLod = type === 'hedge' ? 1 : .66; const src = bake(G3(MODEL[type]('leaf:' + OBJ[type].cols[ci]))); leafLod = 1; src.children.forEach(ch => { const im = new THREE.InstancedMesh(ch.geometry, ch.material, spots.length); spots.forEach(([x, z, s, r], i) => im.setMatrixAt(i, M.compose(v3.set(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r), new THREE.Vector3(s, s * (.92 + (i % 5) * .05), s)))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); }); };
  leafSeed = 99; const far = [], far2 = [], far3 = []; for (let i = 0; i < 60; i++) { const s = [-55 + i * 2.35 + lr() * 1.6, -7 - lr() * 13, 1.5 + lr() * 1.4, lr() * 6]; (i % 5 === 0 ? far3 : i % 2 ? far : far2).push(s); }
  [[-6.5, 19], [-7, 3], [LW + 5, 19], [LW + 4.4, 2]].forEach(([x, z]) => far.push([x, z, 1.35, x])); for (let i = 0; i < 9; i++) far.push([-30 + i * 11.4, LD + 11, 1.15 + lr() * .4, i]); for (let i = 0; i < 12; i++) far2.push([-40 + i * 10, LD + 22 + lr() * 7, 2 + lr(), i]);
  inst('tree', 0, far); inst('pine', 0, far2); inst('tree', 1, far3);
  const hedge = []; for (let i = 0; i < 9; i++) hedge.push([-12.4 + i, LD - .7, 1, 0], [LW + 4 + i, LD - .7, 1, 0]); inst('hedge', 0, hedge);
  countryside(g, ground.material);
  for (const [x, z] of [[-3, LD + 1.8], [LW + 2, LD + 1.8], [10, LD + 8], [-18, LD + 8], [38, LD + 8]]) { const p = bake(G3(Lt([[0, 0], [.13, 0], [.12, .25], [.06, .35], [.05, 3.4], [0, 3.4]], 'plas:#2f3a3c'), B(.05, .05, .7, 'plas:#2f3a3c', 0, 3.4, z < LD + 4 ? .3 : -.3), Lt([[0, .2], [.07, .2], [.17, .02], [.17, 0], [0, 0]], 'plas:#2f3a3c', 0, 3.2, z < LD + 4 ? .6 : -.6), S(.11, streetGlow, 0, 3.2, z < LD + 4 ? .6 : -.6, 1, .6, 1))); p.position.set(x, 0, z); g.add(p); lampSpots.push([x, 3.1, z + (z < LD + 4 ? .6 : -.6), 0]); }

  // grass tufts, hidden by the shader wherever there is a floor or furniture
  const N = 46000, tp = [], tn = [], ti = [], G2 = new THREE.InstancedBufferGeometry(), I = new Float32Array(N * 4); leafSeed = 5;
  for (let b = 0; b < 5; b++) { const a = b * 1.2566 + .4, r = .05 + (b % 2) * .05, x = Math.cos(a) * r, z = Math.sin(a) * r, q = a * 1.7, w = .017, H = .1 + (b % 3) * .025, s = tp.length / 3; tp.push(x - Math.cos(q) * w, 0, z - Math.sin(q) * w, x + Math.cos(q) * w, 0, z + Math.sin(q) * w, x + Math.cos(a) * .045, H, z + Math.sin(a) * .045); for (let k = 0; k < 3; k++) tn.push(-Math.sin(q), .4, Math.cos(q)); ti.push(s, s + 1, s + 2); }
  G2.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); G2.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3)); G2.setIndex(ti);
  for (let i = 0; i < N; i++) { let x, z; do { x = -17 + lr() * (LW + 34); z = -7 + lr() * (LD + 17.5); } while ((z > LD - .02 && z < LD + 9.85)); I.set([x, z, lr() * 6.28, .75 + lr() * .7], i * 4); }
  G2.setAttribute('aI', new THREE.InstancedBufferAttribute(I, 4)); G2.instanceCount = N; grass = new THREE.Mesh(G2, stdMat({ color: '#6f9a44', roughness: .9, side: THREE.DoubleSide }, { kind: 'grass', snow: false })); grass.frustumCulled = false; grass.receiveShadow = true; grass.userData.max = N; g.add(grass);
  const sp = new Float32Array(1400 * 3); for (let i = 0; i < sp.length; i++) sp[i] = lr(); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  snowPts = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uC: { value: new THREE.Vector3() }, uB: { value: 1 }, uRoom: U.uRoom }, vertexShader: `uniform float uTime,uB; uniform vec3 uC; uniform sampler2D uRoom; varying float vA; void main(){ vec3 b=vec3(44.,15.,44.); vec3 p=position*b; p.y-=uTime*(.8+position.x*.7); p.x+=sin(uTime*.7+position.z*40.)*.6; p.xz-=uC.xz; p=mod(p,b)-vec3(22.,0.,22.); p.xz+=uC.xz; vec2 q=(p.xz+1.)/vec2(${LW + 2}.,${(LD + 2) * NLV}.); float up=1./${NLV}.; bool in_=p.x>0.&&p.z>0.&&p.x<${LW}.&&p.z<${LD}.; vA=(in_&&texture2D(uRoom,q).r+texture2D(uRoom,q+vec2(0.,up)).r+texture2D(uRoom,q+vec2(0.,up*2.)).r>.001)?0.:.85; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(uB*.05/-m.z,1.5,14.); }`, fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.95),smoothstep(.5,.15,d)*vA); }' })); snowPts.frustumCulled = false; snowPts.visible = false; scene.add(snowPts);
}
window.onQuality = Q => { if (grass) grass.geometry.instanceCount = Math.floor(grass.userData.max * Q.grass); if (snowPts) snowPts.material.uniforms.uB.value = gfx.h * 1.6; };

/* ---------- lamps: the closest ones become real lights ---------- */
let dark = 0; const lampOff = {};
function updateLamps(h, dt, cx = cam.x, cz = cam.z) {
  dark = 1 - clamp(daylight * 1.7, 0, 1); lampMats.forEach(m => m.emissiveIntensity = .06 + dark * 1.9); winGlow.emissiveIntensity = dark * 1.5; streetGlow.emissiveIntensity = dark * 4; U.uLA.value.set('#ffbf85').multiplyScalar(dark * .5);
  const nap = new Set(), up = new Set(); if (G && dark > .05) for (const p of G.people) if (!p.away && p._r) { const [x, z] = p._on?.o.type ? center(p._on.o) : [p.x, p.z]; (asleep(p) ? nap : up).add(roomAt(x, z)); }
  const c = []; if (L) for (const o of L.objs) { const d = OBJ[o.type]; if (!d.light && !o.fire) continue; const Y = wyOf(o.z); if (lvl(o.z) > topSeen()) continue; const q = roomAt(o.x + .5, o.z + .5), off = !o.fire && (q ? !d.warm && nap.has(q) && !up.has(q) || candleLit(o) : o.qs === 0); if (!!off !== !!o._off || o._lm !== o._m) { o._off = off; o._lm = o._m; o._m?.traverse(m => { const l = m.material; if (off && lampMats.includes(l)) { m.material = lampOff[l.userData.h] || (lampOff[l.userData.h] = stdMat({ color: l.userData.h, roughness: .9 }, { snow: false })); m.userData.lit = l; } else if (!off && m.userData.lit) { m.material = m.userData.lit; m.userData.lit = null; } }); } if (off) continue; const l = d.light || [0, 1, 0], [x, z] = toWorld(o, l[0], l[2]); c.push([x, Y + objY(o) + l[1] + .15, wzOf(z), roomAt(o.x + .5, o.z + .5), o.fire || d.warm ? 1 : 0, (x - cx) ** 2 + (wzOf(z) - cz) ** 2 + (lvl(z) === seen ? 0 : 120)]); }
  for (const s of lampSpots) c.push([...s, 0, (s[0] - cx) ** 2 + (s[2] - cz) ** 2 + 30]); c.sort((a, b) => a[5] - b[5]); c.length = Math.min(c.length, NLAMPS); const keyOf = q => q[0] * 97 + q[2] + q[1] * 7, stay = lampLights.map(l => { const j = c.findIndex(q => keyOf(q) === l.userData.k); return j < 0 ? 0 : c.splice(j, 1)[0]; }); // a lamp keeps its light as long as it is among the closest
  lampLights.forEach((l, i) => { const q = stay[i] || c.shift(); if (!q) { l.intensity = 0; U.uLR.value[i] = -1; return; } const key = keyOf(q); if (l.userData.k !== key) { l.userData.k = key; l.intensity = 0; } l.position.set(q[0], q[1], q[2]); U.uLR.value[i] = q[3]; const fl = q[4] ? .85 + .15 * Math.sin(U.uTime.value * 13) * Math.sin(U.uTime.value * 7.3) : 1; l.color.set(q[4] ? '#ff9a50' : '#ffc78c'); const t = Math.max(dark, q[4] * .35) * 1.05 * fl; l.intensity += (t - l.intensity) * Math.min(1, dt * 5); });
}
/* ---------- particles: sparkles, hearts, smoke, confetti ---------- */
const PN = 500, pPos = new Float32Array(PN * 3), pCol = new Float32Array(PN * 4), pVel = new Float32Array(PN * 3), pLife = new Float32Array(PN), pSize = new Float32Array(PN), pGrav = new Float32Array(PN); let pNext = 0;
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aC', new THREE.BufferAttribute(pCol, 4)); pGeo.setAttribute('aS', new THREE.BufferAttribute(pSize, 1));
const parts = new THREE.Points(pGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uB: { value: 900 } }, vertexShader: 'attribute vec4 aC; attribute float aS; uniform float uB; varying vec4 vC; void main(){ vC=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=uB*aS/-m.z; }', fragmentShader: 'varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(.5,.2,d)); }' })); parts.frustumCulled = false; scene.add(parts);
function burst(x, y, z, n, cols, o = {}) { if (lvl(z) > topSeen() && !film) return; y += wyOf(z); z = wzOf(z); const c = new THREE.Color(); for (let i = 0; i < n; i++) { const k = pNext++ % PN, a = rnd(6.28), s = rnd(.3, 1) * (o.v ?? 1); pPos.set([x + rnd(-.1, .1) * (o.w ?? 1), y + rnd(-.1, .1), z + rnd(-.1, .1) * (o.w ?? 1)], k * 3); pVel.set([Math.cos(a) * s, (o.up ?? 1.4) * rnd(.5, 1), Math.sin(a) * s], k * 3); c.set(pick(cols)); const g = o.glow ?? 1; pCol.set([c.r * g, c.g * g, c.b * g, 1], k * 4); pLife[k] = o.life ?? rnd(.8, 1.6); pSize[k] = o.size ?? .06; pGrav[k] = o.g ?? 1.6; } }
function updateParticles(dt) { parts.material.uniforms.uB.value = gfx.h * 1.6; for (let i = 0; i < PN; i++) { if (pLife[i] <= 0) { pCol[i * 4 + 3] = 0; continue; } pLife[i] -= dt; pVel[i * 3 + 1] -= pGrav[i] * dt; for (let k = 0; k < 3; k++) pPos[i * 3 + k] += pVel[i * 3 + k] * dt; pCol[i * 4 + 3] = clamp(pLife[i] * 1.8, 0, 1); } pGeo.attributes.position.needsUpdate = pGeo.attributes.aC.needsUpdate = pGeo.attributes.aS.needsUpdate = true; }

/* ---------- cars ---------- */
const boxD = (x, y, z, a, b, c, r) => { const qx = Math.abs(x) - a + r, qy = Math.abs(y) - b + r, qz = Math.abs(z) - c + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
const carGeo = () => geo('car', () => meshSDF((x, y, z) => { let d = smin(boxD(x, y - .56, z, .84, .27, 2.0, .2), boxD(x, y - .95, z + .22, .68, .36, 1.05, .3), .2); for (const w of [-1.25, 1.25]) d = smax(d, -(Math.hypot(y - .34, z - w) - .39), .03); return d; }, [-.95, .1, -2.15], [.95, 1.45, 2.15], .045));
const carGlass = () => geo('carg', () => meshSDF((x, y, z) => smax(boxD(x, y - .95, z + .22, .69, .37, 1.07, .3), Math.max(.9 - y, y - 1.2, .035 - Math.abs(z + .25)), .03), [-.8, .8, -1.4], [.8, 1.35, 1], .04));
function makeCar(color) {
  const g = new THREE.Group(), m = (q, M) => { const o = new THREE.Mesh(q, M); o.castShadow = o.receiveShadow = true; g.add(o); return o; }; m(carGeo(), stdMat({ color, roughness: .16, metalness: .25 }, { snow: .5 })); m(carGlass(), softMat('#1c262d', .05));
  const wheel = geoObj('whl', () => { const a = C(.32, .22, 'plas:#1d1e21', 0, -.11, 0), b = C(.19, .235, STEEL, 0, -.117, 0); return [rot(G3(a, b), 0, 0, Math.PI / 2)]; }); g.userData.w = []; for (const x of [-.74, .74]) for (const z of [-1.25, 1.25]) { const w = wheel.clone(); w.position.set(x, .32, z); g.add(w); g.userData.w.push(w); }
  g.add(geoObj('carl', () => [S(.09, glow('#fff3cf', 1), -.58, .62, 1.96, 1.3, .8, .4), S(.09, glow('#fff3cf', 1), .58, .62, 1.96, 1.3, .8, .4), S(.08, glow('#d92b2b', .5), -.6, .64, -1.96, 1.4, .7, .4), S(.08, glow('#d92b2b', .5), .6, .64, -1.96, 1.4, .7, .4), B(1.5, .1, .1, STEEL, 0, .34, 1.98), B(1.5, .1, .1, STEEL, 0, .34, -1.98)])); return g;
}
const cars = [], kerbCars = [], carLane = new Set(), ROADZ = LD + 3.5, KERBSIDE = LD + 3.15; // kerbCars: parked at the pavement. carLane: ground that a moving car needs for itself
/** whose car is it? [model, what is on the roof] by colour, everybody else has an ordinary one */
const CARLOOK = { '#f2b134': ['carbus'], '#d9362f': ['carbarge', 'beacon'], '#2f5f9e': ['carjun', 'beacon'], '#6bbf73': ['carbarge'], '#e9a13b': ['carbarge'], '#5a8d4a': ['carbarge'], '#8fc9bd': ['carpip'], '#3d8a86': ['carjun', 'taxi'] };
const carHat = k => geoObj('carhat' + k, () => k === 'taxi' ? [R(.42, .15, .16, 'LAMP#ffd977', 0, 0, 0, .04), B(.5, .025, .2, INK, 0, -.012, 0)] : k === 'pizza' ? [R(.5, .09, .5, 'paint:#f3ead9', 0, 0, 0, .03), B(.51, .02, .51, 'paint:#d9362f', 0, .05, 0)] : [C(.1, .13, 'LAMP#5a9cff', 0, 0, 0), C(.12, .03, INK, 0, -.01, 0)]);
/** somebody behind the wheel, seen through the glass */
const carDummy = i => geoObj('cardum' + i, () => { const c = ['#c9553f', '#3f6f8f', '#d9c7a8', '#4f8f4f'][i], s = ['#e8b48f', '#a9714f', '#f0c9a4', '#6d452f'][i], h = ['#4a2f22', '#1d1a19', '#b98a4a', '#2a201c'][i]; return [R(.34, .46, .2, 'fab:' + c, 0, .04, 0, .09), S(.1, s, 0, .67, .02, 1, 1.2, 1.05), S(.112, h, 0, .705, -.018, 1, 1.05, 1), ...[-1, 1].map(k => { const m = C(.042, .36, 'fab:' + c, 0, 0, 0); m.position.set(k * .17, .3, .16); m.rotation.x = 1.25; return m; })]; });
/** a car drives in, optionally stops at x, then leaves */
function sendCar(color = '#e9e4d6', stopX, wait = 0, model) {
  const [k, hat] = model ? [model] : wait === 6 && color === '#d9362f' ? ['carpip', 'pizza'] : CARLOOK[color] || [pick(['carjun', 'carjun', 'carpip', 'carbarge'])], g = buildCar(k, color, 1), c = { g, k, x: -45, stop: stopX, wait, v: 9, len: CARS[k].L }; carStand(g, -45, ROADZ, Math.PI / 2); const d = carDummy(irnd(0, 3)), s = CARS[k].seats[0]; d.position.set(s[0], s[1], s[2]); g.add(d);
  if (hat) { const h = carHat(hat); h.position.set(0, carSkin(carShape(k).outer, 'y', 0, -.3) + .02, -.3); g.add(h); } while (cars.length > 11) { const i = cars.findIndex(q => q.own == null && q.x <= -44); if (i < 0) break; scene.remove(cars[i].g); cars.splice(i, 1); } // nobody draws (a long simulation): the oldest car still waiting at the edge of the map turns round
  scene.add(g); cars.push(c); return c;
}
const carStand = (g, x, z, f) => { g.position.set(x, .012, z); g.rotation.y = f; };
/** how far a car swings out at x to pass those that are parked at the pavement */
const swerve = x => kerbCars.reduce((m, k) => Math.max(m, 1 - sstep(4.7, 7.6, Math.abs(x - k.x))), 0) * 2.55;
const laneZ = c => ROADZ + swerve(c.x) - (c.stop !== undefined ? (ROADZ - KERBSIDE) * sstep(5, 0, Math.abs(c.x - c.stop)) : 0);
/** the way of a parked car to the street: straight, then a quarter turn into the lane. s runs from 0, where it stands, to end */
function carPath(o) { const [w, d] = foot(o), xc = o.x + w / 2, zc = o.z + d / 2, R1 = 3.1, sg = o.r === 0 ? 1 : -1, zA = ROADZ - R1, a = Math.max(0, zA - zc), end = a + R1 * Math.PI / 2; return { end, x1: xc + sg * R1, zone: [Math.min(xc - 1.4, xc + sg * R1 - (sg < 0 ? 2.6 : 0)), Math.max(xc + 1.4, xc + sg * R1 + (sg > 0 ? 2.6 : 0))], at(s) { if (s <= a) return [xc, zc + s, sg > 0 ? 0 : Math.PI, 0]; const t = (s - a) / R1; return [xc + sg * R1 * (1 - Math.cos(t)), zA + R1 * Math.sin(t), sg > 0 ? t : Math.PI - t, clamp(Math.min(s - a, end - s) * 1.6, 0, .52)]; } }; }
/** the cells under a parked car and between it and the road */
function laneCells(o, from = o.z) { const w = foot(o)[0], l = []; for (let z = from; z < LD + 2; z++) for (let x = o.x; x < o.x + w; x++) l.push([x, z]); return l; }
const onCells = l => { const t = new Set(l.map(c => pi(...c))); return G ? G.people.filter(p => !p.away && !p._ride && !p.ghost && !p._carried && (!p._on || p._cur?.a.key === 'faint') && (t.has(pi(Math.floor(p.x), Math.floor(p.z))) || p._on?.exit && t.has(pi(...p._on.exit)) || p._v && t.has(pi(Math.floor(p._v.x), Math.floor(p._v.z))))) : []; };
const freeLane = c => { if (c.claim) for (const i of c.claim) carLane.delete(i); if (c.claim) { c.claim = null; blockDirty = true; lotVer++; } };
/** may the car cross lawn and pavement now? Whoever stands there is asked to move, and nobody walks in while it moves */
function takeLane(c, dt) {
  if (c.claim) return true; const l = laneCells(c.o), who = onCells(l); c.held = (c.held || 0) + dt; if (who.length) { if ((c.ask = (c.ask || 0) - dt) < 0) { c.ask = 1.2; for (const p of who) if (!p._cur && !p._hold && !p._q?.length && p.age !== 'baby') enqueue(p, makeRoom(l)); else if (c.honk && !p._hold) wakeLane(p, l); if (c.held > 5 && !c.honk) { c.honk = 1; snd('horn'); } } return false; }
  c.claim = l.map(q => pi(...q)); c.claim.forEach(i => carLane.add(i)); blockDirty = true; lotVer++; return true;
}
/** the horn wakes whoever sleeps on the drive and ends what somebody does there for fun; a baby is laid beside it. Whoever only walks across goes on */
function wakeLane(p, l) {
  if (p.age === 'baby' || p._cur?.a.key === 'faint') { const g = beside(l, taken(p)).sort((a, b) => Math.hypot(a[0] + .5 - p.x, a[1] + .5 - p.z) - Math.hypot(b[0] + .5 - p.x, b[1] + .5 - p.z))[0]; if (g) { p.x = g[0] + .5; p.z = g[1] + .5; if (p._on) p._on.exit = g; } return; }
  const a = p._cur?.a; if (a && !p._to && a.n !== 'Make room' && (a.auto || asleep(p))) { stopAll(p); enqueue(p, makeRoom(l)); }
}
/** an own car: out of the drive (dir 1) or into it (dir -1) */
function ownCar(c, dt) {
  const P = c.path, o = c.o, g = c.g, out = c.dir > 0, turn = v => { for (const w of g.userData.w) w.rotation.x += v / CARS[c.k].wr; };
  if (c.ph === 'yard') {
    if (!c.go) { c.v = 0; const [a, b] = P.zone; if (out && cars.some(q => q !== c && (q.on ?? 1) && (q.left || !q.here ? q.x > a - 9 && q.x < b + 3 : q.x + q.len > a && q.x - q.len < b))) return; if (!takeLane(c, dt)) return; c.go = 1; c.on = 0; if (out) snd('cardrive', { x: c.x, z: o.z }); }
    const rev = out === (o.r === 2), left = out ? P.end - c.s : c.s, jolt = c.jolt && c.s < 5 ? .35 + .9 * Math.max(0, Math.sin(c.s * 5)) : 1, tv = clamp(left * 1.6 + (out ? 1.4 : .12), .12, rev ? 2.3 : 3) * jolt; c.v += (tv - c.v) * Math.min(1, dt * (c.jolt ? 9 : 2.6)); c.s = clamp(c.s + (out ? 1 : -1) * c.v * dt, 0, P.end); const [x, z, f, st] = P.at(c.s);
    c.x = x; g.position.set(x, .012 + .035 * sstep(0, 1, 1.15 - Math.abs(z - LD - 1.05)), z); g.rotation.y = f; g.rotation.x = c.jolt ? Math.sin(c.s * 10) * .012 : 0; turn((rev ? -1 : 1) * c.v * dt); for (const w of g.userData.steer) w.rotation.y += (st - w.rotation.y) * Math.min(1, dt * 7);
    if (out && c.s >= P.end - .02) { c.ph = 'lane'; c.on = 1; c.v = Math.max(c.v, .6); freeLane(c); } else if (!out && c.s < .02) { freeLane(c); c.here = true; c.v = 0; }
    carLights(g, dark > .35 ? (rev || c.v < .4 ? 2 : 1) : 0); return;
  }
}
/** everybody else keeps to the lane, stops where they have to, and gives way to a car that comes out of a drive */
function updateCars(dt) {
  tendCars(dt); for (const c of [...cars]) {
    if (c.own && c.ph === 'yard') { ownCar(c, dt); continue; }
    const to = c.own && c.dir < 0 ? c.path.x1 : c.stop, togo = to !== undefined && !c.left ? to - c.x : 99; let go = togo; for (const o of cars) if (o !== c && (o.on ?? 1) && o.x > c.x) go = Math.min(go, o.x - c.x - c.len - o.len - 1.4); for (const o of cars) if (o !== c && o.own && o.path && (o.ph === 'yard' && o.go || o.dir < 0 && o.x > c.x && o.x > o.path.zone[0] - 12)) { const e = o.path.zone[0] - c.x - c.len - .8; if (e > -c.len) go = Math.min(go, Math.max(0, e)); }
    const tv = go < .1 ? 0 : Math.min(9, Math.max(.6, go * 1.3)); c.v += (tv - c.v) * Math.min(1, dt * 4); if (go < 0) c.v = Math.min(c.v, tv);
    if (togo < .15) { if (c.own) { c.ph = 'yard'; c.s = c.path.end; c.go = 0; c.v = 0; continue; } c.v = 0; c.here = true; if (c.park) { cars.splice(cars.indexOf(c), 1); kerbCars.push(c); carLights(c.g, 0); continue; } c.wait -= dt; if (c.wait <= 0) c.left = true; }
    const z0 = laneZ(c); c.x += c.v * dt; c.z = laneZ(c); const tilt = c.v > .2 ? Math.atan2(c.z - z0, c.v * dt) : 0; c.g.position.set(c.x, .012, c.z); c.g.rotation.set(0, Math.PI / 2 - tilt, 0); for (const w of c.g.userData.w) w.rotation.x += c.v * dt / CARS[c.k].wr; for (const w of c.g.userData.steer) w.rotation.y *= Math.exp(-dt * 6);
    carLights(c.g, dark > .35 ? (c.here && !c.left || go < 5 && c.v > 1 ? 2 : 1) : 0); if (c.x > 70) { scene.remove(c.g); cars.splice(cars.indexOf(c), 1); }
  }
}
