/* ============================================================
   Sweet talk: getting other people to do things, and letting them
   believe that it was their own idea.
   Some wants bring sweets (w.sw), they go into the bag of a person
   (p.sw), and a word in the right ear costs a few of them.
   In rel(q, p): u how often p has asked q for a favour lately
   ============================================================ */
/** how much fits into the bag: [friends or standing, sweets, what one is called] */
const BAG = [[0, 4, 'Mumbler'], [1, 6, 'Good with excuses'], [3, 8, 'Smooth talker'], [6, 10, 'Silver tongue'], [10, 12, 'Sells sand on the beach']];
const bagOf = p => { const n = friendsOf(p).length + (p.job ? p.job.level >> 1 : 0); return BAG.filter(b => n >= b[0]).at(-1); };
const SWEET_WANTS = { friend: 3, party: 3, promo: 3, winover: 3, engage: 3, marry: 4, outing: 2, date: 2, teach: 2, job: 2, steady: 2, birthday: 2, grade: 2, 'soc:sorry': 2, 'soc:letdown': 2, care: 1, meet: 1, earn: 1, skill: 1, newdish: 1, visit: 1, overit: 1, 'soc:chat': 1, 'soc:joke': 1, 'soc:hug': 1, 'soc:ask': 1, 'soc:old': 1, 'soc:flowers': 1, 'do:toys': 1, 'do:chess': 1, 'do:guitar': 1, 'do:tinker': 1, 'do:veg': 1 };
const sweetsOn = w => w.sw ? ` <u class="sw">+${w.sw} 🍬</u>` : '';
function giveSweets(p, n) {
  const was = p.sw || 0; p.sw = clamp(was + n, 0, Math.max(was, bagOf(p)[1])); if (p.sw > was) { float(p, `+${p.sw - was} 🍬`, '#c2476b'); snd('sweets'); } ui('wants');
  if (p.hh && !G.hearts.told && p.sw > 1) { G.hearts.told = 1; note(`${p.first} has a bag of sweets now. Click somebody and choose “Talk into…”`, '🍬', p); }
}
listen('newWant', w => { if (w && SWEET_WANTS[w.k] && chance(.5)) w.sw = SWEET_WANTS[w.k]; });
listen('wantCard', (_, p, w, good) => { if (good && w.sw) giveSweets(p, w.sw); });
listen('fillDefaults', () => { for (const p of G.people) if (p.sw === undefined && !little(p)) p.sw = 3; });
PROPS.sweets = () => [G3(R(.085, .11, .05, 'paper:#f6e3c5', 0, -.03, 0, .012), B(.087, .025, .052, 'paper:#d9486b', 0, .012, 0), S(.017, 'plas:#e8604c', -.02, .085, .005), S(.017, 'plas:#4aa3d8', .016, .09, -.006), S(.016, 'plas:#f5d35e', .002, .083, .016), S(.015, 'plas:#6bbf73', .028, .083, .012)), 'R', [.01, -.09, .05]];

/* ---------- what one can talk somebody into ----------
   $ the price · ok(p, q, r): does it make sense right now? · eager(q, r, p): how gladly q does it, about −.4 to .4
   run(q, r, p): gives the activities, in order · to: it is about a third person r
   yes and no: what the others get to see                                                        */
const actAt = (k, q, f = 1) => L.objs.filter(o => !o.fire && OBJ[o.type].acts?.includes(k) && (!f || !o.broken || k === 'repair') && ACTS[k].ok(q, o)).sort((a, b) => dist(a, q) - dist(b, q));
const chores = q => { const l = actAt('clean', q).filter((o, i, l) => l.findIndex(x => x.x === o.x && x.z === o.z) === i).slice(0, 5).map(o => objAct('clean', o)); return [...l, ...actAt('scrub', q, 0).filter(o => o.dirt > 30).slice(0, 2).map(o => objAct('scrub', o))]; };
const pupil = p => p.age === 'child' || p.age === 'teen', likesHim = (q, r) => (q.rel[r.id]?.d || 0) / 250;
/** the nearest thing that q can do k with, as an order, or nothing */
const doAt = (k, q, auto) => actAt(k, q).slice(0, 1).map(o => objAct(k, o, auto));
/** q sits down with the homework of p */
const ghostwrite = (q, p) => { const o = nearest(q, 'table') || nearest(q, 'computer') || nearest(q, 'bookcase'); return { n: 'Do somebody else’s homework', ic: '✏️', who: p.first, auto: false, save: ['ghostwrite', p.id], gen: function* (a) {
  p._ghost = G.t + 150; if (p._cur?.a.key === 'homework') finish(p, true); const s = o && o.type !== 'computer' && findSeat(a, true); if (s) { if (!(yield* use(a, s.o, s.si))) return; } else if (!o || !(yield* goto(a, cellsAround(o)))) return; yield* wait(a, 38 - a.skills.logic * 2, { pose: a._on ? 'sitread' : 'read', prop: 'book' }); if (!p.hw) return; p.hw = false;
  if (chance(.3 - a.skills.logic * .03)) { p.grade = clamp(p.grade - 8, 0, 100); note(`${a.first} has done the homework of ${p.first}. The teacher asks since when children write “kind regards”`, '✏️', a, 1); } else note(`${a.first} has done the homework of ${p.first}, and was the only one to learn something`, '✏️', a);
} }; };
/** the owner of the homework keeps out of the way meanwhile */
const ownWork = ACTS.homework.auto; ACTS.homework.auto = (p, o) => p._ghost > G.t ? -99 : ownWork(p, o);
RESUME.ghostwrite = (q, i) => { const p = byId(i); return p && ghostwrite(q, p); };
const SWAY = {
  tidy: { n: 'Clean up', ic: '🧹', $: 3, ok: (p, q) => chores(q).length > 0, eager: q => (q.pers.neat - 5) * .07 + (q.hh ? 0 : -.12), run: q => chores(q), yes: [q => `${q} picks up a plate. “It was bothering me anyway”`, q => `${q} is clearing up. Nobody has asked for it, says ${q}`], no: [q => `${q} looks at the mess with interest and leaves it where it is`] },
  fix: { n: 'Repair something', ic: '🔧', $: 3, ok: (p, q) => actAt('repair', q).length > 0, eager: q => q.skills.mechanical * .04 - .12, run: q => doAt('repair', q), yes: [q => `${q} rolls up both sleeves. “Such things are done with feeling”`, q => `${q} wanted to have a look at that anyway, and has already lost a screw`], no: [q => `${q} says that it is not broken, it is resting`] },
  cook: { n: 'Cook for everybody', ic: '🍲', $: 3, ok: (p, q) => actAt('dinner', q).length > 0 && !(G.food?.n > 0), eager: q => q.skills.cooking * .04 - .1 + (q.asp === 'family' ? .15 : 0) - (q.hh ? 0 : .1), run: q => doAt('dinner', q), yes: [q => `${q} suddenly feels like cooking. For everybody. What a coincidence`, q => `${q} ties on an apron. It was entirely ${q}’s own idea, and nobody argues`], no: [q => `${q} is not hungry, and wishes everybody a good appetite`] },
  garden: { n: 'Water the vegetables', ic: '🚿', $: 2, ok: (p, q) => actAt('water', q).length > 0, eager: q => (q.pers.active - 5) * .04, run: q => actAt('water', q).slice(0, 4).map(o => objAct('water', o)), yes: [q => `${q} has discovered a love of carrots and fetches the watering can`], no: [q => `${q} believes that it will rain`] },
  homework: { n: 'Do the homework', ic: '✏️', $: 1, ok: (p, q) => actAt('homework', q).length > 0, eager: (q, r, p) => .1 + (grown(p) ? .1 : 0) - (q.pers.playful - 5) * .05, run: q => doAt('homework', q), yes: [q => `${q} sits down with the homework, quite freely, as ${q} stresses twice`, q => `${q} opens the exercise book. It opens at a drawing of a dragon, but it is open`], no: [q => `${q} would like to know what one needs fractions for. Nobody has an answer`] },
  mine: { n: 'Do my homework', ic: '📓', $: 3, ok: (p, q) => pupil(p) && p.hw && q.hh && !pupil(q), eager: q => -.12 + (q.asp === 'knowledge' ? .2 : 0) + (q.pers.nice - 5) * .03, run: (q, r, p) => [ghostwrite(q, p)], yes: [(q, p) => `${q} only wants to show ${p} how it is done. All of it`], no: [(q, p) => `${q} has been to school already, and once was plenty. ${p} may keep the exercise book`] },
  wash: { n: 'Have a wash', ic: '🚿', $: 1, ok: (p, q) => q.needs.hygiene < 5 && [...actAt('shower', q), ...actAt('bath', q)].some(o => freeSlot(q, o) >= 0), eager: q => (q.pers.neat - 5) * .05 + .1, run: q => { const o = [...actAt('shower', q), ...actAt('bath', q)].find(o => freeSlot(q, o) >= 0); return o ? [objAct(OBJ[o.type].acts.includes('shower') ? 'shower' : 'bath', o)] : []; }, yes: [q => `${q} thinks that a shower would be nice. The whole room agrees`], no: [q => `${q} calls it a personal note and is staying with it`] },
  bed: { n: 'Go to bed', ic: '🛏️', $: 1, ok: (p, q) => q.hh && pupil(q) && !pupil(p) && (hour() > 19.5 || hour() < 4) && q.needs.energy < 60 && bedFor(q), eager: q => .1 - q.needs.energy * .004, run: q => bedFor(q) ? [objAct('sleep', bedFor(q), true)] : [], yes: [q => `${q} is not tired at all and only goes to look at the bed from the inside`], no: [q => `${q} is not tired. ${q} has never been less tired, says ${q}, and yawns`] },
  pizza: { n: 'Order a pizza', ic: '🍕', $: 2, ok: (p, q) => pupil(p) && q.hh && grown(q) && PHONE.pizza.ok(q) && !!nearest(q, 'phone') && !(G.food?.n > 0), eager: q => (q.needs.hunger < 40 ? .2 : 0) + (q.asp === 'pleasure' ? .15 : 0), run: q => [phoneAct('pizza', nearest(q, 'phone'))], yes: [(q, p) => `${q} feels like pizza. ${p} is just as surprised as everybody else`, (q, p) => `${q} has the pizza place on the phone and cannot say how that happened. ${p} looks out of the window`], no: [(q, p) => `${q} tells ${p} that there is pizza at home, if one thinks away the pizza`] },
  play: { n: 'Play with me', ic: '🪶', $: 1, ok: (p, q) => p.age === 'child' && q.hh && !pupil(q), eager: q => .15 + (q.pers.playful - 5) * .05, run: (q, r, p) => [socialAct(chance(.5) ? 'tickle' : 'pillow', p), socialAct('joke', p)], yes: [(q, p) => `${q} drops everything to be silly with ${p}. Somebody had to`, (q, p) => `${q} remembers what floors are for. ${p} has known it all along`], no: [(q, p) => `“In a minute,” says ${q}. ${p} knows how long those minutes are`] },
  park: { n: 'A trip to the park', ic: '🌳', $: 3, ok: (p, q) => pupil(p) && q.hh && grown(q) && !G.out && !G.trip && !G.event && isOpen('park') && hour() < 18 && canGo(q, 'park') && canGo(p, 'park') && !fam().some(o => little(o)), eager: q => (q.pers.active - 5) * .04 + (q.asp === 'family' ? .15 : 0), run: (q, r, p) => { travel('park', [q.id, p.id, ...fam().filter(o => o !== p && o !== q && o.age === 'child' && canGo(o, 'park')).map(o => o.id)], [], null); return []; }, yes: [(q, p) => `${q} needs some fresh air, and ${p} happens to have shoes on already`], no: [(q, p) => `${q} shows ${p} the tree in front of the window. That is also nature`] },
  chat: { n: 'Have a chat with…', ic: '💬', $: 1, to: 1, ok: (p, q, r) => !isMad(q, r), eager: (q, r) => .15 + (q.pers.outgoing - 5) * .04 + likesHim(q, r), run: (q, r) => [socialAct('chat', r)], yes: [(q, p, r) => `${q} goes over to ${r}. They had been meaning to talk for ages`, (q, p, r) => `${q} remembers that ${r} exists, and that this is rather nice`], no: [(q, p, r) => `${q} waves to ${r} from a safe distance. That has to do`] },
  peace: { n: 'Make up with…', ic: '🕊️', $: 2, to: 1, ok: (p, q, r) => Math.min(q.rel[r.id]?.d ?? 0, r.rel[q.id]?.d ?? 0) < -5 || isMad(q, r) || isMad(r, q), eager: (q, r) => (q.pers.nice - 5) * .07 - (isMad(q, r) ? .3 : 0), run: (q, r) => [socialAct('sorry', r)], yes: [(q, p, r) => `${q} would like to forgive ${r} now, before it turns into work`], no: [(q, p, r) => `${q} will talk to ${r} as soon as ${r} has thought about it. For ten years or so`] },
  flirt: { n: 'Flirt with…', ic: '😉', $: 2, to: 1, ok: (p, q, r) => grown(p) && canRomance(q, r), eager: (q, r) => fancy(q, r) * .3 + (q.rel[r.id]?.c ? .3 : 0) + (q.asp === 'romance' ? .15 : 0) - (partnerOf(q) && partnerOf(q) !== r ? .45 : 0), run: (q, r) => [socialAct('flirt', r)], yes: [(q, p, r) => `${q} has just noticed what nice ears ${r} has`], no: [(q, p, r) => `${q} looks at ${r}, thinks about it honestly, and gets something to drink`] },
  prank: { n: 'Play a prank on…', ic: '🎭', $: 2, to: 1, ok: () => true, eager: (q, r) => (q.pers.playful - 5) * .08 - (q.pers.nice - 5) * .03, run: (q, r) => [socialAct('prank', r)], yes: [(q, p, r) => `${q} has had a very good idea, and ${r} is part of it`, (q, p, r) => `${q} whistles and looks at the ceiling. ${r} suspects nothing yet`], no: [(q, p, r) => `${q} is too old for pranks. ${r} will never know how close it was`] },
  quarrel: { n: 'Start a quarrel with…', ic: '😤', $: 3, to: 1, ok: () => true, eager: (q, r) => -.1 - (q.pers.nice - 5) * .06 - likesHim(q, r) * 1.6, run: (q, r) => [socialAct('argue', r)], yes: [(q, p, r) => `${q} has been wanting to tell ${r} something for a long time, since just now`], no: [(q, p, r) => `${q} does not see what is wrong with ${r}. ${p} may explain it to somebody else`] },
};
function bedFor(q) { const o = L.objs.find(o => o.id === q.bed), l = o && freeSlot(q, o) >= 0 ? [o] : L.objs.filter(o => (isA(o, 'bed1') || isA(o, 'bed2')) && freeSlot(q, o) >= 0 && !G.people.some(p => p !== q && p.bed === o.id)); return l[0]; }
/** whom could q be sent to? */
const about = (p, q) => present().filter(r => r !== p && r !== q && big(r) && !r.svc && !r.ghost && !asleep(r) && (r.hh || r.visit || G.out));
const swayOk = (p, q, k, r) => { const S = SWAY[k]; try { return !!S.ok(p, q, r); } catch (e) { return false; } };
/** will q do it? Feelings, character and a good reason count, and how often p has asked lately */
function swayOdds(p, q, k, r) {
  if (isMad(q, p)) return .03; const Q = rel(q, p); return clamp(.5 + Q.d * .003 + Q.l * .002 + (Q.c ? .15 : 0) + p.skills.charisma * .03 + (q.pers.nice - 5) * .03 + SWAY[k].eager(q, r, p) + (pupil(p) && q.id !== p.id && p.parents.includes(q.id) ? .1 : 0) - (Q.u || 0) * .12, .04, .97);
}
const swayAct = (p, q, k, r, auto) => ({ n: 'Talk into something', ic: '🍬', who: q.first, key: 'sway', auto: !!auto, save: ['sway', q.id, k, r?.id || 0], gen: function* (a) {
  const S = SWAY[k], cost = S.$; let v = null; if (!swayOk(a, q, k, r) || r?.away) { bubble(a, '🤷'); return; } if ((a.sw || 0) < cost) { note(`${a.first} has too few sweets for that. It takes ${cost} 🍬`, '🍬', a); return; }
  yield* withPerson(a, q, function* () {
    let n = 0; pose(a, a._on ? 'sittalk' : 'talk', 'sweets'); reactPose(q, 'listen'); snd('sweets', a); yield* wait(a, 9, { tick: dt => { if ((n -= dt) < 0) { n = 2.6; const x = chance(.7) ? a : q; bubble(x, x === a ? pick(['🍬', S.ic, '😇']) : pick(['🤔', '🙂', S.ic])); babble(x, 'soft'); } } });
    v = chance(swayOdds(a, q, k, r)); reactPose(q, v ? 'talk' : 'idle'); bubble(q, v ? pick(['😃', '💡', '👍']) : pick(['🙅', '😏', '🤨'])); if (!v) snd('no', q); yield* wait(a, 3);
  }); if (v === null || r?.away) return; if (v && (offNow(q) || !swayOk(a, q, k, r))) { bubble(q, '🤷'); return; } const Q = rel(q, a), said = pick(v ? S.yes : S.no)(q.first, a.first, r?.first), pay1 = v ? cost : 1; a.sw = Math.max(0, a.sw - pay1); float(a, `−${pay1} 🍬`, '#c2476b'); ui('wants'); a.needs.social = clamp(a.needs.social + 6);
  if (!v) { note(said, '🍬', q); if (Q.u > 1) hurt(q, a, -4, -1); return; }
  const l = SWAY[k].run(q, r, a).filter(Boolean); if (q._cur && !q._cur.a.lock) finish(q, true); for (const x of l.reverse()) { if (q._q.length > 6) q._q.pop(); enqueue(q, x, true); } note(said, S.ic, q); bump(a, 'sway'); ev(a, 'sway', q.id);
  Q.u = (Q.u || 0) + 1; if (Q.u > 2.5) { hurt(q, a, -9 - Q.u, -3); bubble(q, '🤨'); if (Q.ut !== day()) { Q.ut = day(); note(`${q.first} has begun to count: ${a.first} only ever comes over with an idea`, '🤨', q, 1); recall(q, '🤨', `Noticed that ${a.first} always wants something`, 0); if (Q.u > 4 && q.pers.nice < 7) fury(q, a, 8); } }
} });
RESUME.sway = (p, i, k, j) => { const q = byId(i), r = j ? byId(j) : null; return q && !q.away && SWAY[k] && (!SWAY[k].to || r && !r.away) ? swayAct(p, q, k, r) : null; };
/** the branch in the menu on another person: only what makes sense now, with its price */
function swayMenu(p, q) {
  if (little(p) || !big(q) || p.away || asleep(q)) return []; const have = p.sw || 0, it = (k, r) => { const S = SWAY[k]; return { n: `${r ? r.first : S.n} (${S.$} 🍬)`, ic: r ? S.ic : have < S.$ ? '🔒' : S.ic, f: () => { if (have < S.$) { snd('deny'); note(`${p.first} has ${have} of ${S.$} sweets for that. Wishes with a 🍬 bring some`, '🍬', p); return; } order(swayAct(p, q, k, r)); } }; };
  const l = []; for (const k in SWAY) { if (!SWAY[k].to) { if (swayOk(p, q, k)) l.push(it(k)); continue; } const w = about(p, q).filter(r => swayOk(p, q, k, r)); if (w.length) l.push({ n: SWAY[k].n, ic: SWAY[k].ic, sub: w.slice(0, 12).map(r => it(k, r)) }); }
  return l.length ? [{ n: `Talk into… (${have} 🍬)`, ic: '🍬', sub: l }] : [];
}
/** what somebody would talk somebody else into without being told, by character: [weight, q, k, r] */
function scheme(p) {
  const l = [], have = p.sw || 0; for (const q of about(p, p)) {
    if (q._hold || q._busySoc || q._q.length || q._cur && !q._cur.a.auto || isMad(p, q) || !p.rel[q.id]?.met || q.hh && q.id === G.sel) continue; const put = (k, w, r) => { if (w > 0 && have >= SWAY[k].$ && swayOk(p, q, k, r) && swayOdds(p, q, k, r) > .4) l.push([w * rnd(.5, 1), q, k, r]); };
    if (pupil(p)) { put('pizza', 3); put('play', p.age === 'child' ? 3 : 0); put('mine', p.pers.active < 6 ? 2 : .5); } if (p.hh && !pupil(p)) { put('homework', 3); put('tidy', p.pers.neat > 6 ? 3 : p.pers.active < 4 ? 2 : 0); put('fix', p.skills.mechanical < 2 ? 2 : 0); put('cook', p.needs.hunger < 20 && p.pers.active < 6 ? 2 : 0); }
    for (const r of about(p, q)) { if (p.pers.nice > 6) put('peace', 3, r); if (p.pers.playful > 7) put('prank', 1.5, r); if (p.pers.outgoing > 6 && !partnerOf(q) && !partnerOf(r) && fancy(q, r) > .2) put('flirt', 1.5, r); if (p.pers.nice < 3 && rel(p, r).d < -20) put('quarrel', 2, r); }
  } return l.sort((a, b) => b[0] - a[0])[0];
}
/** once an hour: rarely, and never behind anybody's back, somebody tries it without being asked */
listen('hourly', (_, H) => {
  if (!G.opts.will || G.trip || G.event || H < 9 || H > 21 || G.hearts.day.sway === day() || !chance(.14)) return;
  for (const p of about({}, {}).sort(() => rnd() - .5)) { if (p._cur && !p._cur.a.auto || p._q.length || p._hold || p.id === G.sel && speed < 2) continue; const s = scheme(p); if (!s) continue; const [, q, k, r] = s; G.hearts.day.sway = day(); if (p._cur) finish(p, true); enqueue(p, swayAct(p, q, k, r, true)); bubble(p, '🍬'); return; }
});
/** the bag next to the jar: as many sweets as one has, and room for more */
function sweetBag(p) {
  const [, max, name] = bagOf(p), n = p.sw || 0, C = ['#e8604c', '#4aa3d8', '#f2b134', '#6bbf73', '#b06ac0', '#ef8a4c'], dot = Array.from({ length: max }, (_, i) => `<circle cx="${9 + i % 4 * 9.2 + (i >> 2) % 2 * 1.5}" cy="${39 - (i >> 2) * 8.6}" r="4.1" fill="${i < n ? C[(i * 5) % 6] : 'none'}" stroke="${i < n ? '#fff' : '#cdbb9a'}" stroke-width="1.2"${i < n ? '' : ' stroke-dasharray="2 2"'}/>`).join('');
  const e = el('div', 'bag', `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 8l4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4 4 4 4-4v36q0 3-3 3H7q-3 0-3-3z" fill="#fff6e3" stroke="#d9486b" stroke-width="2" stroke-linejoin="round"/>${dot}</svg><div><b>${n}/${max}</b><small>${name}</small></div>`); e.title = 'Sweet talk: pay with sweets to talk other people into things. Click somebody and choose “Talk into…”. Wishes with a 🍬 bring more, friends and a good job make the bag bigger'; return e;
}
WANTS.push(['sway', () => 'Talk somebody into something', '🍬', 700, { popularity: 3, fortune: 2, growup: 2, pleasure: 1, romance: 1 }, p => (p.sw || 0) > 2 ? [null] : []]);
