/* ============================================================
   The strange: nine things that can happen to a person, seven things in
   the house that nobody can explain, six visitors, ghosts with a life
   behind them, and rewards that do something. All of it is rare, all of it
   has a rule one can find out, and all of it can be got rid of or lived with.
   G.opts.odd: 'often', 'rarely', 'never'. What is odd about somebody is
   p.oddc = { k kind, t since when, end the day it fades, kept, ... };
   what the household knows is G.oddb. The looks are in 3i-odd.js
   ============================================================ */
oddPoses(); SAVE_OPTS.odd = 'rarely';
Object.assign(HF, { oddb: { seen: {}, hint: {}, v: {}, k: {}, next: 0, say: -999, dead: 0 } });
const oddRate = () => G ? { often: 3, never: 0 }[G.opts.odd] ?? 1 : 0, oddOn = () => oddRate() > 0;
const oddOf = p => p?.oddc && ODDC[p.oddc.k] && oddOn() ? p.oddc : null, oddIs = (p, k) => oddOf(p)?.k === k, oddMild = p => p.oddc?.kept ? .55 : 1;
listen('fillDefaults', () => { for (const k in HF.oddb) G.oddb[k] ??= JSON.parse(JSON.stringify(HF.oddb[k])); for (const p of G.people) if (p.oddc && !ODDC[p.oddc.k]) delete p.oddc; });

/* ---------- the notebook: l 1 seen, 2 understood; hints 1 smudged, 2 legible ---------- */
function oddSee(k, l = 1, w = '') { const s = G.oddb.seen[k]; if (s?.l >= l) return; G.oddb.seen[k] = { d: s?.d ?? day() + 1, l, w: s?.w || w }; delete G.oddb.hint[k]; }
/** a hint about something nobody here has met: a new one, or an old one gets easier to read. Returns its text */
function oddHint(sure) { const l = Object.keys(ODDK).filter(k => !G.oddb.seen[k] && ODDK[k].clue), a = l.filter(k => !G.oddb.hint[k]), b = l.filter(k => G.oddb.hint[k] === 1), k = pick(b.length && (sure || chance(.4)) ? b : a.length ? a : b); if (!k) return null; G.oddb.hint[k] = sure ? 2 : (G.oddb.hint[k] || 0) + 1; return k; }
/** the small daily things: one message in half a day is enough, and the same kind of thing gets told less and less often */
function oddSay(t, ic, p, bad) { if (p?._cur && !p._cur.a.auto) { note(t, ic, p, bad); return true; } const w = G.oddb.k[ic] || (G.oddb.k[ic] = [-1e5, 0]); if (G.t - G.oddb.say < 720 || G.t - w[0] < 1440 * Math.min(16, w[1] * 3) - 200) return false; G.oddb.say = w[0] = G.t; w[1]++; note(t, ic, p, bad); return true; }

/* ---------- beginning and end ---------- */
/** may it happen to p now? By itself only seldom; whoever has just been told to do it is looking for it */
function oddMay(p, k) {
  if (!oddOn() || p.oddc || !p.hh || !big(p) || G.trip || p.ghost) return false; const l = G.people.filter(q => q.oddc), home = l.filter(q => q.hh).length, told = p._cur && !p._cur.a.auto || p._hold?._cur && !p._hold._cur.a.auto;
  return told ? home < 3 : !home && day() >= G.oddb.next && chance(G.oddb.seen['c:' + k] ? .1 : k === 'light' ? .3 : .8) && l.length * 10 < G.people.filter(q => !q.svc && !q.ghost).length;
}
function oddStart(p, k, x) {
  const K = ODDC[k]; if (!oddOn() || p.oddc || !K || little(p) || p.ghost || p.svc) return false; p.oddc = { k, t: G.t, end: day() + irnd(6, 10), ...x }; delete p.oddw; if (!p.hh) return true;
  G.oddb.next = day() + Math.round(rnd(15, 27) / oddRate()); oddSee('c:' + k, 1, p.first); note(K.get(p), K.ic, p); snd('oddin', p); sparkle(p, K.cols); remember(p, K.ic, K.mem, 1); chronicle(K.ic, K.get(p)); ev(p, 'odd'); G.oddb.say = G.t; ui('all'); return true;
}
/** well: somebody did the right thing; otherwise it went by itself */
function oddEnd(p, well) {
  const c = p.oddc, K = c && ODDC[c.k]; if (!K) return; delete p.oddc; p._up = p._blend = p._blink = 0; if (p._cur?.a.key === 'odddo' && !well) finish(p, true); if (!p.hh) return; oddSee('c:' + c.k, 2, p.first);
  note(well ? K.bye(p) : `${p.first} woke up and was ordinary again. ${cap(they(p))} looked twice`, K.ic, p); snd('oddout', p); sparkle(p, K.cols); remember(p, K.ic, well ? K.out : 'Ordinary again, all by itself', 1); lift1(p, well ? 12 : 5); if (well) ev(p, 'oddwell'); chronicle(K.ic, `${p.first} is quite ordinary again. As far as one can tell`); ui('all');
}
/** counts what somebody did lately on the way to condition k; true when it was n times within that many minutes. If nothing odd has happened for long, less will do */
function oddTally(p, k, n, mins) { if (!p.hh || p.oddc || !big(p)) return false; const w = p.oddw || (p.oddw = {}), l = (w[k] || []).filter(t => G.t - t < mins); l.push(G.t); w[k] = l.slice(-9); return l.length >= Math.max(Math.min(n, 2), n - Math.max(0, Math.floor((day() - G.oddb.next) / 6))) && oddMay(p, k); }

/* ---------- the nine ----------
   clue: what the notebook hints at, [these words] are smudged · why: how it comes about · tip: what helps · line(p, c): how it stands
   acts: { n name, ic, ok(p, c), self: does it unasked, calm: helps for a day; three days of that and one can live with it, gen(p, c) returns false when it came to nothing } */
const oddWall = p => { const l = []; for (let a = -4; a < 5; a++) for (let b = -4; b < 5; b++) { const x = Math.floor(p.x) + a, z = Math.floor(p.z) + b; if (walkable(x, z) && roomAt(x, z) === roomAt(p.x, p.z)) for (const [i, j, f] of [[0, -1, 0], [0, 1, Math.PI], [-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2]]) if (!canStep(x, z, i, j) && !L.objs.some(o => cellsOf(o).some(c => c[0] === x + i && c[1] === z + j))) l.push([x, z, f]); } return l.length ? pick(l) : null; };
const oddColours = (p, c) => L.objs.filter(o => ['decor', 'garden'].includes(OBJ[o.type].cat) && !OBJ[o.type].stair && !(c.got || []).includes(asT(o)) && cellsAround(o).length), oddMates = p => present().filter(q => q !== p && !q.svc && !q.ghost && big(q) && !asleep(q) && !q._hold && !q._busySoc && (q.hh || q.visit));
const oddNight = () => hour() < 5 || hour() > 21, oddQuiet = p => !G.out && !G.trip && !p.away;
/** how tall somebody feels: .68 to 1.26 */
const oddSize = p => { const v = clamp((p.aspS * .65 + p._mood * .45) / 100, -1, 1) * oddMild(p); return 1 + (v < 0 ? v * .32 : v * .26) - .03; };
const oddFind = p => { const v = irnd(3, 24); pay(v); float(p, '+' + money(v), '#e8b429'); return v; };
/** a walk around the house, one corner after the other */
function* oddRound(p, run) { const c = [[2, 1], [LW - 3, 1], [LW - 3, LD - 2], [2, LD - 2], [2, 1]]; let n = 0; for (const [x, z] of c) { const g = []; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (walkable(x + a, z + b) && !roomAt(x + a, z + b)) g.push([x + a, z + b]); if (g.length && (yield* goto(p, g, run))) n++; } return n > 2; }
const ODDC = {
  light: {
    n: 'Light in the shoes', ic: '🎈', cols: ['#fff3c4', '#bfe6ff', '#ffffff'], re: ['🎈', '😮', '🪢'], mem: 'Lost touch with the floor', out: 'Is back on the floor',
    get: p => `${p.first} laughed so much that the floor let go`, line: (p, c) => c.st > G.t ? 'Stones in the pockets. Quite ordinary, apart from the noise' : oddSizeOf(p) > .3 ? 'A good hand’s breadth above the carpet, more on good days' : 'The soles are clean. They have been for days',
    clue: 'Whoever [laughs] at five jokes in one [evening] should keep hold of something [heavy]', why: 'Five good jokes in one evening, and the floor lets go. The better the mood, the higher.', tip: 'Three large helpings bring anybody down. Stones in the pockets help for a day.',
    wag: p => `${p.first} ${p.last} no longer uses the ground. The ground is said to be taking it well`, work: [p => `At work ${p.first} was asked to come down for the meeting`, -3], bye: p => `${p.first} has eaten enough to be heavy again. The stairs groan with joy`,
    tick(p) { p.needs.comfort = clamp(p.needs.comfort + .1); if (asleep(p)) p.needs.energy = clamp(p.needs.energy - .05); if (chance(.003) && !p._on) bubble(p, '💡'); },
    acts: {
      up: { n: 'Float up to the ceiling', ic: '🎈', self: 1, ok: (p, c) => !(c.st > G.t) && oddQuiet(p), *gen(p, c) { yield* ownSpot(p); release(p); p._up = 1; try { yield* wait(p, 24, { pose: 'idle', r: { fun: 1.5, comfort: .6 }, tick: dt => { if (chance(dt * .12)) bubble(p, pick(['🎈', '🕸️', '👀', '☁️'])); } }); } finally { p._up = 0; } if (c.d === day()) return; c.d = day(); const v = roomAt(p.x, p.z) ? oddFind(p) : 0; if (v) oddSay(`${p.first} found ${money(v)} on top of a cupboard, and the reason why nobody dusts there`, '🎈', p); } },
      stones: { n: 'Stones in the pockets', ic: '🪨', calm: 1, ok: (p, c) => !(c.st > G.t), *gen(p, c) { yield* wait(p, 6, { pose: 'crouch' }); c.st = G.t + 1440; note(`${p.first} has stones in every pocket and both feet on the floor until tomorrow`, '🪨', p); } },
      eat: { n: 'Eat three large helpings', ic: '🥘', cure: 1, ok: () => G.stock >= 4, *gen(p) { if (G.stock < 4) return false; G.stock -= 4; yield* wait(p, 40, { pose: 'eat', prop: 'plate', r: { hunger: 3, fun: .3 }, tick: dt => { if (chance(dt * .14)) bubble(p, pick(['🥘', '🍞', '🧀'])); } }); addObj('dish', Math.floor(p.x), Math.floor(p.z)); oddEnd(p, 1); } },
    },
  },
  cloud: {
    n: 'The grudge cloud', ic: '🌧️', cols: ['#9fb0c2', '#dfe8f0', '#7f93a8'], re: ['☔', '🌧️', '😬'], mem: 'Got a cloud of one’s own', out: 'Made up, and the sky cleared', get: p => `It is raining on ${p.first}. Only on ${p.first}`,
    line: (p, c) => { const q = byId(c.q); return c.dry > G.t ? 'Wrung out and grey. It is thinking of something' : q ? `Drizzle, and heavier as soon as ${q.first} comes near` : 'Steady drizzle, indoors as well'; },
    clue: 'A [quarrel] that three [nights] have slept on goes looking for a [head] to stand above', why: 'A quarrel that is still there after three nights starts to gather, first as damp, then as a cloud.', tip: 'It hangs together with the quarrel. Say sorry, in person or by letter, and it goes.',
    wag: p => `${p.first} ${p.last} carries the weather about. The gardens on that side are doing very well`, work: [p => `At work ${p.first} got a desk of ${their(p)} own, by the drain`, -5], bye: p => `The cloud above ${p.first} rained itself out and left a very small rainbow`,
    tick(p, c) {
      const q = byId(c.q), wet = !(c.dry > G.t); c._near = q && !q.away && !p.away && dist(p, q) < 5; if (!wet) return; const m = oddMild(p); p.needs.hygiene = clamp(p.needs.hygiene + .5); p.needs.comfort = clamp(p.needs.comfort - (c._near ? .6 : .22) * m); if (G.out) return;
      for (const o of L.objs) if (o.fire && dist(p, { x: o.x + .5, z: o.z + .5 }) < 5) { o.fire = 0; const [x, z] = center(o); burst(x, 1, z, 40, ['#ffffff', '#cfe0ea'], { v: .7, up: 1, g: -.2, size: .2, glow: .6 }); note(`The cloud above ${p.first} put out the fire. It looked pleased with itself`, '🌧️', p); oddSee('c:cloud'); } else if (o.g > 0 && o.g < 5 && o.wat !== day() && dist(p, { x: o.x + .5, z: o.z + .5 }) < 4) o.wat = day();
      if (c._near && chance(.035)) { const e = oddLive.get(p); if (e) e.f = .22; snd('oddthunder', p); bubble(q, '⚡'); } if (roomAt(p.x, p.z) && !p._on && chance(.004 * m)) { const x = Math.floor(p.x), z = Math.floor(p.z); if (L.objs.filter(o => o.type === 'puddle').length < 2) addObj('puddle', x, z); }
      if (q && !isMad(p, q) && !isMad(q, p) && Math.min(rel(p, q).d, rel(q, p).d) >= 8) oddEnd(p, 1);
    },
    acts: {
      wring: { n: 'Wring out the cloud', ic: '🧽', calm: 1, self: 1, ok: (p, c) => !(c.dry > G.t), *gen(p, c) { yield* ownSpot(p); release(p); yield* wait(p, 10, { pose: 'oddwring', tick: dt => { if (chance(dt * 9)) oddRain(p.x, 1.9, p.z, 4); } }); c.dry = G.t + 480; for (const o of L.objs) if (o.g > 0 && o.g < 5) o.wat = day(); if (roomAt(p.x, p.z)) addObj('puddle', Math.floor(p.x), Math.floor(p.z)); oddSay(`${p.first} has wrung out the cloud. Eight dry hours, and one wet floor`, '🧽', p); } },
      shout: { n: 'Shout at the cloud', ic: '🗯️', ok: (p, c) => !(c.dry > G.t), *gen(p) { yield* wait(p, 9, { pose: 'argue', r: { fun: 2.5, energy: -.6 }, tick: dt => { if (chance(dt * .5)) bubble(p, pick(['🗯️', '💢', '🌧️'])); } }); const e = oddLive.get(p); if (e) e.f = .3; snd('oddthunder', p); yield* wait(p, 2, { pose: 'flail' }); bubble(p, '😳'); } },
      sorry: { n: 'Say sorry', nm: (p, c) => { const q = byId(c.q); return q && !q.away ? `Say sorry to ${q.first}` : 'Say sorry in a letter'; }, ic: '🕊️', cure: 1, *gen(p, c) {
        const q = byId(c.q); if (q && !q.away) { const d = yield* oddTalk(p, q, 16, ['🕊️', '😔', '☔'], ['🌧️', '🙂', '🕊️']); if (!d) return false; calmDown(q, p); calmDown(p, q); for (const [a, b] of [[p, q], [q, p]]) { const R = rel(a, b); R.d = Math.max(R.d + 14, 6); } if (q.hh) remember(q, '🕊️', `${p.first} said sorry, dripping`, 1); }
        else { yield* wait(p, 30, { pose: 'read', prop: 'oddpen' }); if (q) { calmDown(q, p); calmDown(p, q); rel(q, p).d = Math.max(rel(q, p).d + 14, 6); rel(p, q).d = Math.max(rel(p, q).d + 14, 6); } } oddEnd(p, 1); } },
    },
  },
  grey: {
    n: 'Washed out', ic: '🩶', cols: ['#d8dcdf', '#9aa2a8', '#ffffff'], re: ['👀', '🎨', '🫥'], mem: 'Ran out of colour', out: 'Got the colours back', get: p => `${p.first} painted until there was no colour left. Not in the tubes, and not in ${p.first}`,
    line: (p, c) => { const n = 3 - (c.got?.length || 0); return n > 2 ? 'Black and white, and easy to miss' : `Still ${n} colours short, and easy to miss`; },
    clue: 'Five [pictures] in two days, and the painter pays with the [own colour]', why: 'Whoever paints five pictures in two days uses up more than the tubes. The colour has to come from somewhere.', tip: 'Plants, flowers and pictures have colour to spare. Three different things, a few hours apart.',
    wag: p => `Somebody has seen ${p.first} ${p.last}. Somebody else was standing next to them and has not`, work: [p => `Nobody at work noticed ${p.first} today. The work got done all the same`, 0], bye: p => `${p.first} is back in colour, and a little brighter round the edges than before`,
    tick(p) { p.needs.social = clamp(p.needs.social - .1 * oddMild(p)); },
    acts: {
      sip: { n: 'Drink in some colour', ic: '🌷', cure: 1, ok: (p, c) => !(c.nx > G.t) && !G.out && oddColours(p, c).length > 0, *gen(p, c) { const o = oddColours(p, c).sort((a, b) => way(p, a) - way(p, b))[0]; if (!o || !(yield* goto(p, cellsAround(o)))) return false; const [x, z] = center(o), col = bare(OBJ[o.type].cols[o.c || 0] || '#e8604c'); p.face = angTo(p, x, z); yield* wait(p, 14, { pose: 'listen', r: { fun: 1, comfort: .5 }, tick: dt => { if (chance(dt * 5)) burst(lerp(x, p.x, rnd()), rnd(.7, 1.5), lerp(z, p.z, rnd()), 1, [col, '#ffd36b', '#8fd0c0'], { v: .2, up: .3, g: -.1, glow: 1.4, size: .05 }); } }); (c.got || (c.got = [])).push(asT(o)); c.nx = G.t + 240; if (c.got.length > 2) oddEnd(p, 1); else oddSay(c.got.length < 2 ? `Something has come back: ${p.first} has pink ears` : `One more, and ${p.first} is in colour`, '🌷', p); } },
      blend: { n: 'Stand in front of the wallpaper', ic: '🫥', self: 1, ok: p => oddQuiet(p) && roomAt(p.x, p.z) > 0, *gen(p, c) { let w = null; for (let i = 0; i < 5 && !w; i++) { w = oddWall(p); if (w && !(yield* goto(p, [[w[0], w[1]]]))) w = null; } if (!w) return false; p.face = w[2]; p._blend = 1; try { yield* wait(p, 30, { pose: 'oddwall', r: { fun: 1 } }); } finally { p._blend = 0; } const q = pick(oddMates(p).filter(q => roomAt(q.x, q.z) === roomAt(p.x, p.z))) || pick(towns().filter(q => p.rel[q.id]?.met)); if (!q || c.d === day()) return; c.d = day(); const k = q.int.find(k => !(rel(p, q).k || '').includes(k)); if (k) learnTopic(p, q, k); bubble(p, '👂'); bubble(q, '👀'); } },
    },
  },
  fond: {
    n: 'Things are fond of them', ic: '🥄', cols: ['#e8c878', '#cfd3d6', '#e8a0a8'], re: ['🥄', '🧦', '😲'], mem: 'Was adopted by a spoon', out: 'Put the spoons to bed', get: p => `A spoon has followed ${p.first} out of the kitchen. It brought friends`,
    line: (p, c) => c.n ? `Tucked in ${c.n} ${c.n > 1 ? 'evenings' : 'evening'} out of three. They sleep better already` : 'A spoon, a cup, a book, a key and a sock, in this order',
    clue: 'Things remember who [mends] them. After the third time in a [week] they come along', why: 'Whoever repairs three things in a week is somebody things can trust. Word gets round in the drawers.', tip: 'They are only tired. Put them to bed in a drawer on three evenings.',
    wag: p => `The spoons at the ${p.last}s’ have a leader. It is ${p.first}`, work: [p => `The stapler from work has come home with ${p.first}. It was returned, with a note`, 4], bye: p => `Three evenings in a row, and now the drawer is closed. ${p.first} still says good night to it`,
    tick(p, c) { if (oddNight() && asleep(p) && !(c.hush > G.t) && !c.kept && chance(.02)) { snd('oddclink', p); p.needs.energy = clamp(p.needs.energy - 1.2); } else if (!asleep(p) && chance(.02)) snd('oddclink', p); },
    acts: {
      dishes: { n: 'Send the dishes to the sink', ic: '🍽️', self: 1, ok: p => oddQuiet(p) && L.objs.some(o => o.type === 'dish'), *gen(p, c) { yield* ownSpot(p); yield* wait(p, 6, { pose: 'cheer' }); const l = L.objs.filter(o => o.type === 'dish').slice(0, 9); for (const o of l) { burst(o.x + .5, .5, o.z + .5, 8, ['#ffffff', '#ffe28a'], { v: .5, up: 1.2, glow: 1.3 }); removeObj(o); snd('oddclink', p); yield* wait(p, 1); } if (l.length && c.d2 !== day()) { c.d2 = day(); oddSay('The dishes went to the sink by themselves. One of them waved', '🍽️', p); } } },
      ask: { n: 'Ask what they have found', ic: '🗝️', self: 1, ok: (p, c) => c.d !== day(), *gen(p, c) { yield* wait(p, 9, { pose: 'crouch' }); c.d = day(); const r = rnd(); if (r < .25 && oddHint()) note(`The key knows something. ${p.first} wrote it down in the notebook`, '🗝️', p); else if (r < .4) { G.stock++; oddSay('The cup has found something to eat behind the cupboard. It is still good', '🥄', p); } else oddSay(`The sock has found ${money(oddFind(p))}. It will not say where`, '🧦', p); } },
      bed: { n: 'Put them to bed in a drawer', ic: '🗄️', calm: 1, cure: 1, ok: (p, c) => hour() >= 18 && c.bd !== day() && L.objs.some(o => /dresser|nightstand|bookcase|desk|counter|odddraw/.test(asT(o))), *gen(p, c) { const o = L.objs.filter(o => /dresser|nightstand|bookcase|desk|counter|odddraw/.test(asT(o))).sort((a, b) => way(p, a) - way(p, b))[0]; if (!o || !(yield* goto(p, cellsAround(o)))) return false; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 12, { pose: 'sing', tick: dt => { if (chance(dt * .2)) bubble(p, pick(['💤', '🎶', '🥄'])); } }); c.bd = day(); c.hush = G.t + 720; c.n = (c.n || 0) + 1; if (c.n > 2) oddEnd(p, 1); else bubble(p, '🤫'); } },
    },
  },
  tune: {
    n: 'The stray tune', ic: '🎵', cols: ['#f2b84b', '#e58bb0', '#8fd0c0'], re: ['🎵', '👯', '🙉'], mem: 'Caught a tune', out: 'Played the tune to its end', get: p => `${p.first} has a tune in ${their(p)} legs. It goes one, two, three, one, two, three`,
    line: () => 'One, two, three, one, two, three. On the stairs as well', clue: 'The man with the [barrel organ] has lost the [end] of his tune. Whoever [listens] has it in the legs', why: 'The organ grinder lost the end of his tune years ago. Whoever listens carries it on, and dancing spreads it.', tip: 'It only wants to be finished: play it to the end on an instrument or a stereo. Or dance it over to somebody else.',
    wag: p => `At ${p.first} ${p.last}’s they waltz to the dustbins`, work: [p => `${p.first} waltzed through the office. Two colleagues joined in, the third took notes`, 3], bye: p => `${p.first} found the end of the tune. It was very short and rather nice`,
    tick(p, c) { const n = p.needs; n.fun = clamp(n.fun + .2 * oddMild(p)); if (p._show === 'oddwaltz') n.energy = clamp(n.energy - .1); if (p._pose === 'dance' && c.pd !== day() && chance(.05)) { const q = oddMates(p).find(q => q.hh && !q.oddc && dist(p, q) < 3 && q._pose === 'dance'); if (q && fam().filter(f => f.oddc).length < 2) { c.pd = day(); oddStart(q, 'tune'); } } },
    acts: {
      dance: { n: 'Give in and dance', ic: '💃', self: 1, *gen(p) { yield* ownSpot(p); release(p); yield* wait(p, 24, { pose: 'dance', skill: 'body', rate: .5, r: { fun: 1.2, energy: -.25 }, tick: dt => { if (chance(dt * .25)) bubble(p, pick(['🎵', '💃', '🎶'])); } }); } },
      pass: { n: 'Dance it over to somebody', ic: '👯', cure: 1, ok: p => oddMates(p).some(q => !q.oddc), *gen(p) { const q = oddMates(p).filter(q => !q.oddc).sort((a, b) => way(p, a) - way(p, b))[0]; if (!q) return false; let ok = 0; yield* withPerson(p, q, function* () { reactPose(q, 'dance'); yield* wait(p, 14, { pose: 'dance', r: { fun: 1.5 }, tick: dt => { q.needs.fun = clamp(q.needs.fun + 1.5 * dt); if (chance(dt * .3)) bubble(chance(.5) ? p : q, pick(['🎵', '👯', '🎶'])); } }); ok = 1; }); if (!ok) return false; const was = p.oddc; oddEnd(p, 1); if (was) { if (q.hh) oddStart(q, 'tune'); else { q.oddc = { k: 'tune', t: G.t, end: day() + 5 }; wag(ODDC.tune.wag(q)); } } } },
      play: { n: 'Play it to the end', ic: '🎹', cure: 1, ok: p => oddQuiet(p) && !!oddOrgan(p), *gen(p) { const o = oddOrgan(p); if (!o || !(yield* oddTune(p, o))) return false; let t = 0; yield* wait(p, 50, { pose: isA(o, 'piano') ? 'piano' : isA(o, 'guitar') ? 'strum' : 'listen', prop: isA(o, 'guitar') ? 'guitar' : null, skill: 'creativity', r: { fun: .5 }, tick: dt => { t += dt; if (chance(dt * .35)) { snd('oddtune', p); bubble(p, '🎵'); } } }); if (t < 45) return false; oddEnd(p, 1); } },
    },
  },
  night: {
    n: 'The night hand', ic: '🧤', cols: ['#5a7fb8', '#fff6df', '#8fa8d8'], re: ['🧤', '🤫', '🌙'], mem: 'The right hand works nights', out: 'Gave the right hand the sack', get: p => `${p.first}’s right hand has put on a small nightcap. It works nights now, it says`,
    line: (p, c) => c.n ? `The bell has rung ${c.n} ${c.n > 1 ? 'nights' : 'night'} out of three` : c.task ? 'There is a note for tonight on the bedside table' : 'By day the hand sleeps. Between two and four it gets up, with the rest',
    clue: 'Whoever [falls asleep] on the floor twice in a [week] sleeps with only one [half] afterwards', why: 'Whoever drops from tiredness twice in a week is divided up: the hand takes over the nights.', tip: 'A small bell on the big toe, three nights in a row. The hand hates being woken.',
    wag: p => `There is light at ${p.first} ${p.last}’s at three in the morning, and somebody is ironing`, work: [p => `${p.first} fell asleep at work, and the filing was done all the same`, 2], bye: p => `After the third bell the hand took off its nightcap. ${p.first} has both hands to ${them(p)}self again`,
    tick(p, c) { const h = hour(); if (h > 2 && h < 4 && c.d !== day() && asleep(p) && oddQuiet(p) && !p._hold && chance(.04)) { c.d = day(); if (c.bell === day() || c.bell === day() - 1) { c.bell = -1; c.n = (c.n || 0) + 1; snd('bell', p); bubble(p, '🔔'); p.needs.energy = clamp(p.needs.energy - 6); if (c.n > 2) oddEnd(p, 1); return; } if (c.kept && !c.task && chance(.5)) return; stopAll(p); enqueue(p, oddNightAct(c.task || 'any')); } },
    acts: {
      note: { n: 'Leave a note for the hand', ic: '📝', sub: { clean: ['Tidy up, please', '🧽'], fix: ['Mend something, please', '🔧'], cook: ['Cook something, please', '🥣'], study: ['Learn something, please', '📚'], hint: ['What else is out there?', '❓'] }, *gen(p, c, k) { yield* wait(p, 6, { pose: 'read', prop: 'oddpen' }); c.task = k || 'clean'; note('The note lies ready. The hand can read, that is the uncanny part', '📝', p); } },
      bell: { n: 'A bell on the big toe tonight', ic: '🔔', calm: 1, cure: 1, ok: (p, c) => hour() > 15 && c.bell !== day(), *gen(p, c) { yield* wait(p, 5, { pose: 'crouch' }); c.bell = day(); snd('bell', p); } },
      thank: { n: 'Shake hands with oneself', ic: '🤝', ok: (p, c) => c.th !== day(), *gen(p, c) { yield* wait(p, 6, { pose: 'cheer', r: { social: 3, fun: 1 } }); c.th = day(); bubble(p, '🤝'); } },
    },
  },
  lamp: {
    n: 'Swallowed a light', ic: '🔆', cols: ['#ffd98a', '#ffb04a', '#fff6df'], re: ['🔆', '😎', '🌟'], mem: 'Swallowed a star, or something like it', out: 'Gave the light a jar of its own', get: p => `${p.first} looked up with an open mouth for three nights. Something fell in, and it is still on`,
    line: (p, c) => c.sig != null ? 'Lit from inside. Up there somebody is waiting for the next line' : 'Out by day, on by night. The moths have noticed', clue: 'On the third [night] at the [telescope] one should keep the [mouth] closed', why: 'Three nights at the telescope with an open mouth, and sooner or later something small and bright falls in.', tip: 'It is only looking for a place. An empty pickle jar is roomier than a stomach.',
    wag: p => `One can read the paper by ${p.first} ${p.last}. The neighbours have ordered a second one`, work: [p => `${p.first} stayed late. Nobody had to leave the light on`, 7], bye: p => `The light has moved into a pickle jar. ${p.first} is dark inside again, like everybody else`,
    tick(p) { if (dark < .4) return; for (const q of present()) if (q !== p && q.hh && asleep(q) && !little(q) && roomAt(q.x, q.z) === roomAt(p.x, p.z) && dist(p, q) < 6) q.needs.energy = clamp(q.needs.energy - .12 * oddMild(p)); oddScare(p, 9, `The burglar walked into the light. The light was ${p.first}`); },
    acts: {
      read: { n: 'Read by one’s own light', ic: '📖', self: 1, ok: () => dark > .3, *gen(p) { yield* ownSpot(p); const k = Object.keys(SKILLS).filter(k => p.skills[k] < 10).sort((a, b) => p.skills[a] - p.skills[b])[0] || 'logic'; yield* wait(p, 45, { pose: 'read', prop: 'book', skill: k, rate: 1.6, r: { fun: .5 } }); } },
      signal: { n: 'Signal to the sky', ic: '✨', self: 1, ok: (p, c) => dark > .4 && c.sig !== day() && oddQuiet(p), *gen(p, c) { const g = []; for (let i = 0; i < 40 && g.length < 6; i++) { const x = irnd(1, LW - 2), z = irnd(1, LD - 1); if (walkable(x, z) && !roomAt(x, z)) g.push([x, z]); } if (!g.length || !(yield* goto(p, g))) return false; p._blink = 1; try { yield* wait(p, 18, { pose: 'star', r: { fun: 1.4 } }); } finally { p._blink = 0; } const old = c.sig; c.sig = day(); if (old != null && old < day()) { snd('oddchime', p); burst(p.x, 5, p.z, 26, ['#ffffff', '#ffe9b0'], { v: 1, up: -.6, g: .3, glow: 2.4, life: 2.4 }); const h = oddHint(1); note(h ? `Something up there blinked back. ${p.first} wrote it down, dot by dot` : `Something up there blinked back. It says hello`, '✨', p); lift1(p, 6); } } },
      jar: { n: 'Give the light a pickle jar', ic: '🫙', cure: 1, ok: p => oddQuiet(p) && G.stock > 0, *gen(p) { const c = oddPlace('oddjar', p); if (!c) { note('There is no free spot for a jar here', '🫙', p); return false; } G.stock = Math.max(0, G.stock - 1); yield* wait(p, 10, { pose: 'cook' }); addObj('oddjar', c[0], c[1], 0, 0, { who: p.id }); lotVer++; oddEnd(p, 1); } },
    },
  },
  size: {
    n: 'True to size', ic: '📏', cols: ['#bfe3c4', '#f5d35e', '#ffffff'], re: ['📏', '😮', '👀'], mem: 'Is as tall as they feel', out: 'Is as tall as the passport says', get: p => `${p.first} believed three compliments in one day, and grew. From now on ${they(p)} is as tall as ${they(p)} feels`,
    line: (p, c) => { const z = oddSize(p); return (c.n ? `Admitted it ${c.n} ${c.n > 1 ? 'times' : 'time'} out of three. ` : '') + (z > 1.1 ? 'Head and shoulders above everybody else' : z < .85 ? 'Can walk under the table without bending down' : 'About as tall as the furniture expects'); },
    clue: 'Whoever [believes] three [compliments] in one day needs new [trousers]', why: 'Three compliments in one day, all of them believed, and the body begins to keep up with the opinion.', tip: 'Say “I don’t know” out loud on three occasions. The body listens.',
    wag: p => `${p.first} ${p.last} was taller on Tuesday. Or it was the hat`, work: [p => oddSize(p) > 1.05 ? `${p.first} looked down on the boss today. The boss brought a chair` : `${p.first} was mistaken for the trainee`, 0], bye: p => `${p.first} said “I don’t know” for the third time and is now exactly one ${p.first} tall`,
    tick(p) { if (oddSize(p) > 1.14 && p._pose === 'walk' && roomAt(p.x, p.z) && chance(.02)) { bubble(p, '💥'); snd('oddbonk', p); } },
    acts: {
      under: { n: 'Look under the furniture', ic: '🔦', self: 1, ok: (p, c) => c.d !== day() && oddSize(p) < .9 && oddQuiet(p), *gen(p, c) { const o = L.objs.filter(o => ['seat', 'bed', 'table'].includes(OBJ[o.type].cat) && cellsAround(o).length).sort((a, b) => way(p, a) - way(p, b))[0]; if (!o || !(yield* goto(p, cellsAround(o)))) return false; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 14, { pose: 'peek', r: { fun: 1 } }); c.d = day(); oddSay(`${p.first} was under the furniture and has found ${money(oddFind(p) + 0)} and a whole civilisation of dust`, '🔦', p); } },
      lift: { n: 'Lift somebody up', ic: '🙌', self: 1, ok: p => oddSize(p) > 1.07 && oddMates(p).some(q => !q._on), *gen(p) { const q = oddMates(p).filter(q => !q._on).sort((a, b) => a.age === 'child' ? -1 : b.age === 'child' ? 1 : way(p, a) - way(p, b))[0]; if (!q) return false; yield* withPerson(p, q, function* () { reactPose(q, 'cheer'); q._up = .8; try { yield* wait(p, 9, { pose: 'oddlift', r: { fun: 2, social: 2 }, tick: dt => { q.needs.fun = clamp(q.needs.fun + 2.5 * dt); } }); } finally { q._up = 0; } bubble(q, '🤩'); changeRel(p, q, 5, 1); }); } },
      humble: { n: 'Say “I don’t know” out loud', ic: '🤷', calm: 1, cure: 1, ok: (p, c) => !(c.nx > G.t), *gen(p, c) { yield* wait(p, 6, { pose: 'speech' }); bubble(p, '🤷'); c.nx = G.t + 360; c.n = (c.n || 0) + 1; p.aspS = clamp(p.aspS - 4); if (c.n > 2) oddEnd(p, 1); else snd('oddpop', p); } },
    },
  },
  slow: {
    n: 'Slow minutes', ic: '⏳', cols: ['#e8c878', '#fff6df', '#c9a24e'], re: ['⏳', '🐌', '⌚'], mem: 'Sold an hour of every day', out: 'Has all the minutes back', get: p => `${p.first} has sold a few minutes of every hour. ${cap(they(p))} takes the rest as it comes`,
    line: (p, c) => c.n ? `${c.n} ${c.n > 1 ? 'rounds' : 'round'} out of three. The minutes are getting tired` : 'The others are in such a hurry. Hunger and birthdays take their time as well', clue: 'When the last [coin] is gone, somebody comes who buys [minutes]', why: 'Somebody with many watches buys minutes from people who have nothing else to sell.', tip: 'Run after the minutes, once round the house, on three days. Or wait until the buyer comes back and pay.',
    wag: p => `${p.first} ${p.last} has been waving since Monday. It is one wave`, work: [p => `${p.first} arrived at work just in time for the end`, -7], bye: p => `${p.first} has caught up with every single minute. They were behind the shed`,
    tick(p) { p.needs.comfort = clamp(p.needs.comfort + .05); },
    acts: {
      linger: { n: 'Take one’s time', ic: '🍵', self: 1, calm: 1, *gen(p) { yield* ownSpot(p); yield* wait(p, 18, { pose: 'drink', prop: 'cup', r: { fun: 2.2, comfort: 2.2, energy: 1.2, social: .6 } }); bubble(p, '🍵'); } },
      lend: { n: 'Give somebody a minute', ic: '⌛', ok: (p, c) => c.d !== day() && oddMates(p).length > 0, *gen(p, c) { const q = oddMates(p).sort((a, b) => a._mood - b._mood)[0]; if (!q || !(yield* oddTalk(p, q, 10, ['⌛', '🙂'], ['⌛', '😌']))) return false; c.d = day(); for (const k of ['energy', 'comfort', 'fun', 'hunger']) q.needs[k] = clamp(q.needs[k] + 18); changeRel(p, q, 6, 3); burst(q.x, 1.4, q.z, 20, ['#e8c878', '#fff6df'], { v: .5, up: .8, glow: 1.6 }); if (q.hh) remember(q, '⌛', `Got a whole minute from ${p.first}`, 1); } },
      run: { n: 'Run after the minutes', ic: '🏃', cure: 1, ok: (p, c) => c.rd !== day() && oddQuiet(p), *gen(p, c) { p._rush = 1; let ok; try { ok = yield* oddRound(p, 1); } finally { p._rush = 0; } if (!ok) { note('There is no way round the house', '🚧', p); return false; } c.rd = day(); c.n = (c.n || 0) + 1; p.needs.energy = clamp(p.needs.energy - 12); if (c.n > 2) oddEnd(p, 1); else snd('oddtick', p); } },
    },
  },
};
const oddSizeOf = p => p._od?.h || 0;
/** at an instrument, or beside a stereo, which has no seat */
function* oddTune(p, o) { if (OBJ[o.type].slots?.length) return yield* use(p, o); if (!(yield* goto(p, cellsAround(o)))) return false; const [x, z] = center(o); p.face = angTo(p, x, z); return true; }
const oddOrgan = p => L.objs.filter(o => ['piano', 'guitar', 'stereo'].some(k => isA(o, k)) && !o.broken).sort((a, b) => way(p, a) - way(p, b))[0];
/** a talk of our own: icons for one, icons for the other; true when it took place */
function* oddTalk(p, q, mins, a, b, pp = 'talk', qp = 'listen') { let ok = false; yield* withPerson(p, q, function* () { reactPose(q, qp); yield* wait(p, mins, { pose: p._on ? 'sittalk' : pp, r: { social: 1.5 }, tick: dt => { q.needs.social = clamp(q.needs.social + 1.5 * dt); if (chance(dt * .35)) { const s = chance(.6); bubble(s ? p : q, pick(s ? a : b)); babble(s ? p : q, ''); } } }); ok = true; }); return ok; }
/** a free tile near somebody, or by the front door */
function oddPlace(type, p) { if (blockDirty) refreshBlock(); const at = p && !p.away ? [Math.floor(p.x), Math.floor(p.z)] : insideCell(); for (let r = 1; r < 9; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const x = at[0] + a, z = at[1] + b; if (Math.max(Math.abs(a), Math.abs(b)) === r && lvl(z) === lvl(at[1]) && canPlace(type, x, z, 0) && roomAt(x, z) && oddRoomy(x, z)) return [x, z]; } return null; }
/** not in a doorway and not where everybody has to pass */
const oddRoomy = (x, z) => { let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = canStep(x, z, a, b) && roomAt(x + a, z + b) !== roomAt(x, z); if (w) return false; if (walkable(x + a, z + b) && canStep(x, z, a, b)) n++; } return n > 1; };
/** a burglar who meets something like this has other plans */
function oddScare(p, r, t) { const c = G.calls.find(c => c.k === 'burglar' && c.st === 1), b = c && byId(c.id); if (!b || b.away || dist(p, b) > r || lvl(p.z) !== lvl(b.z)) return false; c.st = 2; for (const o of c.d.loot || []) if (o?.type) { const s = oddPlace(o.type, b); if (s) { addObj(o.type, s[0], s[1], o.r || 0, o.c || 0); lotVer++; } } c.d.loot = []; stopAll(b); bubble(b, '😱'); goHome(b); note(t, '🏃', p); snd('no', b); ev(p, 'oddwell'); return true; }

/* ---------- the night hand at work ---------- */
const ODDN = {
  clean: () => { const l = L.objs.filter(o => o.type === 'dish' || o.type === 'puddle').slice(0, 6), d = L.objs.filter(o => o.dirt > 12).slice(0, 3); return l.length + d.length ? [l[0] || d[0], () => { l.forEach(o => L.objs.includes(o) && removeObj(o)); d.forEach(o => o.dirt = 0); return 'The night hand has cleaned up. It left the lid of the jam open, as a signature'; }] : null; },
  fix: () => { const o = L.objs.find(o => o.broken); return o ? [o, () => { o.broken = false; return `The night hand has mended something: the ${thing(o.type)} works again. There are two screws left over`; }] : null; },
  cook: () => { const o = L.objs.find(o => isA(o, 'stove') && !o.broken); return o && G.stock > 1 ? [o, p => { G.stock -= 1; for (const q of fam()) if (big(q)) q.needs.hunger = clamp(q.needs.hunger + 24); return 'The night hand has cooked. There is porridge for everybody, and nobody can say who stirred it'; }] : null; },
  study: () => { const o = L.objs.find(o => isA(o, 'bookcase')); return o ? [o, p => { const k = pick(Object.keys(SKILLS)); p.skills[k] = Math.min(10, p.skills[k] + .35); ui('all'); return `${p.first} woke up knowing more about ${SKILLS[k].toLowerCase()} than yesterday. The hand must have been reading`; }] : null; },
  hint: () => { const o = L.objs.find(o => /desk|table|counter/.test(asT(o))); return o ? [o, () => oddHint(1) ? 'In the morning there is an answer on the forearm, in very small writing. It is in the notebook now' : 'In the morning it says on the forearm: “That is all of it.”'] : null; },
  snack: () => { const o = L.objs.find(o => isA(o, 'fridge')); return o ? [o, p => { G.stock = Math.max(0, G.stock - 1); p.needs.hunger = clamp(p.needs.hunger + 25); return `The night hand has been at the fridge. ${p.first} is not hungry and does not know why`; }] : null; },
};
function oddNightAct(k) { return { n: 'Sleepwalk', ic: '🧤', key: 'oddnight', auto: false, save: ['oddnight', k], gen: function* (p) {
  const c = oddOf(p), l = (k === 'any' ? ['clean', 'fix', 'snack', 'study', 'cook'].sort(() => Math.random() - .5) : [k, 'clean', 'snack']), f = l.map(k => ODDN[k]()).find(Boolean); if (!c || !f || !(yield* goto(p, cellsAround(f[0])))) return; const [x, z] = center(f[0]); p.face = angTo(p, x, z);
  yield* wait(p, 24, { pose: 'cook', r: { energy: -.35 }, tick: dt => { if (chance(dt * .1)) bubble(p, '💤'); } }); const t = f[1](p); c.task = null; c.jobs = (c.jobs || 0) + 1; if (k !== 'any') { G.oddb.say = G.t; note(t, '🧤', p); } else oddSay(t, '🧤', p);
} }; }
RESUME.oddnight = (p, k) => oddIs(p, 'night') ? oddNightAct(k) : null;

/* ---------- doing something about it ---------- */
function oddDo(p, a, v) {
  const c = p.oddc, A = c && ODDC[c.k]?.acts[a]; if (!A) return null;
  return { n: A.nm ? A.nm(p, c) : A.n, ic: A.ic, key: 'odddo', auto: false, save: ['odd', c.k, a, v], gen: function* (q) {
    const c = oddOf(q); if (!c || A.ok && !A.ok(q, c)) { bubble(q, '🤷'); return; } const r = yield* A.gen(q, c, v); if (r === false || q.oddc !== c) return; c.did = 1; c.last = G.t;
    if (A.calm && c.cd !== day() && !c.kept) { c.cd = day(); c.calm = (c.calm || 0) + 1; if (c.calm > 2) { c.kept = 1; oddSee('c:' + c.k, 2, q.first); note(`${q.first} has got used to it. It stays, but it has become much quieter`, ODDC[c.k].ic, q); remember(q, ODDC[c.k].ic, 'Decided to live with it', 1); } } ui('all');
  } };
}
RESUME.odd = (p, k, a, v) => p.oddc?.k === k ? oddDo(p, a, v) : null;
/** what somebody can do about their own oddity */
function oddMenu(p) {
  const c = oddOf(p); if (!c || p.away) return []; const A = ODDC[c.k].acts; return Object.keys(A).filter(k => !A[k].ok || A[k].ok(p, c)).map(k => ({ n: A[k].nm ? A[k].nm(p, c) : A[k].n, ic: A[k].ic, ...(A[k].sub ? { sub: Object.keys(A[k].sub).map(v => ({ n: A[k].sub[v][0], ic: A[k].sub[v][1], f: () => order(oddDo(p, k, v)) })) } : { f: () => order(oddDo(p, k)) }) }));
}
/** somebody else is curious */
const oddAsk = q => ({ n: 'Ask about it', ic: '🔎', auto: false, key: 'oddask', save: ['oddask', q.id], gen: function* (p) { if (!oddOf(q)) return; const K = ODDC[q.oddc.k]; if (!(yield* oddTalk(p, q, 12, ['🔎', '😮', K.ic], [K.ic, '🙄', '🙂']))) return; changeRel(p, q, 5, 2); if (q.oddc) q.oddc.did = 1; note(`${q.first} says: “${K.tip}”`, K.ic, q); } });
RESUME.oddask = (p, i) => { const q = byId(i); return q && !q.away && oddOf(q) ? oddAsk(q) : null; };
buildHook('personMenu', (g, q, x, y) => { const p = selP(); if (!p) return g(q, x, y); withPie(() => {
  if (q.ghost) return oddGhostMenu(p, q); if (q.svc && ODDW[q.svc]) return oddCallerMenu(p, q); const c = oddOf(q); if (!c || q.svc) return []; const K = ODDC[c.k]; if (q !== p) return little(p) ? [] : [{ n: 'Ask about it', ic: K.ic, f: () => order(oddAsk(q)) }]; const l = oddMenu(p); return l.length ? [{ n: K.n, ic: K.ic, sub: l }] : [];
}, () => g(q, x, y)); });
/** free will: they use what they have, now and then */
buildHook('decide', (g, p) => {
  const c = p.hh && oddOf(p); if (!c || G.out || G.trip || p.brk || p.age === 'baby' || G.t - (c.last ?? c.t) < 200 || chance(.55) || Math.min(p.needs.hunger, p.needs.bladder, p.needs.energy) < -35) return g(p); const A = ODDC[c.k].acts, l = Object.keys(A).filter(k => A[k].self && (!A[k].ok || A[k].ok(p, c))); if (!l.length) return g(p); c.last = G.t; const a = oddDo(p, pick(l)); a.auto = true; return a;
});

/* ---------- causes ---------- */
listen('ev', (_, p, k, a) => {
  if (!oddOn() || !p.hh || little(p)) return;
  if (k === 'soc:joke' && oddTally(p, 'light', 5, 260)) oddStart(p, 'light');
  if (k === 'soc:compliment' && p._hold && oddTally(p, 'size', 3, 900)) oddStart(p, 'size');
  if (k === 'do:paint') { if (oddIs(p, 'grey')) { const v = irnd(40, 130); pay(v); oddSay(`A gallery has bought the picture. It calls it ${p.first}’s grey period: ${money(v)}`, '🖼️', p); } else if (oddTally(p, 'grey', 5, 2880)) oddStart(p, 'grey'); }
  if (k === 'faint' && oddTally(p, 'night', 2, 9000)) oddStart(p, 'night');
  if (k === 'do:stargaze' && p.hh && !p.oddc) { const w = p.oddw || (p.oddw = {}), n = Math.floor((G.t - 720) / 1440), l = (w.star || []).filter(d => n - d < 6); if (!l.includes(n)) l.push(n); w.star = l; if (l.length > 2 && oddMay(p, 'lamp')) oddStart(p, 'lamp'); }
});
{ const f = ACTS.repair.gen; ACTS.repair.gen = function* (p, o, x, A) { const was = o.broken; yield* f(p, o, x, A); if (was && !o.broken && oddTally(p, 'fond', 3, 10080)) oddStart(p, 'fond'); }; }
/** quarrels that nobody has made up for three nights */
function oddGrudges() { for (const p of fam()) { if (!big(p) || p.oddc) continue; const q = fam().filter(q => q !== p && big(q) && (isMad(p, q) || rel(p, q).d < -18)).sort((a, b) => rel(p, a).d - rel(p, b).d)[0], w = p.oddw || (p.oddw = {}); w.sulk = q ? (w.sulk || 0) + 1 : 0; if (w.sulk > 2 && oddOn() && oddMay(p, 'cloud')) oddStart(p, 'cloud', { q: q.id }); } }
/** it can run in the family */
listen('growUp', (_, p) => { if (!p.hh || little(p) || p.oddc || !oddOn()) return; const q = p.parents.map(byId).find(q => q?.oddc?.kept); if (q && chance(.35)) { oddStart(p, q.oddc.k, q.oddc.q ? { q: 0 } : {}); note(`${p.first} has it from ${q.first}, like the nose`, ODDC[q.oddc.k].ic, p); } });

/* ---------- once a minute, once an hour ---------- */
function oddFaces(p, c) {
  if (!chance(.05) || asleep(p)) return; const K = ODDC[c.k], q = pick(present().filter(q => q !== p && !q.svc && !q.ghost && !little(q) && !asleep(q) && dist(p, q) < 4.5 && roomAt(q.x, q.z) === roomAt(p.x, p.z))); if (!q || q._odf > G.t - 180) return; q._odf = G.t; bubble(q, pick(K.re)); if (!q._cur && !q._on && !q._hold) { q.face = angTo(q, p.x, p.z); reactPose(q, chance(.5) ? 'laugh' : 'talk'); }
  const s = c.saw || (c.saw = []); if (s.includes(q.id)) return; s.push(q.id); if (q.hh) remember(q, K.ic, `Has seen what ${p.first} has`, 1); q.needs.fun = clamp(q.needs.fun + 15); changeRel(q, p, q.pers.playful > 5 ? 4 : -2, 0); if (!q.hh && !c.wag) { c.wag = 1; wag(K.wag(p)); }
}
buildHook('everyMinute', (g, ...a) => {
  g(...a); if (!G || !oddOn() || G.trip) return; for (const p of fam()) { const c = oddOf(p); if (!c || p.away || p._dying) continue; ODDC[c.k].tick(p, c); if (p.oddc) oddFaces(p, c); } oddMinute();
});
buildHook('hourly', (g, H, ...a) => {
  g(H, ...a); if (!G) return; if (!G.oddb.next) G.oddb.next = day() + irnd(4, 11);
  if (H === 18 && G.opts.aging && oddOn()) for (const p of fam()) if (oddIs(p, 'slow') && p.days > 0 && chance(.4)) p.days--;
  if (H === 0) oddGrudges();
  if (H === 7) for (const p of G.people) { const c = p.oddc; if (!c || !oddOn()) continue; if (!p.hh && day() >= c.end) { delete p.oddc; continue; } if (p.hh && !c.kept && day() >= c.end && (!(c.last > G.t - 1440) || day() > c.end + 2)) oddEnd(p); }
  if (H === 10 && oddOn() && chance(.05 * oddRate())) { const l = G.people.filter(q => !q.svc && !q.ghost), t = towns().filter(q => big(q) && !q.oddc && fam().some(f => f.rel[q.id]?.met)); if (l.filter(q => q.oddc).length * 14 < l.length && t.length) { const q = pick(t), k = pick(['light', 'grey', 'tune', 'size', 'fond', 'lamp']); q.oddc = { k, t: G.t, end: day() + irnd(5, 9) }; wag(ODDC[k].wag(q)); } }
  if (H === 9 && oddOn() && chance(.1 * oddRate()) && Object.keys(G.oddb.hint).length < 8) oddHint();
  oddHour(H);
});
/** the employer has an opinion, too */
buildHook('comeHome', (g, p) => { const w = p.away?.k === 'work' && p.job; g(p); const c = w && oddOf(p); if (!c || !p.job) return; const [t, v] = ODDC[c.k].work; p.job.perf = clamp(p.job.perf + (c.k === 'size' ? oddSize(p) > 1.05 ? 8 : -5 : v) * oddMild(p), -99, 120); if (chance(.6)) oddSay(t(p), ODDC[c.k].ic, p); });
/** time runs slower for whoever has sold some of it */
buildHook('tickPerson', (g, p, dt) => g(p, oddIs(p, 'slow') && !p.away && !p._hold && !p._busySoc && !G.out ? dt * (p.oddc.kept ? .8 : .62) : dt));
/** nobody looks twice at somebody without colour */
buildHook('acceptChance', (g, p, q, S, k) => { const s = g(p, q, S, k); return s - (oddIs(p, 'grey') ? 9 * oddMild(p) : 0) + (oddIs(p, 'size') ? (oddSize(p) - 1) * 40 : 0) + (p.flat > G.t ? 22 : p.unflat > G.t ? -22 : 0); });
WANTS.push(['oddwell', () => 'Be quite ordinary again', '🪞', 1500, { family: 1, knowledge: 1, popularity: 1, growup: 1, fortune: 1, romance: 1, pleasure: 1 }, p => p.oddc && !p.oddc.kept && oddOn() && G.t - p.oddc.t > 1440 ? [null] : []]);

/* ---------- fog days: one in nine mornings, sometime in the block ---------- */
const oddFog = d => oddOn() && d > 2 && (b => d % b === 2 + Math.floor(hash1(Math.floor(d / b) * 7.3 + 1.7) * (b - 2)))(oddRate() > 1 ? 5 : 9);
const oddFogAt = (d, h) => h > 5 && h < 11 && oddFog(d) ? clamp(Math.min((h - 5) / 1.2, (11 - h) / 2), 0, 1) : 0, oddLong = d => oddOn() && d % 21 === 20;

/* ---------- seven things nobody can explain, and a jar ----------
   They are not for sale. The price is something of one's own: ODDP says what, takes it, and gives it back with the thing */
CATS.odd = 'Curious things';
{
  const only = () => 'Not for sale. Somebody with a suitcase may have one', odd = { cat: 'odd', p: 0, w: 1, d: 1, lock: only }, front = [{ at: [0, 1] }];
  Object.assign(OBJ, {
    odddoor: { ...odd, n: 'The spare door', pn: 1, env: 6, cols: ['#4f7f8a', '#c9525a', '#e0a94a'], slots: front, acts: ['oddstep'], d1: 'Opens onto whatever one needs most. Comes from the hotel by the pond, which never had a room 14. Now and then somebody comes out.' },
    oddclock: { ...odd, n: 'The clock that owes', pn: 1, env: 8, cols: ['#7a5436', '#3f5a56'], slots: front, acts: ['oddhour', 'admire'], d1: 'Thirteen hours on the dial. It lends the thirteenth and wants it back, at a moment of its own choosing. Hector Pepperkorn died owing it a Tuesday.' },
    oddpic: { ...odd, n: 'Picture of tomorrow', layer: 'wall', env: 12, cols: ['#c9a24e'], acts: ['oddlook'], d1: 'Shows one thing that is going to happen. Knowing it does not help. Marta Lindqvist painted it in one night, from memory.' },
    odddraw: { ...odd, n: 'The generous drawer', pn: 1, env: 5, cols: ['#c98f55', '#6f8f74', '#8a5a6a'], slots: front, acts: ['oddtake', 'oddput'], d1: 'Has something in it every morning. Likes to be given something now and then, and helps itself otherwise.' },
    oddchair: { ...odd, n: 'The polite armchair', pn: 1, env: 7, cols: ['#7a3f55', '#2f6f63', '#4a4f7a'], slots: [seat(0, .45, .05)], acts: ['oddsit'], d1: 'Nothing on earth is more comfortable. It lets go as soon as one has said something true. Stood in a notary’s office for forty years.' },
    oddsun: { ...odd, n: 'Sunday in a jar', env: 7, cols: ['#ffd35c'], slots: front, acts: ['oddopen'], light: [0, .75, 0], d1: 'Bottled by Hortensia Bramble in a very good July. Holds one Sunday at a time, and fills up again in a week. Mind the Monday.' },
    oddbell: { ...odd, n: 'The bell for everybody', pn: 1, env: 6, cols: ['#d9b25e'], slots: front, acts: ['oddring'], d1: 'Whoever hears it comes to the table. Everybody hears it. From a ship that never lost anyone, not even those it wanted to.' },
    oddjar: { ...odd, n: 'Light in a pickle jar', env: 9, cols: ['#ffc65c'], light: [0, .1, 0], layer: 'top', acts: ['admire'], lock: () => 'One has to have swallowed the light first', d1: 'Used to live in a person. Smells faintly of dill.' },
  });
  const need = p => ['bladder', 'hunger', 'energy', 'hygiene', 'fun', 'comfort'].sort((a, b) => p.needs[a] - p.needs[b]);
  Object.assign(ACTS, {
    oddstep: { n: 'Step through', ic: '🚪', ok: (p, o) => big(p) && !G.out && oddOn(), auto: p => { const k = need(p)[0]; return p.hh && p.needs[k] < -15 ? 12 : -99; }, ad: { fun: 2 }, gen: function* (p, o) {
      if (!(yield* use(p, o))) return; pose(p, 'wave'); yield* wait(p, 2); let to = null, act = null; for (const k of need(p).slice(0, 4)) { for (const q of L.objs) { if (q === o || q.fire || q.broken || !cellsAround(q).length) continue; const a = OBJ[q.type].acts?.find(a => ACTS[a]?.ad?.[k] > 20 && ACTS[a].ok(p, q) && a !== 'oddstep'); if (a && (!to || way(p, q) > way(p, to) && freeSlot(p, q) >= 0)) { to = q; act = a; } } if (to) break; }
      snd('odddoor', p); burst(p.x, 1, p.z, 24, ['#ffe2a0', '#ffffff'], { v: .6, up: .8, glow: 1.8 }); if (!to) { note('Behind the door is the back of the door. Nothing is needed at the moment', '🚪', p); return; }
      const c = cellsAround(to)[0]; release(p); p.x = c[0] + .5; p.z = c[1] + .5; p._v = null; burst(p.x, 1, p.z, 24, ['#ffe2a0', '#ffffff'], { v: .6, up: .8, glow: 1.8 }); enqueue(p, objAct(act, to, true), true);
      if (o.guest !== day() && chance(.22)) { const q = pick(towns().filter(q => atHome(q) && big(q))); o.guest = day(); if (q) { bring(q, 13); const s = cellsAround(o)[0]; q.x = s[0] + .5; q.z = s[1] + .5; q._v = null; q.visit = G.t + 100; enqueue(q, { n: 'Look around', ic: '🚪', auto: false, gen: function* (a) { bubble(a, '😳'); yield* wait(a, 4, { pose: 'idle' }); } }); note(`${q.first} came out of the spare door, with a towel, and asked for the bathroom`, '🚪', q); } }
    } },
    oddhour: { n: 'Borrow an hour', ic: '🕐', ok: (p, o) => p.hh && big(p) && !o.owe && oddOn(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 5, { pose: 'listen' }); if (o.owe) return; o.owe = { t: G.t + irnd(9, 22) * 60, who: p.id }; snd('oddchime', p); for (const q of present()) if (q.hh) { for (const k of ['energy', 'fun', 'comfort']) q.needs[k] = clamp(q.needs[k] + 26); sparkle(q, ['#ffd98a', '#fff6df']); } note(`The clock struck thirteen. Everybody at home feels an hour better. ${p.first} signed for it`, '🕐', p); } },
    oddlook: { n: 'Look at tomorrow', ic: '🖼️', ad: { fun: 12 }, ok: (p, o) => p.hh && big(p) && o.used !== day() && !G.out && oddOn(), gen: function* (p, o) { const d = dirOf(o.r); if (!(yield* goto(p, [[o.x, o.z], [o.x + d[0], o.z + d[1]]]))) return; const [x, z] = center(o); p.face = angTo(p, x - d[0] * .6, z - d[1] * .6); yield* wait(p, 9, { pose: 'idle', r: { fun: 1 } }); if (o.used === day()) return; o.used = day(); note(`In the picture: ${oddTomorrow(p, o)}`, '🖼️', p); snd('oddchime', p); } },
    oddtake: { n: 'See what is in the drawer', ic: '🗄️', auto: () => 9, ad: { fun: 8 }, ok: (p, o) => p.hh && big(p) && !!o.gift && oddOn(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 5, { pose: 'cook' }); if (!o.gift) return; o.gift = 0; oddGift(p); } },
    oddput: { n: 'Put something in the drawer', ic: '🎁', auto: (p, o) => day() - (o.fed ?? -9) > 1 && p.pers.nice > 5 ? 9 : -99, ad: { room: 1 }, ok: (p, o) => p.hh && big(p) && o.fed !== day() && G.money >= 10 && oddOn(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 5, { pose: 'cook' }); if (o.fed === day()) return; o.fed = day(); pay(-10); snd('oddpop', p); bubble(p, pick(['🍎', '🧶', '🪙', '🍬', '🔘'])); } },
    oddsit: { n: 'Sit down', ic: '🪑', v: 1, ad: { comfort: 60, energy: 12 }, ok: big, gen: function* (p, o) {
      if (!(yield* use(p, o))) return; yield* wait(p, 26, { pose: 'sit', r: { comfort: 4.5, energy: .7, fun: .3 } }); if (!oddOn()) return; let t = 0; while (t < 30 && !chance(.12)) { yield* wait(p, 3, { pose: chance(.5) ? 'sit' : 'sittalk', r: { comfort: 2, energy: .5 }, tick: dt => { t += dt; if (chance(dt * .2)) bubble(p, pick(['😅', '🪑', '🫣', '🤐'])); } }); } oddTruth(p);
    } },
    oddopen: { n: 'Open the jar', ic: '🌞', ok: (p, o) => p.hh && big(p) && !G.out && day() - (o.used ?? -99) >= 7 && oddOn(), gen: function* (p, o) {
      if (!(yield* use(p, o))) return; yield* wait(p, 4, { pose: 'cook' }); if (day() - (o.used ?? -99) < 7) return; o.used = day(); G.oddb.mon = day() + 1; snd('oddsunday', p); const [x, z] = center(o); burst(x, 1, z, 120, ['#ffe28a', '#fff6df', '#ffd35c', '#ffffff'], { v: 2.2, up: 2, g: .1, glow: 2, life: 3, w: 4 });
      for (const q of fam()) { if (q.away && q.away.k !== 'off') continue; for (const k of ['fun', 'comfort', 'social', 'energy']) q.needs[k] = clamp(q.needs[k] + 50); if (q.job) q.offD = day(); if (schoolAge(q)) q.wDay = q.back = day(); if (big(q)) lift1(q, 6); }
      note('It is Sunday now, whatever the calendar says. Nobody has to go anywhere', '🌞', p);
    } },
    oddring: { n: 'Ring for everybody', ic: '🔔', ok: (p, o) => p.hh && big(p) && !G.out && o.used !== day() && hour() > 7 && hour() < 23 && oddOn(), gen: function* (p, o) {
      if (!(yield* use(p, o))) return; yield* wait(p, 3, { pose: 'cheer' }); if (o.used === day()) return; o.used = day(); snd('oddbell', p); const g = cellsAround(o); let n = 0;
      for (const q of fam()) if (q !== p && big(q) && !q.away && !q._hold && !q.brk) { stopAll(q); q.needs.social = clamp(q.needs.social + 15); enqueue(q, { n: 'Come to the bell', ic: '🔔', auto: false, gen: function* (a) { yield* goto(a, g, 1); yield* wait(a, 6, { pose: 'cheer', r: { social: 2, fun: 1 } }); } }); }
      for (const q of towns().filter(q => atHome(q) && big(q)).sort(() => Math.random() - .5).slice(0, irnd(1, 3))) { invite(q, 'heard a bell and is hungry'); q.needs.hunger = -30; n++; } const u = L.objs.find(o => o.type === 'urn' && G.tree[o.who] && !G.tree[o.who].rest); if (u && !G.people.some(q => q.ghost)) { haunt(); const h = G.people.at(-1); if (h?.ghost) { h.day = 1; h.till = G.t + 70; } }
      G.stock = Math.max(0, G.stock - 2 * n);
    } },
  });
}
ACTS.oddsit.nm = () => 'Sit down (be ready to be honest)';
const ODDP = {
  odddoor: { tx: p => { const m = p.mem.find(m => m.good); return m && [`the memory “${m.tx}”`, { m }]; }, take: (p, x) => { p.mem = p.mem.filter(m => m !== x.m); }, back: (p, x) => { if (x.m) p.mem.unshift(x.m); } },
  oddclock: { tx: p => p.age !== 'child' && [`one day of ${p.first}’s life`, {}], take: p => { p.days += 1; }, back: p => { p.days = Math.max(0, p.days - 1); } },
  oddpic: { tx: () => { const o = L.objs.filter(o => { const d = OBJ[o.type]; return d.cat === 'decor' && d.p > 40 && !d.sys && !o._u?.some(Boolean); }).sort((a, b) => OBJ[b.type].env - OBJ[a.type].env)[0]; return o && [`the nicest thing in the house: ${thing(o.type)}`, { o: o.id, type: o.type, c: o.c }]; }, take: (p, x) => { const o = objById(x.o); if (o) removeObj(o); }, back: (p, x) => { if (!x.type) return; const w = OBJ[x.type].layer === 'wall' ? oddHang(x.type) : (c => c && [c[0], c[1], 0])(oddPlace(x.type)); if (w) addObj(x.type, w[0], w[1], w[2], x.c || 0); else pay(OBJ[x.type].p); } },
  odddraw: { tx: p => p.aspPts >= 700 && ['700 points of happiness', {}], take: p => { p.aspPts -= 700; }, back: p => { p.aspPts += 700; } },
  oddchair: { tx: () => ['a whole night’s sleep', {}], take: p => { p.needs.energy = -72; }, back: p => { p.needs.energy = 90; } },
  oddsun: { tx: p => { const k = Object.keys(SKILLS).sort((a, b) => p.skills[b] - p.skills[a])[0]; return p.skills[k] >= 2 && [`one level of ${SKILLS[k].toLowerCase()}`, { k }]; }, take: (p, x) => { p.skills[x.k] = Math.max(0, p.skills[x.k] - 1); }, back: (p, x) => { if (x.k) p.skills[x.k] = Math.min(10, p.skills[x.k] + 1); } },
  oddbell: { tx: p => { const q = towns().filter(q => p.rel[q.id]?.met && !kin(p, q) && !p.rel[q.id].s && p.rel[q.id].d < 55).sort((a, b) => p.rel[b.id].d - p.rel[a.id].d)[0]; return q && [`everything ${p.first} and ${q.first} know about each other`, { q: q.id, d: p.rel[q.id].d, l: p.rel[q.id].l }]; }, take: (p, x) => { const q = byId(x.q); delete p.rel[x.q]; if (q) delete q.rel[p.id]; }, back: (p, x) => { const q = byId(x.q); if (q) for (const [a, b] of [[p, q], [q, p]]) Object.assign(rel(a, b), { d: x.d, l: x.l, met: 1 }); } },
};
/** a wall without anything on it */
function oddHang(type) { for (let n = 0, x, z; n < 400; n++) { x = irnd(1, LW - 2); z = irnd(1, LD - 2); if (roomAt(x, z)) for (let r = 0; r < 4; r++) if (canPlace(type, x, z, r)) return [x, z, r]; } return null; }
/** one thing that is really going to happen */
function oddTomorrow(p, o) {
  const D = day() + 1, b = fam().find(q => G.opts.aging && q.age !== 'elder' && STAGE[q.age].days - q.days <= 1), l = [];
  if (oddFog(D)) return 'fog, and in it a woman with a suitcase'; if (oddLong(D)) return 'an empty chair by the door, and a candle'; if (b) return `a cake with ${b.first}’s name on it. It is leaning a little`; if (o.next && o.next.d === D) return o.next.tx;
  const q = pick(towns().filter(q => atHome(q) && big(q))), g = L.objs.filter(o => ['tv', 'stereo', 'computer', 'dishwasher', 'stove'].some(k => isA(o, k)) && !o.broken); if (q) l.push(['guest', q.id, `${q.first} at the door, with a plant that ${they(q)} would like to be rid of`]); if (g.length) { const x = pick(g); l.push(['broke', x.id, `the ${thing(x.type)} with a cloth over it, and somebody looking at the ceiling`]); } l.push(['coin', p.id, `${p.first}, bending down for something that glitters`]);
  const [k, id, tx] = pick(l); o.next = { d: D, k, id, tx }; return tx;
}
function oddGift(p) {
  const r = rnd(), tell = (t, f) => { if (p._cur?.a.auto && day() - (G.oddb.draw ?? -9) < 5) float(p, f, '#e8b429'); else { G.oddb.draw = day(); note(`In the drawer today: ${t}`, '🗄️', p); } }; snd('oddpop', p);
  if (r < .4) { const v = irnd(8, 38); pay(v); tell(`${money(v)}, still warm`, '+' + money(v)); } else if (r < .6) { G.stock += 2; tell('a loaf of bread and half a cheese. No sender', '🍞'); } else if (r < .75) { p.needs.comfort = clamp(p.needs.comfort + 40); tell(`a pair of socks in ${p.first}’s size`, '🧦'); } else if (r < .92 || !oddHint()) { lift1(p, 5); tell(`a poem about ${p.first}. It is quite good`, '📜'); } else tell('a note about something odd. It is in the notebook now', '📓');
}
/** six true sentences; whoever hears one thinks better of somebody, or worse */
function oddTruth(p) {
  const l = [`“It was me who finished the jam,” says ${p.first}, and may get up`, `“I have never read that book. Nor the other one,” says ${p.first}, and may get up`, `“I like it when everybody is out,” says ${p.first}, and may get up`, `“I broke the blue vase. In March,” says ${p.first}, and may get up`, `“I wave back at people who meant somebody else,” says ${p.first}, and may get up`, `“I am quite happy, I just look like this,” says ${p.first}, and may get up`], q = oddMates(p).find(q => dist(p, q) < 7); bubble(p, '😌'); snd('oddpop', p); if (p.hh) { oddSay(l[(G.oddb.k['🪑']?.[1] || irnd(0, 5)) % 6], '🪑', p); p.aspS = clamp(p.aspS + 2); } if (!q) return; const good = chance(.4 + q.pers.nice * .06); changeRel(q, p, good ? 7 : -5, good ? 3 : 0); bubble(q, good ? '🤝' : '😮'); const k = p.int.find(k => !(rel(q, p).k || '').includes(k)); if (k && q.hh) learnTopic(q, p, k);
}

/* ---------- visitors nobody expects ----------
   Each has a moment, a manner and a purpose, and knows how often it has been here: G.oddb.v[kind] = { n, d day, a what was said } */
const ODDW = {
  oddsuit: { first: 'Perpetua', g: 'f', age: 'elder', n: 'who trades and never sells', look: { skin: 1, hair: 'bun', hairc: 7, eyes: 3, top: 'jacket', topc: 4, topd: 0, topc2: 2, bottom: 'skirt', botc: 11, shoes: 2, shoe: 11, glasses: 1, fw: .3, jaw: .6, nose: .8, build: .4 }, prop: 'oddcase', pose: 'idle', mins: 110, come: 'There is fog, and somebody with a suitcase is coming out of it' },
  oddmin: { first: 'Anselm', g: 'm', age: 'adult', n: 'who buys minutes', look: { skin: 3, hair: 'side part', hairc: 0, eyes: 4, top: 'suit', topc: 7, topd: 0, topc2: 2, bottom: 'trousers', botc: 7, shoes: 1, shoe: 11, glasses: 0, beard: 2, fw: .4, jaw: .5, nose: .6, build: .3 }, prop: null, pose: 'oddbow', mins: 100, come: 'A gentleman with twelve watches is walking up to the house. All of them are right' },
  oddcens: { first: 'Tally', g: 'f', age: 'adult', n: 'the night census', look: { skin: 5, hair: 'crop', hairc: 0, eyes: 0, top: 'turtleneck', topc: 6, topd: 0, bottom: 'pencil skirt', botc: 6, shoes: 1, shoe: 11, glasses: 2, fw: .5, jaw: .4, nose: .5 }, prop: 'oddbook', pose: 'read', mins: 80, come: 'Somebody with a very thick book is at the door, and it is the middle of the night' },
  oddmourn: { first: 'Umbert', g: 'm', age: 'elder', n: 'who comes to funerals', look: { skin: 2, hair: 'receding', hairc: 7, eyes: 2, top: 'suit', topc: 11, topd: 0, topc2: 11, bottom: 'trousers', botc: 11, shoes: 1, shoe: 11, glasses: 0, fw: .6, jaw: .7, nose: .7, build: .7 }, prop: 'oddpot', pose: 'idle', mins: 130, come: 'A mourner nobody knows is coming up the path. He has brought soup' },
  oddlong: { first: 'Solvey', g: 'f', age: 'elder', n: 'the guest of the longest night', look: { skin: 0, hair: 'long', hairc: 5, eyes: 2, top: 'dress', topc: 9, topd: 0, bottom: 'skirt', botc: 9, shoes: 2, shoe: 10, glasses: 0, fw: .3, jaw: .3, nose: .4 }, prop: 'oddlamp', pose: 'idle', mins: 560, come: 'It is the longest night of the year, and somebody with a lantern is knocking' },
  oddorg: { first: 'Bartolo', g: 'm', age: 'adult', n: 'with the barrel organ', look: { skin: 2, hair: 'curly', hairc: 0, eyes: 0, top: 'shirt', topc: 0, topd: 1, topc2: 9, bottom: 'trousers', botc: 11, shoes: 2, shoe: 11, glasses: 0, beard: 4, fw: .7, jaw: .6, nose: .8, build: .8 }, prop: null, pose: 'oddgrind', mins: 75, come: 'A barrel organ is coming down the lane. The tune has no end' },
};
const oddSeen = k => G.oddb.v[k] || { n: 0, d: -99 };
/** who answers the door */
const oddHost = c => { const p = byId(c.d.p); return p && !p.away && p.hh && !asleep(p) ? p : fam().filter(p => big(p) && p.age !== 'child' && !p.away && !asleep(p) && !p.brk).sort((a, b) => b.pers.outgoing - a.pers.outgoing)[0] || null; };
buildHook('svcPerson', (g, k) => { const W = ODDW[k]; if (!W) return g(k); let q = G.people.find(p => p.svc === k); if (!q) { q = mkPerson({ g: W.g, age: W.age, first: W.first, look: { ...W.look }, bio: 'Comes by now and then.' }); q.svc = k; q.away = { k: 'off' }; initRun(q); G.people.push(q); } return q; });
for (const k in ODDW) { const W = ODDW[k]; SVC[k] = { n: W.n, names: [W.first, W.first], look: W.look, quiet: 1, max: W.mins,
  start(q, c) { const v = G.oddb.v[k] = { ...oddSeen(k) }; v.n++; v.d = day(); c.d.n = v.n; oddSee('v:' + k, 1); snd(k === 'oddorg' ? 'oddtune' : 'oddin', q); note(W.come, ODDK['v:' + k].ic, q); ODDY[k].start?.(q, c); if (W.prop) enqueue(q, oddStay(k, .1)); },
  task: (q, c) => { const a = ODDY[k].task(q, c); return a === 1 ? oddStay(k, 6) : a; }, bye: (q, c) => ODDY[k].bye?.(q, c), done: c => ODDY[k].done?.(c) }; }
/** standing about in a manner of their own */
const oddStay = (k, m) => ({ n: 'Wait', ic: ODDK['v:' + k].ic, gen: function* (h) { yield* wait(h, m, { pose: ODDW[k].pose, prop: ODDW[k].prop }); } });
const oddUp = k => ({ n: 'Come to the door', ic: '🚪', gen: function* (h) { const d = doorCell(); if (ODDW[k].prop) setProp(h._r, ODDW[k].prop); yield* goto(h, [d.out]); snd('bell'); yield* wait(h, 3, { pose: ODDW[k].pose, prop: ODDW[k].prop }); } });
const oddIn = (n, ic, f) => ({ n, ic, gen: f });
/** asks once; the question can be asked again by going up to them */
const oddQ = (k, q, c) => { const p = !modal && oddHost(c); if (!p) return false; c.d.p = p.id; c.d.asked = 1; bubble(q, ODDK['v:' + k].ic); ODDY[k].ask(q, c, p); return true; };
const oddLeave = c => { c.d.done = 1; };
const ODDY = {
  oddsuit: {
    task(q, c) { if (c.d.done) return; if (!c.d.at) { c.d.at = 1; return oddUp('oddsuit'); } if (!c.d.asked) oddQ('oddsuit', q, c); return 1; },
    ask(q, c, p) {
      const v = oddSeen('oddsuit'), own = L.objs.filter(o => ODDP[o.type]), all = Object.keys(ODDP).filter(k => !own.some(o => o.type === k)); c.d.l = c.d.l?.filter(k => all.includes(k)) || all.sort((a, b) => (G.oddb.seen['o:' + a] ? 1 : 0) - (G.oddb.seen['o:' + b] ? 1 : 0) || Math.random() - .5).slice(0, 3);
      const body = el('div', 'town oddtrade'), offers = c.d.l.map(k => [k, ODDP[k].tx(p)]); let close;
      for (const [k, x] of offers) { const e = btn(`<img src="${thumb(k, 0)}" alt=""><b>${esc(OBJ[k].n)}</b><small>${esc(OBJ[k].d1)}</small><small class="ok">${esc(x ? `For ${x[0]}` : 'You have nothing she would want for it')}</small>`, () => { if (!x) { snd('deny'); return; } const layer = OBJ[k].layer, s = layer === 'wall' ? oddHang(k) : (s => s && [s[0], s[1], 0])(oddPlace(k)); if (!s) { snd('deny'); note('There is no room for it in the house', '🧳', p); return; } close(); ODDP[k].take(p, x[1]); addObj(k, s[0], s[1], s[2], 0, { by: p.id, price: x[1], since: day() }); lotVer++; refreshRooms(); oddSee('o:' + k, 2, p.first); v.a = k; oddLeave(c); snd('oddpop', p); note(`${p.first} traded something of ${their(p)} own. ${OBJ[k].n} is in the house now`, '🧳', p); remember(p, '🧳', `Traded with the woman in the fog`, 1); chronicle('🧳', `${p.first} traded something in the fog that cannot be bought`); ui('all'); }, 'card' + (x ? '' : ' off')); body.append(e); }
      const tx = c.d.n > 1 ? v.a ? `“You again,” says Perpetua. “I hope you are getting on with it. I trade. Money is boring.”` : '“You again,” says Perpetua. “You kept everything last time. How wise, and how dull.”' : '“I trade,” says Perpetua and opens the suitcase, which is deeper than it is high. “No money, please. Money is boring.”';
      close = dialog({ ic: '🧳', title: 'The woman with the suitcase', ask: ['oddv', 'oddsuit'], text: tx, body, wide: 1, buttons: [...(own.length ? [['Give something back', () => oddReturn(q, c, p, own)]] : []), ['Keep everything', () => { oddLeave(c); v.a = ''; }]] });
    },
    bye: q => { burst(q.x, 1, q.z, 40, ['#dfe6ea', '#ffffff'], { v: .8, up: .4, g: -.05, size: .3, glow: .6, life: 2 }); },
  },
  oddmin: {
    task(q, c) { if (c.d.done) return; if (!c.d.at) { c.d.at = 1; return oddUp('oddmin'); } if (!c.d.asked) oddQ('oddmin', q, c); return 1; },
    ask(q, c, p) {
      const v = oddSeen('oddmin'), s = fam().find(q => oddIs(q, 'slow')), b = []; if (s && G.money >= 900) b.push(['Buy the minutes back ($900)', () => { oddLeave(c); if (G.money < 900) return; pay(-900); oddEnd(s, 1); }]);
      if (!s && !p.oddc) b.push(['Sell some minutes ($750)', () => { oddLeave(c); v.a = 'sold'; pay(750); oddStart(p, 'slow', { q: 0 }); }]); b.push([s || p.oddc ? 'Good day' : 'Time is not for sale', () => { oddLeave(c); if (!s) v.a = 'no'; }]);
      dialog({ ic: '⌚', title: 'The gentleman with the watches', ask: ['oddv', 'oddmin'], text: s ? `“Your minutes are in the best of hands,” says Anselm. “Somebody in a waiting room has them now. You can have them back, at a small loss.”` : c.d.n > 1 && v.a === 'no' ? '“Last time you did not want to,” says Anselm. “Time has passed since then. You see, that is how it goes.”' : `“You are short of money,” says Anselm, “and you have hours lying about everywhere. I buy a few minutes out of each one. You will hardly notice. The others will.”`, buttons: b });
    },
  },
  oddcens: {
    task(q, c) { if (c.d.done) return; if (!c.d.at) { c.d.at = 1; return oddUp('oddcens'); } if (!c.d.asked) oddQ('oddcens', q, c); return 1; },
    ask(q, c, p) {
      const v = oddSeen('oddcens'), n = fam().length, st = c.d.step || 0, odd = fam().some(q => q.oddc) || L.objs.some(o => ODDP[o.type]), dead = L.objs.some(o => o.type === 'urn' && !G.tree[o.who]?.rest), T = [
        [c.d.n > 1 && v.a ? `“Last time it was ${v.a},” says Tally. “How many live here tonight?”` : '“Good night,” says Tally. “It only takes three questions. How many live here?”', [[`${n}`, 1], [`${n + 1}. One is under the stairs`, 0], ['That is private', 0]]],
        ['“And is anybody or anything here not quite as it should be?”', [['Yes, and how', odd], ['No, all quite normal', !odd], ['Define normal', 0]]],
        ['“Last question. Does anybody live here who does not live any more?”', [['Yes', dead], ['No', !dead], ['Not before breakfast', 0]]]][st];
      dialog({ ic: '📒', title: `Question ${st + 1} of 3`, ask: ['oddv', 'oddcens'], text: T[0], buttons: T[1].map(([t, ok]) => [t, () => { c.d.ok = (c.d.ok || 0) + (ok ? 1 : 0); c.d.step = st + 1; if (st < 2) { ODDY.oddcens.ask(q, c, p); return; } v.a = n; oddLeave(c); const k = c.d.ok || 0; let h = 0; for (let i = 0; i < k; i++) if (oddHint(i < k - 1 || k > 2)) h++; note(!h ? 'Tally wrote it all down, but did not believe a word' : k > 2 ? 'Three true answers. Tally left three lines from her book, they are in the notebook now' : 'Tally believed some of it. For that there is a line or two from her book, in the notebook', '📒', q); }]) });
    },
  },
  oddmourn: {
    task(q, c) {
      const l = L.objs.filter(o => o.type === 'urn' && G.tree[o.who] && cellsAround(o).length); if (!c.d.at) { c.d.at = 1; return oddIn('Bring the soup', '🍲', function* (h) { yield* goto(h, [doorCell().out]); yield* wait(h, 4, { pose: 'idle', prop: 'oddpot' }); G.stock += 6; setProp(h._r, null); snd('oddpop', h); for (const p of present()) if (p.hh && big(p)) p.needs.social = clamp(p.needs.social + 25); }); }
      const o = l[c.d.i = (c.d.i ?? -1) + 1]; if (!o || c.d.i > 3) return; return oddIn('Mourn', '🕯️', function* (h) { if (!(yield* goto(h, cellsAround(o)))) return; const [x, z] = center(o), t = G.tree[o.who], e = oddLife(t); h.face = angTo(h, x, z); yield* wait(h, 14, { pose: 'cry' }); t.calm = day(); o.seen = day(); burst(x, .8, z, 16, ['#ffe9b0', '#ffffff'], { v: .3, up: .8, g: -.2, glow: 1.6 }); if (e.un && !t.done && !t.known && !c.d.told) { c.d.told = 1; t.known = 1; note(`Umbert knew ${t.first} better than anybody. “${oddMissing(t)}”, he says, and folds his handkerchief`, '🕯️', h); } });
    },
    ask(q, c, p) { dialog({ ic: '🕯️', title: 'The mourner nobody knows', ask: ['oddv', 'oddmourn'], text: c.d.n > 1 ? '“We only ever meet on sad occasions,” says Umbert. “I would come at other times, but nobody dies then.”' : '“I did not know them, no,” says Umbert. “But somebody ought to have brought soup.”', buttons: [['Thank you for the soup', NIL]] }); },
  },
  oddlong: {
    start(q, c) { const a = ['elder', 'adult', 'teen', 'child'][(c.d.n - 1) % 4]; q.age = a; q.look = fullLook({ ...ODDW.oddlong.look, hairc: a === 'elder' ? 7 : 5 }); freshRig(q); },
    task(q, c) {
      if (c.d.done || hour() > 6 && hour() < 20) return; if (!c.d.at) { c.d.at = 1; return oddUp('oddlong'); } if (!c.d.asked) { if (!oddQ('oddlong', q, c)) return 1; return 1; } if (c.d.yes == null) return 1;
      if (c.d.yes) { const o = L.objs.filter(o => ['seat'].includes(OBJ[o.type].cat) && ACTS.sit && OBJ[o.type].slots?.[0]?.on?.[4] === 'sit' && roomAt(o.x, o.z) && freeSlot(q, o) >= 0).sort((a, b) => way(q, a) - way(q, b))[0]; return oddIn('Sit until morning', '🕯️', function* (h) { if (!h._on && (!o || !(yield* use(h, o)))) yield* goto(h, [doorCell().inn]); yield* wait(h, 40, { pose: h._on ? 'sit' : 'idle', prop: 'oddlamp', until: () => hour() > 6 && hour() < 20 }); }); }
      return oddIn('Wait for the morning', '🕯️', function* (h) { const d = doorCell(); yield* goto(h, [[d.out[0], Math.min(LD, d.out[1] + 3)], d.out]); yield* wait(h, 40, { pose: 'idle', prop: 'oddlamp', until: () => hour() > 6 && hour() < 20 }); });
    },
    ask(q, c, p) { const v = oddSeen('oddlong'), n = c.d.n, t = q.age === 'child' ? '“There are only four of me,” says the child with the lantern. “A chair until morning, please?”' : n > 1 ? v.a === 'no' ? '“Last time I had the lawn,” says Solvey. “The snail was good company. May I have a chair until morning?”' : '“You kept the chair,” says Solvey. She is younger than last time. “May I?”' : '“Tonight it takes a little longer than usual,” says the woman with the lantern. “May I have a chair until morning?”'; dialog({ ic: '🕯️', title: 'The longest night', ask: ['oddv', 'oddlong'], text: t, buttons: [['Come in, sit down', () => { c.d.yes = 1; v.a = 'yes'; }], ['Not in the house, please', () => { c.d.yes = 0; v.a = 'no'; }]] }); },
    bye(q, c) { if (!c.d.yes) return; const a = q.age; for (const p of fam()) if (!p.away) { p.needs.energy = clamp(p.needs.energy + 45); p.needs.comfort = clamp(p.needs.comfort + 30); if (big(p)) remember(p, '🕯️', 'Kept a chair free in the longest night', 1); } let t; if (a === 'elder') { oddHint(1); oddHint(1); t = 'Everybody has slept as if for a week. On the chair lies a page about odd things, for the notebook'; } else if (a === 'adult') { for (const o of L.objs) { o.broken = false; if (o.dirt) o.dirt = 0; } t = 'Everybody has slept as if for a week. Whatever was broken in the house works again'; } else if (a === 'teen') { pay(300); t = `Everybody has slept as if for a week. On the chair lie ${money(300)} in very old notes`; } else { for (const p of fam()) if (big(p)) lift1(p, 22); t = 'Everybody has slept as if for a week and woken up laughing. The chair is still warm'; } note(t, '🕯️', q); chronicle('🕯️', 'Somebody sat out the longest night on a chair here'); snd('oddchime', q); burst(q.x, 1, q.z, 60, ['#ffe9b0', '#ffffff'], { v: .8, up: 1.4, g: -.2, glow: 2 }); },
  },
  oddorg: {
    task(q, c) { if (c.d.done) return; if (!c.d.at) { c.d.at = 1; return oddIn('Push the organ', '🎶', function* (h) { const d = doorCell().out; yield* goto(h, [[CURB[0] - 3, LD], [CURB[0] - 2, LD], [CURB[0] + 2, LD], [d[0], Math.min(LD, d[1] + 4)]]); h.face = Math.PI; }); } return oddIn('Turn the handle', '🎶', function* (h) { h.face = Math.PI; let t = 0; yield* wait(h, 9, { pose: 'oddgrind', tick: dt => { t -= dt; if (t < 0) { t = 5; snd('oddorgan', h); } } }); if (!c.d.ear && G.opts.will && chance(.16)) { const p = fam().filter(p => big(p) && !p.away && !asleep(p) && !p._hold && p._cur?.a.auto !== false && !p.oddc).sort((a, b) => b.pers.playful - a.pers.playful)[0]; if (p) { c.d.ear = 1; enqueue(p, oddListen(q, true)); } } }); },
    ask(q, c, p) { dialog({ ic: '🎶', title: 'The barrel organ', ask: ['oddv', 'oddorg'], text: c.d.n > 1 ? '“Have you found the end of it?” asks Bartolo. “No? Then we go on.”' : '“The tune had an end once,” says Bartolo and goes on turning. “I lost it, somewhere near a duck pond. Whoever listens helps to look.”', buttons: [['Listen for a while', () => order(oddListen(q))], ['A coin, and all the best ($5)', () => { if (G.money >= 5) pay(-5); oddLeave(c); bubble(q, '🎩'); }], ['Go on playing', NIL]] }); },
  },
};
/** listening to the organ until the tune is in the legs */
const oddListen = (h, auto) => ({ n: 'Listen to the barrel organ', ic: '🎶', auto: !!auto, key: 'oddlisten', save: ['oddlisten', h.id], gen: function* (p) { const g = around(h); if (!(yield* goto(p, g))) return; p.face = angTo(p, h.x, h.z); let t = 0; yield* wait(p, 18, { pose: 'listen', r: { fun: 1.6, social: .6 }, tick: dt => { t += dt; if (chance(dt * .2)) bubble(p, '🎵'); }, until: () => h.away }); if (t < 14 || p.oddc || !oddOn()) return; if (!auto || oddMay(p)) oddStart(p, 'tune'); } });
RESUME.oddlisten = (p, i) => { const h = byId(i); return h && !h.away ? oddListen(h) : null; };
/** the way back: the thing goes, and what it cost comes home again */
function oddReturn(q, c, p, own) { dialog({ ic: '🧳', title: 'Give something back', ask: ['oddv', 'oddsuit'], text: '“Back it goes,” says Perpetua. “And back comes what it cost. I am not a monster, I am a tradeswoman.”', buttons: [...own.slice(0, 4).map(o => [OBJ[o.type].n, () => { const w = byId(o.by) || p; if (!L.objs.includes(o)) return; removeObj(o); lotVer++; refreshRooms(); ODDP[o.type].back(w.hh ? w : p, o.price || {}); oddLeave(c); snd('oddpop', p); note(`${OBJ[o.type].n} is back in the suitcase, and ${w.first} has back what it cost`, '🧳', p); ui('all'); }]), ['Rather not', () => ODDY.oddsuit.ask(q, c, p)]] }); }
buildHook('askAgain', (g, a) => { if (a[0] !== 'oddv') return g(a); const c = G.calls.find(c => c.k === a[1] && c.st), q = c && byId(c.id); if (q && oddOn()) { const p = oddHost(c) || fam().find(p => big(p)); if (p) ODDY[a[1]].ask(q, c, p); } });
/** going up to one of them */
function oddCallerMenu(p, q) { const c = G.calls.find(c => c.k === q.svc && c.st === 1); if (!c || c.d.done || little(p) || p.age === 'child' && q.svc !== 'oddorg') return []; return [{ n: `Talk to ${q.first}`, ic: '💬', f: () => order({ n: 'Talk', ic: '💬', gen: function* (a) { if (!(yield* goto(a, around(q)))) return; if (q.away || c.d.done) return; a.face = angTo(a, q.x, q.z); q.face = angTo(q, a.x, a.z); yield* wait(a, 2, { pose: 'talk' }); c.d.p = a.id; c.d.asked = 1; ODDY[q.svc].ask(q, c, a); } }) }]; }
/** when they come. Their moments are the rule, chance is only the delay */
function oddCalls(H) {
  if (G.out || G.trip || G.calls.some(c => ODDW[c.k]) || !fam().some(p => p.age !== 'child' && big(p) && !p.away)) return; const D = day(), R = oddRate(), gone = k => D - oddSeen(k).d;
  if (H === 7 && oddFog(D) && gone('oddsuit') > 3) call('oddsuit', irnd(10, 70)); if (H === 22 && oddLong(D)) call('oddlong', irnd(5, 40));
  if (H > 9 && H < 18 && G.money < 150 && D > 1 && gone('oddmin') > 9 / R && chance(.3)) call('oddmin', irnd(5, 40)); if (H > 9 && H < 18 && fam().some(p => oddIs(p, 'slow')) && gone('oddmin') > 6 && chance(.12)) call('oddmin', irnd(5, 40));
  if (H > 0 && H < 4 && D > 2 && gone('oddcens') > 13 / R && fam().some(p => big(p) && p.age !== 'child' && !p.away && !asleep(p)) && chance(.4)) call('oddcens', irnd(3, 25));
  if (H === 15 && D > 4 && gone('oddorg') > 17 / R && chance(.16 * R)) call('oddorg', irnd(5, 90)); if (H === 10 && G.oddb.mourn && D >= G.oddb.mourn) { G.oddb.mourn = 0; call('oddmourn', irnd(10, 200)); }
}

/* ---------- ghosts with a life behind them ----------
   What a tree entry keeps: asp, best (skill), un (what was left undone), known, done, fr friendship 0-100, rest, stay, calm.
   Older entries get theirs worked out from their number, always the same */
const ODDU = {
  sorry: { ic: '🕊️', n: 'Pass on the apology', tx: t => { const q = info(t.to); return q ? `There is an apology for ${q.first} that never got said` : 'There is an apology that never got said'; }, ok: () => true, *gen(p, t) { const q = byId(t.to); if (q && !q.away && q !== p) { if (!(yield* oddTalk(p, q, 14, ['🕊️', '👻', '😔'], ['😢', '🤍', '🙂']))) return false; q.needs.social = clamp(q.needs.social + 30); changeRel(q, p, 8, 4); if (q.hh) remember(q, '🕊️', `${t.first} said sorry after all`, 1); } else yield* wait(p, 30, { pose: 'read', prop: 'oddpen' }); } },
  work: { ic: '📐', n: 'Finish the work', tx: t => `Some ${SKILLS[t.best].toLowerCase()} was left half done`, ok: () => true, *gen(p, t) { const o = L.objs.find(o => /desk|table|counter|easel|bookcase/.test(asT(o)) && cellsAround(o).length); if (o && !(yield* goto(p, cellsAround(o)))) return false; if (o) { const [x, z] = center(o); p.face = angTo(p, x, z); } yield* wait(p, 55, { pose: 'cook', skill: t.best, rate: 1.5, tick: dt => { if (chance(dt * .1)) bubble(p, '📐'); } }); } },
  song: { ic: '🎼', n: 'Play the song to its end', tx: () => 'A song stopped in the middle', ok: p => !!oddOrgan(p), *gen(p) { const o = oddOrgan(p); if (!o || !(yield* oddTune(p, o))) return false; yield* wait(p, 32, { pose: isA(o, 'piano') ? 'piano' : isA(o, 'guitar') ? 'strum' : 'listen', prop: isA(o, 'guitar') ? 'guitar' : null, skill: 'creativity', tick: dt => { if (chance(dt * .4)) snd('oddtune', p); } }); } },
  plate: { ic: '🍽️', n: 'Lay a place at the table', tx: () => 'Nobody lays a place any more', ok: () => G.stock > 0 && L.objs.some(o => ['table', 'counter', 'coffee'].includes(asT(o))), *gen(p) { const o = L.objs.filter(o => ['table', 'counter', 'coffee'].includes(asT(o)) && cellsAround(o).length).sort((a, b) => way(p, a) - way(p, b))[0]; if (!o || !(yield* goto(p, cellsAround(o)))) return false; const [x, z] = center(o); p.face = angTo(p, x, z); G.stock = Math.max(0, G.stock - 1); yield* wait(p, 20, { pose: 'cook', r: { social: 1 } }); burst(x, 1, z, 14, ['#ffe9b0', '#ffffff'], { v: .2, up: .6, g: -.2, glow: 1.6 }); } },
  debt: { ic: '🪙', n: 'Pay the old debt', tx: t => `There is still a debt of ${money(oddDebt(t))} somewhere on the lane`, ok: (p, t) => G.money >= oddDebt(t), *gen(p, t) { yield* wait(p, 12, { pose: 'read', prop: 'oddpen' }); if (G.money < oddDebt(t)) return false; pay(-oddDebt(t)); } },
};
const oddDebt = t => 60 + (t.id * 37 % 9) * 20, oddMissing = t => ODDU[oddLife(t).un].tx(t);
function oddLife(t) { if (!t.best || !SKILLS[t.best]) t.best = Object.keys(SKILLS)[t.id * 5 % 7]; if (!ASPS[t.asp]) t.asp = Object.keys(ASPS)[t.id * 3 % 6]; if (!ODDU[t.un]) t.un = t.asp === 'fortune' ? 'debt' : t.best === 'creativity' ? 'song' : t.asp === 'family' ? 'plate' : 'work'; t.fr ??= 0; return t; }
buildHook('bury', (g, p, how, ...a) => { const best = Object.keys(SKILLS).sort((a, b) => p.skills[b] - p.skills[a])[0], foe = fam().filter(q => q !== p && big(q) && p.rel[q.id] && Math.min(rel(p, q).d, rel(q, p).d) < 0)[0], x = { asp: p.asp, best, un: foe ? 'sorry' : '', to: foe?.id, fr: 0, odd: p.oddc?.k }; g(p, how, ...a); const t = G.tree[p.id]; if (!t) return; Object.assign(t, x); oddLife(t); if (p.hh && !little(p)) { G.oddb.dead++; if (G.oddb.dead > 2 && oddOn()) G.oddb.mourn = day() + 1; } });
const oddDead = g => { const t = G.tree[g.who]; return t && oddLife(t); };
/** what they were good at they are still good at: as HAUNTS in 6f-fates, [where, what happens] */
const ODDH = {
  cooking: g => { const o = L.objs.find(o => isA(o, 'stove') && !o.broken); return o && [cellsAround(o), () => { G.stock += 2; snd('oddclink', g); const [x, z] = center(o); burst(x, 1.1, z, 24, ['#ffffff', '#e8f4ff'], { v: .3, up: 1, g: -.3, size: .16, glow: .7 }); return `${g.first}’s ghost has cooked, as always for one too many. The pot is full`; }]; },
  mechanical: g => { const o = L.objs.find(o => o.broken); return o && [cellsAround(o), () => { o.broken = false; snd('oddclink', g); return `${g.first}’s ghost could not watch any longer and repaired the ${thing(o.type)}`; }]; },
  creativity: g => { const o = L.objs.find(o => isA(o, 'piano') && !o.broken); return o ? [cellsAround(o), () => { for (let i = 0; i < 5; i++) setTimeout(() => G && !g.away && snd('piano', g, 7), i * 420); for (const q of present()) if (q.hh && big(q)) q.needs.fun = clamp(q.needs.fun + 14); return `${g.first}’s ghost is playing the piano, softly, and only the pretty bits`; }] : null; },
  cleaning: g => { const l = L.objs.filter(o => o.type === 'dish' || o.type === 'puddle'); return l.length && [[[l[0].x, l[0].z], ...cellsAround(l[0])].filter(c => walkable(...c)), () => { for (const o of l.slice(0, 5)) if (L.objs.includes(o)) { removeObj(o); burst(o.x + .5, .6, o.z + .5, 10, ['#dbe8ff', '#ffffff'], { v: .3, up: .8, g: -.2, glow: 1.5 }); } return `${g.first}’s ghost has tidied up, and sighed so that everybody could hear it`; }]; },
  logic: g => { const q = fam().find(q => schoolAge(q) && !q.hw); return q && [[doorCell().inn], () => { q.hw = true; return `${g.first}’s ghost has done ${q.first}’s homework. The handwriting is two hundred years old`; }]; },
  body: g => [[doorCell().inn], () => { bubble(g, '🥊'); const q = pick(fam().filter(big)); if (q) q.needs.comfort = clamp(q.needs.comfort + 10); return `${g.first}’s ghost is standing guard at the front door`; }],
  charisma: g => { const q = pick(present().filter(q => q.hh && big(q) && asleep(q))); return q && [around(q), () => { bubble(g, '💬'); q.needs.social = clamp(q.needs.social + 35); q.needs.fun = clamp(q.needs.fun + 20); return `${g.first}’s ghost sat by ${q.first}’s bed and told stories. ${q.first} slept through the best one`; }]; },
};
/** in the arms of whoever they were in life: how much ghosts keep to themselves, and what they say when asked */
const ODDL = { family: 'asks whether everybody has eaten', romance: 'asks who has written lately', fortune: 'asks what the house is worth now', knowledge: 'has a question about page 212', popularity: 'wants to know who came, back then, and who did not', pleasure: 'only misses the bathtub', growup: 'wants to play hide and seek, and has been hiding for years' };
buildHook('haunt', (g, ...a) => {
  if (!oddOn()) return g(...a); const all = L.objs, n = G.people.length; L.objs = all.filter(o => o.type !== 'urn' || !G.tree[o.who]?.rest); const say = note, l = []; note = (...n) => l.push(n); try { g(...a); } finally { L.objs = all; note = say; } for (const n of l) oddSay(...n); const h = G.people.at(-1); if (G.people.length === n || !h?.ghost) return; const t = oddDead(h); if (!t) return;
  if (t.fr >= 25 || t.stay || t.done || day() - (t.calm ?? -99) < 12) h.mad = 0; if (t.fr >= 25) h.till += 70; h.bio = `${t.first}, ${ASPS[t.asp].n.toLowerCase()} first and last. ${cap(they(t))} ${ODDL[t.asp]}.`; h.told = 0;
});
buildHook('haunting', (g, a) => { const t = oddOn() && !a.day && oddDead(a); if (!t || !chance(t.fr >= 25 || t.stay ? .85 : a.mad < 1 ? .6 : .3)) return g(a); const h = ODDH[t.best](a); if (!h || !h[0]?.length) return g(a); return { n: 'Old habits', ic: '👻', auto: true, gen: function* (b) { if (!(yield* goto(b, h[0]))) return; b._pose = 'ghost'; yield* wait(b, 5); const m = h[1](); oddSee('g:help', 2, t.first); if (m && !b.told) { b.told = 1; G.oddb.say = -1e4; oddSay(m, '🧺', b); } yield* wait(b, 5); } }; });
buildHook('tickGhost', (g, p, dt) => {
  if (p._hold) { if (p._hold._cur?.a.key === 'oddghost') { p.till = Math.max(p.till, G.t + 3); p._pose = 'ghost'; return; } p._hold = null; }
  const t = oddOn() && oddDead(p); if (t) { if (t.fr >= 20 || t.done) for (const q of present()) if (q.hh && !little(q) && !asleep(q) && q._spook !== day() && dist(q, p) < 2.7) { q._spook = day(); bubble(q, '👋'); q.needs.social = clamp(q.needs.social + 12); } if (chance(dt * .3)) oddScare(p, 4, `${p.first}’s ghost had a word with the burglar. It was “Boo”`); }
  if (p.day && G.t < p.till && hour() > 5 && hour() < 22) { const T = G.t; if (p._cur) advance(p, dt); else if (chance(dt * .25)) p._cur = { a: { n: 'Drift', ic: '👻', auto: true }, it: goto(p, [insideCell(0)]) }; if (p._pose === 'walk' || p._pose === 'idle') p._pose = 'ghost'; return; } g(p, dt);
});
/** time spent with somebody who has a lot of it */
const oddSit = (g, k) => ({ n: { talk: 'Talk with the ghost', joke: 'Tell the ghost a joke', ask: 'Ask what is missing' }[k], ic: { talk: '💬', joke: '😄', ask: '❔' }[k], auto: false, key: 'oddghost', save: ['oddghost', g.id, k], gen: function* (p) {
  const t = oddDead(g); if (!t) return; if (p._spook !== day()) { p._spook = day(); ev(p, 'ghost'); bump(p, 'ghost'); } if (g._cur) finish(g, true); g._q = []; g._hold = p; try { if (!(yield* goto(p, around(g))) && !(yield* goto(p, around(g)))) return; if (!G.people.includes(g)) return; p.face = angTo(p, g.x, g.z); g.face = angTo(g, p.x, p.z); yield* wait(p, k === 'ask' ? 9 : 16, { pose: 'talk', r: { social: 1.6, fun: k === 'joke' ? 1.5 : .4 }, tick: dt => { if (chance(dt * .35)) { const s = chance(.6); bubble(s ? p : g, s ? { talk: pick(['💬', '🏠', '📚', '⛅']), joke: pick(['🐧', '🍌']), ask: '❔' }[k] : pick(['👻', '🤍', '🕯️', '🫖'])); } } }); } finally { g._hold = null; } if (!G.people.includes(g)) return;
  const was = t.fr; t.fr = clamp(t.fr + (day() === t.fd ? 4 : k === 'joke' ? 16 : 14), 0, 100); t.fd = day(); g.mad = 0; if (was < 25 && t.fr >= 25) { oddSee('g:friend', 2, p.first); note(`${p.first} and ${t.first}’s ghost get on well. It has time, after all`, '👻', p); remember(p, '👻', `Is friends with the ghost of ${t.first}`, 1); } else if (k === 'joke') { bubble(g, '😂'); snd('ghost', g); }
  if (k === 'ask') { t.known = 1; oddSee('g:settle', 1, p.first); note(`${t.first} says: “${oddMissing(t)}.”`, '👻', g); } else if (k === 'talk') oddSay(`${t.first} ${ODDL[t.asp]}`, '👻', g);
} });
RESUME.oddghost = (p, i, k) => { const g = byId(i); return g?.ghost ? oddSit(g, k) : null; };
/** doing what was left undone. Works by day, too, at the memorial */
const oddSettle = i => ({ n: ODDU[oddLife(G.tree[i]).un].n, ic: ODDU[G.tree[i].un].ic, auto: false, key: 'oddsettle', save: ['oddsettle', i], gen: function* (p) {
  const t = G.tree[i], U = t && ODDU[t.un]; if (!U || t.done || !U.ok(p, t)) { bubble(p, '🤷'); return; } if ((yield* U.gen(p, t)) === false) { bubble(p, '🤷'); return; } if (p._cur?.a.key !== 'oddsettle') return;
  t.done = 1; t.fr = clamp((t.fr || 0) + 40, 0, 100); oddSee('g:settle', 2, p.first); snd('oddchime', p); sparkle(p, ['#dbe8ff', '#ffffff', '#ffe9b0']); note(`${p.first} has settled what ${t.first} left undone. Somewhere a chair creaks with relief`, U.ic, p); remember(p, U.ic, `Settled something for ${t.first}`, 1); lift1(p, 10); ev(p, 'oddsettled'); chronicle(U.ic, `${p.first} settled what ${t.first} had left undone`);
} });
RESUME.oddsettle = (p, i) => G.tree[i] && !G.tree[i].done ? oddSettle(i) : null;
/** goodbye, for good, or an invitation to stay */
const oddBye = (i, stay) => ({ n: stay ? 'Ask them to stay' : 'Say goodbye', ic: stay ? '🏠' : '🤍', auto: false, key: 'oddbye', save: ['oddbye', i, stay], gen: function* (p) {
  const t = G.tree[i], g = G.people.find(q => q.ghost && q.who === i), o = L.objs.find(o => o.type === 'urn' && o.who === i); if (!t || !(yield* goto(p, g ? around(g) : o ? cellsAround(o) : [[Math.floor(p.x), Math.floor(p.z)]]))) return; const at = g || (o && { x: o.x + .5, z: o.z + .5 }) || p; p.face = angTo(p, at.x, at.z);
  if (stay) { yield* wait(p, 8, { pose: 'talk' }); t.stay = 1; t.fr = Math.max(t.fr, 50); note(`${t.first} stays. ${cap(they(t))} will be about at night, and quietly useful`, '🏠', p); return; }
  yield* wait(p, 14, { pose: 'wave', tick: dt => { if (chance(dt * 6)) burst(at.x, .5, at.z, 2, ['#dbe8ff', '#ffffff', '#ffe9b0'], { v: .25, up: 1.6, g: -.3, glow: 2, life: 2.2 }); } }); burst(at.x, 1, at.z, 90, ['#dbe8ff', '#ffffff', '#ffe9b0'], { v: .7, up: 2.6, g: -.5, glow: 2.2, life: 3 });
  t.rest = day() + 1; t.stay = 0; if (g) { dropRig(g._r); g._r = null; G.people = G.people.filter(q => q !== g); } oddSee('g:bye', 2, p.first); snd('oddchime', p); for (const q of fam()) if (big(q)) { lift1(q, 8); if (q.parents.includes(i) || q.wed.includes(i) || q === p) remember(q, '🤍', `Said goodbye to ${t.first}`, 1); } note(`${t.first} said goodbye properly this time, and left the light on in the hall`, '🤍', p); chronicle('🤍', `${t.first} found peace`); ev(p, 'oddbye');
} });
RESUME.oddbye = (p, i, s) => G.tree[i] && !G.tree[i].rest ? oddBye(i, s) : null;
function oddRestMenu(i) { const t = G.tree[i]; if (!t || t.rest || !oddOn()) return []; oddLife(t); const l = []; if (t.known && !t.done) l.push({ n: ODDU[t.un].n, ic: ODDU[t.un].ic, f: () => order(oddSettle(i)) }); if (t.done || t.fr >= 60) { l.push({ n: 'Say goodbye for good', ic: '🤍', f: () => order(oddBye(i)) }); if (!t.stay) l.push({ n: `Ask ${t.first} to stay`, ic: '🏠', f: () => order(oddBye(i, 1)) }); } return l; }
function oddGhostMenu(p, g) { if (!oddOn() || little(p) || g.day) return []; return [...['talk', 'joke', 'ask'].filter(k => k !== 'ask' || !oddDead(g)?.done).map(k => { const a = oddSit(g, k); return { n: a.n, ic: a.ic, f: () => order(a) }; }), ...oddRestMenu(g.who)]; }
buildHook('objMenu', (g, o, x, y) => { const p = selP(); if (o.type !== 'urn' || !p || little(p) || !oddOn()) return g(o, x, y); withPie(() => oddRestMenu(o.who), () => g(o, x, y)); });
WANTS.push(['oddbye', () => 'Say goodbye to a ghost', '🤍', 1800, { family: 2, knowledge: 1.5, romance: .5, growup: .5 }, () => oddOn() && L.objs.some(o => o.type === 'urn' && G.tree[o.who] && !G.tree[o.who].rest && G.tree[o.who].done) ? [null] : []]);
WANTS.push(['oddsettled', () => 'Settle something for a ghost', '🕯️', 1600, { family: 2, knowledge: 2, popularity: .5 }, () => oddOn() && L.objs.some(o => o.type === 'urn' && G.tree[o.who]?.known && !G.tree[o.who].done) ? [null] : []]);

/* ---------- ten more rewards for a life well spent; each can tell how its owner feels ---------- */
{
  const front = [{ at: [0, 1] }], rw = (asp, o) => ({ cat: 'reward', asp, p: 0, w: 1, d: 1, env: 8, ...o });
  Object.assign(OBJ, {
    doorpost: rw(3000, { n: 'Post with height marks', cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: front, acts: ['oddmark'], d1: 'Everybody in the house is on it, in their own colour. Children shoot up when measured. So do some adults, on tiptoe.' }),
    mendbasket: rw(4500, { n: 'The mending basket', pn: 1, cols: ['#e8604c', '#8661b0', '#6bbf73'], slots: front, acts: ['oddmend'], d1: 'Darns socks and families. Finds the biggest hole at home and closes it, once a day.' }),
    papermoon: rw(5500, { n: 'Paper moon with a bench', env: 22, w: 2, cols: ['#ffe9a8', '#ffd0c0'], slots: [seat(-.29, .5, .08), seat(.29, .5, .08)], acts: ['oddmoon', 'sit'], light: [0, 1.4, 0], d1: 'It is only paper. For two people on the bench that makes no difference.' }),
    flatmirror: rw(4000, { n: 'The flattering mirror', pn: 1, env: 10, cols: ['#d9a52e', '#cfd3d6'], slots: front, acts: ['oddflat'], d1: 'Says something nice, and means it. For six hours everybody else sees it, too.' }),
    persuader: rw(7000, { n: 'The persuading pen', pn: 1, cols: ['#8a2f3a', '#2f6f63', '#3d5a98'], slots: front, acts: ['oddpen'], d1: 'Writes letters nobody can say no to. Bills go away ashamed, bosses are touched. Every third day.' }),
    selfstatue: rw(3500, { n: 'Statue of oneself', env: 14, cols: ['#e4dfd2'], slots: front, acts: ['oddpose', 'admire'], d1: 'Looks the way its owner feels. On bad days it has a pigeon.' }),
    readshelf: rw(6500, { n: 'Shelf that reads aloud', env: 10, cols: ['#8a5a34', '#4f7f8a', '#c98f55'], slots: front, acts: ['oddread'], d1: 'Reads one chapter a day. Everybody in the room learns something, small children fall asleep.' }),
    applause: rw(4000, { n: 'Applause box', cols: ['#c9525a', '#3d5a98', '#2f8f83'], slots: front, acts: ['oddclap'], d1: 'Two gloves and a great deal of goodwill. Claps for whoever steps up. Once a day, or it gets sore hands.' }),
    foldbeach: rw(9000, { n: 'Folding beach', env: 24, w: 2, d: 2, warm: 1, cols: ['#f2b84b', '#6bbf73', '#e58bb0'], slots: [{ on: [-.5, .11, 0, 0, 'sleep'] }, { on: [.5, .11, 0, 0, 'sleep'] }], acts: ['oddbeach'], d1: 'The sea is somewhere underneath, one can hear it. Warm in winter, sand in every bed.' }),
    paperwhale: rw(5000, { n: 'The paper whale', pn: 1, env: 12, cols: ['#8fb4cc'], acts: ['admire'], slots: front, d1: 'Made at school. Leaves its box at night and swims through the room. Whoever sleeps there has the better dreams.' }),
  });
  const once = (p, o, k, fn) => { if (o.used === day()) return; o.used = day(); if (backfires(p)) return backfire(p, k); fn(); }, act = (n, ic, k, mins, w, fn, x) => ({ n, ic, ok: (p, o) => p.hh && big(p) && o.used !== day() && !G.out, *gen(p, o) { if (!(yield* use(p, o))) return; yield* wait(p, mins, w); once(p, o, k, () => fn(p, o)); }, ...x });
  const near = o => present().filter(q => q.hh && roomAt(q.x, q.z) === roomAt(o.x + .5, o.z + .5));
  Object.assign(ACTS, {
    oddmark: act('Measure everybody', '📏', 'oddmark', 8, { pose: 'wave' }, (p, o) => { const l = fam().filter(q => !q.away && !little(q) && !asleep(q)); for (const q of l) { q.needs.social = clamp(q.needs.social + 18); q.needs.fun = clamp(q.needs.fun + 12); if (schoolAge(q)) { q.grade = clamp(q.grade + 5, 0, 100); q.skills.body = Math.min(10, q.skills.body + .15); } if (q !== p && big(q)) changeRel(p, q, 4, 2); } bubble(p, '📏'); snd('skill'); const c = l.find(q => schoolAge(q)); note(c ? `${c.first} has grown again. A finger’s breadth, and that with the shoes off` : 'Nobody has grown. Everybody was very glad to be asked', '📏', p); }),
    oddmend: act('Mend what is torn', '🧶', 'oddmend', 16, { pose: 'cook', r: { comfort: 1 } }, (p, o) => { let b = null; for (const a of fam()) for (const q of fam()) if (a.id < q.id && big(a) && big(q)) { const v = Math.min(rel(a, q).d, rel(q, a).d); if (!b || v < b[0]) b = [v, a, q]; } if (!b) { note('The basket finds nothing to mend. One person alone has no seams', '🧶', p); return; } const [, a, q] = b; calmDown(a, q); calmDown(q, a); changeRel(a, q, 22, 7); burst(a.away ? p.x : a.x, 1.2, a.away ? p.z : a.z, 30, ['#e8604c', '#f2b84b', '#4aa3d8'], { v: .6, up: 1, glow: 1.3 }); if (!q.away) burst(q.x, 1.2, q.z, 30, ['#e8604c', '#f2b84b', '#4aa3d8'], { v: .6, up: 1, glow: 1.3 }); snd('want'); note(`The basket has mended something between ${a.first} and ${q.first}. One hardly sees the seam`, '🧶', p); }),
    oddmoon: { n: 'Sit under the moon', ic: '🌙', v: 1, ad: { fun: 26, comfort: 20 }, auto: p => p.asp === 'romance' ? 8 : 0, ok: p => big(p), *gen(p, o) { if (!(yield* use(p, o))) return; let bad = 0, t = 0; yield* wait(p, 45, { pose: 'sit', r: { comfort: 1.2, fun: .8 }, tick: dt => { t += dt; if (t < 6 || bad) return; const q = G.people.find(q => q !== p && q._on?.o === o); if (!o.told || o.told !== day()) { o.told = day(); if (backfires(p)) { bad = 1; return; } } if (q) { p.needs.social = clamp(p.needs.social + 1.5 * dt); if (chance(dt * .1)) changeRel(p, q, 2, canRomance(p, q) ? 2 : 1); if (chance(dt * .12)) { bubble(p, pick(canRomance(p, q) ? ['🌙', '❤️', '✨'] : ['🌙', '✨', '🙂'])); if (canRomance(p, q) && rel(p, q).s) burst(p.x, 1.4, p.z, 3, ['#ff8fa8', '#ffe9a8'], { v: .3, up: .6, g: -.1, glow: 1.4 }); } } else if (chance(dt * .08)) bubble(p, '🌙'); }, until: () => bad }); if (bad) backfire(p, 'oddmoon'); } },
    oddflat: act('Ask the mirror', '🪞', 'oddflat', 8, { pose: 'cheer' }, p => { p.flat = G.t + 360; sparkle(p, ['#ffe9f2', '#ffd9a0', '#ffffff']); p.needs.fun = clamp(p.needs.fun + 15); snd('want'); note(`The mirror thinks that is exactly how ${p.first} should look. For six hours everybody else will agree`, '🪞', p); }),
    oddpen: act('Write a persuading letter', '🖋️', 'oddpen', 22, { pose: 'read', prop: 'oddpen' }, (p, o) => { o.pen = day(); if (G.bill > 0) { const v = G.bill; G.bill = 0; G.billDay = null; ui('money'); note(`The answer came at once: the bill for ${money(v)} was a misunderstanding, and they are very sorry`, '🖋️', p); } else if (p.job) { p.job.perf = clamp(p.job.perf + 45, -100, 120); note(`The boss has read ${p.first}’s letter twice and wiped ${p.job ? 'an eye' : ''}`, '🖋️', p); } else { pay(220); note(`An aunt nobody knew has read the letter and sends ${money(220)}`, '🖋️', p); } snd('oddpop', p); }, { ok: (p, o) => p.hh && big(p) && p.age !== 'child' && !G.out && day() - (o.pen ?? -9) >= 3 && o.used !== day() }),
    oddpose: act('Sit for the statue', '🗿', 'oddpose', 14, { pose: 'cheer' }, (p, o) => { o.who = p.id; o._m.userData.odk = ''; lift1(p, 8); snd('want'); note(`The statue is ${p.first} now, down to the last eyebrow`, '🗿', p); }),
    oddread: act('Ask for a chapter', '📖', 'oddread', 4, { pose: 'talk' }, (p, o) => { o.on = G.t + 60; note('The shelf clears its throat. Chapter one', '📖', p); }),
    oddclap: act('Step up and bow', '👏', 'oddclap', 3, { pose: 'oddbow' }, (p, o) => { o.on = G.t + 14; snd('oddclap', p); note(`The box claps until the gloves are warm. ${p.first} bows, and then once more`, '👏', p); for (const q of near(o)) if (big(q)) { q.needs.fun = clamp(q.needs.fun + (q === p ? 60 : 20)); q.needs.social = clamp(q.needs.social + (q === p ? 60 : 15)); if (q !== p && !q._cur && !q._hold) reactPose(q, 'cheer'); } lift1(p, 10); burst(p.x, 2, p.z, 60, ['#e8604c', '#f2b84b', '#4aa3d8', '#ffffff'], { v: 1.4, up: 1.6, w: 4, life: 2.4 }); enqueue(p, { n: 'Bow', ic: '👏', auto: true, gen: function* (a) { yield* wait(a, 12, { pose: 'oddbow', r: { fun: 1 } }); } }); }),
    oddbeach: { n: 'Lie on the beach', ic: '🏖️', v: 1, ad: { fun: 34, comfort: 30, energy: 8 }, auto: p => p.asp === 'pleasure' ? 10 : 0, ok: big, *gen(p, o) { if (!(yield* use(p, o))) return; if (p.hh && o.told !== day()) { o.told = day(); if (backfires(p)) { yield* wait(p, 5, { pose: 'abed' }); return backfire(p, 'oddbeach'); } } let t = 0; yield* wait(p, 70, { pose: 'abed', r: { fun: 1, comfort: 1.6, energy: .25 }, tick: dt => { t -= dt; if (t < 0) { t = 9; snd('oddsea', p); } if (chance(dt * .06)) bubble(p, pick(['🏖️', '🐚', '🌊', '🦀'])); }, until: () => p.needs.fun > 97 && p.needs.comfort > 97 || p.needs.hunger < -45 || p.needs.bladder < -50 }); } },
  });
  Object.assign(BACKFIRE, {
    oddmark(p) { for (const q of fam()) if (big(q)) q.needs.fun = clamp(q.needs.fun - 10); p.needs.fun = clamp(p.needs.fun - 15); note(`According to the post ${p.first} has shrunk. It may be the posture`, '📏', p, 1); },
    oddmend(p) { const q = fam().filter(q => q !== p && big(q))[0]; if (q) changeRel(p, q, -12, -2); note(q ? `The basket has sewn ${p.first} to ${q.first}, by the sleeve. Neither was asked` : `The basket has sewn both of ${p.first}’s sleeves together`, '🧶', p, 1); },
    oddmoon(p) { p.needs.fun = clamp(p.needs.fun - 15); burst(p.x, 1.8, p.z, 40, ['#8fb8d8', '#b8d4ea'], { v: .4, up: .2, g: 3, life: 1 }); note(`The paper moon has sprung a leak, right above ${p.first}`, '🌙', p, 1); },
    oddflat(p) { p.unflat = G.t + 360; note(`The mirror was honest today. ${p.first} looks as if ${they(p)} had heard it`, '🪞', p, 1); },
    oddpen(p) { const v = irnd(80, 170); G.bill = (G.bill || 0) + v; G.billDay = G.billDay ?? day(); note(`The pen has written a love letter to the electricity company. They charge ${money(v)} for reading it`, '🖋️', p, 1); },
    oddpose(p) { p.needs.fun = clamp(p.needs.fun - 12); note(`The statue pulled a face. It was ${p.first}’s own`, '🗿', p, 1); },
    oddread(p) { for (const q of present()) if (q.hh && big(q) && dist(p, q) < 6) q.needs.social = clamp(q.needs.social - 12); note(`The shelf is reading from ${p.first}’s diary, with feeling`, '📖', p, 1); },
    oddclap(p) { p.needs.social = clamp(p.needs.social - 25); note(`One glove clapped. The other thought about it, and left ${p.first} standing there`, '👏', p, 1); },
    oddbeach(p) { p.needs.comfort = clamp(p.needs.comfort - 30); note(`Low tide, wind, and a crab in ${p.first}’s shoe`, '🦀', p, 1); },
  });
}

/* ---------- what goes on by itself ---------- */
/** every minute, while the strange is allowed */
function oddMinute() {
  if (G.out) return; const w = hour() > 20 || hour() < 6.5;
  for (const o of [...L.objs]) if (o.type === 'readshelf' && o.on > G.t) { const l = present().filter(q => q.hh && !q._hold && roomAt(q.x, q.z) === roomAt(o.x + .5, o.z + .5)); if (chance(.3)) snd('oddpage', { x: o.x + .5, z: o.z + .5 }); for (const q of l) { if (little(q)) { q.needs.energy = clamp(q.needs.energy + .2); if (q.age === 'baby') q._bs = 1; continue; } if (asleep(q)) continue; const k = Object.keys(SKILLS).filter(k => q.skills[k] < 10).sort((a, b) => q.skills[a] - q.skills[b])[0]; if (k) learn(q, k, 1, .8); if (chance(.06)) bubble(q, pick(['📖', '💡', '🤔'])); } }
    else if (o.type === 'paperwhale' && w && !(o.bad > G.t)) { for (const q of present()) if (q.hh && roomAt(q.x, q.z) === roomAt(o.x + .5, o.z + .5) && (asleep(q) || q._bs)) { q.needs.energy = clamp(q.needs.energy + .12); q.needs.fun = clamp(q.needs.fun + .12); } }
    else if (o.type === 'oddclock' && o.owe && G.t >= o.owe.t) { const p = byId(o.owe.who); if (!p || !p.hh) o.owe = 0; else if (!p.away && !asleep(p) && !p._hold && !p._busySoc && !p._on && p._cur?.a.key !== 'commute') { o.owe = 0; stopAll(p); enqueue(p, oddStill(60)); note(`The clock has taken its hour back. ${p.first} was in the middle of a sentence`, '🕐', p); snd('oddchime', p); } }
}
/** an hour that belongs to somebody else */
const oddStill = m => ({ n: 'Owe an hour', ic: '🕐', key: 'oddstill', auto: false, lock: 1, save: ['oddstill', m], gen: function* (p) { p._blend = .6; try { yield* wait(p, m, { pose: 'oddwall' }); } finally { p._blend = 0; } bubble(p, '💬'); } });
RESUME.oddstill = (p, m) => oddStill(Math.min(m, 40));
function oddHour(H) {
  oddCalls(H); if (!oddOn() || G.out || G.trip) return; const D = day();
  if (H === 7) for (const o of L.objs) if (o.type === 'odddraw') { if (D - (o.fed ?? o.since ?? D) <= 3) o.gift = 1; else { o.gift = 0; o.fed = D - 1; const v = Math.min(G.money, irnd(15, 40)); if (v > 0) pay(-v); oddSay(v > 0 ? `The drawer had nothing to do and helped itself: ${money(v)}` : 'The drawer looked round for something and found nothing, either', '🗄️', null, 1); } }
  if (H === 7 && G.oddb.mon && D >= G.oddb.mon) { if (D === G.oddb.mon) { for (const p of fam()) if (big(p)) p.needs.fun = clamp(p.needs.fun - 25); note('This Monday counts double. One half is from the jar', '🌧️', null, 1); } G.oddb.mon = 0; }
  if (H === 23 && !G.people.some(q => q.ghost)) { const o = L.objs.find(o => o.type === 'urn' && G.tree[o.who]?.stay && !G.tree[o.who].rest); if (o && chance(.45)) { const all = L.objs; L.objs = all.filter(q => q.type !== 'urn' || q === o); try { haunt(); } finally { L.objs = all; } } }
  for (const o of L.objs) if (o.type === 'oddpic' && o.next && (o.next.d < D || o.next.d === D && H >= 15)) { const N = o.next; o.next = null; if (N.d < D) continue; const q = byId(N.id); if (N.k === 'guest' && q) invite(q, 'is at the door with a plant'); if (N.k === 'coin' && q && !q.away) { pay(35); note(`${q.first} bent down for something that glittered: ${money(35)}, as painted`, '🖼️', q); } if (N.k === 'broke') { const x = objById(N.id); if (x && !x.broken) { x.broken = true; note(`The ${thing(x.type)} broke down, exactly as in the picture`, '🖼️', null, 1); } } }
}

/* ---------- everything there is to find out ---------- */
const ODDK = {};
for (const k in ODDC) ODDK['c:' + k] = { s: 'c', n: ODDC[k].n, ic: ODDC[k].ic, clue: ODDC[k].clue, why: ODDC[k].why, tip: ODDC[k].tip };
for (const k in ODDP) ODDK['o:' + k] = { s: 'o', n: OBJ[k].n, ic: { odddoor: '🚪', oddclock: '🕐', oddpic: '🖼️', odddraw: '🗄️', oddchair: '🪑', oddsun: '🌞', oddbell: '🔔' }[k], why: OBJ[k].d1 };
Object.assign(ODDK, {
  'v:oddsuit': { s: 'v', n: 'Perpetua, who trades', ic: '🧳', clue: 'In the [fog] somebody comes with a [suitcase] and takes anything but [money]', why: 'Comes on foggy mornings, about every ninth day. Takes memories, sleep, skills. Takes things back as well, and returns the price.' },
  'v:oddmin': { s: 'v', n: 'Anselm, who buys minutes', ic: '⌚', clue: 'An empty [purse] attracts a gentleman with too many [watches]', why: 'Comes by day to houses with less than $150. Pays well for a few minutes of every hour.' },
  'v:oddcens': { s: 'v', n: 'Tally, the night census', ic: '📒', clue: 'Whoever is still [awake] after midnight will be [counted]. It pays to tell the [truth]', why: 'Counts the lane between one and four, wherever there is still light. Leaves a line of her book for every true answer.' },
  'v:oddmourn': { s: 'v', n: 'Umbert, the mourner', ic: '🍲', clue: 'To the third [funeral] somebody brings [soup]', why: 'From the third funeral on he comes to all of them, on the day after. Knows what the dead have left undone.' },
  'v:oddlong': { s: 'v', n: 'Solvey, the guest of the longest night', ic: '🕯️', clue: 'Every twenty-first [night] is longer than the others. Keep a [chair] free', why: 'Comes in every twenty-first night, and is one age younger each time. Leaves something different every time.' },
  'v:oddorg': { s: 'v', n: 'Bartolo with the barrel organ', ic: '🎶', clue: 'In the afternoon, now and then, a [tune] comes down the lane that has no [end]', why: 'Comes by in the afternoon and stops where somebody might listen. A coin sends him on.' },
  'g:help': { s: 'g', n: 'Old habits', ic: '🧺', clue: 'Whoever was a good [cook] stays one, even [afterwards]', why: 'Ghosts go on doing what they did best: cooking, mending, tidying up, playing the piano.' },
  'g:friend': { s: 'g', n: 'A friend with time', ic: '👻', clue: 'With [ghosts] one can talk. They like [jokes]', why: 'Two or three talks, and a ghost is a friend: it stays longer, frightens nobody and has a word with burglars.' },
  'g:settle': { s: 'g', n: 'Left undone', ic: '🕊️', clue: 'Whoever walks at night is [missing] something. One could [ask] what', why: 'Every ghost has left something undone. Whoever asks, learns what, and can do it by day.' },
  'g:bye': { s: 'g', n: 'Goodbye', ic: '🤍', clue: 'When everything is [settled], one can say [goodbye]', why: 'Once everything is settled a ghost can go for good, or be asked to stay.' },
});
Object.assign(ODDK['o:odddoor'], { clue: 'There is a [door] that knows what one [needs]' }); Object.assign(ODDK['o:oddclock'], { clue: 'There is a [clock] with thirteen [hours]' }); Object.assign(ODDK['o:oddpic'], { clue: 'There is a [picture] that is a day [ahead]' }); Object.assign(ODDK['o:odddraw'], { clue: 'There is a [drawer] that gives as long as it is [given] something' }); Object.assign(ODDK['o:oddchair'], { clue: 'There is a [chair] that holds on to people who [fib]' }); Object.assign(ODDK['o:oddsun'], { clue: 'Somebody has [bottled] a [Sunday]' }); Object.assign(ODDK['o:oddbell'], { clue: 'There is a [bell] that everybody hears, [everybody]' });
