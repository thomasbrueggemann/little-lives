/* ============================================================
   Input, view sync and the main loop
   ============================================================ */
const heart = (() => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.18, -.3, -.55, -.08, -.55, .2); s.bezierCurveTo(-.55, .48, -.2, .56, 0, .28); s.bezierCurveTo(.2, .56, .55, .48, .55, .2); s.bezierCurveTo(.55, -.08, .18, -.3, 0, -.5); const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .13, bevelSize: .1, bevelSegments: 6, curveSegments: 18 }); g.center(); g.scale(.17, .17, .17); const m = new THREE.Mesh(g, stdMat({ color: '#3fae5a', emissive: '#3fae5a', emissiveIntensity: .5, roughness: .12 }, { snow: false })); m.visible = false; scene.add(m); return m; })();
const keys = new Set(), ptr = new Map(); let down = null, hoverT = 0;
canvas3d.addEventListener('contextmenu', e => e.preventDefault());
canvas3d.addEventListener('pointerdown', e => {
  audioStart(); document.activeElement?.blur?.(); try { canvas3d.setPointerCapture(e.pointerId); } catch (x) { } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; down = { mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), ang: Math.atan2(a[1] - b[1], a[0] - b[0]) }; drag = null; return; }
  down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, b: e.button, moved: false, turn: e.button === 1 || e.button === 2 || e.ctrlKey || e.altKey }; if (tool && tool.k !== 'place' && !down.turn && (mode === 'build')) { toolDown(e.clientX, e.clientY); down.tool = true; }
});
canvas3d.addEventListener('pointermove', e => {
  lastPt = [e.clientX, e.clientY]; if (ptr.has(e.pointerId)) ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2 && down?.pinch) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.atan2(a[1] - b[1], a[0] - b[0]); cam.tdist *= down.pinch / d; let da = n - down.ang; if (Math.abs(da) > 3) da = 0; cam.tyaw += da; down.pinch = d; down.ang = n; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; follow = null; pan(-(mx - down.mx) * cam.dist * .0011, -(my - down.my) * cam.dist * .0014); down.mx = mx; down.my = my; return; }
  if (down && ptr.size) { const dx = e.clientX - down.lx, dy = e.clientY - down.ly; if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true; if (mode === 'cas') { cas.yaw += dx * .01; down.lx = e.clientX; return; } if (down.tool) { hoverTool(e.clientX, e.clientY); return; } if (down.moved) { closePie(); if (down.turn) { cam.tyaw -= dx * .006; cam.tpitch += dy * .005; } else { follow = null; pan(-dx * cam.dist * .0011, -dy * cam.dist * .0014); } } down.lx = e.clientX; down.ly = e.clientY; if (tool) hoverTool(e.clientX, e.clientY); return; }
  if (tool) hoverTool(e.clientX, e.clientY);
});
canvas3d.addEventListener('pointerup', e => {
  const n = ptr.size; ptr.delete(e.pointerId); const d = down; if (n > 1 || !d || d.pinch) { if (!ptr.size) down = null; return; } down = null; if (d.tool) { toolUp(e.clientX, e.clientY, e.shiftKey); return; } if (d.moved || d.turn) { if (!d.moved && d.b === 2) { if (tool) { tool.moving ? cancelMove() : clearTool(); if (mode === 'build' || mode === 'buy') drawCatalog(); } closePie(); } return; } click(e.clientX, e.clientY, e.shiftKey);
});
canvas3d.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); down = null; });
canvas3d.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'cas' || mode === 'title') return; closePie(); const k = e.deltaMode ? 20 : 1; if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4 && !e.ctrlKey) { cam.tyaw += e.deltaX * k * .003; return; } cam.tdist *= Math.exp(clamp(e.deltaY * k, -160, 160) * (e.ctrlKey ? .01 : .0016)); }, { passive: false });
const pan = (dx, dy) => { const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); cam.tx += dx * c + dy * s; cam.tz += -dx * s + dy * c; };
function click(x, y, shift) {
  if (mode === 'title' || mode === 'cas' || !G) return; if ($('#pie')) { closePie(); return; } if (tool?.k === 'place') { toolUp(x, y, shift); return; }
  if (mode === 'buy' || mode === 'build') { const h = pickAt(x, y, true); if (h?.o) { if (OBJ[h.o.type].layer === 'item') return; moveObj(h.o); hoverTool(x, y); if (mode === 'buy') $('#info').textContent = OBJ[h.o.type].d1 || ''; } else { const g = groundAt(x, y), r = g && L.objs.find(o => OBJ[o.type].layer === 'rug' && g[0] > o.x && g[0] < o.x + foot(o)[0] && g[1] > o.z && g[1] < o.z + foot(o)[1]); if (r) { moveObj(r); hoverTool(x, y); } } return; }
  const h = pickAt(x, y); if (h?.p) return personMenu(h.p, x, y); if (h?.cat) return objMenu(h.cat, x, y); if (h?.o) return objMenu(h.o, x, y);
  const g = groundAt(x, y), p = selP(); if (!g || !p) return; const c = [Math.floor(g[0]), Math.floor(g[1])]; if (blockDirty) refreshBlock(); if (!walkable(...c)) return; burst(g[0], .1, g[1], 8, ['#ffffff'], { v: .5, up: .5, size: .05 }); snd('click'); order({ n: 'Go here', ic: '👣', gen: function* (q) { yield* goto(q, [c]); yield* wait(q, 1.5); } });
}
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || modal) return; const k = e.key.toLowerCase(); if (mode === 'title' || mode === 'cas') return; keys.add(k); if (e.metaKey || e.ctrlKey) { if (k === 'z') { e.preventDefault(); undo(); } return; }
  if (k === ' ') { e.preventDefault(); if (mode === 'live') { if (speed) { lastSpeed = speed; setSpeed(0); } else setSpeed(lastSpeed || 1); } } else if ('123'.includes(k) && mode === 'live') setSpeed(+k); else if (k === 'f1') { e.preventDefault(); setMode('live'); } else if (k === 'f2') { e.preventDefault(); setMode('buy'); } else if (k === 'f3') { e.preventDefault(); setMode('build'); }
  else if (k === 'r' || k === '.') rotateHeld(); else if (k === ',') rotateHeld(-1); else if (k === 'delete' || k === 'backspace') { if (tool?.moving) sellHeld(); } else if (k === 'escape') { if ($('#pie')) closePie(); else if (tool) { tool.moving ? cancelMove() : clearTool(); drawCatalog(); } else menu(); } else if (k === 't') openTown(); else if (k === 'h') cycleWalls(); else if (k === 'n') { const f = fam(), i = f.findIndex(p => p.id === G.sel); if (f.length) focusOn(f[(i + 1) % f.length]); }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
addEventListener('resize', () => setupTargets()); document.addEventListener('visibilitychange', () => { lastT = 0; });

/** swap clothes and pull up the duvet when an activity calls for it */
function dressFor(p) {
  const bed = p._pose === 'sleep' && p._on?.o.type && (OBJ[p._on.o.type].cat === 'bed' || p._on.o.type === 'crib') ? p._on.o : null, w = p.age === 'baby' ? null : ['shower', 'bath', 'soak'].includes(p._pose) ? 'swim' : bed ? 'pj' : null;
  if (w !== (p._wear || null)) { const o = p._r; p._wear = w; p._r = buildRig(w ? { ...p.look, ...OUTFIT[w], outfit: w } : p.look, p.age, p.g); for (const k of ['elder', 'phase', 'cur', 'y', 'lay', 'tt', 'fNow']) p._r[k] = o[k]; dropRig(o); peopleG.add(p._r.g); }
  const cov = bed && OBJ[bed.type].cat === 'bed'; if (cov && !p._cov) { const c = OBJ[bed.type].cols[bed.c || 0]; p._cov = bake(G3(Q(.7, .34, 1.32, 'fab:' + c, 0, .5, .38, .3))); peopleG.add(p._cov); } if (!cov && p._cov) { peopleG.remove(p._cov); p._cov = null; }
  if (cov) { const s = OBJ[bed.type].slots[p._on.si[0]], [x, z] = toWorld(bed, s.on[0], 0); p._cov.position.set(x, .012, z); p._cov.rotation.y = bed.r * Math.PI / 2; p._cov.scale.y = 1 + Math.sin(performance.now() / 900 + p.id) * .012; }
}
const LEVEL = { plate: 1, pan: 1, cup: 1 }, _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(); // nobody spills soup
function syncView(dt, t) {
  const st = Math.min(dt * (speed || 0) || dt * .25, .06);
  for (const p of G.people) { if (p.away || (!p._r && !p.away)) { if (!p._r && !p.away) freshRig(p); if (p.away) { if (p._r) p._r.g.visible = false; if (p._cov) { peopleG.remove(p._cov); p._cov = null; } continue; } } dressFor(p); const r = p._r; r.g.visible = true; let d = p.face - p._f; d = Math.atan2(Math.sin(d), Math.cos(d)); p._f += d * (1 - Math.exp(-dt * 10 * Math.max(1, speed))); r.g.position.set(p.x, 0, p.z); r.g.rotation.y = r.lay > .5 || p._pose === 'sleep' ? p.face : p._f; if (r.lay > .5) p._f = p.face;
    const f = r.face, now = performance.now(), happy = p._smile > G.t; f.s = happy ? .95 : p._mad > G.t - 25 ? -.8 : clamp(p._mood / 90, -.7, .6); f.b = p._mad > G.t - 25 ? -1 : p._pose === 'cry' ? 1 : p._mood < -20 ? .7 : 0; f.o = p._talk > now ? .25 + .6 * Math.abs(Math.sin(t * 13 + p.id)) : ['laugh', 'cheer', 'flail', 'sing'].includes(p._pose) ? .8 : p._pose === 'siteat' || p._pose === 'eat' ? Math.max(0, Math.sin(t * 6)) * .3 : 0; f.tired = p.needs.energy < -30 ? .35 : 0; if (p._pose === 'cry') f.s = -1;
    const speedy = speed ? Math.min(3, speed === 1 ? 1 : 2.2) : 0; animate(r, p._pose, r.tt = (r.tt || p.id) + dt * speedy, dt * (speed ? 1 : .0001) || .0001, p._y); }
  for (const p of G.people) if (!p.away && p._r?.prop && LEVEL[p._r.propName]) { const q = p._r.prop; q.parent.updateWorldMatrix(true, false); q.parent.matrixWorld.decompose(_v1, _q1, _v2); q.quaternion.copy(_q1.invert()).multiply(_q2.setFromAxisAngle(_v2.set(0, 1, 0), p._r.g.rotation.y)); }
  for (const o of L.objs) { if (o._m.userData.screen) { const s = o._m.userData.screen, on = G.t - (o.on ?? -99) < .6; s.material = on ? tvOn : tvOff; if (on) tvAny = 1; } if (o.fire && speed) { const [x, z] = center(o); for (let i = 0; i < 2; i++) burst(x + rnd(-.3, .3), .8 + rnd(.3), z + rnd(-.3, .3), 1, ['#ff7a2a', '#ffc04a', '#ff4d1a'], { v: .25, up: 1.8, g: -.5, size: .26, glow: 3.5, life: .55 }); if (chance(.3)) burst(x, 1.6, z, 1, ['#333333'], { v: .3, up: 1.2, g: -.3, size: .4, glow: .2, life: 1.6 }); } if (o.broken && speed && chance(dt * 1.2)) { const [x, z] = center(o); burst(x, .9, z, 2, ['#777777'], { v: .1, up: .6, g: -.1, size: .16, glow: .25, life: 1.3 }); }
    if (o._cat) { const c = o._cat, g = c.rig.g; g.position.set(c.x, c.s === 'bed' ? .06 : 0, c.z); let d = c.f - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 9); animCat(c.rig, t, c.path.length && speed, c.s === 'sit' || c.s === 'bed'); } }
  for (const d of doorLeaves) { const near = G.people.some(p => !p.away && Math.hypot(p.x - d.x, p.z - d.z) < 1.05); d.a += ((near ? 1.45 : 0) - d.a) * (1 - Math.exp(-dt * 8 * Math.max(1, speed))); d.leaf.rotation.y = d.a; }
  const p = selP(); heart.visible = !!p && !p.away && mode === 'live'; if (heart.visible) { const ly = p._r.lay > .5; heart.position.set(p.x - (ly ? Math.sin(p.face) * .6 : 0), (ly ? p._r.y + .7 : p._r.y + p._r.P.tall + .26) + Math.sin(t * 2.2) * .035, p.z - (ly ? Math.cos(p.face) * .6 : 0)); heart.rotation.y = t * 1.3; const c = moodCol(p._mood); heart.material.color.set(c); heart.material.emissive.set(c); }
}
let lastT = 0, tvAny = 0, tvT = 0;
function step(dt, t) {
  U.uTime.value = t; const W = isWinter(); U.uSnow.value += ((W ? 1 : 0) - U.uSnow.value) * Math.min(1, lastSky < 0 ? 1 : dt * 2); if (snowPts) { snowPts.visible = W; snowPts.material.uniforms.uC.value.set(cam.x, 0, cam.z); }
  if (mode === 'cas' && cas) { casFrame(t, dt); return; }
  if (G) {
    if (speed && !modal && mode === 'live') { const f = fam(), idle = f.length && f.every(p => p.away || asleep(p)); let m = dt * [0, 1, 4, idle ? 45 : 14][speed]; while (m > 0) { const s = Math.min(m, .2); tick(s); if (!G) break; m -= s; } if (!G) return; if (f.some(p => p._warnT !== p.warned)) f.forEach(p => p._warnT = p.warned); }
    const k = dt * cam.dist * .55; if (keys.has('w') || keys.has('arrowup')) { pan(0, -k); follow = null; } if (keys.has('s') || keys.has('arrowdown')) { pan(0, k); follow = null; } if (keys.has('a') || keys.has('arrowleft')) { pan(-k, 0); follow = null; } if (keys.has('d') || keys.has('arrowright')) { pan(k, 0); follow = null; } if (keys.has('q')) cam.tyaw -= dt * 1.7; if (keys.has('e')) cam.tyaw += dt * 1.7; if (follow) { if (follow.away) follow = null; else { cam.tx = follow.x; cam.tz = follow.z; } }
    tvAny = 0; syncView(dt, t); setSky(hour(), W);
  } else { cam.tyaw = .32 + Math.sin(t * .05) * .5; setSky(18.9, W); }
  updateCamera(dt); if (tvAny && (tvT -= dt) < 0) { tvT = .09; drawTV(t); } updateLamps(0, dt); updateCars(mode === 'live' || !G ? dt * (speed ? Math.min(3, speed === 1 ? 1 : 2.5) : 0) : 0); updateParticles(dt); renderFrame(); updateOvers(dt); updateUI(dt);
}
function loop(now) { requestAnimationFrame(loop); if (!lastT) { lastT = now; return; } const ms = now - lastT; lastT = now; try { step(Math.min(ms / 1000, .1), now / 1000); } catch (e) { if (!loop.e || loop.e !== e.message) { loop.e = e.message; console.error(e); } } autoQuality(ms); music(); }

/* ---------- start ---------- */
Object.assign(RESUME, resumers);
try { window.prefs = JSON.parse(store.get('prefs')) || {}; } catch (e) { window.prefs = {}; }
const bar = (id, ic, n, f) => { const b = $(id); b.innerHTML = icon[ic]; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { audioStart(); snd('click'); f(); }; };
bar('#m-live', 'live', 'Live (F1)', () => setMode('live')); bar('#m-buy', 'buy', 'Buy furniture (F2)', () => setMode('buy')); bar('#m-build', 'build', 'Build the house (F3)', () => setMode('build')); bar('#m-town', 'town', 'Town: places, homes, goals (T)', () => openTown()); bar('#b-walls', 'cut', 'Change wall view (H)', cycleWalls); bar('#b-left', 'left', 'Turn left (Q)', () => cam.tyaw -= Math.PI / 4); bar('#b-right', 'right', 'Turn right (E)', () => cam.tyaw += Math.PI / 4); bar('#b-menu', 'menu', 'Menu (Esc)', menu);
['Pause', 'Normal speed', 'Fast', 'Very fast'].forEach((n, i) => { const b = btn(['❚❚', '▶', '▶▶', '▶▶▶'][i], () => { if (mode !== 'live') setMode('live'); setSpeed(i); }); b.title = n; b.setAttribute('aria-label', n); $('#speeds').append(b); });
document.addEventListener('pointerdown', e => { if ($('#pie') && !e.target.closest('#pie') && e.target !== canvas3d) closePie(); });
if (window.prefs.gfx != null && window.prefs.gfx !== 'auto') { gfx.auto = false; gfx.q = window.prefs.gfx; }
requestAnimationFrame(() => setTimeout(() => { const T0 = performance.now(), mk = {}, m = n => mk[n] = Math.round(performance.now() - T0); setupTargets(); buildScenery(); m('scenery'); window.onQuality(QUALITY[gfx.q]); toTitle(); m('house'); lastSky = -99; try { step(.016, 1); } catch (e) { console.error(e); } m('first frame'); window.bootTimes = mk; $('#busy').hidden = true; requestAnimationFrame(loop); }, 30));
