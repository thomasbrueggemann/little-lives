/* ============================================================
   Stairs around a corner, to the right and to the left.
   ============================================================ */
for (const [k, s] of [['ellr', 1], ['elll', -1]]) {
  const P = [[-.5 * s, 2], [-.5 * s, -.5]]; for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI / 2; P.push([-.5 * s * Math.cos(a), -.5 - .5 * Math.sin(a)]); } P.push([0, -1], [1.5 * s, -1]);
  const T = STAIRS[k] = { enter: P[0], leave: [1.5 * s, -1], open: [[-.5 * s, 0], [-.5 * s, -1], [.5 * s, -1]], path: P, s0: .69, tr: .28, len: 0, at: [0] }; for (let i = 1; i < P.length; i++) T.at.push(T.len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  OBJ[k] = { n: s > 0 ? 'Corner stairs, right' : 'Corner stairs, left', cat: 'build', p: 780, w: 2, d: 3, env: 3, cols: OBJ.stairs.cols, acts: [], stair: k, d1: 'Goes up, thinks it over, goes up the other way.' }; OBJKIND[k] = 'wood';
  /** point and heading s metres along the way */
  const on = q => { let i = 1; while (i < P.length - 1 && T.at[i] < q) i++; const e = (q - T.at[i - 1]) / (T.at[i] - T.at[i - 1]), a = P[i - 1], b = P[i]; return [lerp(a[0], b[0], e), lerp(a[1], b[1], e), Math.atan2(b[0] - a[0], b[1] - a[1])]; };
  MODEL[k] = c => { const W = 'paint:#f3efe6', o = [], H = [[], []]; for (let i = 0; i < 14; i++) { const [x, z, f] = on(T.s0 + T.tr * i), y = RISE * (i + 1), arc = Math.abs(T.s0 + T.tr * i - 2.9) < .5, top = i > 12, t = new THREE.Group(); t.add(slim(.9, y - .034, arc ? .56 : .285, W, 0, 0, 0), slim(.98, .035, arc ? .58 : .31, c, 0, y - .035 + (top ? .012 : 0), -.012)); t.position.set(x, 0, z); t.rotation.y = f; o.push(t); [-.44, .44].forEach((e, j) => { const X = x + Math.cos(f) * e, Z = z - Math.sin(f) * e; if (!arc || e * s > 0) o.push(slim(.022, .86, .022, W, X, y, Z)); if (!arc || e * s > 0) H[j].push(new THREE.Vector3(X, y + .87, Z)); }); } H.forEach((l, j) => { o.push(put(geo('elrail' + k + j, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l, false, 'catmullrom', .2), 40, .03, 7)), c, 0, 0, 0)); const p = l[0]; o.push(slim(.07, 1, .07, c, p.x, 0, p.z + .12), S(.045, c, p.x, 1.03, p.z + .12)); }); return o; };
}
