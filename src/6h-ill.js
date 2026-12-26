/* ============================================================
   Illness: colds, flu, food poisoning, pneumonia, and the hopping hiccups.
   How people catch it, how it runs its course, what helps, who looks after
   whom, and the beetles that move in where nobody cleans. How it looks is in
   4c-ill.js, the menus are in 8i-ill.js.

   Saved:  p.ill = { k kind, t0 first signs, at last look, pts hours of recovery left, st strength (pneumonia),
                     str strain so far, by who from, help ids, soup tea med temp tuck doc times of the last one }
           p.imm = { a: safe from everything until, cold: safe from that until ... }  p.sick = days called in sick
           G.meds doses of medicine at home, G.hlth = { last day of illness, n cases in this wave, food, box, pest, told }
   ============================================================ */
Object.assign(HF, { meds: 1, hlth: { last: 0, n: 0, food: -9, box: 0, pest: -9, told: 0 } });
/** need: hours until well, awake and at home · w how heavy · c passes to others · r how often somebody coughs in a minute · dr drains per minute · imm days safe afterwards */
const ILLS = {
  cold: { n: 'Cold', ic: '🤧', need: 100, w: .72, c: 1, r: .062, f: ['cough', 'sneeze', 'sneeze', 'sniff'], dr: { energy: .05, comfort: .07, fun: .04 }, imm: 10, on: p => `${p.first} has caught a cold. The nose is running, ${p.first} is not`, by: (p, q) => `${p.first} has caught a cold, with best regards from ${q.first}`, tip: 'Rest, soup and tea. Going to work would be a present for the colleagues.' },
  flu: { n: 'Flu', ic: '🤒', need: 145, w: 1, c: .8, r: .05, f: ['cough', 'chill', 'chill', 'sneeze'], dr: { energy: .08, comfort: .12, fun: .06, hygiene: .05 }, imm: 14, on: p => `${p.first} has the flu, and shivers so much that the cups rattle`, by: (p, q) => `${p.first} has the flu too. ${q.first} is so good at sharing`, tip: 'Bed, soup and medicine. And have a look for beetles.' },
  belly: { n: 'Food poisoning', ic: '🤮', need: 26, w: .85, r: .012, f: ['chill'], dr: { bladder: .24, hunger: .08, comfort: .12, energy: .05 }, imm: 5, on: p => `${p.first} ate something that had been waiting too long`, tip: 'Stay near a toilet and drink tea. By tomorrow it is over.' },
  lungs: { n: 'Pneumonia', ic: '🫁', need: 180, w: 1.15, r: .07, f: ['cough', 'cough', 'cough', 'chill'], dr: { energy: .11, comfort: .14, fun: .06 }, imm: 16, on: p => `The cold was ignored for too long: ${p.first} has pneumonia. This is serious`, tip: 'Serious: bed, medicine and a doctor. No work, and not out into the cold.' },
  hic: { n: 'Hopping hiccups', ic: '🐸', need: 20, w: .3, r: .16, f: ['hic'], dr: { fun: .03 }, imm: 12, on: p => `${p.first} has the hopping hiccups. Every “hic” is a small jump`, tip: 'Harmless. A good fright cures it, or a day of patience.' },
};
const illOn = () => G.opts.ill !== false, unwell = p => !!p.ill && G.t >= p.ill.t0, medic = p => p.job?.t === 'medicine', wintry = () => isWinter() ? 1.6 : 1;
/** 0 not ill ... about 1 very ill: it builds up for a few hours and fades with recovery; medicine takes the edge off */
function sev(p) { const I = p.ill; if (!I || G.t < I.t0) return 0; const K = ILLS[I.k]; return Math.min(1, .25 + (G.t - I.t0) / 300) * (.32 + .68 * Math.min(1, I.pts / K.need)) * K.w * (G.t - (I.med ?? -9999) < 420 ? .72 : 1) * (little(p) ? .7 : 1); }
const immuneTo = (p, k) => { const m = p.imm; return !!m && (m.a > G.t || m[k] > G.t); };
/** how easily somebody catches things */
const frailty = p => (['child', 'elder', 'toddler'].includes(p.age) ? 1.35 : 1) * (p.needs.energy < -20 ? 1.4 : 1) * (p.needs.hygiene < -30 ? 1.3 : 1) * (p.skills.cleaning >= 7 ? .8 : 1) * (medic(p) ? .6 : 1) * (p.pers.active > 7 ? .85 : 1) * (p.preg ? .5 : 1);
/** 0 for some days after an illness in the house, then the odds rise again, up to a good two */
const illOdds = () => day() < 2 ? 0 : clamp((day() - G.hlth.last - 4.5) / 4.5, 0, 2.2);
/** unwashed hands do most of the work */
const grubby = p => (p._foul ? 1.5 : 1) * (G.t - (p._wash ?? -999) < 90 ? .5 : 1) * (p.needs.hygiene < -40 ? 1.3 : 1);

/* ---------- falling ill ---------- */
/** p catches k, from the person by or from something. The first signs come after a while */
function catchIll(p, k, by, soon) {
  if (!illOn() || p.ill || immuneTo(p, k) || p.ghost || p.svc || p._dying || p.brk) return false; if (little(p) && k !== 'cold') return false; if (p.preg && k !== 'cold' && k !== 'hic') return false;
  const K = ILLS[k]; p.ill = { k, t0: G.t + (soon ? 1 : k === 'belly' ? rnd(70, 170) : rnd(120, 420)), at: G.t, pts: K.need * rnd(.85, 1.12) * (little(p) ? .6 : 1), str: 0 }; if (by?.id) p.ill.by = by.id; if (!p.hh) return true;
  const H = G.hlth; if (day() - H.last > 4) H.n = 0; H.n++; if (K.c) H.last = day(); else H.last = Math.max(H.last, day() - 4); return true;
}
function firstSigns(p) {
  const I = p.ill, K = ILLS[I.k], q = I.by && info(I.by); I.on = 1; illFit(p, K.f[1] || K.f[0]); if (!p.hh) return; const H = G.hlth; if (K.c) H.last = day();
  note(q && q.id !== p.id && K.by && chance(.7) ? K.by(p, q) : K.on(p), K.ic, p, 1); if (G.sel === p.id || p.away) snd('fear'); ev(p, 'ill'); if (I.k === 'lungs') ev(p, 'lungs'); freshWants(p); ui('all');
  for (const q of fam()) if (q !== p && big(q) && rel(q, p).l > 30) freshWants(q);
  if (!H.told) { H.told = 1; if (I.k !== 'hic') setTimeout(() => { if (G?.hlth === H && p.ill) note(little(p) ? `Click ${p.first} to see what helps: “Look after” is new in the menu` : `Click ${p.first} to see what helps: stay in bed, soup, tea, medicine or the doctor`, '🩺', p); }, 5200); }
  if (I.k === 'hic') remember(p, '🐸', 'Had the hopping hiccups', 1); if (I.k === 'lungs') remember(p, '🫁', 'Went on with a cold until it was pneumonia', 0);
}
function wellAgain(p, quiet) {
  const I = p.ill; if (!I) return; p.ill = null; if (!illOn() && !quiet) return; p.imm = { ...p.imm, a: G.t + 4.5 * 1440, [I.k]: G.t + ILLS[I.k].imm * 1440 }; if (I.k === 'lungs') p.imm.cold = Math.max(p.imm.cold || 0, G.t + 9 * 1440); if (!p.hh || quiet) return;
  if (ILLS[I.k].c) G.hlth.last = day(); if (I.on) { note(I.k === 'hic' ? `${p.first} stands still. It is over` : `${p.first} is well again`, '🌤️', p); bubble(p, '🌤️'); ev(p, 'well'); p._smile = G.t + 8; for (const i of I.help || []) { const q = byId(i); if (q?.hh) { ev(q, 'nursed', p.id); bump(q, 'nursed'); } } }
  if (I.k === 'lungs') { remember(p, '🫁', 'Got over a pneumonia', 1); chronicle('🫁', `${full(p)} got over a pneumonia`); } if (G.hlth.n > 2 && G.hlth.n >= fam().length * .6 && !fam().some(q => q.ill)) chronicle('🤧', 'One after the other had it. The house sounded like a brass band'); ui('all');
}

/* ---------- its course ---------- */
const atRest = p => p._cur?.a.key === 'rest', outInCold = p => !p.away && isWinter() && !roomAt(p.x, p.z);
/** once a game minute for everybody who is ill, also for those at work and for visitors */
function illRules(p) {
  const I = p.ill, K = ILLS[I.k]; if (!illOn()) { p.ill = null; ui('all'); return; } if (G.t < I.t0) { I.at = G.t; return; } if (!I.on) firstSigns(p);
  if (I.plea && !p._dying) { I.plea = 0; Object.assign(I, { st: 55, said: 0, last: 0, t0: G.t, pts: Math.min(I.pts, 45) }); } // somebody pleaded: the worst is over
  const h = clamp(G.t - I.at, 0, 240) / 60, n = p.needs, sl = asleep(p), ab = p.away && p.away.k !== 'home', rests = atRest(p); I.at = G.t; if (!h || p._dying) return;
  if (!p.hh) { I.pts -= h * 1.7; if (I.pts <= 0) wellAgain(p); return; }
  const low = (n.hunger < -40 ? 1 : 0) + (n.energy < -45 ? 1 : 0), work = ab && (p.away.k === 'work' || p.away.k === 'school'), cold = outInCold(p);
  let g = little(p) ? 1.7 : work ? .3 : sl ? 2.6 : rests ? 2.2 : p._pose === 'bath' ? 3 : 1.05; if (low) g -= .7 * low; if (cold) g -= .5; if (I.tuck > G.t - 300 && (sl || rests)) g += .4; I.pts = Math.min(I.pts - g * h, K.need * 1.3);
  if (I.pts <= 0) { wellAgain(p); return; }
  // strain: work, snow, no sleep, nothing to eat
  let s = work ? 1 : 0; if (cold) s += .7; if (n.energy < -50) s += 1; if (n.hunger < -60) s += .8; if (['workout', 'train', 'climb', 'dance', 'drill'].includes(p._cur?.a.key)) s += 1;
  if (I.k === 'cold' || I.k === 'flu') {
    I.str = clamp(I.str + (s ? s : sl || rests ? -.9 : -.25) * h, 0, 20); if (little(p) || p.preg) I.str = 0;
    if (I.str > 7 && !I.warn) { I.warn = 1; note(`${p.first} belongs in bed. This ${I.k === 'flu' ? 'flu' : 'cold'} is having a look at the lungs`, '🌡️', p, 1); }
    if (I.str > 11.5 && G.t - I.t0 > 1500 && chance(.075 * h)) { const by = I.by, help = I.help; p.ill = null; p.imm = null; catchIll(p, 'lungs', null, 1); if (p.ill) Object.assign(p.ill, { by, help, st: 100, t0: G.t }); return; }
  }
  if (I.k === 'lungs') {
    if (I.st == null) I.st = 100; const was = I.st; I.st = clamp(I.st + (s ? -1.8 * s * (p.age === 'elder' ? 1.2 : 1) : sl || rests ? 1.6 : -.5) * h, 0, 100);
    for (const [v, t] of [[66, `${p.first} is getting worse. Bed, medicine, a doctor: any order will do`], [33, `${p.first} can hardly stand up. Call the doctor`], [12, `${p.first} is very weak. Without help this will end badly`]]) if (was > v && I.st <= v && I.said !== v) { I.said = v; note(t, '🫁', p, 1); snd('bad'); if (v < 40 && speed > 1) setSpeed(1); }
    if (I.st <= 0 && G.t - I.t0 > 2.5 * 1440) {
      if (under(p) || G.out || p.away) { if (under(p)) emergency(p); else I.st = 1; return; }
      if (!I.last) { I.last = G.t; I.st = 5; note(`${p.first} has a few hours left at most. Bed, now, and a doctor`, '🫁', p, 1); snd('alarm'); return; } if (G.t - I.last < 240) { I.st = 1; return; }
      I.plea = 1; die(p, 'did not get over the pneumonia', 'ill'); return;
    }
  }
}
/** children do not die of this. It is expensive, and nobody in the house forgets it */
function emergency(p) {
  const I = p.ill, v = 420; I.st = 70; I.said = I.last = 0; I.t0 = G.t; I.pts *= .3; for (const n of ['hunger', 'energy', 'hygiene']) p.needs[n] = Math.max(p.needs[n], 30); pay(-v); snd('siren'); note(`The emergency doctor had to come for ${p.first}. That was ${money(v)}, and a few clear words`, '🚑', p, 1);
  for (const q of fam()) if (big(q)) { remember(q, '🚑', `The emergency doctor had to come for ${p.first}`, 0); if (grown(q)) q.aspS = clamp(q.aspS - 20); } p.negl = clamp((p.negl || 0) + 90, 0, 999);
}

/** what somebody feels every moment; also coughs now and then */
{ const f = tickPerson; tickPerson = function (p, dt) {
  f(p, dt); const I = p.ill; if (!I || p.away || !I.on || p._dying) return; const s = sev(p), K = ILLS[I.k], sl = asleep(p);
  if (p.hh) for (const n in K.dr) if (!(sl && (n === 'energy' || n === 'hunger')) && !(n === 'bladder' && p.needs.bladder < -80)) p.needs[n] = clamp(p.needs[n] - K.dr[n] * s * (sl ? .4 : 1) * dt);
  if (!p._fit && chance(K.r * (.35 + s * .75) * (sl ? .16 : 1) * dt)) { const k = pick(K.f); illFit(p, k); if (!sl && chance(.3)) bubble(p, k === 'chill' ? '🥶' : K.ic); if (k === 'sneeze' || k === 'cough') sneezeOver(p, k); }
  if (I.k === 'belly' && s > .25 && !sl && !p._hold && !p._busySoc && (!p._cur || p._cur.a.auto || p._cur.a.key === 'rest') && G.t - (I.run || 0) > 95 && chance(dt * .02)) { I.run = G.t; stopAll(p); if (!p._cur) enqueue(p, sickRun()); }
}; }
function sneezeOver(p, k) {
  const c = ILLS[p.ill.k].c; if (k === 'sneeze') { const y = (p._r?.P.tall || 1.6) * (p._on ? .75 : .9); burst(p.x + Math.sin(p.face) * .25, y + wyOf(p.z), wzOf(p.z) + Math.cos(p.face) * .25, 9, ['#ffffff', '#dff1ff'], { v: .5, up: .25, g: .5, size: .05, glow: .8, life: .7, w: .4 }); } if (!c) return;
  for (const q of G.people) if (q !== p && !q.away && !q.ill && !q.svc && !q.ghost && dist(p, q) < 1.8 && roomAt(p.x, p.z) === roomAt(q.x, q.z)) passOn(p, q, k === 'sneeze' ? .05 : .032);
}
/** a passes it on to b; each further case in the house gets less likely, so that it ends by itself */
function passOn(a, b, base) { const I = a.ill; if (!I || !I.on || !ILLS[I.k].c || b.ill) return false; return chance(base * ILLS[I.k].c * grubby(a) * frailty(b) * (b.hh ? Math.pow(.5, Math.max(0, G.hlth.n - 1)) : .5)) && catchIll(b, I.k, a); }
const sickRun = () => ({ n: 'Be sick', ic: '🤮', key: 'illrun', auto: true, gen: function* (a) {
  bubble(a, '🤮'); const t = nearest(a, 'toilet'), l = t && freeSlot(a, t) >= 0 ? cellsAround(t) : null; if (l && (yield* goto(a, l, 1))) { const [x, z] = center(t); a.face = angTo(a, x, z); a.x += Math.sin(a.face) * .3; a.z += Math.cos(a.face) * .3; } else yield* ownSpot(a);
  yield* wait(a, 7, { pose: 'heave', r: { hygiene: -2.2, hunger: -2, comfort: -1.5, bladder: 3 } }); if (t && l) { snd('flush', a); t.dirt = (t.dirt || 0) + rnd(6, 12); const b = nearest(a, 'basin'); if (b && freeSlot(a, b) >= 0 && (yield* use(a, b))) { yield* wait(a, 3, { pose: 'scrub', r: { hygiene: 3 } }); a._wash = G.t; } } else { const c = around(a)[0]; if (c && inLot(...c) && !L.objs.some(o => o.type === 'puddle' && o.x === c[0] && o.z === c[1])) addObj('puddle', c[0], c[1]); }
} });
{ const f = mood; mood = function (p) { const s = p.ill ? sev(p) : 0; return s ? clamp(f(p) - 24 * s) : f(p); }; }
{ const f = acceptChance; acceptChance = function (p, q, S, key) { const v = f(p, q, S, key), s = p.ill || q.ill ? Math.max(sev(p), sev(q)) : 0; return s && (S.rom || S.close) ? v - (S.rom ? 34 : 12) * s : v; }; }
/** whoever is really ill does not walk fast */
{ const f = advance; advance = function (p, dt) { return f(p, p.ill && (p._pose === 'walk' || p._pose === 'run') ? dt * (1 - .42 * sev(p)) : dt); }; }

/* ---------- where it comes from ---------- */
/** from outside: k is where somebody has been */
function broughtHome(p, k) {
  if (!p.hh || p.ill || !illOn()) return; const o = illOdds(); if (!o) return; const b = { work: .05, school: .058, trip: .05 }[k] || 0; if (!chance(b * o * frailty(p) * wintry() * grubby(p) / Math.pow(Math.max(1, fam().length / 3), .55))) return;
  const r = rnd(), c = towns().filter(q => unwell(q) && q.rel[p.id]?.met)[0]; catchIll(p, r < .07 && big(p) ? 'hic' : r < .24 && !little(p) ? 'flu' : 'cold', c);
}
{ const f = comeHome; comeHome = function (p) {
  const k = p.away?.k, I = p.ill, s = I ? sev(p) : 0; if (s > .2 && k === 'work' && p.job) { p.job.perf = clamp(p.job.perf - 14 * s, -99, 120); p.needs.energy = clamp(p.needs.energy - 14 * s); p.needs.comfort = clamp(p.needs.comfort - 12 * s); }
  if (s > .2 && ILLS[I.k].c && (k === 'work' || k === 'school')) { const l = towns().filter(q => atHome(q) && big(q) && (k === 'school') === schoolAge(q) && !q.ill); if (l.length && chance(.5)) catchIll(pick(l), I.k, p); if (!I.went) { I.went = 1; note(k === 'work' ? `${p.first} went to work ill. Tomorrow half the desks will be empty` : `${p.first} went to school ill. The class says thank you, one cough at a time`, ILLS[I.k].ic, p, 1); } }
  f(p); if (k === 'work' || k === 'school') broughtHome(p, k);
}; }
listen('travelNow', () => { if (!G.out) for (const p of fam()) if (!p.away) broughtHome(p, 'trip'); });
/** hands: whoever leaves the toilet without a look at the basin */
for (const k of ['pee', 'wash', 'shower', 'bath', 'soak']) { const g = ACTS[k].gen; ACTS[k].gen = function* (p, ...a) { const h = p.needs.hygiene; yield* g(p, ...a); if (p.needs.hygiene > h + (k === 'pee' ? 3 : 0)) { p._wash = G.t; p._foul = 0; } else if (k === 'pee') p._foul = 1; }; }
/** kisses, hugs, a chat, and a bed for two */
const TOUCH = { kiss: .3, hug: .12, tickle: .08, serenade: .06 };
listen('ev', (_, p, k, a) => { if (typeof k !== 'string' || !k.startsWith('soc:') || typeof a !== 'number') return; const q = byId(a); if (!q) return; if (q.ill) passOn(q, p, TOUCH[k.slice(4)] || .04); if (p.ill?.k === 'hic' && ['soc:prank'].includes(k)) fright(p); });
listen('ev', (_, p, k) => { if ((k === 'haunted' || k === 'burgled' || k === 'fire') && p.ill?.k === 'hic') fright(p); });
function fright(p) { if (p.ill?.k !== 'hic' || !p.ill.on) return; wellAgain(p); }
/** once an hour: shared beds, beetles, the house itself */
function illHour(H) {
  const h = G.hlth, bugs = L.objs.filter(o => o.type === 'bugs'); if (H % 6 === 3 && !G.out) pestRules(bugs); if (!illOn()) return;
  for (const o of L.objs) if (o._u && OBJ[o.type].cat === 'bed') { const l = o._u.map(i => i != null && byId(i)).filter(q => q && asleep(q)), s = l.find(unwell); if (s) for (const q of l) if (q !== s) passOn(s, q, .06); }
  if (!G.out && bugs.length) for (const p of fam()) if (!p.away && !p.ill && big(p) && chance(.011 * Math.min(3, bugs.length) * Math.min(1.5, illOdds() + .2) * frailty(p) * grubby(p))) catchIll(p, 'flu');
  if (H === 7) for (const p of fam()) if (!p.ill && !p.away && chance(.016 * illOdds() * frailty(p) * wintry() / Math.max(1, fam().length / 3))) catchIll(p, big(p) && chance(.35) ? 'hic' : 'cold');
}
listen('hourly', (_, H) => illHour(H));
listen('everyMinute', () => {
  for (const p of G.people) if (p.ill) illRules(p); const h = G.hlth; if (h.box && G.t >= h.box) { h.box = 0; G.meds += 2; note('A messenger brings the medicine: two doses, and a bill for the bicycle bell', '💊'); snd('bell'); }
});
/** people in the lane have it too, and say so at the door */
listen('townDay', () => {
  if (!illOn()) return; const l = towns().filter(q => big(q) && atHome(q)); for (const q of l) if (!q.ill && chance(.014 * wintry())) catchIll(q, chance(.8) ? 'cold' : 'flu', null, 1);
  if (l.filter(unwell).length > Math.max(3, l.length * .2) && !(G.hlth.lane > day() - 12)) { G.hlth.lane = day(); news('Half the lane is coughing. The other half is holding its breath', '🤧'); }
});

/* ---------- old food ---------- */
/** how likely this plate takes its revenge */
function foodRisk(p, q, key) {
  if (!illOn() || !p.hh || little(p) || p.preg || day() < 3 || day() - G.hlth.food < 13) return 0; let r = 0; const F = G.food;
  if (key === 'ate:out') r = .004; else if (F && key === 'ate:dinner') { const a = 300 - (F.until - G.t); if (a > 170) r += .03; if (a > 235) r += .06; }
  if (key !== 'ate:out') { if (q < 1.7 && key) r += .007; const m = L.objs.filter(o => (o.type === 'dish' || o.type === 'puddle') && G.t - (o.b ?? G.t) > 1300).length; if (m > 4) r += .008; if (L.objs.some(o => o.type === 'bugs')) r += .025; } return r * grubby(p);
}
{ const f = eat; eat = function* (p, amt, q, key) { const r = foodRisk(p, q, key), h = p.needs.hunger; yield* f(p, amt, q, key); if (r && chance(r) && catchIll(p, 'belly')) G.hlth.food = day(); if (p.hh && h < -75 && big(p) && illOdds() > .5 && chance(.03)) catchIll(p, 'hic', null, 1); }; }
listen('addObj', (o, type) => { if (type === 'dish' || type === 'puddle') o.b = G.t; });
const leftAge = o => G.t - (o.b ?? G.t);
ACTS.scraps = { n: 'Finish the leftovers', ic: '🍝', ad: { hunger: 20 }, auto: p => G.stock < 1 && p.needs.hunger < -35 && p.pers.neat < 7 ? 14 : -99, ok: (p, o) => p.hh && big(p) && o.type === 'dish' && !o.eaten && o.b != null && p.needs.hunger < 80, gen: function* (p, o) {
  if (!(yield* goto(p, [[o.x, o.z], ...cellsAround(o)].filter(c => walkable(...c))))) return; if (!L.objs.includes(o) || o.eaten) return; const a = leftAge(o) / 60; o.eaten = 1; p.face = angTo(p, o.x + .5, o.z + .5); yield* wait(p, 7, { pose: 'eat', prop: 'plate', r: { hunger: 3.4 } }); bubble(p, a > 8 ? '🤢' : '😋');
  if (chance(a > 24 ? .75 : a > 8 ? .4 : a > 4 ? .08 : 0) && catchIll(p, 'belly')) G.hlth.food = day(); else if (a > 24 && chance(.4)) note(`${p.first} ate yesterday’s plate, and nothing happened. Science is baffled`, '🍝', p);
} }; OBJ.dish.acts.push('scraps');

/* ---------- beetles ---------- */
function pestRules(bugs) {
  const D = L.objs, dirty = D.filter(o => (o.type === 'dish' || o.type === 'puddle') && (o.b ?? (o.b = G.t)) < G.t - 2.4 * 1440), wc = D.filter(o => (o.dirt || 0) > 95), filth = illOn() ? [...dirty, ...wc] : []; if (day() < 2) return;
  for (const o of bugs) { o.q = (o.q || 3) + (filth.length ? 1.2 : -2.5); if (o.q <= 0) { removeObj(o); if (bugs.length === 1) note('The beetles have moved on. There was nothing left here', '🪲'); } else o.q = Math.min(9, o.q); }
  if (!filth.length || bugs.length > 3 || (!bugs.length && day() - G.hlth.pest < 9) || !chance(bugs.length ? .08 : .2)) return; const s = pick(filth), c = findNearCell({ x: s.x, z: s.z }, new Set(bugs.map(b => pi(b.x, b.z)))); if (!inLot(...c) || !roomAt(...c)) return;
  addObj('bugs', c[0], c[1], irnd(0, 3), 0, { q: 3 }); if (!bugs.length) { note(s.type === 'dish' ? 'Something small with many legs has moved in next to an old plate. Stamp on it or clean up' : 'Something small with many legs has moved in near the toilet. Stamp on it, and then have a word with the toilet brush', '🪲', null, 1); G.hlth.pest = day(); for (const p of fam()) if (big(p) && p.pers.neat > 6) bubble(p, '🪲'); }
}
const bugDust = (o, n = 10) => burst(o.x + .5, .06 + wyOf(o.z), wzOf(o.z) + .5, n, ['#3a2433', '#8a6a4a', '#c9b9a0'], { v: .6, up: .8, g: 3, size: .035, glow: .6, life: .6 });
/** the last one is gone from this spot */
function bugsGone(o, p, how) { if (!L.objs.includes(o)) return; removeObj(o); lotVer++; bugDust(o, 24); if (p?.hh) { ev(p, 'bugs'); bump(p, 'bugs'); if (L.objs.some(q => q.type === 'bugs')) return; G.hlth.pest = day(); note(how === 'spray' ? `The beetles are gone. It smells of lemons and victory` : `${p.first} has won against the beetles, by one foot`, '🪲', p); } }
Object.assign(ACTS, {
  stomp: { n: 'Stamp on the beetles', ic: '👟', ad: { room: 14 }, auto: (p, o) => p.pers.neat > 3 || p.age === 'child' ? 9 + p.pers.neat * .7 : o.q > 6 ? 5 : -99, ok: p => big(p), gen: function* (p, o) {
    const c = [[o.x, o.z], ...cellsAround(o)].filter(q => walkable(...q)); if (!(yield* goto(p, c)) || !L.objs.includes(o)) return; p.face = angTo(p, o.x + .5 + .01, o.z + .5); const kid = p.age === 'child' || p.pers.playful > 7; let n = 0;
    yield* wait(p, 40, { pose: 'stomp', r: { fun: kid ? 1.5 : -.1, energy: -.25, hygiene: -.4 }, tick: dt => { n += dt; if (n > 1.15) { n = 0; snd('squash', p); bugDust(o, 5); o.q = (o.q || 3) - (chance(.62) ? 1 : 0); if (chance(.14)) bubble(p, pick(kid ? ['👟', '😆', '💥'] : ['👟', '😤', '🪲'])); } }, until: () => !L.objs.includes(o) || o.q <= 0 }); if (o.q <= 0) bugsGone(o, p, 'foot'); p._foul = 1;
  } },
  spray: { n: 'Spray the beetles ($8)', ic: '🧴', ok: p => big(p) && p.age !== 'child' && G.money >= 8, gen: function* (p, o, x, A = {}) {
    if (!(yield* goto(p, cellsAround(o))) || !L.objs.includes(o)) return; if (p.hh && !A.paid) { pay(-8); A.paid = 1; } p.face = angTo(p, o.x + .5, o.z + .5);
    yield* wait(p, 5, { pose: 'spray', prop: 'spray', tick: dt => { if (chance(dt * 7)) burst(p.x + Math.sin(p.face) * .55, .55 + wyOf(p.z), wzOf(p.z) + Math.cos(p.face) * .55, 3, ['#ffffff', '#e4f6df'], { v: .4, up: -.1, g: .5, size: .14, glow: .5, life: .8 }); if (chance(dt * 1.2)) snd('hiss', p); } }); bugsGone(o, p, 'spray');
  } },
});
{ const t = SVC.cleaner.task; SVC.cleaner.task = (q, c) => { const a = t(q, c); if (a) return a; const o = L.objs.find(o => o.type === 'bugs'); return o && objAct('stomp', o); }; }
SVC.pest = { n: 'the beetle catcher', names: ['Ulla', 'Fitz'], look: { top: 'long sleeve', topc: 3, bottom: 'trousers', botc: 3, hat: 1 }, car: '#6bbf73', max: 140, start: q => note(`${q.first} from “Six Legs Less” is here and has brought a net`, '🪲', q),
  task: q => { const o = L.objs.filter(o => o.type === 'bugs').sort((a, b) => dist(a, q) - dist(b, q))[0]; return o && { n: 'Catch beetles', ic: '🪲', gen: p => ACTS.spray.gen(p, o) }; }, bye: () => { for (const o of L.objs) if ((o.dirt || 0) > 60) o.dirt = 40; note('No beetles left. “They send their regards,” says the beetle catcher', '🪲'); } };

/* ---------- lying down ---------- */
const wideBed = o => OBJ[o.type].cat === 'bed' && OBJ[o.type].slots?.length > 1;
/** how much an ill person wants to lie down on o by day */
function restPull(p, o) {
  const s = sev(p); if (s < .18 || p.ill.k === 'hic' || p.needs.hunger < -25 || p.needs.bladder < -25 || (p.needs.hygiene < -60 && p.ill.k !== 'lungs')) return -99; const bed = OBJ[o.type].cat === 'bed', by = (o._u || []).filter(i => i != null && i !== p.id).map(byId).some(q => q && q !== partnerOf(p));
  return 12 + 32 * s + (bed ? 4 : 0) + (p.bed === o.id ? 8 : bed && fam().some(q => q !== p && q !== partnerOf(p) && q.bed === o.id) ? -7 : 0) - (by ? 20 : 0) - (wideBed(o) && !partnerOf(p) ? 4 : 0) - (p.asp === 'fortune' ? 5 : 0) + (p.pers.active > 7 ? -5 : 0);
}
ACTS.rest = { n: 'Stay in bed', ic: '🛌', nm: (p, o) => OBJ[o.type].cat === 'bed' ? 'Stay in bed' : 'Lie down and rest', ad: { comfort: 20 }, auto: restPull, ok: p => unwell(p) && big(p), gen: function* (p, o) {
  const bed = OBJ[o.type].cat === 'bed'; if (!(yield* use(p, o))) return; if (!bed) { if (!isA(o, 'sofa') || o._u.some(i => i && i !== p.id)) { yield* wait(p, 60, { pose: 'sit', r: { comfort: .5 * Qo(o), energy: .1 } }); return; } const [x, z] = toWorld(o, 0, OBJ[o.type].lz ?? .06); o._u = [p.id, p.id]; p._on.si = [0, 1]; lieAt(p, x, z, .5, o.r * Math.PI / 2 + Math.PI / 2); }
  if (p.hh && !G.out && bed && !p.bed) p.bed = o.id; const up = () => !p.ill || p.needs.hunger < -45 || p.needs.bladder < -50 || (p.ill.k === 'hic') || sev(p) < .12;
  while (!up()) { const n = p.needs.energy < 45 || (bedtime(p) && p.needs.energy < 88); yield* wait(p, n ? 240 : 45, { pose: n ? 'sleep' : 'abed', r: { energy: n ? .36 * Qo(o) - NEEDS.energy.dec : .02, comfort: .6 * Qo(o), fun: n ? 0 : .12 }, tick: n ? zzz(p) : dt => { if (chance(dt * .05)) bubble(p, pick(['🛌', '🫖', '📖', '🧦'])); }, until: () => up() || (n && p.needs.energy > (bedtime(p) ? 99 : 90)) }); }
  bubble(p, !p.ill || sev(p) < .12 || p.ill.k === 'hic' ? '🌤️' : p.needs.bladder < -50 ? '🚽' : '🍽️'); // why nobody stays there
} }; for (const t in OBJ) if (OBJ[t].cat === 'bed' && OBJ[t].acts.includes('sleep') || OBJ[t].as === 'sofa' || t === 'sofa') OBJ[t].acts.push('rest');
/** a baby that cries also gets somebody out of the sickbed, whoever is best on their feet, when all the others are in bed as well */
{ const f = nightCall; nightCall = function (b) {
  const l = present().filter(q => q.hh && (grown(q) || q.age === 'teen')); if (b._hold || !l.some(atRest) || !l.every(q => atRest(q) || asleep(q) && q._cur?.a.auto)) return f(b);
  const w = l.sort((x, y) => sev(x) - sev(y))[0], k = [['feed', 'hunger'], ['change', 'hygiene'], ['cuddle', 'social']].sort((x, y) => b.needs[x[1]] - b.needs[y[1]])[0][0]; stopAll(w); enqueue(w, careAct(k, b, true));
}; }
/** the best place for p to lie down: their own bed first */
const sickbed = p => L.objs.filter(o => OBJ[o.type].acts.includes('rest') && !(p._bad[o.id] > G.t - 60) && (p._on?.o === o || freeSlot(p, o) >= 0)).sort((a, b) => bedRank(p, b) - bedRank(p, a))[0], bedRank = (p, o) => (p.bed === o.id ? 9 : 0) + (OBJ[o.type].cat === 'bed' ? 5 : 0) - (wideBed(o) && !partnerOf(p) ? 2 : 0) - (fam().some(q => q !== p && q !== partnerOf(p) && q.bed === o.id) ? 4 : 0) - dist(p, o) * .05;
/** nobody trains, dances or gives a concert with a fever, unless told to */
for (const k of ['workout', 'dance', 'train', 'climb', 'swing', 'soak', 'speech', 'drink', 'fish', 'plant', 'water']) if (ACTS[k]) { const f = ACTS[k].auto; ACTS[k].auto = (p, o) => p.ill && sev(p) > .22 ? -99 : f ? f(p, o) : 0; }

/* ---------- looking after somebody ---------- */
/** next to the pillow, if q lies in bed; otherwise just close to q */
function* toBedside(p, q) {
  const o = LIE[q._pose] && q._on?.o; if (!o?.type || OBJ[o.type].cat !== 'bed') return yield* approach(p, q); const x = q.x - Math.sin(q.face) * 1.3, z = q.z - Math.cos(q.face) * 1.3, far = c => Math.hypot(c[0] + .5 - x, c[1] + .5 - z), g = cellsAround(o), l = g.filter(c => far(c) < Math.min(1.5, Math.min(...g.map(far)) + .3));
  if (p._on || !l.length || l.some(c => c[0] === Math.floor(p.x) && c[1] === Math.floor(p.z)) || !(yield* goto(p, l))) return yield* approach(p, q); return !q.away && dist(p, q) < 2.6;
}
/** in the shower, in the bath or on the toilet: everybody else waits */
const washing = q => OBJ[q._on?.o?.type]?.cat === 'bath';
/** like withPerson, but also for people who lie in bed or sleep */
function* byBed(p, q, f) {
  if (q !== p) {
    if (p._on && dist(p, q) > 1.6) release(p); for (let w = 0, at = 0; !at;) { if (!(yield* toBedside(p, q))) { bubble(p, '🤷'); return false; } yield* ownSpot(p); at = 1; while (q._hold || q._busySoc || washing(q)) { if (w > (washing(q) ? 45 : 14)) { bubble(p, '🤷'); return false; } at = 0; w += yield; pose(p, 'idle', p._carry); } }
    if (q.away || p._hold) return false;
  }
  if (q === p) { yield* f(); return true; } q._hold = p; p._busySoc = 1; const old = q._pose, op = q._r?.propName; const lie = q._on && LIE[q._pose] ? 1 : 0; p.face = angTo(p, q.x - Math.sin(q.face) * lie, q.z - Math.cos(q.face) * lie); if (!q._on && q.age !== 'baby') q.face = angTo(q, p.x, p.z);
  const g = f(); try { for (let r = g.next(); !r.done; r = g.next(yield r.value)) if (q._hold !== p) return false; } // the bus or a car may take q away in the middle of it
  finally { g.return(); p._busySoc = 0; if (q._hold === p) { q._hold = null; if (!q.away) { q._pose = q._on || q._cur ? old : 'idle'; if (q._r) setProp(q._r, q._cur ? op : null); } } } return true;
}
const inBed = q => LIE[q._pose] || (q._on?.o.type && OBJ[q._on.o.type].cat === 'bed'), mealPose = q => inBed(q) ? 'bedeat' : q._on?.o.type ? 'siteat' : 'eat';
/** p has done something for q: hours of recovery, thanks, and the memory of it */
function nursedBy(p, q, k, hrs, d = 6, l = 3) {
  const I = q.ill; if (!I) return; I[k] = G.t; I.pts -= hrs; if (p === q || !p.hh) return; if (!(I.help || (I.help = [])).includes(p.id)) I.help.push(p.id); changeRel(p, q, d, l); p.needs.social = clamp(p.needs.social + 8); q.needs.social = clamp(q.needs.social + 12); ev(p, 'nurse', q.id); ev(p, 'care');
}
const sinceIll = (q, k) => G.t - (q.ill?.[k] ?? -9999), canCook = p => stoveReady() && G.stock >= 1, kettle = () => ['stove', 'coffee', 'ksink'].map(t => L.objs.find(o => isA(o, t) && !o.broken && !o.fire)).find(Boolean);
/** ok(p, q) may it be offered · do: what happens · min: hours until it helps again */
const NURSE = {
  soup: { n: 'Bedside soup', me: 'Cook a bedside soup', ic: '🥣', min: 4, ok: (p, q) => big(p) && p.age !== 'child' && !little(q) && canCook(p) && q.ill.k !== 'hic', do: function* (p, q) {
    if (G.stock < 1) { bubble(p, '🕸️'); return; } const f = nearest(p, 'fridge'); if (f && (yield* use(p, f))) { snd('open', p); yield* wait(p, 2, { pose: 'cook' }); } const st = nearest(p, 'stove'); if (!st) return; G.stock--; nursPaid(p, q, 1); if (!(yield* cookAt(p, st, 15))) return; if (!q.ill || q.away) { bubble(p, '🤷'); return; }
    const v = 5 + p.skills.cooking * .5; p._carry = 'bowl'; const me = p === q, ok = yield* byBed(p, q, function* () {
      if (me) { const s = findSeat(p); let ok = false; if (s) { p._seat = s; try { ok = yield* use(p, s.o, s.si); } finally { p._seat = null; } } if (!ok) yield* ownSpot(p); pose(p, ok ? 'siteat' : 'eat', 'bowl'); } else { if (asleep(q)) bubble(q, '😌'); pose(p, 'talk'); q._pose = mealPose(q); if (q._r) setProp(q._r, 'bowl'); }
      yield* wait(p, 9, { tick: dt => { if (chance(dt * .15)) bubble(q, '😋'); } }); });
    p._carry = null; nursPaid(p, q, 0); if (!ok || !q.ill) return; q.needs.hunger = clamp(q.needs.hunger + 38); q.needs.comfort = clamp(q.needs.comfort + 20); q.needs.fun = clamp(q.needs.fun + 6 + p.skills.cooking); const first = !q.ill.soup; nursedBy(p, q, 'soup', sinceIll(q, 'soup') > 240 ? v : 1.5, 9, 4); bubble(q, p.skills.cooking > 6 ? '🤩' : '😊');
    if (!me) { ev(q, 'soup'); if (first) { remember(q, '🥣', `${p.first} brought soup to the bed`, 1); if (under(q) || q.age === 'elder') moment('🥣', `${p.first} brings soup, ${q.first} makes room for it`, [p, q], 1); } note(p.skills.cooking > 6 ? `The bedside soup is so good that ${q.first} considers staying ill` : `${q.first} has eaten the bedside soup, down to the last noodle`, '🥣', q); } else note(`${p.first} cooked soup for ${p.first}. Somebody has to`, '🥣', p);
  } },
  tea: { n: 'Bring tea', me: 'Make tea', ic: '🫖', min: 3, ok: (p, q) => big(p) && !little(q) && !!kettle(), do: function* (p, q) {
    const o = kettle(); if (!o || !(yield* use(p, o))) return; snd('water', p); yield* wait(p, 4, { pose: 'cook' }); p._carry = 'mug'; const me = p === q, ok = yield* byBed(p, q, function* () { if (me) { yield* ownSpot(p); pose(p, 'eat', 'mug'); } else { pose(p, 'talk'); q._pose = mealPose(q); if (q._r) setProp(q._r, 'mug'); } yield* wait(p, 6); }); p._carry = null; if (!ok || !q.ill) return;
    q.needs.comfort = clamp(q.needs.comfort + 18); q.needs.bladder = clamp(q.needs.bladder - 10); if (q.ill.k === 'belly') q.needs.hunger = clamp(q.needs.hunger + 6); nursedBy(p, q, 'tea', sinceIll(q, 'tea') > 180 ? (q.ill.k === 'belly' ? 4 : 1.5) : .3, 4, 2); bubble(q, '🫖');
  } },
  med: { n: 'Give medicine', me: 'Take medicine', ic: '💊', min: 8, nm: () => `Give medicine (${G.meds} left)`, nme: () => `Take medicine (${G.meds} left)`, ok: (p, q) => G.meds > 0 && big(p) && p.age !== 'child' && q.ill.k !== 'hic' && !(p === q && q.age === 'child'), do: function* (p, q) {
    if (G.meds < 1) return; const b = nearest(p, 'basin') || nearest(p, 'ksink'); if (b && dist(p, b) < 14 && freeSlot(p, b) >= 0 && (yield* use(p, b))) yield* wait(p, 2, { pose: 'cook' }); if (G.meds < 1 || !q.ill) return;
    const me = p === q, soon = sinceIll(q, 'med') < 420, ok = yield* byBed(p, q, function* () { pose(p, me ? 'drink' : 'care', 'med'); yield* wait(p, 5); }); if (!ok || !q.ill || G.meds < 1) return; G.meds--; bubble(q, '😖'); nursedBy(p, q, 'med', soon ? 0 : q.ill.k === 'belly' ? 7 : 9, 2, 2); if (q.ill?.k === 'lungs' && !soon) q.ill.st = clamp((q.ill.st ?? 100) + 14, 0, 100);
    note(soon ? `Two doses at once do not help twice. ${q.first} can only taste it twice` : me ? `${p.first} took the medicine. It tastes of a wet dog in a cherry tree` : `${q.first} took the medicine, with a face for the album`, '💊', q, soon); ui('all');
  } },
  temp: { n: 'Take the temperature', ic: '🌡️', min: 5, ok: (p, q) => p !== q && big(p) && p.age !== 'child' && q.ill.k !== 'hic', do: function* (p, q) {
    const ok = yield* byBed(p, q, function* () { pose(p, 'care', 'thermo'); if (!inBed(q)) reactPose(q, 'listen'); yield* wait(p, 6, { tick: dt => { if (chance(dt * .25)) bubble(chance(.5) ? p : q, '🌡️'); } }); }); if (!ok || !q.ill) return;
    const c = (36.7 + sev(q) * { cold: 1.6, flu: 2.9, belly: 1.2, lungs: 2.9 }[q.ill.k] + rnd(0, .2)).toFixed(1), h = +c; nursedBy(p, q, 'temp', 1, 4, 2); note(h < 37.4 && q.ill.pts < ILLS[q.ill.k].need * .4 ? `${c} degrees. ${q.first} is nearly well, and slightly disappointed` : h < 38.6 ? `${c} degrees. ${q.first} stays at home today` : `${c} degrees. ${q.first} has to go to bed at once`, '🌡️', q, h > 39);
  } },
  tuck: { n: 'Tuck in', ic: '🛏️', min: 4, ok: (p, q) => p !== q && !little(q) && inBed(q) && big(p), do: function* (p, q) {
    const ok = yield* byBed(p, q, function* () { pose(p, 'care'); yield* wait(p, 5, { tick: dt => { if (chance(dt * .3)) bubble(p, pick(['🧸', '🌙', '💛'])); } }); }); if (!ok || !q.ill) return; q.needs.comfort = clamp(q.needs.comfort + 35); q.needs.social = clamp(q.needs.social + 10); nursedBy(p, q, 'tuck', 1, 6, 3); bubble(q, '😌'); if (under(q)) remember(q, '🧸', `${p.first} sat by the bed until the fever fell asleep`, 1);
  } },
  bed: { n: 'Send to bed', ic: '🛌', min: 0, ok: (p, q) => p !== q && !little(q) && big(p) && !atRest(q) && !asleep(q) && q.ill.k !== 'hic' && !!sickbed(q), do: function* (p, q) {
    const ok = yield* byBed(p, q, function* () { pose(p, 'talk'); reactPose(q, 'listen'); babble(p, ''); yield* wait(p, 3, {}); bubble(p, '🛌'); }); if (!ok || !q.ill) return; q.ill.bed = 1; const o = sickbed(q); if (!o) return; stopAll(q); q._q = []; enqueue(q, objAct('rest', o)); nursedBy(p, q, 'sent', 0, 1, 1);
  } },
  look: { n: 'Examine', ic: '🩺', min: 20, ok: (p, q) => p !== q && medic(p) && p.job.level > 0, do: function* (p, q) {
    const ok = yield* byBed(p, q, function* () { pose(p, 'care', 'steth'); if (!inBed(q)) reactPose(q, 'idle'); yield* wait(p, 9, { tick: dt => { if (chance(dt * .2)) bubble(p, pick(['🩺', '🤔', '👂'])); } }); }); if (!ok || !q.ill) return; const n = sinceIll(q, 'look') > 1100; nursedBy(p, q, 'look', n ? 8 + p.job.level * 2 : 0, 5, 2); if (q.ill?.k === 'lungs' && n) q.ill.st = clamp((q.ill.st ?? 100) + 20, 0, 100); if (p.job && n) learn(p, 'logic', 20); if (q.ill) note(`“Say ah,” says ${p.first}. ${q.first} says it. ${hoursLeft(q)}`, '🩺', q);
  } },
  boo: { n: 'Say boo', ic: '👻', min: 1.5, ok: (p, q) => p !== q && q.ill.k === 'hic' && big(p), do: function* (p, q) {
    const ok = yield* byBed(p, q, function* () { pose(p, 'sneak'); yield* wait(p, 2.5); pose(p, 'flail'); snd('boom', p, 0, .3); bubble(p, '👻'); if (!q._on) q._pose = 'flail'; Voice.act(q, 'gasp'); yield* wait(p, 3); if (!q._on) q._pose = 'laugh'; pose(p, 'laugh'); yield* wait(p, 2); }); if (!ok || !q.ill) return; nursedBy(p, q, 'boo', 2, 4, 1); p.needs.fun = clamp(p.needs.fun + 12); q.needs.fun = clamp(q.needs.fun + 5); if (chance(.55 + (p.pers.playful - 5) * .05)) fright(q); else note(`${q.first} was startled, and hiccuped twice as high`, '🐸', q);
  } },
};
const hoursLeft = q => { const d = q.ill.pts / 40; return d < .6 ? 'One more good night, and that is that.' : d < 1.3 ? 'In bed it takes another day.' : 'That takes two more days, in bed. Out of bed it takes longer.'; };
const nurseAct = (key, q, auto) => ({ n: NURSE[key].n, ic: NURSE[key].ic, who: q.first, to: q.id, key: 'ill:' + key, auto, save: ['ill', key, q.id], gen: p => doNurse(p, q, key) });
const selfAct = (key, p) => ({ n: NURSE[key].me, ic: NURSE[key].ic, key: 'ill:' + key, save: ['ill', key, p.id], gen: a => doNurse(a, a, key) });
function* doNurse(p, q, key) { if (!unwell(q) || q.away || !NURSE[key].ok(p, q)) { bubble(p, '🤷'); return; } try { yield* NURSE[key].do(p, q); } finally { p._carry = null; } }
RESUME.ill = (p, key, id, paid) => { const q = byId(id); if (paid) G.stock++; return q && NURSE[key] && unwell(q) && NURSE[key].ok(p, q) ? q === p ? selfAct(key, p) : nurseAct(key, q) : null; };
/** who needs it most */
const sickest = (p, not) => fam().filter(q => unwell(q) && !q.away && !little(q) && q.ill.k !== 'hic' && q !== not).sort((a, b) => sev(b) + (b === p ? -.2 : 0) - sev(a) - (a === p ? -.2 : 0))[0];
ACTS.soup = { n: 'Cook a bedside soup', ic: '🥣', nm: p => { const q = sickest(p); return q && q !== p ? `Bedside soup for ${q.first}` : 'Cook a bedside soup'; }, ok: p => big(p) && p.age !== 'child' && p.hh && !G.out && canCook(p) && !!sickest(p), gen: function* (p) { const q = sickest(p); if (q) yield* doNurse(p, q, 'soup'); } };
for (const t in OBJ) if (OBJ[t].as === 'stove' || t === 'stove' || OBJ[t].acts?.includes('dinner')) OBJ[t].acts.push('soup');

/* ---------- the doctor, and medicine at the door ---------- */
SVC.doctor = {
  n: 'the doctor', names: ['Dr. Philippa', 'Dr. Anselm'], look: { top: 'jacket', topc: 9, bottom: 'trousers', botc: 6, glasses: 1 }, car: '#e9e4d6', max: 170, start: q => note(`${q.first} is here, with a bag from which it clinks`, '🩺', q),
  /** seen: whom the doctor has set out for, up to three times. Only I.doc says that somebody was examined: the game may be saved and loaded in between */
  task: (q, c) => { const s = c.d.seen || (c.d.seen = []), p = fam().filter(p => unwell(p) && !p.away && !(G.t - (p.ill.doc ?? -9999) < 240) && s.filter(i => i === p.id).length < 3).sort((a, b) => (b.id === c.d.p) - (a.id === c.d.p) || sev(b) - sev(a))[0]; if (!p) return; s.push(p.id); return { n: 'Examine', ic: '🩺', key: 'ill:look', gen: h => visitSick(h, p, c) }; },
  bye: (q, c) => { if (!c.d.done) note(`${q.first} found nobody to examine and had a look at the cat`, '🩺', q); },
};
function* visitSick(h, p, c) {
  const ok = yield* byBed(h, p, function* () { pose(h, 'care', 'steth'); if (!inBed(p)) reactPose(p, 'listen'); yield* wait(h, 11, { tick: dt => { if (chance(dt * .25)) bubble(chance(.6) ? h : p, pick(['🩺', '👅', '🤔', '🌡️'])); } }); pose(h, 'talk'); yield* wait(h, 3); }); if (!ok || !p.ill) return;
  const I = p.ill, k = I.k; c.d.done = 1; I.doc = I.med = G.t; if (k === 'hic') { note('“Hic,” says the doctor thoughtfully, “is not a sentence.” Then a heavy book falls to the floor', '🩺', p); fright(p); return; } I.pts *= .55; I.str = 0; if (k === 'lungs') { I.st = clamp((I.st ?? 100) + 50, 0, 100); I.last = 0; I.said = 0; } G.meds++; ui('all');
  note({ cold: `“A cold,” says the doctor, “lasts a week without me and seven days with me.” ${p.first} feels better anyway`, flu: `“Flu. Bed, tea, and no heroics.” The doctor leaves medicine for ${p.first}`, belly: `“What was it, and how long had it been standing there?” The doctor writes both down`, lungs: `“That was close,” says the doctor. ${p.first} gets an injection, medicine and strict bed rest` }[k], '🩺', p);
}
/** the doctor should not come for nothing, and not twice a day */
const DOCFEE = 160, needsDoc = () => fam().some(p => unwell(p) && !p.away && G.t - (p.ill.doc ?? -9999) > 720);
Object.assign(PHONE, {
  doctor: { n: 'Call the doctor ($160)', ic: '🩺', ok: () => illOn() && !G.out && G.money >= DOCFEE && needsDoc() && !G.calls.some(c => c.k === 'doctor'), f: p => { pay(-DOCFEE); const s = sickest(p) || p; call('doctor', 30, { p: s.id }); note('The doctor is on the way. Until then: tongue in, chin up', '🩺', p); } },
  meds: { n: 'Order medicine ($45)', ic: '💊', g: 'Services', ok: () => illOn() && !G.out && G.money >= 45 && !G.hlth.box && G.meds < 6, f: p => { pay(-45); G.hlth.box = G.t + 35; note('A messenger is bringing medicine: two doses', '💊', p); } },
  pest: { n: 'Beetle catcher ($80)', ic: '🪲', g: 'Services', ok: () => G.money >= 80 && L.objs.some(o => o.type === 'bugs') && !G.calls.some(c => c.k === 'pest'), f: p => { pay(-80); call('pest', 25); note('The beetle catcher is on the way', '🪲', p); } },
});

/* ---------- calling in sick ---------- */
/** is p expected somewhere today, and still at home? 'work', 'school' or nothing */
const dueOut = p => { const D = day(), h = hour(); return p.away || !unwell(p) ? '' : schoolAge(p) && isSchoolDay() && p.wDay !== D && h < 9 ? 'school' : p.job && workday(p) && p.jDay !== D && h < jobH(p)[0] + .5 ? 'work' : ''; };
function callSick(p, own) {
  const k = dueOut(p), D = day(); if (!k) return false; p.ill.dec = D; const l = p.sick = (p.sick || []).filter(d => D - d < 14); if (!l.includes(D)) l.push(D);
  if (k === 'school') { p.wDay = p.back = D; p.hw = true; if (own || chance(.6)) note(l.length > 3 ? `${p.first} stays at home again. The school sends a card, and it is not a nice one` : `${p.first} stays at home. The school wishes a speedy recovery and sends the homework`, '🎒', p); if (l.length > 3) p.grade = clamp(p.grade - 4, 0, 100); }
  if (p.job && workday(p) && p.jDay !== D && (k === 'work' || p.job.pt)) {
    if (l.length <= 3) { p.offD = D; if (hour() >= 10) pay(jobPay(p)); note(`${p.first} calls in sick. The boss can hear it, and pays for the day`, JOBS[p.job.t].ic, p); } else { p.jDay = p.jBack = D; const v = l.length > 5 ? 24 : 13; p.job.perf = clamp(p.job.perf - v, -99, 120); note(l.length > 5 ? `${p.first} is ill again. The boss asks how one spells “replaceable”` : `${p.first} calls in sick yet again. This time there is no pay, but a long silence on the line`, JOBS[p.job.t].ic, p, 1); }
  } ui('all'); return true;
}
/** the player knows better */
const mayGo = p => unwell(p) && !p.away && (p.sick || []).includes(day()) && (p.job && p.offD === day() && hour() < jobH(p)[0] + .5 && hour() < 10 || schoolAge(p) && isSchoolDay() && p.wDay === day() && hour() < 8.8);
function goAnyway(p) { const D = day(); p.ill.dec = p.ill.go = D; if (!mayGo(p)) return; p.sick = p.sick.filter(d => d !== D); if (p.offD === D) p.offD = -1; if (schoolAge(p) && isSchoolDay() && hour() < 8.8) { p.wDay = D - 1; p.back = D - 1; } note(`${p.first} is going after all, with a handkerchief in every pocket`, ILLS[p.ill.k].ic, p); ui('all'); }
/** with free will people decide for themselves in the morning; the player may change it until the car comes */
function sickMorning(p) {
  const I = p.ill, D = day(); if (I.dec === D || !I.on || I.go === D) return; const k = dueOut(p), h = hour(); if (!k || h < (k === 'work' ? jobH(p)[0] - 1.8 : 6.3) || (k === 'work' && h < 5)) return; I.dec = D; if (!G.opts.will || I.k === 'hic') return;
  const s = sev(p); if (k === 'school' ? s > .24 : s > (p.asp === 'fortune' ? .6 : p.pers.active > 7 || (p.sick || []).filter(d => D - d < 14).length > 2 ? .5 : .32) || I.k === 'lungs') { I.dec = 0; callSick(p); } else if (k === 'work' && s > .2) note(`${p.first} is going to work, cough or no cough. Click ${p.first} to change that`, ILLS[I.k].ic, p);
}
{ const f = dailyRoutine; dailyRoutine = function (p) { if (p.ill && p.hh && !p.away) sickMorning(p); f(p); }; }

/* ---------- free will ---------- */
/** what a loving person would do for q now, or nothing */
function kindness(p, q) {
  const l = rel(p, q).l, love = l > 25 || kin(p, q) || partnerOf(p) === q, I = q.ill, s = sev(q), use = [], add = (k, w, gap) => { if (NURSE[k].ok(p, q) && sinceIll(q, k) > gap && !(p._bad['ill:' + k] > G.t - 60)) use.push([w * rnd(.7, 1.3), k]); }; if (!love && p.pers.nice < 7) return null; const kid = under(q);
  if (I.k === 'hic') { if (G.t - I.t0 > 170 && chance(.4 + p.pers.playful * .05)) add('boo', 5, 90); } else { if (grown(p) || p.age === 'teen') { if (s > .25) { add('med', I.k === 'lungs' ? 12 : 6, 480); if (q.needs.hunger < 45 && !(G.food?.n > 0)) add('soup', 7 + p.skills.cooking * .4, 300); if (kid || I.k === 'lungs' || I.k === 'flu') add('temp', 5, 420); } add('look', 9, 1300); if (kid && s > .3 && !bedtime(q) && I.sent == null) add('bed', 9, 240); } if (kid || partnerOf(p) === q) add('tuck', 4, 330); add('tea', 4, 280); }
  use.sort((a, b) => b[0] - a[0]); return use[0] && nurseAct(use[0][1], q, true);
}
{ const f = oddAct; oddAct = function (p) {
  const o = f(p); if (o || !illOn() || G.out || p.brk || !big(p)) return o; const h = hour(), n = p.needs, own = unwell(p), sick = present().filter(q => q.hh && q !== p && unwell(q));
  if (own) { // looks after themselves
    const s = sev(p); if (s > .3 && p.age !== 'child' && !(p._self > G.t - 150)) { p._self = G.t; if (G.meds > 0 && sinceIll(p, 'med') > 540 && (p.ill.k !== 'cold' || G.meds > 1) && NURSE.med.ok(p, p)) return { ...selfAct('med', p), auto: true }; if (n.hunger < 30 && h > 7 && h < 21 && !fam().some(q => q !== p && grown(q) && !q.away && !q.ill) && NURSE.soup.ok(p, p) && sinceIll(p, 'soup') > 300) return { ...selfAct('soup', p), auto: true }; if (sinceIll(p, 'tea') > 360 && chance(.4) && NURSE.tea.ok(p, p)) return { ...selfAct('tea', p), auto: true }; }
  }
  if (grown(p) || p.age === 'teen') { const w = [p, ...sick].find(q => unwell(q) && q.ill.k === 'lungs' && q.ill.st < 78 && G.t - (q.ill.doc ?? -9999) > 1200), ph = w && nearest(p, 'phone'); if (ph && PHONE.doctor.ok(p) && h > 6.5 && h < 22 && G.money > 400) return phoneAct('doctor', ph); }
  if (!sick.length || own && sev(p) > .4) return null; for (const q of sick) if (p.pers.neat > 6 && ILLS[q.ill.k].c && rel(p, q).l < 55 && !under(q)) p._bad['who:' + q.first] = G.t; // keeps away, politely
  if (h < 6.8 || h > 22.5 || p._nurse > G.t - 70 || Math.min(n.hunger, n.bladder, n.energy) < -30 || dueSoon(p) || present().some(q => q !== p && String(q._cur?.a.key).startsWith('ill:'))) return null; p._nurse = G.t;
  for (const q of sick.sort((a, b) => sev(b) - sev(a))) { if (little(q) || q._hold || q._busySoc || q._rush || washing(q)) continue; const a = kindness(p, q); if (a) return a; } return null;
}; }

/* ---------- wants, fears, small stories ---------- */
WANTS.push(['well', () => 'Be well again', '🌤️', 700, { family: 4, fortune: 4, knowledge: 4, popularity: 4, romance: 4, pleasure: 4, growup: 4 }, p => p.ill?.on ? [null] : []], ['soup', () => 'Have soup brought to the bed', '🥣', 500, { family: 4, romance: 3, pleasure: 5, growup: 4, popularity: 2 }, p => p.ill?.on && p.ill.k !== 'hic' && fam().some(q => q !== p && big(q) && q.age !== 'child') ? [null] : []],
  ['nursed', q => `Nurse ${q} back to health`, '🩺', 900, { family: 5, romance: 2, knowledge: 2, growup: 2, popularity: 2 }, p => names(fam().filter(q => q !== p && q.ill?.on && rel(p, q).l > 20))], ['bugs', () => 'Get rid of the beetles', '🪲', 400, { family: 2, growup: 4, knowledge: 1 }, () => L.objs.some(o => o.type === 'bugs') ? [null] : []]);
FEARS.push(['ill', () => 'Catching something', '🤧', 500, p => !p.ill && (p.pers.neat > 7 || fam().some(q => q.ill?.on)) ? [null] : []], ['lungs', () => 'Getting pneumonia', '🫁', 1500, p => p.ill?.on && (p.ill.k === 'cold' || p.ill.k === 'flu') ? [null] : []]);
CARDS.push(['Half the office is sneezing, and nobody but you has tissues.', 'Sell them', 'Share them', .55, 'By noon you own the biscuit money and two staplers.', 'It turns out that they were the boss’s tissues.'],
  ['The canteen is serving “Fisherman’s Surprise”. The cook does not want to say what the surprise is.', 'Try it', 'Stick to bread', .5, 'The surprise was that it is wonderful. You get the recipe, and the respect of the whole canteen.', 'The surprise was Tuesday’s fish. It is Friday.'],
  ['A colleague swears that an onion in each sock keeps every cold away. He has brought onions for everybody.', 'Try it', 'Open a window', .5, 'Nobody comes near you all day. You have never got so much done.', 'The big customer has a sensitive nose, and leaves.'],
  ['A whole choir comes in with sore throats. The concert is tomorrow.', 'Prescribe a day of silence', 'Send them home', .6, 'They hum the concert. The critics call it brave, and the hospital gets flowers.', 'Forty singers write you their opinion, on small pieces of paper.', 'skill', 'medicine'],
  ['A man says that his wife’s soup has cured him, and would like to know what you are for.', 'Taste the soup', 'Show him your diploma', .55, 'It is very good soup. The ward gets it on Thursdays from now on, and you get the credit.', 'It is very bad soup. Now you are the patient.', 'level', 'medicine']);
SHADE.ill = ['#bfe3d0', .4];
/** once ill, always careful: they wash their hands for a long time, or see to it that somebody is warm */
HAUNTS.ill = g => {
  const q = pick(present().filter(q => q.hh && big(q) && asleep(q))), b = L.objs.find(o => isA(o, 'basin') || isA(o, 'ksink')); if (q && (g.mad > 1 || chance(.5))) return [around(q), () => { if (dist(q, g) > 3 || !asleep(q)) return; if (g.mad > 1) { illFit(g, 'sneeze'); bubble(g, '🤧'); stopAll(q); return `${g.first}’s ghost sneezed so loudly that ${q.first} woke up`; } q.needs.comfort = clamp(q.needs.comfort + 30); bubble(g, '🤍'); return `${g.first}’s ghost tucked ${q.first} in, twice`; }];
  return b && [cellsAround(b), () => { snd('water', g); if (g.mad > 1 && chance(.5)) { const c = findNearCell({ x: b.x, z: b.z }); addObj('puddle', c[0], c[1]); } return `${g.first}’s ghost has been washing its hands for ten minutes`; }];
};
PLOTS.remedy = { w: 1.2, again: 24, if: () => { const s = fam().find(p => unwell(p) && !p.away && big(p) && p.ill.k !== 'hic' && G.t - p.ill.t0 > 300), q = s && townie(q => grown(q) && !q.ill && knows(s, q)); return s && q ? [s, q] : null; }, s: [
  ([p, q], x) => { if (!p.ill) return null; comes(q); return { ic: '🧅', t: 'A home remedy', who: [p, q], tx: `${q.first} has heard that ${p.first} is ill, and has brought a jar. In the jar there is something grey, and it is moving a little. “From my grandmother,” says ${q.first}. “She got to be ninety-six. She never told us why.”`, o: [
    ['Swallow it', () => { const ok = chance(.62); if (p.ill) { if (ok) p.ill.pts *= .4; else p.needs.bladder = -60; } feel(p, q, 14, 6); mem(p, '🧅', `Swallowed what ${q.first} had in the jar`, ok); return ok ? `It tastes like the inside of a wellington boot. Half an hour later ${p.first} can breathe through a nose that had been written off.` : `It tastes like the inside of a wellington boot. Then it works, but somewhere else entirely. ${p.first} reaches the toilet with a second to spare.`; }],
    ['Rub it on the feet', () => { if (p.ill) p.ill.pts *= .8; feel(p, q, 6, 3); lift1(p, 8); return `“That is another way of doing it,” says ${q.first} carefully. It smells of onions for three days, but the feet have never been so soft.`; }],
    ['Give it to the flowers', () => { feel(p, q, -6); return `The flowers grow eleven centimetres overnight and turn towards the bedroom window. ${p.first} asks for the curtain to be closed.`; }]] }; },
] };
listen('fillDefaults', () => { for (const k in HF.hlth) G.hlth[k] ??= HF.hlth[k]; });
