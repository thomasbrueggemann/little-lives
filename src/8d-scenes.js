/* ============================================================
   Little films at the big moments, and the player's camera

   playFilm(kind, people, {key}) may be called from anywhere, at any time. It
   only makes a note; the film starts when the player is neither building nor
   in the middle of a click, or not at all when the moment has passed. Every
   film is shown once for the same people (G.films remembers).
   ============================================================ */
let film = null; const filmQ = [], calm = matchMedia('(prefers-reduced-motion:reduce)');
/* A film: ic, cue: its music, rate: how fast the clock runs meanwhile, wait: how many game minutes the moment lasts,
   pose: what the people in it do if they stand around, ok: is it still true?, say: captions, shots.
   A shot: s seconds · of: 0, 1 (one person), 'us' (those in the film), 'all' (everybody near) or 'lot' · h: half the height that is in the picture
   side: seen from the side · f: how far beside the face · up: height angle · go: [zoom at the start, at the end] · turn: how far the camera travels round */
const FILMS = {
  kiss: { ic: '💋', cue: 'love', rate: .45, wait: 1.5, ok: (a, b) => b && !a.kissed.includes(b.id), glow: ['#ff6d8f', '#ffb0c4', '#ffd9e2'],
    say: (a, b) => [`${a.first} and ${b.first}. The street holds its breath.`, `Their first kiss. ${a.first} forgot what the plan was.`, `${a.first} and ${b.first}, and for once nobody talks.`],
    shots: [{ s: 2.6, of: 'us', side: 1, h: .74, up: .1, go: [1.25, .95], turn: .1 }, { s: 2.6, of: 'us', side: -1, h: .34, up: .04, go: [1, .84], turn: -.16 }, { s: 2.6, of: 'us', side: 1, h: 1.5, up: .3, go: [.9, 1.35], turn: .3 }] },
  engage: { ic: '💍', cue: 'love', rate: .6, wait: 2, glow: ['#ffe28a', '#ffffff', '#ff9db2'],
    say: (a, b) => [`${a.first} practised this in front of the mirror all week.`, `One knee, one ring, one answer. ${b.first} said yes.`, `${b.first} said yes before the question was over.`],
    shots: [{ s: 2.4, of: 'us', side: 1, h: 1.2, up: .08, go: [1.12, .98], turn: .12 }, { s: 2, of: 0, f: .5, h: .26, up: -.12, go: [1.05, .92] }, { s: 2.2, of: 1, f: -.45, h: .26, up: .05, go: [1.08, .9] }, { s: 2.2, of: 'us', side: -1, h: 1.1, up: .22, go: [.95, 1.25], turn: -.24 }] },
  marry: { ic: '💒', cue: 'wedding', rate: .8, wait: 3, glow: ['#ffffff', '#ffd9e2', '#f5d35e'],
    say: (a, b) => [`${a.first} and ${b.first}, for better, for worse and for the washing-up.`, `Married. Somebody is crying, and somebody is already looking for the cake.`, `${a.first} and ${b.first} promise to share everything except the last biscuit.`],
    shots: [{ s: 2.6, of: 'us', side: 1, h: 1.7, up: .42, go: [1.3, 1], turn: .3 }, { s: 2.8, of: 'us', side: 1, h: .4, up: .05, go: [1.05, .86], turn: .12 }, { s: 2.2, of: 'all', h: .9, up: .12, go: [1.05, .95], turn: .1 }, { s: 3, of: 'us', side: -1, h: 1.3, up: .16, go: [.9, 1.5], turn: -.35 }] },
  birth: { ic: '👶', cue: 'tender', rate: .3, wait: 90, ok: a => a.age === 'baby', ready: l => l.every(inPlace),
    say: (a, b) => b ? [`${a.first} and ${b.first}. There are two of them. Somebody counts again.`] : [`${a.first} has arrived, with very small hands and very loud opinions.`, `Hello, ${a.first}. Nobody here will sleep again, and nobody minds.`, `${a.first}. Two minutes old and already in charge.`],
    shots: [{ s: 3, of: 'arms', f: .4, h: .5, up: .16, go: [1.3, 1.02], turn: .14 }, { s: 2.4, of: 0, f: .5, h: .21, up: .62, go: [1.1, .94], turn: .12, held: 1 }, { s: 2.2, of: 1, f: -.5, h: .21, up: .62, go: [1.1, .94], turn: -.12, held: 1 }, { s: 2.4, of: 'arms', f: -.85, h: .4, up: .08, go: [1.08, .97], turn: -.1 }, { s: 3.2, of: 'home', f: .1, h: .86, up: .14, go: [.95, 1.2], turn: .16 },
      { s: 3, of: 0, h: .5, up: .95, go: [1.7, 1], turn: .25, lie: 1 }, { s: 2.2, of: 'kin', f: .4, h: .28, up: .04, go: [1.1, .92] }, { s: 2.6, of: 0, h: .34, up: .72, go: [1, .9], turn: -.2, lie: 1 }] }, // the last three only if there are no arms at all
  birthday: { ic: '🎂', cue: 'joy', rate: .12, wait: 30, pose: 'cheer', ok: (a, b, o) => a.age === o.age, glow: ['#ffe28a', '#ffffff', '#e8604c', '#6bbf73', '#4aa3d8'],
    say: (a, b, o) => ({
      toddler: [`${a.first} can walk now. Lift everything you love by one metre.`, `${a.first} is a toddler, and the crayons know it.`], child: [`${a.first} is a child now. The questions start tomorrow, at six.`, `Lost: one tooth. Found: ${a.first}, suddenly this tall.`],
      teen: [`${a.first} is a teenager. The door you just heard is the first of many.`, `Overnight, ${a.first} knows everything. It will pass.`], adult: [`${a.first} is grown up. It says so on the paper, at least.`, `${a.first} is an adult now, and has read exactly none of the instructions.`],
      elder: [`${a.first} is an elder now, and has earned every line of it.`, `${a.first} may now say “in my day”, and mean it.`] }[a.age] || ['Happy birthday!']),
    shots: [{ s: 2.2, of: 0, f: .35, h: .27, up: .04, go: [1.25, .92] }, { s: 2.6, of: 0, f: -.5, h: 1.08, body: 1, up: .06, go: [1.05, .95], turn: .7 }, { s: 2.4, of: 'all', h: 1.2, up: .24, go: [.95, 1.2], turn: .16 }] },
  promo: { ic: '📈', cue: 'joy', rate: .15, wait: 20, pose: 'cheer', glow: ['#ffe28a', '#ffffff', '#9fe0ff'],
    say: (a, b, o) => [`${o.job}! ${a.first} will mention it once or twice. An hour.`, `${a.first} is ${o.job} now. New card, same coffee.`, `They call ${a.first} ${o.job}. The chair spins, too.`],
    shots: [{ s: 2.6, of: 0, f: .45, h: 1.02, body: 1, up: -.02, go: [1.15, .92], turn: .22 }, { s: 2.2, of: 0, f: -.3, h: .26, up: .03, go: [1.06, .92] }, { s: 2, of: 0, f: .6, h: 1.7, body: 1, up: .32, go: [.9, 1.3], turn: .3 }] },
  trip: { ic: '🚗', cue: 'home', rate: .8, wait: 20,
    say: (a, b, o) => ({ park: ['Linden Park. The ducks run the place, everybody else is a guest.'], cafe: ['The Copper Spoon. The soup is hot, the gossip is hotter.'], market: ['Halfpenny Market, where nobody has ever bought only what was on the list.'], library: ['The Paper Lantern. Please think quietly.'], gym: ['Stretch & Splash. Everybody starts on Monday.'], club: ['The Velvet Radish. Whatever happens, it was the music.'] }[o.pl] || [twSay('film-' + o.pl) || `${PLACES[o.pl].n}. Somewhere new, for once.`]),
    shots: [{ s: 3.2, of: 'lot', h: 7.5, up: .4, go: [1.15, .92], turn: .3, walls: 'up' }, { s: 2.8, of: 'us', f: .4, h: 1.15, body: 1, up: .1, go: [1.15, 1], turn: .16 }] },
  movein: { ic: '🏡', cue: 'home', rate: .06, wait: 60, pose: 'wave',
    say: (a, b, o) => o.empty ? [`The ${G.fam} family owns a lawn, a mailbox and a great deal of optimism.`, `Day one. The ${G.fam} family has everything it needs, apart from a house.`] : [`The ${G.fam} family, day one. Nothing is broken yet.`, `The ${G.fam} family has moved in. The neighbours are behind their curtains, counting boxes.`],
    shots: [{ s: 3.4, of: 'lot', h: 4.6, up: .16, go: [1.35, 1], turn: .35, walls: 'roof', yaw: .35 }, { s: 2.8, of: 'us', f: .3, h: 1.12, body: 1, up: .08, go: [1.12, .98], turn: .18 }, { s: 1.5, of: 0, f: .35, h: .27, up: .03, go: [1.06, .96] }, { s: 1.5, of: 1, f: -.35, h: .27, up: .03, go: [1.06, .96] }, { s: 1.5, of: 2, f: .35, h: .27, up: .03, go: [1.06, .96] }] },
  join: { ic: '📦', cue: 'home', rate: .4, wait: 45, ready: l => !l[1] || l[1].away || l.some(p => /hug/.test(p._mv?.k || p._pose)),
    say: (a, b, o) => o.adopt ? [`${a.first} counts the doors in the hall. On one of them it says “${a.first}”.`] : [`${a.first} brought two boxes and one strong opinion about curtains.`, `One more toothbrush in the glass: ${a.first} lives here now.`], shots: [{ s: 3, of: 'us', side: 1, h: .8, up: .1, go: [1.2, .98], turn: .16, two: 1 }, { s: 2.6, of: 0, f: .4, h: 1.05, body: 1, up: .1, go: [1.15, .96], turn: .25 }, { s: 2.2, of: 0, f: -.35, h: .27, up: .03, go: [1.06, .92] }] },
  death: { ic: '🕯️', cue: 'last', rate: .35, wait: 30, ok: a => !G.people.includes(a),
    say: a => [`${a.first} ${a.last}. The house will be quieter, and that is the trouble with it.`, `Somebody has to feed the plants now. ${a.first} always did.`, `${a.first} went ahead. The kettle is still warm.`],
    shots: [{ s: 3.4, of: 'at', h: .8, up: .34, go: [1.5, 1], turn: .3 }, { s: 2.6, of: 'near', f: .45, h: .28, up: .02, go: [1.08, .94] }, { s: 3.2, of: 'at', h: 2.4, up: .62, go: [.8, 1.7], turn: .3 }] },
};
/** asks for a film. l: the people in it, who matters most first · o.key: what makes this one different from others with the same people */
function playFilm(k, l, o = {}) {
  const F = FILMS[k]; l = l.filter(Boolean); if (!F || !G || G.opts.film === false || mode !== 'live' || !l.length || !l.some(p => p.hh)) return; const key = k + ':' + (o.key ?? l.map(p => p.id).sort((a, b) => a - b).join('-')); if (G.films?.[key] || film?.key === key || filmQ.some(q => q.key === key) || F.ok && k !== 'death' && !F.ok(l[0], l[1], o)) return;
  const tw = k === 'birth' && filmQ.find(q => q.k === k && q.t === G.t); if (tw) { tw.l.push(l[0]); return; } // twins are in one film
  if (filmQ.length > 2) filmQ.shift(); filmQ.push({ k, l, o, key, t: G.t, at: [l[0].x, l[0].z] });
}
/** is the player busy with something the camera must not take away? */
const handsFull = () => modal || mode !== 'live' || !!tool || !!down || ptr.size || keys.size || !!$('#pie') || document.hidden || !$('#busy').hidden || performance.now() - (handsFull.t || 0) < 700 || L.objs.some(o => o.fire) || G.calls.some(c => c.k === 'burglar' && c.st);
for (const e of ['pointerdown', 'pointerup', 'wheel', 'keydown']) addEventListener(e, () => handsFull.t = performance.now(), { capture: true, passive: true });
/** called every frame before the clock moves on */
function tickFilm(dt) {
  if (film) { if (modal || mode !== 'live' || !speed || document.hidden) endFilm(); return; } const q = filmQ[0]; if (!q || q.l[0]._dying && G?.people.includes(q.l[0])) return; const F = FILMS[q.k]; // or somebody is still pleading for them
  if (!G || mode === 'title' || G.t - q.t > F.wait || G.opts.film === false || F.ok && q.k !== 'kiss' && !F.ok(q.l[0], q.l[1], q.o) || q.k !== 'death' && q.l[0].away) { filmQ.shift(); return; } if (handsFull() || !speed || F.ready && G.t - q.t < 40 && !F.ready(q.l)) return; filmQ.shift(); startFilm(q);
}
/* ---------- a newborn belongs in somebody's arms, and the others come and stand beside them ---------- */
const inFilm = k => film?.l.includes(k) || filmQ.some(q => q.l.includes(k)), armsOf = q => G.people.find(b => b._carried === q || b._arms === q), twin = b => [film, ...filmQ].some(q => q?.k === 'birth' && q.l.length > 1 && q.l.includes(b));
/** the child is in the arms, whoever holds it stands still, and the family has arrived (or takes too long) */
const inPlace = k => { const h = k._arms; if (!h) return true; const S = h._stage; if (!S && twin(k) && fam().some(q => q !== h && q._stage && inFilm(q._stage.b) && G.t - q._stage.t > 10)) return true; /* the way to the second one is blocked */ return !!S && k._carried === h && !h._v?.path?.length && (G.t - S.t > 14 || G.t - S.t > 1.2 && S.who.every(q => q._at === h || q.away || !fam().includes(q))); };
/** where the camera has room in front of p: the way to look, and the cells on both sides for the others */
function stageFor(p, b) {
  const was = seen, yaw = cam.yaw, walls = wallMode, [x, z] = cellOf(p), o = { f: [p.x, 1.2 * p._r.P.q + lvl(p.z) * FLOORH, wzOf(p.z)] }, busy = taken(p); seen = lvl(p.z); wallMode = 'cut'; let best = null;
  const ok = (a, b) => walkable(x + a, z + b) && (a && b ? roomAt(x, z) === roomAt(x + a, z + b) : canStep(x, z, a, b)) && !busy.has(pi(x + a, z + b));
  for (let i = 0; i < 8; i++) { const f = p.face + i * Math.PI / 4, u = Math.round(Math.sin(f)), v = Math.round(Math.cos(f)), side = [[v, -u], [-v, u]].filter(c => (c[0] || c[1]) && !(c[0] && c[1]) && ok(...c)); let n = side.length ? i * .04 : 1.4 + i * .04; if (twin(b) && (u && v || !ok(v, -u))) n += .8; /* a second one lies the same way round, on this side */ for (const [d, h] of [[2.6, .4], [4.4, .8]]) for (const t of [-.2, .4]) { cam.yaw = f + .15; const c = [o.f[0] + Math.sin(f + t) * d, o.f[1] + h, o.f[2] + Math.cos(f + t) * d]; n += inTheWay(c, o.f, fam()) * .5; } if (!best || n < best.n) best = { n, f, side: [...side, ...[[v - u, -u - v], [-v - u, u - v]].map(c => c.map(Math.sign)).filter(c => ok(...c) && !side.some(s => s[0] === c[0] && s[1] === c[1]))].map(c => [x + c[0], z + c[1]]), low: [[u + v, v - u]].map(c => c.map(Math.sign)).filter(c => ok(...c)).map(c => [x + c[0], z + c[1]]) }; } // beside them first, then a little behind; a child stands in front
  seen = was; cam.yaw = yaw; wallMode = walls; best.t = G.t; best.who = []; return best;
}
/** holds the newborn as long as its film waits or runs */
function* inArms(p, b) {
  b._arms = null; if (!inFilm(b)) return; b._arms = p; if (p._on) release(p); const o = twin(b) && G.people.find(q => q !== p && armsOf(q) && inFilm(armsOf(q))), i = q => (b.parents.indexOf(q.id) + 9) % 9; if (o && i(o) < i(p)) for (let w = 0; !o._stage && w < 12 && inFilm(b); w += yield) pose(p, 'hold'); // with twins the first one chooses the place
  const h = G.people.find(q => q !== p && q._stage && q._stage.b !== b && inFilm(q._stage.b)), d = h?._stage.side[0]; let s = !(d && (yield* goto(p, [d])) && h._stage) && stageFor(p, b); if (!s) { s = { f: angTo(p, h.x + Math.sin(h.face) * 1.6, h.z + Math.cos(h.face) * 1.6), side: h._stage.side.slice(2), low: h._stage.low }; } else if (s.n > (fam().some(q => q._cur?.a.at === b || q._q.some(a => a.at === b)) ? .9 : 1.7)) { const c = roomyCell(p); if (c && roomAt(...c) === roomAt(...cellOf(p)) && lvl(c[1]) === lvl(p.z) && (yield* goto(p, [c]))) s = stageFor(p, b); }
  s.t = G.t; s.b = b; s.who = fam().filter(q => q._cur?.a.at === b || q._q.some(a => a.at === b)); p._stage = s; p.face = s.f; try { yield* wait(p, 95, { pose: 'hold', r: { social: 1 }, until: () => !inFilm(b) }); } finally { p._stage = b._arms = null; }
}
/** comes, looks and stays for a while */
const lookOn = (h, b, i) => ({ n: 'Celebrate', ic: '🎉', at: b, auto: true, gen: function* (q) {
  for (let w = 0; !h._stage && w < 25 && inFilm(b); w += yield) if (!q._on) pose(q, 'idle'); const s = h._stage; if (!s) return; const c = q.age === 'child' && !twin(b) && s.low.find(c => !taken(q).has(pi(...c))) || s.side[i + !!twin(b)] || !twin(b) && s.side[0], g = c && !taken(q).has(pi(...c)) ? [c] : around(h).filter(c => !twin(b) || !s.side[0] || c[0] !== s.side[0][0] || c[1] !== s.side[0][1]); if (!g.length || !(yield* goto(q, g))) return; if (h._stage !== s) return;
  const d = dist(q, h) || 1, k = clamp((d - (q.age === 'child' ? .85 : .5)) / d, 0, 1), back = [q.x, q.z]; q.x += (h.x - q.x) * k; q.z += (h.z - q.z) * k; q._nudge = 1; q.face = angTo(q, h.x + Math.sin(h.face) * .5, h.z + Math.cos(h.face) * .5); q._at = h; bubble(q, '🥰');
  try { yield* wait(q, 95, { pose: 'listen', r: { social: 1 }, until: () => !inFilm(b) }); } finally { q._at = null; q._nudge = 0; [q.x, q.z] = back; }
} });
/** the mother, the other parent, or whoever is big and at home takes the child, and the others come */
function welcomeBaby(k) {
  const here = q => q && q !== k && q.hh && !q.away && !q._dying && !little(q), p = [...new Set([...k.parents.map(byId), ...fam().filter(grown), ...fam().filter(q => q.age === 'teen')])].find(q => here(q) && !armsOf(q)); if (!p) return;
  const go = q => { if (q._cur?.a.key === 'labour') return; if (q._hold) stopAll(q._hold); stopAll(q); }; k._arms = p; go(p); if (!p._on && !k._on && lvl(p.z) === lvl(k.z) && dist(p, k) < (twin(k) && roomAt(...cellOf(p)) === roomAt(...cellOf(k)) ? 2.7 : 1.7)) k._carried = p; enqueue(p, careAct(L.objs.some(o => isA(o, 'crib') && freeSlot(k, o) >= 0) ? 'tuck' : 'cuddle', k), 1);
  if (G.opts.film !== false) fam().filter(q => here(q) && !armsOf(q) && lvl(q.z) === lvl(p.z) && (k.parents.includes(q.id) || !asleep(q) && !['pee', 'shower', 'bath'].includes(q._cur?.a.key))).sort((a, b) => k.parents.includes(b.id) - k.parents.includes(a.id) || dist(a, p) - dist(b, p)).slice(0, 3).forEach((q, i) => { go(q); enqueue(q, lookOn(p, k, i), 1); });
}
const filmBox = el('div', '', '<div class="fbar"><button type="button">Skip</button></div><div class="fbar"><i></i><p aria-live="polite"></p><span></span></div>'); filmBox.id = 'film'; filmBox.hidden = true; $('#toasts').before(filmBox);
function startFilm(q) {
  const F = FILMS[q.k], l = q.l.filter(p => !p.away && G.people.includes(p)), sd = q.k === 'death'; (G.films || (G.films = {}))[q.key] = 1;
  const near = G.people.filter(p => !p.away && p._r && !q.l.includes(p) && !p.svc && Math.hypot(p.x - q.at[0], p.z - q.at[1]) < 9 && (sd || !asleep(p))).sort((a, b) => dist(a, { x: q.at[0], z: q.at[1] }) - dist(b, { x: q.at[0], z: q.at[1] })), kin = near.filter(p => q.l[0].parents.includes(p.id)); if (!kin.length) kin.push(...near.filter(p => p.hh)); const arms = q.k === 'birth' && q.l[0]._carried;
  const us = l.filter(p => p === l[0] || p._r && l[0]._r && Math.hypot(p.x - l[0].x, p.z - l[0].z) < 3.2), who = of => typeof of === 'number' ? l[of] && [l[of]] : of === 'us' ? us : of === 'all' ? near.length ? [...l, ...near.slice(0, 4)] : null : of === 'kin' ? kin.length ? [kin[0]] : null : of === 'near' ? near.length ? [near.find(big) || near[0]] : null : of === 'arms' || of === 'home' ? arms && (of === 'arms' ? [arms] : [arms, ...G.people.filter(p => p !== arms && !p.away && p._r && !little(p) && (p._at === arms || p._stage && dist(p, arms) < 2.6))]) : [];
  const shots = F.shots.map(s => ({ ...s, l: who(s.of) })).filter(s => s.l && !(s.two && s.l.length < 2) && !(arms && (s.lie || s.of === 'kin')) && !(s.held && !s.l[0]._carried) && (s.l.length || ['lot', 'at'].includes(s.of))); if (!shots.length) return;
  film = { ...q, F, l, shots, i: -1, t: 0, all: 0, len: shots.reduce((s, x) => s + x.s, 0), rate: F.rate, speed, wall: wallMode, lv: seen, back: ['x', 'z', 'yaw', 'pitch', 'dist'].map(k => cam[k]), fov: camera.fov, look: null, foc: document.activeElement };
  closePie(); $('#splash')?.remove(); speed = 1; document.body.classList.add('filming'); const say = F.say(q.l[0], q.l[1], q.o); filmBox.querySelector('i').textContent = F.ic; const p = filmBox.querySelector('p'); p.textContent = pick(say); film.say = p.textContent; filmBox.hidden = false; filmBox.querySelector('span').style.animationDuration = film.len + 's'; filmSong(F.cue); for (const n of $('#toasts').children) clearTimeout(n._end); nextShot();
}
/** how much stands between a camera at c and what it looks at? */
function inTheWay(c, f, l) {
  const d = v3.set(f[0] - c[0], f[1] - c[1], f[2] - c[2]).length(), Y = seen * FLOORH, oz = seen * STOREY; let n = 0; ray.ray.origin.set(...c); ray.ray.direction.copy(v3).divideScalar(d); const hit = (x0, y0, z0, x1, y1, z1) => { bx3.min.set(x0, y0 + Y, z0 - oz); bx3.max.set(x1, y1 + Y, z1 - oz); const q = bx3.containsPoint(ray.ray.origin) ? 0 : ray.ray.intersectBox(bx3, v3)?.distanceTo(ray.ray.origin); return q != null && q < d - .3; };
  for (const o of L.objs) { const D = OBJ[o.type]; if (D.layer && D.layer !== 'win' || !o._m || lvl(o.z) !== seen) continue; if (D.layer) { if (wallIsLow(backEdge(o))) continue; const r = o.r & 3, x = o.x + (r === 3 ? .7 : 0), z = o.z + (r === 2 ? .7 : 0); if (hit(x, .3, z, x + (r & 1 ? .3 : 1), 2.4, z + (r & 1 ? 1 : .3))) n += 2; continue; } const [w, dd] = foot(o); if (hit(o.x + .05, 0, o.z + .05, o.x + w - .05, (o._h || 1) + (o.y || 0), o.z + dd - .05)) n += 2; }
  for (const p of G.people) { if (p.away || !p._r || l.includes(p)) continue; const g = p._r.g.position; if (lvl(g.z) === seen && hit(g.x - .25, 0, g.z - .25, g.x + .25, p._r.y + p._r.P.tall, g.z + .25)) n += 2; }
  let px = Math.floor(c[0]), pz = Math.floor(c[2] + oz); for (let i = 1; i <= 40; i++) { const x = Math.floor(lerp(c[0], f[0], i / 40)), z = Math.floor(lerp(c[2], f[2], i / 40) + oz); if (x === px && z === pz) continue; for (const k of x !== px && z !== pz ? [edgeTo(px, pz, x - px, 0), edgeTo(px, pz, 0, z - pz)] : [edgeTo(px, pz, x - px, z - pz)]) if (L.walls[k] && lerp(c[1], f[1], i / 40) < Y + WALLH) n += wallIsLow(k) ? .15 : 3; px = x; pz = z; } return n;
}
/** where a shot looks, and how much has to fit */
const headAt = p => { const r = p._r; r.b.head.updateWorldMatrix(true, false); return new THREE.Vector3(0, .05 * r.P.hs, 0).applyMatrix4(r.b.head.matrixWorld); };
function subject(s) {
  if (s.of === 'lot') { let x0 = 99, x1 = -99, z0 = 99, z1 = -99; for (let z = 0; z < LD; z++) for (let x = 0; x < LW; x++) if (roomOf[idx(x, z)] || L.floor[idx(x, z)]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); z0 = Math.min(z0, z); z1 = Math.max(z1, z + 1); } if (x1 < x0 || rooms.length < 2 && !G.out) [x0, x1, z0, z1] = [7, 19, 8, 20]; return { f: [(x0 + x1) / 2, 1.3 + topLvl() * 1.3, (z0 + z1) / 2], w: (x1 - x0) / 2 * (.8 + topLvl() * .12) }; }
  if (s.of === 'at') return { f: [film.at[0], .55 + wyOf(film.at[1]), wzOf(film.at[1])], w: 0 }; const l = s.l.filter(p => p._r && !p.away); if (!l.length) return null; const H = l.map(headAt), n = l.length, m = [0, 1, 2].map(i => H.reduce((a, h) => a + h.getComponent(i), 0) / n);
  if (s.of === 'arms') { const h = H[0], c = headAt(film.l[0]); return { f: s.h > .45 ? [h.x, h.y - .2, h.z] : [lerp(h.x, c.x, .4), lerp(h.y, c.y, .42), lerp(h.z, c.z, .4)], w: 0, k: l[0]._r.P.tall / 1.66 }; }
  if (s.body) { const y = l.reduce((a, p) => a + p._r.P.tall, 0) / n; return { f: [m[0], wyOf(l[0].z) + y * .62, m[2]], w: Math.max(0, ...H.map(h => Math.hypot(h.x - m[0], h.z - m[2]))) + (n > 1 ? .35 : 0), k: Math.max(...l.map(p => p._r.P.tall)) / 1.66 }; }
  return { f: s.h > .7 && !s.lie ? [m[0], m[1] - s.h * .36, m[2]] : m, w: n > 1 ? Math.max(...H.map(h => Math.hypot(h.x - m[0], h.z - m[2]))) + .22 : 0, k: s.h < .4 ? lerp(1, l[0]._r.P.hs, .6) : 1 };
}
const farOff = (s, q, z = 1) => { const t = Math.tan(camera.fov * Math.PI / 360); return Math.min(Math.max(s.h * (q.k || 1) / t, q.w / (t * camera.aspect), .72), s.of === 'lot' ? 19 : 99) * z; };
function nextShot() {
  const s = film.s = film.shots[++film.i]; if (!s) { endFilm(); return; } film.t = 0; camera.fov = s.h > 3 ? innerWidth < innerHeight ? 56 : 34 : 26; camera.updateProjectionMatrix(); const W = s.walls && rooms.length > 1 ? s.walls : 'cut'; showStorey(s.of === 'lot' ? 0 : lvl(s.l[0] ? footing(s.l[0])[1] : film.at[1])); if (W !== wallMode) setWallMode(W); peopleG.updateMatrixWorld(true); const q = subject(s); if (!q) { nextShot(); return; }
  let base = [0]; const l = s.l, a = l[0]; if (s.of === 'lot') base = [s.yaw ?? .6]; else if (s.of === 'at') base = [.5, -.5, 1.4, -1.4, 2.4, 3.1]; else if (s.held) base = [s.f, -s.f, s.f * 1.8, -s.f * 1.8].map(d => a._carried ? a._carried._f + d : a._f + d); else if (s.lie) base = [a._f + .3, a._f - .5, a._f + 1.2, a._f - 1.2]; else if (s.side && l[1]) { const b = l[1]._r.g.position, c = a._r.g.position, y = Math.atan2(b.x - c.x, b.z - c.z) + Math.PI / 2 * s.side; base = [0, .35, -.35, Math.PI, Math.PI + .35, Math.PI - .35, .8, -.8].map(d => y + d); }
  else { const y = l.length > 1 && s.of !== 'home' ? Math.atan2(l.reduce((n, p) => n + Math.sin(p._f), 0), l.reduce((n, p) => n + Math.cos(p._f), 0)) : a._f; base = [s.f ?? .3, -(s.f ?? .3), (s.f || .3) * 2, -(s.f || .3) * 2, 1.3, -1.3, 2.2, -2.2, 3.1].map(d => y + d); }
  const old = cam.yaw; let best = null, bn = 1e9; const tn = calm.matches ? 0 : s.turn || 0, mine = p => [p, p._carried, armsOf(p)], seenToo = s.of === 'all' && l.length > 1 ? l : film.k !== 'birth' || s.lie || !a ? 0 : s.held ? [a] : [...new Set([...l, armsOf(a) || film.l[0]])]; base.forEach((y, i) => { let n = i * .22; cam.yaw = y + tn / 2; // the walls stay as they are in the middle of the shot, and the camera travels
    if (s.of !== 'lot') for (const e of tn ? [-.15, .35, .85] : [.35]) { const c = eyeAt(s, q, y + tn * e, farOff(s, q, calm.matches ? 1 : lerp(...(s.go || [1, 1]), e + .15))); n += (seenToo ? seenToo.reduce((n, p) => n + inTheWay(c, headAt(p).toArray(), mine(p)) * (p.age === 'baby' ? 1.5 : 1), 0) / seenToo.length : l.length > 1 ? inTheWay(c, q.f, l) * .5 + l.reduce((n, p) => n + inTheWay(c, headAt(p).toArray(), l), 0) / l.length : inTheWay(c, q.f, l)) / (tn ? 3 : 1); }
    if (n < bn) { bn = n; best = y; } }); cam.yaw = old; film.yaw = best; film.look = null;
  const mid = best + (calm.matches ? 0 : (s.turn || 0) / 2); cam.yaw = mid; camSig = viewSig().join(); if (wallMode === 'cut') rebuildWalls(); if (film.i) filmBox.classList.toggle('odd', film.i % 2 === 1);
  if (film.F.glow && s.of !== 'lot') burst(q.f[0], q.f[1] + .2, q.f[2], film.i ? 14 : 34, film.F.glow, { v: .7, up: 1, g: .3, size: s.h < .5 ? .018 : .05, w: 4, glow: 1.4, life: 2.4 });
}
const eyeAt = (s, q, yaw, d) => { const up = s.up || 0, h = Math.cos(up) * d; return [q.f[0] + Math.sin(yaw) * h, Math.max(seen * FLOORH + .18, q.f[1] + Math.sin(up) * d), q.f[2] + Math.cos(yaw) * h]; };
/** takes the place of the player's camera for one frame */
function filmCamera(dt) {
  const s = film.s; film.t += dt; film.all += dt; tickSong(); if (film.t >= s.s) { nextShot(); if (!film) return; return filmCamera(0); } const q = subject(s); if (!q) { nextShot(); return; }
  if (!film.look) film.look = q; else for (let i = 0; i < 3; i++) film.look.f[i] += (q.f[i] - film.look.f[i]) * (1 - Math.exp(-dt * 5)); film.look.w = q.w; film.look.k = q.k;
  const u = calm.matches ? .5 : film.t / s.s, e = u * u * (3 - 2 * u) * .5 + u * .5, z = calm.matches ? 1 : lerp(...(s.go || [1, 1]), e), yaw = film.yaw + (calm.matches ? 0 : (s.turn || 0) * (e - .15)), d = farOff(s, q, z), c = eyeAt(s, film.look, yaw, d);
  camera.position.set(...c); camera.lookAt(...film.look.f); cam.x = film.look.f[0]; cam.z = film.look.f[2]; cam.yaw = yaw; cam.dist = Math.max(4, d); cam.pitch = Math.max(.1, s.up || 0);
}
/** those who stand about in a film show how they feel */
const filmPose = p => film?.F.pose && film.l.includes(p) && p._show === 'idle' && p.age !== 'baby' ? film.F.pose : p._show;
function endFilm() {
  const f = film; if (!f) return; film = null; filmBox.hidden = true; document.body.classList.remove('filming'); ['x', 'z', 'yaw', 'pitch', 'dist'].forEach((k, i) => cam[k] = f.back[i]); camera.fov = f.fov; camera.updateProjectionMatrix(); showStorey(f.lv); if (mode === 'live' && wallMode !== f.wall) setWallMode(f.wall); camSig = ''; if (speed) speed = f.speed; hushSong(); const l = [...$('#toasts').children].reverse(), c = l.find(n => n._cue?.[1]) || l.find(n => n._cue); if (c) cue(...c._cue); l.forEach((n, i) => { n._cue = null; n._end = setTimeout(n._go, 7000 + i * 600); }); f.foc?.isConnected && f.foc.focus?.({ preventScroll: true });
}
filmBox.addEventListener('click', () => { snd('back'); endFilm(); });
addEventListener('keydown', e => { if (!film || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && e.key !== 'Shift') { snd('back'); endFilm(); } }, true);

/* ---------- film music: short cues for the same band. C major for joy, C minor for goodbyes, like all the jingles ---------- */
const roll = (l, t, gap = .06) => l.map((m, i) => [m, t + i * gap]), long = (l, t, d) => l.map(m => [m, t, d]);
const CUE = {
  love: { piano: [...roll([48, 55, 64, 71], 0, .16), ...roll([57, 60, 64, 67], 1.9, .16), ...roll([53, 57, 64, 69], 3.8, .16), ...roll([55, 60, 62, 69], 5.4, .13), ...roll([48, 60, 64, 67, 72, 76, 79, 84], 7, .09)], pad: [...long([60, 64, 71], 0, 1.9), ...long([57, 64, 67], 1.9, 1.9), ...long([60, 65, 69], 3.8, 1.6), ...long([55, 62, 65], 5.4, 1.6), ...long([60, 64, 67], 7, 2.4)], flute: [[79, .5, 1.3], [76, 1.9, .5], [79, 2.4, .5], [84, 2.9, .9], [81, 3.8, 1.1], [83, 4.9, .5], [84, 5.4, .8], [86, 6.2, .7], [88, 7, 2]], bass: [[36, 0, 1.8], [45, 1.9, 1.8], [41, 3.8, 1.5], [43, 5.4, 1.5], [36, 7, 2]] },
  wedding: { piano: [...roll([48, 55, 64, 72], 0, .1), ...roll([53, 57, 65, 72], 1.6, .1), ...roll([52, 60, 67, 72], 3.2, .1), ...roll([53, 57, 65, 74], 4.8, .1), ...roll([55, 62, 65, 71], 6.4, .1), ...roll([48, 60, 64, 67, 72, 76, 79, 84], 8, .08)], brass: [...long([60, 64], 3.2, 1.5), ...long([60, 65], 4.8, 1.5), ...long([59, 65], 6.4, 1.5), ...long([60, 64, 67, 72], 8, 2.2)], glock: [[84, 0], [83, .4], [79, .8], [81, 1.6], [77, 2], [72, 2.4], [84, 3.2], [83, 3.6], [79, 4], [86, 4.8], [84, 5.2], [81, 5.6], [83, 6.4], [86, 6.8], [89, 7.2], [88, 8, 1], [91, 8.3, 1], [96, 8.6, 1.4]], bass: [[36, 0, 1.4], [41, 1.6, 1.4], [40, 3.2, 1.4], [41, 4.8, 1.4], [43, 6.4, 1.4], [36, 8, 2]], pad: [...long([60, 64, 67], 0, 1.6), ...long([57, 60, 65], 1.6, 1.6)] },
  tender: { ep: [...roll([48, 60, 64, 67], 0, .2), ...roll([53, 60, 65, 69], 2, .2), ...roll([55, 59, 62, 67], 4, .2), ...roll([48, 60, 64, 67, 72], 6, .16)], glock: [[84, .2, .8], [79, .8, .8], [76, 1.4, .8], [81, 2.2, .8], [77, 2.8, .8], [72, 3.4, .8], [79, 4.2, .8], [83, 4.8, .8], [86, 5.4, .8], [84, 6.2, 1.4], [91, 6.6, 1.4]], flute: [[72, 4, 1.8], [76, 6, 1.8]] },
  joy: { nylon: [...roll([48, 60, 64, 67], 0, .02), ...roll([48, 60, 64, 67], .6, .02), ...roll([53, 60, 65, 69], 1.2, .02), ...roll([53, 60, 65, 69], 1.8, .02), ...roll([55, 62, 65, 71], 2.4, .02), ...roll([55, 62, 65, 71], 3, .02), ...roll([48, 60, 64, 67, 72], 3.6, .03), ...roll([53, 60, 65, 69], 4.8, .02), ...roll([48, 60, 64, 67, 72, 76], 6, .04)], brass: [[67, 0, .25], [72, .3, .25], [76, .6, .5], [77, 1.2, .25], [76, 1.5, .25], [74, 1.8, .5], [71, 2.4, .25], [74, 2.7, .25], [79, 3, .5], [76, 3.6, .9], [81, 4.8, .5], [79, 5.4, .5], ...long([72, 76, 79], 6, 1.3)], marimba: [[84, 3.6], [83, 3.9], [84, 4.2], [88, 4.5], [89, 4.8], [88, 5.1], [86, 5.4], [83, 5.7], [84, 6, .6]], bass: [[36, 0, .5], [43, .6, .5], [41, 1.2, .5], [36, 1.8, .5], [43, 2.4, .5], [47, 3, .5], [36, 3.6, 1], [41, 4.8, 1], [36, 6, 1.4]], shaker: [0, .3, .6, .9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.2, 4.5, 4.8, 5.1, 5.4, 5.7].map((t, i) => [60, t, .1, i % 2 ? .6 : 1]) },
  home: { nylon: [[48, 0], [55, .3], [60, .6], [64, .9], [67, 1.2], [64, 1.5], [45, 1.8], [52, 2.1], [57, 2.4], [60, 2.7], [64, 3], [60, 3.3], [41, 3.6], [53, 3.9], [57, 4.2], [60, 4.5], [65, 4.8], [60, 5.1], [43, 5.4], [55, 5.7], [59, 6], [62, 6.3], [65, 6.6], [67, 6.9], ...roll([48, 60, 64, 67, 72], 7.2, .05)].map(n => [n[0], n[1], n[2] || 1.2, .9]), clar: [[76, .6, .55], [79, 1.2, 1], [77, 2.4, .5], [76, 3, .5], [72, 3.6, 1.1], [74, 4.8, .5], [76, 5.4, .55], [74, 6, 1], [72, 7.2, 1.6]], bass: [[36, 0, 1.6], [45, 1.8, 1.6], [41, 3.6, 1.6], [43, 5.4, 1.6], [36, 7.2, 1.6]], shaker: Array.from({ length: 24 }, (_, i) => [60, i * .3, .1, i % 2 ? .5 : .8]) },
  last: { piano: [...roll([36, 51, 55, 60], 0, .22), ...roll([44, 51, 56, 60], 2.6, .22), ...roll([41, 53, 56, 60], 5.2, .22), ...roll([43, 50, 55, 59], 7, .2), ...roll([36, 48, 55, 60, 63], 8.6, .24)], clar: [[67, .9, 1.5], [63, 2.6, .8], [68, 3.4, 1.6], [65, 5.2, .9], [63, 6.1, .8], [62, 7, 1.4], [60, 8.6, 1.4]], pad: [...long([51, 55, 60], 0, 2.6), ...long([51, 56, 60], 2.6, 2.6), ...long([53, 56, 60], 5.2, 1.8), ...long([55, 59, 62], 7, 1.6), ...long([51, 55, 60], 8.6, 1.6)] },
};
const LOUD = { piano: .34, pad: .3, flute: .4, clar: .34, brass: .2, glock: .15, bass: .4, ep: .4, nylon: .34, marimba: .24, shaker: .16 }; let song = null;
function filmSong(k) { hushSong(); if (!A.c || A.c.state !== 'running' || !A.band) return; const g = A.c.createGain(), t = A.c.currentTime + .12, q = []; g.gain.value = Math.pow(G.opts.music ?? .5, 1.7) * 2.1; g.connect(A.master); g.connect(A.rev); for (const ins in CUE[k]) for (const [m, at, d = 1.2, w = 1] of CUE[k][ins]) q.push([t + at, ins, m, d, w * LOUD[ins]]); q.sort((a, b) => a[0] - b[0]); song = { g, q }; duck(film.len + .5, .12); }
/** the notes are drawn one by one shortly before they sound, or the first film would begin with a jolt */
function tickSong() { if (!song) return; const now = A.c.currentTime, t0 = performance.now(); while (song.q.length && song.q[0][0] < now + 1.2) { const [t, ins, m, d, v] = song.q.shift(); if (t > now) Band.hit(ins, m, t, d, v, song.g); if (performance.now() - t0 > 4) break; } }
function hushSong() { if (!song) return; const s = song; song = null; s.g.gain.setTargetAtTime(0, A.c.currentTime, .25); setTimeout(() => s.g.disconnect(), 2500); duck(.4, .6); }

/* ---------- the player's camera ---------- */
let wantPic = null; // a picture is taken right after the next frame has been drawn: f(canvas)
const develop = () => { if (wantPic) { const f = wantPic; wantPic = null; f(); } };
/** the middle of the screen as a small picture. keep: no wider than the screen shows */
function cutOut(w = 360, h = 270) { const c = document.createElement('canvas'), s = renderer.domElement, k = Math.min(s.width / w, s.height / h), W = w * k, H = h * k; c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, (s.width - W) / 2, (s.height - H) / 2, W, H, 0, 0, w, h); return c; }
/** what is to be seen: whoever is nearest to the middle of the picture, and what they are up to */
function captionFor() {
  const l = present().filter(p => p._r && lvl(p.z) <= topSeen()).map(p => { const h = headAt(p), s = toScreen(h.x, h.y, h.z); return s && [p, Math.hypot(s[0] - innerWidth / 2, (s[1] - innerHeight / 2) * 1.2)]; }).filter(e => e && e[1] < Math.min(innerWidth, innerHeight) * .42).sort((a, b) => a[1] - b[1]).map(e => e[0]), a = l[0], b = l[1], act = a?._cur?.a; if (!a) return pick(L.objs.length > 8 && !G.out ? ['The house, on a good day', 'Nobody there. How suspicious', 'Still life with furniture'] : ['The view from here', 'Weather, mostly']);
  if (asleep(a)) return pick([`${a.first}, very busy`, `Do not wake ${a.first}`]); if (b && (a._hold === b || b._hold === a)) return rel(a, b).s ? pick([`${a.first} and ${b.first}, as usual`, `${a.first} & ${b.first}`]) : a._mad > G.t - 20 ? `${a.first} and ${b.first}, a difference of opinion` : `${a.first} and ${b.first}, deep in conversation`;
  if (l.length > 2) return pick([`${a.first}, ${b.first} and the others`, `Everybody in one picture. A miracle`]); if (b) return `${a.first} and ${b.first}`; return act ? pick([`${a.first}: ${act.n}`, `${a.first}, not posing at all`]) : pick([`${a.first}, not posing at all`, `${a.first}, looking for something to do`]);
}
const shutter = () => { if (!hearing()) return; const t = A.c.currentTime + .01; emit(wave('click'), { t, v: .3, r: 1.9 }); emit(wave('click'), { t: t + .07, v: .24, r: 1.2 }); };
/** C, or the button: a flash, and the picture lands on the table */
function photograph() {
  if (!G || film || tmap || modal || !['live', 'buy', 'build'].includes(mode) || wantPic) return; const text = captionFor(); tipDid('photo'); closePie(); shutter(); const fl = el('div'); fl.id = 'flash'; document.body.append(fl); setTimeout(() => fl.remove(), 500);
  wantPic = () => { const c = cutOut(960, 720), kept = typeof snapAlbum === 'function' && (snapAlbum(text), 1); $('#polaroid')?.remove(); const e = btn('', () => { e.remove(); showPicture(c, text); }); e.id = 'polaroid'; const s = cutOut(360, 270); e.append(s, el('span', '', esc(text))); e.title = kept ? 'It is in the family album. Click to look at it' : 'Click to look at it'; document.body.append(e); setTimeout(() => e.classList.add('gone'), 5200); setTimeout(() => e.remove(), 5700); };
}
function showPicture(c, text) {
  const b = el('div', 'bigpic'); b.append(c, el('p', '', esc(text))); const was = speed; if (mode === 'live') setSpeed(0); const back = () => { if (G && mode === 'live') setSpeed(was); };
  const save = () => { const a = el('a'); a.href = c.toDataURL('image/jpeg', .9); a.download = `Little Lives ${G.fam} ${day() + 1}.jpg`; document.body.append(a); a.click(); a.remove(); back(); }; dialog({ ic: '📷', title: 'A picture for later', body: b, wide: 1, buttons: [['Put it down', back, 'main'], ...(framed ? [] : [['Save to a file', save, 'ghost']])], esc: back });
}
