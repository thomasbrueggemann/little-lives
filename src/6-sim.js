/* ============================================================
   The simulation. One game minute = one real second at speed 1.
   Every activity is a generator: it yields once per tick and
   receives the elapsed game minutes, so it can be cancelled cleanly.
   ============================================================ */
var G = null;
const hour = () => (G.t / 60) % 24, day = () => Math.floor(G.t / 1440), weekday = () => (day() + 5) % 7; // life starts on a Saturday
const hourDark = () => { const h = hour(); return h < 6.3 || h > 19.8; };
const allPeople = () => G ? G.people : [];
const byId = id => G.people.find(p => p.id === id);
const fam = () => G.people.filter(p => p.hh);
const present = () => G.people.filter(p => !p.away);
const isWinter = () => G ? (G.opts.season === 'winter' || (G.opts.season === 'auto' && [11, 0, 1].includes(new Date().getMonth()))) : [11, 0, 1].includes(new Date().getMonth());
const full = p => p.first + ' ' + p.last;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const they = p => p.g === 'f' ? 'she' : 'he', them = p => p.g === 'f' ? 'her' : 'him', their = p => p.g === 'f' ? 'her' : 'his';
const asleep = p => p._pose === 'sleep';

/* ---------- people ---------- */
function randomLook(g, age) {
  const old = age === 'elder';
  return { skin: irnd(0, 6), hair: pick(g === 'f' ? ['bob', 'long', 'ponytail', 'bun', 'braids', 'curly', 'short'] : ['short', 'crop', 'spiky', 'curly', 'short', 'long']), hairc: old ? 7 : irnd(0, 6), eyes: irnd(0, 5), top: pick(g === 'f' ? ['tee', 'long sleeve', 'hoodie', 'dress'] : ['tee', 'long sleeve', 'hoodie']), topc: irnd(0, 9), bottom: pick(g === 'f' ? BOTTOMS : ['trousers', 'shorts']), botc: pick([4, 6, 9, 10, 11]), shoe: pick([0, 9, 10, 11]), fw: rnd(), jaw: g === 'f' ? rnd(.6) : rnd(.35, 1), nose: rnd(), glasses: chance(.15) };
}
const newName = g => { const used = new Set(G.people.map(p => p.first)), l = NAMES[g].filter(n => !used.has(n)); return pick(l.length ? l : NAMES[g]); };
function mkPerson(o) {
  const g = o.g || pick(['f', 'm']), age = o.age || 'adult', pers = {};
  Object.keys(TRAITS).forEach((k, i) => pers[k] = o.pers ? (Array.isArray(o.pers) ? o.pers[i] : o.pers[k]) : irnd(2, 8));
  const lk = Object.keys(LIKES).sort(() => Math.random() - .5), skills = {}; Object.keys(SKILLS).forEach(s => skills[s] = o.skills?.[s] ?? (o.hh ? 0 : age === 'child' ? irnd(0, 2) : irnd(0, 5)));
  const needs = {}; Object.keys(NEEDS).forEach(n => needs[n] = irnd(35, 75));
  return { id: G.nid++, first: o.first || newName(g), last: o.last || pick(LASTS), g, age, days: o.days || 0, hh: !!o.hh, look: { ...randomLook(g, age), ...o.look }, pers, asp: o.asp || (age === 'child' || little({ age }) ? 'growup' : pick(['family', 'romance', 'fortune', 'knowledge', 'popularity', 'pleasure'])), likes: o.likes || [lk[0], lk[1]], dislike: o.dislike || lk[2], needs, skills, rel: {}, job: null, grade: 70, wants: [], fears: [], aspS: 20, aspPts: 0, wantsDone: 0, mem: [], kissed: [], parents: o.parents || [], bio: o.bio || '', x: 13, z: LD + 1, face: 0, away: null, life: irnd(0, 8) };
}
function initRun(p) { p._q = []; p._cur = null; p._pose = 'idle'; p._y = 0; p._idle = 0; p._bad = {}; p._f = p.face || 0; p._on = p._hold = null; p._mood = 50; }
function freshRig(p) { if (p._r) peopleG.remove(p._r.g); p._wear = null; p._r = buildRig(p.look, p.age, p.g); p._r.elder = p.age === 'elder'; p._r.phase = 0; peopleG.add(p._r.g); p._pic = null; }
const rel = (a, b) => a.rel[b.id] || (a.rel[b.id] = { d: 0, l: 0 });
const isFriend = (a, b) => { const r = a.rel[b.id]; return r && (r.d + r.l) / 2 >= 38; };
const friendsOf = p => G.people.filter(q => q !== p && isFriend(p, q));
const kidsOf = p => G.people.filter(q => q.parents.includes(p.id));
const kin = (a, b) => !!(a.rel[b.id]?.kin);
const partnerOf = p => { const id = Object.keys(p.rel).find(k => p.rel[k].s); return id ? byId(+id) : null; };
const canRomance = (a, b) => grown(a) && grown(b) && !kin(a, b);
function chemistry(a, b) { let c = 0; for (const [p, q] of [[a, b], [b, a]]) { for (const k of p.likes) if (LIKES[k]?.[1](q)) c++; if (LIKES[p.dislike]?.[1](q)) c -= 1.5; } return clamp(Math.round(c / 2 + (a.asp === b.asp ? .5 : 0)), -1, 3); }
function changeRel(a, b, d, l) {
  const A = rel(a, b), B = rel(b, a), was = isFriend(a, b), best = A.l >= 70;
  for (const R of [A, B]) { R.d = clamp(R.d + d); R.l = clamp(R.l + l); R.met = 1; }
  for (const [p, q] of [[a, b], [b, a]]) { if (!was && isFriend(p, q)) { ev(p, 'friend', q.id); if (p.hh) remember(p, '🤝', `Became friends with ${q.first}`, 1); } if (was && !isFriend(p, q)) ev(p, 'lostfriend', q.id); if (!best && A.l >= 70) ev(p, 'best', q.id); }
  float(a, d >= 0 ? (d > 8 ? '++' : '+') : (d < -8 ? '−−' : '−'), d >= 0 ? '#5ec26a' : '#e0503c'); float(b, d >= 0 ? (d > 8 ? '++' : '+') : (d < -8 ? '−−' : '−'), d >= 0 ? '#5ec26a' : '#e0503c');
}
const remember = (p, ic, tx, good) => { p.mem.unshift({ day: day() + 1, ic, tx, good }); p.mem.length = Math.min(p.mem.length, 40); };
function setKin(a, b, k, k2 = k) { rel(a, b).kin = k; rel(b, a).kin = k2; }

/* ---------- mood ---------- */
function mood(p) {
  const n = p.needs, w = { hunger: 1.3, comfort: .7, bladder: 1.1, hygiene: .8, energy: 1.3, fun: 1, social: .9, room: .7 }; let s = 0, t = 0;
  for (const k in w) { const v = n[k], q = w[k] * (v < -40 ? 2.2 : 1); s += v * q; t += q; }
  return clamp(s / t + p.aspS * .22 + (p.lifeDone ? 15 : 0));
}

/* ---------- skills ---------- */
const skillTime = l => 45 + l * 26;
function learn(p, s, dt, rate = 1) {
  if (p.skills[s] >= 10) return; const was = Math.floor(p.skills[s]);
  p.skills[s] = Math.min(10, p.skills[s] + dt * rate * (p._mood > 40 ? 1.3 : p._mood < -10 ? .6 : 1) * (little(p) ? .5 : 1) / skillTime(was));
  if (Math.floor(p.skills[s]) > was) { const v = Math.floor(p.skills[s]); note(`${p.first} reached ${SKILLS[s]} level ${v}`, '🎓', p); snd('skill'); sparkle(p); ev(p, 'skill', s); if (v === 10) remember(p, '🎓', `Mastered ${SKILLS[s]}`, 1); }
}
function sparkle(p, cols = ['#ffe28a', '#ffffff', '#9fe0ff']) { if (!p.away) burst(p.x, 1.4, p.z, 26, cols, { glow: 1.6 }); }

/* ---------- wants and fears ----------
   [key, text, icon, points, {aspiration: weight}, args(p)]                     */
const others = (p, f) => G.people.filter(q => q !== p && !little(q) && (q.hh || p.rel[q.id]?.met) && (!f || f(q)));
const names = a => a.map(q => q.id);
const WANTS = [
  ['soc:chat', q => `Chat with ${q}`, '💬', 300, { popularity: 3, family: 2, romance: 1, growup: 3, pleasure: 1 }, p => names(others(p))],
  ['soc:joke', q => `Make ${q} laugh`, '😄', 400, { popularity: 3, pleasure: 2, growup: 3 }, p => names(others(p))],
  ['soc:hug', q => `Hug ${q}`, '🤗', 600, { family: 4, romance: 1, popularity: 1, growup: 2 }, p => names(others(p, q => rel(p, q).d >= 15))],
  ['soc:flirt', q => `Flirt with ${q}`, '😉', 800, { romance: 5, pleasure: 1 }, p => names(others(p, q => canRomance(p, q) && (!partnerOf(p) || partnerOf(p) === q || p.asp === 'romance')))],
  ['soc:kiss', q => `Kiss ${q}`, '💋', 1500, { romance: 5, family: 1 }, p => names(others(p, q => canRomance(p, q) && rel(p, q).d >= 30 && (!partnerOf(p) || partnerOf(p) === q)))],
  ['soc:serenade', q => `Serenade ${q}`, '🎶', 1000, { romance: 3 }, p => names(others(p, q => canRomance(p, q) && rel(p, q).d > 25 && (!partnerOf(p) || partnerOf(p) === q)))],
  ['steady', q => `Go steady with ${q}`, '💞', 2500, { romance: 3, family: 3 }, p => partnerOf(p) || !grown(p) ? [] : names(others(p, q => canRomance(p, q) && rel(p, q).d > 45 && !partnerOf(q)))],
  ['engage', q => `Get engaged to ${q}`, '💍', 4000, { family: 4, romance: 1 }, p => { const q = partnerOf(p); return q && rel(p, q).s === 'steady' ? [q.id] : []; }],
  ['marry', q => `Marry ${q}`, '💒', 6000, { family: 5, romance: 1, fortune: 1 }, p => { const q = partnerOf(p); return q && rel(p, q).s === 'engaged' ? [q.id] : []; }],
  ['friend', q => `Be friends with ${q}`, '🤝', 1500, { popularity: 5, growup: 3, family: 1, knowledge: 1 }, p => names(others(p, q => !isFriend(p, q)))],
  ['meet', () => 'Meet someone new', '👋', 600, { popularity: 4, romance: 3, growup: 1 }, p => G.people.some(q => !q.hh && !p.rel[q.id]?.met) ? [null] : []],
  ['baby', () => 'Have a baby', '🍼', 5000, { family: 5 }, p => grown(p) && partnerOf(p) && fam().length < 8 ? [null] : []],
  ['birthday', q => `See ${q} grow up well`, '🎂', 2500, { family: 5 }, p => names(kidsOf(p).filter(k => k.hh && !grown(k)))],
  ['care', () => 'Look after a little one', '🧸', 700, { family: 5 }, () => fam().some(little) ? [null] : []],
  ['job', () => 'Get a job', '💼', 1500, { fortune: 6, knowledge: 1, popularity: 1, family: 2, pleasure: 1, romance: 1 }, p => p.age === 'adult' && !p.job ? [null] : []],
  ['promo', () => 'Get a promotion', '📈', 3000, { fortune: 6, popularity: 2, knowledge: 2, family: 1 }, p => p.job && p.job.level < 6 ? [null] : []],
  ['earn', () => 'Earn $500 in one go', '💵', 1200, { fortune: 4 }, p => p.age === 'adult' ? [null] : []],
  ['skill', s => `Improve ${SKILLS[s]}`, '🎓', 1200, { knowledge: 6, fortune: 2, growup: 2 }, p => Object.keys(SKILLS).filter(s => p.skills[s] < 9.9)],
  ['buy:tech', () => 'Buy something electronic', '📺', 800, { fortune: 3, pleasure: 2 }, () => [null]],
  ['buy:decor', () => 'Buy a decoration', '🪴', 600, { fortune: 3, pleasure: 1, family: 1 }, () => [null]],
  ['buy:hobby', () => 'Buy something for a hobby', '🎨', 800, { knowledge: 3, pleasure: 2 }, () => [null]],
  ['do:read', () => 'Read a book', '📖', 350, { knowledge: 5, growup: 1 }, () => has('bookcase')],
  ['do:stargaze', () => 'Look at the stars', '🔭', 700, { knowledge: 4, romance: 1 }, () => has('telescope')],
  ['do:chess', () => 'Play chess', '♟️', 600, { knowledge: 3, growup: 1 }, () => has('chess')],
  ['do:paint', () => 'Finish a painting', '🖼️', 900, { knowledge: 2, pleasure: 2, fortune: 1 }, () => has('easel')],
  ['do:dance', () => 'Dance', '💃', 400, { pleasure: 4, popularity: 2, growup: 2, romance: 1 }, () => has('stereo')],
  ['do:tv', () => 'Watch TV', '📺', 250, { pleasure: 4, growup: 2, family: 1 }, () => has('tv')],
  ['do:bath', () => 'Take a bubble bath', '🛁', 500, { pleasure: 5 }, () => has('tub')],
  ['do:soak', () => 'Soak in a hot tub', '🫧', 800, { pleasure: 5, romance: 2 }, () => has('hottub')],
  ['do:nap', () => 'Have a nap', '😴', 350, { pleasure: 4 }, () => has('sofa').concat(has('bed1'), has('bed2')).slice(0, 1)],
  ['do:game', () => 'Play a computer game', '🎮', 350, { pleasure: 3, growup: 4 }, () => has('computer')],
  ['do:piano', () => 'Play the piano', '🎹', 500, { pleasure: 2, romance: 2, knowledge: 1 }, () => has('piano')],
  ['do:toys', () => 'Play with toys', '🧸', 400, { growup: 6 }, () => has('toybox')],
  ['ate:dinner', () => 'Eat a home-cooked dinner', '🍲', 500, { family: 4, pleasure: 3, growup: 2 }, () => has('stove')],
  ['party', () => 'Throw a great party', '🎉', 3000, { popularity: 6, pleasure: 2, romance: 1 }, () => has('phone')],
  ['grade', () => 'Get a better grade', '🅰️', 1200, { growup: 6, popularity: 1, knowledge: 3 }, p => ['child', 'teen'].includes(p.age) && p.grade < 90 ? [null] : []],
  ['catpet', () => 'Stroke the cat', '🐈', 300, { pleasure: 2, family: 2, growup: 3 }, () => has('catbed')],
];
const has = t => L.objs.some(o => o.type === t && !o.broken) ? [null] : [];
const FEARS = [
  ['fire', () => 'A fire at home', '🔥', 1500, () => has('stove')], ['accident', () => 'Not making it to the toilet', '💦', 1000, () => [null]], ['faint', () => 'Collapsing from exhaustion', '😵', 1000, () => [null]],
  ['reject', () => 'Being turned down in love', '💔', 1500, p => grown(p) ? [null] : []], ['fired', () => 'Losing the job', '📉', 2500, p => p.job ? [null] : []], ['missed', () => 'Missing work', '⏰', 1000, p => p.job ? [null] : []],
  ['lostfriend', () => 'Losing a friend', '🥀', 1500, p => friendsOf(p).length ? [null] : []], ['died', q => `Losing ${q}`, '🕯️', 4000, p => names(fam().filter(q => q !== p && p.rel[q.id]?.l > 30))], ['fight', q => `Falling out with ${q}`, '😤', 900, p => names(others(p, q => q.hh))],
  ['badgrade', () => 'A bad grade', '📝', 1000, p => ['child', 'teen'].includes(p.age) ? [null] : []], ['breakup', () => 'A break-up', '💔', 3500, p => partnerOf(p) ? [null] : []], ['repo', () => 'The bailiff visiting', '📦', 1200, () => [null]],
];
function labelArg(a) { return typeof a === 'number' ? byId(a)?.first : a; }
function newWant(p) {
  const have = new Set(p.wants.map(w => w.k + w.a)), c = [];
  for (const [k, tx, ic, pt, as, args] of WANTS) { const w = (as[p.asp] || .35); let list = []; try { list = args(p) || []; } catch (e) { } if (!list.length) continue; const a = pick(list); if (have.has(k + a) || p._lastWant === k) continue; c.push([w * rnd(.4, 1), { k, a, tx: tx(labelArg(a)), ic, pt }]); }
  c.sort((x, y) => y[0] - x[0]); return c[0]?.[1];
}
function rollWants(p) {
  p.wants = p.wants.filter(w => w.lock); while (p.wants.length < 4) { const w = newWant(p); if (!w) break; p.wants.push(w); }
  p.fears = FEARS.map(([k, tx, ic, pt, args]) => { const l = args(p) || []; if (!l.length) return null; const a = pick(l); return { k, a, tx: tx(labelArg(a)), ic, pt }; }).filter(Boolean).sort(() => Math.random() - .5).slice(0, 3); ui('wants');
}
/** something happened to p: fulfil wants, trigger fears */
function ev(p, k, a = null) {
  if (!p.hh || little(p)) return;
  for (const w of [...p.wants]) if (w.k === k && (w.a == null || w.a === a)) {
    p.wants.splice(p.wants.indexOf(w), 1); p.aspPts += w.pt; p.wantsDone++; p.aspS = clamp(p.aspS + w.pt / 55); p._lastWant = k; note(`${p.first}: ${w.tx}. +${w.pt} points`, w.ic, p); float(p, '★ ' + w.pt, '#e8b429'); snd('want'); sparkle(p, ['#ffe28a', '#fff3c4', ASPS[p.asp].c]); const n = newWant(p); if (n) p.wants.push(n); ui('wants');
  }
  for (const f of [...p.fears]) if (f.k === k && (f.a == null || f.a === a)) { p.fears.splice(p.fears.indexOf(f), 1); p.aspPts = Math.max(0, p.aspPts - f.pt); p.aspS = clamp(p.aspS - f.pt / 45); note(`${p.first}’s fear came true: ${f.tx.toLowerCase()}. −${f.pt} points`, f.ic, p, 1); snd('bad'); ui('wants'); }
  const lw = LIFEWANTS[p.asp]; if (lw && !p.lifeDone && lw.f(p)) { p.lifeDone = true; p.aspPts += 15000; p.aspS = 100; remember(p, '👑', `Lifetime want: ${lw.t}`, 1); note(`${p.first} fulfilled a lifetime want: ${lw.t}. +15,000 points`, '👑', p); snd('fanfare'); }
}

/* ---------- activities: plumbing ---------- */
const angTo = (p, x, z) => Math.atan2(x - p.x, z - p.z);
const pose = (p, n, pr) => { p._pose = n; if (p._r) setProp(p._r, pr || null); };
/** let go of furniture and stand next to it */
function release(p) {
  const u = p._on; if (u) { if (u.o._u) u.si.forEach(i => { if (u.o._u[i] === p.id) u.o._u[i] = null; }); if (u.exit) { p.x = u.exit[0] + .5; p.z = u.exit[1] + .5; } p._on = null; }
  p._y = 0; p._hidden = false; pose(p, p.age === 'baby' ? 'baby' : 'idle');
}
function* wait(p, mins, o = {}) {
  let t = 0; if (o.pose) pose(p, o.pose, o.prop);
  while (t < mins) { const dt = yield; t += dt; if (o.r) for (const n in o.r) p.needs[n] = clamp(p.needs[n] + (o.r[n] + (o.r[n] > 0 ? NEEDS[n].dec : 0)) * dt); if (o.skill) learn(p, o.skill, dt, o.rate || 1); if (o.tick) o.tick(dt, t); if (o.until && o.until()) break; }
}
function* goto(p, goals, run) {
  const cx = Math.floor(p.x), cz = Math.floor(p.z); let from = p._on?.exit || [cx, cz];
  if (goals.some(g => g[0] === from[0] && g[1] === from[1])) { release(p); p.x = from[0] + .5; p.z = from[1] + .5; return true; }
  let path = findPath(from[0], from[1], goals); if (!path) { bubble(p, '🚧'); return false; } release(p); let ver = lotVer;
  const sp = (run ? 3.6 : 2) * (p.age === 'toddler' ? .5 : p.age === 'child' ? .85 : p.age === 'elder' ? .75 : 1);
  pose(p, run ? 'run' : 'walk', p._carry);
  while (path.length) {
    const dt = yield; if (ver !== lotVer) { ver = lotVer; path = findPath(Math.floor(p.x), Math.floor(p.z), goals); if (!path) { release(p); return false; } if (!path.length) break; }
    let step = sp * dt; p._pose = run ? 'run' : 'walk';
    while (step > 0 && path.length) { const [gx, gz] = path[0], tx = gx + .5, tz = gz + .5, d = Math.hypot(tx - p.x, tz - p.z); if (d > .001) p.face = angTo(p, tx, tz); if (d <= step) { p.x = tx; p.z = tz; path.shift(); step -= d; if (p._r) p._r.phase += d * 4.3 / p._r.P.q; } else { p.x += (tx - p.x) / d * step; p.z += (tz - p.z) / d * step; if (p._r) p._r.phase += step * 4.3 / p._r.P.q; step = 0; } }
  }
  pose(p, 'idle', p._carry); return true;
}
let lotVer = 0;
const slotUsed = (o, i) => { const id = o._u?.[i]; if (id == null) return false; const q = byId(id); if (!q || q.away || q._on?.o !== o) { o._u[i] = null; return false; } return true; };
function slotCell(o, s) { const [x, z] = toWorld(o, s.at[0], s.at[1]); return [Math.floor(x + 1e-4), Math.floor(z + 1e-4)]; }
/** which slot can p use right now? returns index or -1 */
function freeSlot(p, o, only) {
  const d = OBJ[o.type]; if (!d.slots) return -1; if (blockDirty) refreshBlock();
  for (let i = 0; i < d.slots.length; i++) { if (only != null && i !== only) continue; if (slotUsed(o, i) && o._u[i] !== p.id) continue; const s = d.slots[i]; if (s.at) { const c = slotCell(o, s), [cx, cz] = center(o), ax = clamp(c[0], o.x, o.x + foot(o)[0] - 1), az = clamp(c[1], o.z, o.z + foot(o)[1] - 1); if (!walkable(...c) || L.walls[edgeTo(ax, az, c[0] - ax, c[1] - az)] || G.people.some(q => q !== p && !q.away && !q._on && q._pose !== 'walk' && Math.floor(q.x) === c[0] && Math.floor(q.z) === c[1] && q._use === o)) continue; } return i; }
  return -1;
}
/** walk to an object and take a place at it */
function* use(p, o, only) {
  if (!L.objs.includes(o)) return false; let si = freeSlot(p, o, only); if (si < 0) { bubble(p, '⏳'); let w = 0; while (si < 0 && w < 15) { w += yield; pose(p, 'idle'); si = freeSlot(p, o, only); } if (si < 0) return false; }
  const s = OBJ[o.type].slots[si];
  if (s.at) { if (!(yield* goto(p, [slotCell(o, s)], p._rush))) { p._bad[o.id] = G.t; return false; } if (!L.objs.includes(o)) return false; const [cx, cz] = center(o); p.face = angTo(p, cx, cz); p._use = o; return true; }
  const c = cellsAround(o); if (!(yield* goto(p, c, p._rush))) { p._bad[o.id] = G.t; return false; }
  if (!L.objs.includes(o) || (slotUsed(o, si) && (si = freeSlot(p, o, only)) < 0)) return false; sitOn(p, o, si); yield* wait(p, .3); return true;
}
function sitOn(p, o, si, ps) {
  const s = OBJ[o.type].slots[si], [x, z] = toWorld(o, s.on[0], s.on[2]); o._u[si] = p.id; p._on = { o, si: [si], exit: [Math.floor(p.x), Math.floor(p.z)] }; p.x = x; p.z = z; p._y = s.on[1]; p.face = o.r * Math.PI / 2 + s.on[3] * Math.PI / 2; pose(p, ps || s.on[4]);
}
/** put a lying body with its middle at x,z */
function lieAt(p, x, z, y, face) { const T = p._r ? p._r.P.tall : 1, k = 1.62 - T / 2; p.x = x + Math.sin(face) * k; p.z = z + Math.cos(face) * k; p._y = y; p.face = face; }

/* ---------- eating ---------- */
function findSeat(p, tableOnly) {
  let best = null, bs = 1e9; for (const o of L.objs) {
    if (!['chair', 'armchair', 'sofa', 'bench'].includes(o.type)) continue; const si = freeSlot(p, o); if (si < 0) continue; const f = dirOf(o.r), tb = o.type === 'chair' && L.objs.find(t => ['table', 'coffee', 'counter'].includes(t.type) && o.x + f[0] >= t.x && o.x + f[0] < t.x + foot(t)[0] && o.z + f[1] >= t.z && o.z + f[1] < t.z + foot(t)[1]);
    if (tableOnly && !tb) continue; const s = Math.hypot(o.x - p.x, o.z - p.z) + (tb ? 0 : 9); if (s < bs && !(p._bad[o.id] > G.t - 60)) { bs = s; best = { o, si, table: tb, f }; } } return best;
}
function* eat(p, amt, quality, key) {
  p._carry = 'plate'; const s = p.age === 'toddler' ? null : findSeat(p); let ok = false; if (s) { ok = yield* use(p, s.o, s.si); } if (!ok) release(p);
  pose(p, ok ? 'siteat' : 'eat', 'plate'); const r = amt / 14; yield* wait(p, 14, { r: { hunger: r, comfort: ok ? .6 : 0, fun: quality * .15 }, until: () => p.needs.hunger > 97 });
  if (quality >= 5) bubble(p, '😋'); else if (quality < 1.5) bubble(p, '🤢'); if (key) ev(p, key); p._carry = null;
  if (!p.hh && chance(.5)) return; const cell = ok && s.table ? [s.o.x + s.f[0], s.o.z + s.f[1]] : null;
  if (p.hh && (p.pers.neat >= 7 || (p.pers.neat >= 4 && chance(.45))) && L.objs.some(o => o.type === 'ksink') && !little(p)) { p._carry = 'plate'; yield* washUp(p); p._carry = null; }
  else if (cell) addObj('dish', cell[0], cell[1], 0, 0, { y: OBJ[s.table.type] === OBJ.coffee ? .43 : s.table.type === 'counter' ? .9 : .77, ox: -s.f[0] * .24, oz: -s.f[1] * .24 }); else { const e = p._on?.exit || [Math.floor(p.x), Math.floor(p.z)]; if (inLot(...e)) addObj('dish', e[0], e[1], 0, 0, { ox: .28, oz: .28 }); }
}
function* washUp(p) { const k = nearest(p, 'ksink') || nearest(p, 'basin'); if (k && (yield* use(p, k))) { snd('water', p); yield* wait(p, 6, { pose: 'scrub', skill: 'cleaning', rate: .7 }); } }
const nearest = (p, t) => L.objs.filter(o => o.type === t && !o.broken && !o.fire).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
const pay = (n, why) => { G.money += n; float(null, (n < 0 ? '−' : '+') + money(Math.abs(n)), n < 0 ? '#e0503c' : '#5ec26a'); ui('money'); if (n > 0) snd('cash'); };
function* cookAt(p, st, mins) {
  if (!(yield* use(p, st))) return false; snd('sizzle', p); yield* wait(p, mins / (1 + p.skills.cooking * .07), { pose: 'cook', prop: 'pan', skill: 'cooking', rate: 1.1, tick: dt => { if (chance(dt * 1.5)) burst(st.x + .5, 1.1, st.z + .5, 1, ['#ffffff'], { v: .1, up: .5, g: -.1, size: .16, glow: .5, life: 1.4 }); } });
  if (p.skills.cooking < 3 && chance(.1 - p.skills.cooking * .03)) { startFire(st, p); return false; } return true;
}
function startFire(o, p) { o.fire = G.t; note(`Fire! The ${OBJ[o.type].n.toLowerCase()} is burning`, '🔥', p, 1); snd('alarm'); for (const q of present()) { if (q.hh) ev(q, 'fire'); } if (p) remember(p, '🔥', 'Set the kitchen on fire', 0); const r = present().filter(q => !little(q) && !asleep(q) && q.age !== 'child').sort((a, b) => (b.hh - a.hh) || Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; if (r) { stopAll(r); enqueue(r, { n: 'Put out the fire', ic: '🧯', gen: q => extinguish(q, o), auto: false }); } for (const q of present()) if (q !== r && !asleep(q) && !little(q) && roomAt(q.x, q.z) === roomAt(o.x + .5, o.z + .5)) { stopAll(q); enqueue(q, { n: 'Panic', ic: '😱', auto: true, gen: function* (a) { bubble(a, '😱'); yield* wait(a, 12, { pose: 'flail', until: () => !o.fire }); } }); } }
function* extinguish(p, o) { p._rush = 1; try { bubble(p, '🔥'); if (!(yield* goto(p, cellsAround(o), 1))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 9, { pose: 'scrub', tick: dt => { if (chance(dt * 6)) burst(p.x + Math.sin(p.face) * .5, 1, p.z + Math.cos(p.face) * .5, 3, ['#ffffff', '#e8f4ff'], { v: .8, up: .6, size: .2, glow: .7, g: .4 }); } }); o.fire = null; o.broken = true; bubble(p, '😮‍💨'); note('The fire is out. That thing needs a repair now', '🧯', p); } finally { p._rush = 0; } }
const stoveReady = () => L.objs.some(o => o.type === 'stove' && !o.broken && !o.fire);
function* serveFood(p, at, amt, q, n, label) {
  G.food = { at, amt, q, n, until: G.t + 300 }; note(`${label} is served`, '🍽️', p); snd('bell');
  for (const f of present()) if (f !== p && (f.hh || f.visit) && !little(f) && !asleep(f) && f.needs.hunger < 70) enqueue(f, { n: 'Eat ' + label.toLowerCase(), ic: '🍽️', auto: false, key: 'eatserved', gen: grabFood });
}
function* grabFood(p) { const F = G.food; if (!F || F.n <= 0 || G.t > F.until) { bubble(p, '🍽️'); return; } if (!(yield* goto(p, F.at))) return; F.n--; yield* wait(p, 1); yield* eat(p, F.amt, F.q, 'ate:dinner'); }

/* ---------- everything you can do with objects ----------
   ad: what it promises to a person deciding for themselves · v: visitors may do it */
const kidOk = p => p.age !== 'baby', schoolAge = p => p.age === 'child' || p.age === 'teen', big = p => !little(p);
const quick = (ps, mins, r, x = {}) => function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, mins, { pose: ps, r, ...x, until: x.until && (() => x.until(p)) }); };
const breakMaybe = (p, o, c = .022) => { if (chance(c)) { o.broken = true; note(`The ${OBJ[o.type].n.toLowerCase()} just broke`, '🔧', p, 1); snd('bad'); } };
const study = (n, sk, extra) => ({ n, ic: '📘', ad: { fun: 4 }, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 1); const s = findSeat(p), ok = s && (yield* use(p, s.o, s.si)); yield* wait(p, 90, { pose: ok ? 'sitread' : 'read', prop: 'book', skill: sk, r: { comfort: ok ? .4 : 0 }, until: () => p.needs.energy < -40 || p.needs.hunger < -50 || p.needs.bladder < -60 }); ev(p, 'do:read'); }, ...extra });
const ACTS = {
  sit: { n: 'Sit down', ic: '🪑', ad: { comfort: 45 }, v: 1, ok: kidOk, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 40, { r: { comfort: 1.5 }, until: () => p.needs.comfort > 92 }); } },
  nap: { n: 'Take a nap', ic: '😴', ad: { energy: 40, comfort: 15 }, ok: big, gen: function* (p, o) { const bed = OBJ[o.type].cat === 'bed'; if (!(yield* use(p, o))) return; if (!bed) { if (o.type === 'sofa') { const [x, z] = toWorld(o, 0, .06); o._u = [p.id, p.id]; p._on.si = [0, 1]; lieAt(p, x, z, .5, o.r * Math.PI / 2 + Math.PI / 2); pose(p, 'sleep'); } } yield* wait(p, 100, { pose: bed || o.type === 'sofa' ? 'sleep' : 'sit', r: { energy: .33, comfort: .5 }, tick: zzz(p), until: () => p.needs.energy > 70 }); ev(p, 'do:nap'); } },
  sleep: { n: 'Sleep', ic: '🛏️', ad: { energy: 130, comfort: 20 }, ok: p => big(p) || p.age === 'toddler', gen: function* (p, o) { if (!(yield* use(p, o))) return; const s = G.t; yield* wait(p, 660, { pose: 'sleep', r: { energy: .43, comfort: .6 }, tick: zzz(p), until: () => p.needs.energy > 97 || p.needs.hunger < -75 || p.needs.bladder < -80 || (dueSoon(p) && G.t - s > 30) }); if (p.needs.energy > 70) bubble(p, '☀️'); } },
  cribsleep: { n: 'Sleep', ic: '🌙', ad: { energy: 130 }, ok: p => p.age === 'toddler', gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 600, { pose: 'sleep', r: { energy: .45, comfort: .5 }, tick: zzz(p), until: () => p.needs.energy > 97 }); } },
  homework: { n: 'Do homework', ic: '✏️', ad: { fun: 1 }, auto: p => p.hw && hour() > 14 && hour() < 21 ? 30 : 0, ok: p => schoolAge(p) && p.hw, gen: function* (p, o) { const s = o.type === 'computer' ? null : findSeat(p, true); const ok = o.type === 'computer' ? yield* use(p, o) : s ? yield* use(p, s.o, s.si) : yield* goto(p, cellsAround(o)); if (!ok) return; yield* wait(p, 60 - p.skills.logic * 3, { pose: p._on ? 'sitread' : 'read', prop: 'book', skill: 'logic', rate: .4 }); p.hw = false; note(`${p.first} finished ${their(p)} homework`, '✏️', p); } },
  snack: { n: 'Grab a snack', ic: '🥪', ad: { hunger: 42 }, v: 1, ok: p => p.age !== 'baby', gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('open', p); yield* wait(p, 3, { pose: 'cook' }); pay(-5); yield* eat(p, 48, 2); } },
  meal: { n: 'Cook a meal for one', ic: '🍳', ad: { hunger: 72 }, ok: p => big(p) && p.age !== 'child' && stoveReady(), gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('open', p); yield* wait(p, 4, { pose: 'cook' }); pay(-15); p._carry = 'plate'; const st = nearest(p, 'stove'); if (!st || !(yield* cookAt(p, st, 22))) return; yield* eat(p, 80, 1 + p.skills.cooking); } },
  dinner: { n: 'Cook dinner for everyone', ic: '🍲', ad: { hunger: 78 }, auto: p => G.food || hour() > 21 || hour() < 7 ? -99 : fam().filter(q => !q.away && q.needs.hunger < 20).length > 1 ? 14 : -12, ok: p => big(p) && p.age !== 'child' && stoveReady() && L.objs.some(o => o.type === 'fridge'), gen: function* (p) { const f = nearest(p, 'fridge'); if (!f || !(yield* use(p, f))) return; snd('open', p); yield* wait(p, 5, { pose: 'cook' }); pay(-45); p._carry = 'plate'; const st = nearest(p, 'stove'); if (!st || !(yield* cookAt(p, st, 38))) { p._carry = null; return; } p._carry = null; ev(p, 'cook'); yield* serveFood(p, cellsAround(st), 95, 1.5 + p.skills.cooking, 8, 'Dinner'); yield* grabFood(p); } },
  grill: { n: 'Grill for everyone', ic: '🌭', ad: { hunger: 62, fun: 8 }, auto: () => hour() < 11 || hour() > 20 || G.food ? -99 : isWinter() ? -9 : 0, ok: p => big(p) && p.age !== 'child', gen: function* (p, o) { if (!(yield* cookAt(p, o, 26))) return; pay(-35); yield* serveFood(p, cellsAround(o), 82, 3 + p.skills.cooking * .8, 8, 'Barbecue'); yield* grabFood(p); } },
  wash: { n: 'Wash up', ic: '🧼', ad: { hygiene: 18 }, v: 1, ok: kidOk, gen: quick('scrub', 6, { hygiene: 3.4 }, { until: p => p.needs.hygiene > 96 }) },
  pee: { n: 'Use the toilet', ic: '🚽', ad: { bladder: 130 }, v: 1, ok: p => big(p) || (p.age === 'toddler' && p.potty), gen: function* (p, o) { if (!(yield* use(p, o))) return; const [x, z] = toWorld(o, 0, .02); yield* wait(p, 9, { r: { bladder: 26 }, until: () => p.needs.bladder > 98 }); snd('flush', p); o.dirt = (o.dirt || 0) + rnd(5, 11); if (p.pers.neat > 3 && chance(.7)) { const b = nearest(p, 'basin'); if (b && freeSlot(p, b) >= 0) { if (yield* use(p, b)) yield* wait(p, 3, { pose: 'scrub', r: { hygiene: 3 } }); } } } },
  scrub: { n: 'Clean', ic: '🧽', ad: { room: 1 }, auto: (p, o) => (o.dirt || 0) > 45 && p.pers.neat > 5 ? 8 : -99, ok: (p, o) => big(p) && (o.dirt || 0) > 12, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 14 / (1 + p.skills.cleaning * .12), { pose: 'scrub', skill: 'cleaning', tick: dt => { if (chance(dt)) burst(x, .8, z, 2, ['#ffffff', '#cfeeff'], { v: .4 }); } }); o.dirt = 0; } },
  shower: { n: 'Take a shower', ic: '🚿', ad: { hygiene: 105 }, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('water', p); yield* wait(p, 24, { r: { hygiene: 6.5 }, until: () => p.needs.hygiene > 98, tick: dt => { if (chance(dt * 5)) burst(p.x, 1.95, p.z, 2, ['#d8f1fa'], { v: .25, up: -.6, g: 2.5, size: .035, life: .6 }); } }); o.dirt = (o.dirt || 0) + rnd(4, 9); } },
  bath: { n: 'Take a bubble bath', ic: '🛁', ad: { hygiene: 100, comfort: 35, fun: 6 }, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('water', p); yield* wait(p, 55, { r: { hygiene: 3.8, comfort: 2.4, fun: .5 }, until: () => p.needs.hygiene > 98 && p.needs.comfort > 92, tick: dt => { if (chance(dt * .8)) burst(p.x, .8, p.z, 1, ['#ffffff'], { v: .2, up: .5, g: -.1, size: .07, glow: .9 }); } }); o.dirt = (o.dirt || 0) + rnd(4, 9); ev(p, 'do:bath'); } },
  dress: { n: 'Change your look', ic: '👗', ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 3, { pose: 'cook' }); if (p.hh) openWardrobe(p); } },
  tv: { n: 'Watch TV', ic: '📺', ad: { fun: 52, comfort: 14 }, v: 1, ok: (p, o) => kidOk(p) && !o.broken, gen: function* (p, o) { const [ox, oz] = center(o), f = dirOf(o.r); let best = null, bs = 1e9; for (const c of L.objs) { if (!['sofa', 'armchair', 'chair'].includes(c.type) || roomAt(c.x + .5, c.z + .5) !== roomAt(o.x + .5, o.z + .5)) continue; const [x, z] = center(c), ah = (x - ox) * f[0] + (z - oz) * f[1], cf = dirOf(c.r); if (ah < 1.2 || ah > 8 || cf[0] * f[0] + cf[1] * f[1] > -.5) continue; const si = freeSlot(p, c); if (si < 0) continue; const s = ah + 2 * Math.abs((x - ox) * f[1] + (z - oz) * f[0]) + (c.type === 'chair' ? 3 : 0); if (s < bs) { bs = s; best = [c, si]; } }
      let ok = best && (yield* use(p, best[0], best[1])); if (!ok) { release(p); const g = []; for (let k = 2; k < 5; k++) for (let j = -1; j < 2; j++) g.push([Math.floor(ox + f[0] * k + f[1] * j), Math.floor(oz + f[1] * k + f[0] * j)]); if (!(yield* goto(p, g))) return; p.face = angTo(p, ox, oz); }
      o.on = G.t; yield* wait(p, 110, { pose: ok ? 'sit' : 'idle', r: { fun: .75, comfort: ok ? 1 : 0 }, tick: dt => { o.on = G.t; if (chance(dt * .06)) bubble(p, pick(['😂', '😮', '🍿', '😢'])); }, until: () => p.needs.fun > 96 || o.broken }); ev(p, 'do:tv'); breakMaybe(p, o); } },
  repair: { n: 'Repair', ic: '🔧', ad: { room: 1 }, auto: p => p.skills.mechanical >= 3 ? 6 : -99, ok: (p, o) => o.broken && big(p) && p.age !== 'child', gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 75 / (1 + p.skills.mechanical * .35), { pose: 'crouch', prop: 'wrench', skill: 'mechanical', rate: 1.3, tick: dt => { if (chance(dt * .7)) burst(x, .6, z, 5, ['#ffd36b', '#ffffff'], { glow: 3, size: .03, g: 4 }); } }); if (chance(.03)) { note(`${p.first} got a small electric shock`, '⚡', p, 1); p.needs.hygiene = -60; p.needs.energy = clamp(p.needs.energy - 30); return; } o.broken = false; note(`Repaired. Good as new`, '🔧', p); } },
  dance: { n: 'Dance', ic: '💃', ad: { fun: 44, social: 6 }, v: 1, ok: (p, o) => kidOk(p) && !o.broken, gen: function* (p, o) { const [ox, oz] = center(o), g = []; for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) { const x = Math.floor(ox) + a, z = Math.floor(oz) + b; if (Math.hypot(a, b) > 1.2 && roomAt(x, z) === roomAt(ox, oz) && walkable(x, z) && cost[pi(x, z)] < 3 && !G.people.some(q => q !== p && !q.away && Math.floor(q.x) === x && Math.floor(q.z) === z)) g.push([x, z]); } if (!g.length || !(yield* goto(p, [pick(g)]))) return; p.face = angTo(p, ox, oz); o.on = G.t; o.music = 1; yield* wait(p, 60, { pose: 'dance', r: { fun: .95, energy: -.08, social: .3 }, skill: 'body', rate: .3, tick: dt => { o.on = G.t; if (chance(dt * .15)) bubble(p, pick(['🎵', '🎶', '✨'])); }, until: () => p.needs.fun > 97 || o.broken || !o.music }); ev(p, 'do:dance'); breakMaybe(p, o, .012); } },
  musicoff: { n: 'Turn the music off', ic: '🔇', ok: (p, o) => o.music && G.t - (o.on || -99) < 300, gen: function* (p, o) { if (yield* goto(p, cellsAround(o))) { yield* wait(p, 1); o.music = 0; } } },
  game: { n: 'Play a game', ic: '🎮', ad: { fun: 56 }, v: 0, ok: (p, o) => big(p) && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 90, { pose: 'type', r: { fun: .95, comfort: .3 }, tick: dt => { if (chance(dt * .06)) bubble(p, pick(['👾', '🏆', '🤬', '🚀'])); }, until: () => p.needs.fun > 97 }); ev(p, 'do:game'); breakMaybe(p, o); } },
  chat: { n: 'Chat online', ic: '💻', ad: { social: 34, fun: 8 }, ok: (p, o) => big(p) && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 60, { pose: 'type', r: { social: .8, fun: .25, comfort: .3 }, tick: dt => { if (chance(dt * .08)) bubble(p, pick(['😂', '💬', '😍', '🙄'])); }, until: () => p.needs.social > 92 }); breakMaybe(p, o); } },
  novel: { n: 'Write a novel', ic: '📚', ok: (p, o) => big(p) && p.age !== 'child' && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 600, { pose: 'type', skill: 'creativity', rate: .8, r: { comfort: .25 }, tick: dt => { p.novel = (p.novel || 0) + dt * (.12 + p.skills.creativity * .02); }, until: () => p.novel >= 100 || p.needs.energy < -40 || p.needs.hunger < -45 || p.needs.bladder < -55 || p.needs.fun < -60 }); if (p.novel >= 100) { p.novel = 0; const v = Math.round((180 + p.skills.creativity * 190) * rnd(.8, 1.3)); const t = pick(['The Last Teaspoon', 'Moths of Marrow Lane', 'A Suitcase Full of Rain', 'Nobody Waters the Fern', 'Three Doors Down']); note(`${p.first} published “${t}” and earned ${money(v)}`, '📚', p); pay(v); if (v >= 500) ev(p, 'earn'); remember(p, '📚', `Published “${t}”`, 1); } else note(`${p.first}’s novel is ${Math.round(p.novel)}% done`, '📚', p); } },
  job: { n: 'Look for a job', ic: '📰', ok: (p, o) => p.age === 'adult' && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 6, { pose: 'type' }); openJobs(p); } },
  read: { n: 'Read a novel', ic: '📖', ad: { fun: 38, comfort: 10 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 1); const s = findSeat(p), ok = s && (yield* use(p, s.o, s.si)); yield* wait(p, 70, { pose: ok ? 'sitread' : 'read', prop: 'book', r: { fun: .75, comfort: ok ? .8 : 0 }, until: () => p.needs.fun > 95 }); ev(p, 'do:read'); } },
  studycook: study('Study cooking', 'cooking'), studymech: study('Study repairs', 'mechanical', { ok: p => big(p) && p.age !== 'child' }), studyclean: study('Study housekeeping', 'cleaning'),
  paint: { n: 'Paint', ic: '🎨', ad: { fun: 34 }, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 300, { pose: 'paint', prop: 'brush', skill: 'creativity', r: { fun: .25 }, tick: dt => o.pic = (o.pic || 0) + dt * (.5 + p.skills.creativity * .06), until: () => o.pic >= 100 || p.needs.energy < -40 || p.needs.hunger < -45 || p.needs.bladder < -55 }); if (o.pic >= 100) { o.pic = 0; const c = p.skills.creativity, v = Math.round((25 + c * 45) * rnd(.7, 1.6)); note(`${p.first} sold ${c < 3 ? 'a wobbly painting' : c < 7 ? 'a lovely painting' : 'a masterpiece'} for ${money(v)}`, '🖼️', p); pay(v); ev(p, 'do:paint'); if (v >= 500) ev(p, 'earn'); } } },
  piano: { n: 'Play the piano', ic: '🎹', ad: { fun: 40 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; const iv = { t: 0 }; yield* wait(p, 80, { pose: 'piano', skill: 'creativity', r: { fun: .6, comfort: .2 }, tick: dt => { iv.t -= dt; if (iv.t < 0) { iv.t = rnd(.25, .6); snd('piano', p, p.skills.creativity); } if (chance(dt * .1)) bubble(p, '🎶'); }, until: () => p.needs.bladder < -60 || p.needs.energy < -50 }); ev(p, 'do:piano'); } },
  chess: { n: 'Play chess', ic: '♟️', ad: { fun: 30, social: 8 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 80, { pose: 'think', skill: 'logic', r: { fun: .55, comfort: .4 }, tick: dt => { const q = o._u.map(byId).find(q => q && q !== p); if (q) { p.needs.social = clamp(p.needs.social + .6 * dt); const R = rel(p, q); R.d = clamp(R.d + .1 * dt); R.met = 1; } if (chance(dt * .06)) bubble(p, pick(['♟️', '🤔', '♛', '😏'])); }, until: () => p.needs.bladder < -60 || p.needs.energy < -50 }); ev(p, 'do:chess'); } },
  workout: { n: 'Work out', ic: '🏃', ad: { fun: 8 }, auto: p => p.pers.active * 1.5 - 8, ok: p => big(p) && p.age !== 'child', gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 70, { pose: 'run', skill: 'body', rate: 1.2, r: { energy: -.12, hygiene: -.35, fun: p.pers.active > 5 ? .3 : -.05 }, until: () => p.needs.energy < -40 }); } },
  stargaze: { n: 'Look through the telescope', ic: '🔭', ad: { fun: 30 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 60, { pose: 'star', skill: 'logic', rate: hourDark() ? 1.5 : .6, r: { fun: hourDark() ? .8 : .3 }, tick: dt => { if (chance(dt * .07)) bubble(p, pick(hourDark() ? ['🌙', '⭐', '🪐', '🛸'] : ['🐦', '☁️', '👀'])); } }); if (hourDark()) ev(p, 'do:stargaze'); } },
  speech: { n: 'Practise a speech', ic: '🎤', ad: { fun: 5 }, auto: p => p.pers.outgoing - 7, ok: big, gen: quick('speech', 75, { fun: .1 }, { skill: 'charisma', until: p => p.needs.energy < -40 || p.needs.bladder < -60 }) },
  toys: { n: 'Play with toys', ic: '🧸', ad: { fun: 60 }, v: 1, ok: p => p.age === 'child' || p.age === 'toddler', gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 60, { pose: 'crouch', prop: 'toy', r: { fun: 1.1 }, skill: 'creativity', rate: .4, until: () => p.needs.fun > 97 }); ev(p, 'do:toys'); } },
  birthday: { n: 'Blow out the candles', ic: '🎂', ok: p => big(p) && p.age !== 'elder', gen: function* (p, o) { if (!(yield* use(p, o))) return; for (const q of present()) if (q !== p && big(q) && !asleep(q) && dist(p, q) < 9) { stopAll(q); enqueue(q, { n: 'Cheer', ic: '🎉', auto: true, gen: function* (a) { yield* goto(a, around(p)); a.face = angTo(a, p.x, p.z); yield* wait(a, 8, { pose: 'cheer' }); } }); } snd('birthday'); yield* wait(p, 7, { pose: 'cheer' }); removeObj(o); lotVer++; growUp(p); } },
  admire: { n: 'Admire', ic: '👀', ad: { fun: 10 }, v: 1, ok: big, gen: function* (p, o) { const g = o.type === 'painting' ? [[o.x, o.z], [o.x + dirOf(o.r)[0], o.z + dirOf(o.r)[1]]] : cellsAround(o); if (!(yield* goto(p, g))) return; const [x, z] = center(o), f = OBJ[o.type].layer === 'wall' ? dirOf(o.r) : [0, 0]; p.face = angTo(p, x - f[0] * .6, z - f[1] * .6); yield* wait(p, 8, { pose: 'idle', r: { fun: 1.1 } }); bubble(p, p.pers.nice > 3 ? '😍' : '🤷'); } },
  present: { n: 'Open a present', ic: '🎁', ad: { fun: 30 }, ok: p => p.hh && big(p) && p.gift !== day(), gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 5, { pose: 'crouch' }); p.gift = day(); burst(x, .6, z, 60, ['#e8604c', '#f5d35e', '#4aa3d8', '#6bbf73'], { v: 1.6, up: 2.6, size: .07 }); snd('want'); const v = pick([25, 40, 60, 100, 150, 250]); note(pick([`It was socks. And ${money(v)}, hidden in a sock`, `A card from Grandma with ${money(v)} inside`, `Chocolate coins, and ${money(v)} of the other kind`]), '🎁', p); pay(v); p.needs.fun = clamp(p.needs.fun + 40); yield* wait(p, 4, { pose: 'cheer' }); } },
  soak: { n: 'Soak in the hot tub', ic: '🫧', ad: { fun: 40, comfort: 45, hygiene: 10, social: 10 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 80, { pose: 'soak', r: { fun: .9, comfort: 1.6, hygiene: .3 }, tick: dt => { if (chance(dt * 1.6)) burst(p.x + rnd(-.3, .3), .8, p.z + rnd(-.3, .3), 1, ['#ffffff'], { v: .15, up: .5, g: -.15, size: .16, glow: .6 }); for (const i of o._u) { const q = i !== p.id && byId(i); if (q) { p.needs.social = clamp(p.needs.social + .5 * dt); const R = rel(p, q); R.met = 1; R.d = clamp(R.d + .12 * dt); } } }, until: () => p.needs.fun > 96 && p.needs.comfort > 94 }); ev(p, 'do:soak'); } },
  harvest: { n: 'Pick the money', ic: '💵', ok: (p, o) => big(p) && o.picked !== day(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 8, { pose: 'cook' }); o.picked = day(); pay(irnd(180, 320)); } },
  elixir: { n: 'Take a sip', ic: '🧪', ok: p => grown(p), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 5, { pose: 'eat', prop: 'cup' }); o.sips = (o.sips || 0) + 1; p.days -= 3; if (p.age === 'elder' && p.days < 0) { p.days = STAGE.adult.days - 3; p.age = 'adult'; p.look.hairc = p.look.oldHair ?? p.look.hairc; freshRig(p); } p.days = Math.max(0, p.days); sparkle(p); snd('skill'); note(`${p.first} feels three days younger`, '🧪', p); if (o.sips >= 5) { release(p); removeObj(o); lotVer++; } } },
  recharge: { n: 'Recharge', ic: '⚡', ok: (p, o) => big(p) && o.used !== day(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 10, { pose: 'idle', tick: () => burst(p.x, .3, p.z, 2, ['#8fe0c0', '#ffffff'], { glow: 3, up: 2.5, g: 0 }) }); o.used = day(); for (const n in NEEDS) if (n !== 'room') p.needs[n] = 100; snd('skill'); } },
  bills: { n: 'Pay the bills', ic: '✉️', auto: p => G.bill > 0 && (p.pers.neat > 6 || day() - G.billDay >= 3) && G.money >= G.bill ? 14 : -99, ad: { room: 1 }, ok: p => grown(p) && G.bill > 0, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; yield* wait(p, 3, { pose: 'cook' }); payBills(p); } },
  clean: { n: 'Clean up', ic: '🧹', ad: { room: 1 }, auto: p => p.pers.neat > 4 ? p.pers.neat * 1.6 : -99, ok: big, gen: function* (p, o) { const c = [[o.x, o.z], ...cellsAround(o)]; if (!(yield* goto(p, c.filter(q => walkable(...q))))) return; p.face = angTo(p, o.x + .5 + (o.ox || 0), o.z + .5 + (o.oz || 0)); if (o.type === 'puddle') { yield* wait(p, 9, { pose: 'sweep', prop: 'broom', skill: 'cleaning' }); if (L.objs.includes(o)) removeObj(o); return; } yield* wait(p, 1.2, { pose: 'cook' }); if (!L.objs.includes(o)) return; removeObj(o); p._carry = 'plate'; yield* washUp(p); p._carry = null; } },
  mourn: { n: 'Remember', ic: '🕯️', ok: big, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 12, { pose: 'cry', r: { fun: -.3, social: 1 } }); bubble(p, '🤍'); } },
};
const zzz = p => dt => { if (chance(dt * .12)) bubble(p, '💤', 1); };
const around = q => { const x = Math.floor(q._on?.exit ? q._on.exit[0] : q.x), z = Math.floor(q._on?.exit ? q._on.exit[1] : q.z), out = []; if (q._on?.o.type) return [...cellsAround(q._on.o)]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (walkable(x + a, z + b) && canStep(x, z, a, b) && cost[pi(x + a, z + b)] < 4) out.push([x + a, z + b]); const free = out.filter(c => !G.people.some(o => o !== q && !o.away && Math.floor(o.x) === c[0] && Math.floor(o.z) === c[1])); return free.length ? free : out; };

/* ---------- people with people ---------- */
function acceptChance(p, q, S, key) {
  const R = rel(q, p); let s = S.base + R.d * .55 + R.l * .35 + q._mood * .14 + p.skills.charisma * 2.2 + (q.pers.nice - 5) * 1.6; if (S.tr) s += (q.pers[S.tr] - 5) * 4;
  if (S.rom) { s += chemistry(p, q) * 13; const o = partnerOf(q); if (o && o !== p) s -= 55; } if (kin(p, q) && !S.rom) s += 18; if (S.status === 'married') s += 40; return s;
}
function* approach(p, q) {
  for (let i = 0; i < 6; i++) { if (q.away) return false; if (dist(p, q) < 1.5 && !p._on && (!q._on?.o.type || cellsAround(q._on.o).some(c => c[0] === Math.floor(p.x) && c[1] === Math.floor(p.z)))) return true; const g = around(q); if (!g.length) return false; const target = [q.x, q.z], it = goto(p, g); let r = it.next(); while (!r.done) { if (Math.hypot(q.x - target[0], q.z - target[1]) > 2.5) { it.return(); break; } const dt = yield; r = it.next(dt); } if (r.done && r.value === false) return false; } return dist(p, q) < 2.2;
}
function* withPerson(p, q, f) {
  if (p._on && p._pose !== 'soak' && dist(p, q) > 1.6) release(p);
  if (!(p._on && dist(p, q) < 1.6) && !(yield* approach(p, q))) { bubble(p, '🤷'); return; }
  let w = 0; while ((q._hold || q._busySoc) && w < 14) { w += yield; pose(p, 'idle'); } if (q._hold || q.away || p._hold) return; if (asleep(q) && !little(q)) { bubble(p, '🤫'); return; }
  q._hold = p; p._busySoc = 1; const old = q._pose, op = q._r?.propName; if (!p._on) p.face = angTo(p, q.x, q.z); if (!q._on && q.age !== 'baby') q.face = angTo(q, p.x, p.z);
  try { yield* f(); } finally { q._hold = null; p._busySoc = 0; if (!q.away) { q._pose = q._on || q._cur ? old : 'idle'; if (q._r) setProp(q._r, q._cur ? op : null); } }
}
const reactPose = (q, n) => { if (q._on) { if (q._pose === 'sit' || q._pose === 'sittalk') q._pose = n === 'talk' ? 'sittalk' : 'sit'; } else q._pose = n; };
const socialAct = (key, q, auto) => ({ n: `${SOCIAL[key].n}`, ic: SOCIAL[key].ic, who: q.first, key: 'soc:' + key, auto, gen: p => doSocial(p, q, key) });
function* doSocial(p, q, key) {
  const S = SOCIAL[key];
  yield* withPerson(p, q, function* () {
    if (S.close || S.pose === 'kneel') { if (q._on) { if (q._cur) finish(q, true); release(q); q.face = angTo(q, p.x, p.z); } if (dist(p, q) > .75 && S.close) { const d = dist(p, q), k = (d - (S.close ? .42 : .8)) / d; p.x += (q.x - p.x) * k; p.z += (q.z - p.z) * k; p._nudge = 1; } }
    const first = !rel(p, q).met; if (first) { rel(p, q).met = rel(q, p).met = 1; ev(p, 'meet'); ev(q, 'meet'); }
    const ok = S.mean ? true : acceptChance(p, q, S, key) + rnd(-18, 18) > 0, my = S.pose || (S.rom ? (key === 'serenade' ? 'sing' : 'flirt') : S.mean ? 'argue' : 'talk'); let n = 0, turn = 0;
    const lead = S.dur * .5;
    pose(p, p._on ? 'sittalk' : S.close ? 'talk' : my, key === 'engage' || key === 'steady' ? 'rose' : null); reactPose(q, 'listen');
    yield* wait(p, lead, { tick: dt => { n -= dt; if (n <= 0) { n = rnd(2.2, 3.4); const sp = turn++ % 3 === 2 ? q : p; bubble(sp, pick(S.b)); babble(sp, S.mean ? 'mad' : S.rom ? 'soft' : ''); } p.needs.social = clamp(p.needs.social + 1.5 * dt); q.needs.social = clamp(q.needs.social + 1.5 * dt); } });
    if (S.mean) { reactPose(q, q.pers.nice > 6 ? 'cry' : 'argue'); q._mad = G.t; ev(q, 'fight', p.id); ev(p, 'fight', q.id); if (key === 'prank') { ev(p, 'soc:prank', q.id); } }
    else if (ok) reactPose(q, S.close ? 'hug' : key === 'engage' || key === 'marry' ? 'cheer' : S.cat === 'Funny' ? 'laugh' : S.rom ? 'flirt' : 'talk'); else reactPose(q, S.rom ? 'argue' : 'idle');
    if (ok && S.close && !p._on) pose(p, 'hug'); q._smile = p._smile = ok && !S.mean ? G.t + S.dur : 0; if (!ok) { bubble(q, S.rom ? '🙅' : '😒'); snd('no', q); }
    if (ok && S.rom) { burst((p.x + q.x) / 2, 1.6, (p.z + q.z) / 2, key === 'flirt' ? 8 : 24, ['#ff6d8f', '#ffb0c4'], { up: 1, g: .1, size: .09, glow: 1.3 }); }
    if (key === 'marry' && ok) burst(p.x, 2, p.z, 90, ['#ffffff', '#ffd9e2', '#f5d35e'], { v: 1.6, up: 2, w: 6 });
    yield* wait(p, S.dur * .5, { tick: dt => { n -= dt; if (n <= 0 && !S.close) { n = 3; const sp = turn++ % 2 ? p : q; bubble(sp, ok ? pick(S.b) : '💢'); babble(sp, ok ? '' : 'mad'); } p.needs.social = clamp(p.needs.social + (ok ? 1.8 : -.4) * dt); q.needs.social = clamp(q.needs.social + (ok && !S.mean ? 1.8 : -.5) * dt); } });
    if (S.fun && ok) { p.needs.fun = clamp(p.needs.fun + S.fun); if (!S.mean) q.needs.fun = clamp(q.needs.fun + S.fun); }
    const rp = rel(p, q), same = rp.last === key && G.t - rp.lt < 120 ? .45 : 1; rp.last = key; rp.lt = G.t; const [d, l] = ok ? S.up : S.down, prevKiss = p.kissed.includes(q.id); changeRel(p, q, d * same, l * same); learn(p, 'charisma', 5, .5);
    if (ok) { ev(p, 'soc:' + key, q.id); ev(q, 'soc:' + key, p.id); } else if (S.rom) ev(p, 'reject');
    if (ok && key === 'kiss' && !prevKiss) { p.kissed.push(q.id); q.kissed.push(p.id); if (p.hh) remember(p, '💋', `First kiss with ${q.first}`, 1); if (q.hh) remember(q, '💋', `First kiss with ${p.first}`, 1); ev(p, 'firstkiss'); note(`${p.first} and ${q.first} shared their first kiss`, '💋', p); }
    if (ok && S.rom) for (const w of present()) if (w !== p && w !== q && !asleep(w) && dist(w, p) < 7 && roomAt(w.x, w.z) === roomAt(p.x, p.z) && (partnerOf(w) === p || partnerOf(w) === q)) { const c = partnerOf(w); changeRel(w, c, -45, -18); bubble(w, '💔'); note(`${w.first} saw everything`, '💔', w, 1); w._mad = G.t; }
    if (ok && S.status) { for (const x of [p, q]) { const o = partnerOf(x); if (o && o !== p && o !== q) breakUp(x, o); } rel(p, q).s = rel(q, p).s = S.status; const k = { steady: 'steady', engaged: 'engage', married: 'marry' }[S.status], t = { steady: 'are going steady', engaged: 'are engaged', married: 'got married' }[S.status]; note(`${p.first} and ${q.first} ${t}!`, S.ic, p); snd(S.status === 'married' ? 'fanfare' : 'want'); for (const [a, b] of [[p, q], [q, p]]) { ev(a, k, b.id); remember(a, S.ic, `${{ steady: 'Going steady with', engaged: 'Engaged to', married: 'Married' }[S.status]} ${b.first}`, 1); } if (S.status === 'married') { for (const w of present()) if (w !== p && w !== q && big(w) && !asleep(w)) { stopAll(w); enqueue(w, { n: 'Celebrate', ic: '🎉', auto: true, gen: function* (a) { yield* wait(a, 10, { pose: 'cheer' }); } }); } if (p.hh !== q.hh) moveIn(p.hh ? q : p); } }
    if (S.split) breakUp(p, q);
    if (p._nudge) { p._nudge = 0; p.x = Math.floor(p.x) + .5; p.z = Math.floor(p.z) + .5; if (dist(p, q) < .5) { const c = around(q)[0]; if (c) { p.x = c[0] + .5; p.z = c[1] + .5; } } }
  });
}
function breakUp(a, b) { rel(a, b).s = rel(b, a).s = null; for (const [x, y] of [[a, b], [b, a]]) { ev(x, 'breakup'); if (x.hh) remember(x, '💔', `Broke up with ${y.first}`, 0); } note(`${a.first} and ${b.first} broke up`, '💔', a, 1); }
function moveIn(q) { if (fam().length >= 8) { note('The house is full: eight people at most', '🏠'); return; } q.hh = true; q.visit = null; q.away = q.away?.k === 'off' ? null : q.away; for (const s in q.skills) q.skills[s] = Math.min(q.skills[s], 4); const m = irnd(8, 45) * 100; pay(m); note(`${full(q)} moved in and brought ${money(m)}`, '📦', q); rollWants(q); q.fears = q.fears || []; ui('all'); }
/** looking after babies and toddlers */
const CARE = {
  feed: { n: 'Feed', ic: '🍼', prop: 'bottle', need: 'hunger', v: 95, dur: 12, pose: 'cook' }, change: { n: 'Change nappy', ic: '🧷', need: 'bladder', v: 120, dur: 7, pose: 'scrub', also: ['hygiene', 45] }, bathe: { n: 'Give a wash', ic: '🧽', need: 'hygiene', v: 110, dur: 10, pose: 'scrub' },
  cuddle: { n: 'Cuddle', ic: '🤱', need: 'social', v: 65, dur: 12, pose: 'hold', hold: 1 }, peek: { n: 'Play peekaboo', ic: '🙈', need: 'fun', v: 60, dur: 10, pose: 'wave' }, story: { n: 'Read a bedtime story', ic: '📖', need: 'energy', v: 25, dur: 18, pose: 'read', prop: 'book', also: ['fun', 25] },
  tuck: { n: 'Tuck into the crib', ic: '🌙', dur: 5, crib: 1 }, talk: { n: 'Teach to talk', ic: '🗣️', dur: 60, teach: 'talks', pose: 'crouch' }, walk: { n: 'Teach to walk', ic: '👣', dur: 60, teach: 'walks', pose: 'crouch' }, potty: { n: 'Potty training', ic: '🚽', dur: 60, teach: 'potty', pose: 'crouch' },
};
const careAct = (key, b, auto) => ({ n: CARE[key].n, ic: CARE[key].ic, who: b.first, auto, key: 'care:' + key, gen: p => doCare(p, b, key) });
function* doCare(p, b, key) {
  const c = CARE[key]; yield* withPerson(p, b, function* () {
    if (c.crib) { const cr = L.objs.find(o => o.type === 'crib' && freeSlot(b, o) >= 0); if (!cr) { note('There is no free crib. You will find one under Kids', '🌙', p); return; } b._hold = p; b._carried = p; if (b._cur) finish(b, true); release(b); pose(p, 'hold'); yield* wait(p, 1); const ok = yield* goto(p, cellsAround(cr)); b._carried = null; if (ok) { const x = Math.floor(p.x), z = Math.floor(p.z); b.x = x + .5; b.z = z + .5; sitOn(b, cr, 0); if (b.needs.energy < 60) { b._q = []; b._cur = null; if (b.age === 'toddler') enqueue(b, { n: 'Sleep', ic: '🌙', auto: true, gen: function* (q) { sitOn(q, cr, 0); yield* wait(q, 600, { pose: 'sleep', r: { energy: .45 }, tick: zzz(q), until: () => q.needs.energy > 97 }); } }); } } else { b.x = p.x; b.z = p.z; } }
    else { if (c.hold) b._carried = p; yield* wait(p, c.dur / (c.teach ? 1 + p.skills.charisma * .08 : 1), { pose: c.pose, prop: c.prop, tick: dt => { if (c.need) b.needs[c.need] = clamp(b.needs[c.need] + c.v / c.dur * dt); if (c.also) b.needs[c.also[0]] = clamp(b.needs[c.also[0]] + c.also[1] / c.dur * dt); b.needs.social = clamp(b.needs.social + .8 * dt); p.needs.social = clamp(p.needs.social + .5 * dt); if (c.teach) b[c.teach + 'P'] = (b[c.teach + 'P'] || 0) + dt * (1 + p.skills.charisma * .1); if (chance(dt * .25)) bubble(chance(.5) ? b : p, pick(['💗', '😊', '🧸', c.ic])); } }); if (c.hold) { b._carried = null; placeLittle(b, p); } if (c.teach && b[c.teach + 'P'] >= 110) { b[c.teach] = true; const t = { talks: 'learned to talk', walks: 'took a first step', potty: 'is potty trained' }[c.teach]; note(`${b.first} ${t}!`, c.ic, b); snd('skill'); sparkle(b); remember(p, c.ic, `Taught ${b.first}: ${t}`, 1); p.aspPts += 500; } }
    changeRel(p, b, 6, 3); ev(p, 'care');
  });
}
function placeLittle(b, p) { const f = [Math.sin(p.face), Math.cos(p.face)]; if (b._on) { const s = OBJ[b._on.o.type].slots[0]; const [x, z] = toWorld(b._on.o, s.on[0], s.on[2]); b.x = x; b.z = z; b._y = s.on[1]; return; } const c = around(p)[0] || [Math.floor(p.x), Math.floor(p.z)]; if (b.age === 'baby') lieAt(b, c[0] + .5, c[1] + .5, 0, 0); else { b.x = c[0] + .5; b.z = c[1] + .5; b._y = 0; } }
function socialOptions(p, q) {
  if (little(q)) { if (p.age === 'child' || little(p)) return ['cuddle', 'peek'].map(k => ['care', k]); const o = ['feed', 'change', 'bathe', 'cuddle', 'peek', 'story', 'tuck']; if (q.age === 'toddler') for (const [k, f] of [['talk', 'talks'], ['walk', 'walks'], ['potty', 'potty']]) if (!q[f]) o.push(k); if (q.potty) o.splice(1, 1); return o.map(k => ['care', k]); }
  if (little(p)) return []; const R = rel(p, q), out = [];
  for (const k in SOCIAL) { const S = SOCIAL[k]; if (S.min && R.d < S.min) continue; if (S.rom && !canRomance(p, q)) continue; if (k === 'steady' && (R.s || R.l < 12)) continue; if (k === 'engage' && R.s !== 'steady') continue; if (k === 'marry' && R.s !== 'engaged') continue; if (k === 'breakup' && !R.s) continue; if (k === 'pillow' && !q.hh && R.d < 40) continue; out.push(['soc', k]); }
  return out;
}
function* wishBaby(p, q) { yield* doSocial(p, q, 'hug'); if (dist(p, q) > 2.5) return; if (rel(p, q).d < 40) { bubble(q, '🙅'); return; } G.stork = { t: G.t + 1440 + rnd(0, 300), par: [p.id, q.id] }; for (const x of [p, q]) bubble(x, '👶'); burst(p.x, 1.8, p.z, 50, ['#ffd9e2', '#cfe8ff', '#ffffff'], { v: 1.3, up: 2 }); snd('want'); note(`${p.first} and ${q.first} wrote to the stork. Expect a delivery tomorrow`, '🪽', p); }

/* ---------- queue ---------- */
function enqueue(p, a, front) { if (p._q.length >= 8) return; front ? p._q.unshift(a) : p._q.push(a); if (!a.auto && p._cur?.a.auto && !p._hold) finish(p, true); ui('queue'); }
function finish(p, cancel) { const c = p._cur; if (!c) return; if (p._run) { p._abort = 1; return; } p._cur = null; if (cancel) { try { c.it.return(); } catch (e) { console.error(e); } } p._carry = null; p._rush = 0; p._use = null; p._busySoc = 0; if (!p.away) release(p); p._idle = 0; ui('queue'); }
function stopAll(p) { p._q = []; if (p._hold) return; finish(p, true); }
function cancelAct(p, i) { if (i < 0) finish(p, true); else p._q.splice(i, 1); ui('queue'); }
const objAct = (key, o, auto) => ({ n: ACTS[key].n, ic: ACTS[key].ic, key, o, auto, gen: p => ACTS[key].gen(p, o) });

/* ---------- free will ---------- */
const pull = v => Math.pow(clamp((100 - v) / 160, 0, 1.25), 2.4);
function decide(p) {
  const c = [], vis = !p.hh, h = hour(), night = h > 21.5 || h < 6;
  for (const o of L.objs) {
    if (o.fire || p._bad[o.id] > G.t - 90) continue; const d = OBJ[o.type]; if (vis && roomAt(o.x + .5, o.z + .5) === 0 && !d.slots) continue;
    for (const k of d.acts) { const A = ACTS[k]; if (!A || !A.ad || (vis && !A.v)) continue; if (!A.ok(p, o)) continue; if (d.slots && d.slots.length && freeSlot(p, o) < 0 && k !== 'tv') continue; let s = 0; for (const n in A.ad) s += A.ad[n] * pull(p.needs[n]); if (A.auto) s += A.auto(p, o); if (k === 'sleep') s *= night ? 2.6 : h > 9 && h < 20 ? .45 : 1; if (k === 'nap' && night) s *= .4; if (p._lastAct === k) s *= .55; if (s > 0) c.push([s * rnd(.75, 1.25) / (1 + Math.hypot(o.x - p.x, o.z - p.z) * .035), objAct(k, o, true)]); }
  }
  if (!little(p)) for (const q of present()) {
    if (q === p || asleep(q) && !little(q) || (!q.hh && !q.visit) || (!p.hh && !p.visit)) continue; const near = 1 / (1 + dist(p, q) * .05);
    if (little(q)) { if (!grown(p) && p.age !== 'teen' || !p.hh) continue; for (const [k, n] of [['feed', 'hunger'], ['change', 'bladder'], ['bathe', 'hygiene'], ['cuddle', 'social'], ['peek', 'fun']]) if (!(k === 'change' && q.potty)) { const s = pull(q.needs[n]) * 95; if (s > 7 && !q._hold && !present().some(w => w !== p && w._cur?.a.key?.startsWith('care:'))) c.push([s * near, careAct(k, q, true)]); } if (q.needs.energy < -10 && !q._on && has('crib').length) c.push([40, careAct('tuck', q, true)]); continue; }
    if (q._hold || q._busySoc) continue; const o = socialOptions(p, q).filter(([, k]) => { const S = SOCIAL[k]; if (S.status || S.split) return false; if (S.mean) return p.pers.nice < 5 && (q._mad > G.t - 200 || rel(p, q).d < 0 || chance(.05 * (5 - p.pers.nice))); if (S.rom) return (partnerOf(p) === q) || (!partnerOf(p) && !partnerOf(q) && chance(p.asp === 'romance' ? .5 : .16)); return true; });
    if (!o.length) continue; const [, k] = pick(o), S = SOCIAL[k]; let s = 42 * pull(p.needs.social) + 3 + (S.tr ? (p.pers[S.tr] - 5) : 0) + (partnerOf(p) === q && S.rom ? 3 : 0) + (S.fun || 0) * .4 * pull(p.needs.fun); if (acceptChance(p, q, S, k) < -5 && !S.mean) s *= .15; c.push([s * near * rnd(.7, 1.3), socialAct(k, q, true)]);
  }
  for (const o of L.objs) if (o._cat && !little(p)) c.push([5 * rnd() + 12 * pull(p.needs.fun), catAct(o, true)]);
  c.sort((a, b) => b[0] - a[0]); const t = c[0]; if (!t || t[0] < 4) return null; const pool = c.filter(x => x[0] > t[0] * .72).slice(0, 3); const r = pick(pool)[1]; p._lastAct = r.key; return r;
}
const catAct = (o, auto) => ({ n: 'Stroke the cat', ic: '🐈', key: 'cat', auto, gen: function* (p) { const c = o._cat; if (!c) return; for (let i = 0; i < 4 && Math.hypot(c.x - p.x, c.z - p.z) > 1.2; i++) { c.hold = G.t + 14; if (!(yield* goto(p, [[Math.floor(c.x), Math.floor(c.z)], ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [Math.floor(c.x) + a, Math.floor(c.z) + b])]))) return; } p.face = angTo(p, c.x, c.z); c.hold = G.t + 12; snd('purr', p); yield* wait(p, 9, { pose: 'crouch', r: { fun: 1.6, social: 1.6 }, tick: dt => { if (chance(dt * .5)) burst(c.x, .5, c.z, 1, ['#ff8fa8'], { v: .2, up: .8, g: 0, size: .09 }); } }); bubble(p, '🐈'); ev(p, 'catpet'); } });

/* ---------- time ---------- */
function workday(p) { return p.job && !JOBS[p.job.t].off.includes(weekday()); }
const isSchoolDay = () => weekday() < 5;
function dueSoon(p) { const h = hour(); if (p.job && workday(p) && p.wDay !== day()) { const s = JOBS[p.job.t].h[0]; return h > s - 1.6 && h < s + 1; } if (schoolAge(p) && isSchoolDay() && p.wDay !== day()) return h > 6.6 && h < 9; return false; }
const CURB = [14, LD + 1];
function* leaveFor(p, k, until, n) { p._rush = 1; const ok = yield* goto(p, [CURB, [CURB[0] + 1, CURB[1]], [CURB[0] - 1, CURB[1]]]); p._rush = 0; if (!ok) { note(`${p.first} cannot reach the street`, '🚧', p, 1); return; } p.away = { k, until, n }; p.x = CURB[0] + .5; p.z = CURB[1] + .5; }
function dailyRoutine(p) {
  if (!p.hh || p.away || p._leave) return; const h = hour();
  const go = (k, start, end, n, ic) => { p.wDay = day(); if (p._hold) { p._hold = null; } stopAll(p); if (p._on) release(p); sendCar(k === 'school' ? '#f2b134' : pick(['#3f7f86', '#b8473a', '#e9e4d6', '#3d5a98']), CURB[0], 14); snd('horn'); note(k === 'school' ? `The school bus is here for ${p.first}` : `${p.first}’s lift to work is here`, ic, p); enqueue(p, { n, ic, auto: false, key: 'commute', gen: q => leaveFor(q, k, day() * 1440 + end * 60, n) }); };
  if (p.job && workday(p) && p.wDay !== day()) { const [s, e] = JOBS[p.job.t].h; if (h >= s - .7 && h < s + 1) go('work', s, e, 'Go to work', JOBS[p.job.t].ic); }
  if (schoolAge(p) && isSchoolDay() && p.wDay !== day() && h >= 7.4 && h < 9) go('school', 8, 14.5, 'Go to school', '🎒');
  if (p.wDay === day() && !p.away && p.back !== day()) { const s = p.job ? JOBS[p.job.t].h[0] : 8; if (h > s + 1.5 && !p.missChecked && p._cur?.a.key !== 'commute' && !p._q.some(a => a.key === 'commute')) { p.missChecked = 1; p.back = day(); if (p.job) { p.job.perf -= 30; ev(p, 'missed'); note(`${p.first} missed work. The boss is not amused`, '⏰', p, 1); if (p.job.perf <= -100) fire(p); } else if (schoolAge(p)) { p.grade = clamp(p.grade - 10, 0, 100); note(`${p.first} skipped school`, '🎒', p, 1); } } }
}
const needFor = lv => ({ a: [0, 1, 2, 4, 5, 7, 8][lv], b: [0, 0, 1, 2, 4, 5, 7][lv], fr: [0, 0, 1, 2, 3, 4, 5][lv] });
function jobReady(p) { const J = JOBS[p.job.t], n = needFor(p.job.level + 1); return n.a != null && Math.floor(p.skills[J.sk[0]]) >= n.a && Math.floor(p.skills[J.sk[1]]) >= n.b && friendsOf(p).length >= n.fr; }
function fire(p) { const J = JOBS[p.job.t]; note(`${p.first} was let go from ${J.n}`, '📉', p, 1); remember(p, '📉', `Lost the job as ${J.t[p.job.level]}`, 0); ev(p, 'fired'); p.job = null; }
function comeHome(p) {
  const k = p.away.k; p.away = null; p.back = day(); p.missChecked = 0; p.x = CURB[0] + .5; p.z = CURB[1] + .5; release(p); const n = p.needs, low = (a, v) => n[a] = clamp(n[a] - v);
  if (k === 'work' && p.job) {
    const J = JOBS[p.job.t], m = p._mood; low('energy', 32); low('hunger', 38); low('fun', 26); low('comfort', 22); low('hygiene', 24); n.bladder = clamp(n.bladder - 20, -40, 100); n.social = clamp(n.social + 26); p.job.perf = clamp(p.job.perf + clamp(m * .45 + 8, -25, 45), -100, 120); pay(J.pay[p.job.level]); if (J.pay[p.job.level] >= 500) ev(p, 'earn'); let t = `${p.first} earned ${money(J.pay[p.job.level])}`;
    if (p.job.perf >= 60 && p.job.level < 6 && jobReady(p)) { p.job.level++; p.job.perf = 10; const b = J.pay[p.job.level] * 2; pay(b); t = `Promoted! ${p.first} is now ${J.t[p.job.level]}. Bonus: ${money(b)}`; remember(p, '📈', `Promoted to ${J.t[p.job.level]}`, 1); ev(p, 'promo'); snd('fanfare'); sparkle(p); enqueue(p, { n: 'Celebrate', ic: '🎉', auto: true, gen: function* (a) { yield* wait(a, 5, { pose: 'cheer' }); } }); } else if (p.job.perf <= -100) return fire(p); note(t, J.ic, p);
    if (chance(.2)) chanceCard(p);
  } else if (k === 'school') {
    low('energy', 22); low('hunger', 32); low('fun', 18); n.bladder = clamp(n.bladder - 15, -30, 100); n.social = clamp(n.social + 35); const g = p.grade; p.grade = clamp(p.grade + (p.hw ? -11 : 9) + p._mood * .05, 0, 100); if (letter(p.grade) !== letter(g)) { note(`${p.first}’s grade is now ${letter(p.grade)}`, '📝', p, p.grade < g); ev(p, p.grade > g ? 'grade' : 'badgrade'); if (p.grade > 90) { pay(100); remember(p, '🅰️', 'Straight As', 1); } } p.hw = true; note(`${p.first} is home with homework`, '🎒', p); if (chance(.3)) { const q = G.people.find(q => !q.hh && q.age === p.age && q.away?.k === 'off'); if (q) { invite(q, 'came home from school with ' + p.first); q.x = p.x + 1; } }
  }
}
const letter = g => g >= 90 ? 'A' : g >= 75 ? 'B' : g >= 55 ? 'C' : g >= 35 ? 'D' : 'F';
function chanceCard(p) { const c = pick(CARDS), J = JOBS[p.job.t]; dialog({ ic: J.ic, title: `${p.first} at work`, text: c[0], buttons: [[c[1], () => { const ok = chance(c[3] + p.skills.charisma * .02), v = J.pay[p.job.level] * (ok ? 2 : -1); pay(v); p.job.perf = clamp(p.job.perf + (ok ? 25 : -20)); note((ok ? c[4] : c[5]) + ` ${ok ? '+' : '−'}${money(Math.abs(v))}`, J.ic, p, !ok); snd(ok ? 'want' : 'bad'); }], [c[2], () => { }]] }); }
function payBills(p) { if (G.money < G.bill) { note('There is not enough money for the bills', '✉️', p, 1); return; } pay(-G.bill); G.bill = 0; G.billDay = null; note('Bills paid', '✉️', p); ui('money'); }

/* ---------- ages ---------- */
function growUp(p, silent) {
  const i = STAGES.indexOf(p.age); if (i >= STAGES.length - 1) return; const was = p.age; p.age = STAGES[i + 1]; p.days = 0; if (p._cur) finish(p, true); if (p._on) release(p); p._y = 0; p._carried = null;
  if (p.age === 'elder') { p.look.oldHair = p.look.hairc; p.look.hairc = 7; if (p.job) { p.pension = Math.round(JOBS[p.job.t].pay[p.job.level] * .4); note(`${p.first} retires with a pension of ${money(p.pension)} a day`, '🌅', p); p.job = null; } } else if (was !== 'adult') { const l = randomLook(p.g, p.age); Object.assign(p.look, { top: l.top, topc: l.topc, bottom: l.bottom, botc: l.botc, shoe: l.shoe }); if (was === 'baby') p.look.hair = l.hair; }
  for (const n in NEEDS) if (n !== 'room') p.needs[n] = Math.max(p.needs[n], 50); if (was === 'baby') { p.x = Math.floor(p.x) + .5; p.z = Math.floor(p.z) + .5; if (blockDirty) refreshBlock(); const c = findNearCell(p); p.x = c[0] + .5; p.z = c[1] + .5; }
  freshRig(p); pose(p, 'idle'); sparkle(p); burst(p.x, 1.2, p.z, 70, ['#ffe28a', '#ffffff', '#e8604c', '#6bbf73', '#4aa3d8'], { v: 1.4, up: 2.4, size: .07 }); snd('birthday'); note(`Happy birthday! ${p.first} is now ${p.age === 'adult' || p.age === 'elder' ? 'an' : 'a'} ${STAGE[p.age].n.toLowerCase()}`, '🎂', p); remember(p, '🎂', `Became ${p.age === 'adult' || p.age === 'elder' ? 'an' : 'a'} ${STAGE[p.age].n.toLowerCase()}`, 1);
  for (const id of p.parents) { const q = byId(id); if (q) ev(q, 'birthday', p.id); } if (p.age === 'child') { p.asp = 'growup'; p.wants = []; rollWants(p); } if (p.age === 'teen') { p.asp = 'fortune'; chooseAspiration(p); } ui('all');
}
function findNearCell(p) { const x = Math.floor(p.x), z = Math.floor(p.z); for (let r = 0; r < 9; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && walkable(x + a, z + b) && cost[pi(x + a, z + b)] < 4) return [x + a, z + b]; return [13, LD]; }
function die(p, why) {
  const finishIt = () => { for (const q of fam()) if (q !== p) { ev(q, 'died', p.id); remember(q, '🕯️', `${p.first} passed away`, 0); q.needs.social = clamp(q.needs.social - 40); stopAll(q); if (big(q)) enqueue(q, { n: 'Grieve', ic: '🕯️', auto: true, gen: function* (a) { yield* wait(a, 25, { pose: 'cry' }); } }); } burst(p.x, 1, p.z, 80, ['#ffffff', '#ffe9b0', '#cfe8ff'], { v: .7, up: 2.4, g: -.4, size: .09, glow: 1.6, life: 3 }); const c = findNearCell({ x: p.x, z: p.z }); if (p._cur) finish(p, true); release(p); const u = [[c[0], c[1]], [2, 2], [3, 2], [2, 4]].find(q => canPlace('urn', q[0], q[1], 0)); if (u) addObj('urn', u[0], u[1], 0, 0, { name: full(p) }); peopleG.remove(p._r.g); G.people = G.people.filter(q => q !== p); note(`${full(p)} ${why}. ${cap(they(p))} will be missed`, '🕯️', null, 1); snd('sad'); if (G.sel === p.id) G.sel = fam()[0]?.id; ui('all'); if (!fam().length) gameOver(); };
  const pl = p.age !== 'elder' && fam().filter(q => q !== p && big(q) && rel(q, p).l > 25)[0]; p._dying = 1; if (!pl) return finishIt();
  dialog({ ic: '🕯️', title: `${p.first} is slipping away`, text: `${pl.first} may plead for ${them(p)}. The closer the two are, the better the chance.`, buttons: [['Plead', () => { if (chance(.35 + rel(pl, p).l / 160)) { p._dying = 0; p.starve = 0; for (const n in NEEDS) p.needs[n] = Math.max(20, p.needs[n]); note(`${p.first} was given a second chance`, '🤍', p); snd('fanfare'); sparkle(p); remember(pl, '🤍', `Saved ${p.first}’s life`, 1); } else finishIt(); }], ['Let go', finishIt]] });
}
function mixLook(a, b, g) { const r = randomLook(g, 'child'), A = a.look, B = b.look; return { ...r, skin: clamp(Math.round(lerp(A.skin, B.skin, rnd())), 0, 6), hairc: pick([A.oldHair ?? A.hairc, B.oldHair ?? B.hairc]), eyes: pick([A.eyes, B.eyes]), fw: clamp(lerp(A.fw, B.fw, rnd()) + rnd(-.15, .15), 0, 1), jaw: clamp(lerp(A.jaw, B.jaw, rnd()), 0, 1), nose: clamp(lerp(A.nose, B.nose, rnd()) + rnd(-.15, .15), 0, 1), glasses: false }; }
function birth() {
  const [a, b] = G.stork.par.map(byId); G.stork = null; const M = a || b; if (!M) return; const g = pick(['f', 'm']), A = a || M, B2 = b || M; const pers = {}; for (const k in TRAITS) pers[k] = clamp(Math.round((A.pers[k] + B2.pers[k]) / 2 + rnd(-2.5, 2.5)), 0, 10);
  const k = mkPerson({ g, age: 'baby', hh: true, last: M.hh ? M.last : B2.last, look: mixLook(A, B2, g), pers, asp: 'growup', parents: [A.id, B2.id] }); initRun(k); G.people.push(k); freshRig(k);
  for (const q of G.people) if (q !== k && (q.hh || k.parents.includes(q.id))) { const par = k.parents.includes(q.id), sib = q.parents.some(i => k.parents.includes(i)); setKin(q, k, par ? 'child' : sib ? 'sibling' : 'family', par ? 'parent' : sib ? 'sibling' : 'family'); const R = rel(q, k), S = rel(k, q); R.d = S.d = par ? 60 : 30; R.l = S.l = par ? 45 : 20; R.met = S.met = 1; }
  const cr = L.objs.find(o => o.type === 'crib' && freeSlot(k, o) >= 0); if (cr) { const c = cellsAround(cr)[0] || [cr.x, cr.z]; k.x = c[0] + .5; k.z = c[1] + .5; sitOn(k, cr, 0, 'baby'); } else { const c = findNearCell(M.away ? { x: 13, z: 13 } : M); lieAt(k, c[0] + .5, c[1] + .5, 0, 0); } pose(k, 'baby');
  burst(k.x, 1, k.z, 60, ['#ffd9e2', '#cfe8ff', '#ffffff'], { v: 1.2, up: 2 }); snd('fanfare'); for (const q of [A, B2]) { ev(q, 'baby'); remember(q, '👶', `${k.first} was born`, 1); } ui('all');
  dialog({ ic: '👶', title: g === 'f' ? 'It’s a girl!' : 'It’s a boy!', text: cr ? 'The stork left a bundle in the crib. What is the name?' : 'The stork left a bundle on the floor, as there is no crib yet. What is the name?', input: k.first, buttons: [['Welcome home', v => { if (v) k.first = v; ui('all'); }]] });
}

/* ---------- neighbours, visits, parties ---------- */
function doorCell() { for (const k in L.walls) if (L.walls[k].t === 1) { const [a, b] = sides(k), A = roomAt(...a), B2 = roomAt(...b); if (!A !== !B2) { const o = A ? b : a; if (findPath(CURB[0], CURB[1], [o])) return { out: o, inn: A ? a : b }; } } return { out: [13, LD - 4], inn: [13, LD - 5] }; }
function bring(q, x) { q.away = null; q.x = x; q.z = LD + 1.5; q._q = []; q._cur = null; q._on = null; q._hold = null; q._pose = 'idle'; q._y = 0; for (const n in NEEDS) q.needs[n] = irnd(30, 80); if (!q._r) freshRig(q); }
function invite(q, why) { if (q.away?.k !== 'off') return; bring(q, chance(.5) ? -8 : LW + 8); q.visit = G.t + 300; const d = doorCell(); enqueue(q, { n: 'Visit', ic: '🚪', auto: false, gen: function* (p) { yield* goto(p, [d.out]); pose(p, 'wave'); bubble(p, '👋'); snd('bell'); note(`${q.first} ${why || 'is here'}`, '🚪', q); yield* wait(p, 3); yield* goto(p, [d.inn]); } }); }
function goHome(q) { q.visit = null; stopAll(q); enqueue(q, { n: 'Go home', ic: '🏠', auto: false, gen: function* (p) { bubble(p, '👋'); const x = p.x > LW / 2 ? LW + 9 : -9; yield* goto(p, [[x, LD + 1], [x, LD]]); p.away = { k: 'off' }; } }); }
function stroll() { const c = G.people.filter(q => !q.hh && q.away?.k === 'off'); if (!c.length) return; const q = pick(c), l = chance(.5); bring(q, l ? -12 : LW + 12); const kn = fam().some(f => f.rel[q.id]?.met); enqueue(q, { n: 'Take a walk', ic: '🚶', auto: false, gen: function* (p) { yield* goto(p, [[CURB[0] + irnd(-2, 2), LD + 1]]); pose(p, 'wave'); p.face = Math.PI; yield* wait(p, 4); if (chance(kn ? .55 : .4) && hour() < 20 && fam().some(f => !f.away)) { p.visit = G.t + 240; const d = doorCell(); note(`${p.first} from the neighbourhood is dropping by`, '👋', p); yield* goto(p, [d.out]); snd('bell'); yield* wait(p, 3); yield* goto(p, [d.inn]); return; } yield* goto(p, [[l ? LW + 12 : -12, LD + 1]]); p.away = { k: 'off' }; } }); }
function startParty(p) { const g = G.people.filter(q => !q.hh && q.away?.k === 'off' && q.age !== 'child').sort((a, b) => (p.rel[b.id]?.d || 0) - (p.rel[a.id]?.d || 0)).slice(0, 5); G.party = { host: p.id, end: G.t + 300, n: 0, sum: 0 }; g.forEach((q, i) => setTimeout(() => G && G.party && invite(q, 'came to the party'), 400 + i * 1500)); note('Party! Feed people, put on music and keep them talking', '🎉', p); snd('fanfare'); }
function endParty() { const P = G.party, host = byId(P.host); G.party = null; const s = P.n ? P.sum / P.n : 0; const t = s > 45 ? 'A legendary party. People will talk about it for weeks' : s > 22 ? 'A really good party' : s > 0 ? 'A quiet party. The crisps were nice' : 'The party was a flop'; note(t, '🎉', host, s <= 0); if (host && s > 22) { ev(host, 'party'); remember(host, '🎉', 'Threw a great party', 1); } for (const q of present()) if (q.visit) goHome(q); }
const PHONE = {
  pizza: { n: 'Order pizza ($30)', ic: '🍕', ok: () => G.money >= 30, f: p => { pay(-30); G.pizza = G.t + 25; note('Pizza is on its way', '🍕', p); } },
  party: { n: 'Throw a party ($100)', ic: '🎉', ok: () => G.money >= 100 && !G.party && hour() > 9 && hour() < 21, f: p => { pay(-100); startParty(p); } },
  job: { n: 'Ask about jobs', ic: '💼', ok: p => p.age === 'adult', f: p => openJobs(p) },
  cleaner: { n: 'Hire a cleaner ($90)', ic: '🧹', ok: () => G.money >= 90, f: p => { pay(-90); for (const o of [...L.objs]) { if (o.type === 'dish' || o.type === 'puddle') { burst(o.x + .5, .5, o.z + .5, 6, ['#ffffff']); removeObj(o); } o.dirt = 0; } note('Everything sparkles', '🧹', p); } },
  fix: { n: 'Call a repair service ($120)', ic: '🔧', ok: () => G.money >= 120 && L.objs.some(o => o.broken), f: p => { pay(-120); L.objs.forEach(o => o.broken = false); note('Everything works again', '🔧', p); } },
  bills: { n: 'Pay bills by phone', ic: '✉️', ok: () => G.bill > 0, f: payBills },
  adopt: { n: 'Adopt a child', ic: '🧒', ok: p => grown(p) && fam().length < 8 && !G.adopt, f: p => { G.adopt = { t: G.t + 720 + rnd(200), par: p.id }; note('The agency will bring a child tomorrow', '🧒', p); } },
};
const phoneAct = (k, o) => ({ n: PHONE[k].n.replace(/ \(.*/, ''), ic: PHONE[k].ic, key: 'phone', gen: function* (p) { if (!(yield* use(p, o))) return; snd('ring', p); yield* wait(p, 6, { pose: 'phone', prop: 'phone' }); PHONE[k].f(p); } });
const inviteAct = (q, o) => ({ n: 'Invite ' + q.first, ic: '📞', key: 'phone', gen: function* (p) { if (!(yield* use(p, o))) return; snd('ring', p); yield* wait(p, 5, { pose: 'phone', prop: 'phone' }); if (hour() < 7.5 || hour() > 22) { note(`${q.first} was asleep and is not pleased`, '📞', p, 1); changeRel(p, q, -5, 0); return; } if (rel(q, p).d < -20) { note(`${q.first} hung up`, '📞', p, 1); return; } p.needs.social = clamp(p.needs.social + 12); invite(q); note(`${q.first} is on the way`, '📞', p); } });
function adoptNow() { const par = byId(G.adopt.par); G.adopt = null; if (!par) return; const g = pick(['f', 'm']), k = mkPerson({ g, age: 'child', hh: true, last: par.last, parents: [par.id, ...(partnerOf(par)?.hh ? [partnerOf(par).id] : [])] }); initRun(k); G.people.push(k); freshRig(k); k.x = CURB[0] + .5; k.z = CURB[1] + .5; sendCar('#6a9f8a', CURB[0], 8); for (const q of fam()) if (q !== k) { const pa = k.parents.includes(q.id); setKin(q, k, pa ? 'child' : 'sibling', pa ? 'parent' : 'sibling'); rel(q, k).d = rel(k, q).d = 25; rel(q, k).met = rel(k, q).met = 1; } rollWants(k); note(`Welcome home, ${k.first}!`, '🧒', k); snd('fanfare'); remember(par, '🧒', `Adopted ${k.first}`, 1); ui('all'); }

/* ---------- the tick ---------- */
/** run one step of the current activity; it may ask to be cancelled from within (a fire, a birthday) */
function advance(p, dt) { let r; p._run = 1; try { r = p._cur.it.next(dt); } catch (e) { console.error('action ' + p._cur?.a.n, e); r = { done: true }; } p._run = 0; if (p._abort) { p._abort = 0; finish(p, true); } else if (r.done && p._cur) finish(p); }
function tickPerson(p, dt) {
  if (p.away) { if (p.away.until && G.t >= p.away.until) comeHome(p); return; } if (p._dying) return;
  const n = p.needs, sl = asleep(p), P = p.pers;
  for (const k in NEEDS) { if (k === 'room') { const r = roomScore(p.x, p.z); n.room += (r - n.room) * Math.min(1, dt * .06); continue; } let d = NEEDS[k].dec; if (sl) d *= k === 'energy' ? 0 : k === 'bladder' ? .4 : .3; if (k === 'hygiene') d *= 1.25 - P.neat * .05; if (k === 'social') d *= .7 + P.outgoing * .06; if (k === 'fun') d *= .7 + P.playful * .06; if (k === 'comfort' && p._on) d *= .2; if (k === 'energy' && P.active > 6) d *= .9; if (little(p)) d *= .8; n[k] = clamp(n[k] - d * dt); }
  p._mood = mood(p); p.aspS = p.lifeDone ? Math.max(p.aspS, 85) : p.aspS - Math.sign(p.aspS) * .012 * dt;
  if (!p.hh) { for (const k of ['hunger', 'energy']) n[k] = Math.max(n[k], 0); n.bladder = Math.max(n.bladder, -70); if (p.visit && (G.t > p.visit || hour() > 23.2) && !G.party) goHome(p); }
  if (p._carried) { const q = p._carried, f = [Math.sin(q._f), Math.cos(q._f)]; lieAt(p, q.x + f[0] * .2, q.z + f[1] * .2, q._r.P.q * 1.02, q._f + Math.PI / 2); p._f = p.face; pose(p, p.needs.energy < 10 ? 'sleep' : 'baby'); return; }
  if (p.age === 'baby') { if (n.energy < -20) p._bs = 1; if (n.energy > 92) p._bs = 0; if (p._bs) { n.energy = clamp(n.energy + .5 * dt); if (p._pose !== 'sleep') pose(p, 'sleep'); zzz(p)(dt); } else if (p._pose !== 'baby') pose(p, 'baby'); if (n.bladder < -96) { n.bladder = 60; n.hygiene = clamp(n.hygiene - 50); } if (Math.min(n.hunger, n.hygiene, n.social) < -25 && !p._bs && chance(dt * .16)) { bubble(p, n.hunger < -25 ? '🍼' : n.hygiene < -25 ? '🧷' : '😢'); snd('cry', p); } n.hunger = Math.max(n.hunger, -90); return; }
  if (n.bladder <= -98 && !p._on) { n.bladder = 85; n.hygiene = clamp(n.hygiene - 70); if (p.age !== 'toddler' || !p.walksDiaper) { const x = Math.floor(p.x), z = Math.floor(p.z); if (inLot(x, z) && p.age !== 'toddler') { addObj('puddle', x, z); } } if (big(p)) { note(`${p.first} did not make it in time`, '💦', p, 1); ev(p, 'accident'); remember(p, '💦', 'An unfortunate accident', 0); if (!p._hold) { stopAll(p); enqueue(p, { n: 'Embarrassed', ic: '😳', auto: true, gen: function* (a) { bubble(a, '😳'); yield* wait(a, 6, { pose: 'cry' }); } }); } } }
  if (n.energy <= -97 && !sl && !p._hold && !p._on && p._cur?.a.key !== 'faint') { stopAll(p); if (big(p)) { note(`${p.first} fell asleep on the floor`, '😵', p, 1); ev(p, 'faint'); } enqueue(p, { n: 'Collapsed', ic: '😵', key: 'faint', auto: false, gen: function* (a) { const x = a.x, z = a.z; lieAt(a, x, z, .02, a.face); pose(a, 'sleep'); a._on = { o: {}, si: [], exit: [Math.floor(x), Math.floor(z)] }; yield* wait(a, 200, { r: { energy: .3 }, tick: zzz(a), until: () => a.needs.energy > -40 }); } }); }
  if (n.hunger <= -98 && p.hh) { p.starve = (p.starve || 0) + dt; if (p.starve > 300 && !p.warned) { p.warned = 1; note(`${p.first} is starving and needs food now`, '🍽️', p, 1); } if (little(p)) p.starve = 0; if (p.starve > 1440) { die(p, 'starved'); return; } } else { p.starve = 0; p.warned = 0; }
  if (p._hold) { if (p._hold.away || !p._hold._busySoc) p._hold = null; else return; }
  if (p._cur) { advance(p, dt); return; }
  if (p._q.length) { const a = p._q.shift(); p._cur = { a, it: a.gen(p) }; ui('queue'); advance(p, 0); return; }
  if (p._pose !== 'idle' && !POSE_IDLE[p._pose]) pose(p, 'idle'); p._pose = n.bladder < -65 ? 'desperate' : n.energy < -70 ? 'tired' : n.hunger < -75 ? 'hungry' : 'idle';
  if (chance(dt * .035)) { const w = Object.keys(NEEDS).reduce((a, b) => n[a] < n[b] ? a : b); if (n[w] < -30) bubble(p, { hunger: '🍔', comfort: '🛋️', bladder: '🚽', hygiene: '🚿', energy: '🛏️', fun: '🎮', social: '👥', room: '🧹' }[w], 1); }
  p._idle += dt; const patience = p.id === G.sel ? 9 : 2.5; if (p._idle > patience && (G.opts.will || !p.hh) && (p.hh || p.visit)) { p._idle = rnd(-1, 1.5); const a = decide(p); if (a) enqueue(p, a); else if (chance(.4)) { const c = [Math.floor(p.x) + irnd(-4, 4), Math.floor(p.z) + irnd(-4, 4)]; if (walkable(...c) && cost[pi(...c)] < 3 && (roomAt(...c) || !roomAt(p.x, p.z))) enqueue(p, { n: 'Wander', ic: '🚶', auto: true, gen: function* (q) { yield* goto(q, [c]); } }); } }
  if (!p.hh && !p.visit && !p.away && !p._cur && !p._q.length) p.away = { k: 'off' };
}
const POSE_IDLE = { idle: 1, desperate: 1, tired: 1, hungry: 1 };
let lastMin = -1, lastHour = -1;
function tick(dt) {
  G.t += dt; for (const p of [...G.people]) tickPerson(p, dt); tickCats(dt);
  if (G.food && (G.t > G.food.until || G.food.n <= 0)) G.food = null;
  const m = Math.floor(G.t); if (m === lastMin) return; lastMin = m;
  for (const p of fam()) dailyRoutine(p); if (m % 5 === 0) refreshRooms();
  for (const o of L.objs) { if (o.fire && G.t - o.fire > 90) { o.fire = null; o.broken = true; } }
  if (G.stork && G.t >= G.stork.t) birth(); if (G.adopt && G.t >= G.adopt.t && hour() > 8 && hour() < 20) adoptNow();
  if (G.pizza && G.t >= G.pizza) { G.pizza = null; sendCar('#d9362f', CURB[0] - 3, 6); const s = fam().find(q => !q.away && big(q)); if (s) { G.food = { at: [[CURB[0] - 3, LD + 1], [CURB[0] - 4, LD + 1]], amt: 85, q: 5, n: 8, until: G.t + 200 }; note('The pizza is here. It waits by the street', '🍕'); snd('horn'); for (const f of present()) if ((f.hh || f.visit) && big(f) && !asleep(f) && f.needs.hunger < 75) enqueue(f, { n: 'Eat pizza', ic: '🍕', key: 'eatserved', gen: grabFood }); } }
  if (G.party) { for (const q of present()) if (q.visit) { G.party.n++; G.party.sum += q._mood * .6 + (byId(G.party.host)?.rel[q.id]?.d || 0) * .4; } if (G.t > G.party.end) endParty(); }
  const h = Math.floor(G.t / 60); if (h === lastHour) return; lastHour = h; const H = h % 24;
  if (H >= 9 && H <= 20 && present().filter(q => !q.hh).length < 2 && chance(.5)) stroll(); if (H > 6 && H < 23 && chance(.6)) sendCar(pick(['#b8473a', '#e9e4d6', '#3d5a98', '#5a7d5a', '#2c2e35', '#d9a52e']));
  if (H === 6) for (const p of fam()) if (big(p)) rollWants(p);
  if (H === 10) { const d = day(); if (d && d % 3 === 0) { const v = L.objs.reduce((s, o) => s + OBJ[o.type].p, 0) + Object.keys(L.walls).length * 40; G.bill = (G.bill || 0) + Math.round(40 + v * .008 + fam().length * 12); G.billDay = G.billDay ?? d; note(`Bills have arrived: ${money(G.bill)}. Click the mailbox to pay`, '✉️'); } if (G.billDay != null && d - G.billDay === 3) note('The bills are overdue. In two days the bailiff takes something', '✉️', null, 1); if (G.billDay != null && d - G.billDay >= 5) { const c = L.objs.filter(o => OBJ[o.type].p > 150 && !o._u.some(Boolean)).sort((a, b) => OBJ[b.type].p - OBJ[a.type].p)[1]; if (c) { note(`Unpaid bills: the bailiff took the ${OBJ[c.type].n.toLowerCase()}`, '📦', null, 1); removeObj(c); lotVer++; refreshRooms(); for (const p of fam()) ev(p, 'repo'); } G.bill = 0; G.billDay = null; } for (const p of fam()) if (p.pension) pay(p.pension); }
  if (H === 18 && G.opts.aging) for (const p of [...fam()]) { p.days++; const S = STAGE[p.age]; if (p.age === 'elder') { if (p.days >= S.days + p.life + (p.aspS > 50 ? 4 : 0)) die(p, 'died peacefully of old age'); } else if (p.days >= S.days) growUp(p); else if (p.days === S.days - 1) note(`${p.first} has a birthday tomorrow`, '🎂', p); }
  if (H === 0) for (const p of G.people) for (const id in p.rel) { const R = p.rel[id]; if (R.met) R.d = clamp(R.d + (R.l - R.d) * .12 - (R.d > 0 && !kin(p, { id }) ? 1.2 : 0)); }
  autosave();
}
/* cats have only opinions */
function tickCats(dt) {
  for (const o of L.objs) { if (o.type !== 'catbed') continue; let c = o._cat; if (!c) { c = o._cat = { rig: buildCat(OBJ.catbed.cols[o.c || 0]), x: o.x + .5, z: o.z + .5, y: .1, f: 0, s: 'bed', t: rnd(20, 60), path: [] }; peopleG.add(c.rig.g); }
    if (c.hold > G.t) { c.path = []; c.s = 'sit'; continue; } c.t -= dt;
    if (c.path.length) { let st = 1.5 * dt; while (st > 0 && c.path.length) { const [a, b] = c.path[0], tx = a + .5, tz = b + .5, d = Math.hypot(tx - c.x, tz - c.z); if (d > .01) c.f = Math.atan2(tx - c.x, tz - c.z); if (d <= st) { c.x = tx; c.z = tz; c.path.shift(); st -= d; } else { c.x += (tx - c.x) / d * st; c.z += (tz - c.z) / d * st; st = 0; } } if (!c.path.length) { if (c.home) { c.x = o.x + .5; c.z = o.z + .5; c.s = 'bed'; c.t = rnd(60, 200); } else { c.s = 'sit'; c.t = rnd(8, 40); } } }
    else if (c.t <= 0) { const s = c.s === 'bed' ? cellsAround(o)[0] : [Math.floor(c.x), Math.floor(c.z)]; if (!s) { c.t = 20; continue; } c.home = chance(.25); const g = c.home ? cellsAround(o) : [[irnd(2, LW - 3), irnd(2, LD - 3)]]; const pt = findPath(s[0], s[1], g); if (pt && pt.length < 26) { c.path = pt; c.s = 'walk'; c.x = s[0] + .5; c.z = s[1] + .5; } else c.t = 3; }
  }
}

/* ---------- new game, save, load ---------- */
const FLAT = { version: 1 };
function newGame(family, houseKind) {
  clearWorld(); G = { v: 1, nid: 1, fam: family.name, money: 0, t: 8 * 60, people: [], opts: { aging: true, will: true, music: .5, sound: .7, season: 'auto', gfx: 'auto', walls: 'cut', ...(window.prefs || {}), aging: true, will: true }, bill: 0, sel: null };
  L = houseKind === 'empty' ? emptyLot() : cottage(); G.lot = L; G.money = houseKind === 'empty' ? 24000 : 6500;
  const kids = []; family.members.forEach((m, i) => { const p = mkPerson({ ...m, last: m.last || family.name, hh: true }); kids.push(p); G.people.push(p); });
  kids.forEach((a, i) => kids.forEach((b, j) => { if (j <= i) return; const am = family.members[i], bm = family.members[j]; let k = am.rel?.[j] || autoRel(a, b); if (k === 'partner') { rel(a, b).s = rel(b, a).s = 'married'; } else if (k === 'parent') { setKin(a, b, 'child', 'parent'); b.parents.push(a.id); } else if (k === 'child') { setKin(a, b, 'parent', 'child'); a.parents.push(b.id); } else if (k === 'sibling') setKin(a, b, 'sibling'); const v = { partner: [70, 60], parent: [55, 50], child: [55, 50], sibling: [40, 35], friend: [45, 35] }[k] || [20, 10]; for (const R of [rel(a, b), rel(b, a)]) { R.d = v[0]; R.l = v[1]; R.met = 1; } if (k === 'partner') { a.kissed.push(b.id); b.kissed.push(a.id); } }));
  for (const n of NEIGHBOURS) { const p = mkPerson({ ...n, look: { ...n.look, fw: rnd(), jaw: rnd(), nose: rnd(), shoe: pick([9, 10, 11]), glasses: n.first === 'Imani' || n.first === 'Beatrix' } }); p.away = { k: 'off' }; G.people.push(p); }
  const pep = G.people.filter(p => p.last === 'Pepperkorn'); if (pep.length > 1) { setKin(pep[0], pep[1], 'child', 'parent'); rel(pep[0], pep[1]).d = rel(pep[0], pep[1]).l = 60; } const mo = G.people.filter(p => !p.hh && p.last === 'Moreau'); if (mo.length > 1) setKin(mo[0], mo[1], 'child', 'parent');
  G.sel = G.people[0].id; startWorld(true); const f = fam(); f.forEach((p, i) => { p.x = 12.5 + (i % 4); p.z = LD - 3.5 + Math.floor(i / 4); p.face = p._f = 0; if (p.age === 'baby') { const cr = L.objs.find(o => o.type === 'crib'); if (cr) { sitOn(p, cr, 0, 'baby'); } else lieAt(p, 12.5, 12.5, 0, 0); } if (big(p)) rollWants(p); });
}
const autoRel = (a, b) => { const A = STAGES.indexOf(a.age), B2 = STAGES.indexOf(b.age); return grown(a) && !grown(b) ? 'parent' : !grown(a) && grown(b) ? 'child' : !grown(a) && !grown(b) ? 'sibling' : 'friend'; };
function clearWorld() { wipe(wallG); wipe(floorG); wipe(roofG); wipe(shadowG); objG.clear(); peopleG.clear(); cars.forEach(c => scene.remove(c.g)); cars.length = 0; roomOf.fill(0); L = null; }
function startWorld(fresh) { L.objs.forEach(o => { o._u = []; o._cat = null; o._m = null; meshObj(o); }); wallMode = G.opts.walls || 'cut'; rebuildLot(); refreshBlock(); G.people.forEach(p => { initRun(p); if (p.hh || !p.away || p.away.k !== 'off') freshRig(p); }); lastMin = lastHour = -1; if (!fresh) G.people.forEach(p => { if (p.age === 'baby' && p.crib) { const c = objById(p.crib); if (c) sitOn(p, c, 0, 'baby'); else lieAt(p, p.x, p.z, 0, 0); } else if (p.age === 'baby') lieAt(p, p.x, p.z, 0, 0); if (!p.hh && !p.away) p.away = { k: 'off' }; }); lastSky = -99; }

/* ---------- houses ---------- */
function rectWalls(x0, z0, x1, z1, a, b) { for (let x = x0; x < x1; x++) { L.walls[wk('h', x, z0)] = { t: 0, a, b }; L.walls[wk('h', x, z1)] = { t: 0, a: b, b: a }; } for (let z = z0; z < z1; z++) { L.walls[wk('v', x0, z)] = { t: 0, a, b }; L.walls[wk('v', x1, z)] = { t: 0, a: b, b: a }; } }
function fillFloor(x0, z0, x1, z1, f) { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) L.floor[idx(x, z)] = f; }
function paintRect(x0, z0, x1, z1, p) { for (let x = x0; x < x1; x++) { if (L.walls[wk('h', x, z0)]) L.walls[wk('h', x, z0)].b = p; if (L.walls[wk('h', x, z1)]) L.walls[wk('h', x, z1)].a = p; } for (let z = z0; z < z1; z++) { if (L.walls[wk('v', x0, z)]) L.walls[wk('v', x0, z)].b = p; if (L.walls[wk('v', x1, z)]) L.walls[wk('v', x1, z)].a = p; } }
const O = (t, x, z, r = 0, c = 0, e) => L.objs.push({ id: L.nid++, type: t, x, z, r, c, ...e });
function emptyLot() { L = newLot(); O('mailbox', 11, LD - 1); O('tree', 2, 3); O('pine', 23, 2); O('tree', 23, 17, 0, 1); fillFloor(13, LD - 4, 15, LD, 'stone'); return L; }
function cottage() {
  L = newLot(); const S = 'siding'; rectWalls(6, 5, 20, 15, S, 'plain');
  for (let x = 6; x < 20; x++) L.walls[wk('h', x, 10)] = { t: 0, a: 'plain', b: 'plain' }; for (let z = 5; z < 10; z++) { L.walls[wk('v', 11, z)] = { t: 0, a: 'plain', b: 'plain' }; L.walls[wk('v', 14, z)] = { t: 0, a: 'plain', b: 'plain' }; } for (const z of [10, 11, 14]) L.walls[wk('v', 13, z)] = { t: 0, a: 'plain', b: 'plain' };
  fillFloor(6, 10, 13, 15, 'oak'); fillFloor(13, 10, 20, 15, 'cream'); fillFloor(6, 5, 11, 10, 'blue'); fillFloor(11, 5, 14, 10, 'mint'); fillFloor(14, 5, 20, 10, 'oak'); paintRect(6, 10, 13, 15, 'teal'); paintRect(13, 10, 20, 15, 'peach'); paintRect(6, 5, 11, 10, 'sky'); paintRect(11, 5, 14, 10, 'bath'); paintRect(14, 5, 20, 10, 'flora');
  for (const k of ['h10,15', 'h9,10', 'h12,10', 'h15,10']) L.walls[k].t = 1; for (const k of ['h7,15', 'h8,15', 'h12,15', 'h15,15', 'h16,15', 'h18,15', 'v6,11', 'v6,7', 'v20,12', 'v20,13', 'v20,7', 'h8,5', 'h12,5', 'h16,5', 'h18,5']) L.walls[k].t = 2;
  fillFloor(10, 15, 11, 19, 'stone'); fillFloor(10, 19, 15, 20, 'stone'); fillFloor(14, 20, 15, LD, 'stone'); fillFloor(20, 10, 24, 15, 'stone');
  O('tv', 6, 12, 1); O('rug', 7, 12, 0, 0); O('coffee', 8, 12, 1); O('sofa', 10, 12, 3); O('bookcase', 6, 10); O('stereo', 7, 10); O('phone', 10, 10, 0, 1); O('lamp', 6, 14); O('xmas', 12, 14); O('painting', 8, 10, 0);
  O('fridge', 16, 10); O('counter', 17, 10); O('stove', 18, 10); O('ksink', 19, 10); O('table', 16, 13); O('chair', 16, 12, 0); O('chair', 17, 12, 0); O('chair', 16, 14, 2); O('chair', 17, 14, 2); O('plant', 19, 14); O('lamp', 13, 14, 0, 1);
  O('bed2', 7, 5, 0, 1); O('nightstand', 6, 5); O('nightstand', 9, 5); O('dresser', 6, 8, 1); O('mirror', 10, 6, 3); O('painting', 10, 8, 3);
  O('toilet', 11, 5); O('basin', 12, 5); O('shower', 13, 5); O('tub', 13, 7, 3); O('lamp', 11, 8, 0, 2);
  O('bed1', 14, 5, 0, 2); O('bed1', 19, 5, 0, 0); O('computer', 16, 5); O('easel', 18, 8, 3); O('lamp', 14, 8, 0, 0); O('toybox', 19, 9, 3);
  O('grill', 23, 11, 3); O('bench', 21, 14, 2); O('mailbox', 12, LD - 1); O('tree', 2, 3); O('pine', 23, 2); O('tree', 2, 17, 0, 1); O('pine', 4, 9); O('roses', 7, 15); O('roses', 8, 15, 0, 1); O('roses', 12, 15, 0, 2); O('roses', 16, 15); O('roses', 17, 15, 0, 1); O('lantern', 9, 18); O('lantern', 15, 20); O('hedge', 0, LD - 1); O('hedge', 1, LD - 1); O('hedge', 2, LD - 1); O('hedge', 3, LD - 1); O('hedge', 22, LD - 1); O('hedge', 23, LD - 1); O('hedge', 24, LD - 1); O('hedge', 25, LD - 1); O('tree', 20, 18, 0, 2);
  return L;
}
