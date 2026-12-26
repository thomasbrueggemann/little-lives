/* ============================================================
   Aspiration with consequences: a mood nothing can spoil at the very top,
   odd habits in the red and a breakdown at the very bottom, birthdays that
   leave a mark, rewards that turn on the unhappy, and wants that listen to
   what just happened.
   ============================================================ */
/** 4 platinum, 3 gold, 2 green, 1 just below zero, 0 red, −1 the end of the rope */
const aspLv = s => s >= 75 ? 4 : s >= 30 ? 3 : s >= 0 ? 2 : s >= -20 ? 1 : s > -85 ? 0 : -1, inRed = p => p.aspS < -20;
/** what the bar loses in a minute: more the higher it stands, nothing in a dream */
const aspDrain = p => asleep(p) ? 0 : p.aspS >= 75 ? .03 : p.aspS >= 30 ? .02 : p.aspS < -20 ? -.008 : Math.sign(p.aspS) * .012;

/* ---------- in the red: [name in the queue, icon, what the family sees, pose, prop, thoughts, where] ---------- */
const ODD = {
  family: ['Sing a cushion to sleep', '🛋️', p => `${p.first} is singing a cushion to sleep`, 'sing', 'pillow', ['🎶', '💤', '🤱']],
  romance: ['Flirt with the mailbox', '📮', p => `${p.first} is flirting with the mailbox`, 'flirt', 'rose', ['😉', '💘', '📮'], 'mailbox'],
  fortune: ['Sell old teabags', '🫖', p => `${p.first} is selling old teabags by the street`, 'wave', 'cup', ['🫖', '💵', '🪙'], 'street'],
  knowledge: ['Lecture the fridge', '🧊', p => `${p.first} is explaining the universe to the fridge`, 'speech', null, ['🪐', '🧮', '❄️'], 'fridge'],
  popularity: ['Chat with nobody', '🫥', p => `${p.first} is having a lively chat with nobody`, 'talk', null, ['😂', '🫥', '👋']],
  pleasure: ['Dance with a saucepan', '🍳', p => `${p.first} is dancing with a saucepan`, 'dance', 'pan', ['🍳', '💃', '🎵']],
  growup: ['Sulk', '😾', p => `${p.first} is sulking, and wants everybody to know`, 'argue', null, ['😾', '🙄', '🗯️']],
};
/** what free will does with somebody unhappy, now and then */
function oddAct(p) {
  const alone = p.needs.social < -80; if (!(inRed(p) || alone) || p.brk || G.out || p._odd > G.t - 150 || hour() < 7 || hour() > 22 || Math.min(p.needs.bladder, p.needs.hunger, p.needs.energy) < -45 || chance(.4)) return null; p._odd = G.t;
  const [n, ic, say, ps, prop, b, at] = alone ? ODD.popularity : ODD[p.asp] || ODD.growup; return { n, ic, key: 'odd', auto: true, gen: function* (a) {
    const o = at && L.objs.find(o => isA(o, at)), g = at === 'street' ? [[CURB[0] - 2, LD - 1], [CURB[0] + 2, LD - 1]] : o ? cellsAround(o) : null; if (g && !(yield* goto(a, g))) return; if (o) { const [x, z] = center(o); a.face = angTo(a, x, z); } else if (at) a.face = 0;
    if (!(a._oddD > day() - 4)) { a._oddD = day(); note(say(a), ic, a, 1); } for (const q of present()) if (q !== a && big(q) && !asleep(q) && dist(q, a) < 6 && roomAt(q.x, q.z) === roomAt(a.x, a.z)) bubble(q, pick(['😳', '🤨', '😬']));
    yield* wait(a, 24, { pose: ps, prop, r: { fun: .5, social: alone ? 1.2 : .3 }, tick: dt => { if (chance(dt * .25)) bubble(a, pick(b)); } }); if (at === 'street') pay(irnd(1, 4));
  } };
}

/* ---------- the end of the rope: nobody can give orders until somebody has listened ---------- */
const unravel = () => ({ n: 'Fall apart', ic: '🌀', key: 'odd', lock: 1, auto: false, gen: function* (a) {
  while (a.brk) {
    if (chance(.4)) { const x = Math.floor(a.x) + irnd(-3, 3), z = Math.floor(a.z) + irnd(-3, 3); if (walkable(x, z) && roomAt(x, z) === roomAt(a.x, a.z)) yield* goto(a, [[x, z]], 1); }
    yield* wait(a, rnd(4, 8), { pose: pick(['flail', 'cry', 'laugh', 'dance', 'argue', 'cry']), tick: dt => { if (chance(dt * .3)) bubble(a, pick(['🌀', '🥕', '🧦', '🎺', '🫠', '😵‍💫'])); }, until: () => !a.brk });
  }
} });
function mend(p) { p.brk = null; p.aspS = -45; for (const n of ['fun', 'social', 'comfort', 'energy']) p.needs[n] = Math.max(p.needs[n], 20); remember(p, '🛋️', 'Fell apart, and was put back together', 0); note(`${p.first} is not well yet, but well enough`, '🛋️', p); }
SVC.calm = {
  n: 'the listener', names: ['Dr. Solveig', 'Dr. Horace'], look: { top: 'jacket', topc: 7, bottom: 'trousers', botc: 6, glasses: 1 }, quiet: 1, max: 160,
  start: (q, c) => { const p = byId(c.d.p); if (!p || p.away) return; const s = findNearCell(p); q.x = s[0] + .5; q.z = s[1] + .5; q._v = null; burst(q.x, 1, q.z, 70, ['#c9b8ff', '#ffffff', '#8fe0c0'], { v: 1.2, up: 1.6, glow: 1.8 }); snd('want'); note(`${q.first} appears out of thin air, with a notebook and a flask of tea`, '🛋️', q); },
  task: (q, c) => { const p = byId(c.d.p); if (!p?.brk || p.away || (c.d.n = (c.d.n || 0) + 1) > 4) return; return { n: 'Listen', ic: '🛋️', gen: function* (h) {
    yield* withPerson(h, p, function* () { reactPose(p, 'cry'); yield* wait(h, 12, { pose: 'listen', tick: dt => { if (chance(dt * .3)) bubble(p, pick(['🌀', '😭', '🥕'])); } }); reactPose(p, 'listen'); yield* wait(h, 12, { pose: 'talk', tick: dt => { if (chance(dt * .3)) bubble(h, pick(['🫖', '🌱', '🕊️', '☀️'])); } }); reactPose(p, 'talk'); yield* wait(h, 4, { pose: 'listen' }); mend(p); });
  } }; },
  bye: q => { burst(q.x, 1, q.z, 70, ['#c9b8ff', '#ffffff', '#8fe0c0'], { v: 1.2, up: 1.6, glow: 1.8 }); q.away = { k: 'off' }; },
};

/** once a minute, for everybody at home */
function moodRules(p) {
  if (!big(p) || p.away || p._dying) return; const v = aspLv(p.aspS), was = p._lv; p._lv = v;
  if (v === 4 && chance(.12)) burst(p.x, 1.6, p.z, 3, ['#dff6ff', '#ffffff', '#7fc9dd'], { v: .3, up: .5, g: -.1, glow: 2 });
  if (was !== undefined && v !== was) { if (v === 4 && p._top !== day()) { p._top = day(); note(`${p.first} is on top of the world. Nothing can spoil this mood now`, '🌟', p); } if (v < 1 && was > 0 && p._low !== day()) { p._low = day(); note(`${p.first} is in the red. A wish come true would help, and soon`, '🥀', p, 1); } }
  if (G.out || G.trip) return;
  if (v < 0 && !p.brk && grown(p) && !asleep(p) && !p._hold && !p._busySoc && !p._rush && !p.preg && !fam().some(q => q.brk)) { p.brk = { t: G.t }; stopAll(p); note(`${p.first} has had enough. Of everything`, '🌀', p, 1); snd('bad'); }
  if (!p.brk) return; if (G.t - p.brk.t > 420) return mend(p); if (!p._cur?.a.lock && !p._hold && p._cur?.a.key !== 'faint') { stopAll(p); enqueue(p, unravel()); } if (!p.brk.c && G.t - p.brk.t > 25 && call('calm', 2, { p: p.id })) p.brk.c = 1;
}

/* ---------- birthdays: 1 went well, −1 went badly, 0 nothing special ---------- */
const LESSONS = ['talks', 'walks', 'potty'];
function fareWell(p) {
  if (p.age === 'baby') { const m = Math.min(p.needs.hunger, p.needs.hygiene, p.needs.social); return m < -60 ? -1 : m > -25 ? 1 : 0; }
  if (p.age === 'toddler') { const n = LESSONS.filter(k => p[k]).length; return n > 2 ? 1 : n ? 0 : -1; }
  const s = p.aspS + (schoolAge(p) ? (p.grade >= 75 ? 15 : p.grade < 35 ? -25 : 0) : 0); return s >= 25 ? 1 : s < -10 ? -1 : 0;
}
/** what a birthday leaves behind; was = the age before */
function aged(p, was, w) {
  if (was === 'toddler') { for (const [k, s] of [['talks', 'charisma'], ['walks', 'body'], ['potty', 'cleaning']]) if (p[k]) p.skills[s] = Math.max(p.skills[s], 1); else p.grade = Math.max(40, (p.grade ?? 70) - 9); }
  if (w > 0) { p.well = (p.well || 0) + 1; if (big(p)) p.aspS = Math.max(p.aspS, 45); if (was === 'child' || was === 'teen') { const s = Object.keys(SKILLS).sort((a, b) => p.skills[b] - p.skills[a])[0]; p.skills[s] = Math.min(10, p.skills[s] + 1); } }
  if (w < 0) { p.well = (p.well || 0) - 1; if (big(p)) p.aspS = clamp(p.aspS - 15); if (p.age !== 'elder' && p.age !== 'toddler') Object.assign(p.look, { hair: p.g === 'f' ? 'curly' : 'spiky', top: 'polo', topc: 5, topd: 2, topc2: 0, bottom: 'shorts', botc: 3, shoe: 1 }); }
  if (p.age === 'elder') { p.life = Math.round(clamp(rnd(-2, 5) + [0, 0, 3, 7, 10][Math.max(0, aspLv(p.aspS))] - (inRed(p) ? 2 : 0) + (p.well || 0), -4, 18)); p.span = 1; } // a happy life is a long one
  for (const i of p.parents) { const q = byId(i); if (!q?.hh) continue; if (w < 0) { ev(q, 'badbirthday', p.id); q.aspS = clamp(q.aspS - 8); } else if (w > 0) q.aspS = clamp(q.aspS + 8); }
}

/* ---------- rewards can tell how somebody feels ---------- */
const backfires = p => p.hh && chance(inRed(p) ? .75 : p.aspS < 0 ? .2 : 0);
const BACKFIRE = {
  harvest(p) { const v = irnd(90, 240); G.bill = (G.bill || 0) + v; G.billDay = G.billDay ?? day(); note(`The tree felt how ${p.first} is doing. It only grew bills: ${money(v)}`, '🥀', p, 1); },
  elixir(p) { p.days += 3; burst(p.x, 1.2, p.z, 30, ['#777777', '#b8a8c8'], { v: .6, up: .8 }); note(`That went down the wrong way. ${p.first} feels three days older`, '🧪', p, 1); },
  recharge(p) { for (const n in NEEDS) if (n !== 'room') p.needs[n] = Math.min(p.needs[n], irnd(-60, -35)); note(`The machine ran backwards. ${p.first} is completely drained`, '⚡', p, 1); },
  think(p) { const s = Object.keys(SKILLS).sort((a, b) => p.skills[b] - p.skills[a])[0]; p.skills[s] = Math.max(0, p.skills[s] - 1); note(`The cap was hungry. ${p.first} forgot some ${SKILLS[s]}`, '🎓', p, 1); },
};
function backfire(p, k) { BACKFIRE[k](p); snd('bad'); bubble(p, '😨'); ui('all'); }

/* ---------- wants listen: to the character, to who is around and to what just happened ---------- */
const SUITS = { 'do:dance': ['active', 1], 'do:tv': ['active', -1], 'do:bath': ['active', -1], 'do:nap': ['active', -1], 'do:fish': ['active', -1], 'soc:joke': ['playful', 1], 'do:game': ['playful', 1], 'do:pinball': ['playful', 1], 'do:read': ['playful', -1], 'do:chess': ['playful', -1], party: ['outgoing', 1], meet: ['outgoing', 1], friend: ['outgoing', 1], 'soc:chat': ['outgoing', 1], outing: ['outgoing', 1], 'soc:hug': ['nice', 1], care: ['nice', 1], 'soc:flowers': ['nice', 1], 'soc:sorry': ['nice', 1], 'soc:argue': ['nice', -1], 'soc:prank': ['nice', -1] };
/** event: { want: how much more likely for a day } */
const STIRS = {
  fired: { job: 5 }, demoted: { promo: 3 }, badgrade: { grade: 4 }, promo: { earn: 2, party: 2 }, fight: { 'soc:argue': 3, 'soc:sorry': 3 }, lostfriend: { 'soc:sorry': 4, friend: 2 }, cheated: { 'soc:argue': 9 }, breakup: { meet: 3, 'do:dance': 2, 'do:bath': 2 }, died: { 'soc:hug': 4 }, fire: { newdish: .2 },
  meet: { friend: 3 }, crush: { love: 5, 'soc:kiss': 3, date: 3 }, love: { steady: 3, 'soc:kiss': 2 }, steady: { engage: 4, love: 2 }, engage: { marry: 5 }, marry: { baby: 4 }, baby: { care: 4 }, teach: { teach: 3 }, party: { party: .3 }, visit: { visit: .4 }, burgled: { 'buy:tech': 3 },
};
/** wishes for some other day and wishes for a trip into town: at most about one of each among the four, and few of them for somebody who has just moved in */
const WANTFAR = {}; for (const k of ['feast', 'holiday', 'worth', 'pooldug', 'buy:car', 'carreborn', 'promo', 'earn', 'birthday', 'growwell', 'degree', 'goodshop', 'wincon', 'private', 'do:pumpfeed', 'do:hike', 'do:bustour', 'do:hidein']) WANTFAR[k] = 2; for (const k of 'visit do:fish do:slide do:badge do:film do:perform do:row do:twtales do:wheel2 do:twtoss do:suitcase do:twkite do:karaoke do:dine do:fitting'.split(' ')) WANTFAR[k] = 1;
function wantPull(p, k, a) {
  let m = 1; const s = SUITS[k], far = WANTFAR[k]; if (far) { if (p.wants.some(w => WANTFAR[w.k] === far)) m *= .12; if (day() < 2 && !p.wantsDone) m *= far > 1 ? .1 : .85; } if (s) m *= 1 + (p.pers[s[0]] - 5) * .13 * s[1]; for (const e in p.hot) if (STIRS[e]?.[k] && G.t - p.hot[e] < 1440) m *= STIRS[e][k];
  if (k === 'soc:argue' && isMad(p, byId(a))) m *= 5; return m;
}
/** who a want is about: rather somebody close by, or close to the heart */
const likely = (p, l) => typeof l[0] !== 'number' ? pick(l) : l.map(i => { const q = byId(i), R = p.rel[i]; return [rnd() * (q && !q.away && !p.away ? roomAt(q.x, q.z) === roomAt(p.x, p.z) ? 3 : 2 : 1) * (R?.c ? 1.6 : 1), i]; }).sort((x, y) => y[0] - x[0])[0][1];
/** fears look at where it could go wrong */
const DREAD = {
  fired: p => p.job && p.job.perf < -20 ? 4 : 1, missed: p => p.job && p.job.perf < 0 ? 2 : 1, badgrade: p => p.grade < 60 ? 3 : 1, breakup: p => { const q = partnerOf(p); return q && rel(p, q).d < 30 ? 4 : 1; }, fire: p => p.skills.cooking < 2 ? 2 : 1, accident: p => p.needs.bladder < 0 ? 2 : .7, faint: p => p.needs.energy < 0 ? 2 : .7, reject: p => p.asp === 'romance' ? 2.5 : .8,
  died: () => fam().some(q => q.age === 'elder' && q.days > 8) ? 3 : .6, repo: () => G.billDay != null && day() - G.billDay > 1 ? 4 : .5, taken: () => fam().some(q => q.negl > 60) ? 5 : .4, badbirthday: () => fam().some(q => !grown(q) && fareWell(q) < 0) ? 4 : .7, cheated: p => p.asp === 'romance' || p.pers.nice < 4 ? 1.6 : 1, fight: p => p.pers.nice > 6 ? 1.6 : 1, lostfriend: p => p.asp === 'popularity' ? 2 : 1,
};
/** back from work or school some wants are different; the locked one stays */
function freshWants(p) { const l = p.wants.filter(w => !w.lock).slice(0, 2); if (!l.length) return; p.wants = p.wants.filter(w => !l.includes(w)); while (p.wants.length < 4) { const w = newWant(p); if (!w) break; p.wants.push(w); } ui('wants'); }
WANTS.push(
  ['crush', () => 'Fall for somebody', '😍', 1000, { romance: 5, pleasure: 1, popularity: 1 }, p => grown(p) && !partnerOf(p) && !Object.values(p.rel).some(R => R.c) ? [null] : []],
  ['love', q => `Fall in love with ${q}`, '❤️', 2500, { romance: 5, family: 3, pleasure: 1 }, p => names(others(p, q => rel(p, q).c === 1 && (!partnerOf(p) || partnerOf(p) === q)))],
  ['soc:argue', q => `Have it out with ${q}`, '😤', 500, { popularity: .6, romance: .6 }, p => names(others(p, q => isMad(p, q) || rel(p, q).d < -25))],
  ['soc:sorry', q => `Make up with ${q}`, '🕊️', 900, { family: 3, popularity: 3, growup: 2 }, p => names(others(p, q => Math.min(rel(p, q).d, rel(q, p).d) < -5 && !isMad(p, q)))],
  ['teach', q => `Teach ${q} something`, '👣', 900, { family: 5, knowledge: 1.5 }, p => grown(p) ? names(fam().filter(q => q.age === 'toddler' && LESSONS.some(k => !q[k]))) : []],
  ['growwell', () => 'Grow up well', '🌟', 1500, { growup: 5, knowledge: 1 }, p => p.age !== 'elder' && G.opts.aging && STAGE[p.age].days - p.days < 3 ? [null] : []],
);
FEARS.push(
  ['badbirthday', q => `${q} growing up badly`, '🎂', 2000, p => names(kidsOf(p).filter(k => k.hh && !grown(k)))],
  ['cheated', q => `${q} kissing somebody else`, '💔', 3000, p => { const q = partnerOf(p); return q ? [q.id] : []; }],
);

/* ---------- a day off: four days of work earn one ---------- */
/** the next day with work ahead */
function nextShift(p) { const off = jobOff(p); if (workday(p) && p.jDay !== day() && hour() < jobH(p)[0] - .8) return day(); for (let i = 1; i < 8; i++) if (!off.includes((weekday() + i) % 7)) return day() + i; return -1; }
PHONE.dayoff = { n: 'Take a day off', nm: p => `Take a day off (${Math.floor((p || selP())?.vac || 0)} left)`, ic: '🏖️', ok: p => !!p.job && !onLeave(p) && (p.vac || 0) >= 1 && p.offD !== nextShift(p), f: p => { const d = nextShift(p); if (d < 0) return; p.vac--; p.offD = p.offV = d; note(`${p.first} takes ${DAYS[(d + 5) % 7]} off, on full pay`, '🏖️', p); } };
/** away on a holiday every working day costs one of these days (offV: the one already taken by telephone). Whoever has none left is not paid */
function holidayPaid(p) { const H = G.out?.hol; if (!H || p.away || p.offV === day() || jobOff(p).includes(weekday())) return true; if ((p.vac || 0) >= 1) { p.vac--; return true; } if (!H.bare) { H.bare = 1; note(`${p.first} has no days off left. This one is not paid`, '🏖️', p); } return false; }
