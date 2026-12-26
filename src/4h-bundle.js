/* Babies are wrapped in a blanket: a bundle with a hood, only the face looks out. Under it is the body
   with arms and legs, which is there to be seen when the baby is washed or changed. */
/** the blanket round the body; y runs from the chin to the feet, the front is +z */
function bundleGeo(P) {
  const U = 96, V = 84, top = P.neck + .024, end = P.knee - .07, k = P.w / .43, pos = new Float32Array((U + 1) * (V + 1) * 3), ix = [];
  const at = (l, v) => { let i = 0; while (i < l.length - 2 && v > l[i + 1][0]) i++; const [a, x] = l[i], [b, y] = l[i + 1], t = clamp((v - a) / (b - a), 0, 1); return x + (y - x) * t * t * (3 - 2 * t); };
  const wide = [[0, .034], [.05, .055], [.18, .087], [.42, .094], [.72, .08], [.9, .056], [1, .004]], deep = [[0, .032], [.05, .047], [.18, .06], [.42, .068], [.72, .06], [.9, .044], [1, .004]];
  for (let j = 0, n = 0; j <= V; j++) for (let i = 0; i <= U; i++, n += 3) {
    const v = 1 - (1 - j / V) ** 1.15, a = i / U * Math.PI * 2, X = Math.sign(sin(a)) * Math.abs(sin(a)) ** .9, Z = Math.sign(cos(a)) * Math.abs(cos(a)) ** .9, w = at(wide, v) * k, d = at(deep, v) * k; let x = X * w, z = Z * d, o = 0;
    if (Z > -.15) { // the corner that is folded over the front, and the one tucked in below
      const e = X - (.95 - v * 2.35), f = v - (.74 + .1 * X), on = sstep(-.05, .07, e) * sstep(-.15, .25, Z), low = sstep(-.02, .035, f) * sstep(-.1, .3, Z); o = .0078 * on * (1 - low) + .0092 * low;
      o += (.0016 * sin((X * .55 + v * 1.3) * 17) * Math.exp(-Math.abs(e) * 1.6)) * sstep(.02, .18, v) * sstep(1, .85, v);
    }
    o += .0009 * sin(a * 5 + v * 4) * sstep(0, .1, v) * sstep(1, .8, v); const len = Math.hypot(X / w, Z / d) || 1; x += X / w / len * o; z += Z / d / len * o; pos[n] = x; pos[n + 1] = top + (end - top) * v - .02 * Math.max(0, Z) * sstep(.2, 0, v); pos[n + 2] = z - .012 * k;
    if (i < U && j < V) { const q = j * (U + 1) + i; ix.push(q, q + U + 1, q + 1, q + 1, q + U + 1, q + U + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= V; j++) { const a = j * (U + 1), b = a + U, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } // no seam down the front
  return g;
}
/** the hood, open to the front, with a rolled edge; measured on the head */
function hoodGeo(B) {
  const c = B.getCenter(new THREE.Vector3()), s = B.getSize(new THREE.Vector3()), rx = s.x / 2 + .0085, ry = s.y / 2 + .0085, rz = .5 * s.x + .013, cz = B.min.z + rz - .008, U = 56, V = 26, pos = [], ix = [], open = 1.06;
  const pt = (a, t, o) => { const r = sin(t), y = cos(a) * r, x = sin(a) * r, low = clamp(-y, 0, 1), n = 1 - .05 * sstep(open + .3, open, t); return [x * (rx + o) * n * (1 - .12 * low), c.y + y * (ry + o) * n - .012 * low, cz + cos(t) * (rz + o) * 1.06 - .016 * low]; };
  const ring = []; for (let i = 0; i <= 9; i++) { const h = i / 9 * Math.PI * 1.5; ring.push([open - .05 * cos(h) + .05, .0052 * sin(h) + .001]); } const rows = ring.concat(Array.from({ length: V }, (_, j) => [open + .1 + (Math.PI - open - .1) * (j + 1) / V, .0008 * (j % 5 ? 0 : 1)])); rows.reverse();
  rows.forEach(([t, o], j) => { for (let i = 0; i <= U; i++) { const a = i / U * Math.PI * 2; pos.push(...pt(a, t, o + .0016 * sin(a * 6 + t * 5) * sstep(open + .1, open + .5, t))); if (i < U && j < rows.length - 1) { const q = j * (U + 1) + i; ix.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function bundleUp(p, r) {
  const P = r.P, c = '#' + new THREE.Color(CLOTH[p.look.topc] || '#cfe3ea').lerp(new THREE.Color('#fff6e8'), .58).getHexString(), m = charMats['bun' + c] || (charMats['bun' + c] = stdMat({ color: c, roughness: .96, side: THREE.DoubleSide }, { snow: false })), id = [P.neck, P.w, P.knee].map(n => n.toFixed(3)).join();
  const B = geo('hoodbox' + id, () => { const g = r.H.children[0].geometry; g.computeBoundingBox(); const b = g.boundingBox.clone(), s = P.hs; b.min.multiplyScalar(s); b.max.multiplyScalar(s); const e = new THREE.BufferGeometry(); e.boundingBox = b; return e; }).boundingBox;
  const a = new THREE.Mesh(geo('bundle' + id, () => bundleGeo(P)), m), h = new THREE.Mesh(geo('hood' + id, () => hoodGeo(B)), m); a.position.y = -P.chest; h.position.copy(r.H.position); for (const o of [a, h]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } r.b.chest.add(a); r.b.head.add(h); return [a, h];
}
const UNWRAP = /^care:(bathe|change)$/;
buildHook('bodyTo', (g, p, dt) => {
  g(p, dt); const r = p._r; if (p.age !== 'baby' || !r?.body) return; r.bun ||= bundleUp(p, r); const on = !UNWRAP.test(p._hold?._cur?.a.key || '');
  if (r.bunOn !== on || r.bunN !== r.body.children.length) { r.bunOn = on; r.bunN = r.body.children.length; for (const o of r.bun) o.visible = on; for (const o of r.body.children) if (o.isSkinnedMesh) o.visible = !on; }
});
