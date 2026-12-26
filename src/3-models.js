/* ============================================================
   3D building blocks: every object in the game is modelled here in code.
   Colours carry a surface kind, e.g. 'wood:#c98f55' or 'fab:#e8604c'.
   ============================================================ */
const KIND = { paint: [0, .5, 0], wood: [1, .5, 0], fab: [2, .95, 0], metal: [3, .28, .95], cer: [4, .12, 0], leaf: [5, .75, 0], plas: [6, .32, 0], stone: [7, .92, 0], lea: [8, .4, 0], water: [9, .05, 0], brick: [10, .9, 0] };
const VC = stdMat({ vertexColors: true }, { kind: 'baked' });
const bare = c => c.includes(':') ? c.split(':')[1] : c;
const kindOf = c => c.includes(':') ? c.split(':')[0] : 'paint';
const matCache = {};
/** plain colours are merged into one mesh per object; anything with options keeps its own material */
function mat(c, o) {
  const k = c + (o ? JSON.stringify(o) : '');
  if (!matCache[k]) {
    if (o) matCache[k] = stdMat({ color: bare(c), roughness: .6, ...o }, { snow: o.emissive ? false : undefined });
    else { const m = matCache[k] = new THREE.MeshBasicMaterial({ color: bare(c) }); m.userData.vc = KIND[kindOf(c)]; }
  }
  return matCache[k];
}
const glow = (c, i = 1) => mat(c, { emissive: bare(c), emissiveIntensity: i * 1.6 });
const glass = (c = '#cfe9f2', a = .3) => mat(c, { transparent: true, opacity: a, roughness: .06, depthWrite: false });
const lampMats = [];
function mm(c) {
  if (typeof c !== 'string') return c;
  if (c === 'PICTURE') return pictureMat();
  if (c.startsWith('LAMP')) {
    const h = bare(c.slice(4)); let m = lampMats.find(l => l.userData.h === h);
    if (!m) { m = stdMat({ color: h, emissive: h, emissiveIntensity: .1, roughness: .9 }, { snow: false }); m.userData.h = h; lampMats.push(m); }
    return m;
  }
  return mat(c);
}
const shade = (c, f) => { const q = new THREE.Color(bare(c)); const a = q.convertLinearToSRGB(); const h = '#' + [a.r, a.g, a.b].map(v => Math.round(clamp(v * f, 0, 1) * 255).toString(16).padStart(2, '0')).join(''); return kindOf(c) + ':' + h; };

const geoCache = {};
const geo = (k, f) => geoCache[k] || (geoCache[k] = f());
const put = (g, c, x, y, z) => { const m = new THREE.Mesh(g, mm(c)); m.position.set(x, y, z); return m; };
function roundBox(w, h, d, r, seg) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal, half = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    const src = [p.getX(i), p.getY(i), p.getZ(i)]; let len = 0;
    for (let k = 0; k < 3; k++) {
      const s = Math.round((src[k] + .5) * seg), H = half[k];
      v[k] = seg === 3 ? [-H, -H + r, H - r, H][s] : [-H, -H + r * .3, -H + r, H - r, H - r * .3, H][s];
      q[k] = Math.max(-H + r, Math.min(H - r, v[k])); v[k] -= q[k]; len += v[k] * v[k];
    }
    len = Math.sqrt(len) || 1;
    p.setXYZ(i, q[0] + v[0] / len * r, q[1] + v[1] / len * r, q[2] + v[2] / len * r); n.setXYZ(i, v[0] / len, v[1] / len, v[2] / len);
  }
  return g;
}
/** box with a hairline bevel; y is the bottom */
const B = (w, h, d, c, x = 0, y = 0, z = 0) => put(geo(`b${w},${h},${d}`, () => Math.min(w, h, d) < .018 ? new THREE.BoxGeometry(w, h, d) : roundBox(w, h, d, Math.min(.009, Math.min(w, h, d) * .3), 3)), c, x, y + h / 2, z);
/** soft rounded box */
const R = (w, h, d, c, x = 0, y = 0, z = 0, r = .06) => put(geo(`r${w},${h},${d},${r}`, () => roundBox(w, h, d, r, 5)), c, x, y + h / 2, z);
/** cylinder with bevelled rims; y is the bottom */
const C = (r, h, c, x = 0, y = 0, z = 0, r2 = r, n = 24) => put(geo(`c${r},${h},${r2},${n}`, () => {
  if (r < .03) return new THREE.CylinderGeometry(r2, r, h, 10);
  const b = Math.min(.008, h * .3, r * .2, r2 * .2 + .001); return new THREE.LatheGeometry([[0, 0], [r - b * 2, 0], [r - b, 0], [r, b], [r, b * 1.5], [r2, h - b * 1.5], [r2, h - b], [r2 - b, h], [r2 - b * 2, h], [0, h]].map(([a, y]) => new THREE.Vector2(Math.max(0, a), y - h / 2)), n);
}), c, x, y + h / 2, z);
/** turned shape from a profile of [radius, height] points */
const Lt = (pts, c, x = 0, y = 0, z = 0, n = 28) => put(geo('l' + pts + n, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n)), c, x, y, z);
const S = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = put(geo(r < .05 ? 'sLow' : 'sHi', () => r < .05 ? new THREE.SphereGeometry(1, 10, 8) : new THREE.SphereGeometry(1, 26, 18)), c, x, y, z); m.scale.set(sx * r, sy * r, sz * r); return m; };
/** puffy cushion */
const Q = (w, h, d, c, x = 0, y = 0, z = 0, e = .42) => {
  const m = put(geo('q' + e, () => { const g = new THREE.SphereGeometry(.5, 32, 20), p = g.attributes.position, f = (v, k) => Math.sign(v) * Math.pow(Math.abs(v) * 2, k) / 2; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i), e), f(p.getY(i), .72), f(p.getZ(i), e)); g.computeVertexNormals(); return g; }), c, x, y + h / 2, z); m.scale.set(w, h, d); return m;
};
const G3 = (...m) => { const g = new THREE.Group(); m.flat(9).filter(Boolean).forEach(o => g.add(o)); return g; };
const rot = (m, x = 0, y = 0, z = 0) => { m.rotation.set(x, y, z); return m; };
const cone = (r, h, c, x, y, z, n = 18) => put(geo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n)), c, x, y + h / 2, z);

/** cloud of leaf cards. blobs = [[x,y,z,rx,ry,rz],...]; normals point outwards so it shades like one soft crown */
let leafSeed = 1; const lr = () => (leafSeed = (leafSeed * 16807) % 2147483647) / 2147483647;
let leafLod = 1;
function leaves(n, blobs, size, c, o = {}) {
  n = Math.round(n * leafLod); size /= Math.sqrt(leafLod);
  leafSeed = 7 + n; const p = [], nn = [], ix = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Vector3();
  const vol = blobs.map(k => k[3] * k[4] + k[4] * k[5]), sum = vol.reduce((x, y) => x + y);
  for (let i = 0; i < n; i++) {
    let r = lr() * sum, k = 0; while (k < blobs.length - 1 && (r -= vol[k]) > 0) k++;
    const [x, y, z, rx, ry, rz] = blobs[k]; v.set(lr() - .5, lr() - .5, lr() - .5).normalize();
    const d = o.shell ? 1 : .72 + .34 * lr(), P = [x + v.x * rx * d, y + v.y * ry * d, z + v.z * rz * d];
    a.set(lr() - .5, lr() - .5 - (o.droop || 0), lr() - .5).normalize(); b.crossVectors(a, q.set(v.x + lr() - .5, v.y + lr() - .5, v.z + lr() - .5)).normalize();
    const L = size * (.65 + .7 * lr()), W = L * (o.w || .55), s = p.length / 3; v.y += .35; v.normalize();
    for (const [e, f] of [[-.5, 0], [0, .5], [.5, 0], [0, -.5]]) { p.push(P[0] + a.x * e * L + b.x * f * W, P[1] + a.y * e * L + b.y * f * W, P[2] + a.z * e * L + b.z * f * W); nn.push(v.x, v.y, v.z); }
    ix.push(s, s + 1, s + 2, s, s + 2, s + 3, s, s + 2, s + 1, s, s + 3, s + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(ix);
  return put(g, c, 0, 0, 0);
}
/** a hollow basin: rounded rings [inset, height] from the outside foot over the rim to the middle of the floor */
const basin = (w, d, rings, c, e = 3.2, n = 40) => put(geo(`basin${w},${d},${rings},${e}`, () => {
  const p = [], ix = [], k = rings.length; for (const [q, y] of rings) for (let i = 0; i < n; i++) { const a = i / n * 6.28319, C1 = Math.cos(a), S1 = Math.sin(a), t = Math.pow(Math.abs(C1) ** e + Math.abs(S1) ** e, -1 / e); p.push((w / 2 - q) * C1 * t, y, (d / 2 - q) * S1 * t); }
  for (let j = 0; j + 1 < k; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); } const m = (k - 1) * n; for (let i = 1; i < n - 1; i++) ix.push(m, m + i + 1, m + i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}), c, 0, 0, 0);
/** a drift of soap bubbles w by d, thickest in the middle */
const foam = (w, d, h, x = 0, y = 0, z = 0) => put(geo(`foam${w},${d},${h}`, () => {
  const g = new THREE.PlaneGeometry(w, d, 46, 24).rotateX(-Math.PI / 2), p = g.attributes.position, blobs = []; leafSeed = 9; for (let i = 0; i < 150; i++) { const a = lr() * 6.283, q = Math.sqrt(lr()) * .92; blobs.push([Math.cos(a) * q * w / 2, Math.sin(a) * q * d / 2, (.026 + lr() * lr() * .06) * Math.min(1, .35 + d)]); }
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), q = (X / w * 2) ** 2 + (Z / d * 2) ** 2, m = Math.max(0, 1 - q); let t = -.03; for (const [a, b, R1] of blobs) { const D = R1 * R1 - (X - a) ** 2 - (Z - b) ** 2; if (D > 0) t = Math.max(t, Math.sqrt(D)); } p.setY(i, t < 0 ? -9 : t + h * Math.sqrt(m)); }
  const ix = [...g.index.array], up = i => p.getY(i) > -9; g.setIndex(ix.filter((_, i) => { const k = i - i % 3; return up(ix[k]) || up(ix[k + 1]) || up(ix[k + 2]); })); for (let i = 0; i < p.count; i++) if (!up(i)) p.setY(i, -.02); // no bare sheet: its corners would stick out of a rounded tub
  g.computeVertexNormals(); return g;
}), 'plas:#fbfdff', x, y, z);
/* ---------- trees and bushes: flat cards cut into twigs by one painted picture ---------- */
/** four twigs in a square: broad leaves twice, needles, small round leaves. Red = light and shade, green = outline */
const leafTex = (() => {
  const W = 512, H = W / 2, mk = bg => { const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, W, W); return [c, x]; }, [cc, x] = mk('#b0b0b0'), [cm, m] = mk('#000'), grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  const leaf = (X, Y, a, l, w, v) => { for (const c of [x, m]) { c.save(); c.translate(X, Y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w * .9, -l * .22, w * .75, -l * .62, 0, -l); c.bezierCurveTo(-w * .75, -l * .62, -w * .9, -l * .22, 0, 0); if (c === m) c.fillStyle = '#fff'; else { const g = c.createLinearGradient(-w * .7, 0, w * .7, 0); g.addColorStop(0, grey(v * .74)); g.addColorStop(.47, grey(v * .9)); g.addColorStop(.53, grey(v * 1.08)); g.addColorStop(1, grey(v)); c.fillStyle = g; } c.fill(); if (c === x) { c.strokeStyle = grey(v * 1.22); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l * .92); c.stroke(); } c.restore(); } };
  const stem = (X, Y, X2, Y2, w) => { for (const c of [x, m]) { c.strokeStyle = c === m ? '#fff' : '#6a6a6a'; c.lineWidth = w; c.beginPath(); c.moveTo(X, Y); c.lineTo(X2, Y2); c.stroke(); } };
  const cell = (q, f) => { const X = (q % 2) * H, Y = (q >> 1) * H; for (const c of [x, m]) { c.save(); c.beginPath(); c.rect(X + 3, Y + 3, H - 6, H - 6); c.clip(); c.translate(X, Y); } f(); x.restore(); m.restore(); };
  for (const q of [0, 1]) cell(q, () => { // a forked twig with a dozen or so leaves
    const br = q ? [[128, 252, 118, 40], [124, 190, 48, 118], [124, 172, 206, 104]] : [[128, 252, 138, 36], [130, 206, 212, 146], [132, 168, 54, 96]]; let i = q; br.forEach((b, k) => stem(...b, k ? 3 : 4));
    br.forEach(([X, Y, X2, Y2], k) => { const a = Math.atan2(X2 - X, Y - Y2), n = k ? 4 : 6; for (let j = 0; j <= n; j++, i++) { const t = .22 + .78 * j / n; leaf(X + (X2 - X) * t, Y + (Y2 - Y) * t, a + (j === n ? 0 : (j % 2 ? 1 : -1) * (1.05 - t * .3)), 58 + (i * 5 % 4) * 5, 25, 128 + (i * 37 % 6) * 21); } }); });
  cell(2, () => { stem(128, 256, 128, 14, 6); for (let i = 0; i < 58; i++) { const t = i / 58, Y = 252 - t * 226, l = 116 * (1 - t * .7) * (.74 + (i * 7 % 5) * .09), s = i % 2 ? 1 : -1, v = 112 + (i * 29 % 7) * 21; for (const c of [x, m]) { c.strokeStyle = c === m ? '#fff' : grey(v); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, Y); c.quadraticCurveTo(128 + s * l * .5, Y - l * .3, 128 + s * l * .84, Y - l * (.62 + (i % 3) * .08)); c.stroke(); } } });
  cell(3, () => { for (let i = 0; i < 34; i++) { const a = i * 2.4, d = 15.5 * Math.sqrt(i + .4), X = 128 + Math.cos(a) * d, Y = 128 + Math.sin(a) * d; leaf(X - Math.cos(a) * 16, Y - Math.sin(a) * 16, a + 1.57 + ((i * 7) % 5 - 2) * .22, 46, 17, 140 + (i * 31 % 6) * 17); } });
  m.fillStyle = '#fff'; m.fillRect(W - 34, W - 34, 34, 34); x.fillStyle = '#8a8a8a'; x.fillRect(W - 34, W - 34, 34, 34); // a solid patch for the dark middle of a crown
  const im = x.getImageData(0, 0, W, W), mk2 = m.getImageData(0, 0, W, W).data; for (let i = 0; i < im.data.length; i += 4) im.data[i + 1] = mk2[i]; x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cc); t.anisotropy = 4; return t;
})();
const leafMat = () => stdMat({ vertexColors: true, alphaMap: leafTex, alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .8 }, { kind: 'leaf' });
const LEAF = leafMat(), LEAFFALL = leafMat();     // the second kind drops its leaves in winter
const leafUV = q => { const x = (q % 2) * .5, y = q > 1 ? 0 : .5; return [x + .006, y + .006, x + .494, y + .494]; }, SOLID = [.97, .03, .97, .03];
/** collects cards [middle, half width, half height, normal, picture, shade] and solid lumps into one mesh */
class Cards {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  card(P, a, b, N, q, k) {
    const s = this.p.length / 3, [u0, v0, u1, v1] = leafUV(q); for (const [e, f, u, v] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) { this.p.push(P.x + a.x * e + b.x * f, P.y + a.y * e + b.y * f, P.z + a.z * e + b.z * f); this.n.push(N.x, N.y, N.z); this.u.push(u, v); this.c.push(...k); }
    this.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  lump(x, y, z, rx, ry, rz, k) {
    const g = geo('lump', () => new THREE.SphereGeometry(1, 9, 6)), q = g.attributes.position, s = this.p.length / 3; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i), Z = q.getZ(i), l = Math.hypot(X / rx, Y / ry, Z / rz) || 1; this.p.push(x + X * rx, y + Y * ry, z + Z * rz); this.n.push(X / rx / l, Y / ry / l, Z / rz / l); this.u.push(SOLID[0], SOLID[1]); this.c.push(...k); }
    for (const i of g.index.array) this.i.push(s + i);
  }
  mesh(c, M = LEAF) { const g = new THREE.BufferGeometry(), at = (n, d, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(d, k)); at('position', this.p, 3); at('normal', this.n, 3); at('uv', this.u, 2); at('color', this.c, 3); g.setIndex(this.i); const m = put(g, c, 0, 0, 0); m.userData.leaf = M; return m; }
}
const _la = new THREE.Vector3(), _lb = new THREE.Vector3(), _ln = new THREE.Vector3(), _lv = new THREE.Vector3(), _lp = new THREE.Vector3();
/** round crown: twigs spread over blobs [x,y,z,rx,ry,rz], bright at the top and outside, dark towards the middle */
function crown(n, blobs, size, c, o = {}) {
  n = Math.round(n * leafLod); size /= Math.sqrt(leafLod); leafSeed = 11 + n; const K = new Cards(), vol = blobs.map(k => k[3] * k[4] + k[4] * k[5] + k[3] * k[5]), sum = vol.reduce((x, y) => x + y), lo = Math.min(...blobs.map(k => k[1] - k[4])), hi = Math.max(...blobs.map(k => k[1] + k[4]));
  for (const [x, y, z, rx, ry, rz] of leafLod < .5 ? [[0, (lo + hi) / 2, 0, (hi - lo) * .5, (hi - lo) * .48, (hi - lo) * .5]] : blobs) K.lump(x, y, z, rx * .66, ry * .66, rz * .66, [.3, .34, .3]);
  for (let i = 0; i < n; i++) {
    let r = lr() * sum, k = 0; while (k < blobs.length - 1 && (r -= vol[k]) > 0) k++; const [x, y, z, rx, ry, rz] = blobs[k]; _lv.set(lr() - .5, lr() - .5, lr() - .5).normalize(); const d = .74 + .3 * lr();
    _lp.set(x + _lv.x * rx * d, y + _lv.y * ry * d, z + _lv.z * rz * d); if (blobs.some((b, j) => j !== k && ((_lp.x - b[0]) / b[3]) ** 2 + ((_lp.y - b[1]) / b[4]) ** 2 + ((_lp.z - b[2]) / b[5]) ** 2 < .42)) { i -= lr() < .8 ? 1 : 0; continue; }
    _ln.set(_lv.x + (lr() - .5) * 1.1, _lv.y + (lr() - .5) * 1.1, _lv.z + (lr() - .5) * 1.1).normalize(); _la.set(lr() - .5, lr() - .5, lr() - .5).cross(_ln).normalize(); _lb.crossVectors(_ln, _la); const s = size * (.4 + .22 * lr()); _la.multiplyScalar(s); _lb.multiplyScalar(s);
    const t = (_lp.y - lo) / (hi - lo), f = (.62 + .42 * t) * (.72 + 1 * (d - .74)) * (.84 + .34 * lr()); _lv.y += .3; _lv.addScaledVector(_ln, .4).normalize(); K.card(_lp, _la, _lb, _lv, o.pic ?? (i & 1), [f * (.97 + .1 * lr()), f, f * .96]);
  }
  return K.mesh(c, o.fall ? LEAFFALL : LEAF);
}
/** tiers of needle twigs [height, radius, how many], drooping towards the tip */
function fronds(tiers, c, w = .62) {
  const K = new Cards(); leafSeed = 5; tiers.forEach(([y, R, n], j) => { n = Math.max(4, Math.round(n * leafLod)); for (let i = 0; i < n; i++) {
    const a = (i + (j % 2) * .5 + (lr() - .5) * .5) / n * 6.283, l = R * (.88 + .24 * lr()) / 2, dr = -.2 - .28 * lr(), cx = Math.cos(a), cz = Math.sin(a); _lb.set(cx, dr, cz).normalize(); _la.set(-cz, (lr() - .5) * .5, cx).normalize(); _lp.set(cx * l * .98, y + dr * l + (lr() - .5) * .06, cz * l * .98); _ln.set(cx * .75, .75, cz * .75).normalize(); const f = .8 + .3 * lr(); _la.multiplyScalar(l * w * (1.15 / Math.sqrt(leafLod))); _lb.multiplyScalar(l * 1.06); K.card(_lp, _la, _lb, _ln, 2, [f, f, f]);
  } }); return K.mesh(c);
}
/** trunk and branches grown from one tapering tube after another */
function limbs(c, H, kids) {
  leafSeed = 21; const p = [], nn = [], ix = [], tube = (A, B, r0, r1, n) => { const s = p.length / 3; _lb.subVectors(B, A).normalize(); _la.set(.31, .2, -.9).cross(_lb).normalize(); _lv.crossVectors(_lb, _la); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, x = Math.cos(a), z = Math.sin(a), N = [_la.x * x + _lv.x * z, _la.y * x + _lv.y * z, _la.z * x + _lv.z * z]; for (const [P, r] of [[A, r0], [B, r1]]) { p.push(P.x + N[0] * r, P.y + N[1] * r, P.z + N[2] * r); nn.push(...N); } if (i < n) { const k = s + i * 2; ix.push(k, k + 1, k + 3, k, k + 3, k + 2); } } };
  const grow = (A, dir, l, r, d) => { const B = A.clone().addScaledVector(dir, l); tube(A, B, r, r * .55, d ? 5 : 3); if (d) for (let i = 0; i < kids[2 - d + 1]; i++) { const t = .45 + .55 * (i + 1) / kids[2 - d + 1]; grow(A.clone().addScaledVector(dir, l * t), new THREE.Vector3(dir.x + (lr() - .5) * 1.7, dir.y + .1 + (lr() - .5) * 1.1, dir.z + (lr() - .5) * 1.7).normalize(), l * (.5 + .2 * lr()), r * .55, d - 1); } };
  const T = new THREE.Vector3(); for (let i = 0; i < kids[0]; i++) { const a = i * 2.4 + lr(), y = H * (.56 + .4 * i / kids[0]); T.set((lr() - .5) * .04, y, (lr() - .5) * .04); grow(T.clone(), new THREE.Vector3(Math.cos(a), .95 + 1.1 * i / kids[0], Math.sin(a)).normalize(), H * (.27 - .04 * i / kids[0]), .052, 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(ix); return put(g, c, 0, 0, 0);
}
/** one long curved leaf */
function blade(len, wid, bend, c, x, y, z, yaw, tilt) {
  const g = geo(`bl${len},${wid},${bend}`, () => { const p = [], ix = [], N = 7; for (let i = 0; i <= N; i++) { const t = i / N, a = bend * t, w = wid * Math.sin(Math.PI * Math.min(1, t * .92 + .08)) * .5, py = len * t * Math.cos(a), pz = len * t * Math.sin(a); p.push(-w, py + w * .3, pz, 0, py, pz, w, py + w * .3, pz); if (i < N) { const s = i * 3; for (const [u, v] of [[0, 1], [1, 2]]) ix.push(s + u, s + v, s + v + 3, s + u, s + v + 3, s + u + 3, s + u, s + v + 3, s + v, s + u, s + u + 3, s + v + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const nn = []; for (let i = 0; i < p.length / 3; i++) nn.push(0, .8, -.6); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); return g; });
  const m = put(g, c, x, y, z); m.rotation.order = 'YXZ'; m.rotation.set(tilt, yaw, 0); return m;
}

/** merge a static group into as few draw calls as possible */
function bake(g) {
  g.updateMatrixWorld(true);
  const by = new Map(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), sc = new THREE.Vector3(), sz = new THREE.Vector3(); let seed = 1;
  g.traverse(m => {
    if (!m.isMesh) return;
    const vc = m.material.userData.vc, M = m.userData.leaf || (vc ? VC : m.material); seed = (seed * 7 + 3) % 97;
    if (!by.has(M)) by.set(M, { p: [], n: [], c: [], u: [], i: [], k: [], g: [] });
    const o = by.get(M), a = m.geometry.attributes, base = o.p.length / 3, col = m.material.color;
    nm.getNormalMatrix(m.matrixWorld);
    if (vc) { sc.setFromMatrixScale(m.matrixWorld); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.geometry.boundingBox.getSize(sz).multiply(sc); }
    const ax = sz.x >= sz.y && sz.x >= sz.z ? 0 : sz.y >= sz.z ? 1 : 2;
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i);
      if (vc) { const q = [v.x * sc.x, v.y * sc.y, v.z * sc.z]; o.g.push(q[ax], q[(ax + 1) % 3], q[(ax + 2) % 3]); o.k.push(vc[0], vc[1], vc[2], seed / 97); }
      v.applyMatrix4(m.matrixWorld); o.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); o.n.push(v.x, v.y, v.z);
      if (vc) { const q = a.color; q ? o.c.push(col.r * q.getX(i), col.g * q.getY(i), col.b * q.getZ(i)) : o.c.push(col.r, col.g, col.b); } o.u.push(a.uv ? a.uv.getX(i) : 0, a.uv ? a.uv.getY(i) : 0);
    }
    if (m.geometry.index) for (const i of m.geometry.index.array) o.i.push(base + i);
    else for (let i = 0; i < a.position.count; i++) o.i.push(base + i);
  });
  const out = new THREE.Group();
  for (const [M, o] of by) {
    const q = new THREE.BufferGeometry(), at = (n, d, s) => q.setAttribute(n, new THREE.Float32BufferAttribute(d, s));
    at('position', o.p, 3); at('normal', o.n, 3);
    if (M.vertexColors) at('color', o.c, 3); if (M === VC) { at('aK', o.k, 4); at('aG', o.g, 3); }
    if (M.map || M.alphaMap) at('uv', o.u, 2);
    q.setIndex(o.i);
    const m = new THREE.Mesh(q, M); m.castShadow = !M.transparent; m.receiveShadow = true; out.add(m);
  }
  return out;
}

/* ---------- painted textures ---------- */
function canvasTex(w, h, draw, linear) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (!linear) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const texMat = {};
const speck = (x, w, h, n, c, s = 2, sy = s) => { x.fillStyle = c; for (let i = 0; i < n; i++) x.fillRect(rnd(w), rnd(h), s, sy); };
/** draws colour and height side by side so grooves and grout really catch the light */
function pbr(w, h, draw, rough, bump, snow, color) {
  const hc = document.createElement('canvas'); hc.width = w; hc.height = h; const hx = hc.getContext('2d'); hx.fillStyle = '#fff'; hx.fillRect(0, 0, w, h);
  const map = canvasTex(w, h, x => draw(x, hx, w, h));
  const bm = new THREE.CanvasTexture(hc); bm.wrapS = bm.wrapT = THREE.RepeatWrapping; bm.anisotropy = 4;
  return stdMat({ map, bumpMap: bm, bumpScale: bump, roughness: rough }, { snow, color });
}
function floorMat(id) {
  if (texMat['f' + id]) return texMat['f' + id];
  const [, , kind, a, b] = FLOORS[id];
  return texMat['f' + id] = pbr(1024, 1024, (x, hx, w) => {   // covers 2 x 2 tiles
    x.fillStyle = a; x.fillRect(0, 0, w, w);
    if (kind === 'wood') { const N = 14, ph = w / N; for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) {
      const X = ((i * 397) % w) + k * w / 2, f = .88 + ((i * 7 + k * 5) % 6) * .045;
      for (const dx of [0, -w]) { x.save(); x.beginPath(); x.rect(X + dx, i * ph, w / 2, ph); x.clip(); x.fillStyle = shade(i % 2 ? a : b, f).split(':')[1]; x.fillRect(X + dx, i * ph, w / 2, ph);
        for (let q = 0; q < 34; q++) { x.strokeStyle = `rgba(${q % 3 ? '50,25,8' : '255,225,180'},${.05 + (q % 5) * .02})`; x.lineWidth = .7 + (q % 3) * .6; x.beginPath(); const y0 = i * ph + ((q * 37 + i * 13) % 100) / 100 * ph; x.moveTo(X + dx, y0); x.bezierCurveTo(X + dx + w * .16, y0 + ((q * 7) % 11 - 5), X + dx + w * .33, y0 - ((q * 5) % 9 - 4), X + dx + w / 2, y0); x.stroke(); }
        x.restore(); x.fillStyle = 'rgba(30,14,4,.55)'; x.fillRect(X + dx, i * ph, 2, ph); hx.fillStyle = '#555'; hx.fillRect(X + dx, i * ph, 3, ph); } 
      x.fillStyle = 'rgba(30,14,4,.5)'; x.fillRect(0, i * ph, w, 2); hx.fillStyle = '#555'; hx.fillRect(0, i * ph, w, 3); } }
    if (kind === 'check' || kind === 'tile') { const N = 4, q = w / N; for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { x.fillStyle = shade(kind === 'check' && (i + k) % 2 ? b : a, .97 + ((i * 3 + k * 5) % 4) * .015).split(':')[1]; x.fillRect(i * q, k * q, q, q); }
      speck(x, w, w, 2600, 'rgba(120,110,95,.10)', 3); if (kind === 'check') for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(140,140,150,.16)'; x.lineWidth = 1.5; x.beginPath(); let px = rnd(w), py = rnd(w); x.moveTo(px, py); for (let k = 0; k < 6; k++) x.lineTo(px += rnd(-40, 60), py += rnd(-20, 50)); x.stroke(); }
      for (let i = 0; i < N; i++) { x.fillStyle = kind === 'tile' ? b : '#b9b4aa'; x.fillRect(i * q, 0, 5, w); x.fillRect(0, i * q, w, 5); hx.fillStyle = '#444'; hx.fillRect(i * q - 1, 0, 7, w); hx.fillRect(0, i * q - 1, w, 7); } }
    if (kind === 'carpet') { for (let i = 0; i < 52000; i++) { const X = rnd(w), Y = rnd(w), l = rnd(); x.fillStyle = l < .5 ? b : l < .75 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.09)'; x.fillRect(X, Y, 4, 4); const g = 120 + rnd(135) | 0; hx.fillStyle = `rgb(${g},${g},${g})`; hx.fillRect(X, Y, 4, 4); } }
    if (kind === 'stone') { x.fillStyle = '#77716a'; x.fillRect(0, 0, w, w); hx.fillStyle = '#222'; hx.fillRect(0, 0, w, w); const c = [[8, 8, 330, 240], [352, 8, 300, 330], [666, 8, 350, 220], [8, 262, 330, 330], [352, 352, 300, 240], [666, 242, 350, 350], [8, 606, 400, 410], [422, 606, 280, 200], [716, 606, 300, 410], [422, 820, 280, 196]];
      c.forEach((r, i) => { x.fillStyle = shade(i % 2 ? a : b, .88 + (i * 7 % 5) * .06).split(':')[1]; x.beginPath(); x.roundRect(...r, 34); x.fill(); hx.fillStyle = '#ddd'; hx.beginPath(); hx.roundRect(...r, 34); hx.fill(); }); speck(x, w, w, 9000, 'rgba(60,55,45,.12)', 4); speck(x, w, w, 5000, 'rgba(255,255,255,.12)', 3); for (let i = 0; i < 9000; i++) { const g = 170 + rnd(80) | 0; hx.fillStyle = `rgba(${g},${g},${g},.5)`; hx.fillRect(rnd(w), rnd(w), 7, 7); } }
  }, { wood: .38, check: .16, tile: .2, carpet: 1, stone: .9 }[kind], { wood: .006, check: .008, tile: .008, carpet: .02, stone: .03 }[kind], 1.5);
}
function paperMat(id) {
  if (texMat['w' + id]) return texMat['w' + id];
  const [, , kind, a, b] = PAPERS[id], hexs = (c, f) => shade(c, f).split(':')[1];
  return texMat['w' + id] = pbr(512, 1331, (x, hx, w, h) => {   // one tile wide, full wall height
    x.fillStyle = a; x.fillRect(0, 0, w, h);
    if (kind === 'siding') { const p = h / 17; for (let i = 0; i < 17; i++) { const g = x.createLinearGradient(0, i * p, 0, (i + 1) * p); g.addColorStop(0, b); g.addColorStop(.12, hexs(a, .97)); g.addColorStop(1, a); x.fillStyle = g; x.fillRect(0, i * p, w, p); const q = hx.createLinearGradient(0, i * p, 0, (i + 1) * p); q.addColorStop(0, '#000'); q.addColorStop(.05, '#555'); q.addColorStop(1, '#fff'); hx.fillStyle = q; hx.fillRect(0, i * p, w, p); } speck(x, w, h, 900, 'rgba(90,70,40,.05)', 40, 2); }
    if (kind === 'brick') { x.fillStyle = b; x.fillRect(0, 0, w, h); hx.fillStyle = '#333'; hx.fillRect(0, 0, w, h); for (let r = 0, y = 4; y < h; y += h / 34, r++) for (let k = -1; k < 5; k++) { const X = k * 128 + (r % 2 ? 64 : 0) + 4; x.fillStyle = hexs(a, .82 + ((r * 7 + (k + 5) % 4 * 3) % 7) * .06); x.fillRect(X, y, 119, h / 34 - 8); hx.fillStyle = '#ddd'; hx.fillRect(X, y, 119, h / 34 - 8); } speck(x, w, h, 7000, 'rgba(40,10,0,.12)', 4); for (let i = 0; i < 8000; i++) { const g = 150 + rnd(100) | 0; hx.fillStyle = `rgba(${g},${g},${g},.35)`; hx.fillRect(rnd(w), rnd(h), 5, 5); } }
    if (['plain', 'stripe', 'panel', 'flora'].includes(kind)) for (let i = 0; i < 9000; i++) { const g = 225 + rnd(30) | 0; hx.fillStyle = `rgb(${g},${g},${g})`; hx.fillRect(rnd(w), rnd(h), 6, 6); }
    if (kind === 'stripe') { x.fillStyle = b; for (let i = 0; i < 4; i++) { x.fillRect(i * 128, 0, 64, h); x.globalAlpha = .6; x.fillRect(i * 128 + 74, 0, 4, h); x.fillRect(i * 128 + 114, 0, 4, h); x.globalAlpha = 1; } }
    if (kind === 'panel') { const y = h * .62; x.fillStyle = b; x.fillRect(0, y, w, h); x.fillStyle = hexs(b, 1.14); x.fillRect(0, y, w, 26); hx.fillStyle = '#fff'; hx.fillRect(0, y, w, h); const g = [56, y + 90, w - 112, h * .22]; hx.fillStyle = '#666'; hx.fillRect(...g); hx.fillStyle = '#ccc'; hx.fillRect(g[0] + 16, g[1] + 16, g[2] - 32, g[3] - 32); x.strokeStyle = hexs(b, .82); x.lineWidth = 7; x.strokeRect(...g); x.strokeStyle = hexs(b, 1.2); x.lineWidth = 2; x.strokeRect(g[0] + 8, g[1] + 8, g[2] - 16, g[3] - 16); }
    if (kind === 'tiles') { const y0 = h * .42; for (let y = y0, r = 0; y < h; y += 64, r++) for (let k = -1; k < 4; k++) { const X = k * 128 + (r % 2 ? 64 : 0); x.fillStyle = hexs(b, .96 + ((r * 5 + (k + 4) % 4 * 3) % 5) * .025); x.fillRect(X, y, 128, 64); x.fillStyle = '#fff'; x.fillRect(X, y, 4, 64); x.fillRect(X, y, 128, 4); hx.fillStyle = '#333'; hx.fillRect(X, y, 5, 64); hx.fillRect(X, y, 128, 5); } x.fillStyle = hexs(b, .7); x.fillRect(0, y0 - 14, w, 16); }
    if (kind === 'flora') for (let i = 0; i < 20; i++) { const px = (i % 2) * 256 + 128, py = i * 70 + 60; x.strokeStyle = b; x.lineWidth = 4; x.beginPath(); x.moveTo(px, py + 66); x.quadraticCurveTo(px + 26, py + 30, px, py); x.stroke(); x.fillStyle = b; for (const [dx, dy, r] of [[-26, 30, -.7], [30, 40, .7], [-20, 6, -.5], [24, 12, .5]]) { x.beginPath(); x.ellipse(px + dx, py + dy, 26, 9, r, 0, 7); x.fill(); } x.fillStyle = '#d9806f'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(px + Math.cos(k * 1.257) * 13, py - 12 + Math.sin(k * 1.257) * 13, 10, 0, 7); x.fill(); } x.fillStyle = '#f3d08a'; x.beginPath(); x.arc(px, py - 12, 7, 0, 7); x.fill(); }
    if (!['siding', 'brick'].includes(kind)) { x.fillStyle = '#fbf6ea'; x.fillRect(0, h - 62, w, 62); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, h - 64, w, 4); x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(0, h - 48, w, 3); x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, w, 34); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, 34, w, 4); hx.fillStyle = '#444'; hx.fillRect(0, h - 66, w, 5); hx.fillRect(0, h - 48, w, 3); hx.fillRect(0, 34, w, 5); }
  }, { tiles: .3, siding: .7, brick: .95 }[kind] || .85, { siding: .02, brick: .014, tiles: .006, panel: .012 }[kind] || .0025);
}
let sunsetMat;
function pictureMat() {
  return sunsetMat || (sunsetMat = stdMat({ roughness: .5,
    map: canvasTex(512, 384, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5c7fb5'); g.addColorStop(.6, '#f5b27a'); g.addColorStop(1, '#f4d58a');
      x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff1c4'; x.beginPath(); x.arc(340, 200, 44, 0, 7); x.fill();
      [['#7d6a9a', 240, 80], ['#4f7f78', 280, 60], ['#2f5d55', 330, 36]].forEach(([c, y, a], i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let k = 0; k <= w; k += 8) x.lineTo(k, y + Math.sin(k / 80 + i * 2) * a * .5); x.lineTo(w, h); x.fill(); });
    })
  }));
}

/* ---------- object models. c = chosen colour ---------- */
const WOOD = 'wood:#c98f55', CREAM = 'paint:#f3efe6', INK = 'plas:#23252b', STEEL = 'metal:#c9ced3';
const legs = (w, d, h, c, r = .03) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => C(r, h, c, a * w, 0, b * d));
const books = (w, y, z) => { const o = []; let x = -w / 2, i = Math.round(y * 9); while (x < w / 2 - .05) { const t = .04 + (i * 7 % 4) * .012, h = .2 + (i * 5 % 4) * .025; o.push(B(t, h, .18, CLOTH[(i * 5) % 12], x + t / 2, y, z)); x += t + .006; i++; } return o; };
const MODEL = {
  chair: c => [R(.46, .06, .44, c, 0, .44, .02, .02), legs(.19, .18, .45, shade(c, .85), .024), B(.05, .52, .04, c, -.19, .48, -.18), B(.05, .52, .04, c, .19, .48, -.18), R(.42, .16, .04, c, 0, .82, -.18, .02), R(.42, .08, .03, c, 0, .64, -.18, .01)],
  armchair: c => [R(.84, .24, .78, c, 0, .12, 0, .07), Q(.6, .24, .64, shade(c, 1.1), 0, .3, .08), Q(.8, .78, .3, c, 0, .3, -.28, .5), R(.18, .46, .76, c, -.36, .16, .02, .085), R(.18, .46, .76, c, .36, .16, .02, .085), rot(Q(.36, .32, .14, 'fab:#f3e3c3', .1, .5, -.1), -.25, 0, .3), legs(.34, .3, .13, WOOD, .025)],
  sofa: c => [R(1.86, .24, .78, c, 0, .12, 0, .07), Q(.8, .24, .64, shade(c, 1.1), -.395, .3, .08), Q(.8, .24, .64, shade(c, 1.1), .395, .3, .08), Q(.88, .8, .3, c, -.42, .3, -.28, .5), Q(.88, .8, .3, c, .42, .3, -.28, .5), R(.18, .46, .76, c, -.86, .16, .02, .085), R(.18, .46, .76, c, .86, .16, .02, .085), rot(Q(.38, .36, .15, 'fab:#f2c14e', -.6, .48, -.07), -.25, 0, .25), rot(Q(.34, .32, .14, 'fab:#f3e3c3', .62, .48, -.07), -.25, 0, -.3), legs(.85, .3, .13, WOOD, .025)],
  bench: c => [0, 1, 2].map(i => B(1.8, .04, .13, c, 0, .44, -.13 + i * .16)).concat([0, 1].map(i => rot(B(1.8, .13, .04, c, 0, .6 + i * .18, -.27 - i * .03), -.12)), [-.8, .8].flatMap(x => [B(.06, .46, .42, INK, x, 0, 0), B(.05, .5, .05, INK, x, .44, -.3)])),
  table: c => [R(1.9, .07, .92, c, 0, .7, 0, .03), legs(.82, .36, .7, shade(c, .85), .045), C(.09, .16, '#8fc9bd', 0, .77, 0, .06), S(.07, '#e58bb0', -.04, .99, 0), S(.07, '#f5d35e', .05, 1.02, .02), S(.06, '#f7f3ea', 0, .97, .05)],
  coffee: c => [R(1.5, .06, .7, c, 0, .36, 0, .03), legs(.64, .26, .36, shade(c, .85), .03), B(1.3, .03, .5, shade(c, .9), 0, .15, 0), rot(B(.24, .03, .32, '#e8604c', -.35, .42, .05), 0, .3), C(.05, .1, '#fff', .3, .42, .1)],
  counter: c => [B(.98, .84, .84, c, 0, 0, -.06), B(1, .06, .94, '#e6dfd0', 0, .84, -.03), B(.42, .62, .02, shade(c, .92), -.23, .12, .37), B(.42, .62, .02, shade(c, .92), .23, .12, .37), B(.02, .12, .03, STEEL, -.06, .5, .39), B(.02, .12, .03, STEEL, .06, .5, .39)],
  nightstand: c => [R(.54, .5, .48, c, 0, .04, -.1, .03), B(.44, .16, .02, shade(c, .88), 0, .3, .145), S(.02, STEEL, 0, .38, .165), C(.08, .03, INK, 0, .54, -.1), C(.018, .2, INK, 0, .55, -.1), C(.15, .2, 'LAMP#f5d9a0', 0, .72, -.1, .09)],
  fridge: c => [R(.86, 1.86, .74, c, 0, .02, -.08, .07), B(.84, .015, .02, shade(c, .7), 0, 1.24, .29), R(.04, .34, .05, STEEL, -.32, 1.34, .32, .02), R(.04, .46, .05, STEEL, -.32, .68, .32, .02), B(.12, .15, .01, '#f5d35e', .15, 1.45, .295), B(.1, .1, .012, '#e8604c', .02, 1.6, .295)],
  stove: c => [B(.96, .86, .84, c, 0, 0, -.06), B(.98, .03, .9, INK, 0, .86, -.04), B(.68, .4, .02, INK, 0, .2, .37), B(.7, .03, .05, STEEL, 0, .66, .39), [-.3, -.1, .1, .3].map(x => S(.03, STEEL, x, .77, .38)), [[-.22, -.24], [.22, -.24], [-.22, .16], [.22, .16]].map(([x, z]) => C(.13, .02, '#4a4d55', x, .885, z)), B(.98, .2, .05, c, 0, .88, -.46), C(.13, .14, '#e8604c', .22, .9, -.24)],
  ksink: c => [B(.98, .84, .84, c, 0, 0, -.06), B(1, .06, .94, '#e6dfd0', 0, .84, -.03), B(.6, .02, .44, STEEL, 0, .89, .05), B(.52, .012, .36, '#7f868d', 0, .905, .05), C(.022, .26, STEEL, 0, .9, -.3), B(.03, .03, .22, STEEL, 0, 1.14, -.2), B(.42, .62, .02, shade(c, .92), -.23, .12, .37), B(.42, .62, .02, shade(c, .92), .23, .12, .37)],
  grill: c => [legs(.24, .2, .6, STEEL), S(.36, c, 0, .72, 0, 1, .55, .8), C(.34, .02, '#55585f', 0, .76, 0), rot(S(.36, c, 0, .98, -.26, 1, .5, .8), -1), B(.3, .03, .3, WOOD, .5, .7, 0)],
  toilet: c => [Lt([[.15, 0], [.16, .02], [.12, .08], [.115, .18], [.17, .3], [.215, .36], [.225, .385], [.2, .4], [.17, .37], [.1, .27], [0, .24]], c, 0, 0, .06), Lt([[.15, 0], [.225, 0], [.235, .015], [.225, .03], [.15, .03], [.145, .015], [.15, 0]], shade(c, .97), 0, .4, .06), C(.14, .01, mat('#a9d6e2', { roughness: .03 }), 0, .3, .06), R(.48, .4, .19, c, 0, .4, -.33, .035), R(.5, .035, .21, c, 0, .795, -.33, .015), R(.2, .3, .3, c, 0, .02, -.2, .05), B(.07, .015, .04, STEEL, 0, .832, -.33), rot(Lt([[0, 0], [.19, 0], [.215, .01], [.215, .022], [0, .028]], shade(c, .97), 0, .63, -.19), 1.45)],
  basin: c => [C(.1, .68, c, 0, 0, -.18, .08), R(.62, .16, .46, c, 0, .68, -.14, .07), B(.44, .012, .28, '#cfe3e6', 0, .838, -.1), C(.018, .16, STEEL, 0, .84, -.32), B(.025, .025, .13, STEEL, 0, .98, -.27), B(.5, .62, .03, '#e6dfd0', 0, 1.25, -.44), B(.44, .56, .02, mat('#bcd9e2', { roughness: .05, metalness: .5 }), 0, 1.28, -.42)],
  shower: c => [B(.96, .1, .96, '#fff', 0, 0, 0), B(.96, 2.05, .04, c, 0, .1, -.44), B(.04, 2.05, .96, glass(c, .5), -.44, .1, 0), B(.04, 2.05, .96, glass(c, .5), .44, .1, 0), B(.9, 1.85, .02, glass(c, .72), 0, .1, .46), C(.018, .3, STEEL, 0, 1.9, -.4), C(.1, .03, STEEL, 0, 1.96, -.24, .04), [-.44, .44].map(x => B(.04, 2.08, .04, STEEL, x, .1, .46)), B(.96, .04, .04, STEEL, 0, 2.14, .46)],
  tub: c => [basin(1.84, .86, [[.1, 0], [.07, .04], [.035, .2], [.03, .5], [.012, .55], [0, .575], [.004, .595], [.03, .605], [.055, .595], [.066, .57], [.085, .45], [.12, .22], [.17, .15], [.26, .13], [.4, .13]], 'cer:' + bare(c)), basin(1.665, .685, [[0, .5], [.16, .502], [.33, .502]], 'water:#bfe3e6'), foam(1.36, .64, .075, .13, .5, 0), foam(.3, .22, .02, -.6, .498, .17), C(.02, .26, STEEL, .82, .58, 0), B(.16, .03, .03, STEEL, .75, .82, 0), [-.07, .07].map(z => S(.024, STEEL, .83, .64, z)), S(.045, 'plas:#f5d35e', .42, .615, .2, 1.15, .8, .9), S(.028, 'plas:#f5d35e', .45, .665, .2), cone(.01, .025, 'plas:#f08a3c', .476, .655, .2)],
  bed1: c => bed(.92, c), bed2: c => bed(1.88, c),
  crib: c => [B(.7, .06, .84, c, 0, .3, 0), R(.64, .1, .78, '#fff', 0, .36, 0, .04), R(.62, .06, .5, '#bfe0dc', 0, .42, .14, .02), [-.35, .35].map(x => [B(.04, .05, .88, c, x, .84, 0), Array.from({ length: 7 }, (_, i) => C(.012, .5, c, x, .35, -.38 + i * .127))]).flat(2), [-.43, .43].map(z => R(.74, .62, .04, c, 0, .32, z, .02)), legs(.33, .4, .34, c)],
  dresser: c => [R(.92, 1.9, .56, c, 0, .04, -.18, .03), B(.42, 1.7, .02, shade(c, .92), -.22, .14, .11), B(.42, 1.7, .02, shade(c, .92), .22, .14, .11), S(.025, STEEL, -.05, 1, .14), S(.025, STEEL, .05, 1, .14)],
  tv: c => [B(1.7, .07, .4, INK, 0, 0, -.17), R(1.8, .42, .5, c, 0, .06, -.16, .03), B(.8, .26, .02, shade(c, .9), -.42, .14, .1), B(.8, .26, .02, shade(c, .9), .42, .14, .1), B(.3, .06, .2, INK, 0, .48, -.18), R(1.5, .86, .07, INK, 0, .54, -.18, .02)],
  stereo: c => [R(.78, .46, .44, WOOD, 0, .06, -.16, .02), [-.32, 0].map(z => legs(.33, 0, .07, INK, .015).slice(2).map(m => (m.position.z = z, m))), R(.72, .34, .32, c, 0, .53, -.16, .03), [-.22, .22].map(x => { const m = Lt([[0, .02], [.05, .005], [.085, 0], [.1, .025], [.11, .03], [.115, .01], [.115, 0]], 'plas:#3a3c44', x, .7, 0); return rot(m, Math.PI / 2); }), B(.12, .06, .01, glow('#8fe0c0', .7), 0, .74, .003), [-.04, 0, .04].map(x => { const m = C(.013, .015, STEEL, 0, 0, 0); m.position.set(x, .64, .008); return rot(m, Math.PI / 2); })],
  computer: c => [R(.96, .05, .8, c, 0, .7, -.56, .02), B(.04, .7, .7, shade(c, .9), -.44, 0, -.56), B(.28, .68, .66, shade(c, .9), .32, 0, -.56), B(.18, .03, .14, INK, -.06, .75, -.74), R(.62, .42, .04, INK, -.06, .84, -.74, .02), B(.56, .36, .01, mat('#6fb6d6', { emissive: '#4a9cc4', emissiveIntensity: .6 }), -.06, .87, -.715), B(.42, .015, .15, '#e6e6e2', -.06, .755, -.44), C(.045, .1, '#e8604c', .32, .75, -.5), R(.46, .07, .44, '#3d5a68', -.06, .43, .02, .03), R(.42, .4, .06, '#3d5a68', -.06, .56, .24, .03), C(.03, .42, STEEL, -.06, .04, .02), C(.24, .04, INK, -.06, 0, .02, .08)],
  phone: c => [legs(.18, .16, .66, WOOD, .02), R(.48, .05, .44, WOOD, 0, .66, -.06, .02), R(.26, .1, .22, c, 0, .71, -.06, .04), rot(R(.32, .06, .07, shade(c, .85), 0, .82, -.08, .03), 0, 0, 0), C(.06, .01, '#fff', 0, .81, .0)],
  bookcase: c => [B(.94, .04, .36, c, 0, .02, -.3), B(.94, 1.9, .03, shade(c, .8), 0, .02, -.47), B(.04, 1.9, .36, c, -.45, .02, -.3), B(.04, 1.9, .36, c, .45, .02, -.3), [.4, .78, 1.16, 1.54, 1.9].map(y => B(.94, .04, .36, c, 0, y, -.3)), [.06, .44, .82, 1.2, 1.58].flatMap(y => books(.84, y, -.3))],
  easel: c => [rot(B(.05, 1.6, .05, c, -.26, 0, .02), -.1, 0, .08), rot(B(.05, 1.6, .05, c, .26, 0, .02), -.1, 0, -.08), rot(B(.05, 1.5, .05, c, 0, 0, -.3), .2), B(.7, .04, .1, c, 0, .72, .06), rot(B(.68, .56, .03, '#fffdf6', 0, .78, .02), -.1), rot(B(.5, .16, .01, '#4aa3d8', 0, 1.1, .035), -.1), rot(B(.5, .16, .01, '#6bbf73', 0, .86, .055), -.1), S(.06, '#f5d35e', .12, 1.16, .03)],
  piano: c => [R(1.7, 1.2, .4, c, 0, .04, -.72, .03), B(1.6, .06, .3, c, 0, .68, -.4), B(1.5, .02, .2, '#fffdf6', 0, .74, -.36), Array.from({ length: 12 }, (_, i) => B(.05, .025, .11, INK, -.68 + i * .124, .755, -.4)), B(.06, .68, .06, c, -.76, 0, -.3), B(.06, .68, .06, c, .76, 0, -.3), rot(B(.4, .26, .01, '#fffdf6', 0, .94, -.5), -.15), R(.8, .08, .36, '#8a3b34', 0, .4, .04, .03), legs(.34, .13, .4, c)],
  chess: c => [R(.8, .05, .8, c, 0, .7, 0, .02), C(.06, .7, c, 0, 0, 0), C(.28, .04, c, 0, 0, 0), Array.from({ length: 36 }, (_, i) => B(.1, .01, .1, (i + Math.floor(i / 6)) % 2 ? '#4a3526' : '#f1e3c6', -.25 + (i % 6) * .1, .75, -.25 + Math.floor(i / 6) * .1)), [[-.25, -.15, 0], [-.25, .05, 0], [-.15, .15, 0], [.25, .05, 1], [.15, -.15, 1], [.25, .25, 1]].map(([x, z, k]) => C(.025, .1, k ? '#fff7e2' : INK, x, .76, z, .015)), [-1, 1].flatMap(s => [R(.44, .06, .44, c, s * .8, .42, 0, .02), B(.04, .5, .4, c, s, .44, 0), ...[[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]].map(([a, b]) => C(.024, .42, c, s * .8 + a, 0, b))])],
  treadmill: c => [R(.74, .14, 1.6, c, 0, .02, .05, .04), B(.52, .02, 1.45, '#55585f', 0, .16, .08), B(.05, 1.05, .05, STEEL, -.32, .12, -.66), B(.05, 1.05, .05, STEEL, .32, .12, -.66), R(.7, .2, .1, c, 0, 1.1, -.68, .04), B(.3, .1, .01, glow('#8fe0c0', .6), 0, 1.15, -.625), B(.04, .04, .5, STEEL, -.32, 1, -.45), B(.04, .04, .5, STEEL, .32, 1, -.45)],
  telescope: c => [rot(C(.02, 1.6, WOOD, -.24, 0, .12), .1, 0, -.16), rot(C(.02, 1.6, WOOD, .24, 0, .12), .1, 0, .16), rot(C(.02, 1.6, WOOD, 0, 0, -.33), .2), rot(C(.09, .9, c, 0, 1.4, -.05, .11), -.9), rot(C(.05, .16, INK, 0, 1.39, .36), -.9)],
  mirror: c => [R(.62, 1.75, .06, c, 0, .08, -.34, .03), B(.52, 1.62, .02, mat('#cfe6ee', { roughness: .04, metalness: .55 }), 0, .14, -.305), B(.5, .05, .34, c, 0, 0, -.28)],
  toybox: c => [R(.78, .4, .5, c, 0, .02, -.1, .04), rot(R(.78, .05, .5, shade(c, .85), 0, .645, -.375, .02), -1.7), S(.12, '#e8604c', -.2, .46, -.1), S(.1, '#6bbf73', .05, .46, 0), B(.14, .14, .14, '#f5d35e', .24, .4, -.12), S(.1, '#a9713f', .1, .5, -.2), S(.04, '#a9713f', .03, .59, -.2), S(.04, '#a9713f', .17, .59, -.2)],
  cake: c => [legs(.26, .22, .7, CREAM), R(.7, .05, .6, CREAM, 0, .7, 0, .02), C(.24, .02, '#fff', 0, .75, 0), C(.2, .14, c, 0, .77, 0), C(.14, .11, '#fff', 0, .91, 0), [-.08, 0, .08].map((x, i) => C(.01, .09, CLOTH[i * 2], x, 1.02, i % 2 * .05)), [-.08, 0, .08].map((x, i) => S(.018, glow('#ffc861', 1.4), x, 1.13, i % 2 * .05, 1, 1.6, 1))],
  plant: c => [Lt([[0, 0], [.13, 0], [.15, .02], [.2, .28], [.215, .3], [.215, .34], [.19, .34], [.185, .3], [0, .3]], c, 0, 0, 0), Array.from({ length: 22 }, (_, i) => blade(Math.min(.55 + (i * 7 % 5) * .1, .44 / Math.sin(Math.min(1.57, (.9 + (i % 4) * .18) * (1 - i * .025) + .75 - i * .03))), .13 + (i % 3) * .025, (.9 + (i % 4) * .18) * (1 - i * .025), i % 3 ? 'leaf:#3f8a52' : 'leaf:#5aa565', Math.cos(i * 2.4) * .03, .3 + i * .012, Math.sin(i * 2.4) * .03, i * 2.4, .75 - i * .03))],
  painting: c => [B(.86, .66, .05, c, 0, 1.25, -.43), B(.74, .54, .01, 'PICTURE', 0, 1.31, -.4)],
  rug: c => [B(2.8, .012, 1.8, c, 0, .004, 0), B(2.5, .014, 1.5, CREAM, 0, .004, 0), B(2.3, .016, 1.3, c, 0, .004, 0), [-.75, 0, .75].map(x => rot(B(.5, .018, .5, '#f5d9a0', x, .004, 0), 0, .785))],
  vase: c => [legs(.16, .16, .62, WOOD, .02), C(.26, .035, WOOD, 0, .62, 0), Lt([[0, 0], [.05, 0], [.06, .01], [.095, .08], [.09, .14], [.045, .2], [.05, .235], [.062, .25], [.05, .245], [.035, .2], [0, .19]], 'cer:#8fc9bd', 0, .655, 0), Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .035 + i * .0125, y = 1.2 - i * .013, X = Math.cos(a) * r, Z = Math.sin(a) * r, f = 'fab:' + (i % 4 ? bare(c) : '#fff8ec'); return [C(.005, y - .86, 'leaf:#5f8a4a', X * .6, .86, Z * .6), Array.from({ length: 6 }, (_, k) => S(.03, f, X + Math.cos(k * 1.047) * .028, y, Z + Math.sin(k * 1.047) * .028, 1, .55, 1)), S(.018, 'fab:#f2c14e', X, y + .012, Z)]; }), leaves(40, [[0, 1, 0, .15, .08, .15]], .1, 'leaf:#4f8f55')],
  fireplace: c0 => { const c = 'brick:' + bare(c0); return [B(.42, 1, .56, c, -.72, 0, -.18), B(.42, 1, .56, c, .72, 0, -.18), B(1.86, .3, .56, c, 0, .9, -.18), B(1.98, .08, .66, CREAM, 0, 1.2, -.14), B(1, .9, .05, INK, 0, 0, -.42), B(1.2, 1.32, .3, c, 0, 1.28, -.32), rot(C(.06, .6, '#5b3a26', 0, .02, -.1), 0, .2, 1.57), [-.15, 0, .15].map((x, i) => cone(.1, .3 + (i % 2) * .16, glow(i % 2 ? '#ffc861' : '#ff8a3c', 1.2), x, .12, -.14)), C(.05, .16, '#8fc9bd', -.6, 1.28, -.1), S(.08, '#e58bb0', -.6, 1.5, -.1)]; },
  xmas: c => [Lt([[0, 0], [.17, 0], [.2, .18], [.18, .18], [0, .16]], 'wood:#a9713f', 0, 0, 0), C(.04, .5, 'wood:#5b3a26', 0, .1, 0), Array.from({ length: 8 }, (_, i) => { const r = .5 * (1 - i / 8) + .05; return cone(r * .56, .32, 'leaf:#1f4a30', 0, .33 + i * .175, 0, 12); }), fronds(Array.from({ length: 11 }, (_, i) => [.42 + i * .13, .39 * (1 - i / 11) + .07, 20 - i]), 'leaf:#37784e', .95), Array.from({ length: 46 }, (_, i) => { const y = .36 + i * .029, r = (1.86 - y) * .235 + .03; return S(i % 3 ? .013 : .032, i % 3 ? glow('#ffd98a', 1.5) : (i % 2 ? 'cer:' + bare(c) : 'metal:#e3b23c'), Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r); }), Array.from({ length: 5 }, (_, i) => rot(cone(.026, .1, glow('#ffd34d', 1.3), Math.sin(i * 1.2566) * .045, 1.82 + Math.cos(i * 1.2566) * .045, 0, 4), 0, 0, -i * 1.2566)), R(.22, .17, .22, 'paint:' + bare(c), .3, 0, .28, .01), B(.225, .175, .035, 'fab:#f5d35e', .3, 0, .28), B(.035, .175, .225, 'fab:#f5d35e', .3, 0, .28), Q(.1, .05, .06, 'fab:#f5d35e', .3, .17, .28), R(.18, .12, .24, 'paint:#4aa3d8', -.28, 0, .3, .01), B(.03, .125, .245, 'fab:#fff', -.28, 0, .3), Q(.09, .05, .05, 'fab:#fff', -.28, .12, .3)],
  lamp: c => [Lt([[0, 0], [.17, 0], [.17, .015], [.05, .035], [.016, .06], [.014, 1.5], [0, 1.5]], 'metal:#c2a36b', 0, 0, 0), Lt([[.25, 0], [.16, .3], [.155, .3], [.245, 0], [.25, 0]], 'LAMP' + bare(c), 0, 1.44, 0), S(.05, glow('#ffe2b0', 1), 0, 1.56, 0), C(.156, .008, 'LAMP' + bare(c), 0, 1.722, 0)],
  lantern: c => [C(.03, .8, c, 0, 0, 0), B(.2, .03, .2, c, 0, .8, 0), B(.15, .2, .15, 'LAMP#ffe2a0', 0, .83, 0), cone(.16, .12, c, 0, 1.03, 0, 4)],
  tree: c => [Lt([[.2, 0], [.13, .12], [.1, .6], [.085, 1.3], [.05, 1.9], [0, 2.3]], 'wood:#6f4d35', 0, 0, 0, 12), limbs('wood:#6f4d35', 2.3, leafLod < 1 ? [5, 2, 2] : [7, 3, 3]), crown(330, [[0, 2.4, 0, .8, .62, .8], [.55, 2.05, .25, .5, .4, .5], [-.55, 2.1, -.15, .52, .42, .5], [.05, 2, .55, .45, .36, .42], [-.1, 2.95, .1, .5, .4, .5], [.1, 2.1, -.55, .48, .38, .42]], .42, c, { fall: 1 })],
  pine: c => [Lt([[.13, 0], [.08, .15], [.05, 1.6], [0, 3]], 'wood:#5f4330', 0, 0, 0, 10), fronds(Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [.62 + i * .235, .98 * (1 - t) + .13, 19 - i]; }), c), fronds([[3.02, .16, 5]], shade(c, 1.1)), Array.from({ length: 6 }, (_, i) => cone(.62 * (1 - i / 6) + .05, .62, shade(c, .5), 0, .5 + i * .4, 0, 9))],
  roses: c => [crown(110, [[0, .3, 0, .42, .32, .4]], .3, 'leaf:#4c8a4a', { pic: 3 }), Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, y = .1 + (i / 13) * .5, r = .43 * Math.sqrt(1 - Math.pow((y - .3) / .4, 2) * .7); return [S(.052, 'fab:' + bare(c), Math.cos(a) * r, y, Math.sin(a) * r), S(.034, 'fab:' + bare(shade(c, .78)), Math.cos(a) * (r + .024), y + .02, Math.sin(a) * (r + .024))]; })],
  hedge: c => { const K = new Cards(), n = Math.round(150 * leafLod); leafSeed = 3; for (let i = 0; i < n; i++) { const f = lr(), u = lr() - .5, v = lr() - .5; f < .3 ? (_lp.set(u * .98, .76, v * .56), _ln.set(u * .5, 1, v * .8)) : f < .86 ? (_lp.set(u * .98, .4 + v * .74, f < .58 ? .28 : -.28), _ln.set(u * .4, .25, f < .58 ? 1 : -1)) : (_lp.set(f < .93 ? .49 : -.49, .4 + v * .74, u * .54), _ln.set(f < .93 ? 1 : -1, .25, 0)); _ln.normalize(); _lv.copy(_ln); _la.set(lr() - .5, lr() - .5, lr() - .5); _lv.addScaledVector(_la, .7).normalize(); _la.set(lr() - .5, lr() - .5, lr() - .5).cross(_lv).normalize().multiplyScalar(.15); _lb.crossVectors(_lv, _la); const k = (.55 + .42 * _lp.y) * (.82 + .3 * lr()); K.card(_lp, _la, _lb, _ln, 3, [k, k, k * .95]); } return [R(.94, .74, .5, shade(c, .42), 0, 0, 0, .1), K.mesh(c)]; },
  hottub: c => [Array.from({ length: 30 }, (_, i) => rot(G3(B(.2, .66, .035, 'wood:' + bare(shade(c, .9 + (i * 7 % 4) * .06)), 0, 0, .955)), 0, i / 30 * 6.283)), Lt([[.94, .1], [.94, .66], [1.01, .66], [1.02, .69], [1.01, .72], [.83, .72], [.81, .7], [.8, .3], [.52, .3], [.52, .12], [0, .12]], 'wood:' + bare(shade(c, .85)), 0, 0, 0, 36), [.16, .5].map(y => Lt([[.975, 0], [.985, 0], [.985, .035], [.975, .035]], STEEL, 0, y, 0, 36)), C(.815, .005, 'water:#58b7c6', 0, .6, 0, .815, 32), foam(.5, .44, .012, .05, .603, .1), foam(.34, .3, .01, -.35, .603, -.32), foam(.3, .3, .01, .42, .603, -.3), rot(G3(B(.44, .3, .26, 'wood:' + bare(c), 0, 0, 1.08)), 0, .785)],
  moneytree: c => [C(.2, .28, '#e3b23c', 0, 0, 0, .26), C(.05, .9, '#7a5436', 0, .2, 0), Array.from({ length: 16 }, (_, i) => rot(B(.22, .1, .01, i % 2 ? c : '#9fd6a5', Math.cos(i * 2.4) * .3, .85 + i * .045, Math.sin(i * 2.4) * .3), .3, i, .2))],
  elixir: c => [C(.26, .7, '#efe6d5', 0, 0, 0, .2), S(.18, glow(c, .7), 0, .9, 0), C(.05, .2, glass(), 0, 1.03, 0), C(.055, .06, WOOD, 0, 1.22, 0)],
  energizer: c => [C(.44, .14, INK, 0, 0, 0), C(.4, .02, glow('#8fe0c0', 1), 0, .14, 0), C(.42, 1.9, glass('#bff0de', .25), 0, .15, 0), C(.44, .12, c, 0, 2.02, 0), S(.1, glow('#ffd34d', 1), 0, 2.2, 0)],
  trophy: c => { const m = mat(c, { metalness: .8, roughness: .25 }); return [C(.28, .7, '#efe6d5', 0, 0, 0, .24), S(.16, m, .02, .9, 0), S(.1, m, -.06, .96, 0), R(.5, .1, .16, m, .02, .72, 0, .05), C(.012, .16, m, .22, .8, .04), C(.012, .16, m, .22, .8, -.04), S(.025, m, .22, .97, .04), S(.025, m, .22, .97, -.04)]; },
  mailbox: c => [B(.09, 1, .09, 'wood:#f7f3ea', 0, 0, 0), R(.26, .15, .5, c, 0, .98, 0, .02), (() => { const m = C(.13, .5, c, 0, 0, 0); m.position.set(0, 1.12, 0); return rot(m, Math.PI / 2); })(), B(.02, .18, .06, 'plas:#f5d35e', .145, 1.08, .05), S(.018, STEEL, 0, 1.14, .26)],
  dish: () => [C(.13, .02, '#fff', 0, .012, 0, .16), S(.05, '#a9713f', .03, .035, .02, 1, .3, 1), S(.04, '#6bbf73', -.05, .035, -.02, 1, .3, 1), rot(B(.02, .01, .16, STEEL, .1, .035, 0), 0, .5)],
  puddle: c => [S(.3, mat(c, { transparent: true, opacity: .75, roughness: .1 }), 0, .005, 0, 1.1, .03, .8), S(.16, mat(c, { transparent: true, opacity: .75, roughness: .1 }), .3, .005, .12, 1, .04, .8)],
  urn: c => [R(.54, .1, .4, c, 0, 0, 0, .03), R(.44, .7, .14, c, 0, .08, 0, .07), S(.05, '#e8604c', -.12, .13, .16), S(.05, '#f5d35e', 0, .13, .18), S(.05, '#e58bb0', .12, .13, .16)],
  bed0: c => [R(.86, .05, 1.86, 'metal:#8d949a', 0, .3, 0, .02), Q(.82, .16, 1.8, c, 0, .33, 0, .3), rot(Q(.6, .15, .34, 'fab:#ffffff', 0, .42, -.68), .1), [-.7, .7].flatMap(z => [rot(B(.04, .5, .04, STEEL, -.2, -.08, z), 0, 0, .7), rot(B(.04, .5, .04, STEEL, .2, -.08, z), 0, 0, -.7)])],
  bed3: c => [bed(1.88, c), [[-.9, -.93], [.9, -.93], [-.9, .93], [.9, .93]].map(([x, z]) => Lt([[0, 0], [.05, 0], [.055, .5], [.035, .6], [.03, 2], [.05, 2.06], [0, 2.1]], WOOD, x, 0, z)), B(1.9, .07, .07, WOOD, 0, 2, -.93), B(1.9, .07, .07, WOOD, 0, 2, .93), B(.07, .07, 1.9, WOOD, -.9, 2, 0), B(.07, .07, 1.9, WOOD, .9, 2, 0), B(1.8, .02, 1.84, shade(c, 1.15), 0, 2.07, 0), [-1, 1].flatMap(x => [Q(.12, 1.8, .3, shade(c, 1.1), x * .86, .22, -.78, .6), B(1.78 / 2, .16, .02, shade(c, .9), x * .46, 1.86, .95)])],
  recliner: c => [C(.3, .035, INK), C(.05, .14, STEEL, 0, .02), R(.88, .26, .8, c, 0, .14, 0, .08), Q(.6, .26, .7, shade(c, 1.2), 0, .3, .1), rot(Q(.78, .92, .3, c, 0, .32, -.3, .5), -.12), rot(Q(.5, .24, .18, shade(c, 1.2), 0, .98, -.3), -.12), R(.2, .5, .8, c, -.36, .14, .02, .09), R(.2, .5, .8, c, .36, .14, .02, .09), Q(.6, .14, .18, c, 0, .2, .46, .5), C(.012, .16, STEEL, .47, .3, .1), S(.03, INK, .47, .47, .1)],
  tvs: c => [legs(.28, .16, .52, WOOD, .02), R(.74, .04, .5, WOOD, 0, .5, -.12, .02), R(.72, .56, .44, c, 0, .55, -.14, .06), R(.52, .42, .03, INK, -.06, .62, .08, .03), S(.03, STEEL, .28, .95, .09), S(.03, STEEL, .28, .84, .09), rot(C(.006, .34, STEEL, -.1, 1.08, -.15), 0, 0, .5), rot(C(.006, .34, STEEL, .1, 1.08, -.15), 0, 0, -.5)],
  tvl: c => [R(1.9, .3, .46, c, 0, .04, -.2, .03), R(.08, .26, .1, INK, 0, .32, -.2), R(1.96, 1.18, .07, INK, 0, .52, -.24, .02), B(.2, .9, .2, INK, -.86, .34, .02), B(.2, .9, .2, INK, .86, .34, .02), [0, 1, 2].flatMap(i => [C(.07, .02, '#55585f', -.86, 0, 0), C(.07, .02, '#55585f', .86, 0, 0)].map((m, k) => { m.position.set(k ? .86 : -.86, .5 + i * .26, .13); m.rotation.x = Math.PI / 2; return m; }))],
  pinball: c => [legs(.28, .62, .72, STEEL, .025), rot(R(.72, .26, 1.4, c, 0, .7, .06, .03), .06), rot(B(.6, .01, 1.2, '#1f2440', 0, .965, .08), .06), rot(B(.6, .02, 1.2, glass('#dff2ff', .25), 0, .99, .08), .06), [[-.15, .3], [.14, .1], [-.05, -.15], [.18, -.3]].map(([x, z], i) => C(.05, .04, glow(['#f5d35e', '#e8604c', '#6bbf73', '#4aa3d8'][i], .8), x, .98 - z * .06, z)), R(.72, .74, .14, c, 0, 1.02, -.66, .03), B(.6, .5, .02, glow('#f2b84b', .5), 0, 1.14, -.58), S(.03, STEEL, .3, .78, .8), S(.03, '#e8604c', -.38, .84, .6), S(.03, '#e8604c', .38, .84, .6)],
  espresso: c => [B(.94, .84, .6, 'wood:#7a5436', 0, 0, -.16), B(.98, .05, .68, '#e6dfd0', 0, .84, -.14), R(.56, .4, .4, c, -.12, .89, -.18, .05), B(.5, .05, .3, STEEL, -.12, .93, .04), C(.03, .1, STEEL, -.24, 1.02, .04), C(.03, .1, STEEL, 0, 1.02, .04), C(.04, .07, 'cer:#ffffff', -.24, .97, .06), C(.04, .07, 'cer:#ffffff', 0, .97, .06), [0, 1, 2].map(i => C(.045, .05, 'cer:#ffffff', .34, .89 + i * .045, -.05)), Lt([[0, 0], [.08, 0], [.09, .2], [.05, .26], [0, .26]], glass('#6a4630', .8), .34, .89, -.3)],
  range: c => [B(.98, .86, .84, c, 0, 0, -.06), B(1, .04, .9, INK, 0, .86, -.05), [[-.24, -.24], [.24, -.24], [-.24, .14], [.24, .14]].map(([x, z]) => C(.13, .02, STEEL, x, .9, z)), B(.42, .46, .02, shade(c, 1.2), -.25, .16, .37), B(.42, .46, .02, shade(c, 1.2), .25, .16, .37), C(.012, .4, 'metal:#d9b45a', 0, 0, 0), [-.36, -.18, 0, .18, .36].map(x => S(.028, 'metal:#d9b45a', x, .76, .38)), [-.25, .25].map(x => B(.32, .025, .03, 'metal:#d9b45a', x, .6, .4)), B(.98, .5, .06, shade(c, .9), 0, .9, -.45), B(.98, .03, .2, 'metal:#d9b45a', 0, 1.36, -.38)],
  larder: c => [R(.98, 2.04, .8, c, 0, .02, -.08, .05), B(.012, 1.96, .02, shade(c, .6), 0, .06, .325), R(.035, .8, .05, STEEL, -.08, .7, .35, .015), R(.035, .8, .05, STEEL, .08, .7, .35, .015), B(.2, .28, .02, INK, -.27, 1.2, .325), B(.14, .04, .02, glow('#8fe0ff', .8), -.27, 1.4, .335), B(.94, .012, .02, shade(c, .6), 0, .56, .325)],
  dishwasher: c => [B(.96, .84, .84, c, 0, 0, -.06), B(1, .06, .94, '#e6dfd0', 0, .84, -.03), B(.84, .1, .02, shade(c, .85), 0, .7, .37), B(.6, .025, .03, STEEL, 0, .62, .39), [0, 1, 2].map(i => S(.014, glow('#7fe08a', i ? .1 : 1), .22 + i * .06, .76, .385))],
  bar: c => [R(1.9, 1.02, .42, c, 0, 0, .14, .03), B(2, .06, .62, shade(c, .65), 0, 1.02, .14), [-.6, 0, .6].map(x => B(.5, .7, .02, shade(c, 1.15), x, .14, .355)), B(1.84, 1.7, .04, shade(c, .8), 0, 0, -.44), [.9, 1.3].map(y => B(1.8, .03, .2, shade(c, .65), 0, y, -.36)), Array.from({ length: 12 }, (_, i) => Lt([[0, 0], [.035, 0], [.035, .15], [.014, .2], [.014, .25], [0, .25]], ['cer:#e8604c', 'cer:#f2b84b', 'cer:#6bbf73', 'cer:#4aa3d8', 'cer:#e58bb0'][i % 5], -.76 + (i % 6) * .3, i < 6 ? .93 : 1.33, -.36)), S(.09, 'plas:#f2a13c', -.6, 1.14, .1), S(.09, 'plas:#f2a13c', -.46, 1.14, .16), S(.08, 'leaf:#8cc04a', -.52, 1.2, .06), C(.05, .18, STEEL, .5, 1.08, .1, .04)],
  crate: c => [B(.84, .04, .5, c, 0, .02, -.1), [-.42, .42].map(x => B(.03, .4, .5, c, x, .02, -.1)), [-.34, .14].flatMap(z => [.06, .24].map(y => B(.84, .12, .025, c, 0, y, z))), books(.72, .1, -.2), books(.6, .14, .02), rot(B(.2, .03, .27, 'paint:#c9525a', .1, .46, -.05), 0, .5)],
  guitar: c => [rot(G3(R(.34, .4, .1, c, 0, .12, 0, .05), R(.27, .3, .1, c, 0, .44, 0, .05), C(.055, .005, INK, 0, 0, 0), B(.05, .62, .03, 'wood:#5b3a26', 0, .7, .045), B(.09, .16, .025, 'wood:#5b3a26', 0, 1.3, .04), B(.12, .02, .03, INK, 0, .24, .055), [-.012, 0, .012].map(x => B(.003, 1.1, .003, STEEL, x, .25, .066))), -.16), (() => { const m = C(.06, .012, INK, 0, 0, 0); m.position.set(0, .48, -.02); m.rotation.x = Math.PI / 2 - .16; return m; })(), rot(B(.03, .8, .03, INK, -.14, 0, -.2), .2, 0, -.15), rot(B(.03, .8, .03, INK, .14, 0, -.2), .2, 0, .15), B(.3, .03, .2, INK, 0, .08, .04)],
  bench2: c => [B(1.86, .08, .78, c, 0, .82, -.05), [[-.84, -.36], [.84, -.36], [-.84, .28], [.84, .28]].map(([x, z]) => B(.09, .82, .09, shade(c, .8), x, 0, z)), B(1.7, .05, .6, shade(c, .8), 0, .24, -.05), B(1.86, .7, .04, shade(c, .85), 0, .9, -.44), [-.7, -.5, -.3, .3, .5, .7].map((x, i) => B(.04, .26 + (i % 3) * .06, .03, i % 2 ? STEEL : 'plas:#e8604c', x, 1.05, -.4)), R(.24, .16, .2, STEEL, .62, .9, 0, .03), C(.1, .22, 'metal:#d9b45a', -.3, .9, -.05), S(.07, glow('#8fe0c0', .7), -.3, 1.16, -.05), rot(B(.02, .02, .3, STEEL, .1, .9, .1), 0, .6), R(.3, .22, .24, '#e8604c', -.5, .29, 0, .03)],
  punchbag: c => [C(.36, .06, INK, 0, 0, 0), C(.035, .5, STEEL, 0, .06, 0), R(.44, .98, .44, c, 0, .52, 0, .2), C(.225, .05, INK, 0, .74, 0), C(.225, .05, INK, 0, 1.22, 0)],
  aquarium: c => [R(1.8, .7, .5, c, 0, .02, -.12, .02), B(.84, .56, .02, shade(c, .9), -.43, .09, .14), B(.84, .56, .02, shade(c, .9), .43, .09, .14), B(1.74, .07, .46, 'stone:#d9c7a0', 0, .74, -.12), B(1.7, .52, .42, mat('#3f9fc4', { transparent: true, opacity: .45, roughness: .05, depthWrite: false }), 0, .78, -.12), B(1.78, .05, .5, INK, 0, 1.32, -.12), [[-.5, 1], [.1, 1.12], [.55, .95], [-.15, .92]].map(([x, y], i) => [S(.055, ['plas:#f28a2e', 'plas:#f5d35e', 'plas:#e8604c', 'plas:#f28a2e'][i], x, y, -.1, 1.3, .8, .4), cone(.04, .07, ['plas:#f28a2e', 'plas:#f5d35e', 'plas:#e8604c', 'plas:#f28a2e'][i], x - .09, y - .03, -.1)]), [-.7, -.3, .3, .72].map((x, i) => leaves(24, [[x, .95, -.16, .07, .16, .06]], .16, 'leaf:#4c8a4a', { w: .25 }))],
  poster: c => [B(.62, .88, .012, c, 0, 1.12, -.445), S(.17, '#fff6df', 0, 1.62, -.43, 1, 1, .05), B(.44, .06, .014, '#fff6df', 0, 1.3, -.444), B(.3, .04, .014, '#fff6df', 0, 1.22, -.444)],
  bigart: c => [B(.98, 1.1, .06, c, 0, 1.05, -.42), B(.86, .98, .01, '#f3ead9', 0, 1.11, -.385), rot(B(.5, .34, .012, '#c9525a', -.1, 1.5, -.382), 0, 0, .12), rot(B(.3, .5, .012, '#2c4a7a', .14, 1.2, -.38), 0, 0, -.2), S(.13, '#f2b84b', -.16, 1.36, -.38, 1, 1, .05), rot(B(.7, .02, .012, INK, 0, 1.42, -.376), 0, 0, .5)],
  statue: c => [R(.6, .5, .6, 'stone:' + bare(c), 0, 0, 0, .03), R(.5, .06, .5, 'stone:' + bare(c), 0, .5, 0, .02), Lt([[0, 0], [.16, 0], [.13, .2], [.17, .5], [.2, .72], [.17, .86], [.07, .94], [.065, 1.02], [0, 1.04]], 'stone:' + bare(c), 0, .56, 0), S(.11, 'stone:' + bare(c), 0, 1.7, .01, .85, 1.1, .95), rot(C(.055, .3, 'stone:' + bare(c), .2, 1.1, .02, .05), 0, 0, .5), S(.06, 'stone:' + bare(c), -.21, 1.32, 0)],
  sconce: c => [R(.12, .2, .03, 'metal:#c2a36b', 0, 1.6, -.44, .01), rot(C(.012, .16, 'metal:#c2a36b', 0, 1.62, -.36), 1.2), Lt([[.14, 0], [.09, .18], [.085, .18], [.135, 0], [.14, 0]], 'LAMP' + bare(c), 0, 1.66, -.3)],
  swing: c => [[-.9, .9].flatMap(x => [rot(C(.035, 2.2, c, x, 0, .38, .03), -.18), rot(C(.035, 2.2, c, x, 0, -.38, .03), .18)]), (() => { const m = C(.035, 1.9, c, 0, 0, 0); m.position.set(0, 2.14, 0); m.rotation.z = Math.PI / 2; return m; })()],
  sandbox: c => [[[0, .92, 1.9, .1], [0, -.92, 1.9, .1]].map(([x, z, w, d]) => R(w, .2, d, c, x, 0, z, .03)), [-.92, .92].map(x => R(.1, .2, 1.9, c, x, 0, 0, .03)), B(1.76, .12, 1.76, 'stone:#e3cb98', 0, 0, 0), cone(.24, .26, 'stone:#e3cb98', -.3, .12, -.2), C(.1, .15, 'stone:#d9bd84', .3, .12, -.4), C(.08, .13, 'plas:#e8604c', .4, .12, .3, .1), rot(B(.05, .03, .26, 'plas:#4aa3d8', -.2, .13, .45), 0, .7)],
  veg: c => [[-.44, .44].map(z => B(1.9, .24, .06, c, 0, 0, z)), [-.93, .93].map(x => B(.06, .24, .9, c, x, 0, 0)), B(1.82, .18, .84, 'stone:#5a4030', 0, 0, 0), [-.24, 0, .24].map(z => R(1.7, .06, .12, 'stone:#6b4c39', 0, .16, z, .03))],
  pond: c => [Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283; return S(.13 + (i * 7 % 4) * .02, 'stone:' + bare(shade(c, .85 + (i * 5 % 4) * .08)), Math.cos(a) * 1.34, .05, Math.sin(a) * .84, 1.2, .7, 1); }), (() => { const m = C(1, .03, 'water:#2f7488', 0, .02, 0, 1, 36); m.scale.set(1.3, 1, .8); return m; })(), [[-.5, .2], [.45, -.25], [.6, .15]].map(([x, z], i) => [C(.13, .01, 'leaf:#4c9a55', x, .052, z), i ? null : S(.05, 'fab:#f0a8c4', x, .09, z)]), [[.05, .1, .4], [-.25, -.3, 2.2]].map(([x, z, r]) => rot(G3(S(.1, 'fab:#f7f3ea', 0, .1, 0, .8, .65, 1.3), S(.05, 'fab:#2f7f58', 0, .23, .1), cone(.02, .05, 'plas:#f2a13c', 0, .21, .15), S(.04, 'fab:#f7f3ea', 0, .13, -.12, .7, .6, 1.2)), 0, r)).map((g, i) => { g.position.set(i ? -.25 : .1, 0, i ? -.3 : .1); return g; }), leaves(60, [[-1.05, .3, -.55, .14, .3, .12]], .3, 'leaf:#6d9a4e', { w: .16 })],
  fountain: c => { const k = 'stone:' + bare(c), wt = 'water:#6cbccb', fall = glass('#d8f2f8', .34); return [Lt([[.2, .4], [.26, .37], [.3, .2], [.31, 0]], fall, 0, .92, 0, 20), Lt([[.42, .66], [.5, .62], [.56, .35], [.58, 0]], fall, 0, .3, 0, 24), Array.from({ length: 9 }, (_, i) => rot(G3(foam(.26, .16, -.004, 0, .295, .6)), 0, i * .698 + (i % 3) * .1)), Lt([[0, 0], [.92, 0], [.94, .3], [.98, .34], [.98, .4], [.86, .4], [.84, .12], [0, .12]], k), C(.85, .02, wt, 0, .28, 0, .85, 32), Lt([[0, 0], [.16, 0], [.1, .2], [.1, .6], [.42, .78], [.44, .84], [.38, .84], [.1, .7], [0, .7]], k, 0, .12, 0), C(.37, .02, wt, 0, .9, 0), Lt([[0, 0], [.06, 0], [.05, .3], [.2, .4], [.21, .44], [0, .42]], k, 0, .86, 0), S(.06, k, 0, 1.34, 0)]; },
  alarm: c => [R(.24, .3, .06, c, 0, 1.45, -.41, .02), S(.03, glow('#e8604c', 1), 0, 1.68, -.38), [0, 1, 2].map(i => B(.14, .012, .01, INK, 0, 1.5 + i * .03, -.378))],
  smoke: c => [(() => { const m = C(.11, .05, c, 0, 0, 0, .09); m.position.set(0, 2.2, -.42); m.rotation.x = Math.PI / 2; return m; })(), S(.014, glow('#7fe08a', 1), .05, 2.23, -.39)],
  oven: c => [B(.96, .7, .8, 'stone:' + bare(c), 0, 0, -.06), B(1, .06, .9, 'stone:#d8d2c6', 0, .7, -.04), S(.46, 'stone:' + bare(shade(c, 1.12)), 0, .78, -.08, 1, 1, .84), (() => { const m = C(.24, .1, INK, 0, 0, 0); m.position.set(0, .92, .3); m.rotation.x = Math.PI / 2; return m; })(), S(.12, glow('#ff8a3a', 1.2), 0, .86, .3, 1.2, .6, .4), C(.09, .5, 'stone:' + bare(c), 0, 1.2, -.2)],
  skeleton: c => [C(.24, .04, INK, 0, 0, -.1), C(.014, 1.75, STEEL, 0, .04, -.14), S(.1, c, 0, 1.62, 0, .85, 1, .95), B(.08, .05, .08, c, 0, 1.5, .03), S(.02, INK, -.035, 1.63, .085), S(.02, INK, .035, 1.63, .085), C(.018, .52, c, 0, .96, -.02), [0, 1, 2, 3].map(i => R(.27 - i * .025, .025, .16, c, 0, 1.36 - i * .075, 0, .012)), R(.26, .1, .1, c, 0, .9, 0, .04), [-1, 1].flatMap(x => [C(.016, .3, c, x * .19, 1.1, 0), C(.013, .28, c, x * .2, .8, .02), C(.02, .4, c, x * .08, .5, 0), C(.016, .4, c, x * .08, .1, 0), R(.05, .03, .14, c, x * .08, .06, .03, .01)])],
  podium: c => [R(.86, .12, .8, 'wood:#8a6040', 0, 0, 0, .02), B(.56, .92, .28, c, 0, .12, .26), rot(B(.66, .04, .4, c, 0, 1.04, .24), -.2), C(.008, .2, STEEL, .1, 1.08, .32), S(.03, INK, .1, 1.3, .32), S(.1, 'metal:#d9b45a', 0, .66, .4, 1, 1, .1)],
  wheel: c => [B(.7, .5, .6, 'wood:' + bare(shade(c, .8)), 0, 0, -.1), C(.06, .1, STEEL, 0, .5, 0), C(.28, .03, STEEL, 0, .6, 0), Lt([[0, 0], [.1, 0], [.15, .1], [.13, .2], [.08, .24], [.09, .28], [.075, .28], [.065, .24], [0, .05]], 'stone:' + bare(c), 0, .63, 0), C(.09, .14, 'plas:#4aa3d8', .36, 0, .28, .11)],
  climb: c => [B(1.94, 2.5, .16, 'stone:' + bare(c), 0, 0, -.36), rot(B(1.94, .7, .14, 'stone:' + bare(shade(c, .9)), 0, 2.1, -.2), .5), Array.from({ length: 18 }, (_, i) => S(.05, ['plas:#e8604c', 'plas:#4aa3d8', 'plas:#f2b84b', 'plas:#6bbf73'][i % 4], -.8 + (i * 37 % 17) / 10, .3 + i * .115, -.27, 1.2, .8, .9)), R(1.9, .1, .7, 'fab:#4a86c5', 0, 0, .1, .03)],
  lab: c => [B(1.84, .06, .76, c, 0, .8, -.06), legs(.82, .3, .8, STEEL, .03), B(1.7, .03, .5, STEEL, 0, .3, -.06), [['#6bd38a', -.55], ['#e07ad0', -.25], ['#5ab8f0', .6]].map(([k, x]) => [Lt([[0, 0], [.09, 0], [.1, .03], [.035, .16], [.035, .24], [0, .24]], glass('#e8f6fa', .35), x, .86, -.05), C(.085, .05, glow(k, .5), x, .87, -.05, .06)]), C(.015, .5, STEEL, .2, .86, -.2), B(.2, .015, .02, STEEL, .28, 1.2, -.2), S(.07, glow('#f5d35e', .6), .36, 1.12, -.2), C(.05, .08, INK, .36, .86, -.2), [0, 1, 2, 3].map(i => C(.014, .13, glass('#cfe9f2', .5), -.05 + i * .05, .88, .12))],
  course: c => [[-.88, .88].flatMap(x => [C(.045, 2.25, c, x, 0, 0), B(.1, .05, .8, c, x, 0, 0)]), (() => { const m = C(.022, 1.8, STEEL, 0, 0, 0); m.position.set(0, 2.2, 0); m.rotation.z = Math.PI / 2; return m; })(), R(1.6, .05, .8, 'fab:#2c2e35', 0, 0, 0, .02)],
  globe: c => [legs(.2, .2, .63, 'wood:#5b3a26', .025), C(.36, .04, 'wood:#5b3a26', 0, .62, 0), S(.3, 'cer:' + bare(c), 0, .8, 0), [[.15, .9, .2], [-.1, .75, .24], [.1, .65, .22], [-.2, .95, .1], [.24, .8, -.05]].map(([x, y, z], i) => S(.1 + i % 3 * .02, 'leaf:#7fae5a', x * .9, y, z * .9, 1.2, .8, .6)), Lt([[.34, 0], [.36, 0], [.36, .02], [.34, .02], [.34, 0]], 'metal:#d9b45a', 0, .79, 0)],
  drums: c => [(() => { const m = C(.36, .44, c, 0, 0, 0); m.position.set(0, .38, .36); m.rotation.x = Math.PI / 2; return m; })(), (() => { const m = C(.33, .02, 'fab:#f7f3ea', 0, 0, 0); m.position.set(0, .38, .59); m.rotation.x = Math.PI / 2; return m; })(), [[-.24, .78, .26, .15], [.24, .78, .26, .15], [-.5, .56, 0, .17], [.55, .4, -.05, .22]].map(([x, y, z, r]) => [C(r, .2, c, x, y, z), C(r - .01, .012, 'fab:#f7f3ea', x, y + .2, z)]), [[-.68, 1.1, .35], [.7, 1.15, .3]].map(([x, y, z]) => [C(.012, y, STEEL, x, 0, z), rot(C(.22, .012, 'metal:#d9b45a', x, y, z), .15, 0, x > 0 ? .15 : -.15)]), C(.17, .05, INK, 0, .43, -.42), C(.03, .43, STEEL, 0, 0, -.42)],
  safe: c => [R(.8, .94, .7, c, 0, .04, -.08, .03), R(.66, .78, .04, shade(c, 1.2), 0, .12, .27, .02), (() => { const m = C(.1, .04, STEEL, 0, 0, 0); m.position.set(-.08, .56, .3); m.rotation.x = Math.PI / 2; return m; })(), rot(B(.3, .025, .03, STEEL, .18, .5, .32), 0, 0, .5), rot(B(.3, .025, .03, STEEL, .18, .5, .32), 0, 0, -.9), legs(.32, .26, .05, INK, .04)],
  gnome: c => [C(.2, .05, 'leaf:#6b9a4e', 0, 0, 0), Lt([[0, 0], [.15, 0], [.17, .15], [.12, .32], [0, .36]], 'cer:#4a86c5', 0, .04, 0), S(.09, 'cer:#f0c4a4', 0, .46, .01), Q(.17, .2, .1, 'cer:#f7f3ea', 0, .26, .08, .6), S(.025, 'cer:#e59a80', 0, .46, .1), cone(.12, .3, 'cer:' + bare(c), 0, .5, -.01), B(.22, .05, .16, 'wood:#5b3a26', 0, .16, 0)],
  jukebox: c => [R(.84, 1.1, .56, 'wood:#7a4e33', 0, .02, -.1, .05), (() => { const m = C(.42, .5, 'wood:#7a4e33', 0, 0, 0); m.position.set(0, 1.1, -.1); m.rotation.x = Math.PI / 2; return m; })(), [.4, .33].map((r, i) => (() => { const m = C(r, .02, glow(i ? '#f7e6b0' : c, i ? .5 : .9), 0, 0, 0); m.position.set(0, 1.1, .16 + i * .012); m.rotation.x = Math.PI / 2; return m; })()), B(.08, 1, .02, glow(c, .9), -.36, .08, .19), B(.08, 1, .02, glow(c, .9), .36, .08, .19), B(.5, .4, .02, 'metal:#d9b45a', 0, .16, .19), [0, 1, 2, 3].map(i => B(.4, .03, .01, INK, 0, .22 + i * .08, .205)), B(.5, .14, .03, CREAM, 0, .7, .2)],
  carousel: c => { const g = 'metal:#d9b45a', red = 'fab:#e8604c', at = (m, x, y, z) => { m.position.set(x, y, z); return m; }, leg = (x, y, z, a, b) => at(rot(G3(C(.034, .3, c, 0, -.29, 0, .06), at(rot(G3(C(.03, .26, c, 0, -.26, 0, .036), C(.046, .05, g, 0, -.3, 0, .036)), b), 0, -.28, 0)), a), x, y, z);
    return [C(.4, .08, g), C(.4, .03, red, 0, .08, 0, .34), C(.022, 1.92, g, 0, .08, .06), S(.05, g, 0, 2.02, .06), S(1, c, 0, .86, 0, .19, .2, .43), S(1, c, 0, .92, .27, .16, .2, .2), S(1, c, 0, .92, -.26, .18, .2, .2),
      at(rot(C(.16, .44, c, 0, 0, 0, .085), .42), 0, 1.16, .39), at(rot(G3(C(.085, .32, c, 0, 0, 0, .055), S(.057, c, 0, .32, 0, 1, .9, 1.05), S(.09, c, 0, .02, 0, 1, 1.05, 1.1), Lt([[.078, 0], [.084, 0], [.082, .025], [.076, .025]], red, 0, .16, 0, 16)), 1.95), 0, 1.37, .5),
      Array.from({ length: 7 }, (_, i) => rot(R(.05, .13, .1, red, 0, 1.03 + i * .068, .2 + i * .034, .024), -.35)), [-.045, .045].map(x => rot(cone(.026, .1, c, x, 1.49, .47, 8), -.2, 0, -x * 4)), [-.058, .058].map(x => S(.014, INK, x, 1.385, .61)),
      R(.36, .05, .34, 'lea:#c9525a', 0, 1.03, -.02, .024), R(.2, .1, .07, 'lea:#a93f49', 0, 1.06, -.17, .03), leg(-.1, .86, .3, -1.05, 1.5), leg(.1, .86, .3, -.35, .95), leg(-.11, .84, -.3, .55, -.35), leg(.11, .84, -.3, .95, -.5),
      [0, 1, 2, 3].map(i => S(1, red, 0, .98 - i * .12, -.45 - Math.sin(i * .9 + .4) * .07, .045 - i * .006, .1, .05))]; },
  broom: c => [C(.24, .06, 'wood:#5b3a26', 0, 0, 0), rot(G3(C(.018, 1.2, c, 0, .4, 0), cone(.16, .4, 'fab:#d9b25e', 0, .06, 0), C(.05, .05, '#e8604c', 0, .42, 0)), 0, 0, .1), S(.05, glow('#ffe28a', 1.2), .2, .9, 0), S(.035, glow('#ffe28a', 1.2), -.12, 1.3, .1), S(.03, glow('#ffe28a', 1.2), .05, .6, .16)],
  cap: c => [C(.2, .8, '#efe6d5', 0, 0, 0, .17), S(.17, 'cer:#f0e2cf', 0, .96, 0), Lt([[.2, 0], [.19, .1], [.12, .2], [0, .24], [0, .22], [.17, .04], [.18, 0]], 'fab:' + bare(c), 0, 1, 0), R(.22, .02, .16, 'fab:' + bare(c), 0, 1, .22, .01), S(.05, glow('#ffe28a', 1.4), 0, 1.36, 0), C(.008, .1, STEEL, 0, 1.22, 0), S(.03, '#e8604c', -.12, 1.25, 0), S(.03, '#4aa3d8', .12, 1.25, 0)],
  till: c => [R(1.96, .98, .7, c, 0, 0, -.06, .02), B(2, .06, .84, shade(c, .6), 0, .98, -.05), [-.6, 0, .6].map(x => B(.5, .66, .02, shade(c, 1.12), x, .16, .3)), R(.36, .22, .3, INK, .55, 1.04, -.12, .03), rot(B(.3, .16, .02, glow('#8fe0c0', .5), .55, 1.24, -.1), -.3), C(.2, .03, STEEL, -.5, 1.04, -.05, .2), [0, 1, 2, 3, 4].map(i => S(.055, ['stone:#c98f55', 'stone:#e0a86a', 'fab:#e58bb0'][i % 3], -.5 + Math.cos(i * 1.26) * .1, 1.1, -.05 + Math.sin(i * 1.26) * .1, 1, .7, 1)), S(.26, glass('#e8f6fa', .25), -.5, 1.07, -.05, 1, .8, 1)],
  stall: c => [B(1.9, .08, .8, WOOD, 0, .72, .02), legs(.86, .32, .72, WOOD, .04), B(1.9, .5, .03, c, 0, .24, .4), [[-.9, -.4], [.9, -.4], [-.9, .4], [.9, .4]].map(([x, z]) => C(.03, 2.1, 'wood:#a9713f', x, 0, z)), Array.from({ length: 6 }, (_, i) => rot(B(.34, .03, 1.15, i % 2 ? c : 'fab:#fffaf0', -.85 + i * .34, 2.1, .06), .22)), [['plas:#e8604c', -.65], ['plas:#f2a13c', -.2], ['leaf:#6bbf73', .25], ['plas:#8661b0', .68]].map(([k, x]) => [B(.4, .1, .5, 'wood:#a9713f', x, .8, .05), Array.from({ length: 7 }, (_, i) => S(.07, k, x - .11 + (i % 3) * .11, .93 + (i > 5 ? .05 : 0), -.1 + Math.floor(i / 3) * .14))])],
  swag: c => [Lt([[0, 0], [.09, 0], [.11, .16], [.13, .26], [.12, .26], [.1, .17], [0, .02]], 'cer:#8fc9bd', 0, 0, 0), leaves(40, [[0, .38, 0, .16, .12, .16]], .12, 'leaf:#4c8a4a'), Array.from({ length: 9 }, (_, i) => S(.05, 'fab:' + (i % 3 ? bare(c) : '#ffd9e2'), Math.cos(i * 2.4) * .045 * Math.sqrt(i * 2), .44 + (i % 3) * .03, Math.sin(i * 2.4) * .045 * Math.sqrt(i * 2))), rot(B(.22, .012, .15, '#fffaf0', .24, .005, .14), 0, .5), S(.022, 'plas:#d9364f', .24, .02, .14, 1, .4, 1)],
};
/** growing vegetables, added on top of the bed: 0 = bare soil, 3 = ripe */
const vegModel = n => geoObj('veg' + n, () => [-.24, 0, .24].flatMap((z, r) => Array.from({ length: 5 }, (_, i) => { const x = -.7 + i * .35, h = [.05, .1, .2, .26][n]; return [leaves([4, 14, 30, 36][n], [[x, .2 + h * .6, z, h * .5, h * .6, h * .5]], h * .9, 'leaf:#5f9a45', { w: .4 }), n === 3 ? S(.055, ['plas:#e8604c', 'plas:#f2a13c', 'plas:#8661b0'][r], x + .05, .26, z + .06) : null]; })));
function bed(w, c) {
  const n = w > 1 ? 2 : 1, o = [R(w, .24, 1.92, WOOD, 0, .12, 0, .03), R(w - .06, .22, 1.84, 'fab:#fffaf0', 0, .32, 0, .08), Q(w + .06, .26, 1.42, c, 0, .4, .27, .28), R(w - .04, .06, .3, 'fab:#fffaf0', 0, .57, -.34, .03),
    R(w + .06, 1, .08, WOOD, 0, .06, -.95, .035), R(w - .16, .34, .06, c, 0, .62, -.9, .03), R(w + .06, .46, .07, WOOD, 0, .06, .96, .03), legs(w / 2 - .06, .9, .14, WOOD, .035)];
  for (let i = 0; i < n; i++) o.push(rot(Q(.7, .19, .42, 'fab:#ffffff', n === 1 ? 0 : (i ? .46 : -.46), .52, -.66), .1));
  return o;
}
const OBJKIND = { chair: 'wood', armchair: 'fab', sofa: 'fab', bench: 'wood', table: 'wood', coffee: 'wood', counter: 'paint', nightstand: 'wood', fridge: 'cer', stove: 'cer', ksink: 'paint', grill: 'cer', toilet: 'cer', basin: 'cer', shower: 'cer', tub: 'cer', bed1: 'fab', bed2: 'fab', crib: 'wood', dresser: 'wood', tv: 'wood', stereo: 'plas', computer: 'wood', phone: 'plas', bookcase: 'wood', easel: 'wood', piano: 'wood', chess: 'wood', treadmill: 'plas', telescope: 'cer', mirror: 'wood', toybox: 'paint', cake: 'plas', plant: 'cer', painting: 'wood', rug: 'fab', vase: 'fab', fireplace: 'stone', lantern: 'metal', tree: 'leaf', pine: 'leaf', roses: 'fab', hedge: 'leaf', hottub: 'wood', moneytree: 'leaf', trophy: 'metal', mailbox: 'cer', urn: 'stone', bed0: 'fab', bed3: 'fab', recliner: 'lea', tvs: 'plas', tvl: 'wood', pinball: 'paint', espresso: 'cer', range: 'cer', larder: 'cer', dishwasher: 'cer', bar: 'wood', crate: 'wood', guitar: 'wood', bench2: 'wood', punchbag: 'lea', aquarium: 'wood', bigart: 'wood', swing: 'paint', sandbox: 'paint', veg: 'wood', podium: 'wood', drums: 'cer', carousel: 'cer', broom: 'wood', course: 'metal', till: 'wood', stall: 'fab' };
/** shared, slowly changing TV picture */
const tvCanvas = document.createElement('canvas'); tvCanvas.width = 160; tvCanvas.height = 90;
const tvTex = new THREE.CanvasTexture(tvCanvas); tvTex.encoding = THREE.sRGBEncoding;
function drawTV(t) {
  const x = tvCanvas.getContext('2d'), s = Math.floor(t / 7) % 4, f = t * 2;
  if (s === 0) { x.fillStyle = '#7cc4ec'; x.fillRect(0, 0, 160, 90); x.fillStyle = '#5fae5a'; x.fillRect(0, 55, 160, 35); x.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse((i * 60 + f * 6) % 200 - 20, 18 + i * 7, 18, 7, 0, 0, 7); x.fill(); } x.fillStyle = '#e8604c'; x.fillRect((f * 14) % 200 - 30, 52, 30, 12); x.fillStyle = '#222'; x.beginPath(); x.arc((f * 14) % 200 - 23, 65, 4, 0, 7); x.arc((f * 14) % 200 - 8, 65, 4, 0, 7); x.fill(); }
  if (s === 1) { x.fillStyle = '#2a2150'; x.fillRect(0, 0, 160, 90); for (let i = 0; i < 8; i++) { x.fillStyle = CLOTH[i]; const h = 20 + 30 * Math.abs(Math.sin(f * 1.7 + i)); x.fillRect(8 + i * 19, 80 - h, 14, h); } }
  if (s === 2) { x.fillStyle = '#f0d9b0'; x.fillRect(0, 0, 160, 90); x.fillStyle = '#8a4b32'; x.fillRect(0, 62, 160, 28); for (const [q, c] of [[50, '#d9486b'], [108, '#2f8f83']]) { x.fillStyle = c; x.fillRect(q - 14, 40, 28, 32); x.fillStyle = '#e8b890'; x.beginPath(); x.arc(q, 30 + Math.sin(f * 2 + q) * 2, 12, 0, 7); x.fill(); } }
  if (s === 3) { x.fillStyle = '#3f8f4f'; x.fillRect(0, 0, 160, 90); x.strokeStyle = '#dff5df'; x.lineWidth = 2; x.strokeRect(10, 8, 140, 74); x.beginPath(); x.moveTo(80, 8); x.lineTo(80, 82); x.stroke(); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#e8604c' : '#3d5a98'; x.fillRect(80 + Math.sin(f * .6 + i * 2) * 60, 45 + Math.cos(f * .8 + i * 3) * 30, 5, 8); } x.fillStyle = '#fff'; x.beginPath(); x.arc(80 + Math.sin(f) * 55, 45 + Math.sin(f * 1.6) * 28, 3, 0, 7); x.fill(); }
  tvTex.needsUpdate = true;
}
const tvOff = stdMat({ color: '#101316', roughness: .12 }, { snow: false }), tvOn = stdMat({ color: '#000', emissive: '#fff', emissiveMap: tvTex, emissiveIntensity: 1.25, roughness: .3 }, { snow: false });
const objCache = {};
function objModel(type, ci = 0) {
  const k = type + ci, c = OBJ[type].cols[ci] || OBJ[type].cols[0];
  if (!objCache[k]) objCache[k] = bake(G3(MODEL[type](OBJKIND[type] ? OBJKIND[type] + ':' + c : c)));
  const g = objCache[k].clone();
  const sc = { tv: [1.42, .78, 0, .97, -.138], tvs: [.44, .34, -.06, .83, .097], tvl: [1.86, 1.06, 0, 1.11, -.198] }[type];
  if (type === 'swing') g.userData.seats = [-.42, .42].map(x => { const m = geoObj('swseat', () => [R(.42, .04, .2, WOOD, 0, -1.68, 0, .015), C(.007, 1.66, STEEL, -.18, -1.66, 0), C(.007, 1.66, STEEL, .18, -1.66, 0)]); m.position.set(x, 2.14, 0); g.add(m); return m; });
  if (sc) { const s = new THREE.Mesh(geo('scr' + type, () => new THREE.PlaneGeometry(sc[0], sc[1])), tvOff); s.position.set(sc[2], sc[3], sc[4]); g.add(s); g.userData.screen = s; }
  return g;
}

/* ---------- the country around the neighbourhood: fields, hedgerows, hills, a few far roofs ---------- */
/** the same soil everywhere: lawn close by, a patchwork of fields further out. The road (the material with snow .8) shares this shader, so there is one less to compile */
const FIELDS = `if(uSn<.9){ float gn=vn(vWP*22.)*.6+vn(vWP*60.)*.4; diffuseColor.rgb*=.75+.45*gn; diffuseColor.rgb*=.9+.2*vn(vec3(vWP.xz*.4,2.)); kH=gn*.012; float tr=abs(abs(abs(vWP.z-26.9)-1.4)-.74); kSnow=smoothstep(.12,.42,tr+.16*(vn(vWP*vec3(.7,1.,3.))-.5))*(.82+.18*gn); } else { float gn=vn(vec3(vWP.xz*.5,1.))*.5+vn(vec3(vWP.xz*3.,4.))*.5; float far=smoothstep(20.,34.,max(abs(vWP.x-13.)-20.,abs(vWP.z-14.)-12.)); diffuseColor.rgb*=.72+.5*gn; kH=vn(vWP*9.)*.03*(1.-far);
  if(far>0.){ vec2 fp=vWP.xz+7.*vec2(vn(vec3(vWP.xz*.03,2.)),vn(vec3(vWP.xz*.03,9.))),fs=vec2(31.,23.),fc=floor(fp/fs),fe=(.5-abs(fract(fp/fs)-.5))*fs; float fh=h31(vec3(fc,3.)); vec3 fk=fh<.3?vec3(.135,.215,.06):fh<.52?vec3(.33,.29,.09):fh<.74?vec3(.2,.27,.08):fh<.86?vec3(.17,.12,.07):vec3(.1,.17,.05);
   float pl=sin((fh>.5?fp.x:fp.y)*2.6)*smoothstep(.5,.08,length(fwidth(fp))); fk*=(.85+.3*gn)*(1.+.13*pl); float hr=smoothstep(1.5,.7,min(fe.x,fe.y)+.9*vn(vWP*.8)); fk=mix(fk,vec3(.05,.085,.03),hr); diffuseColor.rgb=mix(diffuseColor.rgb,fk,far); kSnow=1.-.75*hr*far-.18*far*step(.3,pl); } }`;
function countryside(g, soil) {
  const Z = LD + 4.9, rise = (x, z) => { const X = x - 13, Y = z - 11, r = Math.hypot(X, Y), a = Math.atan2(Y, X), m = sstep(8, 34, Math.abs(z - Z)); return m * (sstep(66, 135, r) * (6 + 3.5 * Math.sin(a * 3 + 1) + 2.5 * Math.sin(a * 7 + r * .03)) + sstep(125, 205, r) * (17 + 9 * Math.sin(a * 5 + 2) + 6 * Math.sin(a * 11) + 3 * Math.sin(a * 23 + 1))); };
  const N = 120, R0 = [62, 72, 82, 92, 104, 116, 128, 142, 158, 175, 192, 210], p = [], ix = [];
  R0.forEach((r, j) => { for (let i = 0; i <= N; i++) { const a = i / N * 6.28319, x = 13 + Math.cos(a) * r, z = 11 + Math.sin(a) * r; p.push(x, rise(x, z) - .35, z); if (i < N && j) { const k = j * (N + 1) + i, q = k - N - 1; ix.push(q, q + 1, k, k, q + 1, k + 1); } } });
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); h.setIndex(ix); h.computeVertexNormals(); g.add(new THREE.Mesh(h, soil));
  // copses and hedgerow trees, too far away for shadows
  leafSeed = 77; const kinds = [[], [], []]; for (let c = 0; c < 46; c++) { const a = lr() * 6.283, r = 58 + lr() * 95, n = 2 + lr() * 6 | 0; for (let i = 0; i < n; i++) { const x = 13 + Math.cos(a) * r + (lr() - .5) * 15, z = 11 + Math.sin(a) * r + (lr() - .5) * 11; if (Math.abs(z - Z) < 13 || Math.hypot(x - 13, z - 11) < 50) continue; kinds[lr() < .3 ? 1 : lr() < .13 ? 2 : 0].push([x, rise(x, z) - .4, z, 1.7 + lr() * 1.5, lr() * 6]); } }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = 13 + (i & 2 ? 1 : -1) * (46 + (i >> 2) * 13 + lr() * 7); kinds[0].push([x, 0, Z + s * (7.5 + lr() * 2), 1.2 + lr() * .6, lr() * 6]); }
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(); leafLod = .2;
  [['tree', 0], ['pine', 0], ['tree', 1]].forEach(([t, ci], k) => bake(G3(MODEL[t]('leaf:' + OBJ[t].cols[ci]))).children.forEach(ch => { const im = new THREE.InstancedMesh(ch.geometry, ch.material, kinds[k].length); kinds[k].forEach(([x, y, z, s, r], i) => im.setMatrixAt(i, M.compose(_lp.set(x, y, z), q.setFromAxisAngle(up, r), _lv.set(s, s, s)))); im.frustumCulled = false; g.add(im); })); leafLod = 1;
  // farmhouses and the next streets: walls, a roof and windows that light up at night
  const W = new Quads(), roof = shingles('#6d5a50', '#5b4a44'); [[-66, Z + 14, 0], [-84, Z + 13, 1], [-70, Z - 22, 1], [-93, Z - 21, 0], [74, Z + 15, 1], [92, Z + 13, 0], [79, Z - 21, 0], [101, Z - 22, 1], [-34, -46, 1], [52, -52, 0], [8, 88, 0], [70, 72, 1], [-52, 70, 0]].forEach(([x, z, two], i) => {
    const w = 9 + i % 3, d = 7, y = rise(x, z) - .5, H = two ? WALLH * 2 : WALLH, m = paperMat(['siding', 'brick', 'sidblue'][i % 3]), n = two ? 2 : 1;
    for (const [x0, z0, x1, z1, nr] of [[0, d, w, d, [0, 0, 1]], [w, 0, 0, 0, [0, 0, -1]], [w, d, w, 0, [1, 0, 0]], [0, 0, 0, d, [-1, 0, 0]]]) { const l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l; W.quad(m, [x + x0, y, z + z0], [x + x1, y, z + z1], [x + x1, y + H, z + z1], [x + x0, y + H, z + z0], nr, [0, 0, l, 0, l, n, 0, n]);
      for (let s = 0; s < n; s++) for (let k = 1.4; k < l - 1; k += 2.6) { const P = (a, b) => [x + x0 + dx * a + nr[0] * .03, y + s * WALLH + b, z + z0 + dz * a + nr[2] * .03]; W.quad(winGlow, P(k, .9), P(k + .9, .9), P(k + .9, 2.1), P(k, 2.1), nr, [0, 0, 0, 0, 0, 0, 0, 0]); } }
    const R1 = roofMesh(() => true, w, d, .66, 0, roof, .5); R1.position.set(x, y + H, z); R1.castShadow = false; g.add(R1);
  }); W.build(g, false);
}
