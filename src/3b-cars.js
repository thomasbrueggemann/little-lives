/* ============================================================
   Cars: bodies sculpted from smooth distance fields, with glass, lights,
   doors that open and wheels that turn and steer. The nose points to +z.
   A car is described by its outline from the side (points of z, y), and
   everything else follows from that: windows, doors, seams and lamps lie
   on the surface that comes out.
   ============================================================ */
const CARS = {
  carpip: {
    L: 1.62, W: .76, tap: .1, r: .15, top: .11, belt: .82, lean: .3, wr: .285, wz: [-1.02, 1.04], h: .034,
    low: [[-1.44, .4], [1.4, .4], [1.47, .56], [1.36, .68], [.86, .73], [-1.34, .74], [-1.47, .6]], up: [[.98, .74], [.46, 1.27], [.2, 1.33], [-.86, 1.31], [-1.2, 1.12], [-1.36, .74]],
    door: [-.38, .72], rear: 0, seats: [[-.33, .36, .06], [.33, .36, .06], [-.31, .37, -.72], [.31, .37, -.72]], hub: 'cap', round: 1, bump: STEEL, lamp: .115, seat: 'fab:#8c5a3c',
  },
  carjun: {
    L: 2.14, W: .84, tap: .11, r: .13, top: .1, belt: .86, lean: .32, wr: .315, wz: [-1.27, 1.3], h: .036,
    low: [[-1.98, .42], [1.98, .42], [2.01, .62], [1.86, .72], [.95, .78], [-1.86, .8], [-2.01, .66]], up: [[.96, .78], [.3, 1.3], [.06, 1.36], [-.72, 1.35], [-1.05, 1.26], [-1.66, .8]],
    door: [-.24, .82], rear: 1, seats: [[-.38, .37, .16], [.38, .37, .16], [-.46, .38, -.72], [0, .38, -.76], [.46, .38, -.72]], hub: 'alloy', bump: 'plas:#33363b', lamp: .13, seat: 'fab:#59616a',
  },
  carbarge: {
    L: 2.46, W: .92, tap: .07, r: .15, top: .1, belt: .98, lean: .2, wr: .335, wz: [-1.5, 1.52], h: .04,
    low: [[-2.28, .46], [2.27, .46], [2.31, .7], [2.18, .84], [1.42, .9], [-2.25, .91], [-2.31, .7]], up: [[1.5, .9], [.98, 1.5], [.74, 1.58], [-2.02, 1.6], [-2.18, 1.5], [-2.29, .9]],
    door: [.02, 1.14], rear: 1, van: 1, seats: [[-.42, .46, .56], [.42, .46, .56], [-.52, .47, -.4], [0, .47, -.44], [.52, .47, -.4], [-.52, .48, -1.3], [0, .48, -1.34], [.52, .48, -1.3]], hub: 'cap', bump: 'plas:#33363b', lamp: .14, rack: 1, seat: 'fab:#6b5a49',
  },
  carvesper: {
    L: 1.98, W: .86, tap: .16, r: .1, top: .07, belt: .69, lean: .5, wr: .325, wz: [-1.2, 1.24], h: .032, hip: .07,
    low: [[-1.84, .36], [1.86, .33], [1.88, .42], [1.5, .56], [.8, .66], [-.3, .66], [-1.3, .74], [-1.86, .7]], up: [[.86, .64], [.06, 1.06], [-.18, 1.1], [-.66, 1.08], [-1.5, .7]],
    door: [-.42, .66], rear: 0, seats: [[-.37, .2, -.14], [.37, .2, -.14]], hub: 'star', bump: 'plas:#17181a', lamp: .1, wing: 1, seat: 'lea:#7a2f28',
  },
  carduchess: {
    L: 2.12, W: .8, tap: .2, r: .14, top: .1, belt: .8, lean: .2, wr: .335, wz: [-1.32, 1.36], h: .035, open: 1, arch: 1,
    low: [[-1.94, .48], [1.92, .46], [1.97, .72], [1.72, .8], [.7, .78], [-.9, .76], [-1.6, .72], [-1.95, .58]], up: [[.62, .72], [.3, 1.18], [.2, 1.2], [.2, .72]],
    door: [-.3, .5], rear: 0, seats: [[-.36, .36, -.06], [.36, .36, -.06], [-.34, .38, -.84], [.34, .38, -.84]], hub: 'cap', round: 1, bump: STEEL, lamp: .125, two: 1, seat: 'lea:#efe2c8',
  },
  carbus: { // the one that comes for the pupils; nobody can buy it
    L: 3.0, W: 1.02, tap: .03, r: .14, top: .12, belt: 1.22, lean: .06, wr: .4, wz: [-1.85, 1.95], h: .05,
    low: [[-2.84, .5], [2.8, .5], [2.86, .8], [2.84, 1.1], [-2.84, 1.12]], up: [[2.82, 1.1], [2.62, 2.1], [2.44, 2.2], [-2.7, 2.2], [-2.84, 2.06], [-2.86, 1.1]],
    door: [1.0, 2.1], rear: 5, van: 1, seats: [[-.5, .7, 1.7], [.55, .7, .7], [-.55, .7, .7], [.55, .7, -.2], [-.55, .7, -.2], [.55, .7, -1.1], [-.55, .7, -1.1], [.55, .7, -2], [-.55, .7, -2]], hub: 'steel', bump: 'plas:#26282b', lamp: .13, seat: 'lea:#3f5a4a',
  },
};
const carPoly = pts => { const n = pts.length, X = pts.map(p => p[0]), Y = pts.map(p => p[1]); return (x, y) => { let d = 1e9, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const ex = X[j] - X[i], ey = Y[j] - Y[i], wx = x - X[i], wy = y - Y[i], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t, q = bx * bx + by * by; if (q < d) d = q; const a = y >= Y[i], b = y < Y[j], c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return s * Math.sqrt(d); }; };
/** all distance functions of one model */
const carShapes = {};
function carShape(k) {
  if (carShapes[k]) return carShapes[k]; const S = CARS[k], P1 = carPoly(S.low), P2 = carPoly(S.up), { L, W, belt, wr } = S, ra = wr + .05, U1 = S.up, a = U1[0], b = U1[1];
  const side = (z, y) => W - S.tap * (z / L) ** 4 * (z < 0 ? .7 : 1) - Math.max(0, .42 - y) * .22 - Math.max(0, y - belt + .12) * .1 + (S.hip || 0) * Math.exp(-((z - S.wz[0]) ** 2 * 3 + (y - .62) ** 2 * 14)), roofW = y => W - .05 - Math.max(0, y - belt + .06) * S.lean;
  const low = (x, y, z) => smax(P1(z, y) - S.r, Math.abs(x) - side(z, y), .13), up = (x, y, z) => smax(P2(z, y) - S.top, Math.abs(x) - roofW(y), .12);
  const outer = (x, y, z) => { // lower body, cabin and arches in one skin
    let d = S.open ? low(x, y, z) : smin(low(x, y, z), up(x, y, z), .07); const ax = Math.abs(x);
    for (const w of S.wz) { const c = Math.hypot(z - w, y - wr); if (S.arch) d = smin(d, smax(sdE(ax - W + .06, y - wr - .02, z - w - (w > 0 ? -.04 : .06), .2, .5, w > 0 ? .62 : .66), .27 - y, .05), .1); else d = smin(d, smax(sdE(ax - W + .12, y - wr, z - w, S.wing ? .15 : .13, ra + .08, ra + .1), .3 - y, .04), S.wing ? .09 : .06); }
    return d; };
  const well = (x, y, z) => { const ax = Math.abs(x); let d = 9; for (const w of S.wz) d = Math.min(d, smax(Math.hypot(z - w, y - wr) - ra, W - .36 - ax, .04)); return y > wr ? smax(d, Math.min(P1(z, y) - S.r, 9) + (S.arch ? -.2 : .045), .02) : d; };
  const zs = S.seats.map(s => s[2]), z0 = S.van ? -L + .16 : Math.min(...zs) - .36, z1 = S.seats[0][2] + (S.van ? .78 : .82);
  const room2 = (x, y, z) => { const ax = Math.abs(x), a = Math.max(ax - side(z, y) + .12, y - belt + .03), b = S.open ? Math.max(ax - side(z, y) + .1, belt - .1 - y) : Math.max(up(x, y, z) + .065, belt - .08 - y); return smax(Math.max(z0 - z - Math.max(0, y - belt) * (S.van ? 0 : .5), z - z1 + Math.max(0, y - belt) * .2, .27 + (S.van ? .06 : 0) - y), smin(a, b, .03), .04); };
  // windows: along the outline for the screens, a strip for the sides
  const pane = (p, q, m) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return (x, y, z) => { const t = (z - p[0]) * u[0] + (y - p[1]) * u[1], n = Math.abs((z - p[0]) * u[1] - (y - p[1]) * u[0]); return smax(Math.max(m - t, t - l + .02), Math.max(Math.abs(x) - roofW(y) + .13, n - .2), .05); }; };
  const e = U1[U1.length - 1], f = U1[U1.length - 2], front = pane(a, b, S.van ? .14 : .13), back = S.van ? (x, y, z) => smax(Math.max(z + L - .3, belt + .1 - y, y - Math.max(...U1.map(p => p[1])) + .1), Math.abs(x) - roofW(y) + .14, .05) : pane(e, f, .12), P3 = carPoly(U1.map(([z, y], i) => [z, y])), [d0, d1] = S.door;
  const posts = S.rear > 1 ? Array.from({ length: S.rear }, (_, i) => d0 - i * (d0 + L - .3) / S.rear) : S.rear ? (S.van ? [d0, -.98] : [d0, -1.02]) : [d0], strip = (x, y, z) => { let d = Math.max(P3(z, y) + .03 - S.top * .12, belt + .035 - y, .3 - Math.abs(x)); for (const q of posts) d = smax(d, .04 - Math.abs(z - q), .04); return d; };
  const holes = S.open ? () => 9 : (x, y, z) => Math.min(front(x, y, z), back(x, y, z), strip(x, y, z));
  const shell = (x, y, z) => { const o = outer(x, y, z); if (o > .12) return o; return smax(smax(o, -well(x, y, z), .02), -Math.min(room2(x, y, z), holes(x, y, z)), .012); };
  const inDoor = (z, y) => Math.max(d0 - z + (y < belt ? 0 : 0), z - d1 + Math.max(0, .62 - y) * (S.wz[1] - d1 < .55 ? .5 : 0), .3 - y, y - (S.open ? 9 : belt + .012));
  return carShapes[k] = { S, outer, shell, inDoor, up, roofW, side, z0, z1, posts, front, back, holes, strip };
}
/** the outer skin seen along an axis: how far out it lies. axis x: side at (z, y) · y: from above at (x, z) · z: front (dir 1) or back (-1) at (x, y) */
function carSkin(f, axis, a, b, dir = 1) {
  const at = t => axis === 'x' ? f(t * dir, b, a) : axis === 'y' ? f(a, t, b) : f(a, b, t * dir); let t = axis === 'z' ? 3.4 : axis === 'y' ? 2.6 : 1.4; for (let i = 0; i < 90; i++) { const d = at(t); if (d < .0008) break; t -= Math.max(.0008, d * .7); if (t < 0) return 0; } return t * (axis === 'y' ? 1 : dir);
}
const carPt = (f, axis, a, b, dir, off) => { const t = carSkin(f, axis, a, b, dir); return axis === 'x' ? [t + off * dir, b, a] : axis === 'y' ? [a, t + off, b] : [a, b, t + off * dir]; };
function carMesh(p, ix, c) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return put(g, c, 0, 0, 0); }
/** a line of width w that hugs the body; both sides of the car when it runs along x */
function carLine(f, axis, pts, w, c, off = .002, dir = 1, close) {
  const l = []; for (let i = 0; i < pts.length - (close ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05)); for (let k = 0; k < n; k++) l.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } l.push(close ? l[0] : pts[pts.length - 1]);
  return (axis === 'x' ? [1, -1] : [dir]).map(d => { const p = [], ix = []; l.forEach((q, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = -(b[1] - a[1]) / n * w / 2, uy = (b[0] - a[0]) / n * w / 2; p.push(...carPt(f, axis, q[0] + ux, q[1] + uy, d, off), ...carPt(f, axis, q[0] - ux, q[1] - uy, d, off)); if (i) { const s = i * 2; ix.push(s - 2, s - 1, s, s, s - 1, s + 1, s - 2, s, s - 1, s, s + 1, s - 1); } }); const m = carMesh(p, ix, c); carNormals(f, m.geometry); return m; });
}
/** the normals of the skin itself, however thin the thing that lies on it */
function carNormals(f, g) { const p = g.attributes.position, n = g.attributes.normal, e = .012; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; n.setXYZ(i, a / l, b / l, c / l); } }
/** a round bar through points in space */
function carTube(pts, r, c, n = 7) { const v = pts.map(q => new THREE.Vector3(...q)), p = [], ix = [], t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(); v.forEach((q, i) => { t.copy(v[Math.min(v.length - 1, i + 1)]).sub(v[Math.max(0, i - 1)]).normalize(); u.set(1, 0, 0); if (Math.abs(t.x) > .8) u.set(0, 1, 0); w.crossVectors(t, u).normalize(); u.crossVectors(w, t); for (let k = 0; k < n; k++) { const a = k / n * 6.2832; p.push(q.x + (u.x * Math.cos(a) + w.x * Math.sin(a)) * r, q.y + (u.y * Math.cos(a) + w.y * Math.sin(a)) * r, q.z + (u.z * Math.cos(a) + w.z * Math.sin(a)) * r); } if (i) for (let k = 0; k < n; k++) { const s = (i - 1) * n, j = (k + 1) % n; ix.push(s + k, s + j, s + n + k, s + j, s + n + j, s + n + k); } }); return carMesh(p, ix, c); }
/** several shapes in one */
function carJoin(l) { const p = [], n = [], ix = []; for (const g of l) { const b = p.length / 3; for (const v of g.attributes.position.array) p.push(v); for (const v of g.attributes.normal.array) n.push(v); for (const i of g.index.array) ix.push(b + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g; }
/** a solid bar along points in space; the section is given as [outwards, up] */
function carBar(pts, sec, c) {
  const p = [], ix = [], n = sec.length; pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ox = (b[2] - a[2]) / l, oz = -(b[0] - a[0]) / l; for (const [u, v] of sec) p.push(q[0] + ox * u, q[1] + v, q[2] + oz * u); if (i) for (let k = 0; k < n; k++) { const s = (i - 1) * n, t = (k + 1) % n; ix.push(s + k, s + n + k, s + t, s + t, s + n + k, s + n + t); } });
  for (const e of [0, pts.length - 1]) { const s = p.length / 3; p.push(...pts[e]); for (let k = 0; k < n; k++) { const t = (k + 1) % n; e ? ix.push(s, e * n + t, e * n + k) : ix.push(s, k, t); } } return carMesh(p, ix, c);
}
const carOval = (w, h, n = 12, pow = 3) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, c = Math.cos(t), s = Math.sin(t), q = (Math.abs(c) ** pow + Math.abs(s) ** pow) ** (-1 / pow); return [c * q * w / 2, s * q * h / 2]; });
/** the outline of the body seen from above at height y, around the nose (s 1) or the tail (-1), reaching back to z */
function carNose(f, y, s, back, off) { const l = [], W = 1.4; for (let i = 0; i <= 30; i++) { const a = (i / 30 - .5) * Math.PI * .995, sx = Math.sin(a), cz = Math.cos(a); let t = 3.5; const oz = s * back; for (let k = 0; k < 90; k++) { const d = f(sx * t, y, oz + s * cz * t); if (d < .001) break; t -= Math.max(.001, d * .6); if (t < .05) break; } l.push([sx * (t + off) * s, y, oz + s * cz * (t + off)]); } return l; }
/** a rounded patch on the body, bulging a little: lamps, grilles, plates, rust */
function carPatch(f, axis, a, b, ra, rb, c, o = {}) {
  const { dir = 1, bulge = .012, off = .003, pow = 2, wob = 0, seed = 1, n = 28 } = o, p = [], ix = [], R1 = 5; p.push(...carPt(f, axis, a, b, dir, off + bulge));
  for (let j = 1; j <= R1; j++) for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t), q = (Math.abs(cs) ** pow + Math.abs(sn) ** pow) ** (-1 / pow) * j / R1 * (1 + wob * (Math.sin(t * 3 + seed) * .5 + Math.sin(t * 7 + seed * 2.3) * .3)); p.push(...carPt(f, axis, a + cs * q * ra, b + sn * q * rb, dir, off + bulge * (1 - (j / R1) ** 2))); }
  for (let i = 0; i < n; i++) { const k = (i + 1) % n; ix.push(0, 1 + i, 1 + k, 0, 1 + k, 1 + i); for (let j = 0; j < R1 - 1; j++) { const A = 1 + j * n + i, B2 = 1 + j * n + k, C2 = A + n, D2 = B2 + n; ix.push(A, C2, B2, B2, C2, D2, A, B2, C2, B2, D2, C2); } }
  const m = carMesh(p, ix, c), nn = m.geometry.attributes.normal, u = axis === 'x' ? [dir, 0, 0] : axis === 'y' ? [0, 1, 0] : [0, 0, dir]; for (let i = 0; i < nn.count; i++) { const q = i < 1 ? 0 : (i - 1) % n / n * 6.2832, k = i < 1 ? 0 : (Math.floor((i - 1) / n) + 1) / R1 * .7 * Math.min(1, bulge * 40); const v = axis === 'x' ? [u[0], Math.sin(q) * k, Math.cos(q) * k] : axis === 'y' ? [Math.cos(q) * k, 1, Math.sin(q) * k] : [Math.cos(q) * k, Math.sin(q) * k, u[2]], l = Math.hypot(...v); nn.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } return m;
}
const carFlip = g => { const q = g.clone(), p = q.attributes.position, n = q.attributes.normal, i = q.index.array; for (let k = 0; k < p.count; k++) { p.setX(k, -p.getX(k)); n.setX(k, -n.getX(k)); } for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; } return q; };

/* ---------- paint: shiny, dusty or rusty, all in one shader ---------- */
const carPaints = {}, CARGLSL = `{ float n1=vn(vG*4.3+uCar.z)*.6+vn(vG*15.)*.4, lo=smoothstep(1.05,.2,vG.y);
  float ru=uCar.y>.01?smoothstep(.0,.09,vn(vG*2.6+3.)*.6+vn(vG*9.)*.28+vn(vG*31.)*.12-(1.-uCar.y*.62-lo*.14*uCar.y)*.82):0.; diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.03,.014),vec3(.2,.078,.028),n1),ru); roughnessFactor=mix(mix(roughnessFactor,.75,uCar.y*.8),.95,ru); metalnessFactor*=1.-max(ru,uCar.y*.8);
  float mu=clamp(uCar.x*(lo*1.5+.28)*(.35+1.15*n1)-.08,0.,.94); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.155,.105)*(.75+.5*n1),mu); roughnessFactor=mix(roughnessFactor,.96,mu); metalnessFactor*=1.-mu; }`;
/** dirt and rust from 0 to 1, in steps, so that many cars share a material */
function carPaint(color, mud = 0, rust = 0, dull = 0) { const m = Math.round(mud * 6) / 6, r = Math.round(rust * 6) / 6, k = [color, m, r, dull].join(); if (carPaints[k]) return carPaints[k];
  const M = carPaints[k] = stdMat({ color: bare(color), roughness: dull ? .8 : .2, metalness: dull ? 0 : .3 }, { snow: .5, color: CARGLSL, uniforms: { uCar: { value: new THREE.Vector4(m, r, 3, 0) } } }), f = M.onBeforeCompile; M.onBeforeCompile = s => { f(s); s.fragmentShader = 'uniform vec4 uCar;\n' + s.fragmentShader; }; return M; }
const carGlassM = () => geo('carGm', () => mat('#20292e', { transparent: true, opacity: .4, roughness: .05, metalness: .5, envMapIntensity: 2.6, depthWrite: false })), carDark = 'plas:#141517';
const carLit = { head: null, tail: null, stop: null, off: null, red: null, amber: null };
function carLamps() { if (!carLit.head) Object.assign(carLit, { head: mat('#fff6dc', { emissive: '#ffe9b8', emissiveIntensity: 5, roughness: .2 }), off: mat('#f4f7f8', { roughness: .13, metalness: .82, envMapIntensity: 1.3 }), red: mat('#7d1414', { roughness: .12 }), tail: mat('#a81818', { emissive: '#ff2418', emissiveIntensity: 1.5, roughness: .2 }), stop: mat('#ff3a2a', { emissive: '#ff2a1c', emissiveIntensity: 5, roughness: .2 }) }); return carLit; }

/* ---------- the parts of one model, made once ---------- */
function carWheel(k) {
  const S = CARS[k], r = S.wr, w = .2; return geoObj('cw' + r + S.hub, () => {
    const T = 'plas:#1b1c1e', prof = [[r * .62, -w / 2], [r * .9, -w / 2], [r * .985, -w * .36], [r, -w * .2], [r, w * .2], [r * .985, w * .36], [r * .9, w / 2], [r * .62, w / 2]], a = [Lt(prof, T, 0, 0, 0, 36)], M = 'metal:#c3c8cc', z = w / 2;
    if (S.hub === 'cap') a.push(Lt([[0, z + .012], [r * .3, z + .01], [r * .36, z - .008], [r * .6, z - .012], [r * .66, z - .03], [r * .66, -z]], M), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const q = B(.03, .012, .018, 'plas:#4a4d50', Math.cos(i * .785) * r * .48, z - .014, Math.sin(i * .785) * r * .48); q.rotation.y = -i * .785; return q; }));
    else if (S.hub === 'steel') a.push(Lt([[0, z - .03], [r * .25, z - .02], [r * .4, z - .06], [r * .62, z - .02], [r * .66, -z]], 'paint:#e9e4d6'), ...[0, 1, 2, 3, 4].map(i => C(.022, .02, STEEL, Math.cos(i * 1.257) * .08, z - .03, Math.sin(i * 1.257) * .08)));
    else { const n = S.hub === 'star' ? 5 : 8; a.push(Lt([[r * .7, z - .006], [r * .62, z - .016], [r * .6, -z + .03], [0, -z + .02]], 'metal:#8f9498'), C(.04, .03, M, 0, z - .045, 0), Lt([[0, -.01], [r * .5, -.01], [r * .5, .01], [0, .012]], 'metal:#6a6d70')); for (let i = 0; i < n; i++) { const q = R(r * .62, .03, n < 6 ? .075 : .04, M, r * .33, -.015, 0, .012), g = G3(q); g.position.y = z - .032; g.rotation.y = i / n * 6.2832; a.push(g); } }
    return [rot(G3(a), 0, 0, -Math.PI / 2)]; });
}
function carParts(k, low) {
  return geo('car:' + k + (low ? '-' : ''), () => {
    const H = carShape(k), S = CARS[k], { L, W, belt, wr } = S, h = S.h * (low ? 1.32 : 1.12), o = H.outer, lo = [-W - .16, .12, -L - .12], hi = [W + .16, Math.max(...S.up.map(p => p[1])) + .16, L + .12], [d0, d1] = S.door, P = { };
    P.body = meshSDF((x, y, z) => { const d = H.shell(x, y, z); return d > .1 ? d : smax(d, -Math.max(H.inDoor(z, y), .34 - Math.abs(x)), .006); }, lo, hi, h, null, 1);
    if (!S.arch) P.body = carJoin([P.body, ...S.wz.flatMap(w => [1, -1].map(s => { const l = [], r = wr + .05; for (let i = 0; i <= 30; i++) { const a = (i / 30 * 1.1 - .05) * Math.PI, z = w + Math.cos(a) * r, y = wr + Math.sin(a) * r; l.push([carSkin(o, 'x', w + Math.cos(a) * (r + .02), wr + Math.sin(a) * (r + .02), s) - s * .012, y, z]); } return carTube(l, .02, '#fff', 8).geometry; }))]);
    P.doorL = meshSDF((x, y, z) => { const d = H.shell(x, y, z); return d > .1 ? d : smax(d, Math.max(H.inDoor(z, y) + .009, .36 - x), .008); }, [.3, .24, d0 - .06], [W + .16, belt + .08, d1 + .1], h * .86); P.doorR = carFlip(P.doorL);
    if (!S.open) P.glass = meshSDF((x, y, z) => smax(H.up(x, y, z) + .024, belt - .03 - y, .01), [-W, belt - .08, -L], [W, hi[1], L], .05, null, 1);
    // rubber round every window, traced from its middle outwards
    const seals = []; if (!S.open) { const ring = (cx, cy, f, to) => { const l = []; if (f(cx, cy) > -.02) return; for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832, c = Math.cos(a), n = Math.sin(a); let t = .01; while (t < 3 && f(cx + c * t, cy + n * t) < .004) t += .006; l.push(to(cx + c * t, cy + n * t)); } seals.push(carTube(l, .021 * (low ? 1.3 : 1), carDark, low ? 5 : 7)); };
      const top3 = Math.max(...S.up.map(p => p[1])), rear3 = -L + (S.van ? .2 : .3), cuts = [S.up[0][0], ...H.posts, rear3]; for (const sd of [1, -1]) for (let i = 1; i < cuts.length; i++) { let best = null; for (let z = cuts[i] + .06; z < cuts[i - 1] - .05; z += .03) for (let y = belt + .06; y < top3; y += .03) { const d = H.strip(1, y, z); if (!best || d < best[0]) best = [d, z, y]; } if (best) ring(best[1], best[2], (z, y) => H.strip(1, y, z), (z, y) => [carSkin(H.up, 'x', z, y, sd) - sd * .006, y, z]); }
      for (const [p, q, m] of [[S.up[0], S.up[1], .13], S.van ? [[-L + .02, belt], [-L + .1, top3 + .03], .12] : [S.up[S.up.length - 1], S.up[S.up.length - 2], .12]]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), uz = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, sg = p[0] > 0 ? 1 : -1, nz = Math.abs(uy) * sg, ny = Math.abs(uz), at = t => [p[0] + uz * t, p[1] + uy * t]; ring(0, (m + l) / 2, (x, t) => { const [z, y] = at(t); return p[0] > 0 ? H.front(x, y, z) : H.back(x, y, z); }, (x, t) => { const [z, y] = at(t); let d = .3; for (let k = 0; k < 40; k++) { const v = H.up(x, y + ny * d, z + nz * d); if (v < .001) break; d -= v * .8; } d -= .006; return [x, y + ny * d, z + nz * d]; }); } }
    // everything that does not move: seams, bumpers, seats, dashboard
    const seam = 'plas:#1a1b1d', q = [...seals], z2 = L, line = (ax, p, w, c, of, dir, cl) => q.push(...carLine(o, ax, p, w, c, of, dir, cl)), top = z => carSkin(o, 'y', 0, z), floor = S.van ? .33 : .27, zF = S.up[0][0], roofY = hi[1] - .16 + S.top;
    const lid = S.up[0][0] + (S.van ? .02 : .03), wT = (S.W - S.tap * .4) * .78, nose = L - (S.van ? .1 : .2); if (!S.van || L < 2.6) line('y', [[-wT, lid + .02], [-wT * .97, nose - .06], [-wT * .86, nose], [wT * .86, nose], [wT * .97, nose - .06], [wT, lid + .02]], .012, seam, .007); // the bonnet
    if (!S.van && !S.open) { const b1 = S.up[S.up.length - 1][0]; if (k !== 'carpip') line('y', [[-wT * .9, b1 + .02], [-wT * .9, -L + .24], [wT * .9, -L + .24], [wT * .9, b1 + .02], [-wT * .9, b1 + .02]], .012, seam, .007); }
    if (S.rear === 1) { const r0 = S.van ? -.98 : -1.02; line('x', [[d0 - .035, belt - .02], [d0 - .035, .32], [r0 + .28, .32], [r0, .72], [r0, belt - .02]], .012, seam, .007); }
    if (!S.open) for (const s of [1, -1]) { const l = [], a = S.up[0][0] - .16, b = -L + (S.van ? .16 : .5); for (let i = 0; i <= 20; i++) { const z = a + (b - a) * i / 20; l.push([carSkin(o, 'x', z, belt - .02, s) - s * .004, belt + .004, z]); } q.push(carTube(l, .011, S.bump === STEEL ? STEEL : carDark)); }
    line('x', [[S.wz[1] - wr - .16, .27], [S.wz[0] + wr + .16, .27]], .04, S.bump === STEEL ? STEEL : carDark, .004);
    if (S.two) line('x', [[1.5, .74], [.6, .7], [-.3, .58], [-1.05, .7]], .02, STEEL, .006); if (k === 'carjun' || k === 'carbarge') line('x', [[S.wz[1] - wr - .1, .56], [S.wz[0] + wr + .1, .56]], .045, carDark, .008);
    if (k === 'carbus') { line('x', [[2.5, .98], [-2.7, .98]], .09, carDark, .004); line('x', [[2.5, .74], [-2.7, .74]], .03, carDark, .004); }
    for (const s of [1, -1]) { // handles, mirrors, fuel cap
      const zh = d0 + .16, xh = carSkin(o, 'x', zh, belt - .13, s); if (!S.wing) q.push(R(.02, .025, .13, STEEL, xh + s * .012, belt - .145, zh, .008)); const zm = d1 - .06, xm = carSkin(o, 'x', zm, belt + (S.open ? -.06 : .02), s); if (k !== 'carbus') q.push(R(.13, .1, .055, S.bump === STEEL ? STEEL : carDark, xm + s * .1, belt + .03, zm, .025), B(.1, .02, .025, carDark, xm + s * .03, belt + .02, zm)); else q.push(R(.07, .3, .05, carDark, s * (W + .16), 1.5, L - .1, .025), B(.2, .02, .02, carDark, s * (W + .08), 1.76, L - .12));
    }
    q.push(carPatch(o, 'x', S.wz[0] - .06, belt - .1, .055, .055, seam, { bulge: .001, dir: 1, n: 16 }));
    // bumpers follow the nose and the tail
    for (const s of [1, -1]) { const y = k === 'carvesper' ? .33 : S.round ? .4 : .44, st = S.bump === STEEL, zw = Math.abs(S.wz[s > 0 ? 1 : 0]) + wr + .12, off = st ? .045 : .014, ln = carNose(o, y, s, Math.min(zw, L - .22), off); q.push(carBar(ln, st ? carOval(.045, .1, 12, 2.2) : carOval(.07, .17, 12, 4), S.bump)); if (st) for (const x of [-.42, .42]) q.push(R(.075, .17, .07, STEEL, x * W, y - .085, carSkin(o, 'z', x * W, y, s) + s * .05, .032));
      const py = k === 'carbus' ? .62 : s > 0 ? y - .01 : S.wing ? .5 : S.round ? .6 : .64, pz = carSkin(o, 'z', 0, py, s) + s * (.045 * (S.bump === STEEL && s > 0 || S.bump !== STEEL && s > 0 ? 1 : .25)); q.push(B(.4, .1, .012, 'paint:#f3efe2', 0, py - .05, pz), ...[-.12, -.06, .02, .08, .14].map((x, i) => B(.035, .055, .014, INK, x, py - .027, pz + s * .0015))); }
    // the grille
    const gy = { carpip: .56, carjun: .62, carbarge: .7, carvesper: .4, carduchess: .64, carbus: .72 }[k], gw = { carpip: .2, carjun: .42, carbarge: .46, carvesper: .34, carduchess: .24, carbus: .36 }[k], gh = { carpip: .045, carjun: .085, carbarge: .1, carvesper: .05, carduchess: .17, carbus: .12 }[k]; q.push(carPatch(o, 'z', 0, gy, gw, gh, carDark, { pow: S.two ? 2.6 : 6, bulge: .002 }));
    if (S.two) { for (let i = -4; i < 5; i++) { const x = i * .046, hh = gh * Math.sqrt(Math.max(.05, 1 - (x / gw) ** 2)) * .95; q.push(...carLine(o, 'z', [[x, gy - hh], [x, gy + hh]], .014, STEEL, .014)); } const ring = []; for (let i = 0; i < 28; i++) { const t = i / 28 * 6.2832; ring.push([Math.cos(t) * gw * 1.04, gy + Math.sin(t) * gh * 1.04]); } q.push(...carLine(o, 'z', ring, .03, STEEL, .012, 1, 1), C(.018, .05, STEEL, 0, top(L - .22) - .01, L - .22), S2ball(.03, STEEL, 0, top(L - .22) + .055, L - .22)); }
    else { for (let i = 0; i < (S.wing ? 2 : 3); i++) { const y = gy - gh * .55 + i * gh * .55; q.push(...carLine(o, 'z', [[-gw * .94, y], [gw * .94, y]], .012, S.wing ? 'plas:#3a3c40' : STEEL, .008)); } if (!S.wing) q.push(S2ball(.035, STEEL, 0, gy + .002, carSkin(o, 'z', 0, gy, 1) + .01)); }
    // wipers, aerial, exhaust, roof rack
    if (!S.open) { const sy = .1; for (const x of [-.34, .22]) q.push(...carLine((x1, y1, z1) => H.up(x1, y1, z1), 'z', [[x * W / .84, S.up[0][1] + sy], [x * W / .84 + .34, S.up[0][1] + sy + .1]], .012, INK, .012)); } if (k !== 'carbus') q.push(rot(C(.003, .5, STEEL, 0, 0, 0), -.25)), q[q.length - 1].position.set(W * .72, top(S.up[0][0] + .1) + .2, S.up[0][0] + .06); q.push(rot(C(.032, .2, STEEL, 0, 0, 0), Math.PI / 2)); q[q.length - 1].position.set(-W * .55, .24, -L + .02); if (S.wing) { q.push(rot(C(.032, .2, STEEL, 0, 0, 0), Math.PI / 2)); q[q.length - 1].position.set(W * .55, .24, -L + .02); q.push(R(1.36, .03, .26, carDark, 0, .98, -L + .16, .014), B(.03, .14, .12, carDark, -.5, .85, -L + .18), B(.03, .14, .12, carDark, .5, .85, -L + .18)); }
    if (S.rack) { for (const x of [-.56, .56]) q.push(rot(C(.018, 2.3, STEEL, 0, 0, 0), Math.PI / 2)), q[q.length - 1].position.set(x, 1.78, -.7); for (const z of [.1, -.65, -1.4]) q.push(B(1.14, .02, .04, STEEL, 0, 1.76, z), B(.03, .1, .04, carDark, .56, 1.68, z), B(.03, .1, .04, carDark, -.56, 1.68, z)); }
    // inside: floor, seats, dashboard, wheel
    const sc = S.seat, zd = H.z1 - (S.van ? .16 : .17), dy = belt - (S.wing ? .1 : .12), rows = [...new Set(S.seats.map(s => Math.round(s[2])))]; q.push(B(W * 1.72, .05, H.z1 - H.z0, 'fab:#2a2a2d', 0, floor - .02, (H.z1 + H.z0) / 2), R(W * 1.66, .2, .3, S.two ? 'lea:#7a2f28' : 'plas:#2b2d31', 0, dy - .1, zd + .08, .06));
    q.push(carRing(.165, .016, INK, S.seats[0][0], dy + .06, zd - .16, -1.15), rot(C(.022, .24, INK, 0, 0, 0), Math.PI / 2 - .42)); q[q.length - 1].position.set(S.seats[0][0], dy + .01, zd - .06); q.push(rot(B(.3, .012, .04, INK, 0, 0, 0), .42 + Math.PI / 2)); q[q.length - 1].position.set(S.seats[0][0], dy + .06, zd - .16); q.push(B(.16, .06, .02, 'plas:#101113', 0, dy - .02, zd - .08), C(.012, .02, STEEL, -.1, dy, zd - .085), C(.012, .02, STEEL, .1, dy, zd - .085)); S.seats.forEach(([x, y, z], i) => { const bench = i > 1 && !(k === 'carbus'), w = bench ? (S.seats.length > 4 ? .5 : .56) : k === 'carbus' ? .72 : .5, hb = Math.min(.58, (S.open ? .98 : roofY - .14) - y); q.push(R(w, .15, .5, sc, x, y - .13, z + .02, .05)); const bk = R(w, hb, .13, sc, 0, 0, 0, .05); bk.position.set(x, y - .04 + hb / 2, z - .24); bk.rotation.x = -.14; q.push(bk); if (!bench && !S.van && !S.open) q.push(R(.24, .13, .08, sc, x, y + hb - .02, z - .31, .035)); });
    if (S.open) { // windscreen, folded roof and the piano that somebody forgot to deliver
      const w0 = W * .84, zb = S.up[0][0] - .02, y0 = top(zb) - .02, y1 = 1.17, zt = zb - .24, bar2 = (a, b2, r) => { const d = new THREE.Vector3(b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]), m = C(r, +d.length().toFixed(3), STEEL, 0, 0, 0); m.position.set((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2, (a[2] + b2[2]) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; }; q.push(bar2([-w0, y0, zb], [-w0 * .92, y1, zt], .016), bar2([w0, y0, zb], [w0 * .92, y1, zt], .016), bar2([-w0 * .92, y1, zt], [w0 * .92, y1, zt], .016), bar2([-w0, y0 + .02, zb], [w0, y0 + .02, zb], .014)); P.glass = carMesh([-w0, y0, zb, w0, y0, zb, w0 * .92, y1, zt, -w0 * .92, y1, zt], [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2], '#fff').geometry; q.push(R(W * 1.62, .13, .32, 'fab:#4a3a33', 0, .8, H.z0 - .06, .06)); }
    P.trim = bake(G3(q)); P.trim.children.forEach(m => { m.castShadow = false; });
    // lamps that lie in the skin
    const ly = { carpip: .62, carjun: .68, carbarge: .8, carvesper: .5, carduchess: .74, carbus: .82 }[k], lx = (W - S.tap) * (S.round ? .74 : .78), rl = S.lamp, F1 = [], B1 = [], rim = []; for (const s of [1, -1]) {
      if (S.round || k === 'carbus') { const zz = carSkin(o, 'z', s * lx, ly, 1); F1.push(S2ball(rl, carLit.off || '#fff', s * lx, ly, zz - rl * .28, 1, 1, .62)); rim.push(carRing(rl + .008, .018, STEEL, s * lx, ly, zz + .005, 0)); } else F1.push(carPatch(o, 'z', s * lx, ly, S.wing ? .17 : .16, S.wing ? .045 : .075, '#fff', { pow: S.wing ? 2 : 4, bulge: .012 }));
      const ty = { carpip: .64, carjun: .7, carbarge: .86, carvesper: .7, carduchess: .62, carbus: .95 }[k]; B1.push(S.round ? S2ball(.06, '#fff', s * lx, ty, carSkin(o, 'z', s * lx, ty, -1) + .012, 1, 1, .5) : carPatch(o, 'z', s * lx * (S.wing ? .82 : 1.02), ty, S.wing ? .24 : .1, S.wing ? .028 : S.van ? .14 : .07, '#fff', { dir: -1, pow: 5, bulge: .01 }));
    } if (rim.length) P.trim.add(...bake(G3(rim)).children); const one = l => { const b = bake(G3(l.map(m => { const c = m.clone(); c.material = mat('#ffffff', { roughness: .3 }); return c; }))); return b.children[0]?.geometry; }; P.front = one(F1); P.tail = one(B1); P.ly = ly; P.lx = lx;
    P.trim.traverse(m => { m.receiveShadow = true; }); return P;
  });
}
const S2ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = S(r, typeof c === 'string' ? c : '#ffffff', x, y, z, sx, sy, sz); return m; };
const carRing = (r, t, c, x, y, z, rx) => { const m = put(geo('tor' + r + ',' + t, () => new THREE.TorusGeometry(r, t, 8, 30)), c, x, y, z); m.rotation.x = rx; return m; };
/** soft light on the road before the car, and the shade under it */
const carBeam = () => geo('carBm', () => new THREE.MeshBasicMaterial({ color: '#ffd89a', transparent: true, opacity: .34, depthWrite: false, blending: THREE.AdditiveBlending, map: canvasTex(128, 128, (x, w) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, w); for (const a of [.34, .66]) { const g = x.createRadialGradient(a * w, w * .98, 2, a * w, w * .62, w * .44); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.4, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(0, 0, w, w); } }) }));
const carBeamG = () => geo('carBg', () => new THREE.PlaneGeometry(3.4, 6).rotateX(-Math.PI / 2).rotateY(Math.PI));

/** a whole car. userData: w wheels, steer the two in front, doors, lamps, body parts to repaint. low: for the traffic, with fewer corners */
function buildCar(k, color, low) {
  const P = carParts(k, low), S = CARS[k], g = new THREE.Group(), u = g.userData = { k, w: [], steer: [], doors: [], paint: [], wh: [] }, lamps = carLamps(), add = (q, M, to = g, sh = true) => { const m = new THREE.Mesh(q, M); m.castShadow = sh; m.receiveShadow = true; to.add(m); return m; }, pm = carPaint(color);
  u.color = color; u.paint.push(add(P.body, pm)); for (const [q, s] of [[P.doorL, 1], [P.doorR, -1]]) { const h = new THREE.Group(), x = s * (S.W - .06), z = S.door[1]; h.position.set(x, 0, z); g.add(h); const m = add(q, pm, h); m.position.set(-x, 0, -z); u.paint.push(m); u.doors.push(h); }
  u.trim = P.trim.clone(); g.add(u.trim); if (P.glass) { u.glass = add(P.glass, carGlassM(), g, false); u.glass.renderOrder = 2; }
  u.front = add(P.front, lamps.off, g, false); u.tail = add(P.tail, lamps.red, g, false);
  S.wz.forEach((z, i) => { for (const s of [1, -1]) { const p = new THREE.Group(), w = carWheel(k); p.position.set(s * (S.W - .13 - (S.arch ? -.02 : 0)), S.wr, z); if (s < 0) w.rotation.y = Math.PI; const spin = new THREE.Group(); spin.add(w); p.add(spin); g.add(p); u.w.push(spin); u.wh.push(p); if (i) u.steer.push(p); } }); return g;
}
/** what has happened to a car shows: dirt, scratches, rust, and with the wreck everything that is still missing */
function dressCar(g, o) {
  const u = g.userData, wreck = o.type === 'carwreck', f = wreck ? (o.fix || 0) / 100 : 1, e = wreck ? (o.eng || 0) / 100 : 1, old = OBJ[o.type]?.rust || 0, key = [Math.round((o.dirt || 0) / 100 * 6), Math.round(Math.max(1 - f, old * Math.min(1, .4 + (o.wear || 0) / 160)) * 6), Math.round(f * 20), Math.round(e * 20), o.scr || 0, u.color].join(); if (u.dress === key) return; u.dress = key;
  const M = carPaint(wreck && f < .85 ? '#8b9490' : u.color, (o.dirt || 0) / 100, wreck ? 1 - f : old * Math.min(1, .4 + (o.wear || 0) / 160), wreck && f < .85 ? 1 : 0); for (const m of u.paint) m.material = M;
  if (u.scr) { u.scr.removeFromParent(); u.scr = null; } if (o.scr) g.add(u.scr = carScratch(u.k, o.scr));
  if (!wreck) { if (u.bits) { u.bits.removeFromParent(); u.bits = null; for (const p of u.wh) p.visible = true; } return; }
  if (u.bits) u.bits.removeFromParent(); const [A, E, , H] = carWreckBits(), b = u.bits = new THREE.Group(), put2 = (m, on) => { if (on) b.add(m.clone()); }; g.add(b); put2(A, f < .5); u.wh[0].visible = u.wh[3].visible = f >= .5; put2(H, f < .75); put2(E, f < .75 || e < 1); u.glass.visible = f > .6; u.front.visible = f > .35; g.rotation.z = 0;
}
const carScratch = (k, n) => geoObj('scr' + k + Math.min(3, n), () => { const f = carShape(k).outer, S = CARS[k], y = S.belt - .2, c = 'metal:#d8dcde', l = [carLine(f, 'x', [[.1, y], [-.3, y - .05], [-.62, y - .02]], .012, c, .008)[0]]; if (n > 1) l.push(carLine(f, 'x', [[.0, y - .07], [-.44, y - .1]], .009, c, .008)[0]); if (n > 2) l.push(carLine(f, 'x', [[S.wz[1] + .5, y - .04], [S.wz[1] + .28, y - .16]], .012, c, .008)[1]); return l; });
/** lamps: 0 off, 1 on, 2 on and braking */
function carLights(g, on) { const u = g.userData, l = carLamps(); if (u.on === on) return; u.on = on; u.front.material = on ? l.head : l.off; u.tail.material = on > 1 ? l.stop : on ? l.tail : l.red; if (on && !u.beam) { const b = u.beam = new THREE.Mesh(carBeamG(), carBeam()); b.position.set(0, .035, CARS[u.k].L + 2.7); b.renderOrder = 3; g.add(b); } if (u.beam) u.beam.visible = !!on; }

/* ---------- the old wreck on its way to being the Duchess ---------- */
/** what is missing at f percent, and what turns up again */
function carWreckBits() {
  return geo('carWk', () => { const A = [], S = CARS.carduchess, Br = 'brick:#b8654a', K = 'metal:#6d6f70', o = carShape('carduchess').outer, wx = S.W - .13; for (const [x, z] of [[wx, 1.36], [-wx, -1.32]]) A.push(B(.24, .07, .34, Br, x, .012, z), B(.22, .07, .32, Br, x, .085, z), C(.08, .06, K, x, .16, z)); const E = [R(.5, .3, .6, 'metal:#54575a', 0, .5, 1.2, .04), R(.34, .1, .54, 'paint:#7a3b2c', 0, .79, 1.2, .03), ...[-.18, 0, .18].map(z => C(.05, .09, STEEL, 0, .88, 1.2 + z)), C(.12, .04, INK, .14, .9, 1.02), B(.24, .18, .18, INK, -.36, .66, .84)]; const W1 = [R(.62, .05, .5, 'paint:#8a4a2c', -.1, 0, 0, .02)]; const w = [bake(G3(A)), bake(G3(E)), bake(G3(W1))], hole = carPatch(o, 'y', 0, 1.24, .46, .48, 'plas:#0f0f10', { pow: 5, bulge: .002, off: .006 }), rags = [carPatch(o, 'x', -1.2, .62, .2, .1, 'paint:#5a2c17', { wob: .4, seed: 2, bulge: .002 }), carPatch(o, 'x', .1, .5, .24, .08, 'paint:#4c2413', { dir: -1, wob: .4, seed: 5, bulge: .002 })]; w.push(bake(G3(hole, ...rags))); return w; });
}
