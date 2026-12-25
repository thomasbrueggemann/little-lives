/* ============================================================
   Looks: many more clothes, hair styles, hats, faces and
   expressions, and people who cost less the further away they are
   ============================================================ */

/* ---------- distance ----------
   A person is 90,000 triangles close up. Seen from across the garden, and in every shadow, a thinner copy
   of the same shapes does: vertices that fall into the same small cell become one. */
/** joins the vertices of a shape that share a cell of this size (metres) */
function thinShape(g, cell) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = P.length / 3, at = new Int32Array(n), map = new Map(), S = [], other = Object.entries(g.attributes).filter(([k]) => k !== 'position' && k !== 'normal' && k !== 'uv'), first = [];
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], k = (Math.floor(x / cell) + 512) + (Math.floor(y / cell) + 512) * 1024 + (Math.floor(z / cell) + 512) * 1048576; let c = map.get(k); if (c === undefined) { map.set(k, c = first.length); first.push(i); S.push(0, 0, 0, 0, 0, 0, 0); }
    at[i] = c; c *= 7; S[c] += x; S[c + 1] += y; S[c + 2] += z; S[c + 3] += N[i * 3]; S[c + 4] += N[i * 3 + 1]; S[c + 5] += N[i * 3 + 2]; S[c + 6]++;
  }
  const m = first.length, p = new Float32Array(m * 3), q = new Float32Array(m * 3), ix = [], seen = new Set();
  for (let i = 0; i < m; i++) { const o = i * 7, k = S[o + 6], l = Math.hypot(S[o + 3], S[o + 4], S[o + 5]) || 1; for (let j = 0; j < 3; j++) { p[i * 3 + j] = S[o + j] / k; q[i * 3 + j] = S[o + 3 + j] / l; } }
  for (let i = 0; i < I.length; i += 3) { const a = at[I[i]], b = at[I[i + 1]], c = at[I[i + 2]]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), k = lo === a ? a * 4e9 + b * 6e4 + c : lo === b ? b * 4e9 + c * 6e4 + a : c * 4e9 + a * 6e4 + b; if (seen.has(k)) continue; seen.add(k); ix.push(a, b, c); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(p, 3)); r.setAttribute('normal', new THREE.BufferAttribute(q, 3));
  for (const [k, a] of other) { const w = a.itemSize, A = new a.array.constructor(m * w); for (let i = 0; i < m; i++) for (let j = 0; j < w; j++) A[i * w + j] = a.array[first[i] * w + j]; r.setAttribute(k, new THREE.BufferAttribute(A, w)); }
  r.setIndex(ix); return r;
}
/** the cell sizes of the two thinner copies: cloth and skin, head and hair */
const THIN = { s: [.021, .036], h: [.0105, .021] };
let thinLeft = 0;
/** copy n (1 or 2) of a shape; made when it is first needed, a few per frame, until then the full one */
function thinned(m, g, n) {
  if (!n || g.index.count < 2400) return g; const l = g._thin || (g._thin = []); if (l[n]) return l[n]; if (thinLeft <= 0) return l[3 - n] || g; thinLeft -= g.index.count;
  l[n] = thinShape(g, THIN[m.isSkinnedMesh ? 's' : 'h'][n - 1]); if (!g._th) { g._th = 1; g.addEventListener('dispose', () => { g._thin?.forEach(q => q.dispose()); g._thin = null; g._th = 0; }); } return l[n];
}
{
  const rigs = [], v = new THREE.Vector3(), eachMesh = (r, f) => r.traverse(m => { if (m.isMesh && m._full !== undefined) f(m); });
  const show = (r, n) => eachMesh(r, m => { m.geometry = thinned(m, m._full, n); });
  /** small things nobody can see from there are left out */
  scene.onBeforeRender = (_, s, c) => {
    if (c !== camera) return; rigs.length = 0; thinLeft = 60000; c.getWorldPosition(v); const ppm = gfx.h / 2 / Math.tan(c.fov * Math.PI / 360);
    for (const t of peopleG.tier) if (t.visible) for (const g of t.children) if (g.visible && g.userData.rig) {
      const d = Math.max(.1, Math.hypot(g.position.x - v.x, g.position.z + t.position.z - v.z, 1 + t.position.y - v.y)), k = ppm / d, n = k > 150 ? 0 : k > 78 ? 1 : 2; rigs.push(g); g.userData.far = n;
      g.traverse(m => { if (m.isMesh) { if (m._full === undefined) m._full = m.geometry; if (m._tiny) m.visible = n < 2; } }); show(g, n);
    }
  };
  const um = sun.shadow.updateMatrices; sun.shadow.updateMatrices = function (l) { for (const g of rigs) show(g, g.userData.far ? 2 : 1); return um.call(this, l); };
  scene.onAfterRender = (_, s, c) => { if (c === camera) for (const g of rigs) eachMesh(g, m => { m.geometry = m._full; if (m._tiny) m.visible = true; }); };
}
