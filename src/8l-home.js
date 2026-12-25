/* ============================================================
   The home: things on tables, under the ceiling and at the window, clocks, photographs,
   wear, taste, the houses of new neighbours, and the catalogue
   ============================================================ */

/* ---------- where things go: 'top' stands on a table, 'ceil' hangs under the ceiling, 'win' at a window ---------- */
const HOMEFLAT = { table: 1, coffee: 1, counter: 1, desk: 1, dresser: 1, nightstand: 1, fireplace: 1 }, homeTops = {};
const homeAt = (x, z) => L.objs.find(o => { if (OBJ[o.type].layer) return false; const [w, d] = foot(o); return x >= o.x && x < o.x + w && z >= o.z && z < o.z + d; });
/** how high the top of the thing at this tile is, or 0 when nothing can stand on it. Measured once for every kind */
function homeTop(x, z) {
  const o = homeAt(x, z); if (!o || !HOMEFLAT[asT(o)] || OBJ[o.type].light && asT(o) === 'nightstand') return 0; const [cx, cz] = center(o), a = -o.r * Math.PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), dx = x + .5 - cx, dz = z + .5 - cz, u = dx * c + dz * s, v = dz * c - dx * s, k = o.type + u + ',' + v;
  if (homeTops[k] == null) { const m = objModel(o.type, 0); m.updateMatrixWorld(true); const h = [[0, 0], [.09, .04], [-.09, -.04]].map(([p, q]) => { ray.set(v3.set(u + p, 3, v + q), new THREE.Vector3(0, -1, 0)); return 3 - (ray.intersectObject(m, true)[0]?.distance ?? 3); }); const t = Math.min(...h); homeTops[k] = t > .3 && t < 1.36 ? t : 0; } return homeTops[k];
}
const homeWall = (x, z, r) => L.walls[backEdge({ x, z, r })];
{
  const can = canPlace; canPlace = function (t, x, z, r, no) {
    const l = OBJ[t].layer; if (l !== 'top' && l !== 'ceil' && l !== 'win') return can(t, x, z, r, no); if (!solid(x, z) || L.objs.some(o => o !== no && o.x === x && o.z === z && OBJ[o.type].layer === l && (l !== 'win' || o.r === r))) return false;
    return l === 'top' ? homeTop(x, z) > 0 : roomAt(x, z) > 0 && (l === 'ceil' || homeWall(x, z, r)?.t === 2);
  };
  const why = noRoom; noRoom = function (t, x, z, r) { const l = OBJ[t].layer; if (inLot(x, z)) { if (l === 'top' && !homeTop(x, z)) return 'This needs a table or a counter below it'; if (l === 'win' && homeWall(x, z, r)?.t !== 2) return 'Curtains need a window'; if (l === 'ceil' && !roomAt(x, z)) return 'This needs a ceiling'; } return why(t, x, z, r); };
  const face = autoFace; autoFace = function (x, z) { if (OBJ[tool.t].layer !== 'win') return face(x, z); for (const k of [tool.r, 0, 1, 2, 3]) if (homeWall(x, z, k)?.t === 2) { tool.r = k; return; } };
  const hover = hoverTool; hoverTool = function (px, py, at) { hover(px, py, at); if (tool?.k === 'place' && ghost?.visible && OBJ[tool.t].layer === 'top') ghost.position.y = homeTop(...tool.at) + .012; };

  /* ---------- parts that move: curtains, the hands of clocks, a cuckoo; and the photographs ---------- */
  const om = objModel, GOLD = 'metal:#dcb75e'; objModel = function (t, c = 0) {
    const g = om(t, c), d = OBJ[t], u = g.userData; if (d.as === 'curtain') {
      const s = d.sty, one = s === 'mo' || s === 'wo'; u.w = (one ? [1] : [1, -1]).map(a => { const m = geoObj('wing' + t + c, () => homeParts.wing[s]('fab:' + (d.cols[c] || d.cols[0]))); m.position.set(one ? 0 : -.49 * a, one ? 2.12 : 0, one ? -.39 : -.36); if (a < 0) m.scale.x = -1; g.add(m); return m; }); homeDraw(u.w, .25);
    }
    if (d.dial) { const [x, y, z, r] = d.dial; u.h = [[.5, .09], [.8, .055]].map(([l, w], i) => { const m = geoObj('hand' + r + i, () => [B(r * w, r * l, .004, INK, 0, -r * .08, 0)]); m.position.set(x, y, z + .004 + i * .005); g.add(m); return m; }); homeHands(u.h, 609); }
    if (d.pend) { u.p = geoObj('pend', () => [B(.012, .56, .008, GOLD, 0, -.56, 0), C(.055, .014, GOLD, 0, 0, 0).rotateX(Math.PI / 2).translateY(-.58)].flat()); u.p.position.set(0, 1.3, -.125); g.add(u.p); }
    if (d.bird) { u.b = geoObj('cuck', () => [B(.03, .02, .12, 'wood:#c7a877', 0, -.03, -.06), S(.032, 'fab:#e0b43a', 0, 0, 0, 1, .9, 1.3), S(.022, 'fab:#e0b43a', 0, .035, .03), S(.009, 'plas:#d9502f', 0, .032, .058, .7, .7, 2)]); u.b.position.set(0, 1.885, -.3); u.b.visible = false; g.add(u.b); }
    if (d.pics) u.f = d.pics.map(([x, y, z, w, h, a]) => { const m = new THREE.Mesh(geo('ph' + w + h, () => new THREE.PlaneGeometry(w, h)), pictureMat()); m.position.set(x, y, z); if (a) { m.rotation.x = a; m.position.set(x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)); } m.visible = false; g.add(m); return m; });
    return g;
  };
  const mo = meshObj; meshObj = function (o) {
    const d = OBJ[o.type], l = d.layer; if (l === 'top') { const y = homeTop(o.x, o.z); if (y) o.y = y; } const m = mo(o); if (l === 'ceil' || l === 'win') homeSee(o); if (d.pics) homeHang(o); if (l === 'win') homeDraw(m.userData.w, o._sh = o.shut ? 1 : .25); if (o.wear > 70) homeShabby(o); return m;
  };
  const rw = rebuildWalls; rebuildWalls = function () { rw(); for (const o of L.objs) if (o._m && (OBJ[o.type].layer === 'win' || OBJ[o.type].layer === 'ceil')) homeSee(o); };
  /** what has lost its window or its ceiling is taken back by the shop */
  const rl = rebuildLot; rebuildLot = function () { rl(); if (mode === 'build') for (const o of [...L.objs]) { const l = OBJ[o.type].layer; if (l === 'win' && homeWall(o.x, o.z, o.r)?.t !== 2 || l === 'ceil' && !roomAt(o.x, o.z)) { pay(Math.round(resale(o))); removeObj(o); } } };
}
/** curtains and hanging lamps disappear together with the wall in front of them */
function homeSee(o) { if (o._m) o._m.visible = OBJ[o.type].layer === 'win' ? !wallIsLow(backEdge(o)) : wallMode !== 'down'; }
/** pulls curtains: .25 open, 1 closed. Blinds go up and down */
function homeDraw(w, k) { for (const m of w) if (w.length < 2) m.scale.y = Math.max(.12, k); else m.scale.x = Math.sign(m.scale.x) * Math.min(1, k * 1.08); }
function homeHands(h, t) { h[0].rotation.z = -t / 720 * Math.PI * 2; h[1].rotation.z = -(t % 60) / 60 * Math.PI * 2; }
const homePics = {};
/** photographs from the album in the frames, each frame with others. The player or the family can change them */
function homeHang(o) {
  const l = G?.pics?.filter(p => p.u) || []; o._n = l.length; o._m.userData.f.forEach((m, i) => { if (!l.length) { m.visible = false; return; } const p = l[(((o.pic ?? o.id * 3) + i) % l.length + l.length) % l.length], T = homePics[p.u.length + p.u.slice(-60)] ??= (() => { const t = new THREE.TextureLoader().load(p.u); t.encoding = THREE.sRGBEncoding; return stdMat({ map: t, roughness: .55 }, { snow: false }); })(); m.material = T; m.visible = true; });
}

/* ---------- windows and doors in the styles ---------- */
const homeWin = s => geoObj('win' + s, homeParts.win[s]), homeLeaf = (s, out) => geoObj('leaf' + s + !!out, () => homeParts.leaf[s](homeDoorC[s][out ? 0 : 1]));

/* ---------- wear: cheap things grow old sooner ---------- */
const homeNew = d => (d.last || 36) * 5;
/** a patch and a loose thread, so that one can see it */
function homeShabby(o) { if (o._pt || !o._m || !{ chair: 1, armchair: 1, sofa: 1 }[asT(o)]) return; const m = geoObj('patch', () => [R(.15, .012, .13, 'fab:#d9b38a', 0, 0, 0, .005), ...[-1, 1].flatMap(a => [0, 1, 2].map(i => B(.022, .014, .006, 'fab:#5a4632', a * .07, 0, -.04 + i * .04)))]), s = OBJ[o.type].slots[0].on; m.position.set(s[0] + .12, s[1] + .012, s[2] + .1); m.rotation.y = .3; o._m.add(m); }
{
  const sit = sitOn; sitOn = function (p, o, ...a) {
    const r = sit(p, o, ...a), d = OBJ[o.type]; if (o.id && d.slots && !G.out && p.hh) { const was = o.wear || 0; o.wear = Math.min(100, was + 100 / homeNew(d)); if (o.wear > 70) { snd('creak', p); if (was <= 70) homeShabby(o); } if (was < 100 && o.wear >= 100) { bubble(p, '😬'); if (d.p && !(G.homeW > day())) { G.homeW = day() + 2; note(`${p.first} can feel every spring in it: ${d.n}. It wants mending`, '🧵', p); } } } return r;
  };
  const rs = refreshRooms; refreshRooms = function () { rs(); for (const r of rooms) r.sty = {}; for (const o of L.objs) { const d = OBJ[o.type], R = rooms[roomAt(o.x + .01, o.z + .01)]; if (o.wear > 70) R.env -= 1; if (d.sty) R.sty[d.sty] = (R.sty[d.sty] || 0) + 1; } };
}

/* ---------- taste: everybody loves one style and cannot stand another ---------- */
const homeHash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }, homeKeys = Object.keys(homeS);
/** [loves, dislikes]. The character decides, a little chance too */
const homeTaste = p => p._ts ??= (() => { const P = p.pers || {}, h = homeHash(p.first + (p.last || '')), v = { co: P.nice + 1, mo: P.neat, mi: P.outgoing + 1, gr: 10 - P.active, st: 10 - P.neat, el: P.neat * .6 + 3 + (p.asp === 'fortune' ? 4 : 0), se: P.playful + 1, wo: P.active }, l = homeKeys.map((k, i) => [k, (v[k] || 5) + (h >> i * 3 & 7) * .9]).sort((a, b) => b[1] - a[1]); return [l[0][0], l[7][0]]; })();
/** how much more somebody is at ease in a room to their taste */
function homeLike(p) { if (little(p)) return 0; const s = rooms[roomAt(p.x, p.z)]?.sty; if (!s) return 0; const [a, b] = homeTaste(p); return Math.min(14, (s[a] || 0) * 3) - Math.min(8, (s[b] || 0) * 2); }
const homePull = (p, o) => { const s = OBJ[o.type].sty; return s ? homeTaste(p)[0] === s ? 1.3 : homeTaste(p)[1] === s ? .8 : 1 : 1; };

/* ---------- small things to do ---------- */
const homeBy = (o, gen) => function* (p) { if (!(yield* goto(p, cellsAround(o)))) return noWay(p, o); yield* ownSpot(p); const [x, z] = center(o); p.face = angTo(p, x, z); yield* gen(p, x, z); };
const homeAct = f => function* (p, o) { yield* homeBy(o, (q, x, z) => f(q, o, x, z))(p); };
Object.assign(ACTS, {
  mend: { n: 'Mend it', ic: '🧵', ad: { room: 1 }, auto: (p, o) => p.pers.neat > 5 || p.skills.mechanical > 2 ? 6 : 2, ok: (p, o) => big(p) && p.age !== 'child' && o.wear > 60 && !o._u?.some(Boolean), gen: homeAct(function* (p, o, x, z) { yield* wait(p, 40 / (1 + p.skills.mechanical * .15), { pose: 'crouch', prop: 'wrench', skill: 'mechanical', rate: .8 }); o.wear = 12; meshObj(o); bubble(p, '🧵'); sparkle(p, ['#fff3c4', '#d9b38a']); }) },
  biscuit: { n: 'Look for something sweet', ic: '🍪', ad: { hunger: 9, fun: 5 }, ok: kidOk, gen: homeAct(function* (p, o, x, z) { yield* wait(p, 4, { pose: 'cook' }); const d = day(); if (o.sw !== d && chance(.75) || o.type === 'fruit') { o.sw = d; snd('munch', p); yield* wait(p, 4, { pose: 'eat', r: { hunger: 3.5, fun: 1 } }); bubble(p, o.type === 'fruit' ? '🍎' : '🍪'); } else bubble(p, pick(['🤷', '🕸️'])); }) },
  shake: { n: 'Shake it', ic: '❄️', ad: { fun: 9 }, v: 1, ok: kidOk, gen: homeAct(function* (p, o, x, z) { snd('rustle', p); yield* wait(p, 7, { pose: 'cook', r: { fun: 1.3 }, tick: dt => { if (chance(dt * 4)) burst(x, objY(o) + .25, z, 2, ['#ffffff'], { v: .15, up: .2, g: .3, size: .03 }); } }); }) },
  diary: { n: 'Write the diary', ic: '📔', ad: { fun: 16 }, auto: p => (hourDark() ? 2.5 : .5) - p.pers.outgoing * .2, ok: p => schoolAge(p) || big(p) && p.age !== 'child', gen: function* (p, o) { const s = findSeat(p, true), t = s?.table === o && s; if (t ? !(yield* use(p, t.o, t.si)) : !(yield* goto(p, cellsAround(o)))) return; if (!t) { yield* ownSpot(p); p.face = angTo(p, ...center(o)); } yield* wait(p, 35, { pose: t ? 'sitread' : 'read', prop: 'book', skill: 'creativity', rate: .5, r: { fun: .7, comfort: t ? .4 * Qo(t.o) : 0 } }); const m = p.mem?.[0]; if (m) bubble(p, m.ic || '📔'); p.aspS = clamp(p.aspS + 2); } },
  newpic: { n: 'Hang another photograph', ic: '🖼️', ok: p => big(p) && G.pics?.length > 1, gen: homeAct(function* (p, o) { yield* wait(p, 5, { pose: 'cook' }); o.pic = (o.pic ?? o.id * 3) + (OBJ[o.type].pics.length || 1); homeHang(o); bubble(p, '🖼️'); }) },
  curtain: { n: 'Draw the curtains', ic: '🪟', ok: kidOk, gen: homeAct(function* (p, o) { yield* wait(p, 1.5, { pose: 'cook' }); const s = !o.shut; for (const q of L.objs) if (OBJ[q.type].layer === 'win' && roomAt(q.x, q.z) === roomAt(o.x, o.z)) { q.shut = s; q.own = day(); } snd('sweep', p); }) },
});
Object.assign(TASTE, { diary: p => 2 + (10 - p.pers.outgoing) * .25, shake: p => 1 + p.pers.playful * .15, biscuit: p => 1.2 + p.pers.playful * .1 });
for (const t in OBJ) { const d = OBJ[t], k = d.as || t; if (d.last && { chair: 1, armchair: 1, sofa: 1, bed1: 1, bed2: 1 }[k] || ['chair', 'armchair', 'sofa', 'bench', 'bed1', 'bed2'].includes(k)) (d.acts ||= []).push('mend'); }
for (const [t, a] of [['fruit', 'biscuit'], ['snowglobe', 'shake'], ['photo', 'newpic'], ['photos', 'newpic'], ['ming', 'admire'], ['bust', 'admire'], ['goldfish', 'admire'], ['gclock', 'admire'], ['cuckoo', 'admire'], ['planets', 'admire'], ['bonsai', 'admire'], ...homeKeys.flatMap(s => [[s + 'Cup', 'biscuit'], [s + 'Curt', 'curtain'], [s + 'Desk', 'diary']])]) OBJ[t].acts.push(a);

/* ---------- what happens by itself ---------- */
{
  let last = -1, bird = 0;
  const sv = syncView; syncView = function (dt, t) {
    sv(dt, t); if (!L) return; const H = Math.floor(hour()), strike = last >= 0 && H !== last && speed && mode === 'live', awake = H > 6 && H < 23; last = H; if (bird > 0) bird -= dt; if (strike) homeHour(H);
    for (const o of L.objs) { const u = o._m?.userData; if (!u || !(u.h || u.w)) continue;
      if (u.h) { homeHands(u.h, G.t % 720); if (u.p) u.p.rotation.z = Math.sin(t * 3.1) * .1; if (u.b) u.b.visible = bird > 0 && bird * 1.6 % 1 > .35; if (strike && awake && OBJ[o.type].p > 300) { const [x, z] = center(o); snd(u.b ? 'cuckoo' : 'strike', { x, z }); if (u.b) bird = 3.5; } }
      if (u.w) { const k = o.shut ? 1 : .25; if (Math.abs(o._sh - k) > .01) homeDraw(u.w, o._sh += clamp(k - o._sh, -dt * .9, dt * .9)); } }
  };
  FX.strike = (t, o, k) => tune('vibes', [[60, 0, .9], [55, .5, 1.4]], t, .16 * k, o); FX.cuckoo = (t, o, k) => tune('clar', [0, 1, 2].flatMap(i => [[79, i * .75, .14], [75, i * .75 + .24, .3]]), t, .13 * k, o);
}
/** once an hour: curtains go with the light and with those who sleep, frames take in new photographs */
function homeHour(H) {
  const nap = new Set(); for (const p of present()) if (asleep(p)) nap.add(roomAt(p.x, p.z));
  for (const o of L.objs) { const d = OBJ[o.type]; if (d.layer === 'win' && o.own !== day()) o.shut = nap.has(roomAt(o.x, o.z)) || H > 21 || H < 6; if (d.pics && o._n !== (G.pics?.filter(p => p.u).length || 0)) homeHang(o); }
}

/* ---------- a house in one style: for people who move in, and for rooms that one has furnished ---------- */
const HOMEKIND = { chair: 'Chair', armchair: 'Arm', recliner: 'Arm', sofa: 'Sofa', table: 'Table', coffee: 'Coffee', nightstand: 'Side', bed0: 'Bed', bed1: 'Bed', bed2: 'Bedd', dresser: 'Ward', bookcase: 'Books', counter: 'Count', ksink: 'Sink', lamp: 'Floor', sconce: 'Wall', rug: 'Rug', painting: 'Pic', mirror: 'Mirr' },
  HOMEFLOOR = { co: 'coWide coTile coBric', mo: 'moPale moBigs moConc', mi: 'miHerr moTerr miShag', gr: 'grBask grLino grCarp', st: 'stLami stLino stFelt', el: 'elVers elMarb elVelv', se: 'seDrif seHexa seSand', wo: 'woOily woRubb miCork' }, HOMEBATH = { co: 'baDelf', mo: 'moMetr', mi: 'baHexa', gr: 'baRose', st: 'bath', el: 'elMarb', se: 'seMosa', wo: 'moMetr' }, HOMEOUT = { co: 'coShip', mo: 'moGrey', mi: 'miTeak', gr: 'brick', st: 'siding', el: 'stBrik', se: 'seShip', wo: 'woLogs' };
/** gives a standard house the look of its people. Only houses that are built from now on have a style */
function homeDecor(h, l) {
  const s = h.sty; if (!s || !homeS[s]) return l; const n = homeHash(h.n + h.id), fl = HOMEFLOOR[s].split(' '), P = Object.keys(PAPERS).filter(k => PAPERS[k][5] === s && !['corr', 'log', 'news'].includes(PAPERS[k][2])), out = { siding: 1, sidblue: 1, brick: 1 };
  l.floor.forEach((f, i) => { if (f && FLOORS[f] && FLOORS[f][2] !== 'stone' && f !== 'terra') l.floor[i] = 'f' + fl[{ wood: 0, tile: 1, check: 1 }[FLOORS[f][2]] ?? 2]; });
  for (const k in l.walls) { const w = l.walls[k]; for (const q of ['a', 'b']) w[q] = out[w[q]] ? HOMEOUT[s] : w[q] === 'bath' ? HOMEBATH[s] : P[(homeHash(w[q]) + n) % P.length]; if (w.t === 1 || w.t === 2) w.s = s; }
  const c = n % 3, add = []; for (const o of l.objs) { const k = HOMEKIND[o.type], t = k ? s + k : o.type === 'plant' ? ['rubber', 'palm', 'cheese', 'olive', 'fernstand'][(n + o.id) % 5] : o.type === 'plush' ? o.type : null, a = OBJ[o.type], b = OBJ[t]; if (!b || a.w !== b.w || a.d !== b.d || (homeHash(o.id + h.n) % 9 === 0 && k !== 'Chair')) continue; const lit = a.light && k === 'Side'; o.type = t; o.c = c % b.cols.length; if (lit) add.push({ type: s + 'Lamp', x: o.x, z: o.z, r: o.r, c: 0, y: .54 }); }
  const L0 = L; L = l; computeRooms(); for (const k in l.walls) if (l.walls[k].t === 2 && homeHash(k + n) % 5) { const [x, z] = k.slice(1).split(',').map(Number), v = k[0] === 'v', o = roomAt(x, z) ? { x, z, r: v ? 1 : 0 } : v ? { x: x - 1, z, r: 3 } : { x, z: z - 1, r: 2 }; if (roomAt(o.x, o.z)) add.push({ type: s + 'Curt', ...o, c }); } L = L0;
  for (const o of add) l.objs.push({ id: l.nid++, ...o }); if (L) computeRooms(); return l;
}
{ const ah = addHome; addHome = function (n, people, st) { const h = ah(n, people, st), p = people.find(grown) || people[0]; if (p) { h.sty = homeTaste(p)[0]; if (h.sty === 'el' && h.st.money < 3000) h.sty = 'gr'; } return h; }; }

/** a set of furniture for a room. use: what the room is for · all: with everything that makes it cosy. Returns the things, which are taken out again */
const HOMEUSE = { living: 'Living room', bed: 'Bedroom', dining: 'Dining room', kitchen: 'Kitchen', study: 'Study', bath: 'Bathroom', kids: 'Kids’ room' };
function homePlan(r, use, s, all, seed) {
  const cells = [], got = [], c = (seed + homeKeys.indexOf(s)) % 3; for (let i = 0; i < LW * ROWS; i++) if (roomOf[i] === r) cells.push([i % LW, Math.floor(i / LW)]); const mx = cells.reduce((a, q) => a + q[0], 0) / cells.length + .5, mz = cells.reduce((a, q) => a + q[1], 0) / cells.length + .5, big = cells.length > 15;
  const door = cells.filter(([x, z]) => cellRim(x, z).some(e => [1, 3].includes(L.walls[e]?.t))), wall = (t, x, z, q) => { const f = dirOf(q), [w, d] = foot({ type: t, r: q }); for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) { const X = x + a - f[0], Z = z + b - f[1]; if (X >= x && X < x + w && Z >= z && Z < z + d) continue; const e = L.walls[edgeTo(x + a, z + b, -f[0], -f[1])]; if (!e || e.t === 1 || e.t === 3 || e.t === 2 && isTall(t)) return 0; } return 1; };
  const open = o => { refreshBlock(); const st = [door[0] || cells.find(q => walkable(...q))], seen = new Set(); while (st[0]) { const q = st.pop(), k = String(q); if (seen.has(k) || !walkable(...q)) continue; seen.add(k); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (canStep(...q, a, b) && roomAt(q[0] + a, q[1] + b) === r) st.push([q[0] + a, q[1] + b]); } return cells.every(q => !walkable(...q) || seen.has(String(q))) && L.objs.every(q => OBJ[q.type].layer || roomAt(q.x, q.z) !== r || !OBJ[q.type].acts?.length || (OBJ[q.type].slots || []).every(e => !e.at || seen.has(String(slotCell(q, e)))) && cellsAround(q).some(e => seen.has(String(e)))); };
  /** the best place for t: f gives points for (x, z, rotation, middle x, middle z), nothing means no */
  const put = (t, f, must) => { if (!OBJ[t] || !must && !all) return; const l = []; for (const [x, z] of cells) for (let q = 0; q < 4; q++) { const [w, d] = foot({ type: t, r: q }), p = f(x, z, q, x + w / 2, z + d / 2); if (p != null && p !== false && canPlace(t, x, z, q)) l.push([p + (homeHash(x * 7 + z * 13 + q + seed) % 10) * .05, x, z, q]); } l.sort((a, b) => b[0] - a[0]); for (const [, x, z, q] of l.slice(0, 40)) { const o = { id: -1 - got.length, type: t, x, z, r: q, c: c % OBJ[t].cols.length, _u: [] }; if (OBJ[t].layer === 'top') o.y = homeTop(x, z); L.objs.push(o); if (OBJ[t].layer || open(o)) { got.push(o); return o; } L.objs.pop(); } };
  const W = (t, m, f = () => 0) => put(t, (x, z, q, a, b) => wall(t, x, z, q) ? 3 + f(x, z, q, a, b) : null, m), mid = (a, b) => -Math.hypot(a - mx, b - mz), far = (o, a, b) => o ? Math.min(3, Math.hypot(a - center(o)[0], b - center(o)[1])) * .5 : 0, by = (t, o, m, g = 1) => o && put(t, (x, z, q, a, b) => { const [u, v] = center(o), f = dirOf(o.r), al = (a - u) * f[0] + (b - v) * f[1], sd = Math.abs((a - u) * f[1] - (b - v) * f[0]); return q === o.r && Math.abs(al) < .6 && sd < (OBJ[o.type].w + OBJ[t].w) / 2 + .1 && (!g || wall(t, x, z, q)) ? 1 : null; }, m), on = (t, o) => o && put(t, (x, z, q) => q === o.r && homeAt(x, z) === o && !L.objs.some(p => p.x === x && p.z === z && p.y) ? 1 : null);
  const S = k => s + k, over = o => o && put(S('Pic'), (x, z, q) => q === o.r && homeAt(x, z) === o ? 1 : null) || put(S('Pic'), (x, z, q) => 1), front = (t, o, n, m) => { const [u, v] = center(o), f = dirOf(o.r); return put(t, (x, z, q, a, b) => { const e = Math.hypot(a - u - f[0] * n, b - v - f[1] * n); return q === o.r && e < .8 ? 1 - e : null; }, m); }, round = (tb, n, m) => { for (let i = 0; i < n; i++) put(S('Chair'), (x, z, q) => { const f = dirOf(q), o = homeAt(x + f[0], z + f[1]); return o === tb ? (f[0] ? tb.r & 1 : tb.r & 1 ? 0 : 1) + (i % 2 ? 0 : .3) : null; }, m && i < 2); };
  const has1 = k => L.objs.some(o => roomAt(o.x, o.z) === r && !got.includes(o) && isA(o, k));
  if (use === 'living') { const a = W(big ? S('Sofa') : S('Arm'), 1, (x, z, q, u, v) => mid(u, v) * .3); if (a) { const k = front(S('Coffee'), a, 2, 1); if (k) front(S('Rug'), a, 1.5); if (!has1('tv')) W('tvs', 1, (x, z, q, u, v) => { const [p, w] = center(a), f = dirOf(a.r), al = (u - p) * f[0] + (v - w) * f[1], sd = Math.abs((u - p) * f[1] - (v - w) * f[0]); return (q ^ a.r) === 2 && al > 2 ? 4 - sd : -3; }); if (big) put(S('Arm'), (x, z, q, u, v) => { const [p, w] = center(k || a), f = dirOf(q); return Math.hypot(p - u, w - v) < 3 && f[0] * (p - u) + f[1] * (w - v) > 1.2 && q !== a.r ? 2 - Math.hypot(p - u, w - v) * .3 : null; }); on(S('Lamp'), by(S('Side'), a)); over(a); if (k) on(pick(['fruit', 'tallvase', 'photo']), k); } W(S('Books')); W(S('Floor'), 1, (x, z, q, u, v) => -mid(u, v) * .3); W(['rubber', 'palm', 'cheese', 'olive', 'cactus'][seed % 5], 0, (x, z, q, u, v) => -mid(u, v) * .4); W(pick(['kclock', 'photos', S('Wall')])); }
  if (use === 'bed' || use === 'kids') { const kid = use === 'kids', a = W(S(big && !kid ? 'Bedd' : 'Bed'), 1); if (a) { on(S('Lamp'), by(S('Side'), a, 1)); if (big && !kid) on('aclock', by(S('Side'), a)); front(S('Rug'), a, 1.6); over(a); } W(S('Ward'), 1); if (kid) { const d = W(S('Desk')); d && put(S('Chair'), (x, z, q) => { const f = dirOf(q); return homeAt(x + f[0], z + f[1]) === d && (q ^ d.r) === 2 ? 1 : null; }); W(S('Books')); } else W(S('Mirr')); }
  if (use === 'dining' || use === 'kitchen') { if (use === 'kitchen') { let a = null; for (const [t, k] of [['fridge', 'fridge'], [S('Count')], [s === 'st' ? 'tworing' : s === 'co' ? 'ironrng' : 'stove', 'stove'], [S('Count')], [S('Sink'), 'ksink'], [S('Count')]]) if (!k || !has1(k)) { const l = a; a = W(t, 1, (x, z, q, u, v) => l ? q === l.r && Math.hypot(u - center(l)[0], v - center(l)[1]) < 1.1 ? 5 : -Math.hypot(u - center(l)[0], v - center(l)[1]) : -mid(u, v) * .5) || a; } for (const o of [...got]) if (isA(o, 'counter')) put(S('Cup'), (x, z, q) => q === o.r && x === o.x && z === o.z ? 1 : null); W('kclock'); } const tb = put(S('Table'), (x, z, q, u, v) => mid(u, v) + (big ? 0 : wall(S('Table'), x, z, q)), 1); if (tb) { round(tb, big ? 4 : 2, 1); on('fruit', tb); put(S('Ceil'), (x, z) => homeAt(x, z) === tb ? 1 : null); } if (use === 'dining') { over(); W(S('Side')); W('cheese', 0, (x, z, q, u, v) => -mid(u, v)); } }
  if (use === 'study') { const d = W(S('Desk'), 1); if (d) put(S('Chair'), (x, z, q) => { const f = dirOf(q); return homeAt(x + f[0], z + f[1]) === d && (q ^ d.r) === 2 ? 1 : null; }, 1); on(S('Lamp'), d); W(S('Books'), 1); W(S('Books')); const a = W(S('Arm')); if (a) { by(S('Floor'), a); front(S('Rug'), a, 1.5); } over(d); }
  if (use === 'bath') { const old = s === 'co' || s === 'gr' || s === 'el'; if (!has1('toilet')) W('toilet', 1); if (!has1('basin')) { const b = W(old ? 'washstd' : 'basin', 1); } if (!has1('shower') && !has1('tub')) (old && big && W('clawtub', 1)) || W(s === 'mo' ? 'rainshwr' : 'shower', 1); W(S('Mirr')); put('hangpl', (x, z, q, u, v) => -mid(u, v)); }
  if (!got.some(o => OBJ[o.type].layer === 'ceil')) put(use === 'kids' ? 'planets' : S('Ceil'), (x, z, q, u, v) => q ? null : mid(u, v)); for (let i = 0; i < 12; i++) if (!put(S('Curt'), () => 1)) break;
  L.objs = L.objs.filter(o => !got.includes(o)); blockDirty = true; refreshBlock(); return got;
}
/* the tool: choose what the room is for and how it shall look, then click the room */
let homeWish = { use: 'living', s: 'co', all: 1, seed: 0 }, homeDid = null;
function homeAsk() {
  const b = el('div', 'hwish'), row = (n, l, k) => { b.append(el('b', '', n)); const d = el('div', 'hrow'); for (const [v, t] of l) { const e = btn(t, () => { homeWish[k] = v; [...d.children].forEach(q => q.classList.toggle('on', q === e)); }, homeWish[k] === v ? 'on' : ''); d.append(e); } b.append(d); };
  row('What is the room for?', Object.entries(HOMEUSE), 'use'); row('Style', homeKeys.map(k => [k, homeS[k].ic + ' ' + homeS[k].n]), 's'); row('How much?', [[0, 'Only what one needs'], [1, 'Everything that makes it cosy']], 'all');
  dialog({ ic: '🛋️', title: 'Furnish a room', body: b, buttons: [['Now click the room', () => { clearTool(); tool = { k: 'furnish' }; document.body.classList.add('tooling'); homeWish.seed = irnd(0, 99); homeDid = null; drawToolbar(); $('#info').textContent = 'Click the room. Undo takes everything back.'; }], ['Cancel', NIL]] });
}
function homeFurnish(r) {
  const { use, s, all, seed } = homeWish; let l = homePlan(r, use, s, all, seed); const sum = () => l.reduce((n, o) => n + OBJ[o.type].p, 0); while (l.length && sum() > G.money) { const o = l.pop(); if (HOMEFLAT[asT(o)]) l = l.filter(q => !q.y || q.x !== o.x || q.z !== o.z); }
  if (!l.length) { snd('deny'); note(G.money < 300 ? 'Not enough money' : 'There is no space for that here', '🙅'); return; }
  const v = sum(); pushUndo(); pay(-v); for (const o of l) addObj(o.type, o.x, o.z, o.r, o.c); for (const p of fam()) if (big(p)) for (const c of new Set(l.map(o => OBJ[o.type].cat))) ev(p, 'buy:' + c); refreshRooms(); rebuildWalls(); homeDid = [r, undoStack.length]; snd('place'); drawToolbar(); $('#info').textContent = `${l.length} things for ${money(v)}`; homeGlad(s);
}
/** who is at home says what they think of it, without a word */
function homeGlad(s) { for (const p of present()) if (p.hh && !little(p) && p._gl !== day() && !asleep(p)) { const t = homeTaste(p); if (t[0] === s || t[1] === s) { p._gl = day(); bubble(p, t[0] === s ? '😍' : '🙄'); if (t[0] === s) p.needs.fun = clamp(p.needs.fun + 8); } } }
{
  const hv = hoverTool; hoverTool = function (px, py, at) { if (tool?.k !== 'furnish') return hv(px, py, at); lastPt = [px, py]; tileG.clear(); const g = at || groundAt(px, py); if (!g) return; tool.g = g; const r = roomAt(...g); if (r) for (let i = 0; i < LW * ROWS; i++) if (roomOf[i] === r) showCells(i % LW, Math.floor(i / LW), i % LW, Math.floor(i / LW)); costAt(r ? HOMEUSE[homeWish.use] : 'This needs a room with walls', !r); };
  const up = toolUp; toolUp = function (px, py, sh, at) { if (tool?.k !== 'furnish') { const t = tool?.k === 'place' && !tool.moving && tool.t, n = L.objs.length; up(px, py, sh, at); if (t && L.objs.length > n) { homeSaw(t); homeGlad(OBJ[t].sty); if (OBJ[t].sty) for (const p of fam()) if (big(p)) ev(p, 'style', OBJ[t].sty); } return; } hoverTool(px, py, at); const r = tool.g && roomAt(...tool.g); if (r) homeFurnish(r); else snd('deny'); };
  const tb = drawToolbar; drawToolbar = function () { tb(); if (tool?.k === 'furnish' && homeDid && undoStack.length === homeDid[1]) { const e = btn(icon.right + '<span>Another idea</span>', () => { const [r] = homeDid; undo(); homeWish.seed += 7; homeFurnish(r); }); $('#tbar').prepend(e); } };
}

/* ---------- the catalogue: search, styles, order, seen lately ---------- */
const homeShop = { q: '', s: '', o: 0, big: 0, seen: [] };
function homeSaw(t) { const l = homeShop.seen; homeShop.seen = [t, ...l.filter(x => x !== t)].slice(0, 24); }
/** what the catalogue shows on shelf k: 8f-cards asks here */
function homeSift(k, l) {
  const { q, s, o, seen } = homeShop, all = Object.keys(OBJ).filter(t => !OBJ[t].sys), w = q.trim().toLowerCase(), P = t => OBJ[t].asp || OBJ[t].p; if (w) l = all.filter(t => { const d = OBJ[t], n = d.sty ? homeS[d.sty].n : ''; return [d.n, Lang.t(d.n), n, Lang.t(n)].join(' ').toLowerCase().includes(w); }); else if (k === 'seen') return seen.filter(t => OBJ[t] && (!s || OBJ[t].sty === s));
  if (s) l = l.filter(t => OBJ[t].sty === s); return l.sort((a, b) => o === 2 ? homeKeys.indexOf(OBJ[a].sty) - homeKeys.indexOf(OBJ[b].sty) || P(a) - P(b) : o ? P(b) - P(a) : P(a) - P(b));
}
/** pictures are made one after the other, and only for what can be seen */
const homeEye = (() => { const todo = new Map(); let on = 0; const go = () => { const e = todo.keys().next().value; if (!e) { on = 0; return; } const f = todo.get(e); todo.delete(e); if (e.isConnected) e.src = f(); setTimeout(go, 6); }, io = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting && x.target._f) { todo.set(x.target, x.target._f); x.target._f = null; io.unobserve(x.target); if (!on) { on = 1; setTimeout(go, 0); } } }, { rootMargin: '0px 200px' }); return (e, f) => { e._f = f; io.observe(e); }; })();
const HOMEMARK = { Hunger: '🍽️', Comfort: '🛋️', Energy: '💤', Hygiene: '🧼', Bladder: '🚽', Fun: '🎈', Social: '💬', Looks: '✨' };
{
  const bar = el('div'); bar.id = 'homebar'; const inp = el('input'); inp.type = 'search'; inp.placeholder = 'Search'; inp.setAttribute('aria-label', 'Search the catalogue'); let wait = 0; inp.oninput = () => { clearTimeout(wait); wait = setTimeout(() => { homeShop.q = inp.value; drawCatalog(); }, 160); }; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { inp.value = homeShop.q = ''; inp.blur(); drawCatalog(); } };
  const sty = el('div', 'hsty'), all = [['', '∗', 'All styles'], ...homeKeys.map(k => [k, homeS[k].ic, homeS[k].n])].map(([k, ic, n]) => { const e = btn(ic, () => { homeShop.s = homeShop.s === k ? '' : k; drawCatalog(); }); e.title = n; e.setAttribute('aria-label', n); e.dataset.s = k; sty.append(e); return e; });
  const ord = btn('', () => { homeShop.o = (homeShop.o + 1) % 3; $('#goods').scrollLeft = 0; $('#goods')._key = ''; drawCatalog(); }), tall = btn(icon.up, () => { homeShop.big ^= 1; document.body.classList.toggle('hbig', !!homeShop.big); measureHud(); drawCatalog(); }), fur = btn('🛋️ <span>Furnish a room</span>', homeAsk, 'hfur'), find = btn('🔎', () => { const on = $('#shop').classList.toggle('hfind'); if (on) inp.focus(); else { inp.value = homeShop.q = homeShop.s = ''; drawCatalog(); } }, 'hglass'); tall.title = 'Larger catalogue'; tall.setAttribute('aria-label', 'Larger catalogue'); find.title = 'Search'; find.setAttribute('aria-label', 'Search the catalogue');
  bar.append(inp, sty, ord, fur, tall); $('#goods').after(bar);
  const dc = drawCatalog; drawCatalog = function () {
    const k = tool?.k, look = mode === 'build' && (k === 'floor' || k === 'paper'), dw = mode === 'build' && (k === 'door' || k === 'window'); if (!homeShop.q && buyCat === 'seen' && !homeShop.seen.length) buyCat = Object.keys(shelves())[0]; dc(); bar.hidden = !(mode === 'buy' || look); fur.hidden = mode !== 'buy'; ord.hidden = tall.hidden = false; all.forEach(e => e.classList.toggle('on', e.dataset.s === homeShop.s)); ord.textContent = ['Cheap first', 'Dear first', 'By style'][homeShop.o]; if (!bar.hidden) $('#cats').prepend(find);
    const g = $('#goods'); if (mode === 'buy') { for (const e of g.children) { const d = OBJ[e.dataset.t]; if (!d) continue; const m = marksOf(e.dataset.t).slice(0, 2).map(([n, v]) => HOMEMARK[n] ? HOMEMARK[n] + v : '').join(' '); e.append(el('i', 'hmk', `${m}<span>${(d.cols || []).slice(0, 4).map(c => `<u style="background:${c}"></u>`).join('')}</span>`)); if (d.sty) e.append(el('em', 'hst', homeS[d.sty].ic)); } if (!g.children.length) g.append(el('p', 'hint', homeShop.q ? 'Nothing by that name. The shop is sorry, but not very.' : 'Nothing of that style on this shelf.')); }
    if (look) { const S = k === 'floor' ? FLOORS : PAPERS, ids = Object.keys(S), w = homeShop.q.trim().toLowerCase(), s = homeShop.s, l = [...g.children].map((e, i) => [e, ids[i]]); for (const [e, id] of l) { if (!id) continue; const d = S[id], q = e.querySelector('.sw'), m = el('img', 'hsw'); m.alt = ''; q.replaceWith(m); homeEye(m, () => homeSwatch(id, k === 'paper')); if (s && d[5] !== s || w && ![d[0], Lang.t(d[0])].join(' ').toLowerCase().includes(w)) e.remove(); } l.filter(([e, id]) => id && e.isConnected).sort((a, b) => homeShop.o === 2 ? homeKeys.indexOf(S[a[1]][5]) - homeKeys.indexOf(S[b[1]][5]) : (S[a[1]][1] - S[b[1]][1]) * (homeShop.o ? -1 : 1)).forEach(([e]) => g.append(e)); }
    if (dw) { g.innerHTML = ''; for (const s of ['', ...homeKeys]) { const im = el('img'), e = btn(`<b>${s ? homeS[s].n : 'Plain and white'}</b><small>${money(OPENING[k][1])}</small>`, () => { tool.s = s || undefined; drawCatalog(); }, 'good' + ((tool.s || '') === s ? ' on' : '')); im.alt = ''; e.prepend(im); g.append(e); homeEye(im, () => thumbs['hd' + k + s] ||= snap(k === 'door' ? s ? homeLeaf(s, 1).translateX(-.395) : G3(doorLeaf('paint:#2f7f78').translateX(-.395)) : s ? homeWin(s) : winModel(), k === 'door' ? [1, 1.4, 2.6] : [.6, 1.6, 2], [0, k === 'door' ? 1.04 : 1.42, 0])); } }
  };
}
const homeSeen = () => homeShop.seen.length ? { seen: 'Seen lately' } : {};
