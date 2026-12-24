/* ============================================================
   People: sculpted from smooth distance fields, meshed at load,
   skinned to a small skeleton and animated in code
   ============================================================ */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const sdS = (x, y, z, r) => Math.sqrt(x * x + y * y + z * z) - r;
const sdE = (x, y, z, a, b, c) => { const k0 = Math.sqrt(x * x / (a * a) + y * y / (b * b) + z * z / (c * c)), k1 = Math.sqrt(x * x / (a ** 4) + y * y / (b ** 4) + z * z / (c ** 4)); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
const sdC = (x, y, z, ax, ay, az, bx, by, bz, r1, r2 = r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))), qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t; return Math.sqrt(qx * qx + qy * qy + qz * qz) - (r1 + (r2 - r1) * t); };

/** surface nets: turns a distance function into a smooth mesh */
function meshSDF(f, lo, hi, h, cull) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), BL = 6, rad = h * BL * .87 * 1.35;
  for (let k = 0; k < nz; k += BL) for (let j = 0; j < ny; j += BL) for (let i = 0; i < nx; i += BL) {
    const c = f(lo[0] + (i + BL / 2) * h, lo[1] + (j + BL / 2) * h, lo[2] + (k + BL / 2) * h), far = Math.abs(c) > rad;
    for (let c2 = k; c2 < Math.min(nz, k + BL); c2++) for (let b = j; b < Math.min(ny, j + BL); b++) for (let a = i; a < Math.min(nx, i + BL); a++) D[id(a, b, c2)] = far ? c : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h);
  }
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [], e = h * .3;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; const o = id(i, j, k), v = [D[o], D[o + 1], D[o + nx], D[o + nx + 1], D[o + nx * ny], D[o + nx * ny + 1], D[o + nx * ny + nx], D[o + nx * ny + nx + 1]];
    for (let q = 0; q < 8; q++) if (v[q] < 0) m |= 1 << q;
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (const [a, b] of EDGES) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); c++; }
    let x = lo[0] + (i + sx / c) * h, y = lo[1] + (j + sy / c) * h, z = lo[2] + (k + sz / c) * h, gx, gy, gz;
    for (let it = 0; it < 2; it++) {
      const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c1 = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
      gx = a - b - c1 + d; gy = -a - b + c1 + d; gz = -a + b - c1 + d; const L = Math.hypot(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L;
      if (!it) { const s = clamp(f(x, y, z), -h * .5, h * .5); x -= gx * s; y -= gy * s; z -= gz * s; }
    }
    V[o] = P.length / 3; P.push(x, y, z); N.push(gx, gy, gz);
  }
  const hid = cull ? P.reduce((a, _, i) => (i % 3 === 0 && a.push(cull(P[i], P[i + 1], P[i + 2])), a), []) : null;
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0 || (hid && hid[a] && hid[b] && hid[c] && hid[d])) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = id(i, j, k), s = D[o] < 0;
    if (s !== D[o + 1] < 0) quad(V[o], V[o - nx], V[o - nx - nx * ny], V[o - nx * ny], s === false);
    if (s !== D[o + nx] < 0) quad(V[o], V[o - nx * ny], V[o - nx * ny - 1], V[o - 1], s === false);
    if (s !== D[o + nx * ny] < 0) quad(V[o], V[o - 1], V[o - 1 - nx], V[o - nx], s === false);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

/* ---------- proportions ---------- */
const APOSE = .56;
const PROP = { baby: [.3, .56, .82, 1], toddler: [.44, .64, .96, .85], child: [.7, .78, 1.08, .45], teen: [.94, .93, 1.12, .08], adult: [1, 1, 1.14, 0], elder: [.975, 1.03, 1.14, 0] };
function proportions(age, g) {
  let [q, t, hs, b] = PROP[age]; const f = g === 'f', big = age === 'adult' || age === 'elder' || age === 'teen'; if (f && big) q *= .955;
  const w = (q + t) / 2, shx = (f && big ? .152 : .17) * w, a = .265 * q, fo = .235 * q, s = Math.sin(APOSE), c = Math.cos(APOSE), shy = 1.385 * q;
  return { q, t, hs, b, f: f && big, w, shx, shy, a, fo, el: [shx + s * a, shy - c * a], wr: [shx + s * (a + fo), shy - c * (a + fo)], hip: .9 * q, hx: .082 * w, knee: .49 * q, ank: .088 * q, waist: 1.06 * q, chest: 1.24 * q, neck: 1.42 * q, head: 1.5 * q, tall: 1.5 * q + .2 * hs };
}
function bodyFns(P) {
  const { q, t, w, f } = P, fr = f ? 1 : 0;
  const torso = (x, y, z) => {
    const ax = Math.abs(x), zz = z / .74; let d = sdC(ax * .92, y, zz, 0, .95 * q, 0, 0, 1.07 * q, 0, (fr ? .143 : .134) * t, (fr ? .1 : .121) * t);
    d = smin(d, sdC(ax * .92, y, zz, 0, 1.09 * q, 0, 0, 1.28 * q, .012, (fr ? .103 : .121) * t, (fr ? .126 : .146) * t), .06 * t);
    d = smin(d, sdC(ax, y, zz, 0, 1.385 * q, -.005, P.shx - .04 * t, 1.372 * q, -.005, .058 * t, .044 * t), .06 * t);
    if (fr) d = smin(d, sdS(ax - .056 * w, y - 1.25 * q, z - .062 * t, .058 * t), .06 * t);
    d = smin(d, sdS(ax - .058 * w, y - .89 * q, z + .048 * t, .084 * t), .06 * t);
    return d * .86;
  };
  const neck = (x, y, z) => sdC(x, y, z, 0, 1.38 * q, -.012, 0, 1.56 * q, -.012, .056 * t, .049 * t);
  const arm = (x, y, z) => { const ax = Math.abs(x); return smin(sdC(ax, y, z, P.shx, P.shy, 0, P.el[0], P.el[1], 0, .044 * t, .036 * t), sdC(ax, y, z, P.el[0], P.el[1], 0, P.wr[0], P.wr[1], 0, .04 * t, .026 * t), .03 * t); };
  const leg = (x, y, z) => { const ax = Math.abs(x); let d = smin(sdC(ax, y, z, P.hx, P.hip, 0, .09 * w, P.knee, .008, (fr ? .09 : .086) * t, .055 * t), sdC(ax, y, z, .09 * w, P.knee, .008, .094 * w, P.ank, -.01, .053 * t, .035 * t), .03 * t); return smin(d, sdS(ax - .092 * w, y - .36 * q, z + .02 * t, .04 * t), .05 * t); };
  return { torso, neck, arm, leg };
}
/** clothing shapes: [top, bottom, extra] as distance functions */
function clothFns(P, F, top, bottom) {
  const { q, t, w } = P, k = .032 * t, hips = (x, y, z) => smin(F.torso(x, y, z), F.leg(x, y, z), .05 * t), ang = (x, z) => Math.atan2(x, z);
  const along = (x, y) => ((Math.abs(x) - P.shx) * Math.sin(APOSE) + (P.shy - y) * Math.cos(APOSE)); // distance down the arm
  const upper = (x, y, z, o, len) => smin(hips(x, y, z), smax(F.arm(x, y, z) - .003 * t, along(x, y) - len, .008), k) - o, full = P.a + P.fo;
  const neckCut = (x, y, z, r, dy) => sdE(x, y - (1.47 * q + dy), z - .02, r * t, .075 * t, r * 1.05 * t);
  const tops = {
    tee: (x, y, z) => { let d = upper(x, y, z, .012 * t + .0012 * Math.sin(y * 60 / q + x * 18), .15 * q); d = smax(d, .9 * q - y, .008); return smax(d, -neckCut(x, y, z, .085, 0), .01); },
    'long sleeve': (x, y, z) => { const fold = .0012 * Math.sin(along(x, y) * 75 / q + z * 30) * sstep(P.shx, P.shx + .06, Math.abs(x)); let d = upper(x, y, z, .011 * t + fold, full - .015); d = smax(d, .9 * q - y, .008); return smax(d, -neckCut(x, y, z, .08, .005), .01); },
    hoodie: (x, y, z) => { const fold = .0022 * Math.sin(along(x, y) * 60 / q + z * 26) * sstep(P.shx, P.shx + .06, Math.abs(x)); let d = upper(x, y, z, .019 * t + fold, full - .012); d = smin(d, sdE(x, y - 1.43 * q, z + .075 * t, .115 * t, .06 * t, .07 * t), .04); d = smin(d, Math.hypot(Math.hypot(x, z - .0) - .088 * t, y - 1.425 * q + z * .25) - .024 * t, .03); d = smin(d, Math.max(sdE(x, y - 1.02 * q, z - .1 * t, .1 * t, .06 * q, .035 * t), -1), .012); d = smax(d, .88 * q - y, .014); return smax(d, -sdE(x, y - 1.5 * q, z - .015, .068 * t, .085 * t, .072 * t), .012); },
    suit: (x, y, z) => { let d = upper(x, y, z, .015 * t, full - .022); d = smin(d, sdC(Math.abs(x) - .04 * w, y, z / .8, 0, .9 * q, 0, 0, 1.08 * q, 0, .125 * t, .1 * t), .05); d = smax(d, .84 * q - y, .006); const v = (Math.abs(x) - (y - 1.13 * q) * .26); d = smax(d, -Math.max(v, -(z - .02), 1.13 * q - y), .006); return smax(d, -neckCut(x, y, z, .075, 0), .008); },
    dress: (x, y, z) => { let d = upper(x, y, z, .009 * t, .07 * q); const a = ang(x, z), s = sstep(1.04 * q, .5 * q, y), R1 = (.105 + .15 * s) * t + .014 * t * s * Math.sin(a * 9); d = smin(d, Math.max((Math.hypot(x * .92, z / .82) - R1) * .75, y - 1.05 * q), .03); d = smax(d, .5 * q - y, .008); return smax(d, -neckCut(x, y, z, .1, -.012), .01); },
  };
  const legs = (o, cut) => (x, y, z) => { let d = smin(F.leg(x, y, z) - (.007 + (o - .007) * sstep(.86 * q, .72 * q, y)) * t, F.torso(x, y, z) - .009 * t, .03); d = smax(d, y - 1.0 * q, .006); return smax(d, cut * q - y, .007); };
  const bottoms = {
    trousers: (x, y, z) => { const lg = F.leg(x, y, z) - (.007 + .006 * sstep(.86 * q, .72 * q, y) + .01 * sstep(.5 * q, .1 * q, y)) * t - .0014 * Math.sin(y * 48 / q + z * 20) * sstep(.62 * q, .3 * q, y); let d = smin(lg, F.torso(x, y, z) - .009 * t, .03); d = smax(d, y - 1.0 * q, .006); return smax(d, .095 * q - y, .007); },
    shorts: legs(.022, .56),
    skirt: (x, y, z) => { const a = ang(x, z), s = sstep(1.02 * q, .6 * q, y); let d = Math.min((Math.hypot(x * .9, z / .84) - (.112 + .095 * s) * t - .012 * t * s * Math.sin(a * 11)) * .8, 9); d = smin(d, F.torso(x, y, z) - .009 * t, .03); d = smax(d, y - 1.0 * q, .006); return smax(d, .6 * q - y, .008); },
  };
  return { top: tops[top], bottom: top === 'dress' ? null : bottoms[bottom], skirt: top !== 'dress' && bottom === 'skirt', dress: top === 'dress', shirt: top === 'suit' ? (x, y, z) => { let d = F.torso(x, y, z) - .009 * t; d = Math.max(d, 1.05 * q - y, -z + .01, Math.abs(x) - .1 * t); return smax(smin(d, sdE(x, y - 1.435 * q, z, .066 * t, .026 * t, .064 * t), .01), -sdE(x, y - 1.5 * q, z - .02, .05 * t, .07 * t, .056 * t), .005); } : null };
}
const BONES = ['root', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
function skin(g, P, mode) {
  const p = g.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4), { q, t } = P;
  const segs = [['root', 0, .9 * q, 0, .97 * q, .12 * t], ['spine', 0, 1.0 * q, 0, 1.14 * q, .11 * t], ['chest', 0, 1.2 * q, 0, 1.36 * q, .125 * t], ['neck', 0, 1.43 * q, 0, 1.6 * q, .05 * t]];
  const side = s => [['arm' + s, P.shx, P.shy, P.el[0], P.el[1], .046 * t], ['fore' + s, P.el[0], P.el[1], P.wr[0], P.wr[1], .034 * t], ['leg' + s, P.hx, P.hip, .09 * P.w, P.knee, .075 * t], ['shin' + s, .09 * P.w, P.knee, .094 * P.w, P.ank, .046 * t]];
  const L = side('L'), Rr = side('R'), bl = .06 * t;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let W = [];
    if (mode === 'skirt' && y < 1.0 * q) { const s = sstep(1.0 * q, .8 * q, y), l = sstep(-.09 * P.w, .09 * P.w, x); W = [[BI.root, 1 - s], [BI.legL, s * l], [BI.legR, s * (1 - l)]]; }
    else {
      const c = [...segs, ...(x > 0 ? L : Rr)].map(([b, ax, ay, bx, by, r]) => [BI[b], sdC(Math.abs(x), y, z, ax, ay, 0, bx, by, 0, r)]);
      // keep the side of the chest from following the arm, and the other way round
      const ax = Math.abs(x), xm = (P.shx + (P.shy - y) * Math.tan(APOSE) - .05 * t + .13 * t) / 2 + .012 * t, below = sstep(P.shy - .035 * q, P.shy - .085 * q, y), arm = sstep(xm - .018 * t, xm + .018 * t, ax);
      const fa = lerp(1, arm, below), ft = lerp(1, 1 - arm, below), isArm = b => (b >= BI.armL && b <= BI.handR);
      for (const e of c) e[2] = isArm(e[0]) ? fa : ft;
      const m = Math.min(...c.filter(e => e[2] > .4).map(e => e[1])); W = c.map(([b, d, f]) => [b, Math.max(0, 1 - (d - m) / bl) ** 2 * f]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    }
    const s = W.reduce((a, e) => a + e[1], 0) || 1; W.forEach(([b, v], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = v / s; });
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
}
/** moves a rigid part into bind space with full weight on one bone, then joins the lot */
function joinRigid(parts) {
  const p = [], n = [], ix = [], si = [], sw = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [g, M, b] of parts) {
    const o = p.length / 3, a = g.attributes, flip = M.determinant() < 0; nm.getNormalMatrix(M);
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(M); p.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); n.push(v.x, v.y, v.z);
      if (b === null) for (let k = 0; k < 4; k++) { si.push(a.skinIndex.array[i * 4 + k]); sw.push(a.skinWeight.array[i * 4 + k]); } else { si.push(b, 0, 0, 0); sw.push(1, 0, 0, 0); }
    }
    const I = g.index.array; for (let i = 0; i < I.length; i += 3) ix.push(o + I[i], o + I[i + (flip ? 2 : 1)], o + I[i + (flip ? 1 : 2)]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(ix); return g;
}
const handGeo = () => geo('hand', () => meshSDF((x, y, z) => {
  let d = sdC(x, y, z, 0, .02, 0, 0, -.02, 0, .0255, .024); d = smin(d, sdE(x, y + .048, z, .0155, .046, .036), .022);
  for (let i = 0; i < 4; i++) { const Z = -.0265 + i * .0178, l = [.8, .95, 1, .9][i]; d = smin(d, smin(sdC(x, y, z, 0, -.078, Z, -.004, -.078 - .026 * l, Z, .0089, .0083), sdC(x, y, z, -.004, -.078 - .026 * l, Z, -.015, -.078 - .05 * l, Z, .0083, .007), .004), .005); }
  return smin(d, smin(sdC(x, y, z, 0, -.022, .02, -.006, -.052, .044, .0125, .0095), sdC(x, y, z, -.006, -.052, .044, -.012, -.077, .05, .0095, .008), .005), .012);
}, [-.045, -.15, -.055], [.045, .05, .075], .0052));
const shoeF = (x, y, z) => { let d = sdC(x, y, z, 0, -.045, -.035, 0, -.055, .1, .037, .033); d = smin(d, sdE(x, y + .035, z - .02, .036, .045, .075), .03); d = smin(d, sdC(x, y, z, 0, .02, -.005, 0, -.04, -.01, .041, .042), .025); return d; };
const shoeGeo = () => geo('shoe', () => meshSDF((x, y, z) => smax(smax(shoeF(x, y, z), -.07 - y, .006), y - .025, .006), [-.07, -.1, -.1], [.07, .05, .17], .0075));
const soleGeo = () => geo('sole', () => meshSDF((x, y, z) => smax(smax(shoeF(x, y, z) - .005, -.086 - y, .005), y + .066, .004), [-.07, -.1, -.1], [.07, -.03, .17], .0065));

/* ---------- head ---------- */
function headF(l, b, thin) {
  const w = .94 + l.fw * .12, j = l.jaw, n = l.nose;
  return (x, y, z) => {
    const ax = Math.abs(x); let d = sdE(x, y - .022, z + .012, .079 * w, .094, .097);
    d = smin(d, sdE(x, y + .042 - .012 * b, z - .016, .062 * w * (.93 + .14 * j), .07, .068), .034);
    d = smin(d, sdS(x, y + .098 - .02 * b, z - .049, .0215 + .0085 * j), .044);
    d = smin(d, sdS(ax - .037 * w, y + .026, z - .05, .0255 + .009 * b), .036);
    d = smin(d, sdC(ax, y, z, 0, .036, .074, .046, .034, .054, .012), .022);
    d = smax(d, -sdE(ax - .0325, y - .007, z - .0945, .0262, .0198, .0205), .015);
    const nl = 1 - .45 * b; d = smin(d, sdC(x, y, z, 0, .02, .079, 0, -.021, .09 + (.006 + .012 * n) * nl, .0068, .0088 + .0045 * n * nl), .015);
    d = smin(d, sdS(ax - .0098, y + .0235, z - .0885, .0064 + .002 * n), .007);
    d = smin(d, sdE(x, y + .06, z - .068, .03, .022, .02), .025);
    let e = sdE(ax - .082 * w, y + .002, z + .006 + (ax - .08) * .5, .0105, .027, .0175); e = smax(e, -sdS(ax - .0945 * w, y - .001, z - .001, .0125), .006); d = smin(d, e, .009);
    return smin(d, sdC(x, y, z, 0, -.06, -.02, 0, -.17, -.027, .047 * thin, .049 * thin), .034);
  };
}
const HX = {
  scalp: (x, y, z, w, o) => sdE(x, y - .024, z + .014, .079 * w + o, .094 + o, .097 + o),
  face: (x, y, z, w, lift = 0) => sdE(x, y + .042 - lift, z - .092, .07 * w, .1, .078),
};
function hairF(style, l) {
  const w = .94 + l.fw * .12, gr = (x, y, z, k = 1) => .0014 * k * (Math.sin(Math.atan2(x, z + .02) * 30 + y * 26) + .6 * Math.sin(Math.atan2(x, z + .02) * 71 - y * 44));
  const cap = (x, y, z, o, lift, nape = -.07) => { let d = HX.scalp(x, y, z, w, o); d = smax(d, -HX.face(x, y, z, w, lift), .012); return smax(d, lerp(nape, -.012, sstep(-.045, .035, z)) - y, .012); };
  return {
    crop: (x, y, z) => cap(x, y, z, .0095, .004) + gr(x, y, z, .35),
    short: (x, y, z) => { let d = cap(x, y, z, .019, .004); d = smin(d, sdC(x, y, z, -.045, .094, .062, .05, .102, .052, .022, .019), .03); d = smin(d, sdC(x, y, z, .05, .1, .05, .072, .062, .035, .017, .008), .02); return d + gr(x, y, z); },
    spiky: (x, y, z) => { let d = cap(x, y, z, .013, .004); for (let i = 0; i < 22; i++) { const a = i * 2.399, r = Math.sqrt((i + .5) / 22), px = Math.sin(a) * r * .072, pz = Math.cos(a) * r * .078 - .012, py = .115 - r * r * .05, L = 1.55; d = smin(d, sdC(x, y, z, px, py - .015, pz, px * L, py + .04 - r * .012, pz * L + .012, .019, .003), .012); } return d + gr(x, y, z, .4); },
    curly: (x, y, z) => { let d = cap(x, y, z, .036, -.004, -.085); const q = 74; return d + .0085 * Math.sin(x * q + 1) * Math.sin(y * q) * Math.sin(z * q + 2) + .0045 * Math.sin(x * 150) * Math.sin(y * 150 + 1) * Math.sin(z * 150) - .003; },
    bob: (x, y, z) => { let d = HX.scalp(x, y, z, w, .02); d = smin(d, sdE(x, y + .04, z + .02, .098 * w, .085, .092), .03); d = smax(d, -HX.face(x, y, z, w, .002), .014); d = smax(d, -sdE(x, y + .1, z - .05, .062, .09, .1), .012); d = smax(d, -.112 - y - z * .15, .01); return d + gr(x, y, z); },
    long: (x, y, z) => { let d = HX.scalp(x, y, z, w, .02); const k = sstep(-.05, -.3, y); d = smin(d, sdC(Math.abs(x) * .78, y, (z + .042) * 1.2, 0, .0, 0, 0, -.24, -.012, .083 * w, .066), .035); d = smax(d, -HX.face(x, y, z, w, .002), .014); d = smax(d, -sdE(x, y + .13, z - .045, .064 - k * .01, .15, .084), .014); return d + gr(x, y, z, 1.1); },
    ponytail: (x, y, z) => { let d = cap(x, y, z, .0135, 0, -.075); d = smin(d, sdS(x, y - .05, z + .125, .022), .012); d = smin(d, sdC(x, y, z, 0, .05, -.135, .01, -.04, -.175, .026, .032), .015); d = smin(d, sdC(x, y, z, .01, -.04, -.175, .0, -.17, -.145, .032, .008), .03); return d + gr(x, y, z, .8); },
    bun: (x, y, z) => { let d = cap(x, y, z, .0135, 0, -.075); const bx = x, by = y - .118, bz = z + .072; return smin(d, sdE(bx, by, bz, .043, .038, .043) + .003 * Math.sin(Math.atan2(bx, bz) * 3 + by * 160), .012) + gr(x, y, z, .7); },
    braids: (x, y, z) => { let d = cap(x, y, z, .015, 0, -.07); const ax = Math.abs(x); for (let i = 0; i < 9; i++) d = smin(d, sdE(ax - .084 - Math.sin(i * 1.1) * .003 + (i % 2) * .005, y + .035 + i * .021, z + .012 - i * .003, .0185 - i * .0009, .0165, .0185 - i * .0009), .006); return Math.max(d, -1) + gr(x, y, z, .7); },
  }[style];
}
const headKey = (l, age) => ['h', l.fw.toFixed(2), l.jaw.toFixed(2), l.nose.toFixed(2), PROP[age][3]].join();
const headGeo = (l, age) => geo(headKey(l, age), () => meshSDF(headF(l, PROP[age][3], PROP[age][1] / PROP[age][2] * 1.1), [-.12, -.17, -.13], [.12, .14, .13], .0058));
const hairGeo = (l, age) => l.hair === 'bald' ? null : geo('hair' + l.hair + l.fw.toFixed(2), () => meshSDF(hairF(l.hair, l), [-.15, l.hair === 'long' ? -.33 : l.hair === 'braids' || l.hair === 'ponytail' ? -.25 : -.15, -.23], [.15, .2, .15], .0075));
let eyeGeo; const eyeMats = {};
function eyeMat(ci) {
  return eyeMats[ci] || (eyeMats[ci] = stdMat({ roughness: .06, map: canvasTex(256, 256, (x, w) => {
    x.fillStyle = '#fbf8f4'; x.fillRect(0, 0, w, w); const c = [128, 128], R0 = 60; const g = x.createRadialGradient(...c, 8, ...c, R0);
    g.addColorStop(0, EYEC[ci]); g.addColorStop(.6, EYEC[ci]); g.addColorStop(1, '#17120f'); x.fillStyle = g; x.beginPath(); x.arc(...c, R0, 0, 7); x.fill();
    for (let i = 0; i < 70; i++) { x.strokeStyle = i % 2 ? 'rgba(255,240,210,.3)' : 'rgba(0,0,0,.22)'; x.lineWidth = 1.6; const a = i / 70 * 6.283; x.beginPath(); x.moveTo(128 + Math.cos(a) * 25, 128 + Math.sin(a) * 25); x.lineTo(128 + Math.cos(a) * 50, 128 + Math.sin(a) * 50); x.stroke(); }
    x.fillStyle = '#080606'; x.beginPath(); x.arc(...c, 27, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(146, 106, 10, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(112, 148, 6, 0, 7); x.fill();
  }) }, { snow: false }));
}
const charMats = {};
const skinMat = (c, head) => charMats['s' + c + head] || (charMats['s' + c + head] = stdMat({ color: c }, { kind: 'skin', snow: false, color: head ? 'float bl=smoothstep(.034,.004,distance(vec3(abs(vG.x),vG.yz),vec3(.045,-.034,.066)))+.6*smoothstep(.014,.002,distance(vG,vec3(0.,-.022,.1))); diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.74,.7),bl*.55); float es=smoothstep(.026,.012,distance(vec3(abs(vG.x),vG.yz),vec3(.0325,.007,.078))); diffuseColor.rgb*=1.-.22*es;' : '' }));
const hairMat = c => charMats['h' + c] || (charMats['h' + c] = stdMat({ color: c }, { kind: 'hair', snow: .25 }));
const clothMat = c => charMats['c' + c] || (charMats['c' + c] = stdMat({ color: c }, { kind: 'cloth', snow: .15 }));
const softMat = (c, r = .5) => charMats['p' + c + r] || (charMats['p' + c + r] = stdMat({ color: c, roughness: r }, { snow: false }));
const lipMat = () => charMats.lip || (charMats.lip = stdMat({ vertexColors: true, roughness: .38 }, { snow: false }));

/** clothes that change by themselves: swimwear in the water, pyjamas in bed */
const OUTFIT = { swim: { top: 'tee', bottom: 'shorts' }, pj: { top: 'long sleeve', bottom: 'trousers' } };
const outfitMat = k => charMats['o' + k] || (charMats['o' + k] = k === 'swim' ? stdMat({ color: '#f3ede0' }, { kind: 'cloth', snow: false, color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.12,.27),step(.5,fract(vG.y*10.)));' }) : stdMat({ color: '#a9c8e6' }, { kind: 'cloth', snow: false, color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92),step(.78,fract(vG.x*24.)));' }));
/** builds the full figure for a person's look; returned rig is animated by animate() */
function buildRig(l, age, g) {
  const P = proportions(age, g), F = bodyFns(P), id = 'x', key = [age, g === 'f' && P.f, l.top, l.top === 'dress' ? '' : l.bottom].join();
  const T = little({ age }) && l.top !== 'dress' ? { ...l, top: l.top === 'suit' ? 'hoodie' : l.top, bottom: l.bottom === 'skirt' ? 'shorts' : l.bottom } : l;
  const K = clothFns(P, F, T.top, T.bottom), q = P.q, X = P.wr[0] + .05, hh = .0135 * Math.max(.62, P.t), lo = [-X, .05 * q, -.26 * P.t - .02], hi = [X, 1.62 * q, .24 * P.t + .02];
  const G0 = new THREE.Matrix4();
  const body = geo('body' + key, () => {
    const f = (x, y, z) => smin(smin(smin(F.torso(x, y, z), F.arm(x, y, z), .032 * P.t), F.leg(x, y, z), .03 * P.t), F.neck(x, y, z), .05 * P.t);
    const hide = (x, y, z) => K.top(x, y, z) < -.007 || (K.bottom && K.bottom(x, y, z) < -.007);
    const m = skin(meshSDF(f, lo, hi, hh, hide), P), hand = handGeo(), s = P.t, parts = [[m, G0, null]];
    for (const [sx, b] of [[1, BI.handL], [-1, BI.handR]]) parts.push([hand, new THREE.Matrix4().makeTranslation(sx * P.wr[0], P.wr[1], 0).multiply(new THREE.Matrix4().makeRotationZ(sx * APOSE)).multiply(new THREE.Matrix4().makeScale(s * sx, s, s)), b]);
    return joinRigid(parts);
  });
  const top = geo('top' + key, () => skin(meshSDF(K.top, [lo[0], .4 * q, lo[2] - .03], hi, hh), P, K.dress ? 'skirt' : ''));
  const bot = K.bottom && geo('bot' + key, () => skin(meshSDF(K.bottom, [-.32 * P.t, .05 * q, lo[2]], [.32 * P.t, 1.05 * q, hi[2]], hh), P, K.skirt ? 'skirt' : ''));
  const shirt = K.shirt && geo('shirt' + key, () => skin(meshSDF(K.shirt, [-.15, 1 * q, -.1], [.15, 1.55 * q, .2], .009), P));
  const feet = (n, G) => geo(n + key, () => joinRigid([[G, new THREE.Matrix4().makeTranslation(.094 * P.w, P.ank, 0).multiply(new THREE.Matrix4().makeRotationY(.12)).multiply(new THREE.Matrix4().makeScale(P.t, P.ank / .086, P.t)), BI.footL], [G, new THREE.Matrix4().makeTranslation(-.094 * P.w, P.ank, 0).multiply(new THREE.Matrix4().makeRotationY(-.12)).multiply(new THREE.Matrix4().makeScale(-P.t, P.ank / .086, P.t)), BI.footR]]));

  const root = new THREE.Group(), bodyG = new THREE.Group(); root.add(bodyG);
  const b = {}; BONES.forEach(n => { b[n] = new THREE.Bone(); b[n].name = n; });
  const link = (p, c, x, y, z = 0) => { b[c].position.set(x, y, z); p.add(b[c]); };
  link(bodyG, 'root', 0, P.hip); link(b.root, 'spine', 0, P.waist - .06 * q - P.hip); link(b.spine, 'chest', 0, P.chest - P.waist + .06 * q); link(b.chest, 'neck', 0, P.neck - P.chest); link(b.neck, 'head', 0, P.head - P.neck);
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    link(b.chest, 'arm' + k, s * P.shx, P.shy - P.chest); b['arm' + k].rotation.z = s * APOSE; link(b['arm' + k], 'fore' + k, 0, -P.a); link(b['fore' + k], 'hand' + k, 0, -P.fo);
    link(b.root, 'leg' + k, s * P.hx, 0); link(b['leg' + k], 'shin' + k, s * (.09 * P.w - P.hx), P.knee - P.hip); link(b['shin' + k], 'foot' + k, s * .004 * P.w, P.ank - P.knee);
  }
  bodyG.updateMatrixWorld(true);
  const sk = new THREE.Skeleton(BONES.map(n => b[n]));
  const add = (g, m) => { if (!g) return; const s = new THREE.SkinnedMesh(g, m); s.bind(sk, G0); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; bodyG.add(s); return s; };
  const sc = SKINS[l.skin];
  add(body, skinMat(sc, false)); add(top, l.outfit ? outfitMat(l.outfit) : clothMat(CLOTH[l.topc])); add(bot, l.outfit ? outfitMat(l.outfit) : clothMat(CLOTH[l.botc])); add(shirt, softMat('#f4f1ea', .8));
  add(feet('shoe', shoeGeo()), softMat(l.outfit ? sc : CLOTH[l.shoe ?? 11], l.outfit ? .55 : .42)); add(feet('sole', soleGeo()), softMat(l.outfit ? sc : '#efe9dc', .7));

  const H = new THREE.Group(); H.position.set(0, .085 * P.hs, .022 * P.hs); H.scale.setScalar(P.hs); b.head.add(H);
  const hm = new THREE.Mesh(headGeo(l, age), skinMat(sc, true)); hm.castShadow = hm.receiveShadow = true; H.add(hm);
  const hg = hairGeo(l, age), babyHair = age === 'baby' && !hg; if (hg) { const h = new THREE.Mesh(age === 'baby' ? geo('babyhair', () => meshSDF(hairF('crop', { fw: .5 }), [-.13, -.12, -.13], [.13, .15, .13], .008)) : hg, hairMat(HAIRC[l.hairc])); h.castShadow = h.receiveShadow = true; H.add(h); }
  const es = 1 + .22 * P.b, er = .0208 * es, eyes = [], lids = [], brows = [];
  if (!eyeGeo) { eyeGeo = new THREE.SphereGeometry(1, 24, 18); const p = eyeGeo.attributes.position, u = eyeGeo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getZ(i) > 0 ? .5 + p.getX(i) * .42 : 0, p.getZ(i) > 0 ? .5 + p.getY(i) * .42 : 0); }
  const lidG = geo('lid', () => new THREE.SphereGeometry(1.09, 20, 10, 0, Math.PI * 2, 0, Math.PI * .5)), lashG = geo('lash', () => { const g = new THREE.TorusGeometry(1.1, .085, 6, 20, Math.PI * .86); g.rotateX(Math.PI / 2); g.rotateY(-Math.PI * .07); return g; });
  const browG = geo('brow', () => { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.0165, -.0015, .003), new THREE.Vector3(.002, .0065, .0045), new THREE.Vector3(.0195, -.002, -.0065)), t = new THREE.TubeGeometry(c, 12, .0027, 7), p = t.attributes.position; return t; });
  for (const s of [1, -1]) {
    const e = new THREE.Group(); e.position.set(s * .0328, .0065, .0602 - .003 * P.b); H.add(e);
    const ball = new THREE.Mesh(eyeGeo, eyeMat(l.eyes)); ball.scale.setScalar(er); e.add(ball); eyes.push(ball);
    const lid = new THREE.Group(); lid.scale.setScalar(er); const lm = new THREE.Mesh(lidG, skinMat(sc, false)); lid.add(lm); const la = new THREE.Mesh(lashG, softMat('#1c1412', .6)); la.scale.set(1, g === 'f' ? 1.5 : .8, 1.04); la.rotation.y = Math.PI; la.position.y = .01; lid.add(la); la.rotation.set(0, Math.PI, 0); e.add(lid); lids.push(lid);
    const low = new THREE.Mesh(lidG, skinMat(sc, false)); low.scale.setScalar(er * .985); low.rotation.x = Math.PI + .95; e.add(low);
    const br = new THREE.Mesh(browG, softMat(l.hairc === 7 && age !== 'elder' ? '#5b5350' : shade(HAIRC[l.hairc], .72).split(':')[1], .8)); br.position.set(s * .0335, .0395 + .0035 * P.b, .0808); br.scale.set(s * (1 - .25 * P.b), 1 - .3 * P.b, 1); H.add(br); brows.push(br);
  }
  const my = -.0605 + .008 * P.b, ms = 1 - .28 * P.b, hf = headF(l, P.b, 1), zAt = (x, y) => { let z = .13; for (let i = 0; i < 24; i++) { const d = hf(x, y, z); if (d < .0004) break; z -= d * .9; } return z; };
  const zs = [.012, 0, -.012].map(dy => Array.from({ length: 13 }, (_, i) => (zAt((i / 6 - 1) * .026 * ms, my + dy * ms)) / ms));
  const mouth = makeMouth(sc, g === 'f' && P.f, zs); mouth.position.set(0, my, .0016); mouth.scale.setScalar(ms); H.add(mouth);
  if (l.glasses) { const gm = softMat('#2b2420', .25), gl = [1, -1].map(s => { const m = new THREE.Mesh(geo('rim', () => new THREE.TorusGeometry(.0245, .0016, 8, 32)), gm); m.position.set(s * .0325, .004, .0925); return m; }); const br = new THREE.Mesh(geo('gbr', () => new THREE.CylinderGeometry(.0014, .0014, .022, 6)), gm); br.rotation.z = Math.PI / 2; br.position.set(0, .008, .094); H.add(...gl, br);[1, -1].forEach(s => { const a = new THREE.Mesh(geo('garm', () => new THREE.CylinderGeometry(.0014, .0014, .085, 6)), gm); a.rotation.x = Math.PI / 2; a.position.set(s * .064, .008, .05); a.rotation.z = s * -.28; H.add(a); }); }
  const cur = {}; BONES.forEach(n => cur[n] = [0, 0, n === 'armL' ? .1 : n === 'armR' ? -.1 : 0]);
  return { g: root, body: bodyG, b, P, H, eyes, lids, brows, mouth, cur, y: 0, lay: 0, props: {}, blink: rnd(4), look: [0, 0], face: { s: .3, o: 0, b: 0 }, fNow: { s: .3, o: 0, b: 0 } };
}
/* mouth: a small deforming strip, updated only when the expression changes */
function makeMouth(sc, f, zs) {
  const N = 13, rows = 9, g = new THREE.BufferGeometry(), c = [], n = [], ix = [];
  const s = new THREE.Color(sc), lip = s.clone().lerp(new THREE.Color(f ? '#c23a4e' : '#a84a45'), f ? .52 : .34), up = lip.clone().multiplyScalar(.84), dark = new THREE.Color('#3a0f12'), teeth = new THREE.Color('#fffaf2');
  const cols = [up, up, up, teeth, dark, dark, lip, lip, lip], nor = [[0, .7, .7], [0, .1, 1], [0, -.6, .8], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, .6, .8], [0, 0, 1], [0, -.7, .7]];
  for (let r = 0; r < rows; r++) for (let i = 0; i < N; i++) { const q = cols[r]; c.push(q.r, q.g, q.b); n.push(...nor[r]); }
  for (let r = 0; r < rows - 1; r++) for (let i = 0; i < N - 1; i++) { const a = r * N + i; ix.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * rows * 3), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, lipMat()); m.frustumCulled = false; m.userData = { N, f, zs }; shapeMouth(m, .3, 0); return m;
}
function shapeMouth(m, s, o) {
  const { N, f, zs } = m.userData, zAt = (x, y) => { const u = clamp((x / .026 + 1) * 6, 0, 11.99), i = u | 0, a = u - i, v = clamp(y / .012, -1, 1), z = r => lerp(zs[r][i], zs[r][i + 1], a); return lerp(z(1), v > 0 ? z(0) : z(2), abs(v)); }, p = m.geometry.attributes.position, W = .0215 * (1 + .22 * Math.max(0, s) - .28 * o), hU = f ? .0062 : .0048, hL = f ? .0074 : .006;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, k = Math.pow(Math.max(0, 1 - u * u), .6), x = u * W, y0 = s * .0075 * (u * u - .35), bow = 1 + .28 * (Math.cos(u * 9) - 1) * Math.exp(-u * u * 6), op = o * .0125 * k;
    const R0 = [[y0 + hU * k * bow + op * .4, .0004], [y0 + hU * .55 * k + op * .4, .0034 * k], [y0 + .0004 * k + op * .4, .0016 * k], [y0 + .0003 * k + op * .38, -.001], [y0 + op * .12, -.0016], [y0 - op * .6, -.002], [y0 - .0004 * k - op * .75, .0014 * k], [y0 - hL * .55 * k - op * .75, .0038 * k], [y0 - hL * k - op * .75, .0002]];
    R0.forEach(([y, z], r) => p.setXYZ(r * N + i, x, y, zAt(x, y) + z + .0016));
  }
  p.needsUpdate = true;
}

/* ---------- held things ---------- */
const PROPS = {
  book: () => { const g = G3(rot(B(.13, .19, .012, 'paint:#e8604c', .066, 0, 0), 0, -.35), rot(B(.13, .19, .012, 'paint:#e8604c', -.066, 0, 0), 0, .35), rot(B(.12, .18, .012, '#fffaf0', .062, .005, .012), 0, -.35), rot(B(.12, .18, .012, '#fffaf0', -.062, .005, .012), 0, .35)); g.rotation.set(-.5, Math.PI, 0); return [g, 'both', [0, -.05, .1]]; },
  plate: () => [G3(Lt([[0, 0], [.07, 0], [.11, .012], [.11, .016], [.07, .006], [0, .006]], 'cer:#ffffff'), Q(.09, .04, .07, 'stone:#a9713f', -.02, .008, .01), S(.022, 'leaf:#6bbf73', .045, .018, -.02), S(.02, 'leaf:#6bbf73', .05, .018, .015), S(.018, 'plas:#e8604c', .02, .02, -.045)), 'L', [0, -.1, .06]],
  cup: () => [Lt([[0, 0], [.028, 0], [.035, .08], [.031, .08], [.025, .008], [0, .008]], 'cer:#4aa3d8'), 'R', [0, -.12, .02]],
  pan: () => [G3(C(.1, .03, INK, 0, 0, .16), B(.02, .015, .16, INK, 0, .01, .02), S(.05, 'plas:#f5d35e', 0, .035, .16, 1, .3, 1)), 'R', [0, -.09, 0]],
  brush: () => [G3(C(.004, .2, WOOD, 0, 0, 0), C(.007, .03, 'fab:#4aa3d8', 0, .2, 0, .002)), 'R', [0, -.1, .02], [1.2, 0, 0]],
  phone: () => [R(.045, .17, .035, 'plas:#e8604c', 0, 0, 0, .015), 'R', [-.02, -.15, 0]],
  broom: () => [G3(C(.009, 1.05, WOOD, 0, -.7, 0), R(.24, .12, .05, 'fab:#d9b25e', 0, -.8, 0, .02)), 'R', [0, -.08, 0]],
  wrench: () => [G3(B(.018, .16, .012, STEEL, 0, -.05, 0), C(.024, .012, STEEL, 0, .1, 0)), 'R', [0, -.1, .02], [1, 0, 0]],
  bottle: () => [G3(C(.025, .1, 'cer:#ffffff', 0, 0, 0, .022), S(.014, 'plas:#f2b84b', 0, .11, 0)), 'R', [0, -.11, .02], [1.8, 0, 0]],
  rose: () => [G3(C(.004, .24, 'leaf:#4c8a4a', 0, 0, 0), S(.028, 'fab:#d9364f', 0, .25, 0), leaves(6, [[0, .12, 0, .03, .05, .03]], .05, 'leaf:#4c8a4a')), 'R', [0, -.1, .03], [.6, 0, 0]],
  toy: () => [G3(S(.04, 'fab:#a9713f', 0, 0, 0), S(.03, 'fab:#a9713f', 0, .055, 0), S(.012, 'fab:#a9713f', -.022, .08, 0), S(.012, 'fab:#a9713f', .022, .08, 0)), 'R', [0, -.11, .02]],
};
const propCache = {};
function setProp(r, name) {
  if (r.propName === name) return; if (r.prop) { r.prop.parent.remove(r.prop); r.prop = null; } r.propName = name; if (!name) return;
  const [m, hand, pos, ro] = PROPS[name](); const g = new THREE.Group(); g.add(m); if (ro) m.rotation.set(...ro); const bk = propCache[name] || (propCache[name] = bake(g)); const c = bk.clone(); c.position.set(...pos);
  if (hand === 'both') { c.position.set(0, .02, .27); r.b.chest.add(c); } else r.b['hand' + hand].add(c); r.prop = c;
}

/* ---------- animation ---------- */
const T0 = {}; BONES.forEach(n => T0[n] = [0, 0, 0]);
const sin = Math.sin, cos = Math.cos, abs = Math.abs;
const sitLegs = T => { T.legL[0] = T.legR[0] = -1.48; T.shinL[0] = T.shinR[0] = 1.42; T.legL[2] = .1; T.legR[2] = -.1; };
const POSE = {
  idle(T, t, r) { const s = sin(t * .6 + r.blink * 9); T.root[2] = s * .018; T.chest[2] = -s * .02; T.head[1] = sin(t * .37 + r.blink * 5) * .22; T.armL[0] = sin(t * .9) * .03; T.armR[0] = -sin(t * .8) * .03; T.foreL[0] = -.18; T.foreR[0] = -.2; },
  walk(T, t, r, w) { const p = r.phase, s = sin(p), c = cos(p); T.legL[0] = -s * .52; T.legR[0] = s * .52; T.shinL[0] = Math.max(0, -c) * .95 + .08; T.shinR[0] = Math.max(0, c) * .95 + .08; T.footL[0] = -s * .16; T.footR[0] = s * .16; T.armL[0] = s * .45; T.armR[0] = -s * .45; T.foreL[0] = -.35 - Math.max(0, -s) * .25; T.foreR[0] = -.35 - Math.max(0, s) * .25; T.root[1] = -s * .06; T.chest[1] = s * .1; T.chest[0] = .04; T.root[2] = c * .025; r.bob = abs(c) * .022 * r.P.q - .012; },
  run(T, t, r) { const p = t * 10, s = sin(p), c = cos(p); T.legL[0] = -s * .85 - .15; T.legR[0] = s * .85 - .15; T.shinL[0] = Math.max(0, -c) * 1.5 + .2; T.shinR[0] = Math.max(0, c) * 1.5 + .2; T.armL[0] = s * .8; T.armR[0] = -s * .8; T.foreL[0] = T.foreR[0] = -1.5; T.chest[0] = .14; r.bob = abs(c) * .06 - .02; },
  sit(T, t, r) { sitLegs(T); T.chest[0] = .02 + sin(t * .9) * .01; T.armL[0] = T.armR[0] = -.42; T.foreL[0] = T.foreR[0] = -.75; T.armL[2] = .06; T.armR[2] = -.06; T.head[1] = sin(t * .3 + r.blink) * .2; },
  sittalk(T, t, r) { POSE.sit(T, t, r); T.armR[0] = -.7 + sin(t * 3) * .15; T.foreR[0] = -1.2 + sin(t * 4.3) * .3; T.head[0] = sin(t * 2.3) * .06; },
  type(T, t, r) { POSE.sit(T, t, r); T.armL[0] = T.armR[0] = -.62; T.foreL[0] = -1.02 + sin(t * 17) * .04; T.foreR[0] = -1.02 + sin(t * 15 + 1) * .04; T.head[1] = sin(t * .5) * .06; T.head[0] = .05; },
  piano(T, t, r) { POSE.sit(T, t, r); T.armL[0] = T.armR[0] = -.7; T.foreL[0] = -.95 + sin(t * 9) * .06; T.foreR[0] = -.95 + sin(t * 11) * .06; T.armL[2] = .14 + sin(t * 1.3) * .1; T.armR[2] = -.14 + sin(t * 1.1) * .1; T.chest[2] = sin(t * 1.2) * .05; T.head[0] = .12 + sin(t * 2.4) * .06; },
  think(T, t, r) { POSE.sit(T, t, r); T.armR[0] = -.95; T.foreR[0] = -2.15; T.armR[2] = .22; T.head[0] = .16; T.chest[0] = .14; },
  siteat(T, t, r) { POSE.sit(T, t, r); T.armL[0] = -.55; T.foreL[0] = -1.05; const e = Math.max(0, sin(t * 2.2)); T.armR[0] = -.55 - e * .45; T.foreR[0] = -1 - e * 1.1; T.armR[2] = -.02 + e * .2; T.head[0] = .1 + e * .1; },
  eat(T, t, r) { T.armL[0] = -.5; T.foreL[0] = -1.15; const e = Math.max(0, sin(t * 2.2)); T.armR[0] = -.4 - e * .5; T.foreR[0] = -1.1 - e; T.armR[2] = e * .2; T.head[0] = .12; },
  sleep(T, t) { T.chest[0] = sin(t * 1.3) * .025; T.armL[2] = .2; T.armR[2] = -.2; T.foreL[0] = -.5; T.head[1] = .35; T.legL[2] = .05; T.legR[2] = -.05; },
  baby(T, t) { T.armL[0] = -.7 + sin(t * 2.1) * .4; T.armR[0] = -.7 + sin(t * 1.7) * .4; T.armL[2] = .5; T.armR[2] = -.5; T.legL[0] = -.8 + sin(t * 2.5) * .3; T.legR[0] = -.8 - sin(t * 2.2) * .3; T.shinL[0] = T.shinR[0] = .8; T.head[1] = sin(t * .7) * .4; },
  bath(T, t, r) { T.chest[0] = -.38; T.spine[0] = -.2; T.head[0] = .3; T.legL[0] = T.legR[0] = -1.35; T.shinL[0] = T.shinR[0] = .25; T.armL[2] = .8; T.armR[2] = -.8; T.foreL[0] = T.foreR[0] = -.3; T.head[2] = sin(t * .5) * .1; },
  soak(T, t, r) { sitLegs(T); T.armL[2] = 1.05; T.armR[2] = -1.05; T.foreL[0] = T.foreR[0] = -.4; T.head[0] = -.12; T.head[1] = sin(t * .4) * .25; },
  shower(T, t) { T.armL[0] = T.armR[0] = -2.5; T.foreL[0] = -1.4 + sin(t * 7) * .2; T.foreR[0] = -1.4 - sin(t * 7) * .2; T.armL[2] = -.15; T.armR[2] = .15; T.head[0] = -.15; T.root[1] = sin(t * .8) * .3; },
  talk(T, t, r) { POSE.idle(T, t, r); const a = sin(t * 2.6), b = sin(t * 1.9 + 1); T.armR[0] = -.45 + a * .25; T.foreR[0] = -1.15 + b * .4; T.armR[2] = -.2; T.armL[0] = -.3 - b * .2; T.foreL[0] = -1 + a * .3; T.armL[2] = .18; T.head[0] = sin(t * 3.1) * .07; T.head[1] = 0; T.head[2] = a * .05; },
  listen(T, t, r) { POSE.idle(T, t, r); T.head[1] = 0; T.head[0] = Math.max(0, sin(t * 2.4)) * .12; T.foreL[0] = T.foreR[0] = -.3; },
  laugh(T, t) { T.chest[0] = .12 + sin(t * 11) * .05; T.head[0] = -.22 + sin(t * 11) * .05; T.armL[0] = T.armR[0] = -.35; T.foreL[0] = T.foreR[0] = -1.75; T.armL[2] = -.1; T.armR[2] = .1; },
  argue(T, t) { T.chest[0] = .12; T.armR[0] = -1.25 + sin(t * 8) * .16; T.foreR[0] = -.45; T.armL[2] = .55; T.foreL[0] = -1.4; T.foreL[2] = -.5; T.head[0] = sin(t * 7) * .06; T.head[2] = sin(t * 3) * .08; },
  hug(T, t) { T.armL[0] = T.armR[0] = -1.25; T.foreL[0] = T.foreR[0] = -.7; T.armL[2] = -.42; T.armR[2] = .42; T.chest[0] = .08; T.head[2] = .2; T.root[2] = sin(t * 1.6) * .03; },
  wave(T, t) { T.armR[2] = -2.5; T.foreR[2] = -.35 + sin(t * 9) * .45; T.head[2] = .08; },
  flirt(T, t, r) { POSE.idle(T, t, r); T.root[2] = .07; T.chest[2] = -.1; T.head[2] = .16; T.head[1] = 0; T.armR[0] = -.5; T.armR[2] = -.35; T.foreR[0] = -2.1; T.armL[2] = .5; T.foreL[2] = -1.1; },
  sing(T, t) { T.armL[2] = .9 + sin(t * 1.4) * .2; T.armR[0] = -.8; T.foreR[0] = -1.8; T.armR[2] = .2; T.head[0] = -.16; T.chest[2] = sin(t * 1.4) * .08; T.root[2] = sin(t * 1.4) * .04; },
  kneel(T, t, r) { T.legL[0] = -1.5; T.shinL[0] = 1.5; T.legR[0] = .12; T.shinR[0] = 1.6; T.armR[0] = -1.15; T.foreR[0] = -.7; T.armL[0] = -.9; T.foreL[0] = -.9; T.head[0] = -.3; r.drop = .4 * r.P.q; },
  crouch(T, t, r) { T.legL[0] = T.legR[0] = -1.75; T.shinL[0] = T.shinR[0] = 2.2; T.footL[0] = T.footR[0] = -.45; T.chest[0] = .35; T.spine[0] = .2; T.armL[0] = -.85 + sin(t * 3) * .15; T.armR[0] = -.9 + sin(t * 3.7) * .2; T.foreL[0] = T.foreR[0] = -.7; T.head[0] = -.1; r.drop = .53 * r.P.q; },
  cook(T, t) { T.armR[0] = -.7; T.foreR[0] = -.9 + sin(t * 6) * .12; T.armR[1] = sin(t * 6) * .2; T.armL[0] = -.45; T.foreL[0] = -1; T.head[0] = .28; T.chest[0] = .06; },
  scrub(T, t) { T.chest[0] = .3; T.spine[0] = .15; T.armR[0] = -1 + sin(t * 9) * .18; T.foreR[0] = -.5; T.armL[0] = -.7; T.foreL[0] = -.6; T.head[0] = .1; },
  sweep(T, t) { T.armR[0] = -.5; T.foreR[0] = -.7; T.armL[0] = -.7; T.foreL[0] = -.9; T.armL[2] = -.25; T.chest[1] = sin(t * 3.6) * .28; T.chest[0] = .12; T.head[0] = .25; },
  read(T, t) { T.armL[0] = T.armR[0] = -.62; T.foreL[0] = T.foreR[0] = -1.25; T.armL[2] = -.12; T.armR[2] = .12; T.head[0] = .32; T.head[1] = sin(t * .8) * .08; },
  sitread(T, t, r) { POSE.sit(T, t, r); T.armL[0] = T.armR[0] = -.62; T.foreL[0] = T.foreR[0] = -1.25; T.armL[2] = -.12; T.armR[2] = .12; T.head[0] = .3; },
  paint(T, t) { T.armR[0] = -1.25 + sin(t * 1.9) * .18; T.foreR[0] = -.65 + sin(t * 3.3) * .12; T.armR[1] = sin(t * 1.3) * .25; T.armL[0] = -.5; T.foreL[0] = -1.2; T.head[2] = sin(t * .5) * .12; },
  phone(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.55; T.foreR[0] = -2.35; T.armR[2] = -.25; T.head[2] = -.12; T.armL[0] = -.3 + sin(t * 2) * .2; T.foreL[0] = -1; },
  dance(T, t, r) { const p = t * 5.2 + r.blink, s = sin(p), c = cos(p * .5); T.root[1] = c * .35; T.root[2] = s * .1; T.chest[2] = -s * .16; T.armL[0] = -1.1 + s * .7; T.armR[0] = -1.1 - s * .7; T.armL[2] = .4; T.armR[2] = -.4; T.foreL[0] = T.foreR[0] = -1.3; T.legL[0] = -Math.max(0, s) * .5; T.shinL[0] = Math.max(0, s) * .9; T.legR[0] = -Math.max(0, -s) * .5; T.shinR[0] = Math.max(0, -s) * .9; T.head[0] = abs(s) * .12; r.bob = abs(s) * .03 - .02; },
  speech(T, t) { T.armR[0] = -.9 + sin(t * 2.2) * .5; T.foreR[0] = -.8; T.armR[2] = -.35; T.armL[0] = -.6 - sin(t * 1.7) * .4; T.foreL[0] = -.9; T.armL[2] = .35; T.head[0] = -.06; T.chest[0] = -.05; },
  star(T, t) { T.chest[0] = .28; T.head[0] = .05; T.armR[0] = -1.1; T.foreR[0] = -1.1; T.armL[0] = -.6; T.foreL[0] = -.9; },
  cheer(T, t, r) { const s = abs(sin(t * 7)); T.armL[2] = 2.6; T.armR[2] = -2.6; T.foreL[2] = .2 * s; T.head[0] = -.15; T.legL[0] = T.legR[0] = -.25 * (1 - s); T.shinL[0] = T.shinR[0] = .5 * (1 - s); r.bob = s * .13 - .04; },
  flail(T, t) { T.armL[2] = 2 + sin(t * 13) * .5; T.armR[2] = -2 + sin(t * 11) * .5; T.foreL[0] = -.5; T.foreR[0] = -.5; T.head[2] = sin(t * 9) * .15; T.chest[2] = sin(t * 7) * .1; T.legL[0] = sin(t * 12) * .25; T.legR[0] = -sin(t * 12) * .25; },
  cry(T, t) { T.chest[0] = .3; T.head[0] = .35; T.armL[0] = T.armR[0] = -.8; T.foreL[0] = T.foreR[0] = -2.1; T.armL[2] = -.2; T.armR[2] = .2; T.chest[2] = sin(t * 9) * .02; },
  hold(T, t) { T.armL[0] = -.55; T.armR[0] = -.7; T.foreL[0] = T.foreR[0] = -1.45; T.armL[2] = -.15; T.armR[2] = .15; T.head[0] = .3; T.root[1] = sin(t * 1.6) * .18; T.root[2] = sin(t * 1.6) * .04; },
  carry(T, t, r) { POSE.walk(T, t, r); T.armL[0] = -.4; T.foreL[0] = -1.2; },
  hungry(T, t, r) { POSE.idle(T, t, r); T.armL[0] = T.armR[0] = -.25; T.foreL[0] = T.foreR[0] = -1.6; T.armL[2] = -.15; T.armR[2] = .15; T.chest[0] = .22; T.head[0] = .1; },
  desperate(T, t, r) { T.legL[2] = -.12; T.legR[2] = .12; T.shinL[0] = T.shinR[0] = .3; T.legL[0] = T.legR[0] = -.2; T.armL[0] = T.armR[0] = -.45; T.foreL[0] = T.foreR[0] = -.7; T.armL[2] = -.3; T.armR[2] = .3; T.root[2] = sin(t * 8) * .06; T.chest[0] = .2; },
  tired(T, t, r) { T.chest[0] = .22; T.head[0] = .4 + sin(t * .8) * .1; T.armL[0] = T.armR[0] = -.1; T.root[2] = sin(t * .7) * .05; },
};
const LIE = { sleep: 1, baby: 1 }, SIT = { sit: 1, sittalk: 1, type: 1, piano: 1, think: 1, siteat: 1, sitread: 1, soak: 1, bath: 1 };
/** advance one figure: name = pose, y = height of the seat/bed/floor it is on */
function animate(r, name, t, dt, y = 0) {
  for (const n of BONES) { const a = T0[n]; a[0] = a[2] = a[1] = 0; } T0.armL[2] = .1; T0.armR[2] = -.1; r.bob = 0; r.drop = 0;
  (POSE[name] || POSE.idle)(T0, t, r);
  if (r.elder && !LIE[name]) { T0.chest[0] += .1; T0.head[0] -= .08; }
  const k = 1 - Math.exp(-dt * 11);
  for (const n of BONES) { const c = r.cur[n], a = T0[n], b = r.b[n]; for (let i = 0; i < 3; i++) c[i] += (a[i] - c[i]) * k; b.rotation.set(c[0], c[1], c[2]); }
  const P = r.P, lie = LIE[name] ? 1 : 0; r.lay += (lie - r.lay) * (1 - Math.exp(-dt * 7)); if (Math.abs(lie - r.lay) < .002) r.lay = lie;
  const ty = lie ? y + .04 : SIT[name] ? y - P.hip + .075 * P.t : y + r.bob - r.drop; r.y += (ty - r.y) * (1 - Math.exp(-dt * 12));
  r.body.position.y = r.y; r.body.rotation.x = -Math.PI / 2 * r.lay; r.body.position.z = r.lay * (P.tall - 1.62);
  // face
  r.blink -= dt; if (r.blink < 0) r.blink = rnd(1.6, 5); const bl = name === 'sleep' ? 1 : r.blink < .13 ? 1 : 0;
  for (const l of r.lids) l.rotation.x += ((bl ? 1.12 : -.3 + (r.face.tired || 0)) - l.rotation.x) * (1 - Math.exp(-dt * 34));
  if (chance(dt * .6)) r.look = [rnd(-.28, .28), rnd(-.12, .1)]; r.eyes.forEach(e => { e.rotation.y += (r.look[0] - e.rotation.y) * k; e.rotation.x += (-r.look[1] - e.rotation.x) * k; });
  const f = r.face, n = r.fNow, os = n.s, oo = n.o, kk = 1 - Math.exp(-dt * 12); n.s += (f.s - n.s) * kk; n.o += (f.o - n.o) * (1 - Math.exp(-dt * 26)); n.b += (f.b - n.b) * kk;
  if (abs(n.s - (r.ms ?? 9)) > .015 || abs(n.o - (r.mo ?? 9)) > .02) { shapeMouth(r.mouth, n.s, n.o); r.ms = n.s; r.mo = n.o; }
  r.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * n.b * -.32; b.position.y = .0365 + .003 * P.b + (n.b < 0 ? n.b * .003 : n.b * .002); });
}

/* ---------- a cat ---------- */
function buildCat(c) {
  const f = (x, y, z) => { const ax = abs(x); let d = sdC(x, y, z, 0, .2, -.12, 0, .21, .1, .068, .058); d = smin(d, sdS(x, y - .29, z - .17, .056), .05); d = smin(d, sdE(x, y - .275, z - .215, .026, .02, .022), .02); d = smin(d, sdC(ax, y, z, .03, .325, .165, .043, .372, .16, .02, .003), .012); return d; };
  const m = stdMat({ color: c }, { kind: 'cloth', color: 'diffuseColor.rgb*=.78+.4*smoothstep(-.2,.6,sin(vG.z*70.+sin(vG.y*30.)*1.5)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.92,.86),smoothstep(.17,.14,vG.y));' });
  const g = new THREE.Group(), add = (q, M = m, p = g) => { const o = new THREE.Mesh(q, M); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  add(geo('cat', () => meshSDF(f, [-.12, .08, -.24], [.12, .42, .28], .009)));
  const lg = geo('catleg', () => meshSDF((x, y, z) => smin(sdC(x, y, z, 0, 0, 0, 0, -.14, 0, .026, .016), sdE(x, y + .152, z - .008, .018, .013, .025), .01), [-.05, -.19, -.05], [.05, .05, .05], .008));
  const legs = [[.038, .1], [-.038, .1], [.04, -.12], [-.04, -.12]].map(([x, z]) => { const l = add(lg); l.position.set(x, .165, z); return l; });
  const tail = []; let par = g; for (let i = 0; i < 6; i++) { const t = add(geo('cattail', () => { const q = new THREE.SphereGeometry(.019, 10, 8); q.scale(1, 1, 2); return q; }), m, par); t.position.set(0, i ? 0 : .23, i ? -.045 : -.18); par = t; tail.push(t); }
  for (const s of [1, -1]) { const e = add(geo('cateye', () => new THREE.SphereGeometry(.0085, 10, 8)), softMat('#8fc45a', .05)); e.position.set(s * .022, .3, .217); const p = add(geo('catpup', () => { const q = new THREE.SphereGeometry(.0055, 8, 8); q.scale(.55, 1.2, 1); return q; }), softMat('#0a0a0a', .05)); p.position.set(s * .0225, .3, .2215); }
  const n = add(geo('catnose', () => new THREE.SphereGeometry(.0055, 8, 6)), softMat('#d98a8a', .3)); n.position.set(0, .285, .237);
  return { g, legs, tail };
}
function animCat(c, t, walking, sit) {
  c.legs.forEach((l, i) => l.rotation.x = walking ? sin(t * 11 + (i === 0 || i === 3 ? 0 : Math.PI)) * .55 : sit && i > 1 ? -1.1 : 0); c.g.children[0].rotation.x = sit && !walking ? -.42 : 0; c.g.children[0].position.y = sit && !walking ? -.03 : 0;
  c.tail.forEach((l, i) => { l.rotation.x = (i ? .2 : .75) + sin(t * 1.6 - i * .5) * .1; l.rotation.y = sin(t * 2 - i * .6) * .22; });
}
