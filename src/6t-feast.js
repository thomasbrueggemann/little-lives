/* ============================================================
   Food, garden, weather and feasts: the rules.
     G.fst   { crop: {kind: n}, left: [{i, n, q, d}], last: [dishes], honey, jam, comp,
               fam: {i, by, id, k: [who can do it]}, pln: the planned feast, … }
     p.ck    { f favourite dish, h hated dish, v no meat, c how often cooked, q best result, e how often eaten }
     food on a table is an object 'platter': colour = row in FOOD, n portions, q quality, u good until, f for everybody
   ============================================================ */
const FG = () => { const f = G.fst || (G.fst = {}); return f.crop ? f : Object.assign(f, { crop: {}, left: [], last: [], honey: 0, jam: 0, comp: 0, done: {}, said: {}, ...f }); };
/** a number between 0 and 1 that always stays the same for this person */
const quirkOf = (p, n) => { let h = Math.imul(p.id * 131 + n * 7919 + 17, 2654435761) >>> 0; h = Math.imul(h ^ h >>> 15, 2246822519) >>> 0; return ((h ^ h >>> 13) >>> 0) % 9973 / 9973; };
/** true at most once in so many days: for lines nobody has asked for */
const sayOnce = (k, days) => { const s = FG().said; if (s[k] > day() - days) return false; s[k] = day(); return true; };
const sameRoom = (p, q, d = 7) => dist(p, q) < d && roomAt(p.x, p.z) === roomAt(q.x, q.z), freeNow = q => !q.away && !q._hold && !q._busySoc && !asleep(q) && !q.svc && !q.ghost && !q._dying;
const cellsAt = o => { const b = OBJ[o.type].layer && L.objs.find(q => !OBJ[q.type].layer && cellsOf(q).some(c => c[0] === o.x && c[1] === o.z)); return cellsAround(b || o); };
/** how much p likes work with plants; about 0 to 10 */
const green = p => (typeof hobbyLv === 'function' ? hobbyLv(p, 'nature') * 1.5 : 0) + quirkOf(p, 9) * 8 - 1 + (p.age === 'elder' ? 2 : 0);

/* ---------- who likes what ---------- */
const MEATY = i => !FOOD[i].v;
function tasteOf(p) {
  if (p.ck) return p.ck; const v = quirkOf(p, 3) < (p.pers.nice > 7 ? .24 : .09) ? 1 : 0, l = FOOD.map((f, i) => i).filter(i => FOOD[i].at && FOOD[i].at !== 'j' && FOOD[i].R[2] < 8 && (!v || FOOD[i].v)); let f = l[Math.floor(quirkOf(p, 1) * l.length)], h = l[Math.floor(quirkOf(p, 2) * l.length)]; if (p.me?.f?.dish >= 0 && !(v && MEATY(p.me.f.dish))) f = p.me.f.dish; if (h === f) h = l[(l.indexOf(f) + 7) % l.length];
  const t = p.ck = { f, h, v, c: {}, q: {}, e: {} }; for (let i = 0; i < 12; i++) if (p.rec >> i & 1) t.c[i] = 1; return t;
}
/** about −3 to +3 */
const likesDish = (p, i) => { const t = tasteOf(p), f = FOOD[i]; return i === t.f ? 2.6 : i === t.h ? -2.6 : t.v && !f.v ? -2.4 : (['child', 'toddler'].includes(p.age) && /cabbage|spinach|courgette|leek/.test(f.crop || '') ? -1 : 0) + (/t|k/.test(f.at) && p.age === 'child' ? 1 : 0) + quirkOf(p, 40 + i) * 1.6 - .8; };
/** "Paella", or "Paella à la Ada" when it is the recipe of the family */
const dishName = i => { const F = G.fst?.fam; return F?.i === i ? `${FOOD[i].R[0]} à la ${F.by}` : FOOD[i].R[0]; };
const dishWord = q => q < 1.6 ? 'burnt' : q < 3 ? 'edible' : q < 6 ? '' : q < 9 ? 'very good' : 'splendid', dishTold = (i, q) => dishWord(q) ? `${dishName(i)}, ${dishWord(q)}` : dishName(i);
const canDish = (p, i) => FOOD[i].R[2] <= p.skills.cooking + (G.fst?.fam?.i === i && G.fst.fam.k.includes(p.id) ? 2 : 0), dishSeason = i => FOOD[i].S === seasonNow();
const cropFor = i => { const k = FOOD[i].crop, c = FG().crop, l = k === 'berry' ? Object.keys(BUSH).concat('strawberry') : [k]; return k && l.find(k => c[k] >= 1); };
/** portions of groceries it takes; what comes from the garden saves two */
const dishCost = (i, all) => Math.max(1, (all ? FOOD[i].$ : Math.ceil(FOOD[i].$ / 3)) - (cropFor(i) ? all ? 2 : 1 : 0));
const mealOf = (h = hour()) => h < 10.6 ? 'b' : h < 15.5 ? 'l' : 'd';
/** what somebody would cook when nobody chooses for them: what they can do, what the others like, what is in season, not the same every day */
function pickDish(p, all, at = mealOf()) {
  const F = FG(), eat1 = all ? fam().filter(q => !q.away && big(q)) : [p]; let l = [];
  for (let i = 0; i < FOOD.length; i++) { const f = FOOD[i]; if (!f.at.includes(at) || !canDish(p, i) || dishCost(i, all) > G.stock) continue; const w = 2 + f.R[2] * .55 + (dishSeason(i) ? 1.6 : f.S ? -1 : 0) + (cropFor(i) ? 2 : 0) + eat1.reduce((s, q) => s + likesDish(q, i), 0) / (eat1.length || 1) * 1.3 + (F.fam?.i === i ? 1 : 0) - (F.last.includes(i) ? 3.4 : 0) + (tasteOf(p).c[i] ? 0 : .5) + (f.R[4] - 70) * .02; l.push([Math.max(.2, w) ** 2, i]); }
  if (!l.length) return at === 'b' ? 14 : 0; l = l.sort((a, b) => b[0] - a[0]).slice(0, 7); let r = rnd() * l.reduce((s, e) => s + e[0], 0); return (l.find(e => (r -= e[0]) < 0) || l[0])[1];
}
/** how good it gets: 0.8 burnt, about 5 a decent meal, from 9 on people talk about it */
function dishResult(p, i, st, crop) {
  const f = FOOD[i], R = f.R, s = p.skills.cooking, t = tasteOf(p); if (!f.raw && chance(clamp(.1 - s * .012 + (R[2] > s - 1 ? .03 : 0) + (p._mood < -20 ? .05 : 0), 0, .2) / ((st && Qo(st)) || 1)) && !p._help) return .8;
  return 1 + R[2] * .55 + s * .45 + (st && Qo(st) > 1 ? 1 : 0) + (crop ? .9 : 0) + (dishSeason(i) ? .4 : 0) + Math.min(1, (t.c[i] || 0) * .2) + (G.fst?.fam?.i === i ? 1 : 0) + (p._help ? .8 : 0) + rnd(-.8, .8);
}
/** what is left after cooking: experience, wants, sometimes a recipe for generations */
function didCook(p, i, q) {
  const t = tasteOf(p), n = t.c[i] || 0, F = FG(); t.c[i] = n + 1; t.q[i] = Math.max(t.q[i] || 0, Math.round(q * 10) / 10); if (i < 12) p.rec = (p.rec || 0) | 1 << i; if (!n) ev(p, 'newdish'); ev(p, 'cook'); bump(p, 'dishes'); F.last = [i, ...F.last.filter(x => x !== i)].slice(0, 4); if (!p.hh) return;
  if (q < 1.6) { burst(p.x + Math.sin(p.face) * .6, 1.2, p.z + Math.cos(p.face) * .6, 22, ['#3a3a3a', '#6a6a6a'], { v: .5, up: 1.1, g: -.2, size: .26, glow: .3, life: 2 }); bubble(p, '🔥'); if (typeof grimace === 'function') grimace(p, 'sad', 6); }
  if (q >= 9 && n === 0) remember(p, FOOD[i].R[1], `Cooked ${FOOD[i].R[0]} for the first time, and it was splendid`, 1);
  if (!F.fam && grown(p) && n >= 4 && q >= 7 && fam().length > 1) { F.fam = { i, by: p.first, id: p.id, k: [p.id], d: day() + 1 }; const T = `${dishName(i)} is the recipe of the family now`; note(T, '📜', p); chronicle('📜', T); remember(p, '📜', T, 1); snd('want'); if (typeof deed === 'function') deed('famrec', [p.id]); }
}
/** chopping at a counter nearby, with something flying off the board */
function* chopAt(p, i) {
  const c = L.objs.filter(o => isA(o, 'counter') && dist(p, { x: o.x + .5, z: o.z + .5 }) < 7 && roomAt(o.x, o.z) === roomAt(p.x, p.z) && !L.objs.some(q => q.x === o.x && q.z === o.z && q.y)).sort((a, b) => way(p, a) - way(p, b))[0]; if (!c || !(yield* goto(p, cellsAround(c)))) return; const [x, z] = center(c); p.face = angTo(p, x, z); p._use = c;
  const cols = [...FOOD[i].look[0].matchAll(/ [a-z](\w)/g)].map(m => FCOL[m[1]]).filter(Boolean); yield* wait(p, 4, { pose: 'cook', prop: 'knife', skill: 'cooking', tick: dt => { if (chance(dt * 4)) burst(x, .95, z, 1, cols.length ? cols : ['#fff'], { v: .4, up: .7, size: .035, g: 4, life: .5 }); if (chance(dt * 1.4)) snd('chop', p); } });
}
/** where a dish for everybody goes: the table, else a counter, else the stove itself */
function boardFor(p, st) {
  const free = o => !L.objs.some(q => q.type === 'platter' && cellsOf(o).some(c => c[0] === q.x && c[1] === q.z)), near = l => l.filter(o => free(o) && lvl(o.z) === lvl(p.z) && way(p, o) < 26).sort((a, b) => way(p, a) - way(p, b))[0], out = st && !roomAt(st.x, st.z), T = L.objs.filter(o => ['table', 'desk'].includes(asT(o)) && o.type !== 'desk' && (!out || !roomAt(o.x, o.z)));
  const o = near(T.filter(o => L.objs.some(c => isA(c, 'chair') && Math.abs(c.x - o.x) < 3 && Math.abs(c.z - o.z) < 3))) || near(T) || near(L.objs.filter(o => isA(o, 'counter') && !L.objs.some(q => q.y && q.x === o.x && q.z === o.z))); if (o) return [o, isA(o, 'counter') ? .9 : .77]; return st ? [st, isA(st, 'grill') ? .82 : .94] : null;
}
function putPlatter(o, y, i, n, q, x) { const [cx, cz] = center(o), c = cellsOf(o).sort((a, b) => Math.hypot(a[0] + .5 - cx, a[1] + .5 - cz) - Math.hypot(b[0] + .5 - cx, b[1] + .5 - cz))[0]; return addObj('platter', c[0], c[1], o.r, i, { y, ox: cx - c[0] - .5, oz: cz - c[1] - .5, n, q, u: G.t + 1300, ...x }); }
{ // every meal for several people stands somewhere, and knows what it is
  const f = serveFood; serveFood = function* (p, at, amt, q, n, label, ic) {
    let i = dishOf(label), b = null; if (i >= 0 && !G.out && p) { b = boardFor(p, L.objs.find(o => at.length && cellsAround(o).some(c => c[0] === at[0][0] && c[1] === at[0][1]) && (isA(o, 'stove') || isA(o, 'grill')))); if (b && !isA(b[0], 'stove') && !isA(b[0], 'grill')) { p._dish = i; p._carry = 'plate'; const ok = yield* goto(p, cellsAround(b[0])); p._carry = null; if (ok) { p.face = angTo(p, ...center(b[0])); yield* wait(p, 1, { pose: 'cook' }); } } p._dish = null; }
    const was = G.food && G.food.o && objById(G.food.o); if (was) was.f = 0; const sp = G.food?.n > 0 && G.t < G.food.until; if (sp && was) was.n = G.food.n;
    yield* f(p, b && L.objs.includes(b[0]) ? cellsAround(b[0]) : at, amt, q, n, i >= 0 ? `Dinner is ready: ${dishTold(i, q)}`.replace('Dinner', mealOf() === 'b' ? 'Breakfast' : mealOf() === 'l' ? 'Lunch' : 'Dinner') : label, ic); if (i < 0) return; G.food.i = i; G.food.dish = label; if (b && L.objs.includes(b[0])) G.food.o = putPlatter(b[0], b[1], i, n, q, { f: 1, by: p.id }).id;
  };
}
{ const f = grabFood; grabFood = function* (p) { const F = G.food; if (F?.i != null) p._dish = F.i; try { yield* f(p); } finally { p._dish = null; } }; }
{ // taste
  const f = eat; eat = function* (p, amt, q, key) {
    const i = p._dish; if (i == null || !FOOD[i] || p.age === 'baby') return yield* f(p, amt, q, key); const k = likesDish(p, i); if (p._r) p._r._d = i; if (k < -2) amt *= .8;
    yield* f(p, amt, clamp(q + k * .8, .4, 14), key); p._dish = null; ateDish(p, i, q, k);
  };
}
function ateDish(p, i, q, k) {
  const t = tasteOf(p), N = FOOD[i].R[0]; t.e[i] = (t.e[i] || 0) + 1; if (!p.hh) return; if (i === t.f) { bubble(p, '❤️'); p._smile = G.t + 12; p.needs.fun = clamp(p.needs.fun + 10); ev(p, 'favdish'); if (!t.kf) { t.kf = 1; note(`${p.first} has found a favourite dish: ${N}`, '❤️', p); } }
  else if (t.v && MEATY(i)) { bubble(p, '🥦'); if (!t.kv) { t.kv = 1; note(`${p.first} eats no meat and no fish, and has now eaten a plate of parsley`, '🥦', p); } }
  else if (i === t.h) { bubble(p, '🤢'); if (typeof grimace === 'function') grimace(p, 'disgust', 5); if (!t.kh) { t.kh = 1; note(`${p.first} cannot stand this: ${N}`, '🤢', p); } }
  else if (q >= 8 && t.e[i] >= 5 && chance(.3)) { t.f = i; t.kf = 1; remember(p, '❤️', `Changed the favourite dish: ${N}`, 1); note(`${p.first} has a new favourite dish: ${N}`, '❤️', p); }
}

/* ---------- cooking ---------- */
function* cookDish(p, o, R, A, all) {
  const i = R ? dishOf(R) : pickDish(p, all), f = FOOD[i] || FOOD[0], c = dishCost(i, all), fr = all ? nearest(p, 'fridge') : o; R = f.R; if (!fr || !(yield* use(p, fr))) return; if (G.stock < c) { bubble(p, '🕸️'); return; }
  const k = cropFor(i), C = FG().crop; if (k) C[k] = Math.max(0, C[k] - 2); snd('open', p); G.stock -= c; A.save = ['choice', all ? 'dinner' : 'meal', o.id, R[0], c]; yield* wait(p, 3, { pose: 'cook' }); p._dish = i; let st = null;
  try {
    yield* chopAt(p, i); p._carry = 'plate'; if (!f.raw) { st = isA(o, 'stove') && !o.broken && !o.fire ? o : nearest(p, 'stove'); if (!st || !(yield* cookAt(p, st, R[3] * (all ? .85 : .6)))) return; if (f.oven) { snd('open', p); yield* wait(p, 1.6, { pose: 'crouch' }); } } else yield* wait(p, R[3] * .4, { pose: 'cook', prop: 'plate' });
  } finally { p._carry = null; if (!st && !f.raw) p._dish = null; }
  const q = dishResult(p, i, st, k); p._help = 0; didCook(p, i, q); if (!all) { A.save = ['fdish', i, q]; p._dish = i; yield* eat(p, R[4], q); return; }
  A.save = null; p._dish = null; yield* serveFood(p, cellsAround(st || fr), R[4], q, 8, R[0], R[1]); yield* grabFood(p);
}
RESUME.fdish = (p, i, q) => ({ n: 'Eat', ic: '🍽️', auto: false, save: ['fdish', i, q], gen: a => { a._dish = i; return eat(a, FOOD[i].R[4], q); } });
{
  const h = () => L.objs.some(o => isA(o, 'fridge')), cook = p => big(p) && p.age !== 'child'; Object.assign(ACTS.meal, { ok: p => cook(p) && G.stock >= 1 && (stoveReady() || G.stock >= 2), gen: (p, o, R, A) => cookDish(p, o, R, A) });
  Object.assign(ACTS.dinner, { nm: () => mealOf() === 'b' ? 'Make breakfast for everyone' : 'Cook dinner for everyone', icf: () => mealOf() === 'b' ? '🍳' : '🍲', ok: p => cook(p) && stoveReady() && G.stock >= 4 && h(), gen: (p, o, R, A) => cookDish(p, o, R, A, 1) });
}
for (const k of ['meal', 'dinner']) ACTS[k].to = (p, o) => { // the best for this time of day first, then the book
  const at = mealOf(), l = FOOD.map((f, i) => i).filter(i => FOOD[i].at.includes(at) && canDish(p, i) && dishCost(i, k === 'dinner') <= G.stock).map(i => [likesDish(p, i) + FOOD[i].R[2] * .6 + (dishSeason(i) ? 1.5 : 0) + (cropFor(i) ? 2 : 0) + (tasteOf(p).c[i] ? 0 : .5), i]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(([, i]) => ({ n: dishName(i), ic: FOOD[i].R[1], f: () => order(objAct(k, o, false, FOOD[i].R)) }));
  return [...l, { n: 'Cookbook', ic: '📖', f: () => openCookbook(p, o, k) }];
};
Object.assign(ACTS, {
  cookbook: { n: 'Cookbook', ic: '📖', ok: p => big(p) && p.hh && !G.out, gen: function* (p, o) { openCookbook(p, o, 'dinner'); } },
  helpself: { n: 'Have some', nm: (p, o) => `Have some: ${dishName(o.c)}`, ic: '🍽️', icf: o => FOOD[o.c]?.R[1] || '🍽️', ad: { hunger: 34, fun: 6 }, v: 1, auto: (p, o) => likesDish(p, o.c) * 2 - 4 + (/t|k/.test(FOOD[o.c].at) && p.needs.hunger < 80 && !(p._cake > G.t - 300) ? 5 : 0), ok: (p, o) => p.age !== 'baby' && o.n > 0 && !(o.f && G.food?.o === o.id && G.t < G.food.until) && !o.bad && !(p._hold), gen: function* (p, o) {
    if (!(yield* goto(p, cellsAt(o), 0, 1)) || !L.objs.includes(o) || o.n < 1) return; p._cake = G.t; const cake = !/[ldbs]/.test(FOOD[o.c].at), q = o.q; p._dish = o.c; p.face = angTo(p, o.x + .5 + (o.ox || 0), o.z + .5 + (o.oz || 0)); yield* wait(p, 1.5, { pose: 'cook' }); takeOne(o); yield* eat(p, (FOOD[o.c].R[4] || 55) * (cake ? 1 : .85), q * (o.f === 0 ? .85 : 1)); } },
  putaway: { n: 'Clear the table', nm: (p, o) => o.bad ? 'Throw it away' : 'Put the rest in the fridge', ic: '🥡', ad: { room: 1 }, auto: (p, o) => o.bad ? 14 : p.pers.neat > 3 && G.t > o.u - 900 ? p.pers.neat : -99, ok: (p, o) => big(p) && p.hh && !(o.f && G.food?.o === o.id && G.t < G.food.until), gen: function* (p, o) {
    if (!(yield* goto(p, cellsAt(o))) || !L.objs.includes(o)) return; const i = o.c, bad = o.bad; p._dish = i; p._carry = 'plate'; yield* wait(p, 1.5, { pose: 'cook' }); if (!L.objs.includes(o)) { p._carry = null; return; } const n = o.n, q = o.q; removeObj(o); try { const f = nearest(p, 'fridge'); if (f && !bad && (yield* use(p, f))) { yield* wait(p, 1.5, { pose: 'cook' }); FG().left.push({ i, n, q, d: day() }); if (FG().left.length > 5) FG().left.shift(); } else yield* washUp(p); } finally { p._carry = null; p._dish = null; } } },
  leftovers: { n: 'Eat leftovers', nm: () => `Eat leftovers: ${dishName(oldLeft().i)}`, ic: '🥡', ad: { hunger: 60 }, auto: p => supperSoon(p) && p.needs.hunger > -20 ? -99 : (p.pers.neat - 4) * .8 + (mealtime() ? 0 : 5), ok: p => p.age !== 'baby' && p.hh && !G.out && FG().left.length > 0, gen: function* (p, o) {
    if (!(yield* use(p, o))) return; const l = oldLeft(); if (!l) return; snd('open', p); if (--l.n < 1) FG().left.splice(FG().left.indexOf(l), 1); yield* wait(p, 3, { pose: 'cook' }); const age = day() - l.d; p._dish = l.i; yield* eat(p, FOOD[l.i].R[4] * .85, Math.max(1.6, l.q * .85 - age * .6)); if (age > 2 && chance(.4) && typeof catchIll === 'function' && catchIll(p, 'belly')) note(`${p.first} should not have eaten that. It was from last week`, '🤢', p, 1); } },
  tea: { n: 'Make a pot of tea', nm: () => hour() < 11 ? 'Make a pot of coffee' : 'Make a pot of tea', ic: '🫖', ad: { comfort: 12, social: 10, energy: 8 }, auto: p => (hour() > 14.8 && hour() < 17.5 ? 4 : hour() < 10 && hour() > 6 ? 1 : -5) + (p.age === 'elder' ? 3 : 0) + (wxTemp() < 6 ? 2 : 0) + (WX.rain > .3 ? 1.5 : 0) - (G.t - (G.fst?.tea ?? -9e9) < 700 ? 20 : 0), ok: p => big(p) && p.age !== 'child' && stoveReady(), gen: function* (p, o) {
    if (!(yield* use(p, o))) return; FG().tea = G.t; const nm = hour() < 11; snd('water', p); yield* wait(p, 6, { pose: 'cook', tick: dt => { if (chance(dt * 1.5)) burst(o.x + .5, 1.15, o.z + .5, 1, ['#ffffff'], { v: .1, up: .5, g: -.1, size: .14, glow: .5, life: 1.2 }); } }); snd('kettle', p);
    for (const q of present().filter(q => q !== p && big(q) && (nm ? q.age !== 'child' : 1) && freeNow(q) && dist(p, q) < 12 && (!q._cur || q._cur.a.auto)).slice(0, 4)) enqueue(q, { n: nm ? 'Have a cup of coffee' : 'Have a cup of tea', ic: nm ? '☕' : '🫖', auto: false, gen: cuppa }); yield* cuppa(p); } },
  bake: { n: 'Bake something', ic: '🧁', ad: { fun: 12, hunger: 4 }, auto: p => (G.t - (G.fst?.bk ?? -9e9) < 2100 || G.stock < 10 || hour() < 9 || hour() > 19 ? -99 : p.skills.cooking * .3 + quirkOf(p, 11) * 5 - 1 + (WX.rain + WX.snow > .3 ? 2 : 0)), ok: (p, o) => big(p) && p.hh && !G.out && !o.broken && !o.fire && !o.oven && G.stock >= 2, to: (p, o) => bakes(p).map(i => ({ n: dishName(i), ic: FOOD[i].R[1], f: () => order(objAct('bake', o, false, FOOD[i].R)) })), gen: function* (p, o, R, A) {
    const l = bakes(p), i = R ? dishOf(R) : l.length && pick(l.slice(0, 6)), c = dishCost(i, 1), f = nearest(p, 'fridge'); if (!l.length || !f || !(yield* use(p, f)) || G.stock < c) return; const k = cropFor(i); if (k) FG().crop[k] -= 2; G.stock -= c; snd('open', p); A.save = ['choice', 'bake', o.id, FOOD[i].R[0], c]; yield* wait(p, 2, { pose: 'cook' }); p._dish = i; yield* chopAt(p, i); p._dish = null;
    if (!(yield* use(p, o)) || o.oven) { G.stock += c; return; } yield* wait(p, 8, { pose: 'cook', skill: 'cooking', rate: 1.2, tick: dt => { if (chance(dt * 2)) burst(o.x + .5, 1, o.z + .6, 1, ['#fffdf5'], { v: .4, up: .3, size: .1, g: .6, glow: .4, life: .9 }); } }); yield* wait(p, 1.6, { pose: 'crouch' }); snd('open', p); A.save = null; FG().bk = G.t; const q = dishResult(p, i, o, k); o.oven = { i, t: G.t + FOOD[i].R[3] * .8, by: p.id, q: q < 1.6 ? 4 : q }; bubble(p, '⏲️'); p.needs.fun = clamp(p.needs.fun + 12); } },
  takeout: { n: 'Take it out of the oven', nm: (p, o) => `Take it out of the oven: ${FOOD[o.oven.i].R[0]}`, ic: '🧤', ad: { fun: 4 }, auto: () => 32, ok: (p, o) => big(p) && p.hh && o.oven && G.t >= o.oven.t - 1, gen: function* (p, o) {
    if (!(yield* use(p, o)) || !o.oven) return; const V = o.oven, by = byId(V.by) || p; yield* wait(p, 1.4, { pose: 'crouch' }); o.oven = null; const q = G.t > V.t + 50 ? .8 : V.q; snd('open', p); didCook(by, V.i, q); const b = boardFor(p, o); p._dish = V.i; p._carry = 'plate'; if (b && b[0] !== o) yield* goto(p, cellsAround(b[0])); p._carry = null; p._dish = null; if (!b || !L.objs.includes(b[0])) return; putPlatter(b[0], b[1], V.i, V.i === JAM ? 1 : 8, q, { by: by.id, u: G.t + 2800 }); snd('dinner'); note(q < 1.6 ? `${dishTold(V.i, q)}. The smoke was very punctual` : `Fresh from the oven: ${dishTold(V.i, q)}`, FOOD[V.i].R[1], by, q < 1.6); } },
  helpcook: { n: 'Help with the cooking', ic: '🥄', ad: { social: 16, fun: 10 }, auto: p => quirkOf(p, 12) * 6 - 2 + (p.age === 'child' ? 2 : 0), ok: (p, o) => big(p) && !!cookAtO(o, p), gen: function* (p, o) {
    const q = cookAtO(o, p); if (!q || !(yield* goto(p, cellsAround(o)))) return; const a = q._cur?.a; p.face = angTo(p, o.x + .5, o.z + .5); q._help = p.id; bubble(p, '🥄'); let n = 0; yield* wait(p, 40, { pose: 'cook', prop: 'knife', skill: 'cooking', rate: 1.3, r: { social: 1.4, fun: .7 }, tick: dt => { q.needs.social = clamp(q.needs.social + dt); n += dt; if (chance(dt * .16)) { const s = chance(.5) ? p : q; bubble(s, pick(['🧂', '😄', '🥄', '🧅'])); babble(s, ''); } }, until: () => q._cur?.a !== a || q.away }); if (n > 6) { changeRel(p, q, 5, 2); if (p.age === 'child' && !p.ck?.hc) { tasteOf(p).hc = 1; remember(p, '🥄', `Stirred the first pot, with ${q.first}`, 1); } } } },
  makejam: { n: 'Make jam', ic: '🍯', ad: { fun: 8 }, auto: p => green(p) + 2, ok: (p, o) => big(p) && p.hh && !G.out && !o.broken && !o.oven && p.age !== 'child' && berriesIn() >= 6, gen: function* (p, o) {
    if (!(yield* use(p, o))) return; const C = FG().crop; let n = 0; for (const k of [...Object.keys(BUSH), 'strawberry', 'cherry', 'plum']) { const t = Math.min(C[k] || 0, 12 - n); n += t; if (t) C[k] -= t; } p._dish = JAM; yield* wait(p, 24, { pose: 'cook', prop: 'pan', skill: 'cooking', tick: dt => { if (chance(dt * 1.5)) burst(o.x + .5, 1.1, o.z + .5, 1, ['#e8b0c8'], { v: .1, up: .5, g: -.1, size: .16, glow: .5, life: 1.4 }); } }); p._dish = null; const j = Math.max(1, Math.floor(n / 3)); FG().jam += j; note(`${p.first} has filled the jars: ${j}. The kitchen sticks to everybody`, '🍯', p); ev(p, 'cook'); if (FG().jam > 6 && workSell('jam', 9 * (FG().jam - 6), p)) FG().jam = 6; } },
});
const oldLeft = () => FG().left.reduce((a, b) => !a || b.d < a.d ? b : a, null), berriesIn = () => { const C = FG().crop; return [...Object.keys(BUSH), 'strawberry', 'cherry', 'plum'].reduce((s, k) => s + (C[k] || 0), 0); };
const cookAtO = (o, p) => G.people.find(q => q !== p && !q.away && q._use === o && ['dinner', 'bake', 'soup'].includes(q._cur?.a.key) && ['cook'].includes(q._pose) && !G.people.some(w => w !== p && w._cur?.a.key === 'helpcook'));
const bakes = p => FOOD.map((f, i) => i).filter(i => FOOD[i].at.includes('k') && canDish(p, i) && dishCost(i, 1) <= G.stock).map(i => [(dishSeason(i) ? 2 : 0) + (cropFor(i) ? 2 : 0) + likesDish(p, i) + (FG().last.includes(i) ? -3 : 0) + rnd(), i]).sort((a, b) => b[0] - a[0]).map(e => e[1]);
function takeOne(o) { o.n--; if (o.n < 1) removeObj(o); }
/** a cup of something hot, sitting down if there is a seat */
function* cuppa(p) { const s = findSeat(p), ok = s && (yield* use(p, s.o, s.si)); if (!ok) yield* ownSpot(p); yield* wait(p, 14, { pose: ok ? 'siteat' : 'drink', prop: 'cup', r: { comfort: ok ? 1.4 : .6, energy: hour() < 11 ? 1 : .4, social: .6, bladder: -1 }, tick: dt => { if (chance(dt * .12)) bubble(p, pick(['☕', '😌', '💬'])); } }); }
for (const t in OBJ) { const a = OBJ[t].acts; if (!a) continue; if (OBJ[t].as === 'stove' || t === 'stove') a.push('helpcook', 'takeout', 'bake', 'tea', 'makejam'); if (OBJ[t].as === 'fridge' || t === 'fridge') a.push('leftovers', 'cookbook'); }
Object.assign(TASTE, { bake: p => 1 + p.skills.cooking * .2, helpcook: () => 1, tea: () => .6 });
/** the dish somebody carries, eats or stirs is the one that was cooked */
{ const f = setProp; setProp = function (r, name) { if (r.propName === name) return; f(r, name); if (name !== 'plate' && name !== 'pan' || !r.prop || !G) return; const i = G.people.find(q => q._r === r)?._dish; if (i == null || !FOOD[i]) return; r.prop.clear(); r.prop.add((name === 'pan' ? panModel(i) : foodModel(i)).clone()); }; }
SOCIAL.famrec = { n: 'Show the family recipe', ic: '📜', cat: 'Friendly', base: 90, up: [7, 5], down: [-2, 0], dur: 22, b: ['📜', '🧂', '🥄'], if: (p, q) => { const F = G.fst?.fam; return !!F && F.k.includes(p.id) && !F.k.includes(q.id) && q.hh && big(q); } };
{ const f = ev; ev = function (p, k, a) { f(p, k, a); if (k === 'soc:famrec') { const F = G.fst?.fam, q = byId(a); if (!F || !q || F.k.includes(q.id) || !F.k.includes(p.id)) return; F.k.push(q.id); const T = `${q.first} can cook it now: ${dishName(F.i)}`; note(T, '📜', q); chronicle('📜', T); remember(q, '📜', `Learned the secret from ${p.first}: ${dishName(F.i)}`, 1); ev(p, 'famrec'); } }; }

/** once a minute: what stands on tables and in ovens */
function foodMinute() {
  const F = G.food, o = F?.o && objById(F.o); if (F?.o && !o) F.o = null; if (o) { if (F.n < 1) { removeObj(o); F.o = null; } else if (G.t < F.until) o.n = F.n; else { o.f = 0; F.o = null; } }
  for (const o of L.objs) { if (o.type === 'platter' && !o.f) { if (!o.bad && G.t > o.u) o.bad = 1; if (o.bad && chance(.5)) burst(o.x + .5 + (o.ox || 0), (o.y || .8) + .2, o.z + .5 + (o.oz || 0), 1, ['#222222'], { v: .5, up: .1, g: 0, size: .025, life: 2 }); if (o.bad && G.t > o.u + 1500) { removeObj(o); break; } } if (o.oven) { if (chance(.35)) burst(o.x + .5, 1.05, o.z + .5, 1, [G.t > o.oven.t + 40 ? '#555555' : '#fff4dc'], { v: .1, up: .5, g: -.1, size: .2, glow: .5, life: 1.6 }); if (!o.oven.r && G.t > o.oven.t) { o.oven.r = 1; snd('timer'); } if (o.oven.t < G.t - 400) o.oven = null; } }
}
/** at night the fridge is looked through by nature */
function foodNight() { const F = FG(), old = F.left.filter(l => day() - l.d > 4); if (old.length) { F.left = F.left.filter(l => !old.includes(l)); if (sayOnce('hair', 8)) note(`Something at the back of the fridge has grown hair: ${FOOD[old[0].i].R[0]}. It is gone now`, '🥡'); } const R = F.fam; if (R && !R.lost && !fam().some(p => R.k.includes(p.id))) { R.lost = 1; const T = `Nobody knows any more what belongs in it: ${dishName(R.i)}`; note(T, '📜', null, 1); chronicle('📜', T); F.fam = null; } }

/* ---------- the garden ----------
   a bed: k what grows, g 1 to 5, wat the day of the last water, w weeds 0 to 3, sz size of the pumpkins · trees and bushes: g 0 to 3, pk the day they were picked last */
const SEEDS = Object.keys(CROPS).map(k => [cap(CROPS[k][1].replace(/^\w+ of /, '')), CROPS[k][2], k]), seedCost = k => k === 'pumpkin' ? 18 : 12, inGlass = o => o.type === 'greenhouse';
const sowable = (o, k) => inGlass(o) || CROPS[k][3].includes({ spring: 'p', summer: 'u', autumn: 'a', winter: 'w' }[seasonNow()]) || (seasonNow() === 'winter' && ['spinach', 'leek', 'cabbage'].includes(k)) || G.opts.season !== 'cycle' && !['autumn', 'winter'].includes(seasonNow());
const seedsFor = o => SEEDS.filter(([, , k]) => sowable(o, k)), cropN = (n, k) => `${n} ${cropInfo(k)[n === 1 ? 0 : 1]}`;
/** puts a harvest away: half of it as groceries, some fresh for the kitchen, the rest is sold */
function bringIn(p, k, n, verb = 'brought in') {
  const F = FG(), had = F.crop[k] || 0, fresh = Math.min(Math.ceil(n / 2), Math.max(0, 8 - had)), room = Math.floor(foodCap() - G.stock), st = clamp(Math.min(n - fresh, room), 0, 9), rest = n - fresh - st, v = rest * (cropInfo(k)[6] || 6); F.crop[k] = had + fresh; G.stock += st; if (v > 0 && !workSell('veg', v, p)) pay(v);
  bump(p, 'veg'); ev(p, 'do:veg'); return `${p.first} ${verb} ${cropN(n, k)}${v > 0 ? `. What nobody can eat was sold for ${money(v)}` : ''}`;
}
function* carryIn(p) { const f = nearest(p, 'fridge'); p._carry = 'basket'; try { if (f && way(p, f) < 60 && (yield* goto(p, cellsAround(f)))) { snd('open', p); yield* wait(p, 1.5, { pose: 'cook' }); } } finally { p._carry = null; } }
const digging = (p, r) => ({ pose: 'crouch', r, tick: dt => { if (chance(dt * 1.6)) burst(p.x + Math.sin(p.face) * .6, .3, p.z + Math.cos(p.face) * .6, 1, ['#6b4c39', '#5f8a4a'], { v: .5, up: .8, size: .05, g: 4, life: .6 }); } });
Object.assign(ACTS, {
  plant: { n: 'Sow something', ic: '🌱', ad: { fun: 5 }, auto: p => G.money > 60 ? green(p) + 1 : -99, ok: (p, o) => p.hh && big(p) && !o.g && G.money >= 12 && !G.out && seedsFor(o).length > 0, to: (p, o) => seedsFor(o).map(S => ({ n: `${S[0]} (${money(seedCost(S[2]))})`, ic: S[1], f: () => order(objAct('plant', o, false, S)) })), gen: function* (p, o, R, A) {
    if (!(yield* use(p, o))) return; const l = seedsFor(o), S = R || l[Math.floor(rnd() * l.length)]; if (!S || o.g) return; yield* wait(p, 14, digging(p, { fun: .5, hygiene: -.3 })); const c = seedCost(S[2]); if (o.g || G.money < c) return; pay(-c); Object.assign(o, { k: S[2], g: 1, w: 0, wat: day(), sz: 1, by: p.id }); vegShow(o); lotVer++; if (!A?.auto) note(`${S[0]}: they need water every day and will be ready in about ${CROPS[S[2]][4]} days`, S[1], p); } },
  water: { ...ACTS.water, n: 'Water the plants', auto: p => 9 + green(p) * .5, ok: (p, o) => big(p) && o.wat !== day() && !raining() && (o.type === 'veg' || inGlass(o) ? o.g > 0 && o.g < 5 : seasonNow() !== 'winter' && o.g > 0), gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('water', p); yield* wait(p, inGlass(o) ? 12 : 8, { pose: 'pour', prop: 'can', r: { fun: .8 }, tick: dt => { if (chance(dt * 4)) burst(p.x + Math.sin(p.face) * .8, .7, p.z + Math.cos(p.face) * .8, 2, ['#d8f1fa'], { v: .3, up: -.3, g: 3, size: .035, life: .5 }); } }); o.wat = day(); } },
  weed: { n: 'Pull the weeds', ic: '🌿', ad: { room: 1 }, auto: p => green(p) + 3, ok: (p, o) => big(p) && o.w >= .8, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 8 + o.w * 5, digging(p, { fun: green(p) > 5 ? .8 : .1, hygiene: -.4 })); o.w = 0; vegShow(o); } },
  pickveg: { ...ACTS.pickveg, auto: p => 13 + green(p) * .3, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 14, digging(p, { fun: .9 })); if (!(o.g >= 5)) return; const k = o.k || pick(['carrot', 'onion', 'bean']), sz = o.sz || 2, n = Math.round(CROPS[k][5] * (inGlass(o) ? 1.8 : 1) * (.75 + sz * .13)); if (k === 'pumpkin') weighIt(p, sz); Object.assign(o, { g: 0, w: 0, k: null }); vegShow(o); yield* carryIn(p); note(bringIn(p, k, n), CROPS[k][2], p); ev(p, 'harvest'); } },
  pickfruit: { n: 'Pick the fruit', nm: (p, o) => `Pick the ${cropInfo(fruitKind(o))[1].replace(/^\w+ of /, '')}`, ic: '🧺', icf: o => cropInfo(fruitKind(o))[2], ad: { fun: 12, hunger: 5 }, auto: p => 10 + green(p) * .3, ok: (p, o) => p.hh && big(p) && o.g >= 3, gen: function* (p, o) {
    if (!(yield* use(p, o))) return; const k = fruitKind(o); yield* wait(p, 12, { pose: o.type === 'fruittree' ? 'reach' : 'cook', r: { fun: 1.2, hunger: .4 }, tick: dt => { if (chance(dt * .25)) bubble(p, cropInfo(k)[2]); if (o.type === 'fruittree' && chance(dt * .8)) burst(o.x + rnd(0, 1), 1.9, o.z + rnd(0, 1), 1, ['#6aa555'], { v: .2, up: -.2, size: .07, g: .8, life: 1.5 }); } }); if (o.g < 3) return; o.g = 2; o.pk = day(); vegShow(o); yield* carryIn(p); note(bringIn(p, k, cropInfo(k)[3]), cropInfo(k)[2], p); ev(p, 'harvest'); } },
  pickherbs: { n: 'Cut some herbs', ic: '🌿', ad: { fun: 5 }, auto: p => green(p) * .4 - 1, ok: (p, o) => p.hh && big(p) && o.pk !== day() && (seasonNow() !== 'winter' || wxTemp() > 6) && (FG().crop.herb || 0) < 6, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 5, { pose: 'crouch', r: { fun: 1 } }); o.pk = day(); FG().crop.herb = (FG().crop.herb || 0) + 2; bubble(p, '🌿'); } },
  pickflowers: { n: 'Pick a bunch of flowers', ic: '💐', ad: { fun: 14 }, auto: p => green(p) * .5 + (p.pers.neat - 4) * .4 - (L.objs.some(q => q.type === 'posy') ? 9 : 0), ok: (p, o) => p.hh && big(p) && !G.out && o.pk !== day() && seasonNow() !== 'winter', gen: function* (p, o) {
    if (!(yield* use(p, o))) return; yield* wait(p, 7, { pose: 'crouch', r: { fun: 1.6 } }); o.pk = day(); p._carry = 'bouquet'; try { const b = L.objs.filter(t => ['table', 'coffee', 'counter'].includes(asT(t)) && roomAt(t.x, t.z) && lvl(t.z) === lvl(p.z) && !L.objs.some(q => q.y && cellsOf(t).some(c => c[0] === q.x && c[1] === q.z))).sort((a, b) => way(p, a) - way(p, b))[0]; if (!b || !(yield* goto(p, cellsAround(b)))) return; const [cx, cz] = center(b), c = cellsOf(b)[0]; addObj('posy', c[0], c[1], 0, o.c || 0, { y: isA(b, 'coffee') ? .43 : isA(b, 'counter') ? .9 : .77, ox: cx - c[0] - .5 + (foot(b)[0] > 1 ? .3 : 0), oz: cz - c[1] - .5, u: G.t + 5000 }); bubble(p, '💐'); } finally { p._carry = null; } } },
  sniff: { n: 'Smell the flowers', ic: '🌸', ad: { fun: 8 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* goto(p, cellsAt(o), 0, 1))) return; p.face = angTo(p, o.x + .5, o.z + .5); yield* wait(p, 4, { pose: 'idle', r: { fun: 2 } }); if (chance(.12)) bubble(p, '🤧'); else bubble(p, '🌸'); } },
  turncompost: { n: 'Turn the compost', nm: () => FG().left.length ? 'Feed the compost with leftovers' : 'Turn the compost', ic: '🪱', ad: { fun: 3 }, auto: p => green(p) - 1, ok: p => p.hh && big(p) && FG().comp < day() + 1, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 10, { pose: 'sweep', prop: 'broom', r: { fun: green(p) > 5 ? .6 : -.1, hygiene: -.8 } }); const F = FG(); F.left = F.left.filter(l => day() - l.d < 2); F.comp = day() + 3; bubble(p, '🪱'); } },
  honey: { n: 'Take out the honey', ic: '🍯', ad: { fun: 10 }, auto: p => green(p) + 3, ok: (p, o) => p.hh && big(p) && p.age !== 'child' && o.h >= 4, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 12, { pose: 'cook', tick: dt => { if (chance(dt * 5)) burst(o.x + .5, .9, o.z + .5, 1, ['#e3a81c', '#2c2208'], { v: 1, up: .4, size: .03, g: 0, life: 1.6 }); } }); const n = 2 + Math.floor((o.h - 4) / 2), sting = chance(.22 - green(p) * .015); o.h = 0; FG().honey += n; p.needs.comfort = clamp(p.needs.comfort - (sting ? 30 : 0)); if (sting) { bubble(p, '🐝'); pose(p, 'flail'); yield* wait(p, 5); } ev(p, 'harvest'); note(sting ? `${p.first} has ${n} jars of honey and one bee in the sleeve` : `${p.first} has filled ${n} jars of honey`, '🍯', p); if (FG().honey > 5 && workSell('honey', 11 * (FG().honey - 5), p)) FG().honey = 5; } },
  campfire: { n: 'Sit by the fire', ic: '🔥', ad: { fun: 22, comfort: 8, social: 12, hunger: 10 }, v: 1, auto: () => (hourDark() ? 4 : -8) - (raining() ? 30 : 0), ok: p => big(p) && !raining(), gen: function* (p, o) {
    if (!(yield* goto(p, cellsAround(o).concat(beside(cellsAround(o), taken(p)).slice(0, 5)), 0, 1))) return; const [x, z] = center(o), s0 = G.t; o.on = G.t; p.face = angTo(p, x, z); yield* wait(p, 45, { pose: 'crouch', prop: 'stick', r: { fun: 1, comfort: .3, social: .7, hunger: .5 }, tick: dt => { o.on = G.t; if (chance(dt * 5)) burst(x, .6, z, 1, ['#ffb04a', '#ff7a2a'], { v: .25, up: 1.6, g: -.4, size: .07, glow: 3, life: .9 }); if (chance(dt * .05)) bubble(p, pick(['🌭', '🔥', '👻', '⭐'])); }, until: () => enough(p, s0) || raining() }); } },
});
function weighIt(p, sz) { const kg = Math.round((3 + sz * 9 + rnd(0, 7)) * 2) / 2, F = FG(); if (!(F.pump?.kg > kg && F.pump.y === Math.floor(day() / 20))) F.pump = { kg, by: p.id, y: Math.floor(day() / 20) }; note(`The finest pumpkin weighs ${kg} kilos. It has not got a name yet`, '🎃', p); }
for (const [t, l] of Object.entries({ veg: ['weed'] })) OBJ[t].acts.push(...l);
Object.assign(TASTE, { pickflowers: () => .8, sniff: () => .8, campfire: () => 2 });
{ const f = resumers.choice; resumers.choice = (p, key, id, name, back) => { if (key !== 'plant') return f(p, key, id, name, back); const o = objById(id), S = SEEDS.find(s => s[0] === name); return o && S && ACTS.plant.ok(p, o) ? objAct('plant', o, false, S) : null; }; }
/** how far trees and bushes are: 0 bare, 1 in blossom, 2 green fruit, 3 ripe */
function fruitStage(o) { const S = seasonNow(), T = cropInfo(fruitKind(o)), at = T[7]; if (S === 'winter') return 0; if (at.includes({ spring: 'p', summer: 'u', autumn: 'a' }[S]) && (at.length > 1 || G.opts.season !== 'cycle' || seasonDay() > 0)) return o.pk != null && day() - o.pk < 3 ? 2 : 3; return S === 'spring' && (G.opts.season !== 'cycle' || seasonDay() < 4) ? 1 : S === 'autumn' ? 0 : 2; }
/** five in the morning: everything has grown a little, also the weeds */
function gardenNight() {
  const lot = homeLot(), S = seasonNow(), F = FG(), wet0 = WXK[wxOf(day() - (day() ? 1 : 0)).k].r > 0 || WXK[wxOf().k].r > 0, show = o => { if (lot === L) vegShow(o); }; let fl = 0;
  for (const o of lot.objs) if (['roses', 'flowerbed', 'fruittree', 'berrybush'].includes(o.type)) fl++;
  for (const o of lot.objs) {
    if ((o.type === 'veg' || inGlass(o)) && o.g > 0) {
      const gl = inGlass(o), wet = o.wat >= day() - 1 || wet0 && !gl, cold = !gl && S === 'winter' ? (['spinach', 'leek', 'cabbage'].includes(o.k) || G.opts.season !== 'cycle' ? .6 : .15) : 1, was = o.g, d = CROPS[o.k]?.[4] || 4; if (o.g < 5) { o.g = Math.min(5, o.g + 4 / d * (wet ? 1 : .35) * (1 - (o.w || 0) * .13) * (F.comp >= day() ? 1.2 : 1) * cold + .001); if (o.g > 4.8) o.g = 5; }
      o.sz = clamp((o.sz ?? 2) + (wet ? .35 : -.4) + (F.comp >= day() ? .35 : 0) - (o.w || 0) * .12, 0, 4); if (!gl && S !== 'winter') o.w = Math.min(3, (o.w || 0) + (wet ? .55 : .35)); if (o.g !== was || o.w) show(o); }
    if (o.type === 'fruittree' || o.type === 'berrybush') { const g = fruitStage(o); if (g !== o.g) { o.g = g; show(o); } }
    if (o.type === 'hive' && S !== 'winter') o.h = Math.min(8, (o.h || 0) + (fl > 1 ? 1.4 : .8));
    if (o.type === 'posy' && G.t > o.u && lot === L) { removeObj(o); break; }
  }
  if (F.crop) for (const k in F.crop) if (F.crop[k] > 0 && chance(.12)) F.crop[k]--;
  const ripe = lot.objs.filter(o => o.type === 'berrybush' && o.g === 3 || o.type === 'veg' && o.g >= 5 && /berry|pea|corn/.test(o.k)), guard = lot.objs.some(o => o.type === 'scarecrow'); if (ripe.length && !guard && chance(.3)) { const o = pick(ripe), k = o.k || fruitKind(o); if (o.type === 'berrybush') { o.pk = day() - 1; o.g = 2; } else o.g = 4; show(o); if (sayOnce('birds', 6)) note(`The birds were faster: ${cropInfo(k)[1].replace(/^\w+ of /, '')}. A scarecrow would have said something`, '🐦'); } else if (guard && ripe.length && sayOnce('crow', 14)) note('A crow has slept on the shoulder of the scarecrow. They seem to get on', '🐦‍⬛');
}
/** bees and butterflies over whatever is in flower */
function gardenMinute() { if (G.out || seasonNow() === 'winter' || hourDark() || raining()) return; for (const o of L.objs) if ((o.type === 'hive' || o.type === 'flowerbed' && chance(.3)) && chance(.8)) burst(o.x + rnd(-.2, 1.2), rnd(.4, 1.1), o.z + rnd(-.2, 1.2), 1, o.type === 'hive' ? ['#e3a81c'] : ['#e3a81c', '#ffffff', '#9fc3ee'], { v: .8, up: .2, size: .035, g: -.05, life: 2.4 }); }

/* ---------- weather and people ---------- */
Object.assign(POSE, {
  reach(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -2.7 + sin(t * 2.2) * .18; T.armL[0] = -2.2 + sin(t * 1.7) * .3; T.foreR[0] = -.35 + sin(t * 4) * .2; T.head[0] = -.4; T.chest[0] = -.08; },
  stamp(T, t, r) { const s = Math.max(0, sin(t * 7)), c = Math.max(0, -sin(t * 7)); T.legL[0] = -1.1 * s; T.shinL[0] = 1.3 * s; T.legR[0] = -1.1 * c; T.shinR[0] = 1.3 * c; T.armL[2] = 1.1 + s * .5; T.armR[2] = -1.1 - c * .5; T.head[0] = .15; r.bob = Math.abs(sin(t * 7)) * .07; },
  lob(T, t, r) { const a = (t * .55) % 1, k = a < .5 ? a * 2 : Math.max(0, 1 - (a - .5) * 6); T.armR[0] = -.6 - 2.1 * k; T.foreR[0] = -1.5 * k - .2; T.chest[1] = -.4 * k; T.armL[0] = -.7 * k; T.legL[0] = -.25 * k; T.head[0] = -.05; },
  angel(T, t) { const s = .5 + .5 * sin(t * 3); T.armL[2] = .5 + 1.5 * s; T.armR[2] = -.5 - 1.5 * s; T.legL[2] = .08 + .38 * s; T.legR[2] = -.08 - .38 * s; T.head[0] = -.1; },
  sunlie(T, t) { T.armL[2] = 2.5; T.armR[2] = -2.5; T.foreL[0] = T.foreR[0] = -1.9; T.legR[0] = -.5; T.shinR[0] = .95; T.head[0] = .1; T.chest[0] = sin(t * 1.1) * .02; },
}); LIE.angel = LIE.sunlie = 1;
/** a free place on the grass, not far from p; clear: nothing right beside it */
function lawnCell(p, clear) {
  const l = []; for (let i = 0; i < 70 && l.length < 9; i++) { const x = irnd(1, LW - 2), z = irnd(1, LD - 2); if (roomAt(x, z) || !walkable(x, z) || cost[pi(x, z)] > 2 || L.floor[idx(x, z)] || clear && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !walkable(x + a, z + b) || roomAt(x + a, z + b))) continue; l.push([x, z]); }
  return l.sort((a, b) => Math.hypot(a[0] - p.x, (a[1] - p.z) * .7) - a[1] * .3 - Math.hypot(b[0] - p.x, (b[1] - p.z) * .7) + b[1] * .3)[0];
}
const youngish = p => p.age === 'child' ? 4 : p.age === 'teen' ? 1 : p.age === 'elder' ? -2 : 0, hopIn = (p, x, z, f) => { lieAt(p, x + .5, z + .5, .02, f ?? p.face); p._on = { o: {}, si: [], exit: [x, z] }; };
/** what the weather invites to: n, ic, ok now, w how tempting for p, gen */
const OUTDO = {
  puddles: { n: 'Jump into puddles', ic: '💦', ok: () => WX.wet > .55 && WX.S !== 'winter', w: p => youngish(p) + p.pers.playful * .45 - 3 - p.pers.neat * .2, gen: function* (p) {
    for (let i = 0; i < 3; i++) { const c = lawnCell(p); if (!c || !(yield* goto(p, [c]))) return; let n = 0; yield* wait(p, 7, { pose: 'stamp', r: { fun: 2, hygiene: -1.6 }, tick: dt => { n -= dt; if (n < 0) { n = .5; burst(p.x, .1, p.z, 7, ['#bcd6e4', '#e8f4fa', '#8a7a62'], { v: .9, up: 1.7, size: .05, g: 5, life: .6 }); if (chance(.4)) snd('splash', p); } if (chance(dt * .12)) bubble(p, pick(['😄', '💦', '🐸'])); } }); } ev(p, 'puddle'); if (p.age === 'child' && !p.ck?.pd) { tasteOf(p).pd = 1; remember(p, '💦', 'Tested every puddle. All of them work', 1); } } },
  snowman: { n: 'Build a snowman', ic: '⛄', ok: () => wxG().d > .3 && L.objs.filter(o => o.type === 'snowman').length < 2, w: p => youngish(p) + p.pers.playful * .4 - 1.4, gen: function* (p) {
    const c = lawnCell(p, 1); if (!c || !(yield* goto(p, around({ x: c[0] + .5, z: c[1] + .5 })))) return; p.face = angTo(p, c[0] + .5, c[1] + .5); for (const [ps, m] of [['crouch', 9], ['sweep', 5], ['cook', 7]]) yield* wait(p, m, { pose: ps, r: { fun: 1.1 }, tick: dt => { if (chance(dt * 3)) burst(c[0] + .5, .3, c[1] + .5, 1, ['#ffffff'], { v: .6, up: .7, size: .06, g: 3, life: .6 }); } }); if (!canPlace('snowman', ...c, 0) || !wxG().d) return;
    addObj('snowman', ...c, Math.abs(Math.sin(p.face)) > .7 ? Math.sin(p.face) > 0 ? 3 : 1 : Math.cos(p.face) > 0 ? 2 : 0, irnd(0, 2), { by: p.id }); lotVer++; bubble(p, '⛄'); yield* wait(p, 3, { pose: 'cheer' }); ev(p, 'snowman'); if (sayOnce('sm', 6)) { const T = pick(['The snowman looks a little like the neighbour', 'The snowman is the only one on the lane who likes this weather', 'The snowman has got the good scarf']); note(T, '⛄', p); } remember(p, '⛄', 'Built a snowman', 1); moment('⛄', `${p.first} and the snowman`, [p], 2); } },
  snowfight: { n: 'Snowball fight', ic: '❄️', ok: p => wxG().d > .25 && !!foeFor(p), w: p => youngish(p) + p.pers.playful * .45 + p.pers.active * .2 - 2.4, gen: function* (p) {
    const q = foeFor(p), c = lawnCell(p); if (!q || !c) return; const d = [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 0], [-3, 0]].map(([a, b]) => [c[0] + a, c[1] + b]).find(e => walkable(...e) && inLot(...e) && !roomAt(...e) && cost[pi(...e)] < 2); if (!d) return; const S = { n: 0, go: 0, hit: [0, 0] }; bubble(p, '❄️');
    const side = (me, foe, cell, k) => function* (a) { if (!(yield* goto(a, [cell], 1))) return; S.go |= 1 << k; let n = k; yield* wait(a, 45, { pose: 'idle', until: () => S.go === 3 }); if (S.go !== 3) return; a.face = angTo(a, foe.x, foe.z); yield* wait(a, 22, { pose: 'lob', prop: 'snowball', r: { fun: 2.4, energy: -.25, social: 1 }, tick: dt => { a.face = angTo(a, foe.x, foe.z); n -= dt; if (n > 0) return; n = rnd(1.5, 2.6); snd('whoosh', a); const hit = chance(.4 + a.skills.body * .04); burst(foe.x + (hit ? 0 : rnd(-.8, .8)), hit ? 1.25 : .2, foe.z + (hit ? 0 : rnd(-.8, .8)), 14, ['#ffffff', '#e6eef8'], { v: 1, up: .9, size: .06, g: 4, life: .7 }); if (hit) { S.hit[k]++; bubble(foe, pick(['😂', '🥶', '😤', '❄️'])); } }, until: () => foe.away || dist(a, foe) > 9 }); yield* wait(a, 2, { pose: S.hit[k] >= S.hit[1 - k] ? 'cheer' : 'laugh' }); };
    if (q._cur?.a.auto || !q._cur) { stopAll(q); enqueue(q, { n: 'Snowball fight', ic: '❄️', key: 'outdo', auto: false, gen: side(q, p, d, 1) }); } else return; yield* side(p, q, c, 0)(p); if (S.hit[0] + S.hit[1]) { changeRel(p, q, 8, 3); changeRel(q, p, 8, 3); ev(p, 'snowfight'); ev(q, 'snowfight'); if (sayOnce('sf', 8)) note(`${p.first} against ${q.first}, ${S.hit[0]} to ${S.hit[1]}. Both claim to have won`, '❄️', p); } } },
  snowangel: { n: 'Make a snow angel', ic: '👼', ok: () => wxG().d > .4, w: p => youngish(p) + p.pers.playful * .3 - 1.8, gen: function* (p) { const c = lawnCell(p, 1); if (!c || !(yield* goto(p, [c]))) return; p.face = 0; hopIn(p, ...c, 0); yield* wait(p, 9, { pose: 'angel', r: { fun: 2.4, comfort: -.6 }, tick: dt => { if (chance(dt * 2)) burst(p.x + rnd(-.7, .7), .05, c[1] + rnd(0, 1), 1, ['#ffffff'], { v: .4, up: .4, size: .05, g: 2, life: .6 }); } }); release(p); bubble(p, '👼'); } },
  rake: { n: 'Rake the leaves', ic: '🍂', ok: () => WX.S === 'autumn' && wxG().l > .22 && L.objs.filter(o => o.type === 'leafheap').length < 2, w: p => p.pers.neat * .5 + green(p) * .3 - 2.4 - (p.age === 'child' ? 2 : 0), gen: function* (p) {
    const c = lawnCell(p, 1); if (!c || !(yield* goto(p, around({ x: c[0] + .5, z: c[1] + .5 })))) return; p.face = angTo(p, c[0] + .5, c[1] + .5); p._rake = 1; try { yield* wait(p, 18, { pose: 'sweep', prop: 'broom', r: { fun: p.pers.neat > 6 ? .8 : .1, energy: -.1 }, tick: dt => { if (chance(dt * 3)) burst(c[0] + .5 + rnd(-.6, .6), .1, c[1] + .5 + rnd(-.6, .6), 1, ['#c9772a', '#d9a53a', '#8f5a22'], { v: .6, up: .9, size: .07, g: 2, life: .9 }); } }); } finally { p._rake = 0; } wxG().l = Math.max(0, wxG().l - .3); addObj('leafheap', ...c, 0, 0, { u: G.t + 2400 }); bubble(p, '🍂'); } },
  sunbathe: { n: 'Lie in the sun', ic: '😎', ok: () => wxTemp() >= 21 && WX.rain < .05 && WX.cloud < .5 && hour() > 9.5 && hour() < 18.5, w: p => 5.4 - p.pers.active * .5 + (p.age === 'teen' ? 1 : 0), gen: function* (p) {
    const c = lawnCell(p, 1); if (!c || !(yield* goto(p, [c]))) return; const o = addObj('towel', ...c, 0, irnd(0, 2)); hopIn(p, ...c, 0); const s = G.t; try { yield* wait(p, 60, { pose: 'sunlie', r: { comfort: .9, fun: .6, energy: .05, hygiene: -.1 }, tick: dt => { if (chance(dt * .04)) bubble(p, pick(['😎', '☀️', '😌'])); }, until: () => WX.rain > .1 || p.needs.comfort > 97 && p.needs.fun > 95 }); } finally { if (L.objs.includes(o)) removeObj(o); } release(p); if (G.t - s > 40 && WX.hot > .5 && chance(.3)) { p.needs.comfort = clamp(p.needs.comfort - 25); if (sayOnce('red', 9)) note(`${p.first} has fallen asleep in the sun and now goes well with the letter box`, '🦞', p); } else if (G.t - s > 30) ev(p, 'sun'); } },
};
const foeFor = p => present().filter(q => q !== p && big(q) && (q.hh || q.visit) && freeNow(q) && (!q._cur || q._cur.a.auto) && !dueSoon(q) && q.needs.energy > -20 && dist(p, q) < 16 && rel(p, q).d > 0).sort((a, b) => youngish(b) + b.pers.playful * .4 + rnd(3) - youngish(a) - a.pers.playful * .4 - rnd(3))[0];
const outdoAct = (k, auto) => ({ n: OUTDO[k].n, ic: OUTDO[k].ic, key: 'outdo:' + k, auto, save: ['outdo', k], gen: OUTDO[k].gen }); RESUME.outdo = (p, k) => OUTDO[k]?.ok(p) ? outdoAct(k) : null;
ACTS.heapjump = { n: 'Jump into the leaves', ic: '🍁', ad: { fun: 30 }, v: 1, auto: p => youngish(p) + p.pers.playful * .4 - 4, ok: big, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o), 1))) return; p.face = angTo(p, o.x + .5, o.z + .5); yield* wait(p, 1, { pose: 'cheer' }); if (!L.objs.includes(o)) return; const c = ['#c9772a', '#b8471d', '#d9a53a', '#8f5a22']; burst(o.x + .5, .5, o.z + .5, 60, c, { v: 1.6, up: 2.2, size: .09, g: 1.6, life: 1.8 }); snd('rustle', p); hopIn(p, o.x, o.z, p.face); yield* wait(p, 7, { pose: 'angel', r: { fun: 4, hygiene: -1 }, tick: dt => { if (chance(dt * 4)) burst(o.x + .5, .4, o.z + .5, 1, c, { v: 1, up: 1.4, size: .08, g: 1.5, life: 1.4 }); } }); release(p); ev(p, 'leaves'); bubble(p, '🍁'); if (L.objs.includes(o) && chance(.45)) { removeObj(o); wxG().l = Math.min(1, wxG().l + .12); } } };
/** the menu of somebody who is clicked while selected */
const outdoMenu = p => big(p) && !p.away ? (l => l.length ? [{ n: 'Enjoy the weather', ic: WXK[WX.k]?.ic || '🌤️', sub: l.map(k => ({ n: OUTDO[k].n, ic: OUTDO[k].ic, f: () => order(outdoAct(k)) })) }] : [])(Object.keys(OUTDO).filter(k => OUTDO[k].ok(p))) : [];
/** what p feels like doing outside, when nothing else presses */
function feastWill(p) {
  if (!p.hh || !big(p) || p._fw > G.t || G.opts.will === false || p.ill && G.t > p.ill.t0 || p.needs.hunger < 15 || p.needs.bladder < 10 || p.needs.energy < 5 || dueSoon(p) || bedtime(p) || G.event && isParty(G.event) || WX.k === 'storm' && WX.rain > .2) return null; p._fw = G.t + rnd(35, 70); if (hourDark() && !chance(.3) || p.needs.fun > 94) return null;
  const l = Object.keys(OUTDO).filter(k => OUTDO[k].ok(p) && !(p._out?.[k] > G.t)).map(k => [OUTDO[k].w(p) + rnd(-1, 1.5), k]).filter(e => e[0] > 1.2).sort((a, b) => b[0] - a[0]); if (!l.length || !chance(.5)) return null; const k = l[0][1]; (p._out ||= {})[k] = G.t + (k === 'snowman' ? 2600 : 500); return outdoAct(k, true);
}
{ const f = decide; decide = function (p) { return feastWill(p) || f(p); }; }
/** thunder: children look for company, and find it */
function wxScare() {
  if (G._scare > G.t - 90 || G.out) return; const l = present().filter(p => p.hh && ['child', 'toddler'].includes(p.age) && !p._hold && !p._busySoc && !(p._cur && !p._cur.a.auto) && (p.age === 'toddler' || quirkOf(p, 5) < .7)), k = l.length && pick(l); if (!k) return; const q = present().filter(q => q.hh && big(q) && q.age !== 'child' && freeNow(q) || q.hh && grown(q) && asleep(q)).sort((a, b) => (b.id === k.parents[0] || b.id === k.parents[1]) - (a.id === k.parents[0] || a.id === k.parents[1]) || dist(k, a) - dist(k, b))[0]; if (!q) return; G._scare = G.t; bubble(k, '😱');
  if (k.age === 'toddler') { if (!asleep(q)) enqueue(q, careAct('cuddle', k, true), 1); return; }
  stopAll(k); enqueue(k, { n: `Run to ${q.first}`, ic: '⛈️', auto: true, gen: function* (p) { p._rush = 1; try { if (!(yield* goto(p, around(q), 1))) return; } finally { p._rush = 0; } if (q.away) return; p.face = angTo(p, q.x, q.z); if (asleep(q)) { bubble(p, '🥺'); yield* wait(p, 25, { pose: 'hold', r: { comfort: 1.5, social: 1.5 } }); } else yield* withPerson(p, q, function* () { reactPose(q, 'hug'); yield* wait(p, 7, { pose: 'hug', r: { comfort: 4, social: 3 }, tick: dt => { if (chance(dt * .3)) bubble(q, pick(['🤗', '⛈️', '🌈'])); } }); }); changeRel(p, q, 6, 4); if (!tasteOf(p).th) { tasteOf(p).th = 1; remember(p, '⛈️', `Thunder, and ${q.first} was there`, 1); } } });
}
/** once a minute: who gets wet, who wears a hat, what melts */
function weatherMinute() {
  const wet = WX.rain > .3, W = wxG(); if (wet && !G._wet) { G._wet = 1; if (!G.out) for (const p of present()) if (wxOut(p) && !hasBrolly(p) && (!p._cur || p._cur.a.auto) && freeNow(p) && !p._on && inLot(Math.floor(p.x), Math.floor(p.z)) && !(p.pers.playful > 7) && !p._q.length) { bubble(p, '🌧️'); if (p._cur) finish(p, true); enqueue(p, { n: 'Take cover', ic: '☔', auto: true, gen: function* (a) { yield* goto(a, [doorCell().inn], 1); bubble(a, '☔'); yield* wait(a, 2); } }); } } else if (!wet && WX.rain < .1) G._wet = 0;
  if (wet) for (const p of present()) if (p.hh && wxOut(p) && !hasBrolly(p) && p.age !== 'baby') { p.needs.comfort = clamp(p.needs.comfort - .25); p.needs.hygiene = clamp(p.needs.hygiene + .15); if (chance(.04)) bubble(p, '💧'); }
  for (const p of G.people) if (p._r && !p.away) p._hat = hatFor(p);
  for (const o of L.objs) if (o.type === 'snowman' && W.d < .08 && !snowing()) { removeObj(o); lotVer++; burst(o.x + .5, .3, o.z + .5, 20, ['#d8ecf8'], { v: .6, up: .5, g: 4 }); if (inLot(o.x, o.z)) addObj('puddle', o.x, o.z); if (sayOnce('melt', 6)) note('The snowman has left. He has forgotten his scarf', '⛄'); break; } else if (o.type === 'leafheap' && G.t > o.u) { removeObj(o); break; }
}
const hasBrolly = p => big(p) && (p.pers.neat > 3 || quirkOf(p, 6) < .5);
function hatFor(p) {
  if (!big(p) || ['sleep', 'shower', 'bath', 'soak', 'swim'].includes(p._pose) || p._wear === 'swim' || p._wear === 'pj') return null; const E = G.event; if (E?.hat && (p.id === E.host || E.ids.includes(p.id) || p.hh)) return E.hat === 'mask' ? ['crown', 'witch', 'pirate', 'ears', 'party', 'chef'][p.id % 6] : E.hat === 'veil' ? p.id === E.bride ? 'veil' : null : E.hat;
  if (['dinner', 'bake'].includes(p._cur?.a.key) && p.skills.cooking >= 6 && p._use && isA(p._use, 'stove')) return 'chef'; if (!wxOut(p) || hourDark()) return null; return (WX.hot > .5 || WX.S === 'summer' && WX.cloud < .4 && p._pose === 'crouch') && !WX.rain && quirkOf(p, 7) < .55 ? 'straw' : seasonNow() === 'winter' && p.age === 'child' && p._wear === 'warm' ? 'bobble' : null;
}
{ // umbrella and hat hang on the figure while it moves
  const f = grips, hand = new THREE.Vector3(); grips = function (p, t, dt) {
    f(p, t, dt); const r = p._r, H = p._hat || null; if (r._hk !== H) { if (r._hm) r._hm.removeFromParent(); r._hm = null; r._hk = H; if (H) { r._hm = hatModel(H).clone(); r._hm.position.y = .015; r.H.add(r._hm); } }
    const u = WX.rain > .15 && !p._on && !r.prop && ['walk', 'idle', 'talk', 'listen', 'tired', 'hungry'].includes(p._show) && !p._hold && hasBrolly(p) && wxOut(p); if (!u && !r._um) return; if (!r._um) { r._um = geoObj('brolly' + p.id % 4, () => { const m = FEASTPROPS[['umbrella', 'umbrella2', 'umbrella3', 'umbrella4'][p.id % 4]]()[0]; return [m]; }); r.g.add(r._um); r._uw = 0; }
    r._um.visible = u; const q = r.P.q; if (u) { r._um.position.set(-.13 * q, r.y + 1.12 * q, .17 * q); r._um.rotation.set(.12, 0, .06); const cs = cos(p._f), sn = sin(p._f), g = r.g.position; hand.set(g.x - .13 * q * cs + .17 * q * sn, g.y + r.y + 1.1 * q, g.z + .13 * q * sn + .17 * q * cs); } armTo(p, 'R', hand, 'in', dt, u);
  };
}
{ const f = dressFor; dressFor = function (p) { if (p._pose !== 'sunlie') return f(p); p._pose = 'soak'; try { f(p); } finally { if (p._pose === 'soak') p._pose = 'sunlie'; } }; }
{ const f = setProp; setProp = function (r, name) { const was = r.propName; f(r, name); if (name === 'broom' && was !== name && r.prop && G?.people.find(q => q._r === r)?._rake) { r.prop.clear(); r.prop.add(geoObj('rake', () => [FEASTPROPS.rake()[0]])); } }; }
Object.assign(PROPS, FEASTPROPS);

/* ---------- hooks ---------- */
{ const f = everyMinute; everyMinute = function () { f(); foodMinute(); gardenMinute(); weatherMinute(); }; }
{ const f = hourly; hourly = function (H) { f(H); if (H === 5) { foodNight(); gardenNight(); } }; }
{ const f = newGame; newGame = function (...a) { f(...a); if (G.opts.season === 'auto') { G.opts.season = 'cycle'; G.wx = null; wxG().o = 1; } }; }
