/* ============================================================
   The ground outside: gravel, sand, bark, cobbles, bricks, stepping stones, terrace boards, flower beds and a meadow.
   Kept in FLOORS like every other floor, but sold by the tool “Ground”.
   ============================================================ */
const GROUNDS = {
  slabs: ['Stepping stones', 4, 'stone', '#b3ada0', '#5f7f3a'], gravel: ['Gravel', 3, 'stone', '#c9c2b3', '#a39b8b'], sand: ['Sand', 2, 'stone', '#e5cf9f', '#d6bd88'], bark: ['Bark mulch', 2, 'stone', '#7d5236', '#5c3b27'],
  cobble: ['Cobblestones', 7, 'stone', '#8f8d88', '#6d6b67'], herring: ['Brick path', 7, 'stone', '#b5664b', '#94503a'], boards: ['Terrace boards', 9, 'wood', '#b3875a', '#99714a'], flowers: ['Flower bed', 12, 'stone', '#5d4231', '#48321f'], meadow: ['Wild meadow', 5, 'stone', '#6f9140', '#587a35'],
};
buildHide(FLOORS, GROUNDS);
buildHook('floorMat', (g, id) => {
  if (!GROUNDS[id]) return g(id); if (texMat['f' + id]) return texMat['f' + id]; const [, , , a, b] = GROUNDS[id], T = 1024; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  return texMat['f' + id] = pbr(T, T, (x, hx) => {
    const dots = (n, d, cs, lo = 90) => { for (let i = 0; i < n; i++) { const X = r() * T, Y = r() * T, q = d * (.5 + r()), g2 = lo + r() * (255 - lo) | 0; x.fillStyle = roofHex(cs[i % cs.length], .75 + r() * .5); hx.fillStyle = `rgb(${g2},${g2},${g2})`; for (const o of [x, hx]) { o.beginPath(); o.ellipse(X, Y, q, q * (.6 + r() * .4), r() * 3, 0, 7); o.fill(); } } }, block = (X, Y, W, D, c, q) => { for (const [ox, oy] of [[0, 0], [-T, 0], [0, -T], [-T, -T]]) for (const o of [x, hx]) { o.fillStyle = o === x ? c : '#e6e6e6'; o.beginPath(); o.roundRect(X + ox, Y + oy, W, D, q); o.fill(); } };
    x.fillStyle = b; x.fillRect(0, 0, T, T); hx.fillStyle = '#555'; hx.fillRect(0, 0, T, T);
    if (id === 'gravel') dots(9000, 9, [a, b, '#d9d4c8', '#8f887b']); if (id === 'sand') { x.fillStyle = a; x.fillRect(0, 0, T, T); dots(9000, 3, [a, b, '#f0dfb8'], 170); for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(140,105,50,.10)'; x.lineWidth = 5; x.beginPath(); const y = i * 26; x.moveTo(0, y); for (let k = 0; k <= T; k += 32) x.lineTo(k, y + Math.sin(k / T * 12.566 + i * .4) * 8); x.stroke(); } }
    if (id === 'bark') for (let i = 0; i < 5200; i++) { x.save(); hx.save(); const X = r() * T, Y = r() * T, t = r() * 3, w = 16 + r() * 34, g2 = 70 + r() * 185 | 0; for (const o of [x, hx]) { o.translate(X, Y); o.rotate(t); o.fillStyle = o === x ? roofHex(i % 3 ? a : b, .65 + r() * .7) : `rgb(${g2},${g2},${g2})`; o.fillRect(-w / 2, -6, w, 12); } x.restore(); hx.restore(); }
    if (id === 'cobble') for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const w = T / 10, e = 5 + r() * 5; block(i * w + (j % 2 ? w / 2 : 0) + e, j * w + e, w - 2 * e, w - 2 * e, roofHex(a, .72 + r() * .5), 26); }
    if (id === 'herring') for (let i = -1; i < 9; i++) for (let j = 0; j < 8; j++) { const u = 128; if (((i - j) % 4 + 4) % 4 === 0) block(i * u + 4, j * u + 4, 2 * u - 8, u - 8, roofHex(a, .78 + r() * .4), 6); if (((i - j) % 4 + 4) % 4 === 3) block(i * u + 4, j * u + 4, u - 8, 2 * u - 8, roofHex(a, .78 + r() * .4), 6); }
    if (id === 'boards') for (let j = 0; j < 14; j++) { const h = T / 14; x.fillStyle = '#3c2a1b'; x.fillRect(0, j * h, T, h); hx.fillStyle = '#111'; hx.fillRect(0, j * h, T, h); block(0, j * h + 4, T, h - 8, roofHex(a, .84 + r() * .3), 0); for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(70,40,15,.12)'; x.fillRect(r() * T, j * h + 6 + r() * (h - 14), 60 + r() * 200, 2); } for (const X of [30, 542]) { x.fillStyle = '#5b5348'; x.beginPath(); x.arc(X, (j + .5) * h, 5, 0, 7); x.fill(); } }
    if (id === 'slabs') { dots(7000, 9, [b, '#7b9a4a', '#4f6e33'], 40); for (const [X, Y, W, D] of [[40, 50, 430, 400], [560, 30, 400, 440], [60, 560, 400, 410], [540, 570, 440, 390]]) { block(X, Y, W, D, roofHex(a, .9 + r() * .2), 60); } dots(900, 3, [a, '#8d877a'], 190); }
    if (id === 'flowers') dots(6000, 9, [a, b, '#6b4d38'], 60); if (id === 'meadow') dots(9000, 10, [a, b, '#93ac55', '#56752f'], 80);
  }, .95, { gravel: .05, sand: .008, bark: .05, cobble: .05, slabs: .04, herring: .02, boards: .02 }[id] || .03);
});
/** what blooms on one tile, in three variants */
const BLOOMS = [['#e85d75', '#f7f3ea', '#f2b84b'], ['#8661b0', '#f2a0b5', '#f7f3ea'], ['#e8604c', '#f5d35e', '#5c86ad']];
const groundBloom = (wild, v) => geoObj(['bloom', wild, v].join(), () => { const o = []; let s = 3 + v * 17; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0, n = wild ? 7 : 13; i < n; i++) { const x = wild ? r() - .5 : ((i % 4) + .5) / 4 - .5 + (r() - .5) * .12, z = wild ? r() - .5 : (Math.floor(i / 4) + .5) / 4 - .5 + (r() - .5) * .12, h = wild ? .24 + r() * .2 : .16 + r() * .16, c = (wild ? ['#e24b3c', '#f7f3ea', '#6b7fc9'] : BLOOMS[v])[i % 3]; o.push(slim(.01, h, .01, 'leaf:#4f8a47', x, 0, z), put(geo('bloom', () => { const s = new THREE.SphereGeometry(.05, 7, 4); s.scale(1, .55, 1); return s; }), 'paint:' + c, x, h + .01, z), put(geo('bloomc', () => new THREE.OctahedronGeometry(.02)), 'paint:#f2c14e', x, h + .035, z)); if (!wild) for (let k = 0; k < 2; k++) { const l = put(geo('blade', () => new THREE.ConeGeometry(.05, .2, 3)), shade('leaf:#4f8a47', .8 + r() * .4), x + (r() - .5) * .14, .08, z + (r() - .5) * .14); l.rotation.set((r() - .5) * .9, 0, (r() - .5) * .9); o.push(l); } } return o; });
const bloomG = new THREE.Group(); scene.add(bloomG); let bloomSig = '';
function groundDraw() {
  let sig = ''; const l = [], w = isWinter(); if (!w && L.floor.includes('flowers') || !w && L.floor.includes('meadow')) for (let i = 0; i < LW * LD; i++) { const f = L.floor[i]; if (f === 'flowers' || f === 'meadow') { sig += i + f[0]; l.push([i, f]); } } if (sig === bloomSig) return; bloomSig = sig; wipe(bloomG); if (!l.length) return;
  buildMerge(l.map(([i, f]) => { const x = i % LW, z = i / LW | 0; return [groundBloom(f === 'meadow' ? 1 : 0, (x * 7 + z * 13) % 3), x + .5, .01, z + .5, (x * 3 + z) % 4]; }), bloomG); bloomG.children.forEach(m => m.castShadow = gfx.h > 700);
}
buildHook('rebuildFloors', g => { g(); groundDraw(); }); let bloomT = 0; buildHook('syncView', (g, dt, t) => { g(dt, t); if (G && (bloomT -= dt) < 0) { bloomT = 3; groundDraw(); } }); // the flowers come with the spring buildHook('clearWorld', g => { g(); bloomSig = ''; wipe(bloomG); });
/** nobody walks through the flowers without need */
buildHook('refreshBlock', g => { g(); for (let i = 0; i < LW * LD; i++) { const f = L.floor[i]; if (f === 'flowers' || f === 'meadow') { const k = pi(i % LW, i / LW | 0); if (cost[k] > 0 && cost[k] < 3) cost[k] = f === 'flowers' ? 3 : 1.35; } } });
/** the meadow keeps its blades of grass, which are cut wherever there is a floor */
buildHook('refreshRooms', g => { g(); if (L.floor.includes('meadow')) for (let i = 0; i < LW * LD; i++) if (L.floor[i] === 'meadow') roomTexData[(((i / LW | 0) + 1) * (LW + 2) + i % LW + 1) * 4 + 2] = 0; });
