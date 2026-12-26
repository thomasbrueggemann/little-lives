/* ============================================================
   People: sculpted from smooth distance fields, meshed at load,
   skinned to a small skeleton and animated in code
   ============================================================ */
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const sdS = (x, y, z, r) => Math.sqrt(x * x + y * y + z * z) - r;
const sdE = (x, y, z, a, b, c) => { const a2 = a * a, b2 = b * b, c2 = c * c, x2 = x * x, y2 = y * y, z2 = z * z, k0 = Math.sqrt(x2 / a2 + y2 / b2 + z2 / c2), k1 = Math.sqrt(x2 / (a2 * a2) + y2 / (b2 * b2) + z2 / (c2 * c2)); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
const sdC = (x, y, z, ax, ay, az, bx, by, bz, r1, r2 = r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz))), qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t; return Math.sqrt(qx * qx + qy * qy + qz * qz) - (r1 + (r2 - r1) * t); };
/** smooth repeatable noise for clumps of hair */
const NZ = Float32Array.from({ length: 512 }, (_, i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.55; return v - Math.floor(v); });
const nz2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); const a = i + j * 57, A = NZ[a & 511], B = NZ[a + 1 & 511], C2 = NZ[a + 57 & 511], D = NZ[a + 58 & 511]; return A + (B - A) * f + (C2 - A + (A - B - C2 + D) * f) * g; };

let netD = null, netV = null; // the work space of meshSDF, kept: a new one for every shape is a megabyte or two for the garbage collector
/** surface nets: turns a distance function into a smooth mesh. sym = the shape mirrors at x 0, so only half is worked out */
function meshSDF(f, lo, hi, h, cull, sym, raw) { // raw: the caller settles the vertices and normals itself
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1); let x0 = lo[0]; const half = Math.ceil(hi[0] / h); if (sym) { n[0] = 2 * half + 1; x0 = -half * h; }
  const [nx, ny, nz] = n, y0 = lo[1], z0 = lo[2], nq = nx * ny, D = netD && netD.length >= nq * nz ? netD : new Float32Array(nq * nz), BL = 6, wx = Math.ceil(nx / BL), wy = Math.ceil(ny / BL), wz = Math.ceil(nz / BL), near = new Uint8Array((wx + 1) * (wy + 1) * (wz + 1)), r1 = h * BL * .87 * 1.35, r2 = h * 1.74 * 1.4, xe = sym ? half + 1 : nx;
  for (let k = 0; k < nz; k += BL) for (let j = 0; j < ny; j += BL) for (let i = 0; i < xe; i += BL) {
    const c = f(x0 + (i + 3) * h, y0 + (j + 3) * h, z0 + (k + 3) * h), far = Math.abs(c) > r1; near[i / BL + (wx + 1) * (j / BL + (wy + 1) * (k / BL))] = far ? c < 0 ? 2 : 4 : 1;
    for (let k1 = k; k1 < k + BL && k1 < nz; k1 += 3) for (let j1 = j; j1 < j + BL && j1 < ny; j1 += 3) for (let i1 = i; i1 < i + BL && i1 < xe; i1 += 3) {
      const e = far ? c : f(x0 + (i1 + 1) * h, y0 + (j1 + 1) * h, z0 + (k1 + 1) * h), F2 = far || Math.abs(e) > r2;
      for (let c2 = k1; c2 < k1 + 3 && c2 < nz; c2++) for (let b = j1; b < j1 + 3 && b < ny; b++) for (let a = i1, o = i1 + nx * b + nq * c2; a < i1 + 3 && a < xe; a++, o++) D[o] = F2 ? e : f(x0 + a * h, y0 + b * h, z0 + c2 * h);
    }
  }
  if (sym) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const o = nx * j + nq * k; for (let i = 0; i < half; i++) D[o + nx - 1 - i] = D[o + i]; }
  const V = netV && netV.length >= nq * nz ? netV : new Int32Array(nq * nz).fill(-1), P = [], N = [], I = [], O = [], e = h * .3, v = new Float32Array(8), xc = sym ? half : nx - 1; netD = netV = null;
  // a block is looked through if it, or one it touches further on, lies near the surface or on the other side of it
  for (let k = 0; k < wz; k++) for (let j = 0; j < wy; j++) for (let i = 0; i < wx; i++) { const o = i + (wx + 1) * (j + (wy + 1) * k), y1 = wx + 1, z1 = y1 * (wy + 1), m = near[o] | near[o + 1] | near[o + y1] | near[o + y1 + 1] | near[o + z1] | near[o + z1 + 1] | near[o + z1 + y1] | near[o + z1 + y1 + 1]; if (m & 1 || m === 6) near[o] |= 8; }
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0, o = nx * j + nq * k, w = (wx + 1) * ((j / BL | 0) + (wy + 1) * (k / BL | 0)); i < xc; i++, o++) {
    if (i % BL === 0 && !(near[w + i / BL] & 8)) { i += BL - 1; o += BL - 1; continue; }
    const s0 = D[o] < 0; if (s0 === D[o + 1] < 0 && s0 === D[o + nx] < 0 && s0 === D[o + nx + 1] < 0 && s0 === D[o + nq] < 0 && s0 === D[o + nq + 1] < 0 && s0 === D[o + nq + nx] < 0 && s0 === D[o + nq + nx + 1] < 0) continue;
    v[0] = D[o]; v[1] = D[o + 1]; v[2] = D[o + nx]; v[3] = D[o + nx + 1]; v[4] = D[o + nq]; v[5] = D[o + nq + 1]; v[6] = D[o + nq + nx]; v[7] = D[o + nq + nx + 1];
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (let q = 0; q < 12; q++) { const a = EDGES[q][0], b = EDGES[q][1]; if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); c++; } }
    let x = x0 + (i + sx / c) * h, y = y0 + (j + sy / c) * h, z = z0 + (k + sz / c) * h, gx = 0, gy = 0, gz = 0;
    for (let it = raw ? 2 : 0; it < 2; it++) {
      const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c1 = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
      gx = a - b - c1 + d; gy = -a - b + c1 + d; gz = -a + b - c1 + d; const L = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= L; gy /= L; gz /= L;
      if (!it) { const s = clamp((a + b + c1 + d) * .25, -h * .5, h * .5); x -= gx * s; y -= gy * s; z -= gz * s; if (s < h * .04 && s > -h * .04) break; } // it hardly moved: the direction measured here is the normal
    }
    V[o] = P.length / 3; P.push(x, y, z); N.push(gx, gy, gz); O.push(o);
    if (sym) { const m = nx * j + nq * k + nx - 2 - i; V[m] = P.length / 3; P.push(-x, y, z); N.push(-gx, gy, gz); O.push(m); }
  }
  const hid = cull ? O.map((_, i) => cull(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])) : null;
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0 || (hid && hid[a] && hid[b] && hid[c] && hid[d])) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (const o of O) {
    const i = o % nx, j = (o / nx | 0) % ny, k = o / nq | 0, s = D[o] < 0; if (!i || !j || !k) continue;
    if (s !== D[o + 1] < 0) quad(V[o], V[o - nx], V[o - nx - nq], V[o - nq], !s);
    if (s !== D[o + nx] < 0) quad(V[o], V[o - nq], V[o - nq - 1], V[o - 1], !s);
    if (s !== D[o + nq] < 0) quad(V[o], V[o - 1], V[o - 1 - nx], V[o - nx], !s);
  }
  for (const o of O) V[o] = -1; netD = D; netV = V;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

/** like geo(), for shapes that depend on a person: remembers the last few hundred and lets old ones go */
const shapeKeys = new Set();
function shape(k, f) {
  if (rough && !geoCache[k]) { rough = 2; return standIn(); }
  shapeKeys.delete(k); shapeKeys.add(k);
  if (shapeKeys.size > 360) { const o = shapeKeys.values().next().value, g = geoCache[o]; shapeKeys.delete(o); delete geoCache[o]; if (g) for (const q of [g].flat()) q.dispose(); }
  if (needle && !geoCache[k] && needle.n-- < 1) throw needle; return geo(k, f);
}
let needle = null; // {n}: how many new shapes may be made before the tailor puts the work down
/** 1: whatever is not there yet is left out, a speck of dust stands in for it. 2: something was left out */
let rough = 0; const standIn = () => geo('standin', () => { const g = new THREE.BufferGeometry(); for (const [n, v] of [['position', 3], ['normal', 3], ['skinIndex', 4], ['skinWeight', 4], ['aE', 1]]) g.setAttribute(n, new THREE.BufferAttribute(n === 'skinIndex' ? new Uint16Array(v * 3) : new Float32Array(v * 3).fill(n === 'normal' || n === 'aE' ? 1 : 0), v)); for (let i = 0; i < 3; i++) g.attributes.skinWeight.array[i * 4] = 1; g.setIndex([0, 1, 2]); g[0] = g[1] = g; return g; });


/* ---------- proportions ---------- */
const APOSE = .56;
/** height, thickness, head size, babyness */
const PROP = { baby: [.3, .56, .8, 1], toddler: [.44, .63, .93, .85], child: [.7, .75, 1.01, .45], teen: [.94, .9, 1.07, .1], adult: [1, 1, 1.09, 0], elder: [.975, 1.02, 1.09, 0] };
function proportions(age, g, build = .5, pr = 0) {
  let [q, t, hs, b] = PROP[age]; const f = g === 'f', big = age === 'adult' || age === 'elder' || age === 'teen'; if (f && big) { q *= .955; hs *= .975; }
  const bu = (Math.round(build * 8) / 8 - .5) * 2, w = (q + t) / 2, shx = (f && big ? .14 : big ? .166 : .152) * w * (1 + .03 * bu), a = .265 * q, fo = .235 * q, s = Math.sin(APOSE), c = Math.cos(APOSE), shy = 1.385 * q;
  return { q, t, hs, b, bu, pr, big, hand: t * (f && big ? .98 : 1.07) * (b > .8 ? 1.06 : 1), old: age === 'elder', f: f && big, w, shx, shy, a, fo, el: [shx + s * a, shy - c * a], wr: [shx + s * (a + fo), shy - c * (a + fo)], hip: .9 * q, hx: .082 * w, knee: .49 * q, ank: .088 * q, waist: 1.06 * q, chest: 1.24 * q, neck: 1.42 * q, head: 1.5 * q, tall: 1.5 * q + .2 * hs, nr: (f && big ? .045 : big ? .057 : .047) * (1 + .07 * bu) };
}
/** half width, half depth and forward shift of the trunk, from the crotch to the neck */
const TRUNK = {
  m: [[.8, .085, .07, -.006], [.85, .142, .104, -.01], [.9, .154, .112, -.012], [.96, .146, .105, -.004], [1.02, .137, .1, .002], [1.07, .132, .096, .004], [1.13, .138, .097, .003], [1.2, .15, .102, .001], [1.27, .16, .105, -.004], [1.33, .15, .095, -.012], [1.38, .104, .072, -.018], [1.43, .054, .052, -.018]],
  f: [[.8, .085, .072, -.008], [.85, .148, .104, -.012], [.9, .163, .11, -.013], [.96, .15, .101, -.008], [1.02, .122, .087, .002], [1.07, .108, .08, .005], [1.13, .113, .083, .005], [1.2, .124, .09, .001], [1.27, .132, .089, -.005], [1.33, .122, .08, -.013], [1.38, .086, .062, -.018], [1.43, .046, .046, -.018]],
  k: [[.8, .085, .075, 0], [.85, .138, .11, -.004], [.9, .147, .118, -.006], [.98, .142, .115, .004], [1.06, .137, .113, .01], [1.13, .137, .11, .007], [1.2, .139, .106, .001], [1.28, .137, .096, -.005], [1.34, .12, .082, -.012], [1.39, .08, .062, -.016], [1.44, .05, .05, -.016]],
};
/** a tube whose cross-section follows a profile; loose lets cloth fall straight from the chest */
function lathe(pts, P, loose = 0) {
  const { q, t, bu } = P, N = 72, y0 = pts[0][0], y1 = pts[pts.length - 1][0], T = new Float32Array(N * 3), c = pts.find(p => p[0] >= 1.2), be = Math.max(0, bu) + (P.old ? .35 : 0);
  for (let i = 0; i < N; i++) {
    const y = y0 + (y1 - y0) * i / (N - 1); let s = 0; while (s < pts.length - 2 && pts[s + 1][0] < y) s++;
    const A = pts[Math.max(0, s - 1)], B2 = pts[s], C2 = pts[s + 1], E = pts[Math.min(pts.length - 1, s + 2)], u = (y - B2[0]) / (C2[0] - B2[0]);
    const cr = k => { const m0 = (C2[k] - A[k]) / (C2[0] - A[0]) * (C2[0] - B2[0]), m1 = (E[k] - B2[k]) / (E[0] - B2[0]) * (C2[0] - B2[0]), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * B2[k] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * C2[k] + (u3 - u2) * m1; };
    const g = Math.exp(-(((y - (P.old ? .99 : 1.04)) / .1) ** 2)), pg = P.pr * Math.exp(-(((y - 1.06) / .105) ** 2)); let W = cr(1) * (1 + bu * .085 + be * .1 * g), dp = cr(2) * (1 + bu * .09 + be * .24 * g) + pg * .036, Z = cr(3) + be * .022 * g + pg * .032; W += pg * .008;
    if (loose && y < 1.2) { const k = loose * sstep(.8, .86, y); W = lerp(W, Math.max(W, c[1] * (1 + bu * .085) * .99), k); dp = lerp(dp, Math.max(dp, c[2] * (1 + bu * .09) * 1.02), k); Z = lerp(Z, Math.max(Z, .004), k); }
    T[i * 3] = W * t; T[i * 3 + 1] = dp * t; T[i * 3 + 2] = Z * t;
  }
  const Y0 = y0 * q, Y1 = y1 * q, sc = (N - 1) / (Y1 - Y0);
  return (x, y, z) => { const u = clamp((y - Y0) * sc, 0, N - 1.001), i = u | 0, a = u - i, j = i * 3, W = T[j] + (T[j + 3] - T[j]) * a, dp = T[j + 1] + (T[j + 4] - T[j + 1]) * a, zz = z - (T[j + 2] + (T[j + 5] - T[j + 2]) * a); return Math.max((Math.sqrt(x * x / (W * W) + zz * zz / (dp * dp)) - 1) * Math.min(W, dp), y - Y1, Y0 - y) * .92; };
}
function bodyFns(P) {
  const { q, t, w, f, bu, big } = P, fr = f ? 1 : 0, lt = 1 + .1 * bu, la = 1 + .07 * bu, pts = TRUNK[f ? 'f' : big ? 'm' : 'k'];
  const torsoOf = loose => {
    const L0 = lathe(pts, P, loose), k = (.045 + .05 * loose) * t; return (x, y, z) => {
      const ax = Math.abs(x); let d = L0(x, y, z);
      if (y > 1.1 * q) { d = smin(d, sdC(ax, y, z, .028 * t, (fr ? 1.408 : big ? 1.428 : 1.418) * q, -.024 * t, P.shx - .012 * t, 1.372 * q, -.01 * t, .029 * t, .033 * t * la), .045 * t); if (fr) d = smin(d, sdE(ax - .053 * w, y - 1.245 * q, z - .06 * t, .046 * t * la, .046 * t * la, .041 * t * la), k); if (big && y > 1.35 * q && y < 1.45 * q) d = smin(d, sdC(ax, y, z, .012 * t, (fr ? 1.381 : 1.386) * q, (fr ? .037 : .047) * t, (fr ? .084 : .1) * t, (fr ? 1.39 : 1.395) * q, (fr ? .016 : .022) * t, .0072 * t, .006 * t), .011 * t); }
      else d = smin(d, sdE(ax - .066 * w, y - .888 * q, z + .046 * t, (big ? fr ? .074 : .068 : .068) * t * lt, (big ? .08 : .07) * t * lt, (big ? fr ? .074 : .067 : .066) * t * lt), .05 * t);
      return d;
    };
  };
  const torso = torsoOf(0), neck = (x, y, z) => sdC(x, y, z, 0, 1.36 * q, -.026 * t, 0, 1.56 * q, -.002, (P.nr + .006) * t, P.nr * t);
  // limbs: radius follows the muscle along the bone
  const limb = (px, y, z, ax, ay, az, bx, by, bz, R, far = 1e9) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t2 = clamp(((px - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), x1 = px - ax - dx * t2, y1 = y - ay - dy * t2, z1 = z - az - dz * t2; const l = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1); return l - .1 * t > far ? l - .1 * t : l - R(t2); }; // no limb is thicker than .1 t: what lies past `far` does not need its exact radius
  const am = (fr ? .89 : big ? 1.05 : .95) * t * la, lm = t * lt, bump = (u, c, s) => Math.exp(-(((u - c) / s) ** 2)), wr = .0222 * P.hand;
  const ru = u => (.0316 + .0135 * bump(u, .13, .22) + .0068 * bump(u, .55, .2)) * am, rf = u => lerp((.0262 + .0115 * bump(u, .2, .25) + .005 * (1 - u)) * am, wr, sstep(.45, 1, u));
  const rt = u => (.0455 + (fr ? .0405 : .036) * (1 - u) ** .9 + .0045 * bump(u, .5, .25)) * lm, rs = u => (.0312 + .0095 * bump(u, 0, .15) + (fr ? .0175 : .0195) * bump(u, .3, .2)) * lm;
  // far: whoever asks takes the smaller of this and something else, so past `far` any larger number will do. The arm is one straight line from the shoulder to the wrist, and `off` is how far that line is away
  const sA = Math.sin(APOSE), cA = Math.cos(APOSE), offArm = (ax, y) => Math.abs((ax - P.shx) * cA + (y - P.shy) * sA) - .1 * t;
  const arm = (x, y, z, far = 1e9) => { const ax = Math.abs(x), off = offArm(ax, y); if (off > far) return off; const low = (ax - P.shx) * sA + (P.shy - y) * cA > P.a, a = low ? limb(ax, y, z, P.el[0], P.el[1], -.006 * t, P.wr[0], P.wr[1], 0, rf) : limb(ax, y, z, P.shx, P.shy, 0, P.el[0], P.el[1], -.006 * t, ru), f2 = a + .007 * t; return smin(a, low ? limb(ax, y, z, P.shx, P.shy, 0, P.el[0], P.el[1], -.006 * t, ru, f2) : limb(ax, y, z, P.el[0], P.el[1], -.006 * t, P.wr[0], P.wr[1], 0, rf, f2), .007 * t); };
  const bare = (x, y, z) => { const ax = Math.abs(x), u = (y - P.knee) / q + .11, calf = u > -.15 && u < .15 ? (1 - u * u * 44) ** 2 : 0, low = y < P.knee, shin = f2 => limb(ax, y, z + .01 * t * calf, .09 * w, P.knee, .002 * t, .094 * w, P.ank, -.012 * t, rs, f2) + .28 * Math.max(0, z) * sstep(P.ank, .2 * q, y) * sstep(P.knee, .4 * q, y), a = low ? shin(1e9) : limb(ax, y, z, P.hx, P.hip, -.002, .09 * w, P.knee, .006 * t, rt), d = smin(a, low ? limb(ax, y, z, P.hx, P.hip, -.002, .09 * w, P.knee, .006 * t, rt, a + .011 * t) : shin(a + .011 * t), .011 * t); return Math.abs(y - P.knee) < .08 * q ? smin(d, sdE(ax - .09 * w, y - P.knee - .004 * q, z - .019 * t, .027 * lm, .036 * lm, .023 * lm), .016 * t) : d; };
  // what trousers follow: no knee cap, no hollow below it
  const rg = u => (u < .3 ? lerp(.0462, .0525, sstep(0, .3, u)) : lerp(.0525, .0345, sstep(.3, 1, u) * .5 + (u - .3) / 1.4)) * lm, rh = u => (.046 + (fr ? .0405 : .036) * (1 - u) ** .9 + .0045 * bump(u, .5, .25)) * lm;
  const leg = (x, y, z) => { const ax = Math.abs(x), u = (y - P.knee) / q + .11, z1 = z + (u > -.2 && u < .2 ? .006 * t * (1 - u * u * 25) ** 2 : 0), low = y < P.knee, a = low ? limb(ax, y, z1, .09 * w, P.knee, .003 * t, .094 * w, P.ank, -.012 * t, rg) : limb(ax, y, z, P.hx, P.hip, -.002, .09 * w, P.knee, .004 * t, rh), f2 = a + .006 * t; return smin(a, low ? limb(ax, y, z, P.hx, P.hip, -.002, .09 * w, P.knee, .004 * t, rh, f2) : limb(ax, y, z1, .09 * w, P.knee, .003 * t, .094 * w, P.ank, -.012 * t, rg, f2), .006 * t); };
  // what sleeves follow: no forearm belly, so cloth tapers evenly from the shoulder to the wrist
  const su = u => lerp(.0465, .0398, u) * am, sf = u => lerp(.0398 * am, wr, .7 * u + .3 * sstep(0, 1, u));
  const sleeve = (x, y, z, far = 1e9) => { const ax = Math.abs(x), off = offArm(ax, y); if (off > far) return off; return smin(limb(ax, y, z, P.shx, P.shy, 0, P.el[0], P.el[1], -.006 * t, su), limb(ax, y, z, P.el[0], P.el[1], -.006 * t, P.wr[0], P.wr[1], 0, sf), .007 * t); };
  return { torso, torsoOf, neck, arm, sleeve, leg, bare };
}
/** a garment: the closed cloth, and where it is cut open (keep > 0). Meshed closed and then clipped, so every edge is a clean line */
const cutCloth = (solid, keep) => { const f = (x, y, z) => Math.max(solid(x, y, z), -keep(x, y, z)); f.solid = solid; f.keep = keep; return f; };
/** clips a mesh along keep = 0 and turns the cloth inwards there, which gives the edge its thickness */
function clipCloth(g, keep, depth) {
  const p = Array.from(g.attributes.position.array), n = Array.from(g.attributes.normal.array), I = g.index.array, V = [], out = [], mids = new Map(), edge = [];
  for (let i = 0; i < p.length / 3; i++) V.push(keep(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]));
  const at = (a, b, t) => [0, 1, 2].map(k => p[a * 3 + k] + (p[b * 3 + k] - p[a * 3 + k]) * t);
  const mid = (a, b) => { // a is kept, b is not
    const key = a * 100000 + b; let m = mids.get(key); if (m !== undefined) return m;
    let t0 = 0, t1 = 1, v0 = V[a], v1 = V[b], t = 0; for (let i = 0; i < 3; i++) { t = t0 + (t1 - t0) * clamp(v0 / (v0 - v1), .05, .95); const q = at(a, b, t), v = keep(q[0], q[1], q[2]); if (v > 0) { t0 = t; v0 = v; } else { t1 = t; v1 = v; } }
    m = p.length / 3; p.push(...at(a, b, t)); const nn = [0, 1, 2].map(k => n[a * 3 + k] + (n[b * 3 + k] - n[a * 3 + k]) * t), L = Math.hypot(...nn) || 1; n.push(nn[0] / L, nn[1] / L, nn[2] / L); mids.set(key, m); return m; };
  for (let i = 0; i < I.length; i += 3) {
    const T = [I[i], I[i + 1], I[i + 2]], k = T.map(a => V[a] > 0), c = k[0] + k[1] + k[2]; if (!c) continue; if (c === 3) { out.push(...T); continue; }
    const s = c === 1 ? k.indexOf(true) : (k.indexOf(false) + 1) % 3, a = T[s], b = T[(s + 1) % 3], d = T[(s + 2) % 3];
    if (c === 1) { const u = mid(a, b), w = mid(a, d); out.push(a, u, w); edge.push([u, w]); }
    else { const u = mid(b, d), w = mid(a, d); out.push(a, b, u, a, u, w); edge.push([u, w]); } // a and b stay, d goes
  }
  // the turned edge: a second ring a little further in, its face looks out of the opening
  const rim = new Map(), e = .002, G = (x, y, z) => [keep(x + e, y, z) - keep(x - e, y, z), keep(x, y + e, z) - keep(x, y - e, z), keep(x, y, z + e) - keep(x, y, z - e)];
  const ring = i => { let r = rim.get(i); if (r !== undefined) return r; const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], nx = n[i * 3], ny = n[i * 3 + 1], nz = n[i * 3 + 2], gr = G(x, y, z), d = gr[0] * nx + gr[1] * ny + gr[2] * nz; let tx = gr[0] - d * nx, ty = gr[1] - d * ny, tz = gr[2] - d * nz; const L = Math.hypot(tx, ty, tz) || 1; tx /= -L; ty /= -L; tz /= -L;
    let fx = tx + nx * .8, fy = ty + ny * .8, fz = tz + nz * .8; const M = Math.hypot(fx, fy, fz) || 1; fx /= M; fy /= M; fz /= M; r = p.length / 3; p.push(x, y, z, x - nx * depth + tx * .0012, y - ny * depth + ty * .0012, z - nz * depth + tz * .0012); n.push(fx, fy, fz, fx, fy, fz); rim.set(i, r); return r; };
  for (const [u, w] of edge) { const a = ring(u), b = ring(w); // the triangle runs u to w, so the turned edge runs w to u
    out.push(b, a, a + 1, b, a + 1, b + 1); }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); h.setIndex(out); g.dispose(); return h;
}
/** a garment as a mesh */
const meshCloth = (f, lo, hi, h, sym) => f.solid ? clipCloth(meshSDF(f.solid, lo, hi, h, null, sym), f.keep, .007) : meshSDF(f, lo, hi, h, null, sym);
/** cloth does not cling to the small of the waist: it falls from the chest to the hips. k = how loose */
function drapeOf(P) {
  const { q, t, f, bu } = P, m = t * (1 + bu * .085), [Wh, Dh, Wc, Dc] = f ? [.164, .113, .13, .093] : [.152, .11, .156, .11];
  return (d, x, y, z, k) => { const Y = y / q; if (Y < .86 || Y > 1.26) return d; const s = sstep(.9, 1.22, Y), W = lerp(Wh, Wc, s) * m, D = lerp(Dh, Dc, s) * m, h = (Math.hypot(x / W, (z - lerp(-.01, .002, s) * t) / D) - 1) * Math.min(W, D); return d - k * sstep(.86, .93, Y) * sstep(1.26, 1.17, Y) * Math.max(0, d - h); };
}
/** below the waist a skirt is never narrower than the hips it hangs from */
const hipR = (P, y) => (P.f ? .149 : .14) * (1 + .085 * Math.max(0, P.bu)) * sstep(1.04 * P.q, .88 * P.q, y);
/** a long jacket falls straight from the hips instead of following the seat in underneath */
function fallOf(P, o, hem) {
  const { q, t, bu } = P, m = t * (1 + bu * .085), W = (P.f ? .16 : .148) * m + o * t, D = (P.f ? .11 : .104) * m + o * t;
  return (d, x, y, z) => y > .97 * q ? d : smin(d, Math.max((Math.hypot(x / W, (z + .014 * t) / D) - 1) * D + .5 * Math.max(0, y - .89 * q), hem * q - .03 - y), .03 * t);
}
/** trousers hang in one line from the hip to the hem: a tapering tube along each leg fills the hollow beside the knee on the outside */
function legLine(P, o, flare) {
  const { q, t, bu } = P, m = t * (1 + .1 * bu), x0 = P.hx + .03 * t, x1 = .094 * P.w + .007 * t, r0 = .056 * m + o * .6 * t, r1 = (.033 + o + flare) * t;
  return (d, x, y, z) => { if (y > .84 * q) return d; const u = clamp((P.hip - y) / (P.hip - P.ank), 0, 1), v = Math.hypot(Math.abs(x) - lerp(x0, x1, u), z * 1.08) - lerp(r0, r1, u); return smin(d, Math.max(v, y - .8 * q), .025 * t); };
}
/** collars are cut from a strip that is laid round the neck and down onto the cloth: [width, point, half gap at the neck, height, standing] */
const COLLAR = { shirt: [.018, .018, .0012, 1.443], suit: [.015, .017, .0006, 1.443], jacket: [.028, .015, .016, 1.445], lapel: [.033, .014, .022, 1.447], round: [.028, 0, .004, 1.444], shawl: [.032, 0, .03, 1.44], stand: [0, 0, .008, 1.452, 1], puff: [0, 0, .01, 1.458, 1.5] };
function collarMesh(P, F, K, kind) {
  const { q, t } = P, [w0, tip, gap, top, stand] = COLLAR[kind], N = 44, p = [], n = [], ix = [];
  const B = (x, y, z) => smin(F.torso(x, y, z), F.neck(x, y, z), .04 * t), D = (x, y, z) => Math.min(K.top ? K.top(x, y, z) : 9, K.shirt ? K.shirt(x, y, z) : 9, B(x, y, z) - .003);
  const rn = (P.nr + .004) * t + .0045, zc = y => (-.026 + clamp((y / q - 1.36) / .2, 0, 1) * .024) * t, a0 = gap * t / rn;
  const rows = [];
  for (let i = 0; i <= N; i++) {
    const a = a0 + i / N * (2 * Math.PI - 2 * a0), sa = Math.sin(a), ca = Math.cos(a), d = Math.min(i, N - i) / N * 6.28;
    const at = (r, y) => [sa * r, y, zc(y) + ca * r], down = r => { let y = 1.53 * q; for (let k = 0; k < 70; k++) { const v = D(sa * r, y, zc(y) + ca * r); if (v < .0006) break; y -= Math.max(.0009, v * .7); } return y; };
    const yT = Math.min(1.485 * q, Math.max((top - .013 * Math.max(0, ca)) * q, down(rn + .007) + .011 * q)); // above the edge of the cloth it sits on
    if (stand) { const yb = Math.min(down(rn + .016 * t), yT - .02 * q) - .004, th = (stand > 1 ? .011 : .005) * t; rows.push([at(rn + .014 * t + th, yb), at(rn + .004 + th, yT - .006 * q), at(rn + th * .6, yT), at(rn - .001, yT - .004 * q), at(rn - .002, yT - .03 * q)]); continue; }
    const w = (w0 + tip * Math.exp(-(((d - .42) / .2) ** 2)) - (stand ? 0 : .007 * Math.exp(-((d / .13) ** 2)))) * t /* two points with a notch between them, meeting at the top */, ro = rn + w, lim = yT - (w0 + tip * sstep(1.5, .8, d)) * 1.9 * t - .012 /* only the points in front hang that low */, yo = Math.max(lim, Math.min(down(ro) + .005, yT - .006)), rm = rn + .004 + w * .45, ym = Math.max(down(rm) + .007, lerp(yT, yo, .4));
    rows.push([at(rn - .002, yT - .03 * q), at(rn + .001, yT - .004 * q), at(rn + .007, yT), at(rm, Math.min(ym, yT - .001)), at(ro, yo), at(ro - .0025, yo - .0045)]);
  }
  const M = rows[0].length, e = .002, lift = (v, c) => { for (let k = 0; k < 4; k++) { const [x, y, z] = v, d = D(x, y, z); if (d >= c) break; const gx = D(x + e, y, z) - D(x - e, y, z), gy = D(x, y + e, z) - D(x, y - e, z), gz = D(x, y, z + e) - D(x, y, z - e), L = Math.hypot(gx, gy, gz) || 1, s = (c - d) / L; v[0] += gx * s; v[1] += gy * s; v[2] += gz * s; } };
  for (const r of rows) r.forEach((v, j) => { if (j > (stand ? -1 : 0)) lift(v, (stand ? [.006, .005, .004, .002, -.01] : [0, .004, .008, .011, .01, .006])[j]); }); // nothing of it lies under the cloth
  for (const inner of [0, 1]) { // the other face, seen through the opening
    const o0 = p.length / 3, g = new THREE.BufferGeometry(), pos = [], tri = [];
    for (const r of rows) for (let j = 0; j < M; j++) pos.push(...r[j]);
    for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + M; tri.push(a, a + 1, b + 1, a, b + 1, b); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(tri); g.computeVertexNormals(); const nn = g.attributes.normal.array;
    for (let i = 0; i < pos.length; i++) { p.push(pos[i] - (inner ? nn[i] * .0016 : 0)); n.push(inner ? -nn[i] : nn[i]); }
    for (let i = 0; i < tri.length; i += 3) ix.push(o0 + tri[i], o0 + tri[i + (inner ? 2 : 1)], o0 + tri[i + (inner ? 1 : 2)]);
    g.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
/** clothing shapes as distance functions; the fine detail is in the 'wear' shader */
const GID = { tee: 1, 'long sleeve': 2, hoodie: 3, suit: 4, dress: 5, shirt: 6, tank: 7, polo: 8, jacket: 9, turtleneck: 10, sundress: 11, swimsuit: 7, trousers: 21, shorts: 22, skirt: 23, jeans: 24, joggers: 25, leggings: 26, 'pencil skirt': 27 };
/** the solid goes on beyond the hem of a sleeve, where it is cut open; but not where the sleeve touches the chest, or a hole stays open in the side of the garment */
const sleeveEnd = (d, t) => lerp(-.001, .03, sstep(.006 * t, .04 * t, d));
function clothFns(P, F, top, bottom) {
  const { q, t, w, f } = P, full = P.a + P.fo, sA = Math.sin(APOSE), cA = Math.cos(APOSE), along = (x, y) => (Math.abs(x) - P.shx) * sA + (P.shy - y) * cA;
  const neckCut = (x, y, z, r, dy) => sdE(x, y - (1.47 * q + dy * q), z - .02, r * t, .075 * t, r * 1.05 * t);
  /** o = how far the cloth stands off, sl = sleeve length, so = extra sleeve width.
      The cut takes the arm only: the side of the chest next to it stays, or a hole opens there when the arm is raised */
  const cuffKeep = (sl, off, trunk) => (x, y, z) => { const al = along(x, y); if (al <= sl - .05) return 1; const d = F.sleeve(x, y, z, (off + .02) * t); return d < (off + .02) * t && Math.max(d - off * t + .002, .0095 * t) < trunk(x, y, z) ? sl - al : 1; };
  const mk = ({ o, loose, sl, so = 0, hem, nk, nd = 0, k = .03, nape = 0 }) => { const T1 = F.torsoOf(f ? loose * .6 : loose), drape = drapeOf(P), cuff = sl && cuffKeep(sl, o + so, (x, y, z) => drape(T1(x, y, z), x, y, z, loose) - o * t); return cutCloth((x, y, z) => {
    let d = drape(T1(x, y, z), x, y, z, loose) - (o + nape * sstep(1.3 * q, 1.37 * q, y)) * t; if (y < 1.0 * q) d = smin(d, F.leg(x, y, z) - (o + .002) * t, .05 * t);
    if (hem < .89) d = fallOf(P, o, hem)(d, x, y, z);
    if (sl) { const al = along(x, y); d = smin(d, smax(F.sleeve(x, y, z, d + (k + o + so) * t) - (o * .8 + so * sstep(.02 * q, .12 * q, al)) * t, al - sl - sleeveEnd(d, t), .006), k * t); }
    return smax(d, hem * q - .03 - y, .006); }, (x, y, z) => Math.min(y - hem * q, nk ? neckCut(x, y, z, nk, nd) : 1, sl ? cuff(x, y, z) : 1)); };
  const cone = (x, y, z, s0, s1, r0, r1, wav, n, dep) => { const s = sstep(s0 * q, s1 * q, y), R1 = Math.max(r0 + (r1 - r0) * s, hipR(P, y)) * t + wav * t * s * Math.sin(Math.atan2(x, z) * n + Math.PI / 2); return (Math.hypot(x * .92, (z + .013 * t) / dep) - R1) * .75 + .55 * Math.max(0, y - .9 * q); };
  const armhole = (x, y, z, r) => sdE(Math.abs(x) - P.shx - .012 * t, y - P.shy + .02 * q, z, r * t, .085 * t, .12 * t);
  /** the same garment with more cloth, or one more cut */
  const also = (m, solid, keep) => cutCloth(solid ? solid(m.solid) : m.solid, keep ? (x, y, z) => Math.min(m.keep(x, y, z), keep(x, y, z)) : m.keep);
  const N = { tee: [.078, 0], 'long sleeve': [.074, .003], hoodie: [.066, .02], suit: [.074, 0], dress: [.092, -.012], shirt: [.06, .012], polo: [.06, .012], tank: [.092, -.02], jacket: [.062, .012], turtleneck: [0, 0], sundress: [.1, -.028], swimsuit: [.09, -.03] }[top] || [.07, 0], [nk, nd] = N;
  const hoodPile = (d, x, y, z) => { d = smin(d, sdE(x, y - 1.425 * q, z + .085 * t, .1 * t, .05 * t, .055 * t), .035 * t); return smin(d, Math.hypot(Math.hypot(x, z + .006) - .082 * t, y - 1.42 * q + z * .35) - .02 * t + .3 * Math.max(0, z + .02 * t), .025 * t); };
  const make = {
    tee: () => mk({ o: .0125, loose: .55, sl: .155 * q, so: .012, hem: .9, nk, nd }),
    'long sleeve': () => mk({ o: .0115, loose: .4, sl: full - .012, so: .005, hem: .905, nk, nd }),
    hoodie: () => also(mk({ o: .019, loose: .75, sl: full - .008, so: .011, hem: .89, k: .04 }), s => (x, y, z) => hoodPile(s(x, y, z), x, y, z), (x, y, z) => sdE(x, y - 1.49 * q, z - .012, nk * t, .085 * t, .068 * t)),
    suit: () => also(mk({ o: .015, loose: .45, sl: full - .02, so: .006, hem: .83, nk, nd }), null, (x, y, z) => Math.max(Math.abs(x) - (y - 1.13 * q) * .3, .02 - z, 1.13 * q - y)),
    shirt: () => mk({ o: .0125, loose: .5, sl: full - .014, so: .009, hem: .845, nk, nd }),
    polo: () => mk({ o: .0125, loose: .5, sl: .155 * q, so: .009, hem: .9, nk, nd }),
    tank: () => also(mk({ o: .0115, loose: .35, hem: .9, nk, nd, nape: f ? 0 : .007 }), null, (x, y, z) => armhole(x, y, z, .062)),
    swimsuit: () => { const T1 = F.torsoOf(0), leg = (x, y) => y - (.835 * q + Math.max(0, Math.abs(x) - .03 * w) * .9); return cutCloth((x, y, z) => smax(T1(x, y, z) - .004 * t, -leg(x, y) - .03, .006), (x, y, z) => Math.min(neckCut(x, y, z, nk, nd), armhole(x, y, z, .066), leg(x, y))); },
    jacket: () => mk({ o: .017, loose: .55, sl: full - .01, so: .01, hem: .93, nk, nd }),
    turtleneck: () => also(mk({ o: .0115, loose: .35, sl: full - .012, so: .004, hem: .905 }), s => (x, y, z) => smin(s(x, y, z), smax(F.neck(x, y, z) - .0075 * t, y - 1.49 * q, .008), .02 * t), (x, y) => 1.466 * q - y),
    dress: () => also(mk({ o: .008, loose: 0, sl: .075 * q, so: .008, hem: .5, nk, nd, nape: .006 }), s => (x, y, z) => smax(smin(s(x, y, z), Math.max(cone(x, y, z, 1.05, .5, .1, .245, .014, 9, .84), y - 1.055 * q), .03 * t), .47 * q - y, .006)),
    sundress: () => also(mk({ o: .007, loose: 0, hem: .595, nk, nd, nape: .007 }), s => (x, y, z) => smax(smin(s(x, y, z), Math.max(cone(x, y, z, 1.05, .6, .1, .25, .017, 11, .86), y - 1.055 * q), .03 * t), .565 * q - y, .006), (x, y, z) => armhole(x, y, z, .05)),
  };
  const band2 = (lo, solid) => cutCloth((x, y, z) => smax(smax(solid(x, y, z), y - 1.03 * q, .006), lo * q - .03 - y, .006), (x, y) => Math.min(y - lo * q, 1.0 * q - y));
  const legs = (o, cut, flare = 0, seat = .0065) => { const T1 = F.torsoOf(0), line = o > .009 && legLine(P, o, flare); return band2(cut, (x, y, z) => { let d = F.leg(x, y, z) - (.006 + (o - .006) * sstep(.88 * q, .72 * q, y) + flare * sstep(.5 * q, .12 * q, y)) * t; if (y > .7 * q) d = smin(d, T1(x, y, z) - seat * t, .045 * t); return line ? line(d, x, y, z) : d; }); };
  const seat = () => { const T1 = F.torsoOf(0); return (x, y, z) => smin(T1(x, y, z), Math.max(F.leg(x, y, z), .74 * q - y), .03 * t); };
  const bot = {
    trousers: () => legs(.015, .095, .011), jeans: () => legs(.011, .095, .009), shorts: () => legs(.02, .56, 0), leggings: () => legs(.0035, .135, 0, .0045),
    joggers: () => also(legs(.018, .1, .004, .0075), s => (x, y, z) => s(x, y, z) + .008 * t * sstep(.17 * q, .125 * q, y)),
    skirt: () => { const T1 = seat(); return band2(.6, (x, y, z) => smin(Math.max(cone(x, y, z, .9, .6, .12, .225, .013, 11, .86), y - .9 * q), T1(x, y, z) - .0065 * t, .045 * t)); },
    'pencil skirt': () => { const T1 = seat(); return band2(.56, (x, y, z) => { let d = Math.max((Math.hypot(x / 1.32, z + .01 * t) - Math.max(.112 - .012 * sstep(.75 * q, .56 * q, y), hipR(P, y) * .74) * t * (1 + .08 * P.bu)) * .8 + .5 * Math.max(0, y - .78 * q), y - .93 * q); d = smin(d, T1(x, y, z) - .0075 * t, .03 * t); if (y < .8 * q) d = smin(d, F.leg(x, y, z) - .008 * t, .05 * t); return d; }); },
  };
  // folded collars: thin bands around the neck, open at the front
  const band = (r0, r1, yT, yB, gap, th, tilt = .2) => (x, y, z) => { const zz = z + .008 * t, u = clamp((y + zz * tilt - yB * q) / ((yT - yB) * q), 0, 1), R1 = lerp(r1, r0, u) * t, r = Math.hypot(x, zz / 1.04); let d = Math.abs(r - R1) * .82 - th * t; d = smax(d, y + zz * tilt - yT * q, .003); d = smax(d, yB * q - y - zz * tilt + .5 * Math.max(0, zz) * Math.exp(-(((Math.abs(x) - .035 * t) / (.022 * t)) ** 2)) * -.35, .003); return smax(d, -Math.max(Math.abs(x) - gap * t - (1 - u) * .022 * t, -zz), .003); };
  const nr = P.nr + .0085, shirtBand = band(nr + .001, nr + .021, 1.464, 1.411, .006, .0042);
  const collar = { shirt: shirtBand, polo: shirtBand, jacket: band(nr + .009, nr + .036, 1.468, 1.402, .014, .005), suit: band(nr + .001, nr + .017, 1.467, 1.418, .003, .0042) }[top];
  const dress = top === 'dress' || top === 'sundress', shirt = top === 'suit' ? (() => { const T1 = F.torsoOf(.3); return cutCloth((x, y, z) => Math.max(T1(x, y, z) - .009 * t, 1.05 * q - y, .01 - z, Math.abs(x) - .1 * t), (x, y, z) => sdE(x, y - 1.485 * q, z - .012, (P.nr + .004) * t, .048 * t, (P.nr + .008) * t)); })() : null;
  return { top: make[top] && make[top](), bottom: dress || !bottom ? null : bot[bottom](), skirt: !dress && (bottom === 'skirt' || bottom === 'pencil skirt'), dress, shirt, collar, ck: { shirt: 'shirt', polo: 'shirt', jacket: 'jacket', suit: 'suit' }[top], nk, nd: nd * q };
}
const BONES = ['root', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
/** the first finger and the other three of each hand, two bones each; bent by curlFingers() */
const FINGERS = ['pointL', 'tipL', 'restL', 'endL', 'pointR', 'tipR', 'restR', 'endR'];
const curlFingers = (r, k) => { for (const [K, s, o] of [['L', -1, 0], ['R', 1, 4]]) for (let j = 0; j < 2; j++) { const c = r.curl, i = o / 2 + j, d = r.grip[K][j] - c[i]; if (Math.abs(d) < .004) continue; const v = c[i] += d * k, a = v > 0 ? 1.25 * v : v, A = r.b[FINGERS[o + j * 2]], B = r.b[FINGERS[o + j * 2 + 1]]; A.rotation.z = s * a; B.rotation.z = s * a * 1.15; A.updateMatrix(); B.updateMatrix(); } };
const bothKnees = (T, r) => { T.legL[0] = T.legR[0] = -.12; T.shinL[0] = T.shinR[0] = 1.69; T.footL[0] = T.footR[0] = .7; r.drop = .415 * r.P.q; }; // in a skirt: on one knee the other leg comes through the cloth
function skin(g, P, mode) {
  const p = g.attributes.position, A = p.array, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4), { q, t } = P, kn = .09 * P.w, an = .094 * P.w;
  // trunk bones, then arm and leg; the last number tells right-hand bones apart
  const seg = [[BI.root, 0, .9 * q, 0, .97 * q, .12 * t, 0], [BI.spine, 0, 1.0 * q, 0, 1.14 * q, .11 * t, 0], [BI.chest, 0, 1.2 * q, 0, 1.36 * q, .125 * t, 0], [BI.neck, 0, 1.43 * q, 0, 1.6 * q, .05 * t, 0], [BI.armL, P.shx, P.shy, P.el[0], P.el[1], .046 * t, 3], [BI.foreL, P.el[0], P.el[1], P.wr[0], P.wr[1], .034 * t, 3], [BI.legL, P.hx, P.hip, kn, P.knee, .075 * t, 3], [BI.shinL, kn, P.knee, an, P.ank, .046 * t, 3]];
  const bl = .06 * t, n = seg.length, D = new Float32Array(n), W = new Float32Array(n);
  // joint: first segment, its place, the direction through it, half width of the change, how much wider outside, which side that is
  const J = [[4, P.el[0], P.el[1], Math.sin(APOSE), -Math.cos(APOSE), .042, .018, -1], [6, kn, P.knee, 0, -1, .056, .022, 1]];
  for (let i = 0, o = 0; i < p.count; i++, o += 4) {
    const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2], ax = Math.abs(x), R1 = x > 0 ? 0 : 1;
    if (mode === 'skirt' && y < 1.0 * q) { const s = sstep(1.0 * q, .8 * q, y), l = sstep(-.09 * P.w, .09 * P.w, x); si[o] = BI.root; sw[o] = 1 - s; si[o + 1] = BI.legL; sw[o + 1] = s * l; si[o + 2] = BI.legR; sw[o + 2] = s * (1 - l); continue; }
    if (i & 1 && x && x === -A[i * 3 - 3] && y === A[i * 3 - 2] && z === A[i * 3 - 1] && !(mode === 'skirt' && y < 1.0 * q)) { for (let c = 0; c < 4; c++) { const b = si[o - 4 + c]; si[o + c] = b >= BI.legL ? b + (R1 ? 3 : -3) : b >= BI.armL ? b + (R1 ? 3 : -3) : b; sw[o + c] = sw[o - 4 + c]; } continue; } // the twin of the vertex before
    // keep the side of the chest from following the arm, and the other way round; wide enough that the cloth of the armpit does not fold through itself when the arm goes forward
    const xm = (P.shx + (P.shy - y) * Math.tan(APOSE) + .08 * t) / 2 + .012 * t, below = sstep(P.shy - .005 * q, P.shy - .06 * q, y), sb = (.07 + .05 * sstep(.02 * t, -.04 * t, z)) * t, arm = sstep(xm - sb, xm + sb, ax), fa = lerp(1, arm, below), ft = lerp(1, 1 - arm, below); let m = 9;
    for (let k = 0; k < n; k++) { const s = seg[k]; D[k] = sdC(ax, y, z, s[1], s[2], 0, s[3], s[4], 0, s[5]); W[k] = k === 4 || k === 5 ? fa : ft; if (W[k] > .4 && D[k] < m) m = D[k]; }
    for (let k = 0; k < n; k++) { const v = Math.max(0, 1 - (D[k] - m) / bl); W[k] *= v * v; }
    // only what lies outside the shoulder goes up with a raised arm, the chest keeps its side
    const in4 = W[4]; W[4] *= sstep(P.shx - .06 * t, P.shx + .02 * t, ax + Math.max(0, y - P.shy) * .6); if (W[2] + W[1] < .05) W[2] += in4 - W[4];
    // elbows and knees change over across the joint, sharply on the inside of the bend and widely outside
    for (const j of J) { const sum2 = W[j[0]] + W[j[0] + 1]; if (!sum2) continue; const along = (ax - j[1]) * j[3] + (y - j[2]) * j[4], h = (j[5] + j[6] * clamp(z * j[7] / (.03 * t), -1, 1)) * q, v = sstep(-h, h, along); W[j[0]] = sum2 * (1 - v); W[j[0] + 1] = sum2 * v; }
    let sum = 0;
    for (let c = 0; c < 4; c++) { let b = 0; for (let k = 1; k < n; k++) if (W[k] > W[b]) b = k; const v = Math.max(0, W[b]); si[o + c] = seg[b][0] + R1 * seg[b][6]; sw[o + c] = v; sum += v; W[b] = -1; }
    if (sum) for (let c = 0; c < 4; c++) sw[o + c] /= sum; else sw[o] = 1;
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
}
/** a second shape for whatever hangs below the waist, worn when the legs are up: it lies on the thighs, closes underneath and falls from the knees.
    Kept as the way from the standing shape, which the bones then carry to the place meant for it.
    Not a morph target: with the textures of the cloth shader three.js then dropped whole garments */
function sitShape(g, P, over) { // over: it lies on trousers (2: an apron, already below the belly)
  if (g.userData.sit) return g;
  const { q, t } = P, p = g.attributes.position, A = p.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, n = p.count;
  const turn = (x, y, rx, rz = 0) => new THREE.Matrix4().makeTranslation(x, y, 0).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz))).multiply(new THREE.Matrix4().makeTranslation(-x, -y, 0));
  const kn = .09 * P.w, M = {}; for (const s of [1, -1]) { const side = s > 0 ? 'L' : 'R'; M[BI['leg' + side]] = turn(s * P.hx, P.hip, -1.48, s * .1); M[BI['shin' + side]] = M[BI['leg' + side]].clone().multiply(turn(s * kn, P.knee, 1.42)); M[BI['foot' + side]] = M[BI['shin' + side]]; }
  const K = new THREE.Vector3(kn, P.knee, 0).applyMatrix4(M[BI.legL]), L = P.hip - P.knee, ty = (K.y - P.hip) / L, tz = K.z / L, spread = K.x - kn;
  const to = new Float32Array(A.length), at = new Float32Array(A), back = [], ease = new Float32Array(n), v = new THREE.Vector3(), B = new THREE.Matrix4(), E = B.elements, big = over === 2 ? .006 * Math.max(0, P.bu) + .012 : .01 * Math.max(0, P.bu) + (over ? .028 : 0); let low0 = 9; for (let i = 1; i < A.length; i += 3) low0 = Math.min(low0, A[i]); const span = low0 < P.knee - .12 * q ? .3 : .6; // cloth sags a little between the thighs, a long skirt lies taut from knee to knee
  for (let i = 0; i < n; i++) {
    const x = A[i * 3], y = A[i * 3 + 1], z = A[i * 3 + 2], d = P.hip - y, w = over === 2 ? sstep(-.08 * q, .06 * q, d) : sstep(.02 * q, .17 * q, d);
    to[i * 3] = x; to[i * 3 + 1] = y; to[i * 3 + 2] = z; if (d < -.1 * q) continue;
    E.fill(0); E[15] = 1; for (let c = 0; c < 4; c++) { const wt = sw[i * 4 + c], m = M[si[i * 4 + c]]; if (!wt) continue; for (let k = 0; k < 15; k++) E[k] += wt * (m ? m.elements[k] : k % 5 ? 0 : 1); }
    v.set(x, y, z).applyMatrix4(B); const moves = w || over && z < 0 && d > -.06 * q; if (moves) {
    // along the thigh, round the knee, then straight down
    const a = sstep(L - .07 * q, L + .07 * q, d), dy = ty * (1 - a) - a, dz = tz * (1 - a), U = 1 / Math.hypot(dy, dz), far = Math.max(0, d - L);
    const cy = d < L ? P.hip + ty * d : K.y - far, cz = d < L ? tz * d : K.z, ny = dz * U, nz = -dy * U;
    // the cloth keeps its ruffles but no longer stands away from the leg
    const h = clamp(d / L, 0, 1), up = (lerp(.098, .074, h) + big) * t, low = (lerp(.088, .066, h) + big + (over ? .024 + .02 * Math.max(0, P.bu) + .035 * (1 - sstep(.03, .09, Math.abs(x))) : 0)) * t, zr = z + .012 * t, dip = 1 - (1 - sstep(.01 * t, .085 * t, Math.abs(x))) * sstep(.25, .8, h) * (over ? 0 : zr > 0 ? span : 1), off = (zr > up ? up + (zr - up) * .1 : zr < -low ? -low + (zr + low) * .1 : zr) * lerp(.12, 1, dip); // and sags between them
    const side = sstep(-.09 * P.w, .09 * P.w, x) * 2 - 1, out = Math.max(0, Math.abs(x) - P.hx - (over ? .095 + .02 * Math.max(0, P.bu) : .07 + .03 * Math.max(0, P.bu)) * t), nx = x * (over ? 1.05 + .05 * Math.max(0, P.bu) : 1) - Math.sign(x) * out * (over ? .2 : .6) + side * spread * Math.min(1, d / L);
    v.x += (nx - v.x) * w; v.y += (cy + ny * off - out * 1.1 * (1 - a) - v.y) * w; v.z += (cz + nz * off - v.z) * w; if (over && zr < 0) v.z += (Math.min(v.z, z + .002 * t) - v.z) * (1 - sstep(.14 * q, .3 * q, d)) * sstep(0, .07 * t, -z); // the back stays behind the seat of the trousers
    } at[i * 3] = v.x; at[i * 3 + 1] = v.y; at[i * 3 + 2] = v.z; ease[i] = sstep(-.1 * q, -.02 * q, d); back[i] = B.invert().clone(); if (moves) { v.applyMatrix4(B); to[i * 3] = v.x; to[i * 3 + 1] = v.y; to[i * 3 + 2] = v.z; }
  }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(at, 3)); h.setIndex(g.index); h.computeVertexNormals(); // the light falls on the cloth as it lies on the lap; the bones turn it there
  const N = h.attributes.normal.array, N0 = g.attributes.normal.array, dp = new Float32Array(A.length), dn = new Float32Array(A.length);
  for (let i = 0; i < n; i++) { const o = i * 3, m = back[i]; for (let k = 0; k < 3; k++) dp[o + k] = to[o + k] - A[o + k]; if (!m) continue; const e = m.elements, a = N[o], b = N[o + 1], c = N[o + 2]; v.set(e[0] * a + e[4] * b + e[8] * c, e[1] * a + e[5] * b + e[9] * c, e[2] * a + e[6] * b + e[10] * c).normalize(); dn[o] = (v.x - N0[o]) * ease[i]; dn[o + 1] = (v.y - N0[o + 1]) * ease[i]; dn[o + 2] = (v.z - N0[o + 2]) * ease[i]; }
  g.userData.sit = { position: dp, normal: dn }; return g;
}
/** gives one figure's garment that shape, v = 0 standing to 1 sitting; its own copy of the geometry is made the first time.
    Standing it wears the shared one again. _full = what the distance hook in 4d-looks takes for the whole shape */
function seatCloth(m, v) {
  const u = m.userData; u.v = v; /* first: whatever goes wrong here goes wrong once, not in every picture */ if (!(u.home || m._full || m.geometry).userData.sit) return; if (!u.home) { const h = u.home = m._full || m.geometry, c = u.own = new THREE.BufferGeometry(); c.setIndex(h.index.clone()); for (const n in h.attributes) c.setAttribute(n, h.attributes[n].clone()); c.userData.own = 1; }
  if (v) for (const n of ['position', 'normal']) { const a = u.own.attributes[n], A = a.array, B = u.home.attributes[n].array, d = u.home.userData.sit[n]; for (let i = 0; i < d.length; i++) A[i] = B[i] + v * d[i]; a.needsUpdate = true; }
  m.geometry = v ? u.own : u.home; if (m._full) m._full = m.geometry;
}
/** how wide what a figure wears is at a height, the sleeves left out: hands keep outside it */
function widthAt(P, y, list) {
  let w = 0; const s = Math.tan(APOSE);
  for (const g of list) { if (!g) continue; const A = g.attributes.position.array; for (let i = 0; i < A.length; i += 3) { const x = Math.abs(A[i]); if (x > w && Math.abs(A[i + 1] - y) < .04 && Math.abs(A[i + 2]) < .09 && x < P.shx + (P.shy - A[i + 1]) * s - .05 - .06 * P.q) w = x; } }
  return w;
}
/** and how far it stands out in front there */
function frontAt(P, y, list) { let w = 0; for (const g of list) { if (!g) continue; const A = g.attributes.position.array; for (let i = 0; i < A.length; i += 3) if (A[i + 2] > w && Math.abs(A[i + 1] - y) < .05 && Math.abs(A[i]) < .09) w = A[i + 2]; } return w; }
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
/** a relaxed left hand: palm towards -x, thumb forward, fingers curling a little */
const handGeo = () => geo('hand', () => {
  const S0 = []; // finger segments: [ax, ay, az, bx, by, bz, r1, r2]
  [[-.0272, .86, .0077], [-.0092, .97, .0083], [.009, 1, .0085], [.0272, .92, .0082]].forEach(([z, l, r], i) => { let x = 0, y = -.078 + Math.abs(i - 2) * .003, a = .1 + (3 - i) * .05, zz = z; for (const [len, bend, k] of [[.036, .24, 1], [.024, .3, .92], [.019, .2, .82]]) { const nx = x - Math.sin(a) * len * l, ny = y - Math.cos(a) * len * l, z2 = zz + z * .05; S0.push([x, y, zz, nx, ny, z2, r * k, r * k * .93]); x = nx; y = ny; zz = z2; a += bend; } });
  return meshSDF((x, y, z) => {
    let d = sdC(x, y, z * .9, 0, .025, 0, 0, -.015, 0, .0225, .0225); d = smin(d, sdE(x + .001, y + .05, z + .001, .0135, .042, .0375), .02); d = smin(d, sdE(x + .008, y + .036, z - .018, .012, .024, .014), .012);
    let e = 1; for (const s of S0) e = smin(e, sdC(x, y, z, ...s), .0012); d = smin(d, e, .006);
    return smin(d, smin(sdC(x, y, z, -.004, -.02, .022, -.012, -.05, .046, .0118, .0098), sdC(x, y, z, -.012, -.05, .046, -.019, -.079, .053, .0098, .0078), .004), .01);
  }, [-.06, -.175, -.055], [.04, .055, .075], .0052);
});
/** the same with its weights on the bones of the fingers */
const handSkin = k => geo('hand' + k, () => { const h = handGeo(), g = new THREE.BufferGeometry(), p = h.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), o = BONES.length + (k === 'L' ? 0 : 4); for (const a of ['position', 'normal']) g.setAttribute(a, h.attributes[a]); g.setIndex(h.index);
  for (let i = 0; i < n; i++) { const y = p.getY(i), z = p.getZ(i), f = z > .0375 ? 0 : sstep(-.068, -.086, y), e = sstep(-.104, -.12, y), j = z > .0182 ? 0 : 2; si.set([BI['hand' + k], o + j, o + j + 1, 0], i * 4); sw.set([1 - f, f * (1 - e), f * e, 0], i * 4); }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g; });
/* ---------- feet: 0 sneakers, 1 smart, 2 boots, 3 bare; origin at the ankle ---------- */
const shoeF = k => (x, y, z) => {
  const bx = x - .006 * sstep(-.02, .1, z); // toes turn in a little
  if (k === 3) { let d = sdC(bx, y, z, 0, -.052, -.034, 0, -.067, .072, .03, .021); d = smin(d, sdC(x, y, z, 0, .03, -.01, 0, -.04, -.014, .0275, .031), .03); d = smin(d, sdE(bx, y + .062, z - .062, .037, .02, .035), .02); let e = 1; for (let i = 0; i < 5; i++) e = Math.min(e, sdE(bx + .0265 - i * .0125, y + .0725, z - .099 - [.0, .006, .01, .012, .014][i], .0068 + (i === 4 ? .0035 : 0), .0098 + (i === 4 ? .0022 : 0), .0205)); return smin(d, e, .007); }
  let d = sdC(bx, y, z, 0, -.046, -.034, 0, -.057, .075, .037, k === 1 ? .031 : .035); d = smin(d, sdE(bx, y + .06, z - (k === 1 ? .1 : .088), k === 1 ? .034 : .04, k === 1 ? .021 : .029, k === 1 ? .056 : .048), .025); d = smin(d, sdE(x, y + .052, z + .038, .035, .042, .036), .02);
  return smin(d, k === 2 ? sdC(x, y, z, 0, .1, -.014, 0, -.04, -.012, .05, .043) : sdC(x, y, z, 0, .008, -.01, 0, -.04, -.01, .04, .043), .022);
};
/** low = under long trousers, where a boot needs no shaft */
const shoeGeo = (k, low) => geo('shoe' + k + low, () => { const f = shoeF(k), top = low ? .03 : [.012, .004, .095, .04][k], op = k < 2 ? 1 : 0; return meshSDF((x, y, z) => { let d = smax(smax(f(x, y, z), (k === 3 ? -.084 : -.07) - y, .006), y - top - op * Math.max(0, -z) * .25, .005); return op ? smax(d, -sdC(x, y, z, 0, .06, -.012, 0, -.004, -.01, .034, .03), .004) : d; }, [-.07, -.1, -.1], [.07, top + .03, .17], .0068); });
const soleGeo = k => geo('sole' + k, () => { const f = shoeF(k), up = [.06, .073, .07][k], o = [.0045, .0025, .005][k]; return meshSDF((x, y, z) => { let d = smax(smax(f(x, y, z) - o, -.086 - y, .004), y + up - (k === 0 ? sstep(.07, .13, z) * .008 : 0), .003); return k ? smax(d, -Math.max(Math.abs(z - .022) - .03, y + .0785), .003) : d; }, [-.07, -.1, -.1], [.07, -.03, .18], .0066); });

/* ---------- heads ---------- */
/** every measure of a face in head space (metres, eyes near y 0); shared by the sculpt and the face shader */
/** the body's own neck as a distance field, seen from the head: the head ends on exactly this */
function neckOf(P) {
  let F; return (x, y, z) => { F ??= bodyFns(P); const X = x * P.hs, Y = (y + .082) * P.hs + 1.5 * P.q, Z = (z + .022) * P.hs, c = F.neck(X, Y, Z); return (y > -.04 || c > .025 ? c : smin(F.torso(X, Y, Z), c, .04 * P.t)) / P.hs; };
}
function faceOf(l, age, g) {
  const b = PROP[age][3], big = !little({ age }) && age !== 'child', f = g === 'f' ? 1 : 0, F1 = big ? f : .5, k = v => (v - .5) * 2, kd = 1 - .6 * b, old = age === 'elder' ? 1 : 0;
  // what the sliders do not say comes out of them all the same, so that no two faces are alike
  const h = i => hash1(Math.round(l.fw * 100) * 7 + Math.round(l.jaw * 100) * 13 + Math.round(l.nose * 100) * 29 + i * 71) - .5;
  const P = proportions(age, g, l.build, l.preg), nk = neckOf(P);
  // the cut of the whole face: oval, long, round, square, heart, narrow; [width, length, cheekbones, jaw, chin, eye distance]
  const cut = [[1, 0, 0, 0, 0, 0], [.975, .75, -.001, -.002, -.001, -.3], [1.03, -.65, .002, .005, .002, .4], [1.01, -.15, 0, .0075, .0065, .2], [1.02, .1, .003, -.0055, -.0045, .3], [.945, .35, -.002, -.003, -.001, -.5]][Math.min(5, (h(31) + .5) * 6 | 0)], kb = 1 - .7 * b;
  const W = (.985 + .068 * k(l.fw)) * (1 + (cut[0] - 1) * kb) * (1 - .03 * F1 * (1 - b)), eS = 1 + .085 * k(l.eyeS) + .24 * b + .085 * F1 * (1 - b);
  return { b, W, nk, f: F1, old, bu: Math.max(0, ((l.build ?? .5) - .5) * 2 + .4 * (l.preg || 0)), jaw: Math.max(0, l.jaw * (1 - .55 * F1) + .06 * (1 - F1) + .7 * h(17) * (1 - b)), cheek: k(l.cheek) + 1.1 * h(13), chin: (k(l.chin) + .8 * h(14) * (1.2 - F1)) * kd, nose: (k(l.nose) + 1.1 * h(15)) * kd, noseW: (1 + .24 * k(l.noseW) + .26 * h(16)) * (1 - .15 * F1 + .02 * old) * (1 - .1 * b),
    len: (.6 * h(1) + cut[1] + .12 * k(l.chin)) * (1 - b), tipUp: h(2) * 2, bw: h(3), cc: cut[2] * kb, cj: cut[3] * kb, cch: cut[4] * kb, ex: .0315 * (.97 + .03 * W) + .001 * b + (.0032 * h(4) + .0022 * cut[5]) * kd, ey: .003 - .0115 * b + .0018 * h(5) * kd, ny: -.0015 * b - .0052 * h(19) * kd, ew: .0146 * eS, eu: .0062 * eS * (1 + .1 * b - .14 * old) * (.93 + .14 * hash1(l.fw * 97 + l.jaw * 53 + l.nose * 31 + 7)), el: .0053 * eS * (1 + .1 * b - .08 * old), tilt: .036 + .13 * k(l.eyeT) + .045 * F1 * (1 - b),
    my: -.0615 + .002 * b + .0036 * h(6) * kd, mw: (.0251 - .0012 * F1 + .0012 * k(l.lips) + .0062 * h(7)) * (1 - .3 * b), lu: (.0049 + .0019 * F1 + .0025 * k(l.lips) + .0026 * h(8)) * (1 - .1 * b) * (1 - .3 * old), ll: (.0083 + .0019 * F1 + .0028 * k(l.lips) + .0032 * h(9)) * (1 - .12 * b) * (1 - .2 * old),
    by: .0247 - .0085 * b + .0012 * F1 + .0026 * h(10) * kd, bt: (.0034 - .0013 * F1 + .0013 * k(l.brow) + .0016 * h(18)) * (1 - .4 * b), arch: .0042 + .0028 * F1 - .001 * b + .0034 * h(11), bx: .0118 + .001 * F1 + .002 * h(12) };
}
const eyeR = m => .0178 * Math.max(1, m.ew / .0162), eyeZ = m => .0753 - eyeR(m) + .0005 * m.b;
function skullF(m) { const { W, b } = m; return (x, y, z) => smin(sdE(x, y - .03, z + .016, .0765 * W, .089 + .002 * b, .096), sdE(x, y - .04, z - .02, .0635 * W, .062, .064), .03); }
function headF(m, nr) {
  const { W, b, f, jaw, cheek, chin, nose, old } = m, S0 = skullF(m), k1 = 1 - b, nw = m.noseW * (1 - .12 * b), ny = m.ny, ER = eyeR(m), ez = eyeZ(m), jx = (.0405 + .0135 * jaw) * W * (1 - .05 * b) * (1 - .11 * f * k1), jy = -.05 - .006 * jaw + .006 * b - .006 * m.len, cy = -.0925 - .0045 * chin + .0085 * b - .008 * m.len, cz = .0614 + .0022 * chin - .0105 * b, cw = .0115 + .008 * jaw * k1 - .0025 * f * k1;
  const fat = clamp(m.bu + 1.2 * b, 0, 1), lean = (1 - fat) * (1 + 1.2 * old) * (1 - .25 * cheek);
  const wc = (.0655 + .0016 * cheek + .003 * m.bu + m.cc) * W, wj = (.0535 + .0105 * jaw * k1 - .0035 * f * k1 + .002 * b + .006 * fat + m.cj) * W, wch = .019 + .006 * jaw * k1 - .004 * f * k1 + .006 * fat + m.cch;
  const apple = (.028 + .026 * f + .05 * b + .05 * fat + .014 * cheek) * (1 - .6 * old), sunk = old * .022 * lean, jowl = old * .035, bell = u => Math.exp(-u * u);
  const tipZ = .0975 + .0065 * nose - .0105 * b, tipY = -.0243 + .001 * b - .002 * nose + ny + .0015 * b + .0022 * m.tipUp * k1 - .0022 * old;
  // the neck is the body's own, a hair wider so that it covers it, and dives into it right under the jaw: no step, no second neck
  const neck = (x, y, z) => m.nk(x, y, z) - .0014 + .0036 * sstep(-.066, -.088, y) + .0045 * sstep(-.098, -.125, y);
  return (x, y, z) => {
    const ax = Math.abs(x); let d = S0(x, y, z); if (y > .075 || z < -.075) return y > .075 ? d : smin(d, neck(x, y, z), .02);
    if (y < .05) {   // the lower face is ONE surface, drawn as half widths and front depth from below the eyes to the jaw edge; cheeks, chin and the mouth are gentle swellings of it, so that there is no seam or hollow between them
      const t1 = sstep(-.008, -.092, y), t2 = clamp((-.056 - y) / (-.056 - cy + .008), 0, 1), w = lerp(lerp(wc, wj, t1), wch, t2 ** 1.9) * (1 - .09 * sstep(-.014, .022, y)), dz = z - .014, kf = lerp(.019, .005, sstep(.004, -.026, y));
      if (!(z <= .014 && Math.max((Math.max(ax / w, -dz / .05) - 1) * Math.min(w, .05) * .9, y - .02) > d + kf)) { // else it lies too far off to change anything
      const zf = .064 - .005 * t2 + .0024 * bell((y - m.my) / .027) * bell(x / .04) + (.0032 + .0014 * chin) * bell((y - cy - .004) / .016) * bell(x / (wch * 1.5)), zr = z > .014 ? zf : .05;
      const u = Math.abs(x) / w, v = Math.abs(dz) / zr, e = (u ** 2.7 + v ** 2.7) ** (1 / 2.7), at = (x0, y0, sx, sy) => bell((Math.abs(x) - x0) / sx) * bell((y - y0) / sy);
      const swell = z > .014 ? (apple * at(.033, -.035, .02, .019) + (.022 + .014 * cheek) * at(.052, -.022, .019, .018) + .055 * lean * at(.058, -.044, .02, .021) - (old ? sunk * at(.048, -.052, .022, .025) - jowl * at(.03, -.077, .016, .014) : 0)) * sstep(.014, .034, z) : 0;
      const yb = cy - .0105 + (jy - .02 - cy + .0105) * clamp((.064 - z) / .058, 0, 1) ** 1.15;                        // under side: the jaw line rises to its angle below the ear
      d = smin(d, smax(smax((e - 1 - swell) * Math.min(w, zr) * .9, yb - y, .014), y - .02, .02), kf); }
    }
    d = smin(d, sdC(ax, y, z, .0505 * W, -.015, .036, .0585 * W, -.009, .01, .0085, .005), .03);
    if (z > .02) {
      d = smin(d, sdC(ax, y, z, .006, .0215 - .008 * b, .0765 - .003 * b, .043 * W, .0245 - .008 * b, .058, .0085 - .0015 * f - .002 * b, .0075), .018);     // brow ridge
      d = smax(d, -sdE(ax - m.ex + .002, y - m.ey - .001, z - .0915 - .002 * b + .0016 * old, .0215, .0145, .0165), .016);                          // sockets
      d = smin(d, sdS(ax - m.ex, y - m.ey, z - ez, ER + .0011), .0055);                                                 // lids over the eyeball
      d = smin(d, sdC(x, y, z, 0, .017 - .008 * b, .0755 - .006 * b, 0, tipY + .008, tipZ - .0035, (.0056 + .0009 * (1 - f)) * nw * (1 + .35 * m.bw), .007 * nw), .018); // bridge
      d = smin(d, sdE(x, y - tipY, z - tipZ, .0084 * nw, .0078, .0088), .009);                                          // tip
      d = smin(d, sdE(ax - .0096 * nw, y + .0288 - ny, z - tipZ + .0108, .0056 * nw, .0058, .0086), .012);                      // wings
      d = smin(d, sdE(x, y + .0325 - ny, z - tipZ + .006, .0036, .0042, .008), .006);
      d = smin(d, sdC(ax, y, z, .0045, -.006, .081 - .003 * b, .0095 * nw, -.0215 + ny, tipZ - .019, .0035, .0058 * nw), .011);   // the side of the nose runs into the cheek, without a pit beside it
      d = smax(d, -sdE(ax - .0056 * nw, y + .0385 - ny, z - tipZ + .0035, .0024 * nw, .0024, .0045), .005);                       // nostrils
      const mz = .0792 - .003 * b - 14 * x * x;                                                                          // lips sit on a curved muzzle
      // the mesh is coarser than a lip's edge: soft volumes here, the outline, the seam and the corners are the shader's
      d = smin(d, sdC(ax, y, z, 0, m.my + .0032, mz - .0004, m.mw * .78, m.my + .0006, mz - .0042, .0028 + m.lu * .3, .0016), .007);
      d = smin(d, sdC(ax, y, z, 0, m.my - .0052, mz - .0008, m.mw * .58, m.my - .0044, mz - .0035, .0031 + m.ll * .3, .002), .0075);
      d = smax(d, -sdE(x, y - m.my + .0172, z - mz - .0166, .019, .006, .0085), .014);                                  // dip above the chin
    }
    if (ax > .055) {                                                                                                  // ears
      const zz = z + .0135, ez2 = zz * 1.1, ey2 = (y + .003 - zz * .15) * 1.11, xx = ax - .0755 * W + ez2 * .36 - .0012, rr = Math.hypot(ey2 / 1.55, ez2); let e = sdE(xx, ey2, ez2, .0052, .0255, .0164);
      e = smin(e, Math.hypot(rr - .0128, xx - .0016) - .0042, .006); e = smax(e, -sdE(xx - .0092, ey2 + .001, ez2 - .002, .0054, .011, .0075), .006); e = smin(e, sdE(xx - .001, ey2 + .0228, ez2 - .0058, .0056, .0078, .0068), .006); e = smin(e, sdE(xx - .001, ey2 + .003, ez2 - .0128, .0045, .006, .0045), .006);
      d = smin(d, e, .0085);
    }
    return smin(d, neck(x, y, z), .02);
  };
}

/* ---------- hair ---------- */
/** strand coordinate, same as in the hair shader */
let flowF, flowX, flowY, flowZ, flowR; // the last answer: shape and hem of a style ask for the same place one after the other
const flowS = (fl, x, y, z) => fl === flowF && x === flowX && y === flowY && z === flowZ ? flowR : (flowF = fl, flowX = x, flowY = y, flowZ = z, flowR = flowOf(fl, x, y, z));
const flowOf = ([px, zb, zf, md], x, y, z) => { // md = 1 pulled back, 2 curly, below that combed from a parting, and how far the front of long hair falls back
  if (md === 1) return .085 * Math.atan2(x, y - .042 + (px > .5 ? .11 : 0)); if (md > 1) return x * .7 + z * .7; const dx = Math.abs(x - px); if (md) z += md * sstep(-.03, -.135, y) * sstep(-.11, -.03, z);
  let s = z > zf ? zf + .08 * Math.atan2(z - zf, dx) : z < zb ? zb - .08 * Math.atan2(zb - z, dx) : z; if (md) s += .8 * dx * (1 - sstep(-.01, .045, y)) * sstep(-.02, .045, z); return x < px ? 2 * zb - .2513 - s : s; };
/** ridges of strands that lie together, 0 in the furrows */
const tuft = (s, y) => 1 - Math.abs(2 * nz2(s * 52 + 1.3 * nz2(y * 17, s * 11) + 40, y * 8) - 1);
/** round locks of curls in a jittered grid: 1 on top of one, 0 between them */
const curl3 = (x, y, z) => { const i = Math.floor(x - .5), j = Math.floor(y - .5), k = Math.floor(z - .5); let d = 9; for (let n = 0; n < 8; n++) { const a = i + (n & 1), b = j + (n >> 1 & 1), c = k + (n >> 2), h = (a * 157 + b * 113 + c * 271) & 511, u = x - a - .5 - (NZ[h] - .5) * .7, v = y - b - .5 - (NZ[h + 71 & 511] - .5) * .7, w = z - c - .5 - (NZ[h + 193 & 511] - .5) * .7, q = u * u + v * v + w * w; if (q < d) d = q; } return Math.sqrt(Math.max(0, 1 - d / .56)); };
/** a tapering lock of hair along a curve through three points */
function lock(a, b, c, r0, r1, n = 5) {
  const p = [], bz = (u, i) => { const v = 1 - u; return v * v * a[i] + 2 * v * u * (2 * b[i] - (a[i] + c[i]) / 2) + u * u * c[i]; }; for (let i = 0; i <= n; i++) p.push([bz(i / n, 0), bz(i / n, 1), bz(i / n, 2), r0 * Math.sin(Math.PI * (.28 + .5 * i / n)) + (r1 - r0 * .64) * (i / n) ** 3]);
  const m = [0, 1, 2].map(i => (Math.min(...p.map(q => q[i])) + Math.max(...p.map(q => q[i]))) / 2), R1 = Math.max(...p.map(q => Math.hypot(q[0] - m[0], q[1] - m[1], q[2] - m[2]))) + r0;
  return (x, y, z) => { const o = Math.sqrt((x - m[0]) ** 2 + (y - m[1]) ** 2 + (z - m[2]) ** 2) - R1; if (o > .03) return o; let d = 9; for (let i = 0; i < n; i++) { const s = p[i], e = p[i + 1]; d = Math.min(d, sdC(x, y, z, s[0], s[1], s[2], e[0], e[1], e[2], s[3], e[3])); } return d; };
}
/** hair styles: f = shape, edge = metres to the nearest trimmed edge, fl = strand flow, tip = [fraying, waviness],
    line = hairline lift, paint = scalp colour under it, box, sym */
function hairOf(style, m, over = 0) { // over: long hair ends inside a hood (1), or falls outside a jacket (2)
  const S0 = skullF(m), W = m.W, ear = (x, y, z) => Math.hypot(Math.abs(x) - .079 * W, y + .002, z + .01);
  const line = (x, y, z, lift) => { const ax = Math.abs(x); return Math.min(.0685 + lift + (nz2(x * 75 + 9, 3) - .5) * .0036 + .003 * Math.exp(-(((ax - .047) / .011) ** 2)) + .0025 * sstep(.012, .04, ax) - 22 * Math.max(0, ax - .042) ** 2 - y, z - .033 + .011 * Math.exp(-(((y - .018) / .02) ** 2))); }, depth = (x, y, z, lift) => { const ax = Math.abs(x), a = y - (.0685 + lift + .003 * Math.exp(-(((ax - .047) / .011) ** 2)) + .0025 * sstep(.012, .04, ax) - 22 * Math.max(0, ax - .042) ** 2), b = .033 - .011 * Math.exp(-(((y - .018) / .02) ** 2)) - z; return Math.hypot(Math.max(0, a), Math.max(0, b)); }, burn = (y, z) => Math.min(.007 - y, z + .006);
  /** a point o metres off the scalp, by angle round the head and up from level, in degrees */
  const O = (az, el, o) => { az *= Math.PI / 180; el *= Math.PI / 180; const x = Math.sin(az) * Math.cos(el), y = Math.sin(el), z = Math.cos(az) * Math.cos(el); let r = .15; for (let i = 0; i < 16; i++) { const v = S0(x * r, .03 + y * r, -.016 + z * r); r -= v * .95; if (v < .0003) break; } r += o; return [x * r, .03 + y * r, -.016 + z * r]; };
  const sweep = (a, r0, r1) => a.map(v => lock(...v.map(p => p.length < 4 ? O(...p) : p.slice(0, 3)), r0, r1));
  /** cap: hair of depth side..top over the skull, trimmed at the hairline, round the ears and at the nape */
  const cap = ({ side, top, lift = 0, nape = -.066, er = .031, amp = .003, fl, front = 0, y0 = .02, rag = .006, ramp = .03, clean = .0012 }) => {
    const cut = (x, y, z) => { const c = Math.max(line(x, y, z, lift), burn(y, z), nape - y, er ? er - ear(x, y, z) : -1); return c > .03 || c < -.03 ? c : c + (nz2(flowS(fl, x, y, z) * 95, 3) - .5) * rag * .6 * (y < -.03 ? 1 : .5); };
    const f = (x, y, z, s0 = S0(x, y, z)) => { const o = (lerp(side, top, sstep(y0, .1, y)) + front * sstep(.0, .07, z) * sstep(.05, .1, y)) * (.08 + .92 * sstep(-.001, ramp, Math.min(depth(x, y, z, lift), y - nape))); const s = flowS(fl, x, y, z); return s0 - o - amp * (nz2(s * 70, y * 9 + z * 7) - .5) * .8 - (amp ? (tuft(s * .75, y + z * .6) - .55) * (amp * .7 + .0008) : 0); };
    return { cut, raw: f, f: (x, y, z) => { const s = S0(x, y, z); if (s > .085) return s - .04; const c = cut(x, y, z); return c > .05 ? c : smax(f(x, y, z, s), c, .007); }, hem: (x, y, z) => { const e = -cut(x, y, z); return clean ? e * 1.5 + clean : e; } };
  };
  /** hanging hair: a shell from the crown to a length; the opening is a curve that falls from the parting past the temples */
  const hang = ({ o, len, wide = 0, back = 0, open = .05, fall = -.03, amp = .004, fl, curl = 0, wave = 0, rag = .02, lift = 0, bang = null }) => {
    if (over === 1) len = Math.max(len, -.125); const off = over === 2 ? .014 : 0;
    const ragL = wave ? .6 : 1, px = fl[0], face = (x, y, z, s) => { const t = Math.abs(x - px) / (.073 * W + (x > px ? -px : px)); return Math.min(.0775 + lift - .07 * t * t - y + .0025 * (nz2(s * 60, 2) - .5), z - lerp(open, fall, sstep(-.03, -.135, y)) - .004 * (nz2(s * 40, 9) - .5)); };
    const low = (x, y, z) => len + .034 * sstep(.02, .11, Math.abs(x)) * (1 - sstep(-.14, -.1, len)) - y;
    const cut = (x, y, z) => { const s = flowS(fl, x, y, z), r = (nz2(s * 75, 5) - .5) * rag, fr = face(x, y, z, s); return Math.max(bang === null ? fr : Math.min(fr, bang + r * .7 + (tuft(s * .6, 0) - .5) * .014 - y), low(x, y, z) + r + (tuft(s * .55, .3) - .6) * .03 * ragL); };
    const f = (x, y, z) => { const s = flowS(fl, x, y, z), dn = sstep(.02, len, y), wv = wave * Math.sin(y * 62) * sstep(.03, -.06, y); let d = S0(x, y, z) - o * (bang === null ? .4 + .6 * sstep(-.004, .03, -face(x, y, z, s)) : 1) - (bang === null ? .003 * sstep(.002, .02, Math.abs(x - px)) * sstep(.05, .09, y) : 0); const tw = .0775 * W + o + wide * sstep(.02, -.08, y) - curl * sstep(len + .05, len, y) + wv; d = smin(d, Math.max(sdE(x, 0, z + .012 + .03 * sstep(-.09, -.2, y) + off * sstep(-.05, -.12, y), tw - .02 * sstep(0, .05, y), 1, .094 + back - .02 * sstep(0, .05, y)), y - .045, len - .01 - y), .014); return d - amp * (nz2(s * 70, y * 6) - .5) * 1.4 * (1 + dn) - (amp ? (tuft(s, y * .55) - .55) * (.0042 + .003 * dn) : 0); };
    return { cut, raw: f, hem: (x, y, z) => { const s = flowS(fl, x, y, z), e = -face(x, y, z, s) * 2 + .013, dp = -1.6 * f(x, y, z); /* only the rim frays: where the cut goes through the thick of the hair, one cannot see through it */ return Math.min(Math.max(bang === null ? e : Math.max(e, y - bang + .003), dp + .006), -low(x, y, z) - (nz2(s * 75, 5) - .5) * rag - (tuft(s * .55, .3) - .6) * .03 * ragL + .008 + clamp(dp, 0, .012) * sstep(-.01, .02, z)); }, f: (x, y, z) => smax(f(x, y, z), cut(x, y, z), .008) };
  };
  const out = (c, fl, o = {}) => { const add = o.add, bare = o.f || ((x, y, z) => { let d = c.f(x, y, z); if (add) for (const a of add) d = smin(d, a(x, y, z), o.k || .008); return d; }); return { f: bare, edge: o.edge || ((x, y, z) => { let e = c.hem ? c.hem(x, y, z) : -c.cut(x, y, z); if (add && e < .03) for (const a of add) if (a(x, y, z) < .0075) return Math.max(e, .03); return e; }), fl, tip: o.tip || [.42, 0], line: o.line || 0, paint: o.paint ?? .92, e0: o.e0 || .001, lo: o.lo || [-.13, -.1, -.14], hi: o.hi || [.13, .17, .13], sym: o.sym || 0, h: o.h || .00625, sm: o.sm /* what a band over the head lies on: no curls, no knots */ }; };
  const A2 = [0, -.02, .02, 0], back = [0, 0, 0, 1], comb = [1, 0, 0, 1], mess = [172, 0, 0, 2], frizz = [225, 0, 0, 2];
  /** a tail: strands round a core, each ending somewhere else */
  const tail = (x0, y0, z0, x1, y1, z1, x2, y2, z2, r) => { const l = [lock([x0, y0, z0], [x1, y1, z1], [x2, y2, z2], r * .9, r * .3, 6)]; for (let i = 0; i < 7; i++) { const a = i * .898 + .3, c = Math.cos(a) * r, w = Math.sin(a) * r, k = .84 + .24 * hash1(i * 3 + 7), e = [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, z1 + (z2 - z1) * k]; l.push(lock([x0 + c * .2, y0, z0 + w * .2], [x1 + c * .72, y1 + (hash1(i) - .5) * r, z1 + w * .72], [e[0] + c * (.1 + .6 * hash1(i + 20)), e[1], e[2] + w * (.1 + .6 * hash1(i + 30))], r * .46, .0045, 6)); } return (x, y, z) => { let d = 9; for (const f of l) d = smin(d, f(x, y, z), .007); return d; }; };
  const slick = (o = {}) => cap({ side: .0115, top: .021, lift: -.002, fl: back, amp: .0006, er: .0265, nape: -.072, rag: .002, ramp: .046, front: 0, ...o });
  switch (style) {
    case 'crop': return out(cap({ side: .0045, top: .0105, fl: A2, amp: .0015, rag: .006 }), A2, { sym: 1, tip: [.4, 0] });
    case 'short': { const fl = [.03, -.02, .02, 0], c = cap({ side: .009, top: .019, fl, amp: .002, nape: -.07, rag: .004, ramp: .042 }); return out(c, fl, { add: sweep([[[22, 62, .006], [-5, 48, .014], [-40, 30, .004]], [[24, 58, .006], [2, 43, .012], [-20, 31, .003]], [[26, 55, .006], [38, 42, .01], [54, 25, .004]], [[15, 76, .006], [-32, 60, .016], [-66, 34, .006]], [[10, 68, .008], [-15, 52, .017], [-52, 30, .006]], [[40, 74, .006], [60, 58, .013], [78, 36, .005]]], .0115, .003), k: .012 }); }
    case 'spiky': { const c = cap({ side: .006, top: .012, fl: A2, amp: .002 }), L2 = []; for (let i = 0; i < 30; i++) { const az = i * 137.5, el = 40 + 50 * Math.sqrt((i + .5) / 30) * (i % 2 ? 1 : .7) + 8 * hash1(i + 4), a = O(az, Math.min(88, 132 - el), .002), n = [a[0], a[1] - .03, a[2] + .016], k = (.03 + .018 * hash1(i)) / Math.hypot(...n), t = [a[0] + n[0] * k * 1.05 + (hash1(i + 9) - .5) * .016, a[1] + n[1] * k, a[2] + n[2] * k + .014]; L2.push(lock(a, [(a[0] + t[0]) / 2 + n[0] * .05, (a[1] + t[1]) / 2 + .004, (a[2] + t[2]) / 2 - .003], t, .0115, .0022, 4)); } return out(c, A2, { add: L2, k: .004, hi: [.14, .2, .14], h: .0057, tip: [.3, 0] }); }
    case 'side part': { const fl = [.036, -.01, .015, 0], c = cap({ side: .006, top: .014, fl, amp: .0022, rag: .007 }); return out(c, fl, { add: sweep([[[28, 58, .004], [-8, 48, .013], [-50, 32, .004]], [[30, 70, .004], [-32, 66, .015], [-76, 38, .004]], [[70, 82, .004], [-70, 72, .014], [-98, 36, .003]], [[26, 47, .004], [4, 37, .010], [-30, 28, .003]], [[36, 54, .002], [52, 45, .007], [70, 30, .001]]], .0155, .004), k: .016, tip: [.4, 0] }); }
    case 'quiff': { const c = cap({ side: .0045, top: .012, fl: comb, amp: .002, rag: .006, lift: .002 }); return out(c, comb, { add: sweep([-34, -17, 0, 17, 34].map(a => [[a, 34, .004], [a * .95, 56, .034 - a * a * .000013], [a * .9 + 3, 86, .01]]), .016, .006), k: .014, tip: [.35, 0], hi: [.13, .18, .13] }); }
    case 'receding': { const cu = (x, y, z) => Math.max(y - .062 + .3 * Math.max(0, z) - .02 * (nz2(x * 60 + z * 80, y * 40) - .5) - .012 * sstep(0, -.08, z), line(x, y, z, 0), z + .024 - .5 * Math.max(0, -y), -.066 - y, .031 - ear(x, y, z)), f = (x, y, z) => S0(x, y, z) - (.002 + .0065 * sstep(0, .02, -cu(x, y, z))) - .003 * (tuft(z, y) - .5); return out({ cut: cu, f: (x, y, z) => smax(f(x, y, z), cu(x, y, z), .006) }, A2, { line: .014, paint: .3, tip: [1.1, 0] }); }
    case 'curly': case 'afro': { const af = style === 'afro', c = af ? { cut: (x, y, z) => Math.max(Math.min(.069 - 7 * x * x - y, z - .044 + .75 * Math.max(0, Math.abs(x) - .068)), Math.min(-.03 - y - .3 * z, z - .01), -.062 - y), raw: (x, y, z) => sdE(x, y - .05, z + .02, .12, .11, .116) } : cap({ side: .018, top: .03, fl: mess, amp: 0, er: .026, nape: -.076, rag: 0 }), q = af ? 58 : 50, f = (x, y, z) => c.raw(x, y, z) - (af ? .0065 : .0095) * (curl3(x * q, y * q, z * q) - .5) - (af ? .005 : .007) * (nz2(x * 38 + 9 * y, z * 38 + 20 * y) - .5); return out(c, af ? frizz : mess, { f: (x, y, z) => smax(f(x, y, z), c.cut(x, y, z), .012), edge: (x, y, z) => .0035 - c.cut(x, y, z), tip: [.45, 0], lo: [-.155, -.1, -.17], hi: [.155, .19, .13], h: .0062, sm: (x, y, z) => smax(c.raw(x, y, z) - .0045, c.cut(x, y, z), .012) }); }
    case 'pixie': { const fl = [.034, -.02, .02, 0], c = cap({ side: .0125, top: .019, fl, amp: .003, er: .024, nape: -.08, rag: .009 }); return out(c, fl, { add: sweep([[[24, 58, .006], [-12, 42, .013], [-52, 14, .005]], [[26, 50, .006], [0, 35, .012], [-31, 19, .004]], [[15, 74, .006], [-40, 58, .015], [-80, 16, .005]], [[30, 56, .006], [50, 40, .011], [72, 12, .004]], [[-86, 28, .01], [-92, 2, .011], [-86, -26, .006]], [[86, 28, .01], [92, 2, .011], [86, -26, .006]]], .0135, .0025), k: .012, tip: [.65, 0] }); }
    case 'bob': { const fl = [.022, -.02, .02, .026], c = hang({ o: .0165, len: -.098, wide: .017, back: .009, open: .046, fall: .02, curl: .012, fl, rag: .008 }); return out(c, fl, { tip: [.42, 0], e0: .001, lo: [-.13, -.14, -.15] }); }
    case 'long': { const fl = [.008, -.02, .02, .074], c = hang({ o: .016, len: -.262, wide: .013, back: .004, open: .044, curl: .013, fl, rag: .007 }); return out(c, fl, { tip: [.42, 0], e0: .001, lo: [-.13, -.31, -.15] }); }
    case 'waves': { const fl = [.03, -.02, .02, .096], c = hang({ o: .019, len: -.215, wide: .025, back: .01, open: .046, fall: -.05, fl, wave: .0045, curl: .014, rag: .006, amp: .006 }); return out(c, fl, { tip: [.42, .02], e0: .001, lo: [-.15, -.26, -.16], hi: [.15, .17, .14] }); }
    case 'fringe': { const fl = [0, -.02, .012, .072], c = hang({ o: .0165, len: -.18, wide: .013, back: .004, open: .042, curl: .012, fl, rag: .007, bang: .0305 }); return out(c, fl, { tip: [.5, 0], e0: .001, lo: [-.13, -.22, -.15] }); }
    case 'ponytail': { const c = slick(), t2 = tail(.002, .064, -.158, .006, -.012, -.184, .012, -.168, -.158, .035), tl = (x, y, z) => smin(sdC(x, y, z, 0, .086, -.108, .002, .064, -.158, .019, .025), t2(x, y, z), .022); return out(c, back, { f: (x, y, z) => { let d = c.f(x, y, z); d = smin(d, tl(x, y, z), .008); return smin(d, Math.hypot(Math.hypot(x, y - .082) - .0135, z + .121) - .0065, .003); }, edge: (x, y, z) => z < -.121 && tl(x, y, z) < .008 ? y + .178 : c.hem(x, y, z), tip: [.45, 0], h: .0065, e0: .001, lo: [-.13, -.205, -.24] }); }
    case 'pigtails': { const c = slick({ side: .0125 }), t2 = tail(.092, .028, -.03, .106, -.045, -.02, .101, -.15, -.006, .0185); return out(c, back, { f: (x, y, z) => smin(smin(c.f(x, y, z), t2(Math.abs(x), y, z), .008), sdE(Math.abs(x) - .094, y - .028, z + .03, .008, .013, .013), .004), edge: (x, y, z) => t2(Math.abs(x), y, z) < .008 ? y + .148 : c.hem(x, y, z), tip: [.45, 0], e0: .001, lo: [-.17, -.18, -.14], hi: [.17, .17, .13], sym: 1 }); }
    case 'bun': { const c = slick(); return out(c, back, { f: (x, y, z) => { const bx = x, by = y - .122, bz = z + .074, a = Math.atan2(bx, by), r = Math.hypot(bx, by); return smin(c.f(x, y, z), sdE(bx, by, bz, .0405, .037, .037) - .0032 * Math.sin(a * 2 + r * 260 + bz * 90), .007); }, edge: c.hem, tip: [.4, 0], e0: .001, lo: [-.13, -.1, -.16], hi: [.13, .18, .13] }); }
  }
  return HAIR2[style]?.({ cap, hang, out, sweep, tail, slick, O, S0, W, ear, line, m, over, A2, back, mess, frizz }) || null;
}
const hash1 = n => NZ[(n * 37 | 0) & 511];
/** beards and moustaches: a skin of hair over the lower face. cut = metres to the edge of the growth (negative inside); the mesh reaches
    3 mm past it for the shadow of the roots, lies on the skin there and gains its volume inwards, most at chin and jaw */
function beardOf(k, m, nr) {
  const H1 = headF(m, nr), my = m.my, mw = m.mw, cy = -.0925 - .0045 * m.chin + .0085 * m.b, W = m.W;
  const mo = (x, y, w, drop) => { const ax = Math.abs(x), u = ax / (mw * w); return Math.max(ax - mw * w, y - my - .0128 + .0045 * u * u * u, my + .0022 - y - drop * sstep(.35, .8, u) * (1.25 - .45 * u * u * u)); };
  /** the whole beard: under a line that falls from the sideburn past the cheek to the corner of the mouth */
  const full = (x, y, z) => { const ax = Math.abs(x), line = y - my + .0035 - .033 * sstep(.02, .071 * W, ax) - .004 * sstep(.05, .064, ax), burn = Math.max(.062 * W - ax, y - .034, z - .043 + y * .28);
    return Math.max(smin(line * .85, burn, .018), -.001 - z + Math.max(0, y + .05) * .2, -.115 - y, cy - .014 + ax * .42 - y - Math.max(0, z - .05)); };
  const goat = (x, y, z) => { const ax = Math.abs(x); return Math.max(Math.min(Math.max(ax - .023 + Math.max(0, cy + .004 - y) * .5, y - my + .0095), Math.max(Math.abs(ax - mw * 1.08) - .0045, y - my - .006, my - .016 - y)), .03 - z, cy - .016 - y); };
  const area = [0, 0,
    (x, y) => mo(x, y, 1.18, .0045), (x, y, z) => Math.min(mo(x, y, 1.12, .006), goat(x, y, z)), (x, y, z) => Math.min(mo(x, y, 1.2, .007), full(x, y, z))][k];
  const lip = (x, y) => (1 - Math.hypot(x / (mw * 1.02), (y - my + .0012) / .007)) * .007, ear = (x, y, z) => Math.abs(x) < .066 * W ? -1 : (1 - Math.hypot((y + .002) / .037, (z + .012) / .029)) * .031;
  const cut = (x, y, z) => { const a = Math.max(area(x, y, z), ear(x, y, z)); return z > .04 ? Math.max(a, lip(x, y)) : a; };
  // thickness: at the edge, inside, and a little more towards the chin. Kept short, close to the skin
  const [vol, chin, ramp] = k === 2 ? [.0038, 0, .005] : k === 3 ? [.0028, .0022, .01] : [.0028, .0043, .016];
  const lobe = (x, y, z) => (nz2(x * 240 + z * 90, y * 150) - .5);
  let tip = -9; if (k > 2) for (let y = cy - .02; y < my; y += .002) { let z = .13; for (let i = 0; i < 30; i++) { const v = H1(0, y, z); if (v < .0004) { tip = Math.max(tip, z * .74 - (y - cy) * .67); break; } z -= Math.max(.0006, v * .8); if (z < .04) break; } } // the beard is rounded off at the point of the chin, or it stands out like a spout from the side
  return { lo: -.135, soft: k === 2 ? .0068 : k === 3 ? .0095 : .022, cut,
    f: (x, y, z) => { const c = cut(x, y, z), in1 = sstep(.001, ramp, -c), t = .0013 + in1 * (vol + chin * sstep(my - .012, cy, y) + (k > 3 ? .005 * sstep(cy + .02, cy, y) * sstep(.095, .06, z) : 0)) + .0012 * lobe(x, y, z) * in1;
      const d = smax(H1(x, y, z) - t, c - .0034, .002); return k > 2 ? smax(d, z * .74 - (y - cy) * .67 - tip - .0022, .012) : d; } };
}
/** the colour of a beard follows the head: a shade darker and warmer; dyed in a colour no hair grows in, it keeps that of nature. grey = share of white hairs */
function beardLook(l, age, m) {
  const c = l.hairc, odd = c === 8 || c === 9 || c > 13 && c < 17, white = c === 7 || c === 10 || c === 11;
  const col = new THREE.Color(odd ? '#4a2f21' : c === 12 ? '#4d443d' : HAIRC[c]); if (!odd && !white) col.multiplyScalar(c === 5 || c === 4 ? .54 : c === 6 ? .58 : .82).multiply(new THREE.Color(1.04, .93, .86)); else if (white) col.multiplyScalar(.93);
  return ['#' + col.getHexString(), { fl: [m.my, m.mw, white ? 0 : Math.max(l.grey || 0, c === 12 ? .45 : age === 'elder' ? .25 : 0), 0], tip: [0, -1] }];
}
let headKey = (l, age, g) => ['h', age === 'teen' || age === 'adult' ? 1 : age, PROP[age][3], g === 'f' ? 1 : 0, ...['fw', 'cheek', 'jaw', 'chin', 'nose', 'noseW', 'lips', 'eyeS'].map(k => l[k].toFixed(2)), l.eyeT.toFixed(1), Math.round((l.build ?? .5) * 8), l.preg ? 1 : 0].join();
/** the edges of the lids: two narrow rolls of skin that give the eye opening its thickness. The formulas are those of the
    opening in the face shader; aLid = [how far this vertex comes down in a blink, which rim and row, depth on the way down or lift in a smile] */
function lidGeo(m, f) {
  const P = [], N = [], A = [], I = [], ER = eyeR(m), ez = eyeZ(m), K = 18, surf = (x, y) => { let z = .098; for (let i = 0; i < 40; i++) { const v = f(x, y, z); if (v < .0003) break; z -= Math.max(v * .9, .00015); } return z; };
  const grad = (x, y, z) => { const e = .0012, v = new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)); return v.normalize(); };
  const s = 1; for (const g of [1, -1]) {   // one eye is worked out, the other mirrored
    const o = P.length / 3;
    for (let i = 0; i <= K; i++) {
      const u = -Math.cos(i / K * Math.PI), uu = Math.max(0, 1 - u * u), top = m.eu * uu ** .6 * (1 - .13 * u), lo = -m.el * uu ** .72 * (1 + .2 * u), ex = u * m.ew, x = s * (m.ex + ex), at = d => m.ey + ex * m.tilt + (g > 0 ? top : lo) + g * d, th = .35 + .65 * Math.sqrt(uu);
      const ball = (X, y) => ez + Math.sqrt(Math.max(0, ER * ER - (X - s * m.ex) ** 2 - (y - m.ey) ** 2)), dz = g > 0 ? surf(x, m.ey + ex * m.tilt + lo) - surf(x, at(0)) : 0;
      [[.0016, 0], [.0006, .0006], [-.0001, .0004], [g > 0 ? -.0008 : -.0006, 0]].forEach(([d, lift], r) => {
        const y = at(d * th), S = surf(x, y), z = r === 3 ? ball(x, y) + .0002 : r === 2 ? Math.max(S, ball(x, y) + .0004) + lift * .4 : S + lift; P.push(x, y, z);
        const n = grad(x, y, S); if (r === 2) n.set(n.x * .5, -g * .25, 1).normalize(); if (r === 3) n.set(n.x * .5, -g * .8, .6).normalize(); N.push(n.x, n.y, n.z);
        A.push(g > 0 ? top - lo : 0, g * (r + 1), g > 0 ? dz : uu);
      });
      if (i) for (let r = 0; r < 3; r++) { const a = o + (i - 1) * 4 + r, b = a + 1, c = a + 4, d = c + 1; g > 0 ? I.push(a, b, c, c, b, d) : I.push(a, c, b, c, d, b); }
    }
  }
  const k = P.length / 3; for (let i = 0; i < k * 3; i += 3) { P.push(-P[i], P[i + 1], P[i + 2]); N.push(-N[i], N[i + 1], N[i + 2]); A.push(A[i], A[i + 1], A[i + 2]); }
  for (let i = 0, n = I.length; i < n; i += 3) I.push(I[i] + k, I[i + 2] + k, I[i + 1] + k);
  return { P, N, A, I };
}
function withLids(g, m, f) {
  const l = lidGeo(m, f), p = g.attributes.position.array, n = g.attributes.normal.array, k = p.length / 3, out = new THREE.BufferGeometry(), a = new Float32Array(p.length + l.A.length), pos = new Float32Array(p.length + l.P.length), nor = new Float32Array(pos.length);
  pos.set(p); pos.set(l.P, p.length); nor.set(n); nor.set(l.N, n.length); a.set(l.A, p.length);
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('aLid', new THREE.BufferAttribute(a, 3)); out.setIndex([...g.index.array, ...l.I.map(i => i + k)]); g.dispose(); return out;
}
/** fine near the face, and only half worked out */
/** evens out a meshed head: the mesher leaves every vertex a little off the surface, which shows as bands, dark flecks and a ragged jaw.
    Each one moves towards its neighbours, then back onto the surface, and the normals are averaged once over the ring around it */
function relax(g, f, nk, e = .0014) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = P.length, S = new Float32Array(n), C = new Float32Array(n / 3);
  const ring = (A, out) => { out.fill(0); C.fill(0); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3]; for (let c = 0; c < 3; c++) { out[a * 3 + c] += A[b * 3 + c]; out[b * 3 + c] += A[a * 3 + c]; } C[a]++; C[b]++; } };
  ring(P, S);
  for (let i = 0; i < n; i += 6) {   // the mesh is mirrored: every other vertex is the twin of the one before it
    const w = C[i / 3] || 1, x = lerp(P[i], S[i] / w, .7), y = lerp(P[i + 1], S[i + 1] / w, .7), z = lerp(P[i + 2], S[i + 2] / w, .7);
    const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
    const gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d, L = Math.hypot(gx, gy, gz) || 1, s = clamp((a + b + c + d) * .25 / Math.max(.6, L / (4 * e)), -.002, .002);
    P[i] = x - gx / L * s; P[i + 1] = y - gy / L * s; P[i + 2] = z - gz / L * s; N[i] = gx / L; N[i + 1] = gy / L; N[i + 2] = gz / L;
    P[i + 3] = -P[i]; P[i + 4] = P[i + 1]; P[i + 5] = P[i + 2]; N[i + 3] = -N[i]; N[i + 4] = N[i + 1]; N[i + 5] = N[i + 2];
  }
  ring(N, S);
  for (let i = 0; i < n; i += 3) { const w = 2 / (C[i / 3] || 1), x = N[i] + S[i] * w, y = N[i + 1] + S[i + 1] * w, z = N[i + 2] + S[i + 2] * w, L = Math.hypot(x, y, z) || 1; N[i] = x / L; N[i + 1] = y / L; N[i + 2] = z / L; }
  // where head and body cross on the neck, the head is lit as the body's neck is: no edge in the shading
  for (let i = 0; i < n; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2]; if (y > -.058) continue;
    const a = nk(x + e, y - e, z - e), b = nk(x - e, y - e, z + e), c = nk(x - e, y + e, z - e), d = nk(x + e, y + e, z + e), w = sstep(-.058, -.072, y) * sstep(.006, .003, Math.abs((a + b + c + d) * .25)); if (!w) continue;
    const gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d, l = Math.hypot(gx, gy, gz) || 1, X = lerp(N[i], gx / l, w), Y = lerp(N[i + 1], gy / l, w), Z = lerp(N[i + 2], gz / l, w), L = Math.hypot(X, Y, Z) || 1; N[i] = X / L; N[i + 1] = Y / L; N[i + 2] = Z / L;
  }
  return g;
}
const headGeo = (l, age, g, m, nr) => shape(headKey(l, age, g) + nr.toFixed(3), () => { const f = headF(m, nr); return withLids(relax(meshSDF(f, [-.1, -.138, -.125], [.1, .135, .115], .0047, (x, y, z) => y < -.1 && m.nk(x, y, z) < .003 /* its neck ends just under the joint; further down it would swing out behind */, 1, 1), f, m.nk), m, f); });
function hairGeo(style, m, d, over) {
  return shape('hair' + style + (over || '') + m.W.toFixed(2) + m.b + (m.hat || ''), () => { const S0 = skullF(m), g = meshSDF(d.f, over === 2 ? [d.lo[0], d.lo[1], d.lo[2] - .02] : d.lo, d.hi, d.h, (x, y, z) => S0(x, y, z) < -.006, d.sym), p = g.attributes.position, e = new Float32Array(p.count); for (let i = 0; i < p.count; i++) e[i] = clamp((d.edge(p.getX(i), p.getY(i), p.getZ(i)) - d.e0) / .021, 0, 1); g.setAttribute('aE', new THREE.BufferAttribute(e, 1)); return g; });
}
const eyeMats = {};
function eyeMat(ci) {
  return eyeMats[ci] || (eyeMats[ci] = stdMat({ roughness: .32, map: canvasTex(256, 256, (x, w) => {
    const c = [128, 128], R0 = 77, col = new THREE.Color(EYEC[ci]), css = (k, a = 1) => `rgba(${[col.r, col.g, col.b].map(v => Math.round(255 * Math.min(1, Math.pow(v, 1 / 2.2) * k)))},${a})`, disc = (r, fill, px = 128, py = 128) => { x.fillStyle = fill; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }, rad = (px, py, r0, r1, ...stops) => { const g = x.createRadialGradient(px, py, r0, px, py, r1); stops.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
    x.fillStyle = rad(128, 128, 60, 170, [0, '#d6ccc4'], [.55, '#c9bbb1'], [1, '#a98578']); x.fillRect(0, 0, w, w);
    disc(R0 + 6, rad(128, 128, R0 - 6, R0 + 6, [0, 'rgba(62,44,36,.75)'], [1, 'rgba(62,44,36,0)']));                                  // soft outer edge
    disc(R0, rad(128, 128, 22, R0, [0, css(.9)], [.4, css(1.05)], [.72, css(.82)], [.9, css(.5)], [1, css(.28)]));
    for (let i = 0; i < 190; i++) { const a = i / 190 * 6.283 + .02 * hash1(i + 3), r1 = 29 + 8 * hash1(i), r2 = 44 + 24 * hash1(i + 200); x.strokeStyle = i % 3 ? css(1.7, .28) : 'rgba(12,8,6,.3)'; x.lineWidth = 1.2 + hash1(i + 50); x.beginPath(); x.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); x.quadraticCurveTo(128 + Math.cos(a + .06) * (r1 + r2) / 2, 128 + Math.sin(a + .06) * (r1 + r2) / 2, 128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2); x.stroke(); }
    disc(R0, rad(128, 184, 6, 74, [0, css(2.1, .55)], [1, css(2.1, 0)]));                                                            // light gathers low in the iris
    const g = x.createLinearGradient(0, 128 - R0, 0, 140); g.addColorStop(0, 'rgba(8,4,2,.6)'); g.addColorStop(1, 'rgba(8,4,2,0)'); disc(R0, g);
    disc(33, rad(128, 128, 24, 33, [0, '#070505'], [1, 'rgba(7,5,5,0)']));
    disc(17, rad(151, 108, 4, 17, [0, 'rgba(255,255,255,.95)'], [.45, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']), 151, 108);
  }) }, { snow: false, color: 'diffuseColor.rgb*=(.98-.4*smoothstep(-.02,.36,vG.y))*mix(vec3(1.),vec3(.7,.6,.58),smoothstep(.34,.82,abs(vG.x)));' }));
}
const charMats = {};
const skinMat = c => charMats['s' + c] || (charMats['s' + c] = stdMat({ color: c }, { kind: 'skin', snow: false }));
const clothMat = c => charMats['c' + c] || (charMats['c' + c] = stdMat({ color: c }, { kind: 'cloth', snow: .15 }));
const softMat = (c, r = .5) => charMats['p' + c + r] || (charMats['p' + c + r] = stdMat({ color: c, roughness: r }, { snow: false }));
const V4 = (...a) => ({ value: new THREE.Vector4(...a) }), COL = c => ({ value: new THREE.Color(c) });
/** the hair colours that grow are a little quieter than those out of a bottle */
const hairTone = i => { const c = new THREE.Color(HAIRC[i]); if (i !== 8 && i !== 9 && !(i > 13)) { const g = c.r * .3 + c.g * .6 + c.b * .1; const k = i === 6 ? .26 : .16; c.setRGB(lerp(c.r, g, k), lerp(c.g, g, k), lerp(c.b, g, k)); } return '#' + c.getHexString(); };
const hairMat = (c, d, face) => { const mk = () => Object.assign(stdMat({ color: c, side: d.tip[1] < 0 ? THREE.FrontSide : THREE.DoubleSide, transparent: true }, { kind: 'hair', snow: .05, face: !!face, uniforms: { uFl: V4(...d.fl), uTip: { value: new THREE.Vector2(...d.tip) }, ...face } }), { forceSinglePass: true }); return face ? mk() : charMats['h' + c + d.fl + d.tip] || (charMats['h' + c + d.fl + d.tip] = mk()); };
/** cloth with seams, prints and folds placed by the wearer's proportions */
function wearMat(P, c, id, ds = 0, c2 = '#f7f3ea', nk = .078, nd = 0, at = null, ct = [0], two = 0) { // ct: which cut, height of the hem, length of the sleeve, extra; two: seen from inside too (open skirts)
  const k = ['w', c, id, ds, c2, P.q, P.t, P.shx, nk, nd, two ? 'two' : '', ...ct].join(); return charMats[k] || (charMats[k] = stdMat({ color: c, side: two ? THREE.DoubleSide : THREE.FrontSide }, { kind: 'wear', snow: .15, uniforms: { uD: V4(P.q, P.t, 0, 0), uS: at ? V4(...at, 0, 0) : V4(P.shx, P.shy, P.a, P.fo), uC2: COL(c2), uNk: { value: new THREE.Vector3(nk, nd, ct[0]) }, uCt: V4(ct[1] || 0, ct[2] || 0, ct[3] || 0, ct[4] || 0), uG: { value: new THREE.Vector2(id, ds) } } }));
}
const lipMat = () => charMats.lip || (charMats.lip = stdMat({ vertexColors: true, roughness: .35 }, { snow: false }));
const LIPS = ['#b0524e', '#b45f58', '#cf5f74', '#b3202f', '#9c4656'], SHADOW = ['#8a6a5c', '#9b7a68', '#c08a86', '#a98a72', '#3a3036'];

/** clothes that change by themselves: swimwear in the water, pyjamas in bed */
const OUTFIT = { swim: { top: 'swimsuit', bottom: 'shorts', topc: 4, topc2: 9, botc: 4, topd: 0 }, pj: { top: 'shirt', bottom: 'joggers', topc: 5, topc2: 9, botc: 5, topd: 1 } };

/** teeth and the dark of the mouth, seen through the opening the face shader cuts */
const mouthGeo = () => geo('mouthin', () => {
  const p = [], n = [], c = [], ix = [], put = (rows, col, zf) => rows.forEach((y, r) => { const o = p.length / 3; for (let i = 0; i < 13; i++) { const u = i / 6 - 1, x = u * .021; p.push(x, y, zf(x, y)); n.push(u * .5, 0, 1); const q = col(u, y, r); c.push(q, q * (r > 9 ? 1 : .96), q * .9); } if (r) for (let i = 0; i < 12; i++) ix.push(o - 13 + i, o + i, o + i - 12, o + i - 12, o + i, o + i + 1); });
  const g = new THREE.BufferGeometry(), dk = new THREE.Color('#3b1013'), tg = new THREE.Color('#a8504f'), tt = new THREE.Color('#e6dacb');
  const strip = (ys, C0, zf) => ys.forEach((y, r) => { const o = p.length / 3; for (let i = 0; i < 13; i++) { const u = i / 6 - 1, x = u * .021, q = typeof C0 === 'function' ? C0(u, r) : C0; p.push(x, y, zf(x)); n.push(u * .45, 0, 1); c.push(q.r, q.g, q.b); } if (r) for (let i = 0; i < 12; i++) ix.push(o - 13 + i, o + i, o + i - 12, o + i - 12, o + i, o + i + 1); });
  strip([.009, -.014], dk, x => -.0122 - 15 * x * x); strip([.0075, -.0016], (u, r) => tt.clone().multiplyScalar((r ? 1 : .72) * (1 - .72 * u * u) * (1 - .1 * (Math.round(u * 6) & 1))), x => -.0042 - 24 * x * x); strip([-.0085, -.013], (u, r) => tg.clone().multiplyScalar((r ? .8 : 1) * (1 - .5 * u * u)), x => -.0105 - 18 * x * x);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
});
/** spectacles: 1 round, 2 square, 3 cat eye, 4 sunglasses; returns [frame, lenses] */
function glassesGeo(k, m) {
  const pw = [0, 2, 4.5, 3, 3.6][k], A3 = [0, .0232, .0248, .0252, .0272][k], B3 = [0, .0215, .0178, .0175, .0205][k], cat = k === 3 ? .0065 : 0;
  const at = (s, a, e = 0) => { const c = Math.cos(a), n = Math.sin(a), r = 1 / Math.pow(Math.abs(c) ** pw + Math.abs(n) ** pw, 1 / pw), x = c * r * (A3 + e), y = n * r * (B3 + e) + cat * (1 + c) * .55 * Math.max(0, n) ** 1.5; return new THREE.Vector3(s * (m.ex + .0018 + x), y - .001, .0965 - .0026 * ((m.ex + x) / .05) ** 2 * 5 * .55); };
  const tube = (pts, r, cl) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, cl), cl ? 44 : 14, r, 6, cl), I0 = new THREE.Matrix4(), fr = [], rad = k === 1 ? .00115 : k === 4 ? .002 : .0018;
  for (const s of [1, -1]) { fr.push([tube(Array.from({ length: 28 }, (_, i) => at(s, i / 28 * 6.2832)), rad, true), I0, 0]); const h = at(s, .32, .001); fr.push([tube([h, new THREE.Vector3(s * .074, h.y + .001, .066), new THREE.Vector3(s * .0805 * m.W, .008, .02), new THREE.Vector3(s * .083 * m.W, .006, -.012), new THREE.Vector3(s * .0815 * m.W, -.012, -.026)], rad * .85, false), I0, 0]); }
  const a = at(1, 2.75), b = at(-1, 2.75); fr.push([tube([a, new THREE.Vector3(0, a.y + .003, a.z + .0022), b], rad, false), I0, 0]);
  const p = [], n = [], ix = []; for (const s of [1, -1]) { const o = p.length / 3, c = at(s, 0).add(at(s, Math.PI)).multiplyScalar(.5); p.push(c.x, c.y, c.z + .0015); n.push(0, .1, 1); for (let i = 0; i <= 28; i++) { const v = at(s, i / 28 * 6.2832); p.push(v.x, v.y, v.z); n.push((v.x - c.x) * 9, .1 + (v.y - c.y) * 9, 1); if (i) s > 0 ? ix.push(o, o + i, o + i + 1) : ix.push(o, o + i + 1, o + i); } }
  const lens = new THREE.BufferGeometry(); lens.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); lens.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); lens.setIndex(ix); return [joinRigid(fr), lens];
}
/** a top without sleeves: neither its cloth nor the skin that lies under it follows the arm, or the ragged end of the skin comes out at the armpit when the arm hangs down */
function offArm(g, P, f) {
  const p = g.attributes.position, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i); if (y < 1.0 * P.q || y > 1.5 * P.q) continue; const s = f ? sstep(.004 * P.t, -.006 * P.t, f(p.getX(i), y, p.getZ(i))) : 1; if (s <= 0) continue; let out = 0, big = -1;
    for (let k = i * 4; k < i * 4 + 4; k++) if (si[k] === BI.armL || si[k] === BI.armR || si[k] === BI.foreL || si[k] === BI.foreR) { out += sw[k] * s; sw[k] *= 1 - s; } else if (big < 0 || sw[k] > sw[big]) big = k;
    if (out > 0) { if (big < 0) big = i * 4; if (sw[big] <= 0 || big === i * 4 && sw[big] <= 0) si[big] = BI.chest; sw[big] += out; }
  }
  return g;
}
/** builds the full figure for a person's look; returned rig is animated by animate() */
function buildRig(l0, age, g) {
  const l = fullLook(l0), P = proportions(age, g, l.build, l.preg), F = bodyFns(P), T = { ...l }, tiny = little({ age }), swim = l.outfit === 'swim';
  if (tiny && !isDress(l)) { if (l.top === 'suit' || l.top === 'jacket') T.top = 'hoodie'; if (/skirt/.test(l.bottom)) T.bottom = 'shorts'; }
  if (swim) { if (g !== 'f') T.top = null; else T.bottom = null; } else if (l.top === 'swimsuit') T.top = 'tank';
  const one = isDress(T), key = [age, g === 'f' && P.f, P.bu + 'b' + P.pr, T.top, one ? '' : T.bottom].join(), K = clothFns(P, F, T.top, one ? null : T.bottom), q = P.q, X = P.wr[0] + .05, hh = .0132 * Math.max(.62, P.t), wx = 1 + .1 * Math.max(0, P.bu), lo = [-X, .05 * q, -.25 * P.t * wx - .02], hi = [X, 1.62 * q, .24 * P.t * wx + .02], G0 = new THREE.Matrix4();
  const bareArm = K.top && (K.cut ? !K.cut.sl : /^(tank|sundress|swimsuit)$/.test(T.top));
  const body = shape('body' + key, () => {
    const f = (x, y, z) => { let d = F.torso(x, y, z); if (y > .7 * q) d = smin(d, F.arm(x, y, z, d + .032 * P.t), .032 * P.t); if (y < 1.05 * q) d = smin(d, F.bare(x, y, z), .03 * P.t); return y > 1.25 * q ? smin(d, F.neck(x, y, z), .04 * P.t) : d; };
    const inside = (f, x, y, z) => f && (f.solid ? f.solid(x, y, z) < -.007 && f.keep(x, y, z) > .007 : f(x, y, z) < -.007), under = (x, y, z) => inside(K.top, x, y, z) || inside(K.bottom, x, y, z);
    const short = (K.skirt || K.dress) && !under(.09 * P.w, P.knee - .07 * q, 0), hide = (x, y, z) => !(short && y < .74 * q) && under(x, y, z); // a short skirt leaves the thighs there to be looked at from below the hem
    const m = skin(meshSDF(f, lo, hi, hh, bareArm ? (x, y, z) => hide(x, y, z) && !(y > 1.1 * q && K.top.keep(x, y, z) < .04 && Math.abs(x) > .06 * P.t) : hide, 1), P), s = P.hand, parts = [[m, G0, null]];
    if (bareArm) offArm(m, P, K.top);
    { const p = m.attributes.position, si = m.attributes.skinIndex.array, sw = m.attributes.skinWeight.array; // the top of this neck goes with the head, or it stands out behind like a ring of skin as soon as somebody looks down
      for (let i = 0; i < p.count; i++) { const v = p.getY(i) > 1.45 * q && Math.abs(p.getX(i)) < .1 * P.t ? sstep(P.head - .046 * q, P.head - .018 * P.hs, p.getY(i)) : 0; if (v <= 0) continue; let e = i * 4 + 3, sum = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (sw[k] < sw[e]) e = k; for (let k = i * 4; k < i * 4 + 4; k++) if (k !== e) sum += sw[k]; for (let k = i * 4; k < i * 4 + 4; k++) sw[k] *= (1 - v) / (sum || 1); si[e] = BI.head; sw[e] = v; } }
    for (const [sx, k] of [[1, 'L'], [-1, 'R']]) parts.push([handSkin(k), new THREE.Matrix4().makeTranslation(sx * P.wr[0], P.wr[1], 0).multiply(new THREE.Matrix4().makeRotationZ(sx * APOSE)).multiply(new THREE.Matrix4().makeScale(s * sx, s, s)), null]);
    return joinRigid(parts);
  });
  const top = K.top && shape('top' + key, () => (bareArm ? g1 => offArm(g1, P) : g1 => g1)(skin(meshCloth(K.top, [lo[0], (K.y0 ?? (K.dress ? .4 : .75)) * q, lo[2] - (K.wd ?? (K.dress ? .04 : 0))], [hi[0], 1.55 * q, hi[2] + (K.wd ?? (K.dress ? .03 : 0))], hh * (K.fine || .88), 1), P, K.skin ?? (K.dress ? 'skirt' : ''))));
  const bw = K.bw || (K.skirt ? .28 : .22 * wx), bot = K.bottom && shape('bot' + key, () => skin(meshCloth(K.bottom, [-bw * P.t, .05 * q, lo[2] - (K.bz || 0)], [bw * P.t, 1.05 * q, hi[2] + (K.bz || 0)], hh, 1), P, K.bskin ?? (K.skirt ? 'skirt' : '')));
  const rigidTo = (g1, b) => { const n = g1.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = b; sw[i * 4] = 1; } g1.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g1.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g1; };
  const shirt = K.shirt && shape('shirt' + key, () => skin(meshCloth(K.shirt, [-.15, (K.sy || 1) * q, -.02], [.15, 1.55 * q, .22], .009, 1), P));
  const collar = K.collar && shape('collar' + key, () => rigidTo(collarMesh(P, F, K, K.ck), BI.chest));
  const sk0 = l.outfit || age === 'baby' ? 3 : l.shoes, low = (sk0 === 2 || sk0 === 9) && longLegs(T, one) ? 1 : 0, feet = (n, G) => geo(n + sk0 + low + [age, P.f].join(), () => joinRigid([1, -1].map(s => [G, new THREE.Matrix4().makeTranslation(s * .094 * P.w, P.ank, 0).multiply(new THREE.Matrix4().makeRotationY(s * .12)).multiply(new THREE.Matrix4().makeScale(s * P.t * (P.f ? 1 : 1.09), P.ank / .086, P.t * (P.f ? 1 : 1.1))), s > 0 ? BI.footL : BI.footR])));

  const root = new THREE.Group(), bodyG = new THREE.Group(); root.add(bodyG); root.userData.rig = 1;
  const b = {}; BONES.concat(FINGERS).forEach(n => { b[n] = new THREE.Bone(); b[n].name = n; });
  const link = (p, c, x, y, z = 0) => { b[c].position.set(x, y, z); p.add(b[c]); };
  link(bodyG, 'root', 0, P.hip); link(b.root, 'spine', 0, P.waist - .06 * q - P.hip); link(b.spine, 'chest', 0, P.chest - P.waist + .06 * q); link(b.chest, 'neck', 0, P.neck - P.chest); link(b.neck, 'head', 0, P.head - P.neck);
  for (const [s, k] of [[1, 'L'], [-1, 'R']]) {
    link(b.chest, 'arm' + k, s * P.shx, P.shy - P.chest); b['arm' + k].rotation.z = s * APOSE; link(b['arm' + k], 'fore' + k, 0, -P.a); link(b['fore' + k], 'hand' + k, 0, -P.fo);
    link(b.root, 'leg' + k, s * P.hx, 0); link(b['leg' + k], 'shin' + k, s * (.09 * P.w - P.hx), P.knee - P.hip); link(b['shin' + k], 'foot' + k, s * .004 * P.w, P.ank - P.knee);
  }
  for (const [s, k, z] of [[1, 'L', 0], [-1, 'R', 4]]) for (let j = 0; j < 4; j += 2) { link(b['hand' + k], FINGERS[z + j], -s * .002 * P.hand, -.079 * P.hand); link(b[FINGERS[z + j]], FINGERS[z + j + 1], -s * .007 * P.hand, -.035 * P.hand); }
  for (const n of FINGERS) { b[n].updateMatrix(); b[n].matrixAutoUpdate = false; } // most of the time they do not move
  bodyG.updateMatrixWorld(true);
  const sk = new THREE.Skeleton(BONES.concat(FINGERS).map(n => b[n]));
  const add = (g, m) => { if (!g) return; const s = new THREE.SkinnedMesh(g, m); s.bind(sk, G0); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; bodyG.add(s); return s; };
  const sc = SKINS[l.skin], tc = CLOTH[l.topc], c2 = CLOTH[l.topc2], smk = skinMat(sc);
  const seats = [], sits = (m, on) => { if (m && on) seats.push(m); }, hang = (g1, on, over) => g1 && on ? sitShape(g1, P, over) : g1;
  add(body, smk); sits(add(hang(top, K.dress || K.skin, K.top && K.bottom), wearMat(P, tc, K.id ?? GID[T.top], l.topd, c2, K.nk, K.nd, null, K.ct, K.dress || K.skin)), K.dress || K.skin); sits(add(hang(bot, K.skirt), wearMat(P, CLOTH[l.botc], K.bid ?? GID[T.bottom], swim ? 1 : l.botd || 0, CLOTH[l.botc2] || '#f7f3ea', 0, 0, null, K.bct, K.skirt)), K.skirt);
  add(shirt, K.under ? wearMat(P, c2, K.under, 0, c2, .074, 0) : wearMat(P, '#f4f1ea', 30, 0, l.topc2 === 9 ? '#8c2f39' : c2)); add(collar, wearMat(P, K.colc ? CLOTH[l[K.colc]] : T.top === 'suit' ? '#f4f1ea' : T.top === 'polo' && l.topd ? c2 : tc, 50));
  const shc = CLOTH[l.shoe ?? 11]; if (SHOE2[sk0]) SHOE2[sk0]({ feet, add, P, smk, shc, l }); else add(feet('shoe', shoeGeo(sk0, low)), sk0 === 3 ? smk : wearMat(P, shc, 40, sk0, '#efe9dc', 0, 0, [.094 * P.w, P.ank])); if (sk0 < 3) add(feet('sole', soleGeo(sk0)), softMat(sk0 ? '#2a211c' : '#efe9dc', sk0 ? .5 : .75));

  // head
  const m = faceOf(l, age, g), H = new THREE.Group(), nr = P.nr * P.t / P.hs * .97, hs = l.hair === 'bald' ? null : l.hair, thin = age === 'baby', style = thin && hs ? 'buzz' : hs, over = LONGHAIR.includes(style) ? l.neck === 1 ? 1 : K.over ?? ({ hoodie: 1, jacket: 2 }[T.top] || 0) : 0, d = style && hairOf(style, m, over); H.position.set(0, .082 * P.hs, .022 * P.hs); H.scale.setScalar(P.hs); b.head.add(H);
  const grown2 = P.big && age !== 'teen', mk = P.big ? l.make : 0, bd = grown2 ? l.beard : 0, hc = HAIRC[l.hairc], brc = new THREE.Color(l.hairc === 7 && age !== 'elder' ? '#5b5350' : l.hairc > 7 ? '#3a2a22' : hc).multiplyScalar(l.hairc === 7 ? .8 : l.hairc === 5 || l.hairc === 4 ? .5 : .62), hcol = new THREE.Color(hc).multiplyScalar(.82);
  const ex = V4(.3, 0, 0, 1), fu = { uF1: V4(m.ex, m.ey, m.ew, m.eu), uF2: V4(m.el, m.tilt, g === 'f' ? (mk > 1 ? 1.35 : P.big ? 1 : .75) : .35, .34 + .1 * m.old), uF3: V4(m.my, m.mw, m.lu, m.ll), uF4: V4(m.by, m.bt, m.arch, m.bx), uF5: V4((mk === 2 ? .55 : mk ? .28 : 0) + .2 * m.b, l.freck, m.old, [0, .55, 0, 0, .25][bd]), uF6: V4(d ? d.line : 0, style === 'buzz' ? (thin ? .4 : .88) : d ? d.paint : 0, m.W, .0052 * m.nose - .0105 * m.b + .004), uEx: ex, uHC: { value: hcol }, uBC: { value: brc }, uLC: COL(LIPS[mk]), uSC: COL(SHADOW[mk]), uMk: { value: new THREE.Vector4([0, .4, .6, .92, .55][mk], [0, .22, .4, .2, .72][mk], m.noseW * (1 - .12 * m.b), m.ny) }, ...faceExtra(l, m) };
  const put = (g1, m1, sh = true) => { const o = new THREE.Mesh(g1, m1); o.castShadow = sh; o.receiveShadow = true; H.add(o); return o; };
  put(headGeo(l, age, g, m, nr), stdMat({ color: sc }, { kind: 'face', face: true, snow: false, uniforms: fu }));
  if (d) put(hairGeo(style, m, d, over), hairMat(hairTone(l.hairc), d));
  if (bd > 1) { const bf = beardOf(bd, m, nr), [bc, bl] = beardLook(l, age, m); put(shape('beard' + bd + headKey(l, age, g), () => { const g1 = meshSDF(bf.f, [-.096, bf.lo, -.02], [.096, .032, .13], bd < 4 ? .0044 : .0048, null, 1), p = g1.attributes.position, e = new Float32Array(p.count); for (let i = 0; i < p.count; i++) e[i] = clamp((.0031 - bf.cut(p.getX(i), p.getY(i), p.getZ(i))) / bf.soft, 0, 1); g1.setAttribute('aE', new THREE.BufferAttribute(e, 1)); return g1; }), hairMat(bc, bl, fu), false); }
  const eg = geo('eyeball', () => { const g1 = new THREE.SphereGeometry(1, 22, 18, 0, Math.PI), p = g1.attributes.position, u = g1.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, clamp(.5 + p.getX(i) * .78, 0, 1), clamp(.5 + (p.getY(i) - .09) * .78, 0, 1)); return g1; });  // the iris sits a little high, under the upper lid
  const eyes = [1, -1].map(s => { const e = put(eg, eyeMat(l.eyes), false); e.position.set(s * m.ex, m.ey, eyeZ(m)); e.scale.setScalar(eyeR(m)); return e; });
  const hf = headF(m, nr); let mz = .13; for (let i = 0; i < 30; i++) { const v = hf(0, m.my, mz); if (v < .0004) break; mz -= v * .9; } const mi = put(mouthGeo(), lipMat(), false); mi.position.set(0, m.my, mz - .001); mi.scale.set(m.mw / .0196, 1, 1);
  if (l.glasses && l.glasses < 5 && !tiny) { const gg = shape('specs' + l.glasses + m.ex.toFixed(4) + m.W.toFixed(2), () => glassesGeo(l.glasses, m)); put(gg[0], softMat(l.glasses === 1 ? '#8c7443' : '#231c1a', .28)); const ln2 = put(gg[1], l.glasses === 4 ? softMat('#0d0f12', .08) : charMats.lens || (charMats.lens = stdMat({ color: '#cfdbe2', roughness: .05, transparent: true, opacity: .055, depthWrite: false }, { snow: false })), false); ln2.receiveShadow = false; }
  const more = trimmings({ l, l0, age, g, P, F, K, T, q, m, H, b, sk, d, hs, key, tiny, nr, fu, hc, sc, tc, c2, add, sits, put, rigidTo, body, lo, hi, G0 });
  const cur = {}; BONES.forEach(n => cur[n] = [0, 0, n === 'armL' ? .1 : n === 'armR' ? -.1 : 0]);
  return { g: root, body: bodyG, b, P, skirt: !!(K.skirt || K.dress), H, eyes, ex: ex.value, cur, y: 0, lay: 0, bz: 0, gx: 0, mh: 0, rate: 11, grip: { L: [0, 0], R: [0, 0] }, curl: [0, 0, 0, 0], props: {}, blink: rnd(4), look: [0, 0], glance: rnd(1, 6), seed: rnd(9), mouth: mi, face: { s: .3, o: 0, b: 0 }, fNow: { s: .3, o: 0, b: 0 }, seats: seats.length ? seats : null, hipW: widthAt(P, 1.02 * P.q, [top, bot]), seatW: widthAt(P, .9 * P.q, [top, bot]), front: [frontAt(P, .93 * P.q, [top, bot]), frontAt(P, 1.17 * P.q, [top, bot])], clear: Math.min(.34, Math.asin(clamp((widthAt(P, P.shy - (P.a + P.fo + .02), [top, bot]) + .026 * P.hand - P.shx) / (P.a + P.fo + .03), 0, 1))), ...more };
}

/* ---------- held things ---------- */
const PROPS = {
  book: () => { const g = G3(rot(B(.13, .19, .012, 'paint:#e8604c', .066, 0, 0), 0, -.35), rot(B(.13, .19, .012, 'paint:#e8604c', -.066, 0, 0), 0, .35), rot(B(.12, .18, .012, '#fffaf0', .062, .005, .012), 0, -.35), rot(B(.12, .18, .012, '#fffaf0', -.062, .005, .012), 0, .35)); g.rotation.set(-.5, Math.PI, 0); return [g, 'both', [0, .02, .27]]; },
  plate: () => [G3(Lt([[0, 0], [.07, 0], [.11, .012], [.11, .016], [.07, .006], [0, .006]], 'cer:#ffffff'), Q(.09, .04, .07, 'stone:#a9713f', -.02, .008, .01), S(.022, 'leaf:#6bbf73', .045, .018, -.02), S(.02, 'leaf:#6bbf73', .05, .018, .015), S(.018, 'plas:#e8604c', .02, .02, -.045)), 'L', [0, -.1, .06]],
  cup: () => [Lt([[0, 0], [.028, 0], [.035, .08], [.031, .08], [.025, .008], [0, .008]], 'cer:#4aa3d8'), 'R', [.05, -.075, -.035], [Math.PI / 2, 0, 0]],
  pan: () => [G3(C(.1, .03, INK, 0, 0, .16), B(.02, .015, .16, INK, 0, .01, .02), S(.05, 'plas:#f5d35e', 0, .035, .16, 1, .3, 1)), 'R', [.02, -.07, 0]],
  brush: () => [G3(C(.004, .2, WOOD, 0, 0, 0), C(.007, .03, 'fab:#4aa3d8', 0, .2, 0, .002)), 'R', [0, -.1, .02], [1.2, 0, 0]],
  phone: () => [R(.045, .17, .035, 'plas:#e8604c', 0, 0, 0, .015), 'R', [.034, -.15, .005]],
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
  if (hand === 'both') { if (name === 'book') c.position.z *= .35 + .65 * r.P.q; r.b.chest.add(c); } else r.b['hand' + hand].add(c); r.prop = c;
}

/* ---------- animation ---------- */
const T0 = {}; BONES.forEach(n => T0[n] = [0, 0, 0]);
const sin = Math.sin, cos = Math.cos, abs = Math.abs;
/** legs whose feet stay where they touch the ground: D = metres per two steps, st = share of the time a foot is down,
    hh = height of the hips, z0 = where the heel lands, up = lift of the swinging foot, off = angle of the heel when it leaves */
function stride(T, r, p, D, st, hh, z0, up, off) {
  const A = .41, B2 = .402, base = p / 6.28318; r.bob = (hh - .9) * r.P.q; r.gait = 1;
  const pitch = u => u < .1 ? -.3 * (1 - u * 10) : u < st * .5 ? 0 : off * ((u - st * .5) / (st * .5)) ** 1.7, foot = u => { // ankle over the ground, seen from the hips: rolls over heel, sole and ball
    const f = pitch(u), z = z0 - D * u, c = cos(f), s = sin(f); return f < 0 ? [z - .055 + .055 * c + .088 * s, -.055 * s + .088 * c, f] : [z + .1 - .1 * c + .088 * s, .1 * s + .088 * c, f]; };
  for (const [k, o] of [['L', 0], ['R', .5]]) {
    let u = base + o, z, y, f; u -= Math.floor(u); if (u < st) [z, y, f] = foot(u); else { const w = (u - st) / (1 - st), a = foot(st), b = foot(0), e = w * w * (3 - 2 * w) * .75 + w * .25; z = lerp(a[0], b[0], e); y = lerp(a[1], b[1], w) + up * sin(Math.PI * w) ** 1.3; f = lerp(a[2], b[2], Math.min(1, w * 1.5)); }
    const Y = hh - y, d = Math.min(.8105, Math.hypot(z, Y)), th = Math.atan2(z, Y) + Math.acos(clamp((A * A + d * d - B2 * B2) / (2 * A * d), -1, 1)), kn = Math.PI - Math.acos(clamp((A * A + B2 * B2 - d * d) / (2 * A * B2), -1, 1));
    T['leg' + k][0] = -th; T['shin' + k][0] = kn; T['foot' + k][0] = f + th - kn; T['leg' + k][2] = k === 'L' ? -.035 : .035;
  }
}
/** standing like a person: the weight on one leg, hips and shoulders tilted against each other, the free knee bent and turned out.
    Every figure has its own rhythm; sex, age, character and mood change the stance. r.sx = sideways shift of the hips */
function standing(T, t, r) {
  const P = r.P, f = P.f, sd = r.seed, p = r.who?.pers, out = (p?.outgoing ?? 5) - 5, kid = P.big ? 0 : 1, low = Math.max(0, -(r.face?.s ?? .3)) + Math.max(0, r.face?.tired || 0), age = r.who?.age, teen = age === 'teen' ? 1 : 0, main = r.pose === 'idle';
  const per = 8 + (sd * 1.7 % 1) * 9 - ((p?.active ?? 5) - 5) * .5 - kid * 2.5, w = clamp(sin(t * 3.14159 / per + sd * 5) * 4, -1, 1), a = (r.elder ? .55 : f ? 1.1 : P.bu > .4 ? .7 : .9) * (main ? 1 : .4), br = sin(t * (1.55 + kid * .5) + sd), drift = sin(t * .23 + sd * 3);
  const hip = .105 * w * a, dx = .058 * w * a * P.q, F = Motion.still(), stance = f ? -.02 : .02, tilt = -hip * 1.9;
  T.root[2] = hip; T.root[1] = drift * .05 - hip * .5; T.chest[2] = tilt; T.chest[1] = hip * .5; T.head[2] = -(hip + tilt) * .8 + sin(t * .31 + sd) * .03; r.sx = dx; r.bob = -.009 * Math.abs(w) * a * P.q;
  r.side = sin(sd * 13.7) > 0 ? 1 : -1; r.lk = 1e-9; // where the feet are; Motion bends the legs to them
  for (const [K, s] of [['L', 1], ['R', -1]]) {
    const free = Math.max(0, -w * s) * (r.elder ? .5 : 1) * (main ? 1 : .5), turn = (f ? .02 : .12) + free * .38, side = stance + free * (f ? .06 : .1), mine = s === r.side ? 1 : 0;
    F[K][0] = side * .8 * P.q; F[K][2] = free * .045 * P.q; F[K][4] = turn;
    // the upper arm hangs almost straight down whatever chest and hips do; left and right differ a little
    T['arm' + K][2] = s * ((f ? .125 : .105) + .025 * Math.max(0, P.bu) + out * .004 + br * .006) - hip - tilt;
    T['arm' + K][0] = (mine ? -.09 : .03) + sin(t * (.8 + kid) + sd + s) * (.02 + kid * .06); T['fore' + K][0] = -(mine ? .34 : .18) - free * .08 - kid * .05; T['fore' + K][2] = -s * .015; T['hand' + K][0] = -.08; T['hand' + K][1] = -s * .08;
  }
  T.chest[0] = br * .012 - out * .006 + low * .1 + teen * .03; T.head[0] = -br * .006 + low * .12 - out * .006 - teen * .02; T.head[1] = sin(t * .37 + sd) * .1;
}
const sitLegs = T => { T.legL[0] = T.legR[0] = -1.48; T.shinL[0] = T.shinR[0] = 1.42; T.legL[2] = .1; T.legR[2] = -.1; };
const POSE = {
  idle(T, t, r) { standing(T, t, r); },
  walk(T, t, r) { const p = r.phase, c = cos(p); stride(T, r, p, 1.461, .52, .865 - .02 * cos(p * 2), .33, .075, .75); T.armL[0] = c * .42 - .04; T.armR[0] = -c * .42 - .04; T.foreL[0] = -.3 - Math.max(0, -c) * .3; T.foreR[0] = -.3 - Math.max(0, c) * .3; T.root[1] = -c * .06; T.legL[1] = T.legR[1] = c * .06; T.chest[1] = c * .13; T.head[1] = -c * .06; T.chest[0] = .04; const h = sin(p) * (r.P.f ? .055 : .035); T.root[2] = h; T.chest[2] = -h * 1.3; T.head[2] = h * .3; T.legL[2] -= h; T.legR[2] -= h; T.footL[2] = -T.legL[2] - h; T.footR[2] = -T.legR[2] - h; },
  run(T, t, r) { const p = r.moving ? r.phase * .6 : t * 10, c = cos(p); stride(T, r, p, 2.435, .34, .85 + .03 * cos(p * 2 - 5.28), .36, .2, 1.05); T.armL[0] = c * .75; T.armR[0] = -c * .75; T.foreL[0] = T.foreR[0] = -1.5; T.root[1] = -c * .08; T.legL[1] = T.legR[1] = c * .08; T.chest[1] = c * .18; T.head[1] = -c * .08; T.chest[0] = .13; },
  sit(T, t, r) { sitLegs(T); T.chest[0] = .02 + sin(t * .9) * .01; T.armL[0] = T.armR[0] = -.15; T.foreL[0] = T.foreR[0] = -.95; T.armL[2] = .08; T.armR[2] = -.08; T.head[1] = sin(t * .3 + r.seed) * .1; if (r.skirt) { T.legL[2] = .02; T.legR[2] = -.02; } },
  sittalk(T, t, r) { POSE.sit(T, t, r); T.armR[0] = -.7 + sin(t * 3) * .15; T.foreR[0] = -1.2 + sin(t * 4.3) * .3; T.head[0] = sin(t * 2.3) * .06; },
  type(T, t, r) { POSE.sit(T, t, r); T.armL[0] = T.armR[0] = -.62; T.foreL[0] = -1.02 + sin(t * 17) * .04; T.foreR[0] = -1.02 + sin(t * 15 + 1) * .04; T.head[1] = sin(t * .5) * .06; T.head[0] = .05; },
  piano(T, t, r) { POSE.sit(T, t, r); T.armL[0] = T.armR[0] = -.7; T.foreL[0] = -.95 + sin(t * 9) * .06; T.foreR[0] = -.95 + sin(t * 11) * .06; T.armL[2] = .14 + sin(t * 1.3) * .1; T.armR[2] = -.14 + sin(t * 1.1) * .1; T.chest[2] = sin(t * 1.2) * .05; T.head[0] = .12 + sin(t * 2.4) * .06; },
  think(T, t, r) { POSE.sit(T, t, r); T.armR[0] = -.95; T.foreR[0] = -2.15; T.armR[2] = .22; T.head[0] = .16; T.chest[0] = .14; },
  siteat(T, t, r) { POSE.sit(T, t, r); T.armL[0] = -.55; T.foreL[0] = -1.05; const e = Math.max(0, sin(t * 2.2)); T.armR[0] = -.55 - e * .45; T.foreR[0] = -1 - e * 1.1; T.armR[2] = -.02 + e * .2; T.head[0] = .1 + e * .1; },
  eat(T, t, r) { T.armL[0] = -.5; T.foreL[0] = -1.15; const e = Math.max(0, sin(t * 2.2)); T.armR[0] = -.4 - e * .5; T.foreR[0] = -1.1 - e; T.armR[2] = e * .2; T.head[0] = .12; },
  sleep(T, t) { T.chest[0] = .1 + sin(t * 1.3) * .025; T.neck[0] = .26; T.head[0] = -.12; T.armL[2] = .2; T.armR[2] = -.2; T.foreL[0] = T.foreR[0] = -.12; T.head[1] = .35; T.legL[2] = .05; T.legR[2] = -.05; T.legL[1] = .42; T.legR[1] = -.42; }, // feet fall outwards, or the toes come through the blanket
  baby(T, t) { T.armL[0] = -.7 + sin(t * 2.1) * .4; T.armR[0] = -.7 + sin(t * 1.7) * .4; T.armL[2] = .5; T.armR[2] = -.5; T.legL[0] = -.8 + sin(t * 2.5) * .3; T.legR[0] = -.8 - sin(t * 2.2) * .3; T.shinL[0] = T.shinR[0] = .8; T.head[1] = sin(t * .7) * .4; },
  bath(T, t, r) { T.chest[0] = -.38; T.spine[0] = -.2; T.head[0] = .3; T.legL[0] = T.legR[0] = -1.35; T.shinL[0] = T.shinR[0] = .25; T.armL[2] = .12; T.armR[2] = -.12; T.armL[0] = T.armR[0] = -.25; T.foreL[0] = T.foreR[0] = -.75; T.head[2] = sin(t * .5) * .1; },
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
  kneel(T, t, r) { T.legL[0] = -1.5; T.shinL[0] = 1.5; T.legR[0] = .12; T.shinR[0] = 1.6; T.armR[0] = -1.15; T.foreR[0] = -.7; T.armL[0] = -.9; T.foreL[0] = -.9; T.head[0] = -.3; r.drop = .4 * r.P.q; if (r.skirt) bothKnees(T, r); },
  crouch(T, t, r) { T.legL[0] = T.legR[0] = -1.75; T.shinL[0] = T.shinR[0] = 2.2; T.footL[0] = T.footR[0] = -.45; T.chest[0] = .35; T.spine[0] = .2; T.armL[0] = -.85 + sin(t * 3) * .15; T.armR[0] = -.9 + sin(t * 3.7) * .2; T.foreL[0] = T.foreR[0] = -.7; T.head[0] = -.1; r.drop = .53 * r.P.q; },
  cook(T, t) { T.armR[0] = -.7; T.foreR[0] = -.9 + sin(t * 6) * .12; T.armR[1] = sin(t * 6) * .2; T.armL[0] = -.45; T.foreL[0] = -1; T.head[0] = .28; T.chest[0] = .06; },
  scrub(T, t) { T.chest[0] = .3; T.spine[0] = .15; T.armR[0] = -1 + sin(t * 9) * .18; T.foreR[0] = -.5; T.armL[0] = -.7; T.foreL[0] = -.6; T.head[0] = .1; },
  sweep(T, t) { T.armR[0] = -.5; T.foreR[0] = -.7; T.armL[0] = -.7; T.foreL[0] = -.9; T.armL[2] = -.25; T.chest[1] = sin(t * 3.6) * .28; T.chest[0] = .12; T.head[0] = .25; },
  read(T, t) { T.armL[0] = T.armR[0] = -.62; T.foreL[0] = T.foreR[0] = -1.25; T.armL[2] = -.12; T.armR[2] = .12; T.head[0] = .32; T.head[1] = sin(t * .8) * .08; },
  sitread(T, t, r) { POSE.sit(T, t, r); T.armL[0] = T.armR[0] = -.62; T.foreL[0] = T.foreR[0] = -1.25; T.armL[2] = -.12; T.armR[2] = .12; T.head[0] = .3; },
  paint(T, t) { T.armR[0] = -1.25 + sin(t * 1.9) * .18; T.foreR[0] = -.65 + sin(t * 3.3) * .12; T.armR[1] = sin(t * 1.3) * .25; T.armL[0] = -.5; T.foreL[0] = -1.2; T.head[2] = sin(t * .5) * .12; },
  phone(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.55; T.foreR[0] = -2.35; T.armR[2] = -.25; T.head[2] = -.12; T.armL[0] = -.3 + sin(t * 2) * .2; T.foreL[0] = -1; },
  dance(T, t, r) { const p = t * 5.2 + r.seed, s = sin(p), c = cos(p * .5); T.root[1] = c * .35; T.root[2] = s * .1; T.chest[2] = -s * .16; T.armL[0] = -1.1 + s * .7; T.armR[0] = -1.1 - s * .7; T.armL[2] = .4; T.armR[2] = -.4; T.foreL[0] = T.foreR[0] = -1.3; T.legL[0] = -Math.max(0, s) * .5; T.shinL[0] = Math.max(0, s) * .9; T.legR[0] = -Math.max(0, -s) * .5; T.shinR[0] = Math.max(0, -s) * .9; T.head[0] = abs(s) * .12; r.bob = abs(s) * .03 - .02; },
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
const LEGB = { root: 1, legL: 1, legR: 1, shinL: 1, shinR: 1, footL: 1, footR: 1 }, LIE = { sleep: 1, baby: 1 }, SIT = { sit: 1, sittalk: 1, type: 1, piano: 1, think: 1, siteat: 1, sitread: 1, soak: 1, bath: 1 };
/** advance one figure: name = pose, y = height of the seat/bed/floor it is on */
/** the car somebody sits in, on the way or parked */
const carOf = r => { const p = G?.people.find(q => q._r === r), R = p?._ride, o = R ? R.o : p?._on?.o; return CARS[R?.c ? R.c.k : OBJ[o?.type]?.car ? carKind(o.type) : 0]; };
/** legs in a car are stretched forward, so that the feet stay on its floor and do not hang out below. h = height of the hips; returns how far the knees go up */
function carLegs(T, r, h, floor) {
  const a = r.b.shinL.position.length(), b = r.b.footL.position.length(), y = Math.max(-b, floor + .1 * r.P.q - h), e = clamp(1.3 * (1 + y / b), 0, 1), z = lerp(a, .84 * (a + b), e), D = Math.min(Math.hypot(z, y), (a + b) * .99), up = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)) + Math.atan2(y, z), kn = Math.PI - Math.acos(clamp((a * a + b * b - D * D) / (2 * a * b), -1, 1));
  T.legL[0] = T.legR[0] = -Math.PI / 2 - up; T.shinL[0] = T.shinR[0] = kn; T.footL[0] = T.footR[0] = Math.PI / 2 + up - kn - .6 * e; return Math.sin(up);
}
/** sitting down and getting up: the feet stay where they stand, the hips go back and down between the knees, and the body leans over the feet.
    e: 0 standing to 1 on the seat, x and z: from the hips to the feet */
function plantFeet(r, W, dt) {
  const P = r.P, c = r.cur, f = r.g.rotation.y, z = W.x * sin(f) + W.z * cos(f), up = P.hip, w = 1 - Math.exp(-dt * W.S * (16 + 70 * Math.min(1, W.n * 3))), a = r.b.shinL.position.length(), b = r.b.footL.position.length();
  const hy = r.y + P.hip; r.y += (lerp(up, W.y + .075 * P.t, W.e) - hy) * w; const h = r.y + P.hip - P.ank, D = clamp(Math.hypot(z, h), Math.abs(a - b) + .02, (a + b) * .999), al = Math.acos(clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1)), kn = Math.PI - Math.acos(clamp((a * a + b * b - D * D) / (2 * a * b), -1, 1)), th = Math.atan2(z, h) + al;
  for (const k of ['L', 'R']) for (const [n, v] of [['leg', -th], ['shin', kn], ['foot', th - kn]]) { const q = c[n + k]; q[0] += (v - q[0]) * w; r.b[n + k].rotation.x = q[0]; }
  const l = sin(Math.PI * W.e) * w; c.spine[0] += (.42 * sin(Math.PI * W.e) - c.spine[0]) * Math.min(1, w * .5); c.chest[0] += .1 * l; c.head[0] -= .12 * l; r.b.spine.rotation.x = c.spine[0]; r.b.chest.rotation.x = c.chest[0]; r.b.head.rotation.x = c.head[0];
}
function animate(r, name, t, dt, y = 0) {
  for (const n of BONES) { const a = T0[n]; a[0] = a[2] = a[1] = 0; } T0.armL[2] = .1; T0.armR[2] = -.1; r.bob = r.drop = r.sx = r.sz = r.up = r.lk = r.gs = 0; r.du = clamp(t - (r.tl ?? t), 0, .2); r.dt = dt; r.tl = t; // up: how much higher somebody sits who has the legs on the seat
  r.pose = name; (POSE[name] || POSE.idle)(T0, t, r); const car = r.knee = SIT[name] ? carOf(r) : 0; if (car) r.knee = carLegs(T0, r, y + .075 * r.P.t, car.van ? .33 : .27); else Motion.run(T0, r, name, y);
  if (r.clear && !SIT[name] && !LIE[name]) for (const [K, s] of [['L', 1], ['R', -1]]) { const A = T0['arm' + K], tl = T0.root[2] + T0.chest[2], a = s * (A[2] + tl); if (Math.abs(A[0]) < .5 && a < r.clear) A[2] += s * (r.clear - a); } // hanging arms clear coats and wide skirts
  if (r.back) { T0.spine[0] -= r.back; T0.head[0] += r.back * .7; } if (r.lean) { T0.spine[0] += r.lean * .6; T0.chest[0] = r.lean * .4; T0.head[0] -= r.lean * .35; }
  if (r.elder && !LIE[name]) { T0.chest[0] += .1; T0.head[0] -= .08; }
  if (r.heed?.w > .01) { const H = r.heed, w = H.w * (1 - r.mh); T0.neck[1] += H.y * .25 * w; T0.head[1] += (H.y * .75 - T0.head[1]) * w; T0.head[2] *= 1 - w; T0.head[0] += (clamp(H.x - T0.spine[0] - T0.chest[0] - T0.neck[0], -.45, .45) - T0.head[0]) * w * .85; }
  const k = 1 - Math.exp(-dt * r.rate), P = r.P, g = r.gw = r.gait ? Math.min(1, (r.gw || 0) + dt * 5) : 0, kl = k + (1 - k) * g, ka = k + (1 - k) * (r.gx += (r.gs - r.gx) * Math.min(1, dt * 7)); r.gait = 0; // legs follow their feet exactly, and in walking everything else too
  for (const n of BONES) { const c = r.cur[n], a = T0[n], b = r.b[n], q = LEGB[n] ? kl : ka; for (let i = 0; i < 3; i++) c[i] += (a[i] - c[i]) * q; b.rotation.set(c[0], c[1], c[2]); }
  if (r.seats) { const up = n => clamp((-r.cur[n][0] - .55) / .85, 0, 1), v = Math.round((up('legL') + up('legR')) * 12) / 24; for (const m of r.seats) if (v !== (m.userData.v || 0)) seatCloth(m, v); }
  const lie = LIE[name] ? 1 : 0; let hy = r.y + P.hip * cos(r.lay * Math.PI / 2); r.lay += (lie - r.lay) * (1 - Math.exp(-dt * 6)); if (Math.abs(lie - r.lay) < .002) r.lay = lie;
  hy += ((lie ? y + .04 : SIT[name] ? y + .075 * P.t + r.up : y + P.hip + r.bob - r.drop) - hy) * (g ? kl : 1 - Math.exp(-dt * 9)); r.y = hy - P.hip * cos(r.lay * Math.PI / 2); // the hips travel, whatever the body does around them
  if (r.plant && !car) plantFeet(r, r.plant, dt, y);
  r.body.position.y = r.y + (r.hop || 0); r.body.rotation.x = -Math.PI / 2 * r.lay; r.body.position.z = r.lay * (P.tall - 1.62) + (r.bz += (r.sz * (1 - r.lay) - r.bz) * kl); r.body.position.x += (r.sx * (1 - r.lay) - r.body.position.x) * kl;
  if (!r.far) curlFingers(r, 1 - Math.exp(-dt * 14));
  // face: gaze, blinking and expression, all through the face shader; at rest a light smile, and eyes that glance away only for a moment
  r.blink -= dt; if (r.blink < 0) r.blink = rnd(1.8, 5.5); const f = r.face, n = r.fNow, shut = name === 'sleep' || name === 'curl' || r.blink < .12, E = r.ex;
  r.glance -= dt; if (r.glance < 0) { const ahead = !r.look[0]; r.look = ahead ? [rnd(.07, .2) * (chance(.5) ? 1 : -1), rnd(-.07, .04)] : [0, 0]; r.glance = ahead ? rnd(.35, .9) : rnd(2.5, 7); } r.eyes.forEach(e => { e.rotation.y += (r.look[0] - e.rotation.y) * k; e.rotation.x += (-r.look[1] - e.rotation.x) * k; });
  const kk = 1 - Math.exp(-dt * 12), open = shut ? 0 : 1.02 - (f.tired || 0) * 1.1 + r.look[1] * .8 - Math.max(0, n.s) * .13 + Math.min(0, n.b) * .24 + Math.max(0, n.b) * .09; n.s += (f.s - n.s) * kk; n.o += (f.o - n.o) * (1 - Math.exp(-dt * 26)); n.b += (f.b - n.b) * kk;
  E.set(n.s < 0 ? .26 + n.s * 1.4 : .26 + n.s * .74, n.o, n.b + .3 * (1 - abs(n.b)), E.w + (clamp(open, 0, 1.1) - E.w) * (1 - Math.exp(-dt * 34))); r.mouth.visible = E.y > .02;
}

