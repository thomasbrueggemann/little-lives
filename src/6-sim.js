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
const isWinter = () => seasonNow() === 'winter';
const full = p => p.first + ' ' + p.last;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const they = p => p.g === 'f' ? 'she' : 'he', them = p => p.g === 'f' ? 'her' : 'him', their = p => p.g === 'f' ? 'her' : 'his';
const asleep = p => p._pose === 'sleep';
/** the neighbours: not in the household, not at work here, not a ghost */
const towns = () => G.people.filter(p => !p.hh && !p.svc && !p.ghost), atHome = q => q.away?.k === 'off';
const isA = (o, t) => o.type === t || OBJ[o.type].as === t, Qo = o => (OBJ[o.type].q || 1) * (o.wear > 50 ? 1.3 - o.wear * .006 : 1);
const homeLot = () => G.out ? G.out.lot : L;
/** the name of a thing inside a sentence */
const thing = t => { const n = OBJ[t].n.replace(/^(?:An?|The) /, '').replace(/^(\w+) the (\w+)$/, '$2 $1').replace(/^Something (.+)/, '$1 thing'); return OBJ[t].pn && n === OBJ[t].n || /^(Sunday|Swiss) /.test(n) ? n : n[0].toLowerCase() + n.slice(1); }; // "The hole is in the way", not "The a hole" or "The Kevin the gnome"
/** the sofa is, the slalom poles are */
const several = t => / and |[^su’]s$/.test(OBJ[t].n.split(/ (?:of|with|on|in|for|by|that) /)[0]);
const thingInWay = t => several(t) ? `The ${thing(t)} are in the way` : `The ${thing(t)} is in the way`;
/** a living person, or what the family tree remembers of one */
const info = id => byId(id) || G.tree[id], bump = (p, k, n = 1) => p.st[k] = (p.st[k] || 0) + n;

/* ---------- people ---------- */
function randomLook(g, age) {
  const old = age === 'elder';
  return { skin: irnd(0, 6), hair: pick(g === 'f' ? ['bob', 'long', 'ponytail', 'bun', 'braids', 'curly', 'short'] : ['short', 'crop', 'spiky', 'curly', 'short', 'long']), hairc: old ? 7 : irnd(0, 6), eyes: irnd(0, 5), top: pick(g === 'f' ? ['tee', 'long sleeve', 'hoodie', 'dress'] : ['tee', 'long sleeve', 'hoodie']), topc: irnd(0, 9), bottom: pick(g === 'f' ? BOTTOMS.filter(n => !BOTTOMS2[n]?.hid && forAge(n, age)) : ['trousers', 'shorts']), botc: pick([4, 6, 9, 10, 11]), shoe: pick([0, 9, 10, 11]), fw: rnd(), jaw: g === 'f' ? rnd(.6) : rnd(.35, 1), nose: rnd(), glasses: chance(.15) };
}
const newName = g => { const used = new Set(G.people.map(p => p.first)), l = NAMES[g].filter(n => !used.has(n)); return pick(l.length ? l : NAMES[g]); };
function mkPerson(o) {
  const g = o.g || pick(['f', 'm']), age = o.age || 'adult', pers = {};
  Object.keys(TRAITS).forEach((k, i) => pers[k] = o.pers ? (Array.isArray(o.pers) ? o.pers[i] : o.pers[k]) : irnd(2, 8));
  const [i1, i2, i3, i4] = Object.keys(TOPICS).sort(() => Math.random() - .5); const lk = Object.keys(LIKES).sort(() => Math.random() - .5), skills = {}; Object.keys(SKILLS).forEach(s => skills[s] = o.skills?.[s] ?? (o.hh ? 0 : age === 'child' ? irnd(0, 2) : irnd(0, 5)));
  const needs = {}; Object.keys(NEEDS).forEach(n => needs[n] = irnd(35, 75));
  return { id: G.nid++, first: o.first || newName(g), last: o.last || pick(LASTS), g, age, days: o.days || 0, hh: !!o.hh, look: fullLook(o.look ? { ...randomLook(g, age), ...o.look } : moreLook(randomLook(g, age), g, age)), pers, asp: o.asp || (age === 'child' || little({ age }) ? 'growup' : pick(['family', 'romance', 'fortune', 'knowledge', 'popularity', 'pleasure'])), likes: o.likes || [lk[0], lk[1]], dislike: o.dislike || lk[2], needs, skills, rel: {}, job: null, grade: 70, wants: [], fears: [], aspS: 20, aspPts: 0, wantsDone: 0, mem: [], kissed: [], parents: o.parents || [], bio: o.bio || '', x: 13, z: LD + 1, face: 0, away: null, life: irnd(0, 8), hid: o.hid ?? (o.hh ? G.home || 1 : 0), int: [i1, i2, i3], ugh: i4, lw: irnd(0, 2), st: {}, wed: [], born: day() - (o.days || 0) };
}
function initRun(p) { p._q = []; p._cur = null; p._pose = 'idle'; p._y = 0; p._idle = 0; p._bad = {}; p._f = p.face || 0; p._on = p._hold = p._to = p._st = p._seat = p._use = null; p._mood = 50; p._carried = p._carry = null; p._hidden = false; p._busySoc = p._rush = p._dying = 0; }
/** takes a body off the stage and frees what only it used; shared shapes stay in the cache */
function dropRig(r) { if (!r) return; peopleG.remove(r.g); const keep = new Set(Object.values(geoCache).flat()); r.g.traverse(o => { o.skeleton?.dispose(); o.userData.own?.dispose(); if (o.geometry && !keep.has(o.geometry)) o.geometry.dispose(); }); }
/** soon: bones at once, and the tailor (sewNew) makes the shapes one by one in the next pictures; nobody is seen half finished */
function freshRig(p, soon) { dropRig(p._r); p._wear = p._sew = p._turn = null; /* an outfit being sewn or put on belongs to the old body */ rough = soon ? 1 : 0; try { p._r = buildRig(p.look, p.age, p.g); if (rough > 1) { p._r.raw = 1; p._r.body.visible = false; } } finally { rough = 0; } p._r.elder = p.age === 'elder'; p._r.phase = 0; peopleG.add(p._r.g); const k = JSON.stringify([p.look, p.age]); if (k !== p._seen) p._pic = null; p._seen = k; }
const rel = (a, b) => a.rel[b.id] || (a.rel[b.id] = { d: 0, l: 0 });
/** friendship needs two: enough of it together, and neither side may be missing (o: friends since an older save) */
const isFriend = (a, b) => { const r = a.rel[b.id], s = b.rel[a.id]; if (!r || !s) return false; const m = r.d + r.l, n = s.d + s.l; return r.o ? m >= 76 : m + n >= 152 && Math.min(m, n) >= 44; };
const friendsOf = p => G.people.filter(q => q !== p && isFriend(p, q));
const kidsOf = p => G.people.filter(q => q.parents.includes(p.id));
const kin = (a, b) => !!(a.rel[b.id]?.kin);
const partnerOf = p => { const id = Object.keys(p.rel).find(k => p.rel[k].s); return id ? byId(+id) : null; };
const grandkidsOf = p => G.people.filter(q => q.parents.some(i => info(i)?.parents?.includes(p.id)));
/** do two people share a parent or grandparent? */
function related(a, b) {
  const M = G._kin || (G._kin = new Map()), k = Math.min(a.id, b.id) * 1e5 + Math.max(a.id, b.id); if (M.has(k)) return M.get(k);
  const up = p => { const s = new Set([p.id]); for (const i of p.parents) { s.add(i); for (const j of info(i)?.parents || []) s.add(j); } return s; }, A = up(a), r = [...up(b)].some(i => A.has(i)); M.set(k, r); return r;
}
const canRomance = (a, b) => grown(a) && grown(b) && !a.ghost && !b.ghost && !kin(a, b) && !related(a, b);
function chemistry(a, b) { let c = 0; for (const [p, q] of [[a, b], [b, a]]) { for (const k of p.likes) if (LIKES[k]?.[1](q)) c++; if (LIKES[p.dislike]?.[1](q)) c -= 1.5; } return clamp(Math.round(c / 2 + (a.asp === b.asp ? .5 : 0)), -1, 3); }
/** what stays for life. w: a story has left it behind */
const GREAT = new Set(['👶', '🧒', '💋', '💞', '💍', '💒', '💔', '💘', '🕯️', '🎂', '👑', '🤍', '☄️', '🏫', '📁']), great = m => GREAT.has(m.ic) && !/^(Talked about|Kept a chair) /.test(m.tx);
/** the same small thing twice within twelve days is one memory */
const remember = (p, ic, tx, good, w) => { if (p.mem.some(m => m.tx === tx && m.day > day() - 11)) return; p.mem.unshift({ day: day() + 1, ic, tx, good, ...(w ? { w: 1 } : {}) }); while (p.mem.length > 40) forget(p.mem); };
/** when the head is full the small change goes first: of what there is most of, the first and the newest stay. Where somebody comes from and the great days are kept */
function forget(l) { const old = l.slice(1).filter(m => m.day), some = old.filter(m => !m.k && !great(m)), s = [some.filter(m => !m.w), some, old, l].find(s => s.length), n = {}; for (const m of s) (n[m.ic] ??= []).push(m); const most = Object.values(n).sort((a, b) => b.length - a.length)[0], m = most.length > 2 ? most.at(-2) : s.at(-1); l.splice(l.indexOf(m), 1); }
/** what is left of a life: where it began, and its great days */
const lifeOf = p => { const w = m => m.ic === '🎂' ? 0 : !m.day ? 5 : ['👶', '💒', '💍'].includes(m.ic) ? 4 : m.w || m.ic === '💋' ? 3 : great(m) ? 2 : m.good ? 1 : 0; return (p.mem || []).filter(m => w(m) && (!m.k || G.myst?.c[m.k])).reverse().sort((a, b) => w(b) - w(a)).filter((m, i, l) => m.ic === '👶' || !m.day || l.findIndex(x => x.ic === m.ic) === i).slice(0, 5).sort((a, b) => a.day - b.day).map(m => [m.day, m.ic, m.tx]); };
function setKin(a, b, k, k2 = k) { rel(a, b).kin = k; rel(b, a).kin = k2; }

/* ---------- mood ---------- */
const MOODW = { hunger: 1.3, comfort: .7, bladder: 1.1, hygiene: .8, energy: 1.3, fun: 1, social: .9, room: .7 };
function mood(p) {
  const n = p.needs, w = MOODW; let s = 0, t = 0;
  for (const k in w) { const v = n[k], q = w[k] * (v < -40 ? 2.2 : 1); s += v * q; t += q; }
  s = clamp(s / t + p.aspS * .22 + (p.lifeDone ? 15 : 0)); return p.aspS >= 75 && big(p) ? Math.max(s, 80) : s;
}

/* ---------- skills ---------- */
const skillTime = l => 55 + l * 42;
/** nobody asked for it: what somebody in the family does of their own accord keeps the house going, what the player orders gets people somewhere */
const drifting = p => p.hh && !!p._cur?.a.auto;
function learn(p, s, dt, rate = 1) {
  if (p.skills[s] >= 10) return; const was = Math.floor(p.skills[s]); rate *= (drifting(p) ? .5 : p.hh ? 1.2 : 1) * (L.sk?.[s] || 1) * (p.capT > G.t ? 2 : 1);
  p.skills[s] = Math.min(10, p.skills[s] + dt * rate * (p._mood > 40 ? 1.3 : p._mood < -10 ? .6 : 1) * (little(p) ? .5 : 1) / skillTime(was));
  if (Math.floor(p.skills[s]) > was) { const v = Math.floor(p.skills[s]); if (!p.hh) return; note(`${p.first} reached ${SKILLS[s]} level ${v}`, '🎓', p); snd('skill'); sparkle(p); ev(p, 'skill', s); if (s === 'cooking') { const R = RECIPES.find(q => q[2] === v); if (R) note(`New recipe: ${R[0]}`, R[1], p); } if (v === 10) remember(p, '🎓', `Mastered ${SKILLS[s]}`, 1); }
}
function sparkle(p, cols = ['#ffe28a', '#ffffff', '#9fe0ff']) { if (!p.away) burst(p.x, 1.4, p.z, 26, cols, { glow: 1.6 }); }

/* ---------- wants and fears ----------
   [key, text, icon, points or points(p, arg), {aspiration: weight}, args(p)]
   A kind that came true today does not come back before tomorrow (p.wd)          */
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
  ['meet', () => 'Meet someone new', '👋', 600, { popularity: 4, romance: 3, growup: 1 }, p => towns().some(q => big(q) && !p.rel[q.id]?.met) ? [null] : []],
  ['baby', () => 'Have a baby', '🍼', 5000, { family: 5 }, p => { const q = grown(p) && partnerOf(p); return q?.hh && (p.age === 'adult' || q.age === 'adult') && fam().length < 8 && !p.preg && !q.preg ? [null] : []; }],
  ['birthday', q => `See ${q} grow up well`, '🎂', 2500, { family: 5 }, p => names(kidsOf(p).filter(k => k.hh && !grown(k)))],
  ['care', () => 'Look after a little one', '🧸', 700, { family: 5 }, () => fam().some(little) ? [null] : []],
  ['job', () => 'Get a job', '💼', 1500, { fortune: 6, knowledge: 1, popularity: 1, family: 2, pleasure: 1, romance: 1 }, p => p.age === 'adult' && !p.job ? [null] : []],
  ['promo', () => 'Get a promotion', '📈', 3000, { fortune: 6, popularity: 2, knowledge: 2, family: 1 }, p => p.job && p.job.level < topLevel(p) ? [null] : []],
  ['earn', () => 'Earn $500 in one go', '💵', 1200, { fortune: 4 }, p => p.age === 'adult' ? [null] : []],
  ['skill', s => `Improve ${SKILLS[s]}`, '🎓', (p, s) => 500 + Math.floor(p.skills[s]) * 250, { knowledge: 6, fortune: 2, growup: 2 }, p => Object.keys(SKILLS).filter(s => p.skills[s] < 9.9 && (p.age !== 'child' || !['mechanical', 'body'].includes(s)))],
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
  ['do:toys', () => 'Play with toys', '🧸', 400, { growup: 6 }, p => p.age === 'child' ? has('toybox') : []],
  ['ate:dinner', () => 'Eat a home-cooked dinner', '🍲', 500, { family: 4, pleasure: 3, growup: 2 }, () => has('stove')],
  ['party', () => 'Throw a great party', '🎉', 3000, { popularity: 6, pleasure: 2, romance: 1 }, () => has('phone')],
  ['grade', () => 'Get a better grade', '🅰️', 1200, { growup: 6, popularity: 1, knowledge: 3 }, p => ['child', 'teen'].includes(p.age) && p.grade < 90 ? [null] : []],
  ['visit', k => `Go to ${PLACES[k].n}`, '🚗', 900, { pleasure: 4, popularity: 3, knowledge: 2, growup: 2, family: 2, romance: 1, fortune: 1 }, p => Object.keys(PLACES).filter(k => grown(p) || !PLACES[k].old)],
  ['date', () => 'Go on a great date', '🌹', 2400, { romance: 6, pleasure: 2, family: 1 }, p => grown(p) && others(p, q => canRomance(p, q) && rel(p, q).d > 10).length ? [null] : []],
  ['outing', () => 'Have a great day out with friends', '🧺', 2200, { popularity: 5, pleasure: 3, growup: 1 }, p => p.age !== 'child' && friendsOf(p).length ? [null] : []],
  ['newdish', () => 'Cook something new', '🍲', 700, { knowledge: 3, pleasure: 2, family: 2 }, p => p.age !== 'child' && RECIPES.some((R, i) => R[2] <= p.skills.cooking && !(p.rec >> i & 1)) ? has('stove') : []],
  ['ate:feast', () => 'Eat a splendid meal', '🍽️', 900, { pleasure: 4, fortune: 2, romance: 1 }, () => [null]],
  ['soc:ask', q => `Find out what ${q} likes`, '❓', 500, { popularity: 3, knowledge: 2, romance: 2 }, p => names(others(p, q => (rel(p, q).k || '').length < 3))],
  ['soc:flowers', q => `Give ${q} flowers`, '💐', 900, { romance: 3, family: 2 }, p => names(others(p, q => grown(q) && rel(p, q).d > 5))],
  ['do:fish', () => 'Catch a fish', '🎣', 600, { pleasure: 3, growup: 2, knowledge: 1, family: 1 }, () => [null]],
  ['do:pinball', () => 'Play pinball', '🕹️', 400, { pleasure: 3, growup: 3 }, p => p.age === 'child' ? has('pinball') : [null]],
  ['do:guitar', () => 'Play the guitar', '🎸', 500, { popularity: 1, romance: 2, pleasure: 2 }, () => has('guitar')],
  ['do:tinker', () => 'Build a machine', '⚙️', 900, { knowledge: 3, fortune: 2 }, p => p.age === 'child' ? [] : has('bench2')],
  ['do:veg', () => 'Harvest vegetables', '🥕', 900, { family: 3, pleasure: 1, growup: 1 }, () => has('veg')],
  ['ghost', () => 'Meet a ghost', '👻', 2500, { knowledge: 4 }, () => has('urn')],
  ['buy:career', () => 'Own a career reward', '🏅', 2500, { fortune: 3, knowledge: 1 }, () => Object.values(G.unl).includes(1) ? [null] : []],
  ['worth', () => 'Have $20,000 in the bank', '🏦', 3000, { fortune: 4 }, () => G.money < 20000 && G.money > 8000 ? [null] : []],
  ['catpet', () => 'Stroke the cat', '🐈', 300, { pleasure: 2, family: 2, growup: 3 }, () => has('catbed')],
];
const has = t => homeLot().objs.some(o => isA(o, t) && !o.broken) ? [null] : [];
const FEARS = [
  ['fire', () => 'A fire at home', '🔥', 1500, () => has('stove')], ['accident', () => 'Not making it to the toilet', '💦', 1000, () => [null]], ['faint', () => 'Collapsing from exhaustion', '😵', 1000, () => [null]],
  ['reject', () => 'Being turned down in love', '💔', 1500, p => grown(p) ? [null] : []], ['fired', () => 'Losing the job', '📉', 2500, p => p.job ? [null] : []], ['missed', () => 'Missing work', '⏰', 1000, p => p.job ? [null] : []],
  ['lostfriend', () => 'Losing a friend', '🥀', 1500, p => friendsOf(p).length ? [null] : []], ['died', q => `Losing ${q}`, '🕯️', 4000, p => names(fam().filter(q => q !== p && p.rel[q.id]?.l > 30))], ['fight', q => `Falling out with ${q}`, '😤', 900, p => names(others(p, q => q.hh))],
  ['badgrade', () => 'A bad grade', '📝', 1000, p => ['child', 'teen'].includes(p.age) ? [null] : []], ['breakup', () => 'A break-up', '💔', 3500, p => partnerOf(p) ? [null] : []], ['repo', () => 'The bailiff visiting', '📦', 1200, () => [null]],
  ['burgled', () => 'Being burgled', '🎭', 1500, () => day() > 4 ? [null] : []], ['haunted', () => 'A ghost in the house', '👻', 1200, p => p.asp !== 'knowledge' ? has('urn') : []], ['baddate', () => 'A dreadful date', '🥀', 1500, p => grown(p) ? [null] : []], ['demoted', () => 'Being demoted', '📉', 1800, p => p.job?.level > 0 ? [null] : []],
];
function labelArg(a) { return typeof a === 'number' ? byId(a)?.first : a; }
function newWant(p) {
  const have = new Set(p.wants.map(w => w.k)), c = [];
  for (const [k, tx, ic, pt, as, args] of WANTS) { const w = (as[p.asp] || .35); let list = []; try { list = args(p) || []; } catch (e) { } if (!list.length) continue; const a = likely(p, list); if (have.has(k) || p.wd?.[k] === day()) continue; c.push([w * wantPull(p, k, a) * rnd(.4, 1), { k, a, tx: tx(labelArg(a)), ic, pt: typeof pt === 'function' ? pt(p, a) : pt }]); }
  c.sort((x, y) => y[0] - x[0]); return c[0]?.[1];
}
function rollWants(p) {
  if (!p.wants.length && !p.lifeDone) for (let i = 0; i < 2 && lifeWant(p)?.f(p); i++) p.lw++; // a dream for life is something that has not happened yet
  p.wants = p.wants.filter(w => w.lock || w.k === 'baby' && (p.preg || G.stork?.par.includes(p.id) || partnerOf(p)?.preg)); for (const k in p.wd) if (p.wd[k] !== day()) delete p.wd[k]; for (const k in p.hot) if (G.t - p.hot[k] > 1440) delete p.hot[k]; while (p.wants.length < 4) { const w = newWant(p); if (!w) break; p.wants.push(w); }
  p.fears = FEARS.map(([k, tx, ic, pt, args]) => { if (p.faced?.[k] > day() - 12) return null; const l = args(p) || []; if (!l.length) return null; const a = pick(l); return [rnd() * (DREAD[k]?.(p) ?? 1), { k, a, tx: tx(labelArg(a)), ic, pt }]; }).filter(Boolean).sort((x, y) => y[0] - x[0]).slice(0, 3).map(f => f[1]); ui('wants');
}
const lifeWant = p => LIFEWANTS[p.asp]?.[p.lw % 3];
/** something happened to p: fulfil wants, trigger fears */
function ev(p, k, a = null) {
  if (!p.hh || little(p)) return; if (STIRS[k]) (p.hot || (p.hot = {}))[k] = G.t;
  for (const w of [...p.wants]) if (w.k === k && (w.a == null || w.a === a)) {
    p._at = p.wants.indexOf(w); p.wants.splice(p._at, 1); p.aspPts += w.pt; p.wantsDone++; p.aspS = clamp(p.aspS + w.pt / 55); (p.wd || (p.wd = {}))[k] = day(); if (G.event && (p.id === G.event.host || G.event.ids.includes(p.id))) score(6); wantCard(p, w, 1) || note(`${p.first}: ${w.tx}. +${w.pt.toLocaleString('en-US')} points`, w.ic, p); float(p, '★ ' + w.pt, '#e8b429'); snd('want'); sparkle(p, ['#ffe28a', '#fff3c4', ASPS[p.asp].c]); const n = newWant(p); if (n) p.wants.push(n); ui('wants');
  }
  for (const f of [...p.fears]) if (f.k === k && (f.a == null || f.a === a)) { p.fears.splice(p.fears.indexOf(f), 1); (p.faced || (p.faced = {}))[k] = day(); /* what has just happened frightens nobody for a while */ p.aspPts = Math.max(0, p.aspPts - f.pt); p.aspS = clamp(p.aspS - f.pt / 45); wantCard(p, f, 0) || note(`${p.first}’s worry came true: ${f.tx}. −${f.pt.toLocaleString('en-US')} points`, f.ic, p, 1); snd('fear'); ui('wants'); }
  const lw = lifeWant(p); if (lw && !p.lifeDone && lw.f(p)) { p.lifeDone = true; p.aspPts += 15000; p.aspS = 100; remember(p, '👑', `Life wish: ${lw.t}`, 1); note(`${p.first} fulfilled a life wish: ${lw.t}. +15,000 points`, '👑', p); snd('fanfare'); }
}

/* ---------- activities: plumbing ---------- */
const angTo = (p, x, z) => Math.atan2(x - p.x, z - p.z);
const pose = (p, n, pr) => { p._pose = n; if (p._r) setProp(p._r, pr || null); };
/** let go of furniture and stand next to it */
function release(p) {
  const u = p._on; if (u) { if (u.o._u) u.si.forEach(i => { if (u.o._u[i] === p.id) u.o._u[i] = null; }); if (u.exit) { const e = p.age === 'baby' ? babyCell(p, u.exit) : u.exit; p.x = e[0] + .5; p.z = e[1] + .5; } p._on = null; }
  p._y = 0; p._hidden = false; pose(p, p.age === 'baby' ? 'baby' : 'idle');
}
function* wait(p, mins, o = {}) {
  let t = 0; if (o.pose) pose(p, o.pose, o.prop);
  while (t < mins) { const dt = yield; t += dt; if (o.r) for (const n in o.r) p.needs[n] = clamp(p.needs[n] + (o.r[n] + (o.r[n] > 0 ? NEEDS[n].dec : 0)) * dt); if (o.skill) learn(p, o.skill, dt, o.rate || 1); if (o.tick) o.tick(dt, t); if (o.until && o.until()) { if (t < 1 && o.skill && p.hh && p._cur && !p._cur.a.auto) givesUp(p); break; } }
}
/** an order that ends in the first moment because a need is too low */
function givesUp(p) { const n = p.needs, w = ['energy', 'hunger', 'bladder'].reduce((a, b) => n[b] < n[a] ? b : a); if (n[w] < -40) note(`${p.first} ${{ energy: 'is too tired for that', hunger: 'is too hungry for that', bladder: 'needs the toilet first' }[w]}`, { energy: '🛏️', hunger: '🍔', bladder: '🚽' }[w], p, 1); }
/** where others stand, lie or are heading, as indexes of the path grid */
const taken = p => new Set(G.people.filter(q => q !== p && !q.away && !q._carried && !q._on?.o.type).flatMap(q => q._to ? pi(...q._to) : q._post ? [-.6, .6].flatMap(a => [-.6, .6].map(b => pi(Math.floor(q.x + a * .9), Math.floor(q.z + b * .9)))) : pi(Math.floor(q.x), Math.floor(q.z)))); // whoever works behind a counter needs elbow room
const cellOf = p => [Math.floor(p.x), Math.floor(p.z)];
/** walk to one of these cells, but not into somebody: when all are taken, wait nearby for a moment.
    near: standing beside them is just as good, at the buffet for example */
function* goto(p, goals, run, near) {
  if (blockDirty) refreshBlock(); let t = taken(p); const free = () => { const l = goals.filter(c => walkable(...c) && !t.has(pi(...c))); return l.length && goals.some(c => walkable(...c) && t.has(pi(...c))) && !findPath(...(p._on?.exit || cellOf(p)), l) ? [] : l; }; // a free tile that is shut in does not count, somebody is only in the way
  try {
    for (let n = 0; ; n++) {
      let f = free(); if (!f.length && goals.some(c => walkable(...c))) {
        for (const q of G.people) if (q !== p && !q.away && !q._on && !q._cur && !q._hold && !q._carried && !q._q?.length && goals.some(c => c[0] === Math.floor(q.x) && c[1] === Math.floor(q.z))) enqueue(q, makeRoom(goals)); // whoever is only standing about steps aside
        const rm = roomAt(...goals[0]), g = beside(goals, t).filter(c => roomAt(...c) === rm); if (g.length && (yield* walkTo(p, g, run, t))) for (let w = 0; w < (near ? 3 : 8) && !f.length; t = taken(p), f = free()) { w += yield; pose(p, 'idle', p._carry); }
        if (!f.length && near && g.length && !taken(p).has(pi(...cellOf(p)))) return true;
      }
      const ok = yield* walkTo(p, f.length ? f : goals, run, t); t = taken(p); if (!ok || n > 1 || !t.has(pi(...cellOf(p)))) return ok; // somebody else was faster: look again
    }
  } finally { p._to = null; }
}
/** free cells one or two steps away from these */
const beside = (cells, t) => { const no = new Set(cells.map(c => pi(...c))), g = []; for (const [x, z] of cells) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { const X = x + a, Z = z + b, i = pi(X, Z); if (walkable(X, Z) && cost[i] < 3 && !no.has(i) && !t.has(i)) { no.add(i); g.push([X, Z]); } } return g; };
/** where baby b can be put down: tile c, or the next one in the room if another baby lies there already */
const babyCell = (b, c) => G.people.some(q => q !== b && q.age === 'baby' && !q.away && !q._carried && !q._on?.o.type && Math.floor(q.x) === c[0] && Math.floor(q.z) === c[1]) ? beside([c], taken(b)).filter(e => roomAt(...e) === roomAt(...c)).sort((e, f) => Math.hypot(e[0] - c[0], e[1] - c[1]) - Math.hypot(f[0] - c[0], f[1] - c[1]))[0] || c : c;
/** step out of the way of whoever wants to stand here */
const makeRoom = cells => ({ n: 'Make room', ic: '👣', auto: true, gen: function* (p) { const c = [Math.floor(p.x), Math.floor(p.z)], rm = roomAt(...c), t = taken(p); let g = beside(cells || [c], t).filter(q => roomAt(...q) === rm); if (!g.length) g = beside(beside(cells || [c], new Set()), t); let ok = false; if (g.length) try { ok = yield* walkTo(p, g, 0, t); } finally { p._to = null; } if (!ok) p._bad.room = G.t; } });
/** is this a bathroom: a toilet, shower or tub in it and nothing that belongs into other rooms? */
const bathAt = (() => { let v, l, S; return (x, z) => { const k = [lotVer, L.objs.length, rooms.length].join(); if (v !== k || l !== L) { v = k; l = L; S = new Set(); const no = [0]; for (const o of L.objs) { const r = roomAt(...center(o).map(Math.floor)); if (['toilet', 'shower', 'tub'].some(t => isA(o, t))) S.add(r); else if (OBJ[o.type].cat === 'bed' || ['sofa', 'stove', 'fridge', 'table', 'tv'].some(t => isA(o, t))) no.push(r); } no.forEach(r => S.delete(r)); } return S.has(roomAt(Math.floor(x), Math.floor(z))); }; })();
/** whoever has nothing more to do in the bathroom leaves it to the others */
function leaveBath(p) { const [x, z] = cellOf(p), l = []; for (let a = -7; a < 8; a++) for (let b = -7; b < 8; b++) { const c = [x + a, z + b]; if (lvl(c[1]) === lvl(z) && walkable(...c) && roomAt(...c) > 0 && !bathAt(...c) && cost[pi(...c)] < 3) l.push(c); } if (!l.length) return null; const g = Array.from({ length: 4 }, () => pick(l)); return { n: 'Make room', ic: '👣', auto: true, gen: function* (q) { yield* goto(q, g); } }; }
/** before standing somewhere for longer: not inside somebody else */
function* ownSpot(p) { if (!p._on && (taken(p).has(pi(...cellOf(p))) || G.people.some(q => q !== p && !q.away && !q._on && !q._to && !q._carried && Math.hypot(q.x - p.x, q.z - p.z) < .5))) yield* makeRoom().gen(p); }
function* walkTo(p, goals, run, others) {
  const cx = Math.floor(p.x), cz = Math.floor(p.z); let from = p._on?.exit || [cx, cz];
  if (goals.some(g => g[0] === from[0] && g[1] === from[1])) { release(p); p.x = from[0] + .5; p.z = from[1] + .5; return true; }
  const cr = [...others].filter(i => cost[i] > 0 && cost[i] < 2).map(i => [i, cost[i]]); cr.forEach(c => cost[c[0]] += 2.4); // people go round each other
  let path = findPath(from[0], from[1], goals); cr.forEach(c => cost[c[0]] = c[1]); if (!path) { bubble(p, '🚧'); if (pocket(...from, 5).size < 5) { release(p); squeezeOut(p); } return false; } p._to = path[path.length - 1] || from; release(p); let ver = lotVer, waits = 0;
  const sp = (run ? 3.6 : 2) * (p.age === 'toddler' ? .5 : p.age === 'child' ? .85 : p.age === 'elder' ? .75 : 1);
  pose(p, run ? 'run' : 'walk', p._carry);
  while (path.length) {
    if (lvl(path[0][1]) !== lvl(p.z)) { const k = links.get(pi(...cellOf(p)))?.find(l => l[0] === pi(...path[0]));
      if (k && waits < 4 && stairsBusy(p, k)) { // let them come down first, out of their way
        waits++; const g = beside([cellOf(p)], taken(p)).filter(c => lvl(c[1]) === lvl(p.z)); if (g.length) yield* walkTo(p, g, run, taken(p)); for (let w = 0; w < 10 && stairsBusy(p, k); w += yield) pose(p, 'idle', p._carry);
        path = findPath(...cellOf(p), goals); if (!path) return false; p._to = path[path.length - 1] || cellOf(p); pose(p, run ? 'run' : 'walk', p._carry); continue;
      }
      if (k) { yield* climbStairs(p, k, sp); path.shift(); } if (!k || pi(...cellOf(p)) !== k[0]) { path = findPath(...cellOf(p), goals); if (!path) { release(p); return false; } } continue; } // up or down the stairs
    const dt = yield; if (ver !== lotVer) { ver = lotVer; path = findPath(Math.floor(p.x), Math.floor(p.z), goals); if (!path) { release(p); return false; } if (!path.length) break; p._to = path[path.length - 1]; }
    let step = sp * dt; p._pose = run ? 'run' : 'walk';
    while (step > 0 && path.length && lvl(path[0][1]) === lvl(p.z)) { const [gx, gz] = path[0], tx = gx + .5, tz = gz + .5, d = Math.hypot(tx - p.x, tz - p.z); if (d > .001) p.face = angTo(p, tx, tz); if (d <= step) { p.x = tx; p.z = tz; path.shift(); step -= d; } else { p.x += (tx - p.x) / d * step; p.z += (tz - p.z) / d * step; step = 0; } }
  }
  pose(p, 'idle', p._carry); return true;
}
let lotVer = 0;
const slotUsed = (o, i) => { const id = o._u?.[i]; if (id == null) return false; const q = byId(id); if (!q || q.away || q._on?.o !== o) { o._u[i] = null; return false; } return true; };
function slotCell(o, s) { const [x, z] = toWorld(o, s.at[0], s.at[1]); return [Math.floor(x + 1e-4), Math.floor(z + 1e-4)]; }
/** can somebody stand at c and reach o from there? */
function openCell(o, c) { const f = foot(o), ax = clamp(c[0], o.x, o.x + f[0] - 1), az = clamp(c[1], o.z, o.z + f[1] - 1); return walkable(...c) && !L.walls[edgeTo(ax, az, c[0] - ax, c[1] - az)]; }
/** where to stand for slot s. When something blocks the front of o, its first place moves to another side, not into a corner nobody gets to */
function standCell(o, s) { const c = slotCell(o, s), l = OBJ[o.type].slots.filter(q => q.at); return s !== l[0] || l.some(q => openCell(o, slotCell(o, q))) ? c : cellsAround(o).find((q, i, l) => !l[1] || pocket(...q, 5).size > 4) || cellsAround(o)[0] || c; }
/** which slot can p use right now? returns index or -1 */
function freeSlot(p, o, only) {
  const d = OBJ[o.type]; if (!d.slots) return -1; if (blockDirty) refreshBlock();
  for (let i = 0; i < d.slots.length; i++) { if (only != null && i !== only) continue; if (slotUsed(o, i) && o._u[i] !== p.id) continue; const s = d.slots[i]; if (s.at) { const c = standCell(o, s); if (!openCell(o, c) || G.people.some(q => q !== p && !q.away && !q._on && q._pose !== 'walk' && Math.floor(q.x) === c[0] && Math.floor(q.z) === c[1] && q._use === o)) continue; } return i; }
  return -1;
}
/** cells from where one can sit down: in front of the seat if possible, else beside it, not from behind its back */
function seatCells(p, o, s) {
  const c = cellsAround(o), a = (o.r + s.on[3]) * Math.PI / 2, [x, z] = toWorld(o, s.on[0], s.on[2]), fw = q => (q[0] + .5 - x) * Math.sin(a) + (q[1] + .5 - z) * Math.cos(a), sd = q => Math.abs((q[0] + .5 - x) * Math.cos(a) - (q[1] + .5 - z) * Math.sin(a)), at = p._on?.exit || [Math.floor(p.x), Math.floor(p.z)];
  for (const g of [c.filter(q => fw(q) > .3 && fw(q) < 1.2 && sd(q) < .8), c.filter(q => Math.abs(fw(q)) < .7)]) if (g.length && findPath(...at, g)) return g; return c;
}
/** walk to an object and take a place at it */
/** remembers that a thing cannot be reached, and says so when the player asked for it */
function noWay(p, o) { p._bad[o.id] = G.t; if (p.hh && p._cur && !p._cur.a.auto && !p._abort && L.objs.includes(o)) { const by = !G.out && standsBetween(p, o); note(`${p.first} cannot get there: ${OBJ[o.type].n}${by?.length ? '. ' + thingInWay(by[0].type) : ''}`, '🚧', p); } return false; }
function* use(p, o, only) {
  if (!L.objs.includes(o)) return false; let si = freeSlot(p, o, only); if (si < 0) { bubble(p, '⏳'); yield* ownSpot(p); const told = p.hh && p._cur && !p._cur.a.auto; let w = 0; while (si < 0 && w < (told ? 45 : 15)) { w += yield; if (!p._on) pose(p, 'idle'); si = freeSlot(p, o, only); } if (si < 0) { if (told && L.objs.includes(o)) note(`${p.first} gave up waiting: ${OBJ[o.type].n}`, '⏳', p); return false; } }
  const s = OBJ[o.type].slots[si];
  if (s.at) { let c = [standCell(o, s)]; if (s === OBJ[o.type].slots.find(q => q.at) && !findPath(...startCell(p), c)) { const l = cellsAround(o).filter(q => findPath(...startCell(p), [q])); if (l.length) c = l; } /* the tile in front is free but shut in: then from the side */
    if (!(yield* goto(p, c, p._rush))) return noWay(p, o); if (!L.objs.includes(o)) return false; if (!isBy(p, o)) return yield* use(p, o, only); if (freeSlot(p, o, si) < 0) { yield* goto(p, around(p)); return yield* use(p, o, only); } const [cx, cz] = center(o); p.face = angTo(p, cx, cz); p._use = o; return true; }
  const c = SIT[s.on[4]] && o.type !== 'tub' && o.type !== 'hottub' || s.on[4] === 'shower' ? seatCells(p, o, s) : cellsAround(o); if (!(yield* goto(p, c, p._rush))) return noWay(p, o);
  if (L.objs.includes(o) && !isBy(p, o)) return yield* use(p, o, only);
  if (!L.objs.includes(o) || (slotUsed(o, si) && (si = freeSlot(p, o, only)) < 0)) return false; sitOn(p, o, si); yield* wait(p, .3); return true;
}
/** false when o was moved while p was on the way to it */
const isBy = (p, o) => { const [w, d] = foot(o), r = OBJ[o.type].far || 1.6; return p.x > o.x - r && p.x < o.x + w + r && p.z > o.z - r && p.z < o.z + d + r; };
function sitOn(p, o, si, ps) {
  const s = OBJ[o.type].slots[si], [x, z] = toWorld(o, s.on[0], s.on[2]); o._u[si] = p.id; p._on = { o, si: [si], exit: [Math.floor(p.x), Math.floor(p.z)] }; p.x = x; p.z = z; p._y = s.on[1]; p.face = o.r * Math.PI / 2 + s.on[3] * Math.PI / 2; if (isA(o, 'crib')) lieAt(p, ...toWorld(o, 0, p.age === 'baby' ? .03 : .09), p._y, p.face); pose(p, ps || s.on[4]);
}
/** put a lying body with its middle at x,z; a baby is always where its middle is */
function lieAt(p, x, z, y, face) { const T = p._r ? p._r.P.tall : 1, k = p.age === 'baby' ? 0 : 1.62 - T / 2; p.x = x + Math.sin(face) * k; p.z = z + Math.cos(face) * k; p._y = y; p.face = face; }

/* ---------- eating ---------- */
/** p._seat: the place somebody is on the way to, so that nobody else sets off for it */
const openSeat = (p, o) => (OBJ[o.type].slots || []).findIndex((s, i) => freeSlot(p, o, i) === i && !G.people.some(q => q !== p && !q.away && q._seat?.o === o && q._seat.si === i));
function findSeat(p, tableOnly) {
  let best = null, bs = 1e9; for (const o of L.objs) {
    if (!['chair', 'armchair', 'sofa', 'bench', 'recliner'].includes(asT(o))) continue; const si = openSeat(p, o); if (si < 0) continue; const f = dirOf(o.r), tb = isA(o, 'chair') && L.objs.find(t => ['table', 'coffee', 'counter', 'desk'].includes(asT(t)) && o.x + f[0] >= t.x && o.x + f[0] < t.x + foot(t)[0] && o.z + f[1] >= t.z && o.z + f[1] < t.z + foot(t)[1]);
    if (tableOnly && !tb) continue; if (roomAt(p.x, p.z) && !roomAt(o.x, o.z) && (isWinter() || hourDark())) continue; const s = way(p, o) + (tb ? 0 : 9) - ownSeat(p, o); if (s < bs && !(p._bad[o.id] > G.t - 60)) { bs = s; best = { o, si, table: tb, f }; } } return best;
}
function* eat(p, amt, quality, key) {
  p._carry = 'plate'; let s = null, ok = false; if (p.age !== 'toddler') try { for (let n = 0; n < 3 && !ok && (s = findSeat(p)); n++) { p._seat = s; ok = yield* use(p, s.o, s.si); } } finally { p._seat = null; } if (!ok) { release(p); if (G.food && p.age !== 'toddler') yield* makeRoom(G.food.at).gen(p); yield* ownSpot(p); }
  pose(p, ok ? 'siteat' : 'eat', 'plate'); const r = amt / 14; yield* wait(p, 14, { r: { hunger: r, comfort: ok ? .6 * Qo(s.o) : 0, fun: quality * .15 }, until: () => p.needs.hunger > 97 });
  if (quality >= 5) bubble(p, '😋'); else if (quality < 1.5) bubble(p, '🤢'); if (key) ev(p, key); if (quality >= 9) { bump(p, 'feast'); ev(p, 'ate:feast'); p.needs.fun = clamp(p.needs.fun + 12); } p._carry = null; if (G.out) return;
  if (!p.hh && chance(.5)) return; const cell = ok && s.table ? [s.o.x + s.f[0], s.o.z + s.f[1]] : null;
  if (p.hh && (p.pers.neat >= 7 || (p.pers.neat >= 4 && chance(.45))) && L.objs.some(o => isA(o, 'ksink') || o.type === 'dishwasher') && !little(p)) { p._carry = 'plate'; yield* washUp(p); p._carry = null; }
  else if (cell) addObj('dish', cell[0], cell[1], 0, 0, { y: isA(s.table, 'coffee') ? .43 : isA(s.table, 'counter') ? .9 : .77, ox: -s.f[0] * (isA(s.table, 'table') ? .29 : .24), oz: -s.f[1] * (isA(s.table, 'table') ? .29 : .24) }); else { const e = p._on?.exit || [Math.floor(p.x), Math.floor(p.z)]; if (inLot(...e)) addObj('dish', e[0], e[1], 0, 0, { ox: .28, oz: .28 }); }
}
function* washUp(p) { const m = nearest(p, 'dishwasher'); if (m && (yield* use(p, m))) { yield* wait(p, 1.5, { pose: 'cook' }); breakMaybe(p, m, .025); return; } const k = nearest(p, 'ksink') || nearest(p, 'basin'); if (k && (yield* use(p, k))) { snd('water', p); yield* wait(p, 6, { pose: 'scrub', skill: 'cleaning', rate: .7 }); } }
const nearest = (p, t) => L.objs.filter(o => isA(o, t) && !o.broken && !o.fire).sort((a, b) => way(p, a) - way(p, b))[0];
const pay = (n, why) => { G.money += n; float(null, (n < 0 ? '−' : '+') + money(Math.abs(n)), n < 0 ? '#e0503c' : '#5ec26a'); ui('money'); if (n > 0) snd('cash'); };
function* cookAt(p, st, mins) {
  if (!(yield* use(p, st))) { const s = p._cur?.a.save; if (s?.[0] === 'choice') { G.stock += s[4]; cropBack(s[5]); } else if (s?.[0] === 'grill') { G.stock += s[2]; if (s[3]) pay(s[3]); } return false; } snd('sizzle', p); yield* wait(p, mins / (1 + p.skills.cooking * .07) / Qo(st), { pose: 'cook', prop: 'pan', skill: 'cooking', rate: 1.1, tick: dt => { if (chance(dt * 1.5)) burst(st.x + .5, 1.1, st.z + .5, 1, ['#ffffff'], { v: .1, up: .5, g: -.1, size: .16, glow: .5, life: 1.4 }); } });
  if (p.skills.cooking < 3 && !(day() - G.st.fireD < 3) && chance((.1 - p.skills.cooking * .03) / Qo(st) ** 3)) { G.st.fireD = day(); startFire(st, p); return false; } return true;
}
function startFire(o, p) { o.fire = G.t; if (!G.out) dontMiss(o); note(several(o.type) ? `Fire! The ${thing(o.type)} are burning` : `Fire! The ${thing(o.type)} is burning`, '🔥', p, 1); snd('alarm'); if (L.objs.some(q => q.type === 'smoke') && !G.out) { note('The smoke alarm has called the fire brigade', '🚒'); call('fireman', 4); } for (const q of present()) { if (q.hh) ev(q, 'fire'); } if (p) remember(p, '🔥', 'Set the kitchen on fire', 0); const r = present().filter(q => !little(q) && !asleep(q) && q.age !== 'child' && !q.svc && !q.ghost).sort((a, b) => (b.hh - a.hh) || way(a, o) - way(b, o))[0]; if (r) { stopAll(r); enqueue(r, { n: 'Put out the fire', ic: '🧯', gen: q => extinguish(q, o), auto: false }); } for (const q of present()) if (q !== r && !asleep(q) && !little(q) && roomAt(q.x, q.z) === roomAt(o.x + .5, o.z + .5)) { stopAll(q); enqueue(q, { n: 'Panic', ic: '😱', auto: true, gen: function* (a) { bubble(a, '😱'); yield* ownSpot(a); yield* wait(a, 12, { pose: 'flail', until: () => !o.fire }); } }); } }
function* extinguish(p, o) { p._rush = 1; try { bubble(p, '🔥'); if (!(yield* goto(p, cellsAround(o), 1))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 9, { pose: 'scrub', tick: dt => { if (chance(dt * 6)) burst(p.x + Math.sin(p.face) * .5, 1, p.z + Math.cos(p.face) * .5, 3, ['#ffffff', '#e8f4ff'], { v: .8, up: .6, size: .2, glow: .7, g: .4 }); } }); bubble(p, '😮‍💨'); if (L.objs.includes(o) && o.fire) burnt(o, p); } finally { p._rush = 0; } }
const stoveReady = () => L.objs.some(o => isA(o, 'stove') && !o.broken && !o.fire);
const foodCap = () => FOODCAP * homeLot().objs.reduce((m, o) => isA(o, 'fridge') ? Math.max(m, Qo(o)) : m, 1);
/** what somebody would cook when nobody chooses for them: one of the best three they know */
const pickRecipe = p => ownDish(p, RECIPES.filter(R => R[2] <= p.skills.cooking).slice(-3));
const dishQ = (p, R, st) => 1 + R[2] * .55 + p.skills.cooking * .45 + (Qo(st) > 1 ? 1 : 0);
const cooked = (p, R) => { const b = 1 << RECIPES.indexOf(R); if (!(p.rec & b)) { p.rec = (p.rec || 0) | b; ev(p, 'newdish'); } ev(p, 'cook'); bump(p, 'dishes'); };
function* serveFood(p, at, amt, q, n, label, ic = '🍽️') {
  G.food = { at, amt, q, n, until: G.t + 300 }; note(`Food is ready: ${label}`, ic, p); snd('dinner');
  for (const f of present()) if (f !== p && (f.hh || f.visit) && !little(f) && !asleep(f) && f.needs.hunger < 70) enqueue(f, { n: 'Eat', ic, auto: false, key: 'eatserved', gen: grabFood });
}
function* grabFood(p) { const F = G.food; if (!F || F.n <= 0 || G.t > F.until) { bubble(p, '🍽️'); return; } if (!(yield* goto(p, F.at, 0, 1))) return; if (F.n <= 0) return; F.n--; yield* wait(p, 1); yield* eat(p, F.amt, F.q, G.out ? 'ate:out' : 'ate:dinner'); }

/* ---------- everything you can do with objects ----------
   ad: what it promises to a person deciding for themselves · v: visitors may do it */
const kidOk = p => p.age !== 'baby', schoolAge = p => p.age === 'child' || p.age === 'teen', big = p => !little(p);
const quick = (ps, mins, r, x = {}) => function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, mins, { pose: ps, r, ...x, until: x.until && (() => x.until(p)) }); };
/** leisure takes half an hour at least, then it ends when it has done its job */
const enough = (p, s0) => p.needs.fun > 96 && G.t - s0 > 30;
/** practice: a while for free will, a long session when the player asks for it, ended by the body */
const stint = A => A?.auto ? 75 : 240, worn = p => p.needs.energy < -40 || p.needs.bladder < -60 || p.needs.hunger < -50;
const breakMaybe = (p, o, c = .055) => { if (chance(c / Qo(o) ** 2)) { o.broken = true; note(`The ${thing(o.type)} just broke`, '🔧', p, 1); snd('bad'); } };
const study = (n, sk, extra) => ({ n, ic: '📘', ad: { fun: 4 }, ok: big, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, 1); const s = findSeat(p), ok = s && (yield* use(p, s.o, s.si)); if (!ok) yield* ownSpot(p); yield* wait(p, stint(A), { pose: ok ? 'sitread' : 'read', prop: 'book', skill: sk, r: { comfort: ok ? .4 : 0 }, until: () => p.needs.energy < -40 || p.needs.hunger < -50 || p.needs.bladder < -60 }); ev(p, 'do:read'); }, ...extra });
const ACTS = {
  sit: { n: 'Sit down', ic: '🪑', ad: { comfort: 45 }, v: 1, ok: kidOk, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 40, { r: { comfort: 1.5 * Qo(o) }, until: () => p.needs.comfort > 92 }); } },
  nap: { n: 'Take a nap', ic: '😴', ad: { energy: 40, comfort: 15 }, ok: big, gen: function* (p, o) { const bed = OBJ[o.type].cat === 'bed'; if (!(yield* use(p, o))) return; if (!bed) { if (isA(o, 'sofa') && !o._u.some(i => i && i !== p.id)) { const [x, z] = toWorld(o, 0, OBJ[o.type].lz ?? .06); o._u = [p.id, p.id]; p._on.si = [0, 1]; lieAt(p, x, z, .5, o.r * Math.PI / 2 + Math.PI / 2); pose(p, 'sleep'); } } yield* wait(p, 100, { pose: bed || p._pose === 'sleep' ? 'sleep' : 'sit', r: { energy: .2 * Qo(o), comfort: .5 * Qo(o) }, tick: zzz(p), until: () => p.needs.energy > 70 }); ev(p, 'do:nap'); } },
  sleep: { n: 'Sleep', ic: '🛏️', ad: { energy: 130, comfort: 20 }, ok: p => big(p) || p.age === 'toddler', gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; const s = G.t; if (p.hh && !G.out) p.bed = o.id; yield* wait(p, 660, { pose: 'sleep', r: { energy: .36 * Qo(o) - NEEDS.energy.dec, comfort: .6 * Qo(o) }, tick: zzz(p), until: () => rested(p, A) || p.needs.hunger < -75 || p.needs.bladder < -80 || (dueSoon(p) && G.t - s > 30) }); if (p.needs.energy > 70) bubble(p, '☀️'); } },
  cribsleep: { n: 'Sleep', ic: '🌙', ad: { energy: 130 }, ok: p => p.age === 'toddler', gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, 660, { pose: 'sleep', r: { energy: .25, comfort: .5 }, tick: zzz(p), until: () => rested(p, A) }); } },
  homework: { n: 'Do homework', ic: '✏️', ad: { fun: 1 }, auto: p => p.hw && hour() > 14 && hour() < 21 ? 30 : 0, ok: p => schoolAge(p) && p.hw, gen: function* (p, o) { const s = o.type === 'computer' ? null : findSeat(p, true); const ok = o.type === 'computer' ? yield* use(p, o) : s ? yield* use(p, s.o, s.si) : yield* goto(p, cellsAround(o)); if (!ok) return; yield* ownSpot(p); yield* wait(p, 60 - p.skills.logic * 3, { pose: p._on ? 'sitread' : 'read', prop: 'book', skill: 'logic', rate: .4 }); p.hw = false; note(`${p.first} finished ${their(p)} homework`, '✏️', p); } },
  snack: { n: 'Grab a snack', ic: '🥪', ad: { hunger: 42 }, auto: p => supperSoon(p) && p.needs.hunger > -20 ? -99 : 0, v: 1, ok: p => p.age !== 'baby' && G.stock >= 1, gen: function* (p, o, x, A = {}) { if (!(yield* use(p, o))) return; if (!A.paid) { if (G.stock < 1) { bubble(p, '🕸️'); return; } snd('open', p); G.stock--; A.paid = 1; } yield* wait(p, 3, { pose: 'cook' }); yield* eat(p, 48, 2); } },
  groceries: { n: 'Order groceries', nm: () => `Order groceries (${money(Math.min(G.money, (foodCap() - G.stock) * UNIT))})`, ic: '🛒', ad: { hunger: 1 }, auto: p => G.stock < 6 && p.age !== 'child' ? 60 : -99, ok: p => p.hh && big(p) && !G.deliver && G.stock < foodCap() - 3 && G.money >= UNIT * 5, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 5, { pose: 'phone', prop: 'phone' }); orderFood(p, p._cur?.a.auto ? Math.min(foodCap() - G.stock, Math.max(5, Math.floor(G.money / UNIT / 3))) : undefined); /* unasked, nobody spends more than a third of what there is */ } },
  meal: { n: 'Cook a meal for one', ic: '🍳', ad: { hunger: 72 }, auto: p => supperSoon(p) ? -99 : 0, ok: p => big(p) && p.age !== 'child' && stoveReady() && G.stock >= 2, gen: function* (p, o, R = pickRecipe(p), A) { if (!(yield* use(p, o))) return; if (G.stock < 2) { bubble(p, '🕸️'); return; } snd('open', p); G.stock -= 2; A.save = ['choice', 'meal', o.id, R[0], 2]; yield* wait(p, 4, { pose: 'cook' }); p._carry = 'plate'; const st = nearest(p, 'stove'); if (!st || !(yield* cookAt(p, st, R[3] * .7))) return; cooked(p, R); const q = dishQ(p, R, st); A.save = ['eat', R[4], q]; yield* eat(p, R[4], q); } },
  dinner: { n: 'Cook dinner for everyone', ic: '🍲', ad: { hunger: 78 }, auto: cookForAll, ok: p => big(p) && p.age !== 'child' && stoveReady() && G.stock >= 6 && L.objs.some(o => isA(o, 'fridge')), gen: function* (p, o, R = pickRecipe(p), A) { const f = nearest(p, 'fridge'); if (!f || !(yield* use(p, f))) return; if (G.stock < 6) { bubble(p, '🕸️'); return; } snd('open', p); G.stock -= 6; A.save = ['choice', 'dinner', o.id, R[0], 6]; yield* wait(p, 5, { pose: 'cook' }); p._carry = 'plate'; const st = isA(o, 'stove') && !o.broken && !o.fire ? o : nearest(p, 'stove'); if (!st || !(yield* cookAt(p, st, R[3]))) { p._carry = null; return; } p._carry = null; cooked(p, R); A.save = null; yield* serveFood(p, cellsAround(st), R[4], dishQ(p, R, st), 8, R[0], R[1]); yield* grabFood(p); } },
  grill: { n: 'Grill for everyone', ic: '🌭', ad: { hunger: 62, fun: 8 }, auto: p => hour() < 11 || hour() > 20 ? -99 : cookForAll(p) - (isWinter() ? 14 : 3), ok: p => p.hh && big(p) && p.age !== 'child' && (G.out ? G.money >= 25 : G.stock >= 5), gen: function* (p, o, R, A) { if (G.out) pay(-25); else { if (G.stock < 5) return; G.stock -= 5; } A.save = ['grill', o.id, G.out ? 0 : 5, G.out ? 25 : 0]; if (!(yield* cookAt(p, o, 26))) return; A.save = null; yield* serveFood(p, cellsAround(o), 82, 3 + p.skills.cooking * .8, 8, 'Barbecue'); yield* grabFood(p); } },
  wash: { n: 'Wash up', ic: '🧼', ad: { hygiene: 18 }, v: 1, ok: kidOk, gen: quick('scrub', 6, { hygiene: 3.4 }, { until: p => p.needs.hygiene > 96 }) },
  pee: { n: 'Use the toilet', ic: '🚽', ad: { bladder: 130 }, v: 1, ok: p => big(p) || (p.age === 'toddler' && p.potty), gen: function* (p, o) { if (!(yield* use(p, o))) return; const [x, z] = toWorld(o, 0, .02); yield* wait(p, 9, { r: { bladder: 26 }, until: () => p.needs.bladder > 98 }); snd('flush', p); o.dirt = (o.dirt || 0) + rnd(5, 11); if (p.pers.neat > 3 && chance(.7)) { const b = nearest(p, 'basin'); if (b && lvl(b.z) === lvl(p.z) && freeSlot(p, b) >= 0) { if (yield* use(p, b)) yield* wait(p, 3, { pose: 'scrub', r: { hygiene: 3 } }); } } } },
  scrub: { n: 'Clean', ic: '🧽', ad: { room: 1 }, auto: (p, o) => (o.dirt || 0) > 45 && p.pers.neat > 5 ? 8 : -99, ok: (p, o) => big(p) && (o.dirt || 0) > 12, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; yield* ownSpot(p); const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 14 / (1 + p.skills.cleaning * .12), { pose: 'scrub', skill: 'cleaning', tick: dt => { if (chance(dt)) burst(x, .8, z, 2, ['#ffffff', '#cfeeff'], { v: .4 }); } }); o.dirt = 0; } },
  shower: { n: 'Take a shower', ic: '🚿', ad: { hygiene: 105 }, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('water', p); yield* wait(p, 24, { r: { hygiene: 6.5 * Qo(o) }, until: () => p.needs.hygiene > 98, tick: dt => { if (chance(dt * 5)) burst(p.x, 1.95, p.z, 2, ['#d8f1fa'], { v: .25, up: -.6, g: 2.5, size: .035, life: .6 }); } }); o.dirt = (o.dirt || 0) + rnd(4, 9); } },
  bath: { n: 'Take a bubble bath', ic: '🛁', ad: { hygiene: 100, comfort: 35, fun: 6 }, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('water', p); yield* wait(p, 55, { r: { hygiene: 3.8 * Qo(o), comfort: 2.4 * Qo(o), fun: .5 }, until: () => p.needs.hygiene > 98 && p.needs.comfort > 92, tick: dt => { if (chance(dt * .8)) burst(p.x, .8, p.z, 1, ['#ffffff'], { v: .2, up: .5, g: -.1, size: .07, glow: .9 }); } }); o.dirt = (o.dirt || 0) + rnd(4, 9); ev(p, 'do:bath'); } },
  dress: { n: 'Change your look', ic: '👗', ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 3, { pose: 'cook' }); if (p.hh) openWardrobe(p); } },
  tv: { n: 'Watch TV', ic: '📺', ad: { fun: 52, comfort: 14 }, v: 1, ok: (p, o) => kidOk(p) && !o.broken, gen: function* (p, o) { const [ox, oz] = center(o), f = dirOf(o.r); let best = null, bs = 1e9; for (const c of L.objs) { if (!['sofa', 'armchair', 'chair', 'recliner'].includes(asT(c)) || roomAt(c.x + .5, c.z + .5) !== roomAt(o.x + .5, o.z + .5)) continue; const [x, z] = center(c), ah = (x - ox) * f[0] + (z - oz) * f[1], cf = dirOf(c.r); if (ah < 1.2 || ah > 8 || cf[0] * f[0] + cf[1] * f[1] > -.5) continue; const si = freeSlot(p, c); if (si < 0) continue; const s = ah + 2 * Math.abs((x - ox) * f[1] + (z - oz) * f[0]) + (isA(c, 'chair') ? 3 : 0); if (s < bs) { bs = s; best = [c, si]; } }
      let ok = best && (yield* use(p, best[0], best[1])); if (!ok) { release(p); const g = []; for (let k = 2; k < 5; k++) for (let j = -1; j < 2; j++) g.push([Math.floor(ox + f[0] * k + f[1] * j), Math.floor(oz + f[1] * k + f[0] * j)]); if (!(yield* goto(p, g))) return; yield* ownSpot(p); p.face = angTo(p, ox, oz); }
      const s0 = o.on = G.t; yield* wait(p, 110, { pose: ok ? 'sit' : 'idle', r: { fun: .75 * Qo(o), comfort: ok ? Qo(best[0]) : 0 }, tick: dt => { o.on = G.t; if (chance(dt * .06)) bubble(p, pick(['😂', '😮', '🍿', '😢'])); }, until: () => o.broken || enough(p, s0) }); ev(p, 'do:tv'); breakMaybe(p, o); } },
  repair: { n: 'Repair', ic: '🔧', ad: { room: 1 }, auto: (p, o) => p.skills.mechanical >= 3 || (isA(o, 'stove') && grown(p)) ? 7 : -99, ok: (p, o) => o.broken && big(p) && p.age !== 'child', gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; yield* ownSpot(p); const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 75 / (1 + p.skills.mechanical * .35), { pose: 'crouch', prop: 'wrench', skill: 'mechanical', rate: 1.3, tick: dt => { if (chance(dt * .7)) burst(x, .6, z, 5, ['#ffd36b', '#ffffff'], { glow: 3, size: .03, g: 4 }); }, until: () => !o.broken }); if (!o.broken) return; if (chance(.055 - p.skills.mechanical * .008)) return zap(p); o.broken = false; note(`Repaired. Good as new`, '🔧', p); } },
  dance: { n: 'Dance', ic: '💃', ad: { fun: 44, social: 6 }, v: 1, ok: (p, o) => kidOk(p) && !o.broken, gen: function* (p, o) { const [ox, oz] = center(o), g = []; for (let a = -3; a < 4; a++) for (let b = -3; b < 4; b++) { const x = Math.floor(ox) + a, z = Math.floor(oz) + b; if (Math.hypot(a, b) > 1.2 && roomAt(x, z) === roomAt(ox, oz) && walkable(x, z) && cost[pi(x, z)] < 3 && !G.people.some(q => q !== p && !q.away && Math.floor(q.x) === x && Math.floor(q.z) === z)) g.push([x, z]); } if (!g.length || !(yield* goto(p, g.sort(() => Math.random() - .5).slice(0, 3)))) return; p.face = angTo(p, ox, oz); const s0 = o.on = G.t; o.music = 1; yield* wait(p, 60, { pose: 'dance', r: { fun: .95 * Qo(o), energy: -.08, social: .3 }, skill: 'body', rate: .3, tick: dt => { o.on = G.t; if (G.event && (p.id === G.event.host || G.event.ids.includes(p.id))) score(dt * .05); if (chance(dt * .15)) bubble(p, pick(['🎵', '🎶', '✨'])); }, until: () => o.broken || !o.music || enough(p, s0) }); ev(p, 'do:dance'); breakMaybe(p, o, .03); } },
  musicoff: { n: 'Turn the music off', ic: '🔇', ok: (p, o) => o.music && G.t - (o.on || -99) < 300, gen: function* (p, o) { if (yield* goto(p, cellsAround(o))) { yield* wait(p, 1); o.music = 0; } } },
  game: { n: 'Play a game', ic: '🎮', ad: { fun: 56 }, v: 0, ok: (p, o) => big(p) && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; const s0 = G.t; yield* wait(p, 90, { pose: 'type', r: { fun: .95, comfort: .3 }, tick: dt => { if (chance(dt * .06)) bubble(p, pick(['👾', '🏆', '🤬', '🚀'])); }, until: () => enough(p, s0) }); ev(p, 'do:game'); breakMaybe(p, o); } },
  chat: { n: 'Chat online', ic: '💻', ad: { social: 34, fun: 8 }, ok: (p, o) => big(p) && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 60, { pose: 'type', r: { social: .8, fun: .25, comfort: .3 }, tick: dt => { if (chance(dt * .08)) bubble(p, pick(['😂', '💬', '😍', '🙄'])); }, until: () => p.needs.social > 92 }); breakMaybe(p, o); } },
  novel: { n: 'Write a novel', ic: '📚', ok: (p, o) => big(p) && p.age !== 'child' && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 600, { pose: 'type', skill: 'creativity', rate: .8, r: { comfort: .25 }, tick: dt => { p.novel = (p.novel || 0) + dt * (.07 + p.skills.creativity * .008); }, until: () => p.novel >= 100 || p.needs.energy < -40 || p.needs.hunger < -45 || p.needs.bladder < -55 || p.needs.fun < -60 }); if (p.novel >= 100) { p.novel = 0; const v = Math.round((150 + p.skills.creativity * 130) * rnd(.8, 1.3) * workGlut('novel')); const t = pick(['The Last Teaspoon', 'Moths of Marrow Lane', 'A Suitcase Full of Rain', 'Nobody Waters the Fern', 'Three Doors Down']); if (!workSell('novel', v, p, t)) { note(`${p.first} published “${t}” and earned ${money(v)}`, '📚', p); pay(v); } if (v >= 500) ev(p, 'earn'); remember(p, '📚', `Published “${t}”`, 1); } else note(`${p.first}’s novel is ${Math.round(p.novel)}% done`, '📚', p); } },
  job: { n: 'Look for a job', ic: '📰', ok: (p, o) => p.age === 'adult' && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 6, { pose: 'type' }); openJobs(p); } },
  read: { n: 'Read a novel', ic: '📖', ad: { fun: 38, comfort: 10 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 1); const s = findSeat(p), ok = s && (yield* use(p, s.o, s.si)), s0 = G.t; if (!ok) yield* ownSpot(p); yield* wait(p, 70, { pose: ok ? 'sitread' : 'read', prop: 'book', r: { fun: .75, comfort: ok ? .8 * Qo(s.o) : 0 }, until: () => enough(p, s0) }); ev(p, 'do:read'); } },
  studycook: study('Study cooking', 'cooking'), studymech: study('Study repairs', 'mechanical', { ok: p => big(p) && p.age !== 'child' }), studyclean: study('Study housekeeping', 'cleaning'),
  paint: { n: 'Paint', ic: '🎨', ad: { fun: 34 }, ok: big, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, A.auto ? 90 : 300, { pose: 'paint', prop: 'brush', skill: 'creativity', r: { fun: .25 }, tick: dt => o.pic = (o.pic || 0) + dt * (.3 + p.skills.creativity * .025), until: () => o.pic >= 100 || p.needs.energy < -40 || p.needs.hunger < -45 || p.needs.bladder < -55 }); if (o.pic >= 100) { o.pic = 0; const c = p.skills.creativity, v = Math.round((25 + c * 30) * rnd(.7, 1.6) * workGlut('painting')); if (!workSell('painting', v, p)) { note(`${p.first} sold ${c < 3 ? 'a wobbly painting' : c < 7 ? 'a lovely painting' : 'a masterpiece'} for ${money(v)}`, '🖼️', p); pay(v); } ev(p, 'do:paint'); if (v >= 500) ev(p, 'earn'); } } },
  piano: { n: 'Play the piano', ic: '🎹', ad: { fun: 40 }, v: 1, ok: big, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; const iv = { t: 0 }; yield* wait(p, stint(A), { pose: 'piano', skill: 'creativity', r: { fun: .6, comfort: .2 }, tick: dt => { iv.t -= dt; if (iv.t < 0) { iv.t = rnd(.25, .6); snd('piano', p, p.skills.creativity); } if (chance(dt * .1)) bubble(p, '🎶'); }, until: () => p.needs.bladder < -60 || p.needs.energy < -50 }); ev(p, 'do:piano'); } },
  chess: { n: 'Play chess', ic: '♟️', ad: { fun: 30, social: 8 }, v: 1, ok: big, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, stint(A), { pose: 'think', skill: 'logic', r: { fun: .55, comfort: .4 }, tick: dt => { const q = o._u.map(byId).find(q => q && q !== p); if (q) { p.needs.social = clamp(p.needs.social + .6 * dt); const R = rel(p, q); R.d = clamp(R.d + .1 * dt); R.met = 1; } if (chance(dt * .06)) bubble(p, pick(['♟️', '🤔', '♛', '😏'])); }, until: () => p.needs.bladder < -60 || p.needs.energy < -50 }); ev(p, 'do:chess'); } },
  workout: { n: 'Work out', ic: '🏃', ad: { fun: 8 }, auto: p => p.pers.active * 1.5 - 8, ok: p => big(p) && p.age !== 'child', gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, stint(A), { pose: 'run', skill: 'body', rate: 1.2, r: { energy: -.12, hygiene: -.35, fun: p.pers.active > 5 ? .3 : -.05 }, until: () => worn(p) }); } },
  stargaze: { n: 'Look through the telescope', ic: '🔭', ad: { fun: 30 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 60, { pose: 'star', skill: 'logic', rate: hourDark() ? 1.5 : .6, r: { fun: hourDark() ? .8 : .3 }, tick: dt => { if (chance(dt * .07)) bubble(p, pick(hourDark() ? ['🌙', '⭐', '🪐', '🛸'] : ['🐦', '☁️', '👀'])); } }); if (hourDark()) ev(p, 'do:stargaze'); } },
  speech: { n: 'Practise a speech', ic: '🎤', ad: { fun: 5 }, auto: p => p.pers.outgoing - 7, ok: big, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, stint(A), { pose: 'speech', skill: 'charisma', r: { fun: .1 }, until: () => worn(p) }); } },
  toys: { n: 'Play with toys', ic: '🧸', ad: { fun: 60 }, v: 1, ok: p => p.age === 'child' || p.age === 'toddler', gen: function* (p, o) { if (!(yield* use(p, o))) return; const s0 = G.t; yield* wait(p, 60, { pose: 'crouch', prop: 'toy', r: { fun: 1.1 }, skill: 'creativity', rate: .4, until: () => enough(p, s0) }); ev(p, 'do:toys'); } },
  birthday: { n: 'Blow out the candles', ic: '🎂', ok: p => big(p) && p.age !== 'elder' && !p.preg, gen: function* (p, o) { if (!(yield* use(p, o))) return; for (const q of present()) if (q !== p && big(q) && !asleep(q) && dist(p, q) < 9) { stopAll(q); enqueue(q, { n: 'Cheer', ic: '🎉', auto: true, gen: function* (a) { yield* goto(a, around(p)); a.face = angTo(a, p.x, p.z); yield* wait(a, 8, { pose: 'cheer' }); } }); } snd('birthday'); yield* wait(p, 7, { pose: 'cheer' }); removeObj(o); lotVer++; growUp(p); } },
  admire: { n: 'Admire', ic: '👀', ad: { fun: 10 }, v: 1, ok: big, gen: function* (p, o) { const g = OBJ[o.type].layer === 'wall' ? [[o.x, o.z], [o.x + dirOf(o.r)[0], o.z + dirOf(o.r)[1]]] : cellsAround(o); if (!(yield* goto(p, g))) return; const [x, z] = center(o), f = OBJ[o.type].layer === 'wall' ? dirOf(o.r) : [0, 0]; p.face = angTo(p, x - f[0] * .6, z - f[1] * .6); yield* wait(p, 8, { pose: 'idle', r: { fun: 1.1 } }); bubble(p, p.pers.nice > 3 ? '😍' : '🤷'); } },
  present: { n: 'Open a present', ic: '🎁', ad: { fun: 30 }, ok: p => p.hh && !G.out && big(p) && p.gift !== day(), gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 5, { pose: 'crouch' }); p.gift = day(); burst(x, .6, z, 60, ['#e8604c', '#f5d35e', '#4aa3d8', '#6bbf73'], { v: 1.6, up: 2.6, size: .07 }); snd('want'); const v = pick([10, 15, 25, 40, 60, 120]); note(pick([`It was socks. And ${money(v)}, hidden in a sock`, `A card from Grandma with ${money(v)} inside`, `Chocolate coins, and ${money(v)} of the other kind`]), '🎁', p); pay(v); p.needs.fun = clamp(p.needs.fun + 40); yield* wait(p, 4, { pose: 'cheer' }); } },
  soak: { n: 'Soak in the hot tub', ic: '🫧', ad: { fun: 40, comfort: 45, hygiene: 10, social: 10 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 80, { pose: 'soak', r: { fun: .9, comfort: 1.6, hygiene: .3 }, tick: dt => { if (chance(dt * 1.6)) burst(p.x + rnd(-.3, .3), .8, p.z + rnd(-.3, .3), 1, ['#ffffff'], { v: .15, up: .5, g: -.15, size: .16, glow: .6 }); for (const i of o._u) { const q = i !== p.id && byId(i); if (q) { p.needs.social = clamp(p.needs.social + .5 * dt); const R = rel(p, q); R.met = 1; R.d = clamp(R.d + .12 * dt); } } }, until: () => p.needs.fun > 96 && p.needs.comfort > 94 }); ev(p, 'do:soak'); } },
  harvest: { n: 'Pick the money', ic: '💵', ok: (p, o) => big(p) && o.picked !== day(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 8, { pose: 'cook' }); o.picked = day(); if (backfires(p)) return backfire(p, 'harvest'); pay(Math.round(irnd(180, 320) / 2 ** L.objs.filter(q => q !== o && q.picked === day()).length)); } },
  elixir: { n: 'Take a sip', ic: '🧪', ok: p => grown(p), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 5, { pose: 'eat', prop: 'cup' }); o.sips = (o.sips || 0) + 1; if (backfires(p)) backfire(p, 'elixir'); else { p.days -= 3; if (p.age === 'elder' && p.days < 0) { p.days = STAGE.adult.days - 3; p.age = 'adult'; p.look.hairc = p.look.oldHair ?? p.look.hairc; freshRig(p); } p.days = Math.max(0, p.days); sparkle(p); snd('skill'); note(`${p.first} feels three days younger`, '🧪', p); } if (o.sips >= 5) { release(p); removeObj(o); lotVer++; } } },
  recharge: { n: 'Recharge', ic: '⚡', ok: (p, o) => big(p) && o.used !== day(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 10, { pose: 'idle', tick: () => burst(p.x, .3, p.z, 2, ['#8fe0c0', '#ffffff'], { glow: 3, up: 2.5, g: 0 }) }); o.used = day(); if (backfires(p)) return backfire(p, 'recharge'); for (const n in NEEDS) if (n !== 'room') p.needs[n] = 100; snd('skill'); } },
  bills: { n: 'Pay the bills', ic: '✉️', auto: p => G.bill > 0 && (p.pers.neat > 6 || day() - G.billDay >= 3) && G.money >= G.bill ? day() - G.billDay >= 3 ? 45 : 14 : -99, ad: { room: 1 }, ok: p => grown(p) && G.bill > 0, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; yield* wait(p, 3, { pose: 'cook' }); payBills(p); } },
  clean: { n: 'Clean up', ic: '🧹', ad: { room: 1 }, auto: p => p.pers.neat > 4 ? p.pers.neat * 1.6 : p.needs.room < 0 ? 5 : -99, ok: big, gen: function* (p, o) { let c = [[o.x, o.z], ...cellsAround(o)].filter(q => walkable(...q)); if (!c.length) c = beside([[o.x, o.z]], taken(p)).filter(q => roomAt(...q) === roomAt(o.x, o.z) && Math.hypot(q[0] - o.x, q[1] - o.z) < 2.3); /* chairs all round: reach between them */ if (!(yield* goto(p, c))) return; p.face = angTo(p, o.x + .5 + (o.ox || 0), o.z + .5 + (o.oz || 0)); if (!L.objs.includes(o)) return; if (o.type === 'puddle') { yield* wait(p, 9, { pose: 'sweep', prop: 'broom', skill: 'cleaning' }); if (L.objs.includes(o)) removeObj(o); return; } yield* wait(p, 1.2, { pose: 'cook' }); if (!L.objs.includes(o)) return; for (const q of L.objs.filter(q => q.type === 'dish' && q.x === o.x && q.z === o.z).slice(0, 8)) removeObj(q); p._carry = 'plate'; yield* washUp(p); p._carry = null; } },
  mourn: { n: 'Remember', ic: '🕯️', ok: big, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 12, { pose: 'cry', r: { fun: -.3, social: 1 } }); bubble(p, '🤍'); o.seen = day(); const t = G.tree[o.who], m = t?.was?.length && pick(t.was); if (m && p.hh && !(o.th > day() - 3)) { o.th = day(); note(`${p.first} thinks of ${t.first}: ${m[2]}`, m[1], p); } } },
  coffee: { n: 'Drink an espresso', ic: '☕', ad: { energy: 22 }, auto: () => hour() < 5 || hour() > 18 ? -12 : -2, v: 1, ok: (p, o) => big(p) && p.age !== 'child' && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('sizzle', p); yield* wait(p, 4, { pose: 'cook' }); yield* wait(p, 6, { pose: 'drink', prop: 'cup', r: { energy: 3.6, bladder: -2.4, comfort: .5 } }); breakMaybe(p, o, .025); } },
  pinball: { n: 'Play pinball', ic: '🕹️', ad: { fun: 56 }, v: 1, ok: (p, o) => big(p) && !o.broken, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 70, { pose: 'cook', r: { fun: 1.1 }, skill: 'mechanical', rate: .15, tick: dt => { if (chance(dt * .1)) bubble(p, pick(['🎯', '💥', '🏆', '😬'])); if (chance(dt * .4)) snd('ping', p); }, until: () => p.needs.fun > 97 || p.needs.bladder < -70 }); ev(p, 'do:pinball'); breakMaybe(p, o); } },
  drink: { n: 'Mix a fruit cocktail', ic: '🍹', ad: { fun: 30, social: 10, hunger: 6 }, v: 1, ok: p => big(p) && p.age !== 'child' && (!p.hh || (G.out ? G.money >= 8 : G.stock >= 1)), gen: function* (p, o, x, A = {}) { if (!(yield* use(p, o))) return; if (p.hh && !A.paid) { if (G.out) pay(-8); else if (G.stock >= 1) G.stock--; else return; A.paid = 1; } yield* wait(p, 8, { pose: 'shake', prop: 'glass', skill: 'charisma', rate: .3 }); yield* wait(p, 12, { pose: 'drink', prop: 'glass', r: { fun: 2, social: 1.2, hunger: .5, bladder: -.8 }, tick: dt => { if (chance(dt * .15)) bubble(p, pick(['🍹', '😎', '🍍'])); } }); } },
  guitar: { n: 'Play the guitar', ic: '🎸', ad: { fun: 38 }, v: 1, ok: big, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* strum(p, o, stint(A)); ev(p, 'do:guitar'); } },
  busk: { n: 'Play for tips', ic: '🎩', ok: p => p.hh && big(p) && !!G.out, gen: function* (p, o) { if (!(yield* use(p, o))) return; const c = p.skills.creativity, t = G.t; yield* strum(p, o, 90); if (G.t - t < 45) return; const v = Math.round((4 + c * 5) * rnd(.6, 1.4) * Math.min(4, 1 + present().filter(q => !q.hh && dist(p, q) < 9).length * .6)); pay(v); note(`${p.first} found ${money(v)} in the hat`, '🎩', p); ev(p, 'do:' + (o.type === 'piano' ? 'piano' : 'guitar')); } },
  tinker: { n: 'Build a machine', nm: (p, o) => `Build a machine${o.gz ? ` (${Math.round(o.gz)}%)` : ''}`, ic: '⚙️', ad: { fun: 12 }, ok: p => big(p) && p.age !== 'child', gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, A.auto ? 90 : 240, { pose: 'scrub', prop: 'wrench', skill: 'mechanical', tick: dt => { o.gz = (o.gz || 0) + dt * (.3 + p.skills.mechanical * .025); if (chance(dt * .5)) burst(o.x + foot(o)[0] / 2, 1.1, o.z + foot(o)[1] / 2, 3, ['#ffd36b', '#ffffff'], { glow: 3, size: .03, g: 4 }); }, until: () => o.gz >= 100 || p.needs.energy < -40 || p.needs.hunger < -45 || p.needs.bladder < -55 }); if (!(o.gz >= 100)) return; o.gz = 0; const m = p.skills.mechanical; if (chance(.16 - m * .015)) { burst(p.x, 1.1, p.z, 40, ['#333333', '#777777'], { v: 1, up: 1.6, size: .3, glow: .3, g: -.2 }); p.needs.hygiene = -70; note(`${p.first}’s machine went up in smoke`, '💥', p, 1); snd('bad'); return; } const v = Math.round((30 + m * 30) * rnd(.7, 1.5) * workGlut('machine')); if (!workSell('machine', v, p)) { note(`${p.first} sold ${pick(['a self-stirring teapot', 'an automatic page turner', 'a clock that runs on toast', 'a very small lawnmower', 'a machine that waves at people', 'a robot that says no'])} for ${money(v)}`, '⚙️', p); pay(v); } ev(p, 'do:tinker'); if (v >= 500) ev(p, 'earn'); } },
  train: { n: 'Train', nm: (p, o) => OBJ[o.type].tr.n, icf: o => OBJ[o.type].tr.ic, ad: { fun: 12 }, auto: p => p.pers.active - 6, v: 1, ok: p => big(p) && p.age !== 'child', gen: function* (p, o, x, A) { const T = OBJ[o.type].tr; if (!(yield* use(p, o))) return; yield* wait(p, stint(A), { pose: T.pose, prop: T.prop, skill: T.sk, rate: T.rate, r: T.r, tick: dt => { if (T.snd && chance(dt * 1.5)) snd('drum', p); if (chance(dt * .05)) bubble(p, T.ic); }, until: () => p.needs.energy < -40 || p.needs.bladder < -60 || p.needs.hunger < -50 }); } },
  fishfood: { n: 'Feed the fish', ic: '🐠', ad: { fun: 12 }, ok: (p, o) => big(p) && o.fed !== day(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 4, { pose: 'pour', r: { fun: 3 } }); o.fed = day(); bubble(p, '🐠'); } },
  swing: { n: 'Swing', ic: '🎠', ad: { fun: 46 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 45, { pose: 'swing', r: { fun: p.age === 'child' ? 1.3 : .8, comfort: .1 }, tick: dt => { if (chance(dt * .07)) bubble(p, pick(['🎈', '😄', '☁️'])); }, until: () => p.needs.fun > 97 }); } },
  ride: { n: 'Ride the horse', ic: '🎠', ad: { fun: 44 }, v: 1, ok: big, gen: quick('sit', 30, { fun: 1.4, comfort: .4 }, { until: p => p.needs.fun > 97 }) },
  plant: { n: 'Plant vegetables ($20)', ic: '🌱', ok: (p, o) => p.hh && big(p) && !o.g && G.money >= 20, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 20, { pose: 'crouch', r: { fun: .3, hygiene: -.3 } }); if (o.g) return; pay(-20); o.g = 1; o.wat = day(); note('Planted. Water the bed every day', '🌱', p); } },
  water: { n: 'Water the vegetables', ic: '🚿', ad: { fun: 6 }, auto: () => 12, ok: (p, o) => big(p) && o.g > 0 && o.g < 5 && o.wat !== day(), gen: function* (p, o) { if (!(yield* use(p, o))) return; snd('water', p); yield* wait(p, 9, { pose: 'pour', prop: 'can', r: { fun: .8 }, tick: dt => { if (chance(dt * 4)) burst(p.x + Math.sin(p.face) * .8, .7, p.z + Math.cos(p.face) * .8, 2, ['#d8f1fa'], { v: .3, up: -.3, g: 3, size: .035, life: .5 }); } }); if (o.g > 0 && o.wat !== day()) { o.wat = day(); o.g++; vegShow(o); } } },
  pickveg: { n: 'Harvest', ic: '🥕', ad: { fun: 10 }, auto: () => 14, ok: (p, o) => p.hh && big(p) && o.g >= 5, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 16, { pose: 'crouch', r: { fun: .8 } }); if (!(o.g >= 5)) return; o.g = 0; vegShow(o); const room = Math.floor(foodCap() - G.stock), n = clamp(room, 0, 14), v = workSell('veg', (14 - n) * 6, p) ? 0 : (14 - n) * 6; G.stock += n; if (v) pay(v); note(`${p.first} brought in the vegetables${n ? `: ${n} portions for the fridge` : ''}${v ? `, the rest sold for ${money(v)}` : ''}`, '🥕', p); bump(p, 'veg'); ev(p, 'do:veg'); } },
  fish: { n: 'Go fishing', ic: '🎣', ad: { fun: 34, comfort: 4 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; let nx = rnd(18, 40), got = 0; yield* wait(p, 100, { pose: 'fish', prop: 'rod', r: { fun: .5, social: -.02 }, tick: (dt, t) => { if (t < nx) return; nx = t + rnd(22, 45) / (1 + p.skills.logic * .04); const q = rnd(); if (q < .16) { bubble(p, '👢'); return; } got++; bubble(p, '🐟'); snd('water', p); if (!p.hh) return; if (q > .94) { const v = irnd(60, 180); pay(v); note(`${p.first} caught a golden carp and sold it for ${money(v)}`, '🐠', p); } else if (G.stock < foodCap()) G.stock = Math.min(foodCap(), G.stock + 2); p.needs.fun = clamp(p.needs.fun + 10); ev(p, 'do:fish'); }, until: () => p.needs.bladder < -60 || p.needs.hunger < -50 }); if (p.hh && got) note(`${p.first} brings home ${got} fish`, '🎣', p); } },
  ducks: { n: 'Feed the ducks', ic: '🦆', ad: { fun: 24 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 14, { pose: 'pour', r: { fun: p.age === 'child' ? 2.2 : 1.1 }, tick: dt => { if (chance(dt * .2)) bubble(p, pick(['🦆', '🍞', '😊'])); } }); } },
  coin: { n: 'Toss a coin ($1)', ic: '🪙', ad: { fun: 12 }, v: 1, ok: p => big(p) && p.coin !== day() && (!p.hh || G.money >= 1), gen: function* (p, o) { if (!(yield* use(p, o))) return; if (p.hh) pay(-1); p.coin = day(); yield* wait(p, 4, { pose: 'pour' }); const [x, z] = center(o); burst(x, .6, z, 14, ['#ffe28a', '#ffffff', '#cfe8ff'], { up: 1.6, glow: 1.6 }); if (!p.hh) return; const q = rnd(); if (q < .06) { p.aspPts += 1000; note(`The fountain grants ${p.first} 1,000 wish points`, '✨', p); snd('fanfare'); } else if (q < .35) { p.needs.fun = clamp(p.needs.fun + 30); note(`${p.first} feels lucky today`, '🍀', p); } else bubble(p, '🤞'); } },
  think: { n: 'Put on the clever cap', ic: '🎓', ok: (p, o) => p.hh && big(p) && o.used !== day(), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 4, { pose: 'cook' }); o.used = day(); if (backfires(p)) return backfire(p, 'think'); p.capT = G.t + 600; sparkle(p); snd('skill'); note(`${p.first} learns twice as fast for ten hours`, '🎓', p); } },
  comet: { n: 'Search for a comet', ic: '☄️', ok: p => p.hh && big(p) && hourDark() && p.skills.logic >= 6, gen: function* (p, o) { if (!(yield* use(p, o))) return; const t = G.t; yield* wait(p, 120, { pose: 'star', skill: 'logic', rate: 1.6, r: { fun: .4 }, until: () => p.needs.energy < -50 || p.needs.bladder < -60 }); if (G.t - t < 60) return; if (chance(.1 + p.skills.logic * .03)) { const v = 400 + irnd(0, 9) * 100; bump(p, 'comet'); pay(v); note(`${p.first} discovered a comet. The observatory sends ${money(v)}, and it is called ${p.last} now`, '☄️', p); remember(p, '☄️', 'Discovered a comet', 1); snd('fanfare'); ev(p, 'comet'); } else note(`Nothing new in the sky tonight`, '🌌', p); } },
  smell: { n: 'Read the letter', ic: '💌', ok: p => p.hh && big(p), gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o)))) return; yield* wait(p, 6, { pose: 'read', prop: 'book', r: { fun: 3, social: 3 } }); if (!L.objs.includes(o)) return; const q = info(o.who); if (o.gift) { pay(o.gift); } note(`${q ? q.first : 'Somebody'} writes: “${pick(['I am still smiling', 'Again soon? Please?', 'You were wonderful', 'I told my mother about you'])}”${o.gift ? `, and adds ${money(o.gift)}` : ''}`, '💌', p); removeObj(o); lotVer++; const c = findNearCell({ x: o.x, z: o.z }); if (canPlace('vase', o.x, o.z, 0)) addObj('vase', o.x, o.z, 0, irnd(0, 2)); } },
  order: { n: 'Order food', nm: () => `Order food (${money(menuOf()[0][2])})`, ic: '🍽️', ad: { hunger: 76 }, v: 1, ok: p => big(p) && (!p.hh || G.money >= Math.min(...menuOf().map(m => m[2]))), gen: function* (p, o, M, A) { if (!(yield* use(p, o))) return; const l = menuOf().filter(m => !p.hh || m[2] <= G.money); M = M && (!p.hh || M[2] <= G.money) ? M : l.length && pick(p.hh ? l.slice(0, 2) : l); if (!M) return; bubble(p, M[1]); yield* wait(p, 4, { pose: 'talk' }); if (p.hh) pay(-M[2]); A.save = ['eat', M[3], M[4]]; yield* eat(p, M[3], M[4]); ev(p, 'ate:out'); if (G.event && (p.id === G.event.host || G.event.ids.includes(p.id))) score(M[4] * .8); } },
  treat: { n: 'Treat everybody', nm: p => `Treat your company (${money(treatCost())})`, ic: '🍾', ok: p => p.hh && big(p) && company(p).length > 0 && G.money >= treatCost(), gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p, 4, { pose: 'talk' }); const c = treatCost(), M = menuOf().reduce((a, b) => b[4] > a[4] ? b : a), n = company(p).length + 1; if (G.money < c) return; pay(-c); A.save = ['eat', M[3], M[4]]; if (G.event) score(10); G.food = null; yield* serveFood(p, cellsAround(o), M[3], M[4], n, M[0], M[1]); yield* grabFood(p); } },
  shop: { n: 'Go shopping', ic: '🛍️', ok: p => p.hh && big(p), gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 3, { pose: 'talk' }); openShop(p); } },
  street: { n: 'Who lives here?', ic: '🏘️', ok: p => p.hh && !G.out, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 1); openTown('homes'); } },
  browse: { n: 'Look around', ic: '👀', ad: { fun: 26 }, v: 1, ok: big, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p, 14, { pose: 'idle', r: { fun: 1.2 }, tick: dt => { if (chance(dt * .12)) bubble(p, pick(['🍎', '🧀', '💐', '🤔', '💸'])); } }); } },
};
function* strum(p, o, mins) { const iv = { t: 0 }, pn = o.type === 'piano'; yield* wait(p, mins, { pose: pn ? 'piano' : 'strum', prop: pn ? null : 'guitar', skill: 'creativity', r: { fun: .6 }, tick: dt => { iv.t -= dt; if (iv.t < 0) { iv.t = rnd(.3, .7); snd(pn ? 'piano' : 'strum', p, p.skills.creativity); } if (chance(dt * .1)) bubble(p, '🎶'); for (const q of present()) if (q !== p && dist(p, q) < 5 && !asleep(q)) q.needs.fun = clamp(q.needs.fun + dt * .05 * p.skills.creativity); }, until: () => p.needs.bladder < -60 || p.needs.energy < -50 }); }
const vegShow = o => { if (!o._m) return; if (o._veg) o._m.remove(o._veg); o._veg = null; if (o.g) { o._veg = cropModel(o); o._m.add(o._veg); } };
const menuOf = () => MENU[G.out?.pl] || MENU.cafe;
/** whoever came along: the family and the guests of the day */
const company = p => present().filter(q => q !== p && big(q) && (q.hh || G.event?.ids.includes(q.id)));
const treatCost = () => (company({}).length || 1) * menuOf().reduce((a, b) => b[4] > a[4] ? b : a)[2];
const zzz = p => dt => { if (chance(dt * .12)) bubble(p, '💤', 1); };
const around = q => { const [x, z] = q._on?.exit || footing(q), out = []; if (q._on?.o.type) return [...cellsAround(q._on.o)]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (walkable(x + a, z + b) && canStep(x, z, a, b) && cost[pi(x + a, z + b)] < 4) out.push([x + a, z + b]); const free = out.filter(c => !G.people.some(o => o !== q && !o.away && Math.floor(o.x) === c[0] && Math.floor(o.z) === c[1])); return free.length ? free : out; };

/* ---------- people with people ---------- */
/** how many days too early such a question comes: nobody goes steady on the day they meet, and a ring wants three days */
const hasty = (p, q, k) => k === 'steady' ? Math.max(0, 1 - day() + (rel(p, q).md ?? -9)) : k === 'engage' ? Math.max(0, 3 - day() + (rel(p, q).sd ?? -9)) : 0;
function acceptChance(p, q, S, key) {
  const R = rel(q, p); let s = S.base + R.d * .55 + R.l * .35 + q._mood * .14 + p.skills.charisma * 2.2 + (q.pers.nice - 5) * 1.6; if (S.tr) s += (q.pers[S.tr] - 5) * 4;
  if (S.rom) { s += chemistry(p, q) * 13; const o = partnerOf(q); if (o && o !== p) s -= 55; } if (kin(p, q) && !S.rom) s += 18; if (S.status === 'married') s += 40; if (S.status) s -= hasty(p, q, key) * (key === 'steady' ? 80 : 45); return s + heartSays(p, q, S);
}
function* approach(p, q) {
  for (let i = 0; i < 6; i++) { for (let w = 0; q._st && w < 12; w += yield) pose(p, p._on ? p._pose : 'idle', p._carry); if (q.away) return false; if (dist(p, q) < 1.5 && !p._on && (!q._on?.o.type || cellsAround(q._on.o).some(c => c[0] === Math.floor(p.x) && c[1] === Math.floor(p.z)))) return true; const g = around(q); if (!g.length) return false; const target = [q.x, q.z], it = goto(p, g); let r; try { r = it.next(); while (!r.done && Math.hypot(q.x - target[0], q.z - target[1]) <= 2.5) { const dt = yield; r = it.next(dt); } } finally { it.return(); } if (r.done && r.value === false) return false; } return dist(p, q) < 2.2;
}
/** on the way to the car: nobody stops them for a chat unless the player says so */
const offNow = q => [q._cur?.a, ...q._q].some(a => a && (a.trip || a.run || a.key === 'commute'));
/** cooks for the whole house of their own accord: nobody draws them away from the stove unless the player says so */
const atStove = q => !!q._cur?.a.auto && ['dinner', 'grill'].includes(q._cur.a.key);
/** people who act by themselves do not pull anybody off the toilet, out of the bath or away from what the player has asked for; talking to them where they sit is fine */
const letBe = (q, S) => q._on && q._cur && (!q._cur.a.auto || ['pee', 'shower', 'bath'].includes(q._cur.a.key)) && (S.st || S.close || S.seq || S.play || S.pose === 'kneel');
function* withPerson(p, q, f) {
  if (p._on && p._pose !== 'soak' && dist(p, q) > 1.6) release(p);
  if (q._carried !== p && !(p._on && dist(p, q) < 1.6) && !(yield* approach(p, q))) { bubble(p, '🤷'); return; }
  let w = 0; while ((q._hold || q._busySoc) && w < 14) { w += yield; pose(p, 'idle'); } if (dist(p, q) > 3 && (p._on || !(yield* approach(p, q)))) { bubble(p, '🤷'); return; } if (q._hold || q.away || p._hold || p._cur?.a.auto && (offNow(q) || atStove(q))) return; if (asleep(q) && !little(q)) { bubble(p, '🤫'); return; }
  q._hold = p; p._busySoc = 1; p._soc = q._soc = G.t; const old = q._pose, seat = q._on, op = q._r?.propName; if (q._pose === 'walk' || q._pose === 'run') q._pose = 'idle'; if (!p._on) p.face = angTo(p, q.x, q.z); if (!q._on && q.age !== 'baby') q.face = angTo(q, p.x, p.z);
  try { yield* f(); } finally { q._hold = null; p._busySoc = 0; if (p._nudge) { p._nudge = 0; p.x = Math.floor(p.x) + .5; p.z = Math.floor(p.z) + .5; if (dist(p, q) < .5) { const c = around(q)[0]; if (c) { p.x = c[0] + .5; p.z = c[1] + .5; } } } if (q._carried === p) { q._carried = null; placeLittle(q, p); } if (!q.away) { if (q._on?.o.type && q._on !== seat) release(q); /* sat down for this only: a cuddle on the sofa */ q._pose = q._on || q._cur ? old : 'idle'; if (q._r) setProp(q._r, q._cur ? op : null); } }
}
const reactPose = (q, n) => { if (q._on) { if (q._pose === 'sit' || q._pose === 'sittalk') q._pose = n === 'talk' ? 'sittalk' : 'sit'; } else q._pose = n; };
const socialAct = (key, q, auto) => ({ n: `${SOCIAL[key].n}`, ic: SOCIAL[key].ic, who: q.first, key: 'soc:' + key, auto, gen: p => doSocial(p, q, key) });
function* doSocial(p, q, key) {
  const S = SOCIAL[key]; if ((S.rom || S.status) && !canRomance(p, q)) return; // the menu asks this already, the deed asks it again
  yield* withPerson(p, q, function* () {
    if (p._cur?.a.auto && letBe(q, S)) return; const sits = key === 'hug' && (q._on && SIT[q._pose] || p._on && SIT[p._pose]) && dist(p, q) < 1.8; if (S.st && !sits) yield* talkUp(p, q); if (S.close || S.pose === 'kneel') { if (q._on && !sits) { if (q._cur) finish(q, true); release(q); yield* stepOff(p, q); q.face = angTo(q, p.x, p.z); } if (!p._on && !sits && dist(p, q) > .75 && S.close) { const d = dist(p, q), k = (d - (S.close ? .42 : .8)) / d; p.x += (q.x - p.x) * k; p.z += (q.z - p.z) * k; p._nudge = 1; } }
    let topic = null; if (key === 'chat') topic = talkTopic(p, q); if (S.item && !(p[S.item] > 0)) { bubble(p, '🤷'); return; }
    const first = !rel(p, q).met; if (first) { rel(p, q).met = rel(q, p).met = 1; rel(p, q).md = rel(q, p).md = day(); ev(p, 'meet'); ev(q, 'meet'); }
    const ok = S.mean ? true : acceptChance(p, q, S, key) + rnd(-18, 18) > 0, my = S.pose || (S.rom ? (key === 'serenade' ? 'sing' : 'flirt') : S.mean ? 'argue' : 'talk'); let n = 0, turn = 0;
    const lead = S.dur * .5;
    pose(p, p._on ? 'sittalk' : S.close ? 'talk' : my, key === 'engage' || key === 'steady' ? 'rose' : key === 'pillow' ? 'pillow' : null); if (key === 'pillow' && q._r && !q._on) setProp(q._r, 'pillow'); reactPose(q, 'listen'); talkMv(p, q, key, ok);
    yield* (S.play && ok ? S.play(p, q, ok) : wait(p, lead, { tick: dt => { n -= dt; if (n <= 0) { n = rnd(2.2, 3.4); const sp = turn++ % 3 === 2 ? q : p; bubble(sp, topic ? TOPICS[topic][1] : pick(S.b)); babble(sp, S.mean ? 'mad' : S.rom ? 'soft' : ''); } p.needs.social = clamp(p.needs.social + 1.5 * dt); q.needs.social = clamp(q.needs.social + 1.5 * dt); } }));
    if (S.mean) { p._spat = G.t; reactPose(q, q.pers.nice > 6 ? 'cry' : 'argue'); q._mad = G.t; ev(q, 'fight', p.id); ev(p, 'fight', q.id); if (key === 'prank') { ev(p, 'soc:prank', q.id); } }
    else if (ok) reactPose(q, S.close ? 'hug' : key === 'engage' || key === 'marry' ? 'cheer' : S.cat === 'Funny' ? 'laugh' : S.rom ? 'flirt' : 'talk'); else reactPose(q, S.rom && q.pers.nice < 5 ? 'argue' : 'idle');
    if (ok && S.close && !p._on) pose(p, 'hug'); q._smile = p._smile = ok && !S.mean ? G.t + S.dur : 0; if (!ok) { bubble(q, S.rom ? '🙅' : '😒'); snd('no', q); } talkMv(p, q, key, ok, 1);
    if (ok) playFilm(key, [p, q]);
    if (ok && S.rom) { burst((p.x + q.x) / 2, 1.6, (p.z + q.z) / 2, key === 'flirt' ? 8 : 24, ['#ff6d8f', '#ffb0c4'], { up: 1, g: .1, size: .09, glow: 1.3 }); }
    if (key === 'marry' && ok) burst(p.x, 2, p.z, 90, ['#ffffff', '#ffd9e2', '#f5d35e'], { v: 1.6, up: 2, w: 6 });
    yield* wait(p, S.dur * .5, { tick: dt => { n -= dt; if (n <= 0 && !S.close) { n = 3; const sp = turn++ % 2 ? p : q; bubble(sp, ok ? (topic ? TOPICS[topic][1] : pick(S.b)) : '💢'); babble(sp, ok ? '' : 'mad'); } p.needs.social = clamp(p.needs.social + (ok ? 1.8 : -.4) * dt); q.needs.social = clamp(q.needs.social + (ok && !S.mean ? 1.8 : -.5) * dt); } });
    if (S.fun && ok) { p.needs.fun = clamp(p.needs.fun + S.fun); if (!S.mean) q.needs.fun = clamp(q.needs.fun + S.fun); }
    const rp = rel(p, q), same = rp.last === key && G.t - rp.lt < 120 ? .45 : 1; rp.last = key; rp.lt = G.t; let [d, l] = ok ? S.up : S.down; const prevKiss = p.kissed.includes(q.id);
    if (topic) { const f = talkedAbout(p, q, topic, ok); d += f; if (f > 4) l += 1; }
    if (key === 'ask' && ok) { const u = q.int.filter(k => !(rp.k || '').includes(k)); if (u.length) { const k = pick(u); learnTopic(p, q, k); if (p.int.includes(k)) d += 4; } }
    if (S.item) p[S.item]--; if (key === 'advice' && ok) { q.aspS = clamp(q.aspS + 12); for (const n of ['fun', 'social']) q.needs[n] = clamp(q.needs[n] + 12); } { const own = d > 0 && !(p.hh && q.hh) && (p.hh || q.hh) && (!p.hh || drifting(p)) ? .5 : 1; changeRel(p, q, d * same * own, l * same * own); } learn(p, 'charisma', 5, .5); talkDone(p, q, S, ok);
    if (ok) { ev(p, 'soc:' + key, q.id); ev(q, 'soc:' + key, p.id); } else if (S.rom) ev(p, 'reject');
    if (ok && key === 'kiss' && !prevKiss) { p.kissed.push(q.id); q.kissed.push(p.id); if (p.hh) remember(p, '💋', `First kiss with ${q.first}`, 1); if (q.hh) remember(q, '💋', `First kiss with ${p.first}`, 1); ev(p, 'firstkiss'); note(`${p.first} and ${q.first} shared their first kiss`, '💋', p); }
    if (ok && S.rom) { hearts(p, q); caught(p, q); } if (ok && key === 'sorry') calmDown(q, p); if (S.mean && !isMad(q, p) && rel(q, p).d < -45 && chance(.6 - q.pers.nice * .05)) fury(q, p, 10);
    if (ok && S.status) { for (const x of [p, q]) { const o = partnerOf(x); if (o && o !== p && o !== q) breakUp(x, o); } rel(p, q).s = rel(q, p).s = S.status; if (S.status === 'steady') { rel(p, q).sd = rel(q, p).sd = day(); bump(p, 'steady'); bump(q, 'steady'); } if (S.status === 'married') { p.wed.push(q.id); q.wed.push(p.id); if (G.event) score(35); news(`${full(p)} and ${full(q)} got married`, '💒'); } const k = { steady: 'steady', engaged: 'engage', married: 'marry' }[S.status], t = { steady: 'are going steady', engaged: 'are engaged', married: 'got married' }[S.status]; note(`${p.first} and ${q.first} ${t}!`, S.ic, p); snd(S.status === 'married' ? 'fanfare' : 'want'); for (const [a, b] of [[p, q], [q, p]]) { ev(a, k, b.id); remember(a, S.ic, `${{ steady: 'Going steady with', engaged: 'Engaged to', married: 'Married' }[S.status]} ${b.first}`, 1); } if (S.status === 'married') { for (const w of present()) if (w !== p && w !== q && big(w) && !asleep(w)) { stopAll(w); enqueue(w, { n: 'Celebrate', ic: '🎉', auto: true, gen: function* (a) { yield* ownSpot(a); yield* wait(a, 10, { pose: 'cheer' }); } }); } if (p.hh !== q.hh) moveIn(p.hh ? q : p); } }
    if (S.split) breakUp(p, q);
  });
}
function breakUp(a, b) { rel(a, b).s = rel(b, a).s = null; if (!isMad(a, b)) fury(b, a, rel(b, a).c > 1 ? 36 : 18); rel(a, b).c = 0; for (const [x, y] of [[a, b], [b, a]]) { ev(x, 'breakup'); if (x.hh) remember(x, '💔', `Broke up with ${y.first}`, 0); } note(`${a.first} and ${b.first} broke up`, '💔', a, 1); }
const learnTopic = (p, q, k) => { const R = rel(p, q); if (!(R.k || '').includes(k)) { R.k = (R.k ? R.k + ' ' : '') + k; if (p.hh) note(`${q.first} loves ${TOPICS[k][0]}`, TOPICS[k][1], q); } };
/** a neighbour joins the household, together with children who would otherwise be left alone */
const famNext = () => fam().length + (G.stork ? 1 : 0) + (G.adopt ? 1 : 0) + fam().filter(p => p.preg).length; // with those on their way
function moveIn(q) {
  if (famNext() + (q.preg ? 1 : 0) >= 8) { note('The house is full: eight people at most', '🏠'); return; } const H = homeOf(q), rest = H ? membersOf(H).filter(o => o !== q) : [], kids = rest.some(grown) ? [] : rest.slice(0, 8 - famNext() - 1), all = [q, ...kids];
  let m = irnd(8, 30) * 100; if (H?.played) { m = rest.length > kids.length ? Math.round(H.st.money * .3) : H.st.money + lotWorth(H.lot) * .6; H.st.money -= rest.length > kids.length ? m : 0; }
  for (const x of all) { x._q = []; if (!atHome(x) && !x._hold && x._cur) finish(x, true); x.hh = true; x.hid = G.home; x.visit = null; if (atHome(x)) { x.away = null; toKerb(x); if (!x._r) freshRig(x); if (G.out && little(x)) x.away = { k: 'home' }; else if (x.age === 'baby') { const cr = L.objs.find(o => isA(o, 'crib') && freeSlot(x, o) >= 0), c = cr ? cellsAround(cr)[0] || [cr.x, cr.z] : insideCell(); x.x = c[0] + .5; x.z = c[1] + .5; if (cr) sitOn(x, cr, 0, 'baby'); else lieAt(x, x.x, x.z, 0, 0); pose(x, 'baby'); } } if (!H?.played) { for (const s in x.skills) x.skills[s] = Math.min(x.skills[s], 5); if (x.job?.level > 4) { x.job.level = 4; x.job.perf = 20; note(`${x.first} has moved to a smaller post nearby: ${JOBS[x.job.t].t[4]}`, JOBS[x.job.t].ic, x); } } if (big(x)) rollWants(x); } // marrying the head of a department must not be the best career there is
  for (const x of all) for (const k of ['twh', 'stray', 'far', 'mate', 'boss']) delete x[k]; // belongs here now, and is no longer somebody from the holidays, a stranger, on the way out for good or there because of a job or a school
  if (H && !membersOf(H).length) G.homes = G.homes.filter(o => o !== H); pay(Math.round(m)); note(`${full(q)} moved in${kids.length ? ' with ' + kids.map(k => k.first).join(' and ') : ''} and brought ${money(m)}`, '📦', q); ui('all');
  playFilm('join', [q]);
}
/** looking after babies and toddlers */
const CARE = {
  feed: { n: 'Feed', ic: '🍼', prop: 'bottle', need: 'hunger', v: 95, dur: 12, pose: 'cook' }, change: { n: 'Change nappy', ic: '🧷', need: 'bladder', v: 120, dur: 7, pose: 'scrub', also: ['hygiene', 45] }, bathe: { n: 'Give a wash', ic: '🧽', need: 'hygiene', v: 110, dur: 10, pose: 'scrub' },
  cuddle: { n: 'Cuddle', ic: '🤱', need: 'social', v: 65, dur: 12, pose: 'hold', hold: 1, also: ['comfort', 60] }, peek: { n: 'Play peekaboo', ic: '🙈', need: 'fun', v: 60, dur: 10, pose: 'wave' }, story: { n: 'Read a bedtime story', ic: '📖', need: 'energy', v: 25, dur: 18, pose: 'read', prop: 'book', also: ['fun', 25] },
  tuck: { n: 'Tuck into the crib', ic: '🌙', dur: 5, crib: 1 }, talk: { n: 'Teach to talk', ic: '🗣️', dur: 60, teach: 'talks', pose: 'crouch' }, walk: { n: 'Teach to walk', ic: '👣', dur: 60, teach: 'walks', pose: 'crouch' }, potty: { n: 'Potty training', ic: '🚽', dur: 60, teach: 'potty', pose: 'crouch' },
};
const careAct = (key, b, auto) => ({ n: CARE[key].n, ic: CARE[key].ic, who: b.first, auto, key: 'care:' + key, gen: p => doCare(p, b, key) });
function* doCare(p, b, key) {
  const c = CARE[key]; yield* withPerson(p, b, function* () {
    if (c.crib) { const crib = () => L.objs.find(o => isA(o, 'crib') && freeSlot(b, o) >= 0); let cr = crib(); if (!cr) { note('There is no free crib. You will find one under Kids', '🌙', p); return; } b._hold = p; b._carried = p; if (b._cur) finish(b, true); release(b); pose(p, 'hold'); yield* inArms(p, b); yield* wait(p, 1); let ok = yield* goto(p, cellsAround(cr)); for (let i = 0; ok && i < 4 && !(L.objs.includes(cr) && freeSlot(b, cr) >= 0); i++) { cr = crib(); ok = cr && (yield* goto(p, cellsAround(cr))); } if (ok) { b._carried = null; const x = Math.floor(p.x), z = Math.floor(p.z); b.x = x + .5; b.z = z + .5; sitOn(b, cr, 0); if (b.needs.energy < 60) { b._q = []; b._cur = null; if (b.age === 'toddler') enqueue(b, { n: 'Sleep', ic: '🌙', auto: true, gen: function* (q) { if (q._on?.o !== cr) sitOn(q, cr, 0); yield* wait(q, 660, { pose: 'sleep', r: { energy: .25, comfort: .5 }, tick: zzz(q), until: () => rested(q, { auto: 1 }) }); } }); } } else bubble(p, '🤷'); }
    else { if (c.hold) { b._carried = p; yield* inArms(p, b); } if (key === 'story') yield* sitBy(p, b); yield* wait(p, c.dur / (c.teach ? 1 + p.skills.charisma * .08 : 1), { pose: key === 'story' && p._on ? 'sitread' : c.pose, prop: c.prop, tick: dt => { if (c.need) b.needs[c.need] = clamp(b.needs[c.need] + c.v / c.dur * dt); if (c.also) b.needs[c.also[0]] = clamp(b.needs[c.also[0]] + c.also[1] / c.dur * dt); b.needs.social = clamp(b.needs.social + .8 * dt); p.needs.social = clamp(p.needs.social + .5 * dt); if (c.teach) b[c.teach + 'P'] = (b[c.teach + 'P'] || 0) + dt * (1 + p.skills.charisma * .1); if (chance(dt * .25)) bubble(chance(.5) ? b : p, pick(['💗', '😊', '🧸', c.ic])); } }); if (c.hold) { b._carried = null; placeLittle(b, p); } if (c.teach && b[c.teach + 'P'] >= 110) { b[c.teach] = true; const t = { talks: 'learned to talk', walks: 'took a first step', potty: 'is potty trained' }[c.teach]; note(`${b.first} ${t}!`, c.ic, b); snd('skill'); sparkle(b); remember(p, c.ic, `Taught ${b.first}: ${t}`, 1); p.aspPts += 500; ev(p, 'teach', b.id); } }
    changeRel(p, b, 6, 3); ev(p, 'care');
  });
}
function placeLittle(b, p) { const f = [Math.sin(p.face), Math.cos(p.face)]; if (b._on?.o.type) { const o = b._on.o, s = OBJ[o.type].slots[0]; lieAt(b, ...toWorld(o, 0, b.age === 'baby' ? .03 : .09), s.on[1], (o.r + s.on[3]) * Math.PI / 2); return; } let c = around(p)[0] || [Math.floor(p.x), Math.floor(p.z)]; if (b.age === 'baby') c = babyCell(b, c); if (b.age === 'baby') lieAt(b, c[0] + .5, c[1] + .5, 0, 0); else { b.x = c[0] + .5; b.z = c[1] + .5; b._y = 0; } }
function socialOptions(p, q) {
  if (little(q)) { if (p.age === 'child' || little(p)) return ['cuddle', 'peek'].map(k => ['care', k]); const o = ['feed', 'change', 'bathe', 'cuddle', 'peek', 'story', 'tuck']; if (q.age === 'toddler') for (const [k, f] of [['talk', 'talks'], ['walk', 'walks'], ['potty', 'potty']]) if (!q[f]) o.push(k); if (q.potty) o.splice(1, 1); return o.map(k => ['care', k]); }
  if (little(p)) return []; const R = rel(p, q), out = []; let rom; // asked once for the whole list
  for (const k in SOCIAL) { const S = SOCIAL[k]; if (S.min && R.d < S.min) continue; if (S.rom && !(rom ??= canRomance(p, q))) continue; if (k === 'steady' && (R.s || R.l < 12)) continue; if (k === 'engage' && R.s !== 'steady') continue; if (k === 'marry' && R.s !== 'engaged') continue; if (k === 'breakup' && !R.s) continue; if (k === 'pillow' && !q.hh && R.d < 40) continue; if (S.max != null && Math.min(R.d, rel(q, p).d) > S.max && !isMad(q, p)) continue; if (S.if && !S.if(p, q)) continue; if (S.mad && !isMad(p, q)) continue; if (S.sk && p.skills[S.sk[0]] < S.sk[1]) continue; if (S.item && !(p[S.item] > 0)) continue; if (k === 'ask' && ((R.k || '').split(' ').length >= 3 || little(q))) continue; out.push(['soc', k]); }
  return out;
}

/* ---------- queue ---------- */
function enqueue(p, a, front) { if (p._q.length >= 8) { if (!a.auto && p.hh && p._full !== Math.floor(G.t)) { p._full = Math.floor(G.t); snd('deny'); note(`${p.first} has enough to do. Click an order top left to cancel it`, '📋'); } return; } front ? p._q.unshift(a) : p._q.push(a); if (!a.auto && p._cur?.a.auto && !p._hold) finish(p, true); ui('queue'); }
/** what free will could not do gets some rest before the next try */
const missed = a => a.o ? a.o.id : a.who ? 'who:' + a.who : a.key;
function finish(p, cancel) { const c = p._cur; if (!c) return; if (p._run) { p._abort = 1; return; } p._cur = null; if (!cancel && c.a.auto && G.t - c.t < .5) p._bad[missed(c.a)] = G.t; if (cancel) { try { c.it.return(); } catch (e) { console.error(e); } } p._carry = null; p._rush = 0; p._use = null; p._busySoc = 0; if (!p.away) release(p); p._idle = 0; ui('queue'); }
function stopAll(p) { p._q = []; if (p._hold) return; finish(p, true); }
function cancelAct(p, i) { if (i < 0 && p._cur?.a.lock) bubble(p, '🌀'); else if (i < 0) finish(p, true); else p._q.splice(i, 1); ui('queue'); }
const actName = (key, p, o) => (ACTS[key].nm ? ACTS[key].nm(p, o) : ACTS[key].n), objAct = (key, o, auto, x) => { const a = { n: x ? x[0] : (key === 'train' ? OBJ[o.type].tr.n : ACTS[key].n).replace(/ \(.*/, ''), ic: x ? x[1] : ACTS[key].icf ? ACTS[key].icf(o) : ACTS[key].ic, key, o, auto, ...(x && { save: ['choice', key, o.id, x[0], 0] }), gen: function* (p) { if (!a.auto && !a.paid && p.hh && !ACTS[key].ok(p, o)) { bubble(p, '🤷'); return; } yield* ACTS[key].gen(p, o, x, a); } }; return a; };
/** rebuilds activities after loading, from the note they carry in "save" (see 6b-save) */
const resumers = {
  choice(p, key, id, name, back, crop) { const o = objById(id), x = (key === 'order' ? menuOf() : FOOD.map(f => f.R)).find(r => r?.[0] === name); G.stock += back; cropBack(crop); return o && x && ACTS[key].ok(p, o) ? objAct(key, o, false, x) : null; },
  grill(p, id, food, cash, name) { const o = objById(id), x = name && FOOD.find(f => f.R?.[0] === name)?.R; G.stock += food; G.money += cash; return o && ACTS.grill.ok(p, o) ? objAct('grill', o, false, x) : null; },
  eat: (p, amt, q) => ({ n: 'Eat', ic: '🍽️', auto: false, save: ['eat', amt, q], gen: a => eat(a, amt, q) }),
  phone(p, k, id) { const o = objById(id); return o && PHONE[k].ok(p) ? phoneAct(k, o) : null; },
  chase() { const c = G.calls.find(c => c.k === 'burglar' && c.st), b = c && byId(c.id); return b && !b.away ? chaseAct(b) : null; },
  svc: () => null, // tickCalls hands out the next job
};

/* ---------- free will ---------- */
const pull = v => Math.pow(clamp((100 - v) / 160, 0, 1.25), 2.4);
const ALONE = { scrub: 1, clean: 1, repair: 1, bills: 1 };
const mealtime = (h = hour()) => (h > 6.4 && h < 9) || (h > 12 && h < 14) || (h > 17.5 && h < 20.5);
/** bedtime depends on age, and on work that ends late */
const bedHour = p => Math.max(({ toddler: 19.5, child: 20.5, teen: 22.2, elder: 21.7 }[p.age] || 22.6) + p.id % 4 * .25 + rhythm(p) * .9, p.job ? jobH(p)[1] + 1 : 0);
const bedtime = p => { const h = hour(), t = h < 12 ? h + 24 : h; return t >= bedHour(p) && t < 30.2 + p.id % 4 * .2 + rhythm(p) * .7; };
/** free will stays in bed until the morning */
const rested = (p, A) => p.needs.energy > 97 && !(A?.auto && bedtime(p));
/** nobody visits the fridge or the bathroom for fun: above this line such a need keeps quiet */
const lineOf = (p, n) => n === 'hunger' ? (G.out ? 70 : mealtime() ? 62 : 30) : n === 'bladder' ? (bedtime(p) ? 50 : 25) : n === 'hygiene' ? (hour() > 6 && hour() < 9.5 ? 60 : 25) : 101;
const hungry = () => fam().filter(q => !q.away && q.age !== 'baby' && !asleep(q) && q.needs.hunger < 65);
/** food for everybody is on the stove or on the counter */
const supperSoon = p => (G.food?.n > 0 && G.t < G.food.until && !!findPath(...startCell(p), G.food.at)) || present().some(q => q !== p && q.hh && ['dinner', 'grill'].includes(q._cur?.a.key));
/** is it time to cook for the whole house, and is p the one to do it? */
function cookForAll(p) {
  if (supperSoon(p)) return -99; const l = hungry(), kid = l.some(q => q !== p && (q.age === 'child' || q.age === 'toddler')); if (l.length < 2 && !kid) return -99;
  return (mealtime() ? 22 : l.filter(q => q.needs.hunger < 20).length > 1 ? 12 : -12) + (present().some(q => q !== p && q.hh && big(q) && q.age !== 'child' && !asleep(q) && q.skills.cooking > p.skills.cooking + 1) ? -8 : 0);
}
/** what people like to do when nothing presses; what they did last is less tempting */
const TASTE = {
  tv: p => 5.6 - p.pers.active * .25, game: p => 2.4 + p.pers.playful * .25 + (schoolAge(p) ? 1.5 : 0), chat: p => 1.5 + p.pers.outgoing * .2 + (p.age === 'teen' ? 1.5 : 0), read: p => 5.4 - p.pers.playful * .25 + (p.asp === 'knowledge' ? 1.5 : 0), paint: p => 2.8 + p.skills.creativity * .3, piano: p => 3 + p.skills.creativity * .3, guitar: p => 3 + p.skills.creativity * .3,
  chess: p => 2.6 + p.skills.logic * .3 + (p.asp === 'knowledge' ? 1.5 : 0), stargaze: p => hourDark() ? 4 + (p.asp === 'knowledge' ? 1.5 : 0) : .5, dance: p => 1.4 + (p.pers.active + p.pers.playful) * .2, toys: () => 6, soak: p => 4.5 + (p.asp === 'pleasure' ? 1.5 : 0), fish: () => 3.6, ducks: () => 3, swing: p => p.age === 'child' ? 5.5 : 2.6, pinball: p => 2.6 + p.pers.playful * .3, tinker: p => 1.2 + p.skills.mechanical * .4, sit: () => 1.6, admire: () => 1.6,
  studycook: p => p.asp === 'knowledge' ? 2.8 : 0, studymech: p => p.asp === 'knowledge' ? 2.8 : 0, studyclean: p => p.asp === 'knowledge' ? 2.4 : 0,
};
/** how much p wants to lie down on o: a whole night in the own bed, a nap by day only when really tired */
function drowsy(p, o, k) {
  const e = p.needs.energy, night = bedtime(p); if (k === 'nap') return night ? (e < 50 ? 14 : 0) : e < -30 && hour() < bedHour(p) - 2 ? 8 + (-30 - e) * .3 : 0;
  let s = night && e < 75 ? 60 + (75 - e) * .3 : e < -60 ? 22 + (-60 - e) * .7 : 0; if (!s) return 0; if (p.needs.bladder < 0 || p.needs.hunger < -30) s *= .35;
  const by = (o._u || []).filter(i => i != null && i !== p.id).map(byId), pa = partnerOf(p); if (by.some(q => q && q !== pa)) s -= 26; else if (pa && by.includes(pa)) s += 14; if (p.bed === o.id) s += 12; else if (fam().some(q => q !== p && q !== pa && q.bed === o.id)) s -= 14; return s * (.7 + Qo(o) * .3);
}
/** the lift or the bus comes soon: a plate and the toilet count as they will feel by the afternoon */
const soonOut = p => { const h = hour(); return p.hh && !G.out && (p.job && workday(p) && p.jDay !== day() && h > jobH(p)[0] - 3 && h < jobH(p)[0] || schoolAge(p) && isSchoolDay() && p.wDay !== day() && h > 5.5 && h < 8); };
function decide(p) {
  const later = soonOut(p) ? 35 : 0;
  const c = [], vis = !p.hh, E = G.event, com = E && !vis && (p.id === E.host || E.ids.includes(p.id)), odd = vis ? p.head && headAct(p) : oddAct(p); if (odd) return odd; // com: p has company to look after
  if (E && vis && E.ids.includes(p.id) && p.needs.bladder > -40) { // guests like to do what the host does
    const H = byId(E.host), a = H && !H.away && H._cur?.a; if (a?.o && a.key !== 'pee' && ACTS[a.key]?.v && chance(.65) && L.objs.includes(a.o) && ACTS[a.key].ok(p, a.o) && (freeSlot(p, a.o) >= 0 || !OBJ[a.o.type].slots?.length)) return objAct(a.key, a.o, true);
    if (H && !H.away && !H._hold && !H._busySoc && !offNow(H) && !(H._res > G.t) && !asleep(H) && chance(.6)) { const o = socialOptions(p, H).filter(([, k]) => { const S = SOCIAL[k]; return !S.status && !S.mean && (!S.rom || E.k === 'date') && acceptChance(p, H, S, k) > 0; }); if (o.length) return socialAct(talkPick(p, H, o)[1], H, true); } }
  for (const o of L.objs) {
    if (o.fire || p._bad[o.id] > G.t - 90) continue; const d = OBJ[o.type]; if (vis && roomAt(o.x + .5, o.z + .5) === 0 && !d.slots) continue;
    for (const k of d.acts) { const A = ACTS[k]; if (!A || !A.ad || (vis && !A.v)) continue; if (!A.ok(p, o) || ((ALONE[k] || (d.slots?.length === 1 && d.slots[0].on)) && G.people.some(q => q !== p && !q.away && (q._cur?.a || q._q?.[0])?.o === o))) continue; if (d.slots && d.slots.length && freeSlot(p, o) < 0 && k !== 'tv') continue; let s = 0; for (const n in A.ad) { const e = later && (n === 'hunger' || n === 'bladder') ? later : 0; if (p.needs[n] < lineOf(p, n) || e && p.needs[n] < 62) s += A.ad[n] * pull(p.needs[n] - e); } if (A.auto) s += A.auto(p, o); if (k === 'sleep' || k === 'cribsleep' || k === 'nap') s = drowsy(p, o, k); if (com && k === 'nap' && p.needs.energy > -50) s = 0; if (TASTE[k]) { const i = (p._did || []).indexOf(k); s = (s + TASTE[k](p) * (p.needs.fun > 92 ? .8 : 1)) * (i < 0 ? 1 : .35 + i * .13); } if (s > 0) c.push([s * bent(p, k, o) * whim(p, k, o) * homePull(p, o) * rnd(.75, 1.25) * (vis && o.z >= STOREY && !['pee', 'wash'].includes(k) ? .12 : 1) / (1 + way(p, o) * .035), null, k, o]); }
  }
  if (!little(p)) for (const q of present()) {
    if (q === p || q.svc || q.ghost || p.rel[q.id]?.room > day() || asleep(q) && !little(q) || (!q.hh && !q.visit) || (!p.hh && !p.visit) || p._bad['who:' + q.first] > G.t - 20) continue; const near = 1 / (1 + way(p, q) * .05);
    if (little(q)) { if (!grown(p) && p.age !== 'teen' || !p.hh) continue; for (const [k, n] of [['feed', 'hunger'], ['change', 'bladder'], ['bathe', 'hygiene'], ['cuddle', 'social'], ['cuddle', 'comfort'], ['peek', 'fun']]) if (!(k === 'change' && q.potty)) { const s = pull(q.needs[n]) * 95; if (s > 7 && !q._hold && !present().some(w => w !== p && w._cur?.a.key?.startsWith('care:'))) c.push([s * near, careAct(k, q, true)]); } if (q.needs.comfort < -20 && !q._on && !q._hold && q.age === 'baby') c.push([has('crib').length && L.objs.some(o => isA(o, 'crib') && freeSlot(q, o) >= 0) ? 16 : 0, careAct('tuck', q, true)]); if (q.needs.energy < (bedtime(q) ? 40 : -10) && !q._on && !q._cur?.a.key?.includes('sleep') && L.objs.some(o => isA(o, 'crib') && freeSlot(q, o) >= 0)) c.push([40, careAct('tuck', q, true)]); c.push(...talkLittle(p, q, near)); continue; }
    if (q._hold || q._busySoc || offNow(q) || atStove(q) || partnerOf(p) !== q && ['pee', 'shower', 'bath'].includes(q._cur?.a.key) || !talkWorth(p, q, near, c)) continue; const o = socialOptions(p, q).filter(([, k]) => { const S = SOCIAL[k]; if (S.status || S.split || S.item || S.if && p.hh || letBe(q, S)) return false; if (isMad(p, q)) return S.peace ? chance(.3) : S.mean && !(p._spat > G.t - 180); if (S.mean) return p.pers.nice < 5 && (q._mad > G.t - 200 || rel(p, q).d < 0 || chance(.05 * (5 - p.pers.nice))); if (S.rom) return (partnerOf(p) === q) || (!partnerOf(p) && !partnerOf(q) && chance(p.asp === 'romance' ? .5 : .16)); return true; });
    if (!o.length) continue; const [, k] = talkPick(p, q, o), S = SOCIAL[k]; let s = talkPull(p, q, k) + 42 * pull(p.needs.social) + 3.5 + (S.tr ? (p.pers[S.tr] - 5) : 0) + (partnerOf(p) === q && S.rom ? 3 : 0) + (S.fun || 0) * .4 * pull(p.needs.fun); if (com && !S.mean && (q.id === E.host || E.ids.includes(q.id))) s += 3; if (isMad(p, q)) { s = 12; } if (acceptChance(p, q, S, k) < -5 && !S.mean) s *= .15; if (!E && !vis && q.hh && p.needs.social > 0) s *= clamp((G.t - (p._soc ?? -99)) / 75, .1, 1); c.push([s * near * bentSoc(p, q) * talkLuck, socialAct(k, q, true)]);
  }
  if (G.food?.n > 0 && G.t < G.food.until && p.needs.hunger < (mealtime() ? 65 : 45) && !(p._bad.eatserved > G.t - 40) && findPath(...startCell(p), G.food.at)) c.push([40 + 80 * pull(p.needs.hunger), { n: 'Eat', ic: '🍽️', auto: true, key: 'eatserved', gen: grabFood }]);
  petWill(p, c);
  ownWill(p, c); whimCap(p, c); c.sort((a, b) => b[0] - a[0]); const t = c[0]; if (!t || t[0] < 3) return null; const w = whimDue(p, c) || whimPick(c), r = w[1] || objAct(w[2], w[3], true); p._did = [r.key, ...(p._did || []).filter(k => k !== r.key)].slice(0, 5); return r;
}

/* ---------- time ---------- */
/* teenagers work three afternoons a week, for pocket money */
const jobH = p => p.job.pt ? [16, 19] : workHours(p.job), jobOff = p => p.job.pt ? [1, 3, 5, 6] : JOBS[p.job.t].off, jobPay = p => Math.round(JOBS[p.job.t].pay[p.job.level] * workRate(p));
function workday(p) { return p.job && !onLeave(p) && p.offD !== day() && !jobOff(p).includes(weekday()); }
const isSchoolDay = () => weekday() < 5;
function dueSoon(p) { const h = hour(); if (p.job && workday(p) && p.jDay !== day()) { const s = jobH(p)[0]; if (h > s - 1.6 && h < s + 1) return true; } if (schoolAge(p) && isSchoolDay() && p.wDay !== day()) return h > 6.6 && h < 9; return false; }
const CURB = [14, LD + 1];
/** where people wait for a car, and a place there that nobody has taken yet */
const KERB = [0, 1, -1, 2, -2, 3, -3].flatMap(a => [[CURB[0] + a, LD + 1], [CURB[0] + a, LD]]).sort((a, b) => Math.abs(a[0] - CURB[0]) + (LD + 1 - a[1]) * 1.5 - Math.abs(b[0] - CURB[0]) - (LD + 1 - b[1]) * 1.5);
function toKerb(p) { const t = taken(p), c = KERB.find(c => !t.has(pi(...c))) || CURB; p.x = c[0] + .5; p.z = c[1] + .5; }
/** which cells can be walked to from here, at most n of them */
function pocket(x, z, n) { const seen = new Set(), st = [[x, z]]; while (st.length && seen.size < n) { const [a, b] = st.pop(), k = a + ',' + b; if (seen.has(k)) continue; seen.add(k); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (canStep(a, b, i, j)) st.push([a + i, b + j]); const up = links.get(pi(a, b)); if (up) for (const l of up) st.push([l[0] % PW + PX, Math.floor(l[0] / PW)]); } return seen; }
/** squeezes past furniture that walls somebody in; a proper room without a door still keeps them */
function squeezeOut(p) {
  if (p.away || p._on || p.ghost || p.age === 'baby') return; const x = Math.floor(p.x), z = Math.floor(p.z), own = pocket(x, z, 5); if (own.size > 4) return;
  for (let r = 1; r < 4; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && walkable(x + a, z + b) && roomAt(x + a, z + b) === roomAt(x, z) && !own.has(x + a + ',' + (z + b)) && pocket(x + a, z + b, 5).size > 4) { p.x = x + a + .5; p.z = z + b + .5; return; }
}
/** sends a car for something that is due and says when it stands at the kerb */
function carHere(w, due, color, x, wait, bus) { if (G.t < due - 8) return false; if (!w._c) { w._c = (bus && cars.find(c => c.bus && !c.left)) || sendCar(color, x, wait); w._c.bus = bus; w._ct = G.t; } return G.t >= due && (speed > 2 || w._c.here || G.t - w._ct > 14); }
/** the visible body starts at the door of that car */
function outOf(p, c) { if (c?.here && c.x < c.stop + 4 && p._r) { p._v = { x: c.x + rnd(-.5, .8), z: LD + 2.5, path: [{ x: p.x, z: p.z, walk: 1, f: Math.PI }], key: 0, back: null, t: 0, ox: 0, oz: 0, n: frameNo }; p._f = Math.PI; } }
/** waits for the car and walks up to it */
function* getIn(p, c) {
  let w = 0; pose(p, 'idle'); while (cars.includes(c) && !c.here && w < 12) { p.face = 0; w += yield; }
  if (c.here && !c.left && p._v) { p._v.path = [{ x: c.x + rnd(-.5, .8), z: LD + 2.5, walk: 1, f: 0 }]; for (w = 0; p._v.path?.length && w < 1.5; w += yield) c.wait = Math.max(c.wait, .8); }
}
function* leaveFor(p, k, until, n, c) {
  p._rush = 1; try { const ok = yield* goto(p, KERB); p._rush = 0; if (!ok) { note(`${p.first} cannot reach the street`, '🚧', p, 1); return; } if (c) yield* getIn(p, c); } finally { if (c && --c.need < 1) c.wait = Math.min(c.wait, .6); }
  p.away = { k, until, n }; p.x = CURB[0] + .5; p.z = CURB[1] + .5; }
function dailyRoutine(p) {
  if (!p.hh || p.brk || (p.away && p.away.k !== 'home')) return; const h = hour(), D = day(), sch = schoolAge(p);
  const go = (k, end, n, ic) => {
    const until = D * 1440 + end * 60; if (p.away) { p.away = { k, until, n }; return; } // left from home while the others are out
    if (p._hold) p._hold = null; stopAll(p); if (p._on) release(p); const bus = k === 'school', c = (bus && cars.find(c => c.bus && c.need && !c.left)) || sendCar(bus ? '#f2b134' : pick(['#3f7f86', '#b8473a', '#e9e4d6', '#3d5a98']), CURB[0], 45); c.bus = bus; c.need = (c.need || 0) + 1; snd('horn'); note(k === 'school' ? `The school bus is here for ${p.first}` : `${p.first}’s lift to work is here`, ic, p); enqueue(p, { n, ic, auto: false, key: 'commute', gen: q => leaveFor(q, k, until, n, c) }); };
  if (p.job && workday(p) && p.jDay !== D) { const [s, e] = jobH(p); if (h >= s - .7 && h < s + 1) { p.jDay = D; go('work', e, 'Go to work', JOBS[p.job.t].ic); } }
  if (sch && isSchoolDay() && p.wDay !== D && h >= 7.4 && h < 9) { p.wDay = D; go('school', 14.5, 'Go to school', '🎒'); }
  if (p.away) return; const missed = (d, b, s) => p[d] === D && p[b] !== D && h > s + 1.5 && p._cur?.a.key !== 'commute' && !p._q.some(a => a.key === 'commute');
  if (p.job && missed('jDay', 'jBack', jobH(p)[0])) { p.jBack = D; p.job.perf -= 30; ev(p, 'missed'); note(`${p.first} missed work. The boss is not amused`, '⏰', p, 1); if (p.job.perf <= -100) fire(p); }
  if (sch && missed('wDay', 'back', 8)) { p.back = D; p.grade = clamp(p.grade - 10, 0, 100); note(`${p.first} skipped school`, '🎒', p, 1); }
}
const needFor = lv => ({ a: [0, 1, 1, 2, 4, 4, 5, 7, 7, 8][lv], b: [0, 0, 1, 1, 2, 3, 4, 5, 6, 7][lv], fr: [0, 0, 0, 1, 2, 2, 3, 4, 4, 5][lv] });
const topLevel = p => p.job.pt ? 2 : 9, workMark = p => p.job.pt ? 60 : 50 + Math.max(2, p.job.level) * 5; // how good the work has to be for the next step
function jobReady(p) { const J = JOBS[p.job.t], n = needFor(p.job.level + 1); return n.a != null && Math.floor(p.skills[J.sk[0]]) >= n.a && Math.floor(p.skills[J.sk[1]]) >= n.b && friendsOf(p).length >= n.fr; }
function fire(p) { const J = JOBS[p.job.t]; note(`${p.first} was let go from ${J.n}`, '📉', p, 1); remember(p, '📉', `Lost the job as ${J.t[p.job.level]}`, 0); ev(p, 'fired'); p.job = null; }
function comeHome(p) {
  const k = p.away.k, car = p.away._c; p.away = null; p[k === 'work' ? 'jBack' : 'back'] = day(); toKerb(p); if (!p._r) freshRig(p, 1); release(p); outOf(p, car); if (G.out) p.away = { k: 'home' }; const n = p.needs, low = (a, v) => n[a] = clamp(n[a] - v);
  if (k === 'work' && p.job) {
    const J = JOBS[p.job.t], m = p._mood; low('energy', 32); low('hunger', 38); low('fun', 26); low('comfort', 22); low('hygiene', 24); n.bladder = clamp(n.bladder - 20, -40, 100); n.social = clamp(n.social + 26); p.job.perf = clamp(p.job.perf + (m > 0 ? m * .15 : Math.max(-25, m * .45)), -100, 120); p.vac = Math.min(9, (p.vac || 0) + .25); const wage = jobPay(p); pay(wage); bump(p, 'earned', wage); if (wage >= 500) ev(p, 'earn'); let t = `${p.first} earned ${money(wage)}`;
    if (p.job.perf >= workMark(p) && p.job.level < topLevel(p) && jobReady(p)) { t = promote(p); if (!p.away) enqueue(p, { n: 'Celebrate', ic: '🎉', auto: true, gen: function* (a) { yield* wait(a, 5, { pose: 'cheer' }); } }); } else if (p.job.perf <= -100) return fire(p); note(workTold(p, t), J.ic, p);
    if (chance(.24)) chanceCard(p);
  } else if (k === 'school') {
    low('energy', 22); low('hunger', 32); low('fun', 18); n.bladder = clamp(n.bladder - 15, -30, 100); n.social = clamp(n.social + 35); const g = p.grade; p.grade = clamp(p.grade + (p.hw ? p.priv ? -14 : -11 : 9) + p._mood * .05, 0, 100); schoolDay(p); if (letter(p.grade) !== letter(g)) { note(`${p.first}’s grade is now ${letter(p.grade)}`, '📝', p, p.grade < g); ev(p, p.grade > g ? 'grade' : 'badgrade'); if (p.grade > 90) { pay(100); remember(p, '🅰️', 'Straight As', 1); } } p.hw = true; note(schTold(p, `${p.first} is home with homework`), '🎒', p); if (chance(.3) && !G.out) { const q = pick(towns().filter(q => q.age === p.age && atHome(q))); if (q) { invite(q, 'came home from school with ' + p.first); q.x = p.x + 1; } }
  }
  freshWants(p);
}
const letter = g => g >= 90 ? 'A' : g >= 75 ? 'B' : g >= 55 ? 'C' : g >= 35 ? 'D' : 'F';
/** one step up the ladder; the fourth step earns a gift from the company */
function promote(p) {
  const J = JOBS[p.job.t]; p.job.level++; p.job.perf = 10; const b = jobPay(p), T = J.t[p.job.level]; pay(b); remember(p, '📈', `Promoted to ${T}`, 1); ev(p, 'promo'); snd('promo'); sparkle(p); bump(p, 'promo');
  if (p.job.level === 1 || p.job.level === topLevel(p)) playFilm('promo', [p], { job: T, key: p.id + '-' + p.job.level });
  if (p.job.level === 4 && !p.job.pt && !G.unl[p.job.t]) { G.unl[p.job.t] = 1; note(`A gift from work: ${OBJ[PERKS[p.job.t]].n}. It waits under Buy, Career`, '🏅', p); } if (p.job.level === 9) news(`${full(p)} is now ${T}`, J.ic);
  return `Promoted! ${p.first} is now ${T}. Bonus: ${money(b)}`;
}
function chanceCard(p) {
  const J = JOBS[p.job.t], own = CARDS.filter(c => c[7] === p.job.t), l = (chance(.5) && own.length ? own : CARDS.filter(c => !c[7])).filter(c => !G.cards.includes(CARDS.indexOf(c))), c = pick(l.length ? l : CARDS.filter(q => !q[7])), kind = c[6] || 'pay', sk = pick(J.sk); G.cards.push(CARDS.indexOf(c)); if (G.cards.length > 14) G.cards.shift();
  dialog({ ic: J.ic, title: `${p.first} at work`, ask: ['card', p.id], text: c[0], buttons: [[c[1], () => {
    if (!p.job) return; const ok = chance(c[3] + p.skills.charisma * .02), v = jobPay(p) * (ok ? 2 : -1); let t = ok ? c[4] : c[5]; snd(ok ? 'want' : 'bad');
    if (kind === 'skill' && ok) { p.skills[sk] = Math.min(10, p.skills[sk] + 1); t += ` +1 ${SKILLS[sk]}`; ev(p, 'skill', sk); } else if (kind === 'level' && ok && p.job.level < topLevel(p)) { note(t, J.ic, p); t = promote(p); } else if (kind === 'level' && !ok && p.job.level > 0 && chance(.4)) { p.job.level--; p.job.perf = 0; t += ` Back to ${J.t[p.job.level]}`; ev(p, 'demoted'); } else if (kind === 'skill') p.job.perf = clamp(p.job.perf - 15); else { pay(v); p.job.perf = clamp(p.job.perf + (ok ? 25 : -20)); t += ` ${ok ? '+' : '−'}${money(Math.abs(v))}`; }
    note(t, J.ic, p, !ok); ui('all'); }], [c[2], () => { }]] });
}
function payBills(p) { if (G.money < G.bill) { note('There is not enough money for the bills', '✉️', p, 1); return; } pay(-G.bill); G.bill = 0; G.billDay = null; note('Bills paid', '✉️', p); ui('money'); }

/* ---------- ages ---------- */
/** outfits for special days that nobody of this age wears */
const outgrown = p => { for (const k in p.fits) if (!forAge(p.fits[k].top, p.age) || !forAge(p.fits[k].bottom, p.age)) delete p.fits[k]; };
function growUp(p, silent) {
  const i = STAGES.indexOf(p.age); if (i >= STAGES.length - 1) return; const was = p.age, fare = fareWell(p); p.age = STAGES[i + 1]; p.days = 0; outgrown(p); if (p._cur) finish(p, true); if (p._on) release(p); p._y = 0; p._carried = null;
  if (p.age === 'adult' && p.job?.pt) p.job.pt = 0; if (p.age === 'adult' && p.hh) { p.grad = letter(p.grade); if (p.grad === 'A') { pay(500); note(`${p.first} leaves school with top marks: $500, and a head start in any career`, '🎓', p); } }
  if (p.age === 'elder') { p.look.oldHair = p.look.hairc; p.look.hairc = 7; if (p.job && p.hh) p.ret = 1; else if (p.job) { p.pension = pensionOf(p); note(`${p.first} retires with a pension of ${money(p.pension)} a day`, '🌅', p); p.job = null; } } else if (was !== 'adult') { const l = randomLook(p.g, p.age); Object.assign(p.look, { top: l.top, topc: l.topc, bottom: l.bottom, botc: l.botc, shoe: l.shoe }); if (was === 'baby') p.look.hair = l.hair; }
  for (const n in NEEDS) if (n !== 'room') p.needs[n] = Math.max(p.needs[n], 50); if (was === 'baby') { p.x = Math.floor(p.x) + .5; p.z = Math.floor(p.z) + .5; if (blockDirty) refreshBlock(); const c = findNearCell(p); p.x = c[0] + .5; p.z = c[1] + .5; }
  if (G.event && [G.event.host, ...G.event.ids, ...fam().map(q => q.id)].includes(p.id)) score(30); aged(p, was, fare);
  freshRig(p); pose(p, 'idle'); if (!p.away) burst(p.x, 1.2, p.z, 70, ['#ffe28a', '#ffffff', '#e8604c', '#6bbf73', '#4aa3d8'], { v: 1.4, up: 2.4, size: .07 }); snd('birthday'); note(`${fare < 0 ? 'That could have gone better.' : 'Happy birthday!'} ${p.first} is now ${p.age === 'adult' || p.age === 'elder' ? 'an' : 'a'} ${STAGE[p.age].n.toLowerCase()}`, '🎂', p, fare < 0); remember(p, '🎂', `Became ${p.age === 'adult' || p.age === 'elder' ? 'an' : 'a'} ${STAGE[p.age].n.toLowerCase()}`, fare >= 0); if (fare) remember(p, fare > 0 ? '🌟' : '🥀', p.age === 'elder' ? (fare > 0 ? 'Is an elder now, and does not mind at all' : 'Grew old with a stone in the shoe') : fare > 0 ? 'Grew up well' : 'Grew up badly', fare > 0);
  if (fare > 0) ev(p, 'growwell'); for (const id of p.parents) { const q = byId(id); if (q && fare >= 0) ev(q, 'birthday', p.id); } if (p.age === 'child') { p.asp = 'growup'; p.wants = []; rollWants(p); } if (p.age === 'teen') { p.asp = 'fortune'; chooseAspiration(p); } ui('all');
  playFilm('birthday', [p], { age: p.age, key: p.id + p.age });
}
function findNearCell(p, no) { const x = Math.floor(p.x), z = Math.floor(p.z); for (let r = 0; r < 9; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && walkable(x + a, z + b) && cost[pi(x + a, z + b)] < 4 && !no?.has(pi(x + a, z + b))) return [x + a, z + b]; return [13, LD]; }
function die(p, why, how = 'age') {
  playFilm('death', [p]);
  const finishIt = () => { for (const q of fam()) if (q !== p) { ev(q, 'died', p.id); remember(q, '🕯️', `${p.first} passed away`, 0); q.needs.social = clamp(q.needs.social - 40); stopAll(q); if (big(q)) enqueue(q, { n: 'Grieve', ic: '🕯️', auto: true, gen: function* (a) { yield* ownSpot(a); yield* wait(a, 25, { pose: 'cry' }); } }); } burst(p.x, 1, p.z, 80, ['#ffffff', '#ffe9b0', '#cfe8ff'], { v: .7, up: 2.4, g: -.4, size: .09, glow: 1.6, life: 3 }); const c = findNearCell({ x: p.x, z: p.z }); if (p._cur) finish(p, true); release(p); const u = [[c[0], c[1]], [2, 2], [3, 2], [2, 4]].find(q => canPlace('urn', q[0], q[1], 0)); if (u) addObj('urn', u[0], u[1], 0, 0, { name: full(p), who: p.id, seen: day() }); news(`${full(p)} ${why}`, '🕯️'); bury(p, how); note(`${full(p)} ${why}. ${cap(they(p))} will be missed`, '🕯️', null, 1); snd('sad'); if (G.sel === p.id) G.sel = fam()[0]?.id; ui('all'); if (!fam().length) extinct(); };
  const pl = p.age !== 'elder' && fam().filter(q => q !== p && big(q) && rel(q, p).l > 25)[0]; p._dying = 1; if (!pl) return finishIt();
  dialog({ ic: '🕯️', title: `${p.first} is slipping away`, ask: ['die', p.id, why, how], text: `${pl.first} may plead for ${them(p)}. The closer the two are, the better the chance.`, buttons: [['Plead', () => { if (chance(.35 + rel(pl, p).l / 160)) { p._dying = 0; p.starve = 0; for (const n in NEEDS) p.needs[n] = Math.max(20, p.needs[n]); note(`${p.first} was given a second chance`, '🤍', p); snd('fanfare'); sparkle(p); remember(pl, '🤍', `Saved ${p.first}’s life`, 1); } else finishIt(); }], ['Let go', finishIt]] });
}
/** colours come from the parents, and now and then from a grandparent */
const gene = (a, b, f) => { const g = [a, b].flatMap(p => (p.parents || []).map(info)).filter(Boolean); return f((g.length && chance(.22) ? pick(g) : pick([a, b])).look); };
function mixLook(a, b, g) { const r = randomLook(g, 'child'), A = a.look, B = b.look; return mixFace({ ...r, skin: clamp(Math.round(lerp(A.skin, B.skin, rnd())), 0, 6), hairc: gene(a, b, l => l.oldHair ?? l.hairc), eyes: gene(a, b, l => l.eyes), fw: clamp(lerp(A.fw, B.fw, rnd()) + rnd(-.15, .15), 0, 1), jaw: clamp(lerp(A.jaw, B.jaw, rnd()), 0, 1), nose: clamp(lerp(A.nose, B.nose, rnd()) + rnd(-.15, .15), 0, 1), glasses: false }, A, B); }
/** the name the player chooses also goes into the memories and the chronicle, which were written at the birth */
function nameBaby(k, v) { if (v && v !== k.first) { const o = `${k.first} was born`, n = `${v} was born`; k.first = v; for (const q of G.people) { const m = q.mem.find(m => m.tx === o); if (m) m.tx = n; } const c = G.chron.find(c => c.t === o); if (c) c.t = n; } ui('all'); }
/** how: nothing = the stork, 1 = born at home, 2 = the second of twins */
function birth(par = G.stork.par, how) {
  G.st.born = (G.st.born || 0) + 1; const [a, b] = par.map(byId); if (!how) G.stork = null; const M = a || b; if (!M) return; const g = pick(['f', 'm']), A = a || M, B2 = b || M; const pers = {}; for (const k in TRAITS) pers[k] = clamp(Math.round((A.pers[k] + B2.pers[k]) / 2 + rnd(-2.5, 2.5)), 0, 10);
  const k = mkPerson({ g, age: 'baby', hh: true, last: M.hh ? M.last : B2.last, look: mixLook(A, B2, g), pers, asp: 'growup', parents: how || info(par[0]) && info(par[1]) ? [...par] : [...new Set([A.id, B2.id])] }); initRun(k); G.people.push(k); freshRig(k);
  for (const q of G.people) if (q !== k && (q.hh || k.parents.includes(q.id))) { const par = k.parents.includes(q.id), sib = q.parents.some(i => k.parents.includes(i)); setKin(q, k, par ? 'child' : sib ? 'sibling' : 'family', par ? 'parent' : sib ? 'sibling' : 'family'); const R = rel(q, k), S = rel(k, q); R.d = S.d = par ? 60 : 30; R.l = S.l = par ? 45 : 20; R.met = S.met = 1; }
  const cr = L.objs.find(o => isA(o, 'crib') && freeSlot(k, o) >= 0); if (cr) { const c = cellsAround(cr)[0] || [cr.x, cr.z]; k.x = c[0] + .5; k.z = c[1] + .5; sitOn(k, cr, 0, 'baby'); } else { const no = taken(k), d = doorCell().inn, c = findNearCell(M.away ? { x: 13, z: 13 } : M, { has: i => no.has(i) || !findPath(...d, [[PX + i % PW, Math.floor(i / PW)]]) }); lieAt(k, c[0] + .5, c[1] + .5, 0, 0); } pose(k, 'baby');
  burst(k.x, 1, k.z, 60, ['#ffd9e2', '#cfe8ff', '#ffffff'], { v: 1.2, up: 2 }); snd('baby'); for (const q of [A, B2]) { ev(q, 'baby'); remember(q, '👶', `${k.first} was born`, 1); } ui('all');
  playFilm('birth', [k]); welcomeBaby(k); dontMiss(k);
  dialog({ ic: '👶', title: g === 'f' ? 'It’s a girl!' : 'It’s a boy!', ask: ['name', k.id], text: how > 1 ? 'And there is another one! What is the name?' : how ? 'A new face looks around and is not impressed yet. What is the name?' : cr ? 'The stork left a bundle in the crib. What is the name?' : 'The stork left a bundle on the floor, as there is no crib yet. What is the name?', input: k.first, buttons: [['Welcome home', v => { nameBaby(k, v); if (!cr) note('There is no free crib. You will find one under Kids', '🌙', k); }]] });
}

/* ---------- neighbours, visits ---------- */
function doorCell() { for (const k in L.walls) if (L.walls[k].t === 1 && +k.split(',')[1] < STOREY) { const [a, b] = sides(k), A = roomAt(...a), B2 = roomAt(...b); if (!A !== !B2) { const o = A ? b : a; if (findPath(CURB[0], CURB[1], [o])) return { out: o, inn: A ? a : b }; } } return { out: [13, LD - 4], inn: [13, LD - 5] }; }
function bring(q, x) { q.away = null; q.x = x; q.z = LD + 1.5; q._q = []; q._cur = null; q._on = null; q._hold = null; q._pose = 'idle'; q._y = 0; for (const n in NEEDS) q.needs[n] = irnd(30, 80); if (!q._r) freshRig(q, 1); }
function invite(q, why) { if (!atHome(q)) return; bring(q, chance(.5) ? -8 : LW + 8); q.visit = G.t + 300; const d = doorCell(); enqueue(q, { n: 'Visit', ic: '🚪', auto: false, gen: function* (p) { yield* goto(p, [d.out]); pose(p, 'wave'); bubble(p, '👋'); snd('bell'); note(`${q.first} ${why || 'is here'}`, '🚪', q); yield* wait(p, 3); yield* goto(p, [d.inn]); } }); }
function goHome(q) { q.visit = null; stopAll(q); enqueue(q, { n: 'Go home', ic: '🏠', auto: false, gen: function* (p) { bubble(p, '👋'); if (p.hh) return; const x = p.x > LW / 2 ? LW + 9 : -9; yield* goto(p, [[x, LD + 1], [x, LD]]); if (!p.hh) p.away = { k: 'off' }; } }); }
/** the first evening ends with a promise: somebody leaves supper on the doorstep and comes for the dish in the morning */
function dishLeft() { const q = pick(towns().filter(q => atHome(q) && grown(q))); if (!q) return; G.dish = q.id; G.stock = Math.min(foodCap(), G.stock + 3); note(`${q.first} has put a covered dish on the doorstep. The note says: “Supper. I am coming for the dish tomorrow at ten”`, '🥘'); }
function dishBack() {
  if (!fam().some(f => !f.away)) return; const q = byId(G.dish); G.dish = 0; if (!q || q.hh || !atHome(q)) return; bring(q, chance(.5) ? -12 : LW + 12); G._drop = day(); G._drops = 9;
  enqueue(q, { n: 'Take a walk', ic: '🚶', auto: false, gen: function* (p) { p.visit = G.t + 200; const d = doorCell(); note(`${p.first} is coming for the dish and would not say no to a chair`, '🥘', p); yield* goto(p, [d.out]); snd('bell'); yield* wait(p, 3); yield* goto(p, [d.inn]); } });
}
function stroll() { const c = towns().filter(q => atHome(q) && big(q)); if (!c.length) return; const q = pick(typeof streetStrollers === 'function' ? streetStrollers(c) : c), l = chance(.5); bring(q, l ? -12 : LW + 12); const kn = fam().some(f => f.rel[q.id]?.met), D = day(), in0 = G._drop === D ? G._drops : 0; enqueue(q, { n: 'Take a walk', ic: '🚶', auto: false, gen: function* (p) { yield* goto(p, [[CURB[0] + irnd(-2, 2), LD + 1]]); pose(p, 'wave'); p.face = Math.PI; yield* wait(p, 4); if (in0 < (D < 3 ? 2 : 1) && chance(kn ? .55 : .4) && hour() < 20 && fam().some(f => !f.away)) { G._drop = D; G._drops = in0 + 1; p.visit = G.t + 240; const d = doorCell(); note(`${p.first} from the neighbourhood is dropping by`, '👋', p); yield* goto(p, [d.out]); snd('bell'); yield* wait(p, 3); yield* goto(p, [d.inn]); return; } yield* goto(p, [[l ? LW + 12 : -12, LD + 1]]); if (!p.hh) p.away = { k: 'off' }; } }); }

/* ---------- scored occasions: dates, days out, parties ---------- */
const EVENTS = {
  date: { n: 'Date', ic: '🌹', w: ['A dreadful date', 'An awkward date', 'A sweet date', 'A dreamy date', 'An unforgettable date'] },
  outing: { n: 'Day out', ic: '🧺', w: ['A miserable day out', 'A so-so day out', 'A nice day out', 'A great day out', 'The best day out ever'] },
  party: { n: 'Party', ic: '🎉', w: ['The party was a flop', 'A quiet party. The crisps were nice', 'A good party', 'A really great party', 'A legendary party. People will talk about it for weeks'] },
  birthday: { n: 'Birthday party', ic: '🎂', w: ['A sad little birthday', 'A quiet birthday', 'A cheerful birthday', 'A wonderful birthday', 'A birthday for the history books'] },
  wedding: { n: 'Wedding', ic: '💒', w: ['The wedding was a disaster', 'A stiff sort of wedding', 'A lovely wedding', 'A dream of a wedding', 'The wedding of the decade'] },
};
const evLevel = s => s < 15 ? 0 : s < 40 ? 1 : s < 62 ? 2 : s < 85 ? 3 : 4, isParty = E => E && !['date', 'outing', 'famday', 'school', 'boss'].includes(E.k);
function startEvent(k, host, ids, mins, inv = []) { G.event = { k, host: host.id, ids, inv, s: 30, end: G.t + mins, last: G.t }; if (isParty(G.event)) for (const q of towns()) if (!q.away && q.visit && big(q) && !ids.includes(q.id)) { ids.push(q.id); q.visit = Math.max(q.visit, G.event.end + 20); } ui('all'); } // whoever is here already is a guest, too
function score(v) { const E = G.event; if (!E) return; const was = evLevel(E.s); E.s = clamp(E.s + v * (v > 0 ? 1 - E.s / 150 : 1), 0, 100); if (v > 0) E.last = G.t; const l = evLevel(E.s); if (l > was && l > 1) { snd('want'); const h = byId(E.host); if (h && !h.away) float(h, '♥'.repeat(l), '#d9486b'); } }
function endEvent() {
  const E = G.event; if (!E) return; G.event = null; const host = byId(E.host), l = evLevel(E.s), D = EVENTS[E.k], gs = E.ids.map(byId).filter(Boolean); if (!host || (!gs.length && !isParty(E))) { ui('all'); return; }
  const pts = [0, 200, 600, 1500, 3000][l], who = [host, ...gs.filter(q => q.hh && q !== host)]; for (const p of who) { p.aspPts += pts; p.aspS = clamp(p.aspS + [-25, -5, 8, 20, 35][l]); }
  for (const q of gs) { const R = rel(host, q), S = rel(q, host), v = [-12, -2, 3, 7, 12][l]; for (const [r, k] of [[R, takes(host, q, v)], [S, takes(q, host, v)]]) { r.l = clamp(r.l + v * k); r.d = clamp(r.d + v * k); } }
  if (l >= 3) { const st = isParty(E) ? 'party' : E.k; moment.E = E; for (const p of who) { bump(p, st); ev(p, st); } remember(host, D.ic, D.w[l] + (E.k === 'date' ? ` with ${gs[0].first}` : ''), 1); if (gs[0] && !gs[0].hh && !isParty(E) && E.k !== 'school') G.thanks = { id: gs[0].id, day: day() + (hour() < 9 ? 0 : 1), gift: l > 3 && chance(.6) ? irnd(2, 8) * 25 : 0 }; }
  if (l === 0 && E.k === 'date') { ev(host, 'baddate'); remember(host, '🥀', `A dreadful date with ${gs[0].first}`, 0); }
  for (const q of present()) if (!q.hh && E.ids.includes(q.id)) { if (G.out) q.visit = Math.min(q.visit || 0, G.t + 20); else goHome(q); } snd(l > 2 ? 'fanfare' : l ? 'grade' : 'sad'); if (E.k === 'school') schoolDone(E, l); ui('all');
  dialog({ ic: '★'.repeat(l + 1), body: eventBody(E), title: D.w[l].split('. ')[0], text: `${(D.w[l].split('. ')[1] || '').replace(/([^.!?])$/, '$1.')} ${E.k === 'date' ? `${host.first} and ${gs[0].first}: ${Math.round(E.s)} out of 100.` : `${Math.round(E.s)} out of 100.`}${pts ? ` +${pts.toLocaleString('en-US')} wish points.` : ''}`.trim() });
}
function tickEvent() {
  const E = G.event, h = byId(E.host); if (!h || !h.hh) { G.event = null; ui('all'); return; }
  for (const i of [...E.inv]) if (G.t >= i.t) { E.inv.splice(E.inv.indexOf(i), 1); const q = byId(i.id); if (q && atHome(q)) { invite(q, 'came to the party'); q.visit = E.end + 20; E.ids.push(q.id); } }
  const gs = E.ids.map(byId).filter(q => q && !q.away); for (const q of gs) { const near = dist(q, h) < 4 && !h.away; score(((q._mood > 45 ? (isParty(E) ? .032 : .045) : q._mood < -5 ? -.16 : 0) + (near && !isParty(E) ? .02 : 0)) / Math.sqrt(gs.length)); }
  if (G.t - E.last > 45) score(-.22); if ((E.k === 'date' || E.k === 'school') && !gs.length && !G.trip && G.t > E.last + 5) { endEvent(); return; } if (G.t >= E.end && !G.trip) endEvent();
}
const PARTY = { party: [100, 'House party'], birthday: [150, 'Birthday party'], wedding: [300, 'Wedding party'] };
const partyOk = (k, p) => G.money >= PARTY[k][0] && !G.event && !G.out && hour() > 9 && hour() < 21 && (k === 'party' || (k === 'birthday' ? fam().some(q => big(q) && q.age !== 'elder') : fam().some(q => { const o = partnerOf(q); return o && rel(q, o).s === 'engaged'; })));
function startParty(p, k = 'party') {
  const g = towns().filter(q => atHome(q) && big(q) && (k !== 'party' || q.age !== 'child') && !((q.rel[p.id]?.d || 0) < -20)).sort((a, b) => (p.rel[b.id]?.d || 0) - (p.rel[a.id]?.d || 0)).slice(0, k === 'wedding' ? 7 : 5), w = [p, ...fam()].find(q => { const o = partnerOf(q); return o && rel(q, o).s === 'engaged'; }), par = w && partnerOf(w);
  if (k === 'wedding' && par && !par.hh && atHome(par) && !g.includes(par)) g.unshift(par); startEvent(k, p, [], 300, g.map((q, i) => ({ id: q.id, t: G.t + 4 + i * 9 })));
  if (k === 'birthday' && !L.objs.some(o => o.type === 'cake')) { const c = findNearCell(p); const s = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [2, 0], [0, 2], [-2, 0], [0, -2]].map(([a, b]) => [c[0] + a, c[1] + b]).find(q => canPlace('cake', q[0], q[1], 0)); if (s) { addObj('cake', s[0], s[1], 0, irnd(0, 2)); lotVer++; } }
  note({ party: 'Party! Feed people, put on music and keep them talking', birthday: 'A cake is ready. Blow out the candles when the guests are here', wedding: 'The guests are coming. Say yes while everybody is watching' }[k], EVENTS[k].ic, p); snd('fanfare');
}

/* ---------- going out: the car collects people at the kerb, then the whole lot is swapped ---------- */
const isOpen = (k, h = hour()) => { const [a, b] = PLACES[k].h; return (h >= a && h < b) || h < b - 24; };
const canGo = (p, k) => p.hh && big(p) && !p.away && !(PLACES[k]?.old && p.age === 'child');
/** ids = family members, guests = friends who come along, kind = null | 'date' | 'outing' */
function travel(to, ids, guests = [], kind = null) {
  if (to === 'home' && !G.out) return; if (G.trip) return; const who = ids.map(byId).filter(p => p && canGo(p, to)); if (!who.length) return;
  const fee = to === 'home' ? 0 : PLACES[to].fee * (who.length + guests.length), left = fam().filter(p => !ids.includes(p.id) && !G.out), alone = to !== 'home' && !G.out && left.some(p => little(p) || p.age === 'child') && !left.some(p => !p.away && (grown(p) || p.age === 'teen'));
  if (G.money < fee + (alone ? 40 : 0)) { note('Not enough money for that', '💸'); return; } if (fee) pay(-fee); if (alone) { pay(-40); note('A babysitter stays with the little ones', '🧸'); }
  G.trip = { to, ids: who.map(p => p.id), guests, k: kind, t: G.t, paid: fee + (alone ? 40 : 0) }; const c = G.trip._c = sendCar('#3d8a86', CURB[0], 50); c.need = who.length; snd('horn'); note(to === 'home' ? 'The car is waiting' : `The car is waiting: off to ${PLACES[to].n}`, '🚗'); ui('all');
}
function tickTrip() {
  const T = G.trip; let wait = 0; if (G.people.some(p => p._dying)) return false;
  for (const id of [...T.ids]) { const p = byId(id); if (!p || p.away?.k === 'car') continue; if (p.away || !p.hh) { T.ids = T.ids.filter(i => i !== id); continue; }
    if (!p._cur?.a.trip && !p._q.some(a => a.trip)) { if (p._trip === T.t) { T.ids = T.ids.filter(i => i !== id); note(`${p.first} is staying after all`, '🚗', p); continue; } p._trip = T.t; stopAll(p); enqueue(p, { n: 'Get in the car', ic: '🚗', trip: 1, auto: false, gen: q => leaveFor(q, 'car', null, 'On the way', T._c) }); } wait++; }
  if (wait && G.t < T.t + 50) return false; if (!T.ids.some(i => byId(i)?.away?.k === 'car')) { G.trip = null; if (T.paid) pay(T.paid); note('Nobody got into the car', '🚗'); return false; } travelNow(); return true;
}
/** a free spot indoors; at a public place somewhere in its main hall, or on the lawn of the park */
function insideCell(up) { if (blockDirty) refreshBlock(); const big1 = G.out ? rooms.reduce((m, q, i) => i && q.cells > (rooms[m]?.cells || 0) && m ? i : m || (i ? i : 0), 0) : 0, l = []; for (let z = L.open ? 6 : 0; z < (up ? ROWS : LD); z++) for (let x = 0; x < LW; x++) { const q = roomOf[idx(x, z)]; if ((L.open ? !q : big1 ? q === big1 : q) && walkable(x, z) && cost[pi(x, z)] < 4) l.push([x, z]); } const s = pocket(...CURB, 1e6), f = l.filter(c => s.has(c.join())); return l.length ? pick(f.length ? f : l) : findNearCell({ x: 13, z: LD - 3 }); } // never into a room without a door
/** whoever has just arrived goes in with the others, instead of standing at the gate until something comes to mind or somebody starts a conversation there. Any order goes first */
function lookRound(who) {
  who = who.filter(p => big(p) && !p.away); if (!G.opts.will || !who.length) return; const far = c => Math.abs(Math.hypot(c[0] - CURB[0], c[1] - LD) - 10); let c = G.out ? insideCell() : doorCell().inn; if (G.out) for (let i = 0; i < 9; i++) { const d = insideCell(); if (far(d) < far(c)) c = d; }
  const l = []; for (let a = -4; a < 5; a++) for (let b = -4; b < 5; b++) { const x = c[0] + a, z = c[1] + b; if (lvl(z) === lvl(c[1]) && walkable(x, z) && roomAt(x, z) === roomAt(...c) && cost[pi(x, z)] < 3) l.push([x, z, Math.hypot(a, b)]); } l.sort((a, b) => a[2] - b[2]); if (!l.length) l.push(c);
  who.forEach((p, i) => enqueue(p, { n: 'Look around', ic: '👀', auto: true, key: 'arrive', gen: function* (q) { if (yield* goto(q, l.slice(i * 3, i * 3 + 4).concat([c]).map(([x, z]) => [x, z]))) yield* wait(q, rnd(1, 2.5)); } }));
}
function travelNow() {
  const T = G.trip || { to: 'home', ids: [], guests: [] }, home = T.to === 'home', was = G.out; if (!was) G.calls = G.calls.map(again); G.trip = null; G.t += 10; G.food = G._pz = null;
  const who = fam().filter(p => p.away?.k === 'car' || (home && !p.away && !little(p))); for (const p of G.people) if (!p.hh && !p.away) p.away = { k: 'off' }; G.people = G.people.filter(p => !p.ghost || dropRig(p._r));
  const lot = home ? was.lot : placeLot(T.to); if (home) G.out = null; else if (was) { was.pl = T.to; was.t = G.t; } else G.out = { pl: T.to, lot: L, t: G.t }; clearWorld(); L = G.lot = lot; computeRooms(); refreshBlock();
  who.forEach((p, i) => { p.away = null; toKerb(p); p.face = Math.PI; }); if (home) for (const p of fam()) if (p.away?.k === 'home') { p.away = null; let c = insideCell(); if (p.age === 'baby') c = babyCell(p, c); p.x = c[0] + .5; p.z = c[1] + .5; if (p.age === 'baby') p.crib = L.objs.find(o => isA(o, 'crib') && !fam().some(q => q !== p && q.crib === o.id))?.id || null; } if (!home) for (const p of fam()) if (!p.away && !who.includes(p)) { const a = [p._cur?.a, ...p._q].find(a => a?.key === 'commute'); if (a) p[/school/i.test(a.n) ? 'wDay' : 'jDay'] = day() - 1; p.away = { k: 'home' }; } // whoever was on the way to the lift to work leaves from home
  changeLot(); if (!home) { fillPlace(); const host = byId(T.ids.find(i => who.some(p => p.id === i))) || who[0]; T.guests.map(byId).forEach((q, i) => { if (!q || (!q.hh && !atHome(q))) return; if (!q.hh) { bring(q, CURB[0] + 2.5 + i); q.z = LD + .5; q.visit = G.t + 420; } });
    if (T.k && host) { const ids = T.guests.length ? T.guests : who.filter(p => p !== host).map(p => p.id); if (ids.length) startEvent(T.k, host, ids, T.k === 'date' ? 240 : 300); } for (const p of who) { ev(p, 'visit', T.to); G.been[T.to] = 1; bump(p, 'trips'); } if (host) G.sel = host.id; }
  else if (G.event && !isParty(G.event)) endEvent(); if (byId(G.sel)?.away) G.sel = fam().find(p => !p.away)?.id ?? G.sel; follow = null; Object.assign(cam, { tx: 13, tz: 13 }); splash(home ? 'Home again' : PLACES[T.to].n, home ? '🏡' : PLACES[T.to].ic); ui('all'); autosave();
  lookRound(who); if (!home) playFilm('trip', who, { pl: T.to, key: T.to });
}
/** neighbours who happen to be there, plus somebody behind the counter */
function fillPlace() {
  const P = PLACES[G.out.pl], n = irnd(...P.crowd), c = towns().filter(q => atHome(q) && big(q) && !(P.old && q.age === 'child') && !(q.age !== 'adult' && q.age !== 'elder' && hour() > 22)).sort(() => Math.random() - .5);
  for (const q of c.slice(0, n)) { bring(q, 0); const s = insideCell(); q.x = s[0] + .5; q.z = s[1] + .5; q.visit = G.t + rnd(90, 320); }
  const t = L.objs.find(o => o.type === 'till'); if (t) { const q = svcPerson('staff'); bring(q, 0); const f = dirOf(t.r), [cx, cz] = center(t); q.x = cx - f[0] * .85; q.z = cz - f[1] * .85; q.face = q._f = Math.atan2(f[0], f[1]); q._post = 1; }
}
function tickOut() {
  const P = PLACES[G.out.pl]; if (G.trip) return; if (!fam().some(p => !p.away)) { travelNow(); return true; }
  if (!isOpen(G.out.pl) && G.t - G.out.t > 60) { note(`${P.n} is closing for the night`, P.ic); travel('home', fam().filter(p => !p.away).map(p => p.id)); }
}
function arrive() { const P = PLACES[G.out.pl], c = towns().filter(q => atHome(q) && big(q) && !(P.old && q.age === 'child')); if (!c.length || present().filter(q => q.visit).length >= P.crowd[1]) return; const q = pick(c), d = insideCell(); bring(q, chance(.5) ? -8 : LW + 8); q.visit = G.t + rnd(120, 300); enqueue(q, { n: 'Arrive', ic: '🚶', auto: true, gen: function* (p) { yield* goto(p, [d]); } }); }

/* ---------- people who come to the house on business, wanted or not ---------- */
/** the nearest of these for somebody who was called; what they did not get to three times they leave alone */
const nextJob = (q, c, f) => { const T = c.d.tr || (c.d.tr = {}); for (const i in T) { const o = objById(+i); if (!o || !f(o)) delete T[i]; } const o = L.objs.filter(o => f(o) && !(T[o.id] > 2)).sort((a, b) => way(q, a) - way(q, b))[0]; if (o) T[o.id] = (T[o.id] || 0) + 1; return o; };
const jobDone = (q, c, f, t, ic) => { const o = L.objs.find(o => f(o) && c.d.tr?.[o.id] > 2); if (!o && ic === '🧹') { if (G.tidyDay > day() - 7) return; G.tidyDay = day(); } note(o ? `${q.first} cannot get there: ${OBJ[o.type].n}` : t, ic, q, !!o); }, messy = o => o.type === 'dish' || o.type === 'puddle' || (o.dirt || 0) > 6;
const SVC = {
  cleaner: { n: 'the cleaner', names: ['Olga', 'Bertil'], look: { top: 'tee', topc: 5, bottom: 'trousers', botc: 6 }, car: '#8fc9bd', max: 240, task: (q, c) => { const o = nextJob(q, c, messy); return o && objAct(o.dirt ? 'scrub' : 'clean', o); }, bye: (q, c) => jobDone(q, c, messy, 'The cleaner is done. Everything sparkles', '🧹') },
  fixer: { n: 'the repairer', names: ['Ludo', 'Marit'], look: { top: 'long sleeve', topc: 6, bottom: 'trousers', botc: 6 }, car: '#e9a13b', max: 360, task: (q, c) => { const o = nextJob(q, c, o => o.broken); return o && { n: 'Repair', ic: '🔧', gen: function* (p) { if (!(yield* goto(p, cellsAround(o)))) return; yield* ownSpot(p); const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 24, { pose: 'crouch', prop: 'wrench', tick: dt => { if (chance(dt * .7)) burst(x, .6, z, 4, ['#ffd36b', '#ffffff'], { glow: 3, size: .03, g: 4 }); }, until: () => !o.broken }); o.broken = false; } }; }, bye: (q, c) => jobDone(q, c, o => o.broken, 'Everything works again', '🔧') },
  gardener: { n: 'the gardener', names: ['Fern', 'Aldo'], look: { top: 'tee', topc: 3, bottom: 'shorts', botc: 9 }, car: '#5a8d4a', max: 200, task: (q, c) => { const v = L.objs.find(o => o.type === 'veg' && o.g > 0 && o.g < 5 && o.wat !== day()); if (v) return objAct('water', v); const l = L.objs.filter(o => ['roses', 'hedge', 'tree', 'pine'].includes(o.type) && !(c.d.seen || (c.d.seen = [])).includes(o.id)); if (!l.length || c.d.seen.length > 5) return; const o = pick(l); c.d.seen.push(o.id); return { n: 'Trim', ic: '✂️', gen: function* (p) { if (!(yield* goto(p, cellsAround(o)))) return; const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 14, { pose: 'cook', tick: dt => { if (chance(dt * 2)) burst(x, .8, z, 2, ['#6fae58', '#4f8f4f'], { v: .5, g: 2, size: .05 }); } }); } }; } },
  nanny: { n: 'the nanny', names: ['Ottilie', 'Bruno'], look: { top: 'long sleeve', topc: 7, bottom: 'skirt', botc: 6 }, car: '#c9a0c0', max: 900, start: () => note('The nanny is here to look after the little ones', '🧸'), task: (q, c) => { if (!needNanny()) return; const l = fam().filter(p => little(p) && !p.away && !p._hold); if (!l.length) return { n: 'Watch the little ones', ic: '🧸', gen: function* (p) { yield* wait(p, 6); } }; const b = l.sort((x, y) => Math.min(...['hunger', 'bladder', 'hygiene', 'social', 'fun'].map(n => x.needs[n])) - Math.min(...['hunger', 'bladder', 'hygiene', 'social', 'fun'].map(n => y.needs[n])))[0], m = [['feed', 'hunger'], ['change', 'bladder'], ['bathe', 'hygiene'], ['cuddle', 'social'], ['peek', 'fun']].filter(([k]) => !(k === 'change' && b.potty)).sort((x, y) => b.needs[x[1]] - b.needs[y[1]])[0]; return b.needs[m[1]] < 45 ? careAct(m[0], b) : { n: 'Watch the little ones', ic: '🧸', gen: function* (p) { yield* goto(p, around(b)); yield* wait(p, 10); } }; }, bye: (q, c) => { const v = Math.max(20, Math.round((G.t - c.at) / 60 * 12)); pay(-v); note(`The nanny goes home. That was ${money(v)}`, '🧸'); } },
  fireman: { n: 'the fire brigade', names: ['Ingrid', 'Sander'], look: { top: 'suit', topc: 0, bottom: 'trousers', botc: 11 }, car: '#d9362f', max: 90, start: () => snd('siren'), task: q => { const o = L.objs.find(o => o.fire); q._rush = 1; return o && { n: 'Put out the fire', ic: '🧯', gen: p => extinguish(p, o) }; } },
  police: { n: 'the police', names: ['Ragna', 'Henk'], look: { top: 'suit', topc: 6, bottom: 'trousers', botc: 6 }, car: '#2f5f9e', max: 90, start: () => { snd('police'); note('The police are here', '🚓'); }, task: q => { const c = G.calls.find(c => c.k === 'burglar' && c.st), b = c && byId(c.id); return b && !b.away && { n: 'Catch the burglar', ic: '🚓', gen: p => arrest(p, b, c, .9) }; }, bye: (q, c) => { if (!c.d.got) note('The police found nobody. They took notes', '🚓'); } },
  burglar: { n: 'a stranger in black', names: ['Slim', 'Whisper'], look: { top: 'long sleeve', topc: 11, bottom: 'trousers', botc: 11, hair: 'crop', hairc: 0 }, quiet: 1, max: 100, start: (q, c) => { c.d.loot = []; c.d.n = irnd(2, 4); dontMiss(q, 'It is the middle of the night, and somebody in black is coming down the lane', '🎭'); }, task: (q, c) => { if (c.d.loot.length >= (c.d.seen ? 2 : c.d.n)) return; const l = L.objs.filter(o => { const d = OBJ[o.type]; return d.p >= 100 && d.p <= 1800 && LOOT.includes(asT(o)) && !d.layer && !inUse(o) && (o.id !== c.d.bad); }).sort((a, b) => OBJ[b.type].p - OBJ[a.type].p).filter((o, i, a) => o.z < STOREY || !a.some(q => q.z < STOREY)).slice(0, 6), o = l.length && pick(l); return o && { n: 'Sneak about', ic: '🎭', gen: p => steal(p, o, c) }; }, done: c => { if (!c.d.loot?.length || c.d.got) return; const v = c.d.loot.reduce((s, o) => s + OBJ[o.type].p, 0); pay(Math.round(v * .4)); for (const p of fam()) { ev(p, 'burgled'); if (big(p)) remember(p, '🎭', 'The house was burgled', 0); } note(`Stolen: ${c.d.loot.map(o => thing(o.type)).join(', ')}. The insurance pays ${money(v * .4)}`, '🎭', null, 1); } },
  staff: { n: 'behind the counter', bio: 'Stands behind the counter.', names: ['Mo', 'Tilly'], look: { top: 'suit', topc: 2, bottom: 'trousers', botc: 6 } },
};
function svcPerson(k) { let q = G.people.find(p => p.svc === k); if (!q) { const g = pick(['f', 'm']); q = mkPerson({ g, age: 'adult', first: SVC[k].names[g === 'f' ? 0 : 1], look: { ...SVC[k].look, ...(g === 'm' && SVC[k].look.bottom === 'skirt' ? { bottom: 'trousers' } : {}) }, bio: SVC[k].bio || `Comes by as ${SVC[k].n}.` }); q.svc = k; q.away = { k: 'off' }; initRun(q); G.people.push(q); } return q; }
/** ask for somebody; they come in that many minutes */
function call(k, mins, d = {}) { if (G.calls.some(c => c.k === k)) return false; G.calls.push({ k, t: G.t + mins, st: 0, d }); return true; }
/** whoever has been paid and is interrupted, because everybody leaves, comes again later */
const HIRED = ['cleaner', 'gardener', 'fixer', 'pest', 'doctor'], again = c => c.st === 1 && HIRED.includes(c.k) && !c.d.done ? { k: c.k, t: G.t + 30, st: 0, d: c.d } : c;
function tickCalls() {
  for (const c of [...G.calls]) {
    const S = SVC[c.k]; if (!c.st) { if (G.t < c.t - (S.quiet ? 0 : 8)) continue; if (G.out || G.trip) { c.t = G.t + 30; continue; } if (!S.quiet && !carHere(c, c.t, S.car, CURB[0] - 3, 12)) continue; const q = svcPerson(c.k); if (!atHome(q)) { q.away = { k: 'off' }; } c.id = q.id; c.st = 1; c.at = G.t; bring(q, S.quiet ? (chance(.5) ? -9 : LW + 9) : CURB[0] - 2.5); if (!S.quiet) outOf(q, c._c); S.start?.(q, c); continue; }
    const q = byId(c.id); if (!q || q.away) { G.calls = G.calls.filter(x => x !== c); S.done?.(c); continue; } if (q._cur || q._q.length || q._hold) continue;
    if (c.st === 1) { const a = G.t - c.at < S.max && S.task(q, c); if (a) { enqueue(q, { ...a, auto: false, save: ['svc'] }); continue; } c.st = 2; S.bye?.(q, c); } goHome(q);
  }
}
const needNanny = () => !G.out && fam().some(p => little(p) && !p.away) && !fam().some(p => !p.away && (grown(p) || p.age === 'teen'));
/** what one person can carry away, and whether somebody (or a cat) has it just now */
const LOOT = ['tv', 'computer', 'stereo', 'telescope', 'easel', 'guitar', 'violin', 'dbass', 'accordion', 'trumpet', 'mic', 'synth', 'tripod', 'typewriter', 'gamebox', 'sciencekit', 'bicycle', 'hoover', 'mirror', 'lamp', 'vase', 'plant', 'nightstand', 'chair'];
/** unpaid bills: up to three things a day, each worth 60 % of its price, the smallest one that covers the rest; never the last toilet, crib, fridge, stove, tub or shower, nor a bed somebody needs. What is still open stays on the bill, and the bailiff comes again in three days */
const KEEPS = { bed1: 'bed', bed2: 'bed', crib: 'crib', toilet: 'toilet', fridge: 'fridge', stove: 'stove', tub: 'wash', shower: 'wash' }, FIXED = ['tree', 'pine', 'hedge', 'pond', 'fountain', 'veg', 'greenhouse', 'mailbox'];
function bailiff() {
  const val = o => OBJ[o.type].p * .6, spots = (g, o) => L.objs.reduce((n, q) => n + (q !== o && KEEPS[asT(q)] === g ? asT(q) === 'bed2' ? 2 : 1 : 0), 0), spare = () => L.objs.filter(o => { const d = OBJ[o.type], k = asT(o); return d.p > 150 && !d.sys && !d.layer && !d.stair && !FIXED.includes(k) && !o.out && !o._run && !o._go && !inUse(o) && !(KEEPS[k] && spots(KEEPS[k], o) < (k === 'bed1' || k === 'bed2' ? fam().filter(p => p.age !== 'baby').length : 1)); }).sort((a, b) => val(a) - val(b));
  let due = G.bill || 0, n = 0, l = spare();
  for (; due > 0 && n < 3 && l.length; n++, l = spare()) { const o = l.find(q => val(q) >= due) || l[l.length - 1]; due -= val(o); note(`Unpaid bills: the bailiff took the ${thing(o.type)}`, '📦', null, 1); removeObj(o); }
  if (n) { lotVer++; refreshRooms(); for (const p of fam()) ev(p, 'repo'); }
  if (due > 50 && l.length) { G.bill = Math.round(due); G.billDay = day() - 2; note(`${money(G.bill)} of the bills are still open. The bailiff comes again in three days`, '✉️', null, 1); } else { G.bill = 0; G.billDay = null; }
}
const inUse = o => !!(o._hid || o.run > G.t || o._g || o._u?.some((_, i) => slotUsed(o, i)) || G.people.some(q => !q.away && (q._use === o || q._cur?.a.o === o)) || G.pets?.some(q => q.a?.o === o.id));
function* steal(p, o, c) {
  const k = cellsAround(o).filter(c => !G.people.some(q => little(q) && !q.away && Math.hypot(q.x - c[0] - .5, q.z - c[1] - .5) < 1.1)); if (!k.length || !(yield* goto(p, k))) { c.d.bad = o.id; return; } const [x, z] = center(o); p.face = angTo(p, x, z); yield* wait(p, 15, { pose: 'crouch', prop: 'sack', tick: dt => { if (chance(dt * .2)) bubble(p, '🤫'); }, until: () => !L.objs.includes(o) || inUse(o) }); if (!L.objs.includes(o) || inUse(o)) { c.d.bad = o.id; return; }
  c.d.loot.push({ type: o.type, x: o.x, z: o.z, r: o.r, c: o.c }); removeObj(o); lotVer++; refreshRooms(); p._carry = 'sack'; pose(p, 'idle', 'sack');
}
/** somebody runs at the burglar; ch = chance to catch */
function* arrest(p, b, c, ch) {
  p._rush = 1; for (let i = 0; i < 8 && !b.away && dist(p, b) > 1.7; i++) if (!(yield* goto(p, around(b), 1))) break; p._rush = 0; if (b.away || dist(p, b) > 2.6) return; stopAll(b); b._hold = p; p._busySoc = 1; p.face = angTo(p, b.x, b.z); b.face = angTo(b, p.x, p.z);
  try { b._pose = 'flail'; yield* wait(p, 8, { pose: 'box', tick: dt => { if (chance(dt * 1.5)) burst((p.x + b.x) / 2, 1, (p.z + b.z) / 2, 4, ['#ffffff', '#ffe28a'], { v: .8, size: .12 }); } }); } finally { b._hold = null; p._busySoc = 0; }
  if (chance(ch)) { c.d.got = 1; const pc = G.calls.find(x => x.k === 'police'); if (pc) pc.d.got = 1; for (const o of c.d.loot || []) { if (canPlace(o.type, o.x, o.z, o.r)) addObj(o.type, o.x, o.z, o.r, o.c); else pay(OBJ[o.type].p); } c.d.loot = []; lotVer++; pay(200); note(`Burglar caught! Everything is back, and there is a reward of $200`, '🚓', p.hh ? p : null); snd('fanfare'); G.st.caught = (G.st.caught || 0) + 1; if (p.hh) { remember(p, '🥊', 'Caught a burglar', 1); p.aspPts += 1000; } b._q = []; b.away = { k: 'off' }; if (p.hh) yield* wait(p, 5, { pose: 'cheer' }); } else { note('The burglar got away', '🎭', null, 1); if (p.hh) { p.needs.comfort = clamp(p.needs.comfort - 40); p._mad = G.t; } goHome(b); }
}
/** is anybody looking? then the house wakes up */
function tickBurglar() {
  const c = G.calls.find(c => c.k === 'burglar' && c.st === 1), b = c && byId(c.id); if (!b || b.away || c.d.seen) return; const ins = roomAt(b.x, b.z) > 0, al = ins && L.objs.some(o => o.type === 'alarm'), w = present().find(p => p.hh && big(p) && !asleep(p) && (dist(p, b) < 4 || (ins && roomAt(p.x, p.z) === roomAt(b.x, b.z)))); if (!al && !w) return;
  c.d.seen = 1; bubble(b, '😱'); note(al ? 'The burglar alarm! The police are on their way' : `${w.first} saw a burglar! Chase them off, or call the police`, '🎭', b, 1); if (al) { snd('alarm'); call('police', 7); for (const p of fam()) if (!p.away && big(p) && asleep(p)) stopAll(p); }
  else if (G.opts.will && grown(w) && w.id !== G.sel) { const o = nearest(w, 'phone'); stopAll(w); if (w.skills.body >= 4) enqueue(w, chaseAct(b)); else if (o) enqueue(w, phoneAct('police', o)); }
}
const chaseAct = b => ({ n: 'Chase the burglar', ic: '🥊', auto: false, save: ['chase'], gen: p => { const c = G.calls.find(c => c.k === 'burglar' && c.st); return c ? arrest(p, b, c, .25 + p.skills.body * .07) : wait(p, 1); } });
function orderFood(p, units = foodCap() - G.stock) { units = Math.min(units, Math.floor(G.money / UNIT)); if (units < 1 || G.deliver) return; pay(-units * UNIT); G.deliver = { t: G.t + 40, n: units }; note('Groceries are on the way', '🛒', p); }

/* ---------- ghosts come out where there are memorials ---------- */
function haunt() {
  const u = L.objs.filter(o => o.type === 'urn' && G.tree[o.who]).map(o => [rnd() * (1 + temper(o)), o]).sort((a, b) => b[0] - a[0])[0]?.[1]; if (!u) return; const t = G.tree[u.who], g = mkPerson({ first: t.first, last: t.last, g: t.g, age: t.age, look: { ...t.look }, pers: [5, 5, 5, 5, t.nice ?? 5], bio: `Passed away on day ${t.died + 1}. Not entirely.` });
  g.ghost = 1; g.who = u.who; g.how = t.how || 'age'; g.mad = temper(u); const [tint, thin] = t.how ? SHADE[t.how] : ['#bfe6ff', .42]; g.away = null; g.till = G.t + rnd(90, 170); initRun(g); const c = findNearCell({ x: u.x, z: u.z }); g.x = c[0] + .5; g.z = c[1] + .5; G.people.push(g); freshRig(g);
  g._r.g.traverse(m => { if (!m.isMesh) return; const one = q => { const n = q.clone(); n.onBeforeCompile = q.onBeforeCompile; n.customProgramCacheKey = q.customProgramCacheKey; n.transparent = true; n.opacity = thin; n.depthWrite = false; if (n.color) n.color.lerp(new THREE.Color(tint), t.how && t.how !== 'age' ? .75 : .55); return n; }; m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material); m.castShadow = false; }); note(g.mad > 1 ? 'Something is in the house, and it is not in a good mood' : 'Something pale moves through the house', '👻', g);
}
function tickGhost(p, dt) {
  if (G.t > p.till || hour() > 5 && hour() < 22) { burst(p.x, 1, p.z, 40, ['#bfe6ff', '#ffffff'], { v: .5, up: 1.6, g: -.3, glow: 1.4 }); dropRig(p._r); G.people = G.people.filter(q => q !== p); return; }
  p._mood = 40; if (p._cur) { advance(p, dt); if (p._pose === 'walk' || p._pose === 'idle') p._pose = 'ghost'; } else if (chance(dt * .2)) { const c = insideCell(1), h = chance(.4) && haunting(p); if (h) { p._cur = { a: h, it: h.gen(p) }; return; } p._cur = { a: { n: 'Drift', ic: '👻', auto: true }, it: goto(p, [c]) }; } else p._pose = 'ghost';
  for (const q of present()) { if (!q.hh || little(q) || asleep(q) || q._spook === day() || dist(q, p) > 2.6) continue; q._spook = day(); ev(q, 'ghost'); bump(q, 'ghost'); const t = G.tree[p.who], own = t && (q.parents.includes(p.who) || q.wed.includes(p.who) || t.parents.includes(q.id)); if (own) { bubble(q, '🤍'); q.needs.social = clamp(q.needs.social + 30); note(`${q.first} and ${p.first} look at each other for a long time`, '👻', q); remember(q, '👻', `Saw ${p.first} again`, 1); } else { if (scared(q, p)) { die(q, 'was frightened to death', 'fright'); return; } ev(q, 'haunted'); q.needs.fun = clamp(q.needs.fun - 20); q.needs.bladder = clamp(q.needs.bladder - 35); remember(q, '👻', `Met the ghost of ${p.first}`, 0); if (!q._hold) { stopAll(q); enqueue(q, { n: 'Scared', ic: '😱', auto: true, gen: function* (a) { bubble(a, '😱'); yield* ownSpot(a); yield* wait(a, 7, { pose: 'flail' }); } }); } } }
}

/* ---------- the family tree remembers people who are gone ---------- */
function bury(p, how = 'age') {
  p.away = { k: 'gone' }; if (p._hold) stopAll(p._hold);
  G.tree[p.id] = { id: p.id, first: p.first, last: p.last, g: p.g, age: p.age, look: p.look, parents: p.parents, wed: p.wed, born: p.born, died: day(), nice: p.pers.nice, how, was: lifeOf(p) }; dropRig(p._r); if (p._cov) peopleG.remove(p._cov); G.people = G.people.filter(q => q !== p); for (const q of G.people) delete q.rel[p.id];
  const ids = Object.keys(G.tree); if (ids.length > 260) { const keep = new Set(), up = i => { const t = G.tree[i]; if (!t || keep.has(+i)) return; keep.add(+i); t.parents.concat(t.wed).forEach(up); }; up(p.id); for (const q of G.people) q.parents.concat(q.wed).forEach(up); for (const i of ids) if (!keep.has(+i) && !L.objs.some(o => o.who === +i)) delete G.tree[i]; }
}
const news = (t, ic) => { G.news.unshift({ d: day() + 1, t, ic }); G.news.length = Math.min(G.news.length, 40); };

/* ---------- households: one is played, the others live their own lives ---------- */
const HF = { money: 3000, bill: 0, billDay: null, stork: null, adopt: null, stock: 24, subs: {}, deliver: null, thanks: null, unl: {}, pizza: null, calls: [] };   // what belongs to a household
const homeOf = p => G.homes.find(h => h.id === p.hid), membersOf = h => G.people.filter(p => p.hid === h.id && !p.svc && !p.ghost);
const lotWorth = l => l ? l.objs.reduce((s, o) => s + OBJ[o.type].p, 0) + Object.keys(l.walls).length * 40 : 12000;
function addHome(n, people, st = {}) { const h = { id: G.nhid++, n, k: pick(people.length < 2 ? ['studio', 'bungalow'] : people.length < 4 ? ['bungalow'] : ['cottage']), lot: null, played: 0, st: { ...JSON.parse(JSON.stringify(HF)), money: irnd(12, 60) * 100, ...st } }; G.homes.push(h); for (const p of people) p.hid = h.id; return h; }
const storeHome = () => { const h = G.homes.find(h => h.id === G.home); h.n = G.fam; h.left = G.t; h.st = {}; for (const k in HF) h.st[k] = G[k]; h.lot = JSON.parse(JSON.stringify(homeLot(), (k, v) => k[0] === '_' ? undefined : v)); h.played = 1; return h; };
/** leave this family and take over another one */
function switchHome(id) {
  if (!fam().length) G.out = G.trip = null; if (id === G.home || G.out || G.trip) return; const h = G.homes.find(h => h.id === id), m = h && membersOf(h); if (!m?.length) return; endEvent(); G.calls = G.calls.map(again).filter(c => !c.st && HIRED.includes(c.k)); if (fam().length) storeHome(); else G.homes = G.homes.filter(o => o.id !== G.home);
  for (const p of G.people) { if (p.hh || !p.away) { p.hh = false; p.visit = null; p.away = { k: 'off' }; } } G.people = G.people.filter(p => !p.ghost || dropRig(p._r)); G.food = G._pz = G.event = null;
  for (const k in HF) G[k] = h.st[k] ?? JSON.parse(JSON.stringify(HF[k])); const gone = h.left ? day() - Math.floor(h.left / 1440) : 0; if (G.billDay != null) G.billDay += gone; for (const x of [G.stork, G.adopt, ...m.map(p => p.preg)]) if (x) { x.t += gone * 1440; if (x.t0) x.t0 += gone * 1440; } G.home = id; G.fam = h.n; clearWorld(); L = G.lot = h.lot || streetLot(h); h.lot = null; const fresh = !h.played; h.played = 1; computeRooms(); refreshBlock();
  for (const p of m) { p.hh = true; p.away = null; if (!p.parents.length && !G.st.root.includes(p.id)) G.st.root.push(p.id); let c = insideCell(); if (p.age === 'baby') c = babyCell(p, c); p.x = c[0] + .5; p.z = c[1] + .5; p.crib = null; p.starve = 0; p.jDay = p.jBack = p.wDay = p.back = day(); for (const n in NEEDS) p.needs[n] = Math.max(p.needs[n], 20); if (p.age === 'baby') p.crib = L.objs.find(o => isA(o, 'crib') && !m.some(q => q !== p && q.crib === o.id))?.id || null; if (big(p) && p.wants.length < 4) rollWants(p); }
  if (fresh) for (const [k, , , , f] of GOALS) if (!G.goals[k] && f()) G.goals[k] = day() + 1; // what they did before you came is done, without a wage for it
  G.sel = (m.find(grown) || m[0]).id; changeLot(); splash(`The ${h.n} family`, '🏡'); ui('all'); autosave();
}
/** some of the family find a place of their own */
function moveOut(ids) {
  const m = ids.map(byId).filter(p => p?.hh && !p.away); if (!m.length || m.length >= fam().length || !m.some(grown)) return null; const share = Math.min(20000, Math.max(0, Math.round(G.money * m.length / fam().length * .6))); if (share) pay(-share); const h = addHome((m.find(grown) || m[0]).last, m, { money: share + 1500 }); if (G.stork?.par.every(i => m.some(p => p.id === i))) { h.st.stork = G.stork; G.stork = null; }
  for (const p of m) { stopAll(p); release(p); p.hh = false; p.visit = null; if (p.age === 'baby') { if (p._hold) stopAll(p._hold); p._carried = p.crib = null; p.away = { k: 'off' }; } else goHome(p); remember(p, '📦', 'Moved into a place of their own', 1); for (const q of fam()) if (q.parents.includes(p.id) || p.parents.includes(q.id)) ev(q, 'nest'); } if (!byId(G.sel)?.hh) G.sel = fam()[0].id; note(`${m.map(p => p.first).join(' and ')} moved out${share ? `, with ${money(share)}` : ''}`, '📦'); news(`${m.map(full).join(' and ')} moved into a place of their own`, '📦'); if (m.some(p => fam().some(q => p.parents.includes(q.id)))) G.st.nest = (G.st.nest || 0) + 1; ui('all'); return h;
}
function newcomers() {
  const last = pick(LASTS.filter(l => !G.homes.some(h => h.n === l))) || pick(LASTS), g = pick(['f', 'm']), age = () => ({ age: 'adult', days: irnd(0, 12) }), m = [mkPerson({ last, g, ...age() })]; if (chance(.5)) { const b = mkPerson({ last, ...age() }); rel(m[0], b).s = rel(b, m[0]).s = 'married'; m[0].wed.push(b.id); b.wed.push(m[0].id); for (const R of [rel(m[0], b), rel(b, m[0])]) { R.d = R.l = 65; R.met = 1; } m.push(b); }
  if (chance(.45)) { const par = [...m], k = mkPerson({ last, age: pick(['child', 'teen']), look: mixLook(par[0], par[1] || par[0], 'f'), parents: par.map(p => p.id) }); for (const p of par) { setKin(p, k, 'child', 'parent'); for (const R of [rel(p, k), rel(k, p)]) { R.d = R.l = 55; R.met = 1; } } m.push(k); }
  for (const p of m) { p.away = { k: 'off' }; p.bio = pick(BIOS); initRun(p); G.people.push(p); offJob(p); } addHome(last, m); news(m.length > 1 ? `The ${last} family moved in` : `${full(m[0])} moved in`, '🚚'); return m;
}
const BIOS = ['Waters the garden in slippers.', 'Has a story about every scar.', 'Never lends out books twice.', 'Whistles while parking.', 'Owns eleven teapots.', 'Runs every morning, or says so.', 'Collects maps of places that are gone.', 'Answers questions with questions.', 'Bakes when nervous.', 'Is writing a very long letter.', 'Can name every bird on the street.', 'Laughs before the joke is over.', 'Wins at board games. All of them.', 'Once met a duke.'];
const offJob = p => { if (p.age === 'adult' && !p.job && !p.idle) { const k = pick(Object.keys(JOBS)); p.job = { t: k, level: clamp(Math.floor(p.days / 5) + irnd(0, 2), 0, 8), perf: 20 }; } };
/** once a day: age, work, love and loss in the houses nobody is playing. Families you have played wait for you. */
function townDay() {
  const live = G.homes.filter(h => h.id !== G.home && !h.played), folk = towns().filter(p => { const h = homeOf(p); return h && !h.played && atHome(p); }), adults = () => folk.filter(p => p.age === 'adult' && G.people.includes(p));
  for (const p of [...folk]) {
    const waits = p.age === 'elder' && p.days >= STAGE.elder.days + p.life - 1 && NEIGHBOURS.some(n => n.first === p.first && n.last === p.last) && (day() < 90 || laneSoft(p) || chance(.94)); // their story has not been opened yet
    if (G.opts.aging && !waits) { p.days++; const S = STAGE[p.age]; if (p.age === 'elder' ? p.days >= S.days + p.life : p.days >= S.days) { if (p.age === 'elder') { news(`${full(p)} died peacefully of old age`, '🕯️'); for (const q of fam()) if (q.rel[p.id]?.l > 30 || q.parents.includes(p.id)) { remember(q, '🕯️', `${p.first} passed away`, 0); note(`Sad news: ${full(p)} passed away`, '🕯️', q, 1); ev(q, 'died', p.id); } heirs(p); bury(p); continue; } offGrow(p); } }
    if (p.age === 'adult') { offJob(p); if (p.job?.level < 9 && chance(.1)) { p.job.level++; if (p.job.level > 7) news(`${full(p)} is now ${JOBS[p.job.t].t[p.job.level]}`, JOBS[p.job.t].ic); } } const s = pick(Object.keys(SKILLS)); if (big(p) && chance(.4)) p.skills[s] = Math.min(10, p.skills[s] + .5);
  }
  townBellies(); for (const h of live) { const m = membersOf(h); if (!m.length) { G.homes = G.homes.filter(x => x !== h); continue; } if (!m.some(grown)) { const s = m.find(p => p.age === 'teen'); if (!s) { const t = G.homes.find(x => x !== h && !x.played && x.id !== G.home && membersOf(x).some(grown) && membersOf(x).length < 7); if (t) { for (const p of m) p.hid = t.id; G.homes = G.homes.filter(x => x !== h); } } } const own = m.filter(p => p.age === 'adult' && p.days > 1 && p.days < 8 && !partnerOf(p) && p.parents.some(i => m.some(q => q.id === i))); if (own.length && G.homes.length < 12 && chance(.2)) { addHome(own[0].last, [own[0]]); news(`${full(own[0])} moved into a place of their own`, '📦'); } h.st.money += m.reduce((s, p) => s + (p.job ? JOBS[p.job.t].pay[p.job.level] * .25 : 0), 0) | 0; }
  if (towns().filter(grown).length < 7 || (G.homes.length < 9 && chance(.05))) newcomers();
}
/** a birthday behind closed doors */
function offGrow(p) { const i = STAGES.indexOf(p.age); p.age = STAGES[i + 1]; p.days = 0; outgrown(p); dropRig(p._r); p._r = null; p._pic = null; if (p.age === 'elder') { p.look.oldHair = p.look.hairc; p.look.hairc = 7; p.job = null; } else { const l = randomLook(p.g, p.age); Object.assign(p.look, { top: l.top, topc: l.topc, bottom: l.bottom, botc: l.botc }); if (i === 0) p.look.hair = l.hair; } if (p.age === 'teen' || (p.age === 'adult' && p.asp === 'growup')) p.asp = pick(['family', 'romance', 'fortune', 'knowledge', 'popularity', 'pleasure']); if (!p.bio) p.bio = pick(BIOS); }

/* ---------- goals for the whole street: [key, text, icon, reward, test] ---------- */
const anyFam = f => fam().some(f), GOALS = [
  ['hello', 'Get to know three neighbours', '👋', 50, () => anyFam(p => towns().filter(q => p.rel[q.id]?.met).length >= 3)], ['job', 'Bring home a first wage', '💼', 50, () => anyFam(p => p.st.earned)], ['cook', 'Cook five times', '🍳', 50, () => fam().reduce((s, p) => s + (p.st.dishes || 0), 0) >= 5], ['friend', 'Make a friend outside the family', '🤝', 100, () => anyFam(p => friendsOf(p).some(q => !q.hh))], ['out', 'Take a trip into town', '🚗', 100, () => anyFam(p => p.st.trips)], ['skill3', 'Reach level 3 in a skill', '🎓', 100, () => anyFam(p => Object.values(p.skills).some(s => s >= 3))], ['promo', 'Get a promotion', '📈', 150, () => anyFam(p => p.st.promo)], ['want10', 'Make ten wishes come true', '⭐', 150, () => fam().reduce((s, p) => s + p.wantsDone, 0) >= 10],
  ['date', 'Have a great date', '🌹', 200, () => anyFam(p => p.st.date)], ['party', 'Throw a great party', '🎉', 200, () => anyFam(p => p.st.party)], ['five', 'See all six places in town', '🗺️', 300, () => Object.keys(PLACES).every(k => G.been[k])], ['veg', 'Harvest your own vegetables', '🥕', 150, () => anyFam(p => p.st.veg)], ['wed', 'Celebrate a wedding', '💒', 250, () => anyFam(p => p.wed.some(i => info(i)) && p.mem.some(m => m.ic === '💒'))], ['baby', 'Welcome a child', '👶', 250, () => G.st.born], ['gift', 'Earn a gift from a career', '🏅', 250, () => Object.keys(G.unl).length], ['best', 'Find a best friend', '💛', 200, () => anyFam(p => G.people.some(q => isBest(p, q) && !q.hh && !kin(p, q)))], ['gradeA', 'Bring home straight As', '🅰️', 200, () => anyFam(p => schoolAge(p) && p.grade > 90)], ['bank', 'Save $15,000', '🏦', 300, () => G.money + (G.bank?.save || 0) >= 15000 && day() > 3], ['roast', 'Cook a Sunday roast', '🍗', 200, () => anyFam(p => p.rec >> 6 & 1)], ['life', 'Fulfil a life wish', '👑', 500, () => anyFam(p => p.lifeDone)],
  ['top', 'Reach the top of a career', '🏔️', 1000, () => anyFam(p => p.job && !p.job.pt && p.job.level === 9)], ['master', 'Master a skill', '🧠', 600, () => anyFam(p => Object.values(p.skills).some(s => s >= 10))], ['nest', 'See a child move into a home of their own', '📦', 500, () => G.st.nest], ['grand', 'Welcome a grandchild', '🍼', 800, () => G.people.some(p => p.parents.some(i => { const q = info(i); return q && q.parents.some(j => G.st.root?.includes(j)); }))], ['ghost', 'Meet a ghost', '👻', 400, () => anyFam(p => p.st.ghost)], ['burglar', 'Catch a burglar', '🚓', 500, () => G.st.caught], ['estate', 'Own a house worth $40,000', '🏰', 1000, () => lotWorth(homeLot()) >= 40000], ['comet', 'Discover a comet', '☄️', 600, () => anyFam(p => p.st.comet)], ['seven', 'Cook a seven-course supper', '🍽️', 800, () => anyFam(p => p.rec >> 11 & 1)], ['gen4', 'Reach the fourth generation', '🌳', 2500, () => G.people.some(p => genOf(p) >= 4)], ['three', 'Reach the top of three careers', '🏆', 2000, () => (G.st.tops || []).length >= 3], ['rich', 'Save $50,000', '💎', 2000, () => G.money + (G.bank?.save || 0) >= 50000],
];
/** generation, counted from the people who founded the family */
const genOf = p => { const f = (q, n) => !q || n > 9 ? 0 : G.st.root?.includes(q.id) ? 1 : Math.max(0, ...q.parents.map(i => { const r = f(info(i), n + 1); return r ? r + 1 : 0; })); return f(p, 0); };
const TITLES = [[0, 'Newcomers'], [6, 'Locals'], [14, 'Known faces'], [22, 'Pillars of the community'], [30, 'Legends of the lane']], goalN = () => Object.keys(G.goals).length, townTitle = () => TITLES.filter(t => t[0] <= goalN()).pop()[1];
function checkGoals() {
  for (const p of fam()) if (p.job && !p.job.pt && p.job.level === 9) { const l = G.st.tops || (G.st.tops = []); if (!l.includes(p.job.t)) l.push(p.job.t); }
  for (const p of fam()) ev(p, G.money + (G.bank?.save || 0) >= 20000 && 'worth');
  for (const [k, t, ic, v, f] of GOALS) { if (G.goals[k]) continue; let ok; try { ok = f(); } catch (e) { console.error('goal ' + k, e); } if (!ok) continue; const was = townTitle(), gift = Math.round(v / 10) * 5; G.goals[k] = day() + 1; pay(gift); for (const p of fam()) if (big(p)) p.aspPts += v; note(`Goal reached: ${t}. +${money(gift)} and ${v} points each`, ic); snd('goal'); if (townTitle() !== was) { const o = Object.values(OBJ).find(o => o.hon === goalN()); note(`The street calls you ${townTitle().toLowerCase()} now${o ? `. New under Buy, Career: ${o.n}` : ''}`, '🏘️'); } }
}
const PHONE = {
  pizza: { n: 'Order pizza ($30)', ic: '🍕', ok: () => G.money >= 30 && !G.out && !G.pizza, f: p => { pay(-30); G.pizza = G.t + 25; note('Pizza is on its way', '🍕', p); } },
  food: { n: 'Order groceries', ic: '🛒', ok: () => !G.deliver && G.stock < foodCap() - 3 && G.money >= UNIT * 5, f: p => orderFood(p) },
  job: { n: 'Ask about jobs', ic: '💼', ok: p => big(p) && p.age !== 'child', f: p => openJobs(p) },
  bills: { n: 'Pay bills by phone', ic: '✉️', ok: () => G.bill > 0, f: p => payBills(p) },
  adopt: { n: 'Adopt a child', ic: '🧒', ok: p => grown(p) && famNext() < 8 && !G.adopt, f: p => { G.adopt = { t: G.t + 720 + rnd(200), par: p.id }; note('The agency will bring a child tomorrow', '🧒', p); } },
  party: { sub: 1, n: 'House party ($100)', ic: '🎉', g: 'Throw a party', ok: p => partyOk('party', p), f: p => { pay(-100); startParty(p); } },
  birthday: { sub: 1, n: 'Birthday party ($150)', ic: '🎂', g: 'Throw a party', ok: p => partyOk('birthday', p), f: p => { pay(-150); startParty(p, 'birthday'); } },
  wedding: { sub: 1, n: 'Wedding party ($300)', ic: '💒', g: 'Throw a party', ok: p => partyOk('wedding', p), f: p => { pay(-300); startParty(p, 'wedding'); } },
  cleaner: { n: 'Cleaner, once ($70)', ic: '🧹', g: 'Services', ok: () => G.money >= 70 && !G.calls.some(c => c.k === 'cleaner'), f: p => { pay(-70); call('cleaner', 25); note('A cleaner is on the way', '🧹', p); } },
  clean2: { n: 'Cleaner, every day ($60)', nm: () => G.subs.cleaner ? 'Cancel the daily cleaner' : 'Cleaner, every day ($60)', ic: '🧽', g: 'Services', ok: () => true, f: p => { G.subs.cleaner = !G.subs.cleaner; note(G.subs.cleaner ? 'A cleaner comes every morning at ten' : 'The cleaner will not come any more', '🧽', p); } },
  garden: { n: 'Gardener, every day ($35)', nm: () => G.subs.gardener ? 'Cancel the gardener' : 'Gardener, every day ($35)', ic: '🌿', g: 'Services', ok: () => L.objs.some(o => OBJ[o.type].cat === 'garden'), f: p => { G.subs.gardener = !G.subs.gardener; note(G.subs.gardener ? 'A gardener comes every morning and waters the vegetables' : 'The gardener will not come any more', '🌿', p); } },
  fix: { n: 'Repairer ($90)', ic: '🔧', g: 'Services', ok: () => G.money >= 90 && L.objs.some(o => o.broken) && !G.calls.some(c => c.k === 'fixer'), f: p => { pay(-90); call('fixer', 25); note('A repairer is on the way', '🔧', p); } },
  brigade: { n: 'Fire brigade', ic: '🚒', ok: () => L.objs.some(o => o.fire), f: () => call('fireman', 5) },
  police: { n: 'Police', ic: '🚓', ok: () => G.calls.some(c => c.k === 'burglar' && c.st === 1 && c.d.seen), f: p => { if (call('police', 5)) note('The police are on their way', '🚓', p); } },
};
const phoneName = (k, p) => PHONE[k].nm ? PHONE[k].nm(p) : PHONE[k].n;
const phoneAct = (k, o) => ({ n: phoneName(k).replace(/ \(.*/, ''), ic: PHONE[k].ic, key: 'phone', save: ['phone', k, o.id], gen: function* (p) { if (!(yield* use(p, o))) return; snd('ring', p); yield* wait(p, k === 'police' ? 2 : 6, { pose: 'phone', prop: 'phone' }); if (PHONE[k].ok(p)) PHONE[k].f(p); else bubble(p, '🤷'); } });
const inviteAct = (q, o) => ({ n: 'Invite ' + q.first, ic: '📞', key: 'phone', gen: function* (p) { if (!(yield* use(p, o))) return; snd('ring', p); yield* wait(p, 5, { pose: 'phone', prop: 'phone' }); if (hour() < 7.5 || hour() > 22) { note(`${q.first} was asleep and is not pleased`, '📞', p, 1); hurt(q, p, -6, 0); return; } if (rel(q, p).d < -20 || isMad(q, p)) { note(`${q.first} hung up`, '📞', p, 1); return; } if (!atHome(q)) { note(`${q.first} is out right now`, '📞', p); return; } p.needs.social = clamp(p.needs.social + 12); invite(q); note(`${q.first} is on the way`, '📞', p); } });
function adoptNow() { const par = byId(G.adopt.par), car = G.adopt._c; G.adopt = null; if (!par) return; const g = pick(['f', 'm']), k = mkPerson({ g, age: 'child', hh: true, last: par.last, parents: [par.id, ...(partnerOf(par)?.hh ? [partnerOf(par).id] : [])] }); initRun(k); G.people.push(k); freshRig(k); k.x = CURB[0] + .5; k.z = CURB[1] + .5; outOf(k, car); for (const q of fam()) if (q !== k) { const pa = k.parents.includes(q.id), sb = !grown(q) || q.parents.some(i => k.parents.includes(i)); setKin(q, k, pa ? 'child' : sb ? 'sibling' : 'family', pa ? 'parent' : sb ? 'sibling' : 'family'); rel(q, k).d = rel(k, q).d = 25; rel(q, k).met = rel(k, q).met = 1; } rollWants(k); note(`Welcome home, ${k.first}!`, '🧒', k); snd('fanfare'); remember(par, '🧒', `Adopted ${k.first}`, 1); const at = k.parents.map(byId).filter(q => q && !q.away && !asleep(q) && !q._hold && !G.out); for (const q of at) { stopAll(q); enqueue(q, socialAct('hug', k), 1); } playFilm('join', [k, at[0]], { adopt: 1 }); ui('all'); }

/* ---------- the tick ---------- */
/** run one step of the current activity; it may ask to be cancelled from within (a fire, a birthday) */
function advance(p, dt) { let r; p._run = 1; try { r = p._cur.it.next(dt); } catch (e) { console.error('action ' + p._cur?.a.n, e); r = { done: true }; } p._run = 0; if (p._abort) { p._abort = 0; finish(p, true); } else if (r.done && p._cur) finish(p); }
/** a crying baby gets somebody out of bed, when the whole house sleeps */
function nightCall(b) {
  const l = present().filter(q => q.hh && (grown(q) || q.age === 'teen')), n = [['feed', 'hunger'], ['change', 'hygiene'], ['cuddle', 'social']].sort((x, y) => b.needs[x[1]] - b.needs[y[1]])[0]; if (!l.length || b._hold || !l.every(q => asleep(q) && q._cur?.a.auto)) return;
  const w = l.sort((x, y) => b.parents.includes(y.id) - b.parents.includes(x.id) || y.needs.energy - x.needs.energy)[0]; stopAll(w); enqueue(w, careAct(n[0], b, true));
}
function tickPerson(p, dt) {
  if (p.away?.k === 'car' && !G.trip) p.away = null; // the trip was called off meanwhile
  if (p.hh && p.away?.k === 'off') { if (G.out) p.away = { k: 'home' }; else { p.away = null; toKerb(p); if (!p._r) freshRig(p); release(p); } return; } if (p.away) { const a = p.away; if (a.until && (G.out || a.k !== 'work' && a.k !== 'school' ? G.t >= a.until : carHere(a, a.until, a.k === 'school' ? '#f2b134' : pick(['#3f7f86', '#b8473a', '#e9e4d6', '#3d5a98']), CURB[0], 4, a.k === 'school'))) comeHome(p); if (p.away?.k === 'home') for (const k in NEEDS) p.needs[k] += ((k === 'energy' ? 65 : 45) - p.needs[k]) * Math.min(1, dt * .006); return; } if (p._dying) return;
  if (p.ghost) { tickGhost(p, dt); return; }
  if (p.svc) { p._mood = 50; if (p._hold) { if (p._hold.away || !p._hold._busySoc) p._hold = null; else return; } if (!p._cur && p._q.length) { const a = p._q.shift(); p._cur = { a, it: a.gen(p) }; } if (p._cur) advance(p, dt); else if (p._pose !== 'idle') pose(p, 'idle'); return; }
  const n = p.needs, sl = asleep(p), P = p.pers;
  for (const k in NEEDS) { if (k === 'room') { const r = clamp(roomScore(p.x, p.z) + homeLike(p)); n.room += (r - n.room) * Math.min(1, dt * .06); continue; } let d = NEEDS[k].dec; if (sl) d *= k === 'energy' ? 0 : k === 'bladder' ? .4 : .3; if (k === 'hygiene') d *= 1.25 - P.neat * .05; if (k === 'social') d *= .7 + P.outgoing * .06; if (k === 'fun') d *= .7 + P.playful * .06; if (k === 'comfort' && p._on) d *= .2; if (k === 'energy' && P.active > 6) d *= .9; if (p.preg) d *= BELLY[k] || 1; if (little(p)) d *= k === 'energy' && p.age === 'baby' ? 2.2 : .8; if (k === 'comfort' && p.age === 'baby' && (p._on || p._carried)) d = -.3; n[k] = clamp(n[k] - d * dt); }
  p._mood = mood(p); p.aspS = p.lifeDone ? Math.max(p.aspS, 85) : p.aspS - aspDrain(p) * dt;
  if (!p.hh) { for (const k of ['hunger', 'energy']) n[k] = Math.max(n[k], 0); n.bladder = Math.max(n.bladder, -70); if (p.visit && (G.t > p.visit || hour() > 23.2) && !(isParty(G.event) && G.event.ids.includes(p.id)) && !G.out) goHome(p); else if (p.visit && G.out && G.t > p.visit && !G.event?.ids.includes(p.id)) goHome(p); }
  if (p._carried) { const q = p._carried, f = [Math.sin(q._f), Math.cos(q._f)]; lieAt(p, q.x + f[0] * .2, q.z + f[1] * .2, q._r.P.q * 1.02, q._f + Math.PI / 2); p._f = p.face; pose(p, p.needs.energy < 10 ? 'sleep' : 'baby'); return; }
  if (p.age === 'baby') { if (n.energy < -20) p._bs = 1; if (n.energy > 92) p._bs = 0; if (p._bs) { n.energy = clamp(n.energy + .36 * dt); if (p._pose !== 'sleep') pose(p, 'sleep'); zzz(p)(dt); } else if (p._pose !== 'baby') pose(p, 'baby'); if (n.bladder < -96) { n.bladder = 60; n.hygiene = clamp(n.hygiene - 50); } if (Math.min(n.hunger, n.hygiene, n.social) < -25 && !p._bs && chance(dt * .16)) { bubble(p, n.hunger < -25 ? '🍼' : n.hygiene < -25 ? '🧷' : '😢'); snd('cry', p); if (G.opts.will && p.hh) nightCall(p); } n.hunger = Math.max(n.hunger, -90); return; }
  if (n.bladder <= -98 && !p._on) { n.bladder = 85; n.hygiene = clamp(n.hygiene - 70); if (p.age !== 'toddler' || !p.walksDiaper) { const [x, z] = footing(p); if (inLot(x, z) && p.age !== 'toddler') { addObj('puddle', x, z); } } if (big(p)) { note(`${p.first} did not make it in time`, '💦', p, 1); ev(p, 'accident'); remember(p, '💦', 'An unfortunate accident', 0); if (!p._hold) { stopAll(p); enqueue(p, { n: 'Embarrassed', ic: '😳', auto: true, gen: function* (a) { bubble(a, '😳'); yield* wait(a, 6, { pose: 'cry' }); } }); } } }
  if (n.energy <= -97 && !sl && !p._hold && !p._on && p._cur?.a.key !== 'faint' && !p._cur?.a.trip) { stopAll(p); if (big(p)) { note(`${p.first} fell asleep on the floor`, '😵', p, 1); ev(p, 'faint'); } enqueue(p, { n: 'Collapsed', ic: '😵', key: 'faint', auto: false, gen: function* (a) { const x = a.x, z = a.z; lieAt(a, x, z, .02, a.face); pose(a, 'sleep'); a._on = { o: {}, si: [], exit: [Math.floor(x), Math.floor(z)] }; yield* wait(a, 200, { r: { energy: .3 }, tick: zzz(a), until: () => a.needs.energy > -40 }); } }); }
  if (n.hunger <= -98 && p.hh) { p.starve = (p.starve || 0) + dt; if (p.starve > 300 && !p.warned) { p.warned = 1; note(`${p.first} is starving and needs food now`, '🍽️', p, 1); } if (little(p)) p.starve = 0; if (G.out) p.starve = Math.min(p.starve, 1300); if (p.starve > 1440) { die(p, 'starved', 'hunger'); return; } } else { p.starve = 0; p.warned = 0; }
  if (p._hold) { if (p._hold.away || !p._hold._busySoc) p._hold = null; else return; }
  if (p._cur?.a.auto && p._q[0] && !p._q[0].auto) finish(p, true); // an order that came while somebody was talking to them
  if (p._cur) { advance(p, dt); return; }
  if (p._q.length) { const a = p._q.shift(); p._cur = { a, it: a.gen(p), t: G.t }; ui('queue'); advance(p, 0); return; }
  if (p._pose !== 'idle' && !POSE_IDLE[p._pose]) pose(p, 'idle'); p._pose = n.bladder < -50 ? 'desperate' : n.energy < -70 ? 'tired' : n.hunger < -75 ? 'hungry' : 'idle';
  if (chance(dt * .035)) { const w = Object.keys(NEEDS).reduce((a, b) => n[a] < n[b] ? a : b); if (n[w] < -30) bubble(p, { hunger: '🍔', comfort: '🛋️', bladder: '🚽', hygiene: '🚿', energy: '🛏️', fun: '🎮', social: '👥', room: '🧹' }[w], 1); }
  if (p._idle > .05 && !(p._bad.room > G.t - 30)) { const x = Math.floor(p.x), z = Math.floor(p.z); if (G.people.some(q => q !== p && !q.away && !q._carried && !q._on && (q._to ? q._to[0] === x && q._to[1] === z : (q._cur || q.age === 'baby' || q.id < p.id) && Math.floor(q.x) === x && Math.floor(q.z) === z))) { p._idle = 0; enqueue(p, makeRoom()); return; } }
  if (p._idle > (p.id === G.sel ? 5 : 1) && G.opts.will && big(p) && !(p._bad.bath > G.t - 12) && bathAt(p.x, p.z)) { p._bad.bath = G.t; const a = leaveBath(p); if (a) { enqueue(p, a); return; } }
  p._idle += dt; const patience = p.id === G.sel ? 9 : 2.5; if (p._idle > patience && (G.opts.will || !p.hh) && (p.hh || p.visit)) { p._idle = rnd(-1, 1.5); const a = decide(p); if (a) enqueue(p, a); else if (chance(.4)) { const c = [Math.floor(p.x) + irnd(-4, 4), Math.floor(p.z) + irnd(-4, 4)]; if (walkable(...c) && cost[pi(...c)] < 3 && (roomAt(...c) || !roomAt(p.x, p.z))) enqueue(p, { n: 'Wander', ic: '🚶', auto: true, gen: function* (q) { yield* goto(q, [c]); } }); } }
  if (!p.hh && !p.visit && !p.away && !p._cur && !p._q.length) p.away = { k: 'off' };
}
const POSE_IDLE = { idle: 1, desperate: 1, tired: 1, hungry: 1 };
let lastMin = -1, lastHour = -1;
function tick(dt) {
  G.t += dt; for (const p of [...G.people]) tickPerson(p, dt); tickCats(dt);
  if (G.food && (G.t > G.food.until || G.food.n <= 0)) G.food = null;
  const m = Math.floor(G.t); if (m === lastMin) return; lastMin = m;
  if (G.trip && tickTrip()) return; if (G.out && tickOut()) return;
  for (const p of fam()) dailyRoutine(p); if (m % 5 === 0) refreshRooms(); if (m % 10 === 0) { checkGoals(); if (needNanny()) call('nanny', 12); }
  for (const o of L.objs) { if (o.fire && G.t - o.fire > 90) { burnt(o); break; } }
  everyMinute(); if (G.event) tickEvent(); if (G.calls.length) { tickCalls(); tickBurglar(); }
  if (!G.out) {
    if (G.stork && G.t >= G.stork.t && !G.out && !G.trip && fam().some(p => big(p) && !p.away)) birth(); /* the stork rings, and waits until somebody opens */ if (G.adopt && hour() > 8 && hour() < 20 && carHere(G.adopt, G.adopt.t, '#6a9f8a', CURB[0], 8)) adoptNow();
    if (G.pizza && !G.trip && fam().some(q => !q.away && big(q)) && carHere(G._pz || (G._pz = {}), G.pizza, '#d9362f', CURB[0] - 3, 6)) { G.pizza = G._pz = null; const s = fam().find(q => !q.away && big(q)); if (s) { G.food = { at: [[CURB[0] - 3, LD + 1], [CURB[0] - 4, LD + 1]], amt: 85, q: 5, n: 8, until: G.t + 200 }; note('The pizza is here. It waits by the street', '🍕'); snd('horn'); for (const f of present()) if ((f.hh || f.visit) && big(f) && !asleep(f) && f.needs.hunger < 75) enqueue(f, { n: 'Eat pizza', ic: '🍕', key: 'eatserved', gen: grabFood }); } }
    if (G.deliver && carHere(G.deliver, G.deliver.t, '#6bbf73', CURB[0] - 3, 6)) { G.stock = Math.min(foodCap(), G.stock + G.deliver.n); note(`${G.deliver.n} portions of groceries are in the fridge`, '🛒'); G.deliver = null; ui('money'); }
  }
  const h = Math.floor(G.t / 60); if (h === lastHour) return; lastHour = h; hourly(h % 24); autosave();
}
/** what is missing at home: [need, below, one of these would do, what to say, icon] */
const LACKS = [
  ['bladder', 15, ['toilet'], 'There is no toilet here. You will find one under Buy, Bathroom', '🚽'], ['hunger', 15, ['fridge', 'grill'], 'There is nothing to eat here. You will find a fridge under Buy, Kitchen', '🍽️'],
  ['energy', 0, ['bed1', 'bed2'], 'There is no bed here. You will find one under Buy, Bedroom', '🛏️'], ['hygiene', 0, ['shower', 'tub'], 'There is no shower or bath here. You will find them under Buy, Bathroom', '🚿'],
];
/** says once a day what a home still needs, when somebody feels it */
function hints(H) {
  const said = G._hint || (G._hint = {}), tell = (k, t, ic, p) => { if (said[k] !== day()) { said[k] = day(); note(t, ic, p); } }, here = fam().filter(p => !p.away && big(p));
  for (const [n, v, l, t, ic] of LACKS) { const p = here.find(p => p.needs[n] < v && (p._on || cost[pi(Math.floor(p.x), Math.floor(p.z))] >= 0)); /* nobody finds a way from the middle of a staircase */ if (!p) continue; const u = L.objs.filter(o => l.some(t => isA(o, t))); if (!u.length) tell(n, t, ic, p); }
  lostWays(H);
  const beds = L.objs.filter(o => isA(o, 'bed1') || isA(o, 'bed2')).reduce((s, o) => s + OBJ[o.type].slots.length, 0); if (H === 20 && beds && beds < fam().filter(big).length && !(said.beds > day() - 4)) tell('beds', 'There are not enough beds for everybody. You will find more under Buy, Bedroom', '🛏️');
  if (H === 11 && !has('phone').length && !has('computer').length) tell('phone', 'Jobs, friends and pizza come by telephone. You will find one under Buy, Electronics', '📞');
}
function hourly(H) {
  const D = day();
  if (H > 6 && H < 23 && chance(.6)) sendCar(pick(['#b8473a', '#e9e4d6', '#3d5a98', '#5a7d5a', '#2c2e35', '#d9a52e']));
  if (G.out) { if (chance(.7)) arrive(); } else {
    if (H >= 9 && H <= 20 && present().filter(q => !q.hh && !q.svc).length < 2 && chance(.5)) stroll();
    if (H === 1 && D > 4 && !(D < G.thief + 6) && chance(.12)) { G.thief = D; call('burglar', irnd(5, 90)); } if (H === 23 && chance(L.objs.some(o => o.type === 'urn' && G.tree[o.who] && temper(o) > 1) ? .42 : .28)) haunt();
    if (H === 11 && G.thanks && D >= G.thanks.day) { const c = [[13, LD - 2], [15, LD - 2], [12, LD - 3], [16, LD - 3], [11, LD - 2]].find(c => canPlace('swag', c[0], c[1], 0)); if (c && info(G.thanks.id)) { addObj('swag', c[0], c[1], 0, irnd(0, 2), { who: G.thanks.id, gift: G.thanks.gift }); lotVer++; note(`Somebody left flowers and a letter by the street`, '💌'); } G.thanks = null; }
    if (H === 20 && !D) dishLeft(); if (G.dish && D && (H === 10 || H === 17)) dishBack();
    if (H === 18 && G.opts.aging) for (const p of fam()) if (p.age === 'elder' && p.days >= STAGE.elder.days + p.life + (p.aspS > 50 && !p.span ? 4 : 0) && !p.away) die(p, 'died peacefully of old age', 'age');
  }
  if (H === 6) for (const p of fam()) if (big(p)) rollWants(p);
  coolOff(); if (!G.out) hints(H);
  if (H === 8 && G.stock < 5 && !G.deliver) note('The fridge is almost empty. Order groceries at the fridge or by phone', '🛒');
  if (H === 9) for (const [k, v] of [['cleaner', 60], ['gardener', 35]]) if (G.subs[k]) { if (G.money >= v) { if (call(k, 60)) pay(-v); } else { G.subs[k] = false; note(`No money for ${SVC[k].n} any more`, '💸', null, 1); } }
  if (H === 10) {
    if (D && D % 3 === 0) { const W = G.money + (G.bank?.save || 0), tax = Math.round(Math.max(0, W - 15000) * .07 + Math.max(0, W - 60000) * .05), B = houseBill(); G.bill = (G.bill || 0) + B.house + B.live + B.tax + tax; G.billDay = G.billDay ?? D; note(tax ? `Bills have arrived: ${money(G.bill)}, with ${money(tax)} wealth tax. Click the mailbox to pay` : B.eased ? `Bills have arrived: ${money(G.bill)}. The town has let you off part of them. Click the mailbox to pay` : `Bills have arrived: ${money(G.bill)} (house ${money(B.house)}, living ${money(B.live)}, tax on wages ${money(B.tax)}). Click the mailbox to pay`, '✉️'); }
    if (G.billDay != null && D - G.billDay === 3) note('The bills are overdue. In two days the bailiff takes something', '✉️', null, 1);
    if (G.billDay != null && D - G.billDay >= 5 && !G.out) bailiff();
    for (const p of fam()) { if (p.pension && (p.age === 'elder' || !p.job)) pay(p.pension); if (p.job && (onLeave(p) || p.offD === D && holidayPaid(p)) && !jobOff(p).includes(weekday())) pay(jobPay(p)); }
  }
  if (H === 18 && G.opts.aging) for (const p of fam()) { p.days++; const S = STAGE[p.age]; if (p.age !== 'elder' && !p.preg) { if (p.days >= S.days) growUp(p); else if (p.days === S.days - 1) note(`${p.first} has a birthday tomorrow`, '🎂', p); } }
  if (H === 0) { for (const p of G.people) for (const id in p.rel) { const R = p.rel[id]; if (R.met) drift(p, id, R); if (R.met) R.d = clamp(R.d + (R.l - R.d) * .12 - (R.d > 0 && !kin(p, { id }) ? 1.2 : 0)); } townDay(); }
}
/* ---------- new game, save, load ---------- */
const FLAT = { version: 1 };
function newGame(family, houseKind) {
  clearWorld(); G = { v: 1, nid: 1, fam: family.name, money: 0, t: 8 * 60, people: [], opts: { aging: true, will: true, music: .5, sound: .7, season: 'auto', gfx: 'auto', walls: 'cut', ...(window.prefs || {}), aging: true, will: true }, bill: 0, sel: null, home: 1 };
  L = G.lot = (HOUSES[houseKind] || HOUSES.cottage)(family.members); G.money = { empty: 24000, tall: 1500 }[houseKind] || 3500;
  const kids = []; family.members.forEach((m, i) => { const p = mkPerson({ ...m, last: m.last || family.name, hh: true }); kids.push(p); G.people.push(p); });
  kids.forEach((a, i) => kids.forEach((b, j) => { if (j <= i) return; const am = family.members[i], bm = family.members[j]; let k = am.rel?.[j] || autoRel(a, b); const old = STAGES.indexOf(a.age) - STAGES.indexOf(b.age); if (k === 'partner' ? !(grown(a) && grown(b)) : k === 'parent' ? old < 0 : k === 'child' && old > 0) k = autoRel(a, b); if (k === 'partner') { rel(a, b).s = rel(b, a).s = 'married'; } else if (k === 'parent') { setKin(a, b, 'child', 'parent'); b.parents.push(a.id); } else if (k === 'child') { setKin(a, b, 'parent', 'child'); a.parents.push(b.id); } else if (k === 'sibling') setKin(a, b, 'sibling'); const v = { partner: [70, 60], parent: [55, 50], child: [55, 50], sibling: [40, 35], friend: [45, 35] }[k] || [20, 10]; for (const R of [rel(a, b), rel(b, a)]) { R.d = v[0]; R.l = v[1]; R.met = 1; } if (k === 'partner') { a.kissed.push(b.id); b.kissed.push(a.id); } }));
  fillDefaults(G);
  G.sel = G.people[0].id; startWorld(true); const f = fam(), row = f.map((p, i) => [12 + i % 4, LD - 4 + Math.floor(i / 4)]); f.forEach((p, i) => { let c = row[i]; if (!walkable(...c)) c = row[i] = beside([c], new Set(row.map(q => pi(...q)))).filter(q => !roomAt(...q)).sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1]))[0] || c; /* a lantern stands there */ p.x = c[0] + .5; p.z = c[1] + .5; p.face = p._f = 0; if (p.age === 'baby') { const cr = L.objs.find(o => isA(o, 'crib') && freeSlot(p, o) >= 0); if (cr) { const c = cellsAround(cr)[0]; if (c) { p.x = c[0] + .5; p.z = c[1] + .5; } sitOn(p, cr, 0, 'baby'); } else lieAt(p, 12.5, 12.5, 0, 0); } if (big(p)) rollWants(p); });
}
/** adds whatever this version needs to a game from an older one; call it right after G is set */
function fillDefaults(G) {
  const D = { ...JSON.parse(JSON.stringify(HF)), stock: 30, home: 1, nhid: 2, homes: [], tree: {}, news: [], goals: {}, been: {}, calls: [], cards: [], st: {}, food: null, pizza: null, out: null, trip: null, event: null }; for (const k in D) if (G[k] === undefined) G[k] = D[k];
  if (G.party) G.event = { k: 'party', host: G.party.host, ids: G.people.filter(p => p.visit).map(p => p.id), inv: [], s: 40, end: G.party.end, last: G.t }; delete G.party; const T = Object.keys(TOPICS), old = !G.homes.length;
  for (const p of G.people) {
    if (!p.int) { p.int = [0, 1, 2].map(i => T[(p.id * 5 + i * 4) % T.length]); p.ugh = T[(p.id * 5 + 2) % T.length]; } p.st = p.st || {}; p.lw = p.lw || 0; p.born = p.born ?? day() - p.days; p.hid = p.hid ?? 0; if (p.hh) p.hid = G.home; if (p.jDay === undefined && p.job) { p.jDay = p.wDay; p.jBack = p.back; }
    if (!p.wed) { p.wed = Object.keys(p.rel).filter(k => p.rel[k].s === 'married').map(Number); for (const q of G.people) if (q.parents.includes(p.id)) for (const i of q.parents) if (i !== p.id && !p.wed.includes(i)) p.wed.push(i); }
  }
  for (const p of G.people) for (const i in p.rel) { const R = p.rel[i]; if (R.s && R.c === undefined) R.c = R.l >= 45 ? 2 : 1; if (R.s === 'married' && !p.wed.includes(+i)) p.wed.push(+i); }
  if (!G.st.root) G.st.root = fam().filter(p => !p.parents.length).map(p => p.id);
  if (old) { G.homes.push({ id: G.home, n: G.fam, k: 'cottage', lot: null, played: 1, st: {} }); const by = {}; for (const p of G.people) if (!p.hh && !p.svc && !p.hid) { (by[p.last] = by[p.last] || []).push(p); if (!p.job) offJob(p); } for (const n in by) addHome(n, by[n]); }
}
const autoRel = (a, b) => { const A = STAGES.indexOf(a.age), B2 = STAGES.indexOf(b.age); return grown(a) && !grown(b) ? 'parent' : !grown(a) && grown(b) ? 'child' : !grown(a) && !grown(b) ? 'sibling' : 'friend'; };
function clearWorld() { faceQ.length = 0; faceOf2.clear(); if (G) for (const p of G.people) if (p._cur) try { p._cur.it.return(); } catch (e) { console.error(e); } /* whoever was busy puts everything back first */ if (G) for (const p of G.people) { dropRig(p._r); p._r = p._cov = null; } wipe(wallG); wipe(floorG); wipe(roofG); wipe(shadowG); objG.clear(); peopleG.clear(); cars.forEach(c => scene.remove(c.g)); cars.length = 0; roomOf.fill(0); L = null; showStorey(0); }
function startWorld(fresh) { L.objs.forEach(o => { o._u = []; o._m = null; meshObj(o); }); wallMode = G.opts.walls || 'cut'; rebuildLot(); refreshBlock(); G.people.forEach(p => { initRun(p); if (p.hh || !p.away || p.away.k !== 'off') freshRig(p); }); lastMin = lastHour = -1; if (!fresh) G.people = G.people.filter(p => !p.ghost || dropRig(p._r)); if (!fresh) G.people.forEach(p => { if (p.away) return; if (p.age === 'baby' && p.crib) { const c = objById(p.crib), d = c && cellsAround(c)[0]; if (d) { p.x = d[0] + .5; p.z = d[1] + .5; } if (c) sitOn(p, c, 0, 'baby'); else lieAt(p, p.x, p.z, 0, 0); } else if (p.age === 'baby') lieAt(p, p.x, p.z, 0, 0); if (!p.hh && !(p.visit > G.t) && !(p.svc && (p.svc === 'staff' ? G.out : G.calls.some(c => c.id === p.id && c.st)))) p.away = { k: 'off' }; }); L.objs.forEach(vegShow); lastSky = -99; }
/** another lot, the same clock: nothing that already happened this hour happens twice */
function changeLot() { const m = lastMin, h = lastHour; startWorld(false); lastMin = m; lastHour = h; }

/* ---------- houses ---------- */
function rectWalls(x0, z0, x1, z1, a, b) { for (let x = x0; x < x1; x++) { L.walls[wk('h', x, z0)] = { t: 0, a, b }; L.walls[wk('h', x, z1)] = { t: 0, a: b, b: a }; } for (let z = z0; z < z1; z++) { L.walls[wk('v', x0, z)] = { t: 0, a, b }; L.walls[wk('v', x1, z)] = { t: 0, a: b, b: a }; } }
function fillFloor(x0, z0, x1, z1, f) { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) setFloor(idx(x, z), f); }
function paintRect(x0, z0, x1, z1, p) { for (let x = x0; x < x1; x++) { if (L.walls[wk('h', x, z0)]) L.walls[wk('h', x, z0)].b = p; if (L.walls[wk('h', x, z1)]) L.walls[wk('h', x, z1)].a = p; } for (let z = z0; z < z1; z++) { if (L.walls[wk('v', x0, z)]) L.walls[wk('v', x0, z)].b = p; if (L.walls[wk('v', x1, z)]) L.walls[wk('v', x1, z)].a = p; } }
const O = (t, x, z, r = 0, c = 0, e) => L.objs.push({ id: L.nid++, type: t, x, z, r, c, ...e });
const street = (x, z) => { fillFloor(x, z, x + 1, LD - 2, 'stone'); fillFloor(Math.min(x, 14), LD - 2, Math.max(x, 14) + 1, LD - 1, 'stone'); fillFloor(14, LD - 1, 15, LD, 'stone'); }, lay = l => l.trim().split(/\s*;\s*/).forEach(t => { const [k, ...a] = t.split(/[ ,]+/); O(k, ...a.map(Number)); }), walls = (d, l) => l.split(' ').forEach(k => { L.walls[k] = { ...(L.walls[k] || { a: 'plain', b: 'plain' }), t: d }; }), inner = l => l.split(' ').forEach(k => { L.walls[k] = { t: 0, a: 'plain', b: 'plain' }; }), run = (o, a, b, c) => Array.from({ length: b - a }, (_, i) => o === 'v' ? `v${c},${a + i}` : `h${a + i},${c}`).join(' ');
/** extra beds for a big family, where they do not block anything */
function squeeze(type) {
  const reach = () => { refreshBlock(); const seen = new Set(), st = [CURB]; while (st.length) { const [x, z] = st.pop(), k = x + ',' + z; if (seen.has(k)) continue; seen.add(k); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (canStep(x, z, a, b)) st.push([x + a, z + b]); for (const l of links.get(pi(x, z)) || []) st.push([l[0] % PW + PX, Math.floor(l[0] / PW)]); } return seen; }, open = (o, s) => cellsAround(o).some(c => s.has(String(c)));
  computeRooms(); const was = reach(), used = L.objs.filter(o => OBJ[o.type].acts && open(o, was)), keep = new Set(L.objs.flatMap(o => (OBJ[o.type].slots || []).filter(q => q.at).map(q => String(slotCell(o, q))))); for (const k in L.walls) if (L.walls[k].t === 1) for (const c of sides(k)) keep.add(String(c));
  for (let i = 0, E = topLvl() * STOREY, z; i < E + LD; i++) for (let x = (z = (i + E) % (E + LD), 0); x < LW; x++) for (let q = 0; q < 4; q++) { if (!roomAt(x, z) || rooms[roomAt(x, z)].cells < 16 || !L.walls[backEdge({ x, z, r: q })] || !canPlace(type, x, z, q)) continue; const [w, d] = foot({ type, r: q }); let ok = 1; for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (keep.has(String([x + a, z + b]))) ok = 0; if (!ok) continue; const o = { id: L.nid++, type, x, z, r: q, c: irnd(0, OBJ[type].cols.length - 1) }; L.objs.push(o); const now = reach(); if (open(o, now) && used.every(u => open(u, now)) && [...was].every(k => { const [a, b] = k.split(',').map(Number); return now.has(k) || (a >= x && a < x + w && b >= z && b < z + d); })) return o; L.objs.pop(); } refreshBlock();
}
function furnish(m = []) {
  const n = t => L.objs.reduce((s, o) => s + (isA(o, t) ? OBJ[o.type].slots.length : 0), 0); let beds = m.filter(p => !little(p)).length - n('bed1') - n('bed2'), cribs = m.filter(little).length - n('crib'); while (beds-- > 0) if (!squeeze('bed0')) break; while (cribs-- > 0) if (!squeeze('crib')) break; refreshBlock(); return L;
}
const HOUSES = {
  empty: () => emptyLot(), cottage: m => { cottage(); return furnish(m); },
  studio: m => {
    L = newLot(); rectWalls(8, 7, 17, 14, 'brick', 'plain'); inner(run('v', 7, 10, 14) + ' ' + run('h', 14, 17, 10)); fillFloor(8, 7, 17, 14, 'honey'); fillFloor(14, 7, 17, 10, 'white'); paintRect(8, 7, 17, 14, 'sage'); walls(1, 'h11,14 h15,10'); walls(2, 'h9,14 h13,14 h15,14 v8,9 v17,11 h15,7'); street(11, 14);
    lay('fridge 8,7; counter 9,7; stove 10,7; ksink 11,7; phone 12,7; crate 13,7; table 9,10; chair 9,9; chair 10,9; bed2 15,11,3; sofa 8,11,1; tvs 12,11,3; lamp 8,13; toilet 14,7; basin 15,7; shower 16,7; lamp 14,9; mailbox 12,21; tree 3,4; pine 21,5; tree 22,16; roses 9,14; roses 13,14; hedge 0,21; hedge 1,21; hedge 2,21; hedge 23,21; hedge 24,21; hedge 25,21'); return furnish(m);
  },
  bungalow: m => {
    L = newLot(); rectWalls(6, 6, 19, 15, 'sidblue', 'plain'); inner([run('v', 6, 15, 10), run('v', 6, 9, 13), run('h', 10, 13, 9), run('h', 6, 10, 10)].join(' ')); fillFloor(6, 6, 19, 15, 'oak'); fillFloor(10, 6, 13, 9, 'mint'); fillFloor(6, 6, 10, 10, 'moss'); fillFloor(6, 10, 10, 15, 'blue'); fillFloor(13, 6, 19, 8, 'check'); paintRect(6, 6, 19, 15, 'peach'); paintRect(6, 6, 10, 10, 'sage'); paintRect(6, 10, 10, 15, 'sky'); walls(1, 'v10,9 v10,12 h11,9 h14,15'); walls(2, 'v6,8 h8,15 h11,15 h16,15 v19,8 v19,13 h15,6 h11,6'); street(14, 15);
    lay('bed2 6,6; nightstand 8,6; dresser 9,6; lamp 6,9; bed1 6,10; bed1 8,10; lamp 7,10; crate 9,14,2; toilet 10,6; shower 11,6; basin 12,6; lamp 12,8; fridge 13,6; counter 14,6; stove 15,6; ksink 16,6; counter 17,6; phone 18,6; table 15,9; chair 15,8; chair 16,8; chair 15,10,2; chair 16,10,2; tv 10,13,1; sofa 13,13,3; stereo 18,14,3; bookcase 18,12,3; lamp 18,9; painting 18,10,3; plant 10,10; mailbox 12,21; tree 2,3; pine 23,4; tree 22,17; bench 19,17; roses 8,15; roses 11,15; roses 16,15; hedge 0,21; hedge 1,21; hedge 2,21; hedge 24,21; hedge 25,21'); return furnish(m);
  },
};
/* ---------- places in town ---------- */
const hall = (x0, z0, x1, z1, out, floor, paper, door) => { L = newLot(); rectWalls(x0, z0, x1, z1, out, 'plain'); fillFloor(x0, z0, x1, z1, floor); paintRect(x0, z0, x1, z1, paper); inner(run('v', z0, z0 + 3, x0 + 4) + ' ' + run('h', x0, x0 + 4, z0 + 3)); fillFloor(x0, z0, x0 + 4, z0 + 3, 'white'); paintRect(x0, z0, x0 + 4, z0 + 3, 'bath'); walls(1, `h${x0 + 2},${z0 + 3} h${door},${z1}`); lay(`toilet ${x0},${z0}; toilet ${x0 + 1},${z0}; basin ${x0 + 3},${z0}; lamp ${x0 + 3},${z0 + 2}`); street(door, z1); };
const GREEN = 'tree 1,2; pine 24,3; tree 24,17; tree 1,17; hedge 0,21; hedge 1,21; hedge 2,21; hedge 3,21; hedge 22,21; hedge 23,21; hedge 24,21; hedge 25,21';
const LOTS = {
  park() {
    L = newLot(); rectWalls(2, 1, 6, 4, 'brick', 'bath'); fillFloor(2, 1, 6, 4, 'white'); walls(1, 'h4,4'); lay('toilet 2,1; toilet 3,1; basin 5,1; lamp 2,3'); L.open = 1; street(14, 5); fillFloor(4, 4, 5, 6, 'stone'); fillFloor(4, 5, 14, 6, 'stone'); fillFloor(14, 12, 21, 13, 'stone'); fillFloor(19, 6, 24, 9, 'terra');
    lay('pond 8,9; fountain 13,3; till 20,6; grill 17,10,1; table 20,11; chair 20,10; chair 21,10; chair 20,12,2; chair 21,12,2; table 17,15; chair 17,14; chair 18,14; chair 17,16,2; chair 18,16,2; chess 4,15; bench 8,13,2; bench 9,7; bench 4,11,1; swing 21,16; sandbox 6,17; bench 11,18,2; lantern 13,8; lantern 13,14; lantern 7,6; lantern 15,18; lantern 22,10; tree 1,7; tree 24,2; pine 9,1; tree 18,1; tree 1,13; pine 24,13; tree 11,15,0,1; roses 12,2; roses 15,2; roses 12,5; hedge 0,21; hedge 1,21; hedge 2,21; hedge 3,21; hedge 4,21; hedge 21,21; hedge 22,21; hedge 23,21; hedge 24,21; hedge 25,21; stereo 23,8,3');
  },
  cafe() {
    hall(5, 5, 21, 15, 'brick', 'terra', 'lemon', 14); walls(2, 'h7,15 h9,15 h11,15 h16,15 h18,15 v5,10 v5,12 v21,9 v21,12 h13,5');
    lay('counter 11,7; till 12,7; counter 14,7; espresso 15,7; counter 16,7; piano 19,5; stereo 20,14,2; plant 17,5; table 6,11; chair 6,10; chair 7,10; chair 6,12,2; chair 7,12,2; table 10,11; chair 10,10; chair 11,10; chair 10,12,2; chair 11,12,2; table 16,11; chair 16,10; chair 17,10; chair 16,12,2; chair 17,12,2; lamp 5,14; lamp 20,9; lamp 9,5; lamp 12,14; bigart 10,5; painting 20,11,3; vase 18,14; table 7,17; chair 7,16; chair 8,16; chair 7,18,2; chair 8,18,2; table 17,17; chair 17,16; chair 18,16; chair 17,18,2; chair 18,18,2; lantern 10,17; lantern 16,19; lantern 20,17; roses 5,15; roses 20,15; ' + GREEN);
  },
  market() {
    hall(5, 5, 21, 15, 'siding', 'check', 'peach', 14); L.walls['h14,15'].t = 1; walls(2, 'h7,15 h9,15 h11,15 h17,15 h19,15 v5,10 v5,12 v21,9 v21,12');
    lay('stall 11,7; stall 15,7,0,1; stall 7,11,0,2; stall 11,11; stall 17,11,0,1; till 18,7; plant 20,14; plant 5,14; crate 20,10,3; lamp 9,5; lamp 14,5; lamp 20,12; lamp 5,9; rail 11,14,2; bench 8,14,2; vase 13,5; bench 9,17; bench 17,17; veg 5,17; lantern 12,18; lantern 16,18; roses 6,15; roses 8,15; roses 18,15; ' + GREEN);
  },
  library() {
    hall(4, 4, 22, 15, 'brick', 'dark', 'mocha', 14); walls(2, 'h6,15 h8,15 h10,15 h17,15 h19,15 v4,9 v4,12 v22,9 v22,12');
    lay('bookcase 9,4; bookcase 10,4; bookcase 11,4; bookcase 12,4; bookcase 13,4; bookcase 14,4; bookcase 15,4; computer 17,4; computer 19,4; computer 21,4; chess 6,9; chess 11,9; table 16,9; chair 16,8; chair 17,8; chair 16,10,2; chair 17,10,2; fireplace 4,12,1; rug 6,12; recliner 9,12,3; armchair 6,11; armchair 6,14,2; easel 21,13,3; easel 21,11,3; till 17,13; lamp 4,14; lamp 11,14; lamp 21,8; lamp 8,5; lamp 16,4; globe 12,14; aquarium 9,14,2; mirror 21,10,3; bench 9,17; telescope 20,17; lantern 12,18; lantern 16,18; statue 8,18; statue 18,18; ' + GREEN);
  },
  gym() {
    hall(4, 4, 22, 15, 'sidblue', 'slate', 'sky', 14); inner(run('v', 4, 7, 12)); fillFloor(8, 4, 12, 7, 'white'); inner(run('h', 8, 12, 7)); walls(1, 'h10,7'); walls(2, 'h6,15 h8,15 h10,15 h17,15 h19,15 v4,9 v4,12 v22,6 v22,9 v22,12');
    lay('shower 8,4; shower 9,4; basin 11,4; lamp 11,6; treadmill 13,4; treadmill 15,4; treadmill 17,4; treadmill 19,4; punchbag 20,8; punchbag 20,11; till 6,10; stereo 4,14,1; bench 9,14,2; bench 17,14,2; mirror 21,7,3; lamp 12,14; lamp 21,14; lamp 21,4; plant 4,8; vase 12,7; table 9,11; chair 9,10; chair 10,10; chair 9,12,2; chair 10,12,2; hottub 6,17; hottub 18,17; lantern 9,18; lantern 17,16; bench 10,17; ' + GREEN);
  },
  club() {
    hall(4, 4, 22, 15, 'plum', 'plumc', 'night', 14); walls(2, 'h7,15 h18,15 v4,10 v22,10'); fillFloor(12, 8, 18, 12, 'check');
    lay('bar 9,4; bar 12,4; till 18,6; stereo 15,4; pinball 20,8,3; pinball 20,10,3; sofa 4,9,1; sofa 4,12,1; coffee 6,9,1; sofa 9,14,2; armchair 7,14,2; drums 16,13,2; guitar 19,13,3; sconce 4,8,1; sconce 21,13,3; sconce 9,14,2; sconce 17,4; lamp 4,14; lamp 11,14; lamp 21,14; lamp 8,8; lamp 21,4; lamp 14,4; bigart 5,14,2; plant 20,14; lantern 12,18; lantern 16,18; bench 9,17; bench 18,17; ' + GREEN);
  },
};
/** builds a public place without disturbing the lot that is being played */
function placeLot(k) { const was = L; LOTS[k](); const l = L; l.sk = PLACES[k].sk; L = was; return l; }
function emptyLot() { L = newLot(); O('mailbox', 11, LD - 1); O('tree', 2, 3); O('pine', 23, 2); O('tree', 23, 17, 0, 1); fillFloor(13, LD - 4, 15, LD, 'stone'); return L; }
function cottage() {
  L = newLot(); const S = 'siding'; rectWalls(6, 5, 20, 15, S, 'plain');
  for (let x = 6; x < 20; x++) L.walls[wk('h', x, 10)] = { t: 0, a: 'plain', b: 'plain' }; for (let z = 5; z < 10; z++) { L.walls[wk('v', 11, z)] = { t: 0, a: 'plain', b: 'plain' }; L.walls[wk('v', 14, z)] = { t: 0, a: 'plain', b: 'plain' }; } for (const z of [10, 11, 14]) L.walls[wk('v', 13, z)] = { t: 0, a: 'plain', b: 'plain' };
  fillFloor(6, 10, 13, 15, 'oak'); fillFloor(13, 10, 20, 15, 'cream'); fillFloor(6, 5, 11, 10, 'blue'); fillFloor(11, 5, 14, 10, 'mint'); fillFloor(14, 5, 20, 10, 'oak'); paintRect(6, 10, 13, 15, 'teal'); paintRect(13, 10, 20, 15, 'peach'); paintRect(6, 5, 11, 10, 'sky'); paintRect(11, 5, 14, 10, 'bath'); paintRect(14, 5, 20, 10, 'flora');
  for (const k of ['h10,15', 'h9,10', 'h12,10', 'h15,10']) L.walls[k].t = 1; for (const k of ['h7,15', 'h8,15', 'h12,15', 'h15,15', 'h16,15', 'h18,15', 'v6,11', 'v6,7', 'v20,12', 'v20,13', 'v20,7', 'h8,5', 'h12,5', 'h16,5', 'h18,5']) L.walls[k].t = 2;
  fillFloor(10, 15, 11, 19, 'stone'); fillFloor(10, 19, 15, 20, 'stone'); fillFloor(14, 20, 15, LD, 'stone'); fillFloor(20, 10, 24, 15, 'stone');
  O('tv', 6, 12, 1); O('rug', 7, 12, 0, 0); O('coffee', 8, 12, 1); O('sofa', 10, 12, 3); O('phone', 6, 10, 0, 1); O('stereo', 7, 10); O('bookcase', 10, 10); O('lamp', 6, 14); O(G?.opts?.season === 'cycle' && isWinter() ? 'xmas' : 'vase', 12, 14); /* a new game begins in spring, whatever the calendar says */ O('painting', 8, 10, 0);
  O('fridge', 16, 10); O('counter', 17, 10); O('stove', 18, 10); O('ksink', 19, 10); O('table', 16, 13); O('chair', 16, 12, 0); O('chair', 17, 12, 0); O('chair', 16, 14, 2); O('chair', 17, 14, 2); O('plant', 19, 14); O('lamp', 13, 14, 0, 1);
  O('bed2', 7, 5, 0, 1); O('nightstand', 6, 5); O('nightstand', 9, 5); O('dresser', 6, 8, 1); O('mirror', 10, 6, 3); O('painting', 10, 8, 3);
  O('toilet', 11, 5); O('basin', 12, 5); O('shower', 13, 5); O('tub', 13, 7, 3); O('lamp', 11, 8, 0, 2);
  O('bed1', 14, 5, 0, 2); O('bed1', 19, 5, 0, 0); O('computer', 16, 5); O('easel', 18, 8, 3); O('lamp', 14, 8, 0, 0); O('toybox', 18, 7, 3);
  O('grill', 23, 11, 3); O('bench', 21, 14, 2); O('mailbox', 12, LD - 1); O('tree', 2, 3); O('pine', 23, 2); O('tree', 2, 17, 0, 1); O('pine', 4, 9); O('roses', 7, 15); O('roses', 8, 15, 0, 1); O('roses', 12, 15, 0, 2); O('roses', 16, 15); O('roses', 17, 15, 0, 1); O('lantern', 9, 18); O('lantern', 15, 20); O('hedge', 0, LD - 1); O('hedge', 1, LD - 1); O('hedge', 2, LD - 1); O('hedge', 3, LD - 1); O('hedge', 22, LD - 1); O('hedge', 23, LD - 1); O('hedge', 24, LD - 1); O('hedge', 25, LD - 1); O('tree', 20, 18, 0, 2);
  return L;
}
