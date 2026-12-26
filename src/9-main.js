/* ============================================================
   Input, view sync and the main loop
   ============================================================ */
const keys = new Set(), ptr = new Map(); let down = null, tabbing = false; // tabbing: somebody walks through the buttons with the keyboard
addEventListener('pointerdown', e => { tabbing = false; touch = e.pointerType === 'touch'; }, true);
/** is the finger on the thing that waits to be placed? */
const onGhost = (x, y) => { if (!ghost?.visible || !tool?.at) return false; const g = groundAt(x, y), [w, d] = foot({ type: tool.t, r: tool.r }), [a, b] = tool.at; return g && g[0] > a - .4 && g[0] < a + w + .4 && g[1] > b - .4 && g[1] < b + d + .4; };
canvas3d.addEventListener('contextmenu', e => e.preventDefault());
canvas3d.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // or the browser sends a click after the finger, and it hits the menu that has just opened there
canvas3d.addEventListener('pointerdown', e => {
  audioStart(); document.activeElement?.blur?.(); try { canvas3d.setPointerCapture(e.pointerId); } catch (x) { } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; down = { mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), ang: Math.atan2(a[1] - b[1], a[0] - b[0]) }; drag = null; if (tool && tool.k !== 'place') tileG.clear(); costAt(); return; }
  down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, b: e.button, moved: false, turn: e.button === 1 || e.button === 2 || e.ctrlKey || e.altKey }; if (tool && tool.k !== 'place' && !down.turn && (mode === 'build')) { toolDown(e.clientX, e.clientY); down.tool = true; } else if (touch && tool?.k === 'place' && onGhost(e.clientX, e.clientY)) { const g = groundAt(e.clientX, e.clientY); down.carry = [tool.g[0] - g[0], tool.g[1] - g[1]]; }
});
canvas3d.addEventListener('pointermove', e => {
  if (down && e.pointerType === 'mouse' && !e.buttons) letGo(e); shiftOn = e.shiftKey; if (!touch) lastPt = [e.clientX, e.clientY]; if (ptr.has(e.pointerId)) ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2 && down?.pinch) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), n = Math.atan2(a[1] - b[1], a[0] - b[0]); cam.tdist *= down.pinch / d; let da = n - down.ang; if (Math.abs(da) > 3) da = 0; cam.tyaw += da; down.pinch = d; down.ang = n; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; follow = null; pan(-(mx - down.mx) * cam.dist * .0011, -(my - down.my) * cam.dist * .0014); down.mx = mx; down.my = my; return; }
  if (down && ptr.size && !down.pinch) { const dx = e.clientX - down.lx, dy = e.clientY - down.ly; if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.moved = true; if (mode === 'cas') { cas.yaw += dx * .01; down.lx = e.clientX; return; } if (down.tool) { if (tool) hoverTool(e.clientX, e.clientY); return; } if (down.carry) { const g = down.moved && tool && groundAt(e.clientX, e.clientY); if (g) hoverTool(e.clientX, e.clientY, [g[0] + down.carry[0], g[1] + down.carry[1]]); return; } if (down.moved) { closePie(); if (down.turn) { cam.tyaw -= dx * .006; cam.tpitch += dy * .005; } else { follow = null; pan(-dx * cam.dist * .0011, -dy * cam.dist * .0014); } } down.lx = e.clientX; down.ly = e.clientY; if (tool && !touch) hoverTool(e.clientX, e.clientY); return; }
  if (tool && !touch) hoverTool(e.clientX, e.clientY);
});
canvas3d.addEventListener('pointerleave', () => { if (!touch && !down) costAt(); });
canvas3d.addEventListener('pointerup', e => {
  const n = ptr.size; ptr.delete(e.pointerId); const d = down; if (n > 1 || !d || d.pinch) { if (!ptr.size) down = null; return; } down = null; if (d.tool) { if (tool) toolUp(e.clientX, e.clientY, e.shiftKey); return; } if (d.carry) { if (tool && !d.moved) toolUp(e.clientX, e.clientY, false, tool.g); return; } if (d.moved || d.turn) { if (!d.moved && d.b === 2) { if (tool) { tool.moving ? cancelMove() : clearTool(); if (mode === 'build' || mode === 'buy') drawCatalog(); } closePie(); } return; } click(e.clientX, e.clientY, e.shiftKey);
});
const letGo = e => { ptr.delete(e.pointerId); down = null; drag = null; if (tool && tool.k !== 'place') { tileG.clear(); costAt(); } }; canvas3d.addEventListener('pointercancel', letGo); // also when the release got lost in another window
canvas3d.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'cas' || mode === 'title') return; closePie(); const k = e.deltaMode ? 20 : 1; if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4 && !e.ctrlKey) { cam.tyaw += e.deltaX * k * .003; return; } cam.tdist *= Math.exp(clamp(e.deltaY * k, -160, 160) * (e.ctrlKey ? .01 : .0016)); }, { passive: false });
const pan = (dx, dy) => { const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); cam.tx += dx * c + dy * s; cam.tz += -dx * s + dy * c; };
let uiClick = -999; addEventListener('click', e => { if (e.isTrusted && e.target !== canvas3d) uiClick = performance.now(); }, true);
/** a click on the house. It does not count if something has opened between press and release, or if it is the second half of a double click on something that has closed */
function click(x, y, shift) {
  if (mode === 'title' || mode === 'cas' || !G || modal || tmap || film || performance.now() - uiClick < 350) return; if ($('#pie')) { closePie(); return; } if (tool?.k === 'furnish') return toolUp(x, y); if (tool?.k === 'place') { if (touch) hoverTool(x, y); else { toolUp(x, y, shift); if (!tool) uiClick = performance.now(); } return; } const grab = o => { moveObj(o); hoverTool(x, y, touch ? center(o) : null); if (mode === 'buy') $('#info').textContent = OBJ[o.type].d1 || ''; };
  if (mode === 'buy' || mode === 'build') { const h = pickAt(x, y, true); if (h?.o) { if (OBJ[h.o.type].layer === 'item') return; grab(h.o); } else { const g = groundAt(x, y), r = g && L.objs.find(o => OBJ[o.type].layer === 'rug' && g[0] > o.x && g[0] < o.x + foot(o)[0] && g[1] > o.z && g[1] < o.z + foot(o)[1]); if (r) grab(r); } return; }
  const h = pickAt(x, y); if (h?.p) return personMenu(h.p, x, y); if (h?.pet) return petMenu(h.pet, x, y); if (h?.o) return objMenu(h.o, x, y);
  const g = floorAt(x, y), p = selP(); if (!g || !p) return; const c = [Math.floor(g[0]), Math.floor(g[1])]; if (blockDirty) refreshBlock(); if (!walkable(...c)) return; burst(g[0], .1, g[1], 8, ['#ffffff'], { v: .5, up: .5, size: .05 }); snd('click'); order({ n: 'Go here', ic: '👣', gen: function* (q) { yield* goto(q, [c]); yield* wait(q, 1.5); } });
}
addEventListener('keydown', e => {
  if (mode === 'cas' && e.key === 'Escape' && !modal) { if (cas?.group) endPicture(); else $('#cas .back')?.click(); return; } if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || modal) return; const k = e.key.toLowerCase(); if (k === 'tab') tabbing = true; if (mode === 'title' || mode === 'cas') return; if (e.metaKey || e.ctrlKey) { keys.clear(); if (k === 'z' && (mode === 'buy' || mode === 'build')) { e.preventDefault(); undo(); } return; } if (k === 'shift') { shiftOn = true; if (tool?.k === 'floor') hoverAgain(); } if (tabbing && k === ' ' && document.activeElement?.tagName === 'BUTTON') return; keys.add(k);
  if (k === ' ') { e.preventDefault(); if (mode === 'live') { if (speed) { lastSpeed = speed; setSpeed(0); } else setSpeed(lastSpeed || 1); } } else if ('123'.includes(k) && mode === 'live') { if (k > 1) tipDid('speed'); setSpeed(+k); } else if (k === 'f1') { e.preventDefault(); setMode('live'); } else if (k === 'f2') { e.preventDefault(); setMode('buy'); } else if (k === 'f3') { e.preventDefault(); setMode('build'); }
  else if (k === 'r' || k === '.') rotateHeld(); else if (k === ',') rotateHeld(-1); else if (k === 'delete' || k === 'backspace') { if (tool?.moving) sellHeld(); } else if (k === 'escape') { if ($('#pie')) closePie(); else if (tool) { tool.moving ? cancelMove() : clearTool(); drawCatalog(); } else menu(); } else if (k === 't') openMap(); else if (k === 'h') cycleWalls(); else if (k === 'pageup' || k === 'pagedown') { e.preventDefault(); stepStorey(k === 'pageup' ? 1 : -1); } else if (k === 'c') photograph(); else if (k === 'n') { const f = fam(), i = f.findIndex(p => p.id === G.sel); if (f.length) focusOn(f[(i + 1) % f.length]); }
});
addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); if (e.key === 'Shift') { shiftOn = false; if (tool?.k === 'floor' && !modal) hoverAgain(); } });
/** a mouse without a sideways wheel can still get to the end of a row */
addEventListener('wheel', e => { const s = e.target.closest?.('#cats,#goods,#family,.fam'); if (!s || s.scrollWidth <= s.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); s.scrollLeft += e.deltaY * (e.deltaMode ? 20 : 1); }, { passive: false }); addEventListener('blur', () => keys.clear());
addEventListener('resize', () => { setupTargets(); measureHud(); closePie(); }); document.addEventListener('visibilitychange', () => { lastT = 0; });

/** swap clothes and pull up the duvet when an activity calls for it */
function dressFor(p) {
  const bed = p._pose === 'sleep' && p._on?.o.type && (OBJ[p._on.o.type].cat === 'bed' || isA(p._on.o, 'crib')) ? p._on.o : null; changeFor(p, bed);
  const cov = bed && OBJ[bed.type].cat === 'bed' && p._r.lay > .5; if (cov && !p._cov) { const c = OBJ[bed.type].cols[bed.c || 0], P = p._r.P; p._cov = geoObj(['duvet', c, P.q, P.tall].join(), () => duvet(P, c)); peopleG.add(p._cov); } if (!cov && p._cov) { peopleG.remove(p._cov); p._cov = null; }
  if (cov) { const s = OBJ[bed.type].slots[p._on.si[0]], [x, z] = toWorld(bed, s.on[0], 0); p._cov.position.set(x, s.on[1] + .045, z); p._cov.rotation.y = bed.r * Math.PI / 2; p._cov.scale.y = clamp(p._r.lay * 2 - 1, .05, 1) * (1 + Math.sin(performance.now() / 900 + p.id) * .012); }
}
const LEVEL = { plate: 1, pan: 1 }, _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(); // nobody spills soup
function syncView(dt, t) {
  frameNo++; U.uStep.value.forEach(v => v.w = -1); peopleG.lift(0); // bodies and hands are worked out in the flat plan of the simulation
  for (const p of G.people) { if (p.away || (!p._r && !p.away)) { if (!p._r && !p.away) freshRig(p); if (p.away) { if (p._r) p._r.g.visible = false; if (p._cov) { peopleG.remove(p._cov); p._cov = null; } if (p._v?.st) { peopleG.remove(p._v.st); p._v.st = null; } continue; } } dressFor(p); const r = p._r; r.g.visible = true; bodyTo(p, dt); heed(p, dt);
    const f = r.face, now = performance.now(), happy = p._smile > G.t; f.s = happy ? .95 : p._mad > G.t - 25 ? -.8 : clamp(p._mood / 90, -.7, .6); f.b = p._mad > G.t - 25 ? -1 : p._pose === 'cry' ? 1 : p._mood < -20 ? .7 : 0; f.o = p._talk > now ? .25 + .6 * Math.abs(Math.sin(t * 13 + p.id)) : ['laugh', 'cheer', 'flail', 'sing'].includes(p._pose) ? .8 : p._pose === 'siteat' || p._pose === 'eat' ? Math.max(0, Math.sin(t * 6)) * .3 : 0; f.tired = p.needs.energy < -30 ? .35 : 0; if (p._pose === 'cry') f.s = -1;
    const speedy = speed ? Math.min(3, speed === 1 ? 1 : 2.2) : 0; animate(r, film ? filmPose(p) : p._show, r.tt = (r.tt || p.id) + dt * speedy, dt * (speed ? 1 : .0001) || .0001, p._sy); grips(p, r.tt, dt * (speed ? 1 : 0)); }
  for (const p of G.people) if (!p.away && p._r?.prop && LEVEL[p._r.propName]) { const q = p._r.prop; q.parent.updateWorldMatrix(true, false); q.parent.matrixWorld.decompose(_v1, _q1, _v2); q.quaternion.copy(_q1.invert()).multiply(_q2.setFromAxisAngle(_v2.set(0, 1, 0), p._r.g.rotation.y)); }
  for (const o of L.objs) { if (o._m.userData.screen) { const s = o._m.userData.screen, on = G.t - (o.on ?? -99) < .6; s.material = on ? tvOn : tvOff; if (on) tvAny = 1; } if (o.fire) { const [x, z] = center(o); for (let i = 0; i < 2; i++) burst(x + rnd(-.3, .3), .8 + rnd(.3), z + rnd(-.3, .3), 1, ['#ff7a2a', '#ffc04a', '#ff4d1a'], { v: .25, up: 1.8, g: -.5, size: .26, glow: 3.5, life: .55 }); if (chance(.3)) burst(x, 1.6, z, 1, ['#333333'], { v: .3, up: 1.2, g: -.3, size: .4, glow: .2, life: 1.6 }); } if (o.broken && speed && chance(dt * 1.2)) { const [x, z] = center(o); burst(x, .9, z, 2, ['#777777'], { v: .1, up: .6, g: -.1, size: .16, glow: .25, life: 1.3 }); } }
  petSync(dt, t);
  for (const d of doorLeaves) { const near = petDoor(d) || G.people.some(p => !p.away && Math.hypot(p.x - d.x, p.z - d.z) < 1.05); d.a += ((near ? 1.45 : 0) - d.a) * (1 - Math.exp(-dt * 8 * Math.max(1, speed))); d.leaf.rotation.y = d.a; }
  peopleG.sort(); objG.sort(); peopleG.lift(1); showMarker(selP(), t);
}
/** panels that cover much of a small screen push the view up, so that the middle of what can be seen is the middle of the view */
let lift = 0, liftTo = 0; const measureHud = () => { const h = $('#hud').offsetHeight ? innerHeight - $('#ctl').getBoundingClientRect().top : 0; document.body.style.setProperty('--hud', $('#hud').offsetHeight + 'px'); document.body.style.setProperty('--tb', $('#tbar').offsetHeight + 'px'); liftTo = h / 2 * clamp((h / innerHeight - .3) * 10, 0, 1); };
function liftCamera(dt) { lift += (liftTo - lift) * (1 - Math.exp(-dt * 9)); if (lift < 1 || !G) return; const s = lift * 2 * Math.tan(camera.fov * Math.PI / 360) * cam.dist / (innerHeight * Math.sin(Math.max(.3, cam.pitch))); camera.position.x += Math.sin(cam.yaw) * s; camera.position.z += Math.cos(cam.yaw) * s; }
let lastT = 0, tvAny = 0, tvT = 0;
function step(dt, t) {
  U.uTime.value = t; const W = isWinter(); U.uSnow.value += ((W ? 1 : 0) - U.uSnow.value) * Math.min(1, lastSky < 0 ? 1 : dt * 2); if (snowPts) { snowPts.visible = W; snowPts.material.uniforms.uC.value.set(cam.x, 0, cam.z); }
  if (mode === 'cas' && cas) { casFrame(t, dt); develop(); return; }
  if (tmap) { if (G) { townFrame(t, dt); return; } closeMap(); }
  if (G) {
    tickFilm(dt); if (speed && !modal && mode === 'live') { const f = fam(), idle = f.length && f.every(p => p.away || asleep(p)); let m = dt * [0, 1, 4, idle ? 45 : 14][speed] * (film ? film.rate : 1); while (m > 0) { const s = Math.min(m, .2); tick(s); if (!G) break; m -= s; } if (!G) return; if (f.some(p => p._warnT !== p.warned)) f.forEach(p => p._warnT = p.warned); }
    const k = dt * cam.dist * .55; if (keys.has('w') || keys.has('arrowup')) { pan(0, -k); follow = null; } if (keys.has('s') || keys.has('arrowdown')) { pan(0, k); follow = null; } if (keys.has('a') || keys.has('arrowleft')) { pan(-k, 0); follow = null; } if (keys.has('d') || keys.has('arrowright')) { pan(k, 0); follow = null; } if (keys.has('q')) cam.tyaw -= dt * 1.7; if (keys.has('e')) cam.tyaw += dt * 1.7; if (follow) { if (follow.away) follow = null; else { cam.tx = follow.x; cam.tz = wzOf(follow.z); if (showStorey(lvl(footing(follow)[1]))) drawStoreys(); } }
    tvAny = 0; syncView(dt, t); setSky(hour(), W);
  } else { cam.tyaw = .32 + Math.sin(t * .05) * .5; setSky(18.9, W); }
  if (film) filmCamera(dt); if (!film) { updateCamera(dt); liftCamera(dt); } if (tvAny && (tvT -= dt) < 0) { tvT = .09; drawTV(t); } updateLamps(0, dt); updateCars(mode === 'live' || !G ? dt * (speed ? Math.min(3, speed === 1 ? 1 : 2.5) : 0) : 0); updateParticles(dt); renderFrame(); develop(); updateOvers(dt); tickThoughts(dt); updateUI(dt);
}
function loop(now) { requestAnimationFrame(loop); if (!lastT) { lastT = now; return; } const ms = now - lastT; lastT = now; autoQuality(ms); /* before the picture: a change of size empties it */ try { step(Math.min(ms / 1000, .1), now / 1000); sewFaces(); } catch (e) { if (!loop.e || loop.e !== e.message) { loop.e = e.message; console.error(e); } } music(); }

/* ---------- start ---------- */
Object.assign(RESUME, resumers);
try { window.prefs = JSON.parse(store.get('prefs')) || {}; } catch (e) { window.prefs = {}; }
const bar = (id, ic, n, f, lb) => { const b = $(id); b.type = 'button'; b.innerHTML = icon[ic] + (lb ? `<span>${lb}</span>` : ''); b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { audioStart(); snd('click'); f(); }; };
bar('#m-live', 'live', 'Live (F1)', () => setMode('live'), 'Live'); bar('#m-buy', 'buy', 'Buy furniture (F2)', () => setMode('buy'), 'Buy'); bar('#m-build', 'build', 'Build the house (F3)', () => setMode('build'), 'Build'); bar('#m-town', 'town', 'Town: places, homes, goals (T)', () => openMap(), 'Town'); bar('#pfold', 'fold', 'Show or hide the panel', () => fold()); bar('#b-walls', 'cut', 'Change wall view (H)', cycleWalls); bar('#b-left', 'left', 'Turn left (Q)', () => cam.tyaw -= Math.PI / 4); bar('#b-right', 'right', 'Turn right (E)', () => cam.tyaw += Math.PI / 4); bar('#b-photo', 'photo', 'Take a picture (C)', photograph); bar('#b-menu', 'menu', 'Menu (Esc)', menu);
fold(innerHeight < 640 && innerWidth <= 680); { const o = new ResizeObserver(measureHud); o.observe($('#hud')); o.observe($('#tbar')); }
bar('#b-up', 'up', 'One storey up (Page Up)', () => stepStorey(1)); bar('#b-down', 'down', 'One storey down (Page Down)', () => stepStorey(-1));
['Pause (Space)', 'Normal speed (1)', 'Fast (2)', 'Very fast (3)'].forEach((n, i) => { const b = btn(icon[['pause', 'play', 'fast', 'faster'][i]], () => { if (mode !== 'live') { if (!i) return; setMode('live'); } if (i > 1) tipDid('speed'); setSpeed(i); }); b.title = n; b.setAttribute('aria-label', n); $('#speeds').append(b); });
document.addEventListener('pointerdown', e => { if ($('#pie') && !e.target.closest('#pie') && e.target !== canvas3d) closePie(); });
if (window.prefs.gfx != null && window.prefs.gfx !== 'auto') { gfx.auto = false; gfx.q = window.prefs.gfx; }
requestAnimationFrame(() => setTimeout(() => { const T0 = performance.now(), mk = {}, m = n => mk[n] = Math.round(performance.now() - T0); setupTargets(); buildScenery(); m('scenery'); window.onQuality(QUALITY[gfx.q]); toTitle(); m('house'); lastSky = -99; try { step(.016, 1); } catch (e) { console.error(e); } m('first frame'); window.bootTimes = mk; $('#busy').hidden = true; requestAnimationFrame(loop); }, 30));
