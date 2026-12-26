/* ============================================================
   Who somebody is, and what they do when nobody tells them:
   hobbies that grow and cool down, topics, quirks, habits, taste, moods
   that last, and free will that follows all of it.

   Everything about a person is in p.me, plain data:
     l  two leanings from birth · h  enthusiasm for each hobby, 0 to 10
     v  the highest level reached · c  clubs: day of joining · x  minutes in all
     t  how much each topic matters, 0 to 9 · q  quirks · f  favourites and habits
     d  what was done today · m  a mood that lasts: [name, until when]
   Hooks in 6-sim.js: bent, bentSoc, ownWill (decide), talkTopic and
   talkedAbout (doSocial), rhythm (bedtime), ownSeat (chairs), ownDish (cooking).
   ============================================================ */

Object.assign(TOPICS, { pictures: ['pictures', '🖼️'], clothes: ['clothes', '👗'], people: ['other people', '👥'], machines: ['machines', '⚙️'] });
Object.assign(LIKES, {
  larks: ['early risers', p => p.me?.f.am < 0], owls: ['night owls', p => p.me?.f.am > 0], musical: ['musical people', p => hobbyLv(p, 'music') >= 5], outdoor: ['people with mud on their boots', p => Math.max(hobbyLv(p, 'nature'), hobbyLv(p, 'sport')) >= 5],
  odd: ['odd people', p => (p.me?.q || []).filter(k => QUIRKS[k]?.odd).length > 1], kind: ['kind people', p => p.pers.nice >= 8], beard: ['beards', p => p.look.beard > 0], specs: ['glasses', p => p.look.glasses > 0],
});

/* ---------- hobbies ----------
   n name · ic · club · sk skill · tp topic · tr how the five scales lean to it (neat, outgoing, active, playful, nice) · as aspirations ·
   lv what the family hears at the third level (the trick) · trick what it is called · come why a visitor drops in */
const HOBBIES = {
  cook: { n: 'Cooking', ic: '🍳', club: 'The Burnt Crust Society', sk: 'cooking', tp: 'food', tr: [.05, 0, 0, 0, .18], as: ['family', 'pleasure'], lv: 'has a secret ingredient now, and will not say which', trick: 'A pinch of something from the top shelf', come: 'has heard about the cooking and brings an empty stomach' },
  art: { n: 'Drawing and painting', ic: '🎨', club: 'The Crooked Frame', sk: 'creativity', tp: 'pictures', tr: [-.08, -.05, -.1, .12, 0], as: ['pleasure', 'romance'], lv: 'has learned to sign illegibly. That is worth money', trick: 'An illegible signature', come: 'would like to see the pictures, the finished ones too' },
  music: { n: 'Music', ic: '🎵', club: 'The Thursday Noise', sk: 'creativity', tp: 'music', tr: [-.05, .16, .03, .14, 0], as: ['romance', 'popularity'], lv: 'knows a song now that works on everybody', trick: 'One song that always works', come: 'heard something through the wall and wants to join in' },
  nature: { n: 'Nature', ic: '🌿', club: 'The Muddy Boot Ramblers', sk: '', tp: 'garden', tr: [-.1, -.14, .12, 0, .12], as: ['family', 'growup'], lv: 'knows where the mushrooms grow, and takes a basket', trick: 'The place where the mushrooms grow', come: 'has seen a rare bird, or a bag in a tree' },
  sport: { n: 'Sport', ic: '🏃', club: 'The Puffing Badgers', sk: 'body', tp: 'sport', tr: [0, .05, .5, .02, -.05], as: ['popularity', 'fortune'], lv: 'gets a second wind now, always after the first', trick: 'A second wind', come: 'is here for a race round the house' },
  tinker: { n: 'Tinkering', ic: '🔩', club: 'The Spare Screw Union', sk: 'mechanical', tp: 'machines', tr: [-.1, -.12, .04, .06, -.05], as: ['fortune', 'knowledge'], lv: 'knows exactly where to hit things so that they work again', trick: 'A blow in the right place', come: 'has brought a toaster and a serious face' },
  words: { n: 'Books and writing', ic: '✍️', club: 'The Unread Chapter', sk: '', tp: 'books', tr: [.05, -.16, -.18, -.12, .02], as: ['knowledge', 'romance'], lv: 'writes to the newspaper now, and the newspaper pays', trick: 'Letters to the editor', come: 'is returning a book, after eleven years' },
  games: { n: 'Games', ic: '🎲', club: 'The Sore Losers', sk: 'logic', tp: 'people', tr: [0, .05, -.12, .34, -.05], as: ['pleasure', 'growup'], lv: 'counts the cards now, silently, with both ears', trick: 'Counting the cards', come: 'wants a return match' },
  science: { n: 'Science', ic: '🔬', club: 'The Society for Loud Experiments', sk: 'logic', tp: 'space', tr: [.1, -.14, -.05, -.02, 0], as: ['knowledge'], lv: 'keeps a second notebook now, with the results that are true', trick: 'The second notebook', come: 'would like to repeat the experiment, outdoors this time' },
  collect: { n: 'Collecting', ic: '🫙', club: 'The Complete Set', sk: '', tp: 'travel', tr: [.24, -.05, -.1, -.03, -.08], as: ['fortune', 'growup'], lv: 'has an eye for a bargain now. The other eye is on the door', trick: 'An eye for a bargain', come: 'has something to swap' },
  style: { n: 'Style', ic: '👗', club: 'The Best Coat Club', sk: 'charisma', tp: 'clothes', tr: [.16, .18, 0, .02, -.05], as: ['popularity', 'romance'], lv: 'can enter a room now. Before, it was only walking in', trick: 'An entrance', come: 'has to see the new coat by daylight' },
  screen: { n: 'Film and radio', ic: '🎬', club: 'The Back Row', sk: '', tp: 'films', tr: [-.05, .02, -.34, .08, 0], as: ['pleasure', 'popularity'], lv: 'always knows how it ends now, and can hardly keep it in', trick: 'Knowing how it ends', come: 'needs somebody to explain the ending' },
};
/** which hobby an activity belongs to; for the training machines it is the thing that decides */
const HOBBY_OF = { meal: 'cook', dinner: 'cook', grill: 'cook', studycook: 'cook', paint: 'art', piano: 'music', guitar: 'music', fish: 'nature', ducks: 'nature', water: 'nature', pickveg: 'nature', fishfood: 'nature', workout: 'sport', tinker: 'tinker', repair: 'tinker', studymech: 'tinker', read: 'words', game: 'games', chess: 'games', pinball: 'games', stargaze: 'science', comet: 'science', tv: 'screen', dance: 'music' };
const HOBBY_BY = { drums: 'music', wheel: 'art', lab: 'science', skeleton: 'science', punchbag: 'sport', climb: 'sport', course: 'sport', treadmill: 'sport', safe: 'tinker' };
const SELFFEEDS = { meal: 1, dinner: 1, grill: 1, water: 1, pickveg: 1, repair: 1 }; // work of the house: a hobby makes it likelier, but it has to be done
HOBBY_OF.diary = 'words';
const hobbyAt = (k, o) => k === 'train' ? (o && (HOBBY_BY[o.type] || HOBBY_BY[asT(o)])) : HOBBY_OF[k];
/** how keen p is on hobby k, 0 to 10 */
const hobbyLv = (p, k) => p.me?.h[k] || 0;
const hobbyStepAt = h => h >= 9 ? 4 : h >= 7 ? 3 : h >= 5 ? 2 : h >= 2.5 ? 1 : 0;
const selfKnack = (p, k) => (p.me?.v[k] || 0) > 2;
/** the hobbies of somebody, the dearest first */
const selfDear = p => Object.keys(HOBBIES).sort((a, b) => hobbyLv(p, b) - hobbyLv(p, a));

/* ---------- the same dice for the same person, every time ---------- */
const selfDice = s => { let a = (s + 1) * 0x9E3779B1 | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const selfDraw = (l, w, R = Math.random) => { const s = l.map(k => Math.max(0, w(k))), sum = s.reduce((a, b) => a + b, 0); if (!(sum > 0)) return null; let x = R() * sum; for (let i = 0; i < l.length; i++) if ((x -= s[i]) <= 0 && s[i] > 0) return l[i]; return l[l.length - 1]; };

/* ---------- who somebody is from birth ---------- */
const SELFSONGS = ['Rain on the Caravan', 'Two Left Shoes', 'The Kettle Waltz', 'Goodbye, Tuesday', 'My Heart Is a Bicycle', 'Nobody Dances Like Norbert', 'Soup Again', 'The Lamp Is Still On'];
const SELFCOLS = [['mustard yellow', '#d9a52e'], ['moss green', '#6f8f4e'], ['petrol blue', '#2f6f7f'], ['brick red', '#b8503a'], ['lilac', '#9a86c0'], ['sky blue', '#6fb2dc'], ['apricot', '#f0a868'], ['bottle green', '#2c5d4a'], ['raspberry', '#c23b63'], ['cream', '#efe3c8']];
const SELFFINDS = [['snail shells', '🐚'], ['buttons', '🔘'], ['stamps', '📮'], ['teaspoons', '🥄'], ['pebbles', '🪨'], ['corks', '🍾'], ['keys without a door', '🗝️'], ['tickets', '🎟️'], ['other people’s shopping lists', '📃'], ['marbles', '🔮']];
/** the people of the lane are known for something */
const SELFLANE = { Odile: 'cook+nature', Agnes: 'words+cook', Casper: 'music+games', Willa: 'science+nature', Ambrose: 'nature+words', Gus: 'cook+nature', Pip: 'collect+nature', Dario: 'music+style', Lotte: 'music+style', Kenji: 'collect+tinker', Vera: 'science+words', Hana: 'science+words', Beatrix: 'screen+style', Barnaby: 'games+words', Imani: 'science+games', Amara: 'words+art', Saga: 'art+screen', Otto: 'cook+music', Mina: 'tinker+screen', Jasper: 'sport+tinker' };
function selfMake(p, R = Math.random, fresh) {
  const P = p.pers, T = Object.keys(TRAITS), near = (G?.people || []).filter(q => q !== p && q.me && (q.hh && p.hh || q.hid && q.hid === p.hid)), folks = near.filter(q => p.parents?.includes(q.id));
  const want = {}; for (const k in HOBBIES) { const H = HOBBIES[k]; let s = 2.3 * R(); T.forEach((t, i) => s += (P[t] - 5) * H.tr[i]); if (H.as.includes(p.asp)) s += .8; if (H.sk) s += (p.skills[H.sk] || 0) * .22; if (p.int?.includes(H.tp)) s += .8; if (p.ugh === H.tp) s -= 1.6; for (const q of near) if (q.me.l.includes(k)) s += folks.includes(q) ? .5 : -1.5; want[k] = s; }
  let l = Object.keys(HOBBIES).sort((a, b) => want[b] - want[a]); const own = p.bio && !p.hh && SELFLANE[p.first]; if (own) { const o = own.split('+'); l = [...o, ...l.filter(k => !o.includes(k))]; }
  const top = ({ toddler: 1, baby: 0, child: 3, teen: 4.2, elder: 6 }[p.age] ?? 5) + R() * 1.1, r1 = v => Math.round(v * 10) / 10, me = { l: l.slice(0, 2), h: {}, v: {}, c: {}, x: {}, t: {}, q: [], f: {} };
  l.forEach((k, i) => me.h[k] = r1(i === 0 ? top : i === 1 ? top * .62 + R() * .6 : i > 9 ? 0 : R() * 1.5)); for (const k of me.l) me.v[k] = Math.min(2, hobbyStepAt(me.h[k])); for (const k of me.l) if (me.v[k] > 1) me.c[k] = 0;
  if (fresh && p.int) { const w = [HOBBIES[l[0]].tp, HOBBIES[l[1]].tp].filter(k => k !== p.ugh); p.int = [...new Set([...w, ...p.int])].slice(0, 3); }
  for (const k in TOPICS) me.t[k] = r1(p.int?.includes(k) ? 8 + R() : k === p.ugh ? 0 : 1.5 + R() * 4.5);
  for (let i = 0, n = p.age === 'child' || little(p) ? 3 : R() < .4 ? 4 : 3; i < n; i++) { const k = selfDraw(Object.keys(QUIRKS), k => { const Q = QUIRKS[k]; if (me.q.includes(k) || me.q.some(j => Q.no === j || QUIRKS[j].no === k)) return 0; const odd = me.q.filter(j => QUIRKS[j].odd).length, w = Q.w ? Q.w(P, p) : 1; return Math.max(0, w) * (near.some(q => q.me.q.includes(k)) ? .25 : 1) * (Q.odd ? odd > 1 ? .2 : 1.15 : i - odd > 1 ? .2 : 1); }, R); if (k) me.q.push(k); }
  const f = me.f; f.am = selfDraw([-1, 0, 1], k => k < 0 ? (p.age === 'elder' ? 4 : 1.4) + P.active * .12 : k ? (p.age === 'teen' ? 3.5 : p.age === 'elder' || p.age === 'child' ? .5 : 1.3) + (10 - P.neat) * .1 : 2.2, R);
  f.dish = Math.floor(R() * 8); f.song = Math.floor(R() * SELFSONGS.length); f.col = Math.floor(R() * SELFCOLS.length); f.find = Math.floor(R() * SELFFINDS.length); f.side = R() < .5 ? 0 : 1;
  const rite = (l2, u) => selfDraw(l2, k => (PASTIMES[k].fit?.(P, p, me) ?? 1) * (near.some(q => q.me.f[u] === k) ? .15 : 1), R); f.rm = me.q.includes('tea') ? 'firstcup' : rite(SELFRISE, 'rm'); f.re = rite(SELFREST, 're'); return me;
}
{ const f = mkPerson; mkPerson = function (o) { const p = f(o); p.me = selfMake(p, Math.random, !o.int); return p; }; }
listen('fillDefaults', (_, g) => { g.slf = g.slf || {}; for (const p of g.people) if (!p.me) p.me = selfMake(p, selfDice(p.id * 97 + 13)); else { for (const k in TOPICS) p.me.t[k] ??= 3; for (const k in HOBBIES) p.me.h[k] ??= 0; p.me.q = p.me.q.filter(k => QUIRKS[k]); for (const [u, l] of [['rm', SELFRISE], ['re', SELFREST]]) if (!l.includes(p.me.f[u])) p.me.f[u] = l[p.id % l.length]; } });
/** birds that sing in the morning go to bed before the others: hours */
const rhythm = p => (p.me?.f.am || 0) * (p.age === 'child' ? .3 : 1);

/* ---------- telling the player, but not all the time ---------- */
/** at most one message in ten hours from this file; what is not said stays a thought and a memory */
function selfTell(t, ic, p, sure) { const S = G.slf; if (!p.hh || !sure && G.t - (S.said ?? -999) < 600) { bubble(p, ic); return; } S.said = G.t; note(t, ic, p); }

/* ---------- enthusiasm grows by doing and cools down by not doing ---------- */
const selfToday = p => { const m = p.me; if (m.d?.on !== day()) m.d = { on: day() }; return m.d; };
/** p spends n minutes on hobby k. Call this from anything new that belongs to a hobby, or put its key into HOBBY_OF */
function practise(p, k, n = 1) {
  const m = p.me; if (!m || !HOBBIES[k]) return; const H = HOBBIES[k], was = m.h[k] || 0, D = selfToday(p), d0 = D[k] || 0; D[k] = d0 + n; m.x[k] = (m.x[k] || 0) + n;
  m.h[k] = Math.min(10, was + n * (m.l[0] === k ? 1.5 : m.l[1] === k ? 1.25 : .7) * .0062 * (1 - was / 14)); if (m.t[H.tp] < 9.5) m.t[H.tp] += n * .003; if (d0 < 50 && D[k] >= 50) ev(p, 'hob', k);
  const v = hobbyStepAt(m.h[k]); if (v > (m.v[k] || 0)) { m.v[k] = v; hobbyStep(p, k, v); }
}
function hobbyStep(p, k, v) {
  const H = HOBBIES[k]; if (!p.hh || v < 2) return; snd('skill'); sparkle(p);
  if (v === 2) { p.me.c[k] = day() + 1; remember(p, H.ic, `Joined “${H.club}”`, 1); selfTell(`${p.first} is a member of “${H.club}” now. There is a card`, H.ic, p); ev(p, 'club'); }
  if (v === 3) { remember(p, H.ic, H.trick, 1); selfTell(`${p.first} ${H.lv}`, H.ic, p, 1); }
  if (v === 4) { remember(p, H.ic, `The whole lane asks about it: ${H.n.toLowerCase()}`, 1); selfTell(`Everybody on the lane now asks ${p.first} about ${H.n.toLowerCase()}`, H.ic, p, 1); p.aspS = clamp(p.aspS + 15); selfMood(p, 'triumph', 1); }
}
/** at midnight: what was not touched today cools down, but never below what somebody was born with */
function selfCool(p) {
  const m = p.me; if (!m) return; const D = m.d?.on >= day() - 1 ? m.d : {}; for (const k in m.h) { const base = m.l[0] === k ? 4 : m.l[1] === k ? 2.6 : .2; if (!(D[k] > 15) && m.h[k] > base) m.h[k] = Math.max(base, m.h[k] - .12 - m.h[k] * .025); m.h[k] = Math.round(m.h[k] * 100) / 100; }
  for (const k in m.t) m.t[k] = Math.round(m.t[k] * 100) / 100; if (p.age === 'baby') return; const lo = p.int?.length ? p.int.reduce((a, b) => m.t[a] < m.t[b] ? a : b) : null, hi = Object.keys(m.t).filter(k => !p.int.includes(k) && k !== p.ugh).sort((a, b) => m.t[b] - m.t[a])[0];
  if (lo && hi && m.t[hi] > m.t[lo] + 1.2) { p.int[p.int.indexOf(lo)] = hi; m.t[lo] = Math.max(2, m.t[lo] - 1); for (const q of G.people) { const R = q.rel[p.id]; if (R?.k) R.k = R.k.split(' ').filter(x => x && x !== lo).join(' '); } if (p.hh) remember(p, TOPICS[hi][1], `Cannot stop talking about it: ${TOPICS[hi][0]}`, 1); }
}

/* ---------- topics: what people like to talk about ----------
   Everybody cares about every topic, a little or a lot. Three are loved (p.int), one is unbearable (p.ugh). */
/** 0 to 9: how much p cares about topic k */
const cares = (p, k) => p.ugh === k ? 0 : p.me?.t[k] ?? (p.int?.includes(k) ? 8 : 3);
/** what p would begin with when talking to q: the own favourites, and what is known about q */
function talkTopic(p, q) {
  const kn = p.rel[q.id]?.k || '', heed = .5 + (p.pers.nice + p.pers.outgoing) * .08, no = p.rel[q.id]?.n || ''; if (p._topic && TOPICS[p._topic]) return p._topic;
  return selfDraw(Object.keys(TOPICS), k => cares(p, k) ** 2 * (kn.includes(k) ? 1 + 2.4 * heed : 1) * (no.includes(k) ? .12 : 1)) || pick(p.int);
}
/** −1 to 1: how well the topic goes down with q when p brings it up */
const talkFit = (p, q, k) => q.ugh === k ? -1 : clamp((cares(q, k) - 3.6) / 4.6 + (cares(p, k) > 7 ? .1 : 0) + (p.pers.outgoing - 5) * .02, -.8, 1);
/** after a talk about k. Gives back what it changes between them; both take something along */
function talkedAbout(p, q, k, ok) {
  if (!k || !TOPICS[k]) return 0; const f = talkFit(p, q, k), warm = (rel(q, p).d + rel(q, p).l) / 200, R = rel(p, q); let d = 0;
  if (p.me && q.me) { q.me.t[k] = clamp(cares(q, k) + (q.ugh === k ? 0 : (cares(p, k) > 6 ? .14 : .04) * (.4 + warm)), 0, 9.5); }
  if (q.int?.includes(k)) learnTopic(p, q, k); else if (f <= -.6) { const n = R.n || ''; if (!n.includes(k)) R.n = (n ? n + ' ' : '') + k; } if (!ok) return 0;
  if (f > .55) { d = 5; for (const x of [p, q]) x.needs.fun = clamp(x.needs.fun + 6); bubble(q, q.int?.includes(k) ? '🤩' : '😃'); } else if (f < -.3) { d = f < -.7 ? -8 : -3; bubble(q, '🥱'); q.needs.fun = clamp(q.needs.fun - 3); } else d = Math.round(f * 4);
  const h = Object.keys(HOBBIES).find(h => HOBBIES[h].tp === k && hobbyLv(p, h) >= 4 && hobbyLv(q, h) >= 4); if (h) { d += 3; for (const x of [p, q]) x.me.h[h] = Math.min(10, x.me.h[h] + .06); } if (selfKnack(p, 'style')) d += 2; if (hasQuirk(p, 'tales')) { if (chance(.12)) { d -= 6; bubble(q, '🤨'); } else d += 3; }
  if (rel(p, q).d + d > 8 && chance(.13)) learnQuirk(p, q); return d;
}
/** a book, a paper, a programme: something new sticks */
function selfPickUp(p, n = 1, l) { if (!p.me) return null; const k = l && TOPICS[l] ? l : selfDraw(Object.keys(TOPICS), k => k === p.ugh ? 0 : 2 + cares(p, k)); p.me.t[k] = Math.min(9.5, cares(p, k) + (chance(.2) ? .9 : .25) * n); bubble(p, TOPICS[k][1], 1); return k; }

/* ---------- moods that last ---------- */
/** days · leis: how tempting pleasures are · soc: company · m: what else changes */
const SELFMOODS = {
  grief: { n: 'Grieving', ic: '🕯️', leis: .45, soc: .7, m: { mourn: 6, sit: 3, nap: 2, admire: 2, tv: .6, dance: 0, game: .3, pinball: 0, clean: .5, train: .4, workout: .4 } }, love: { n: 'Head over heels', ic: '💗', leis: .9, soc: 1.25, m: { dance: 2, piano: 1.6, guitar: 1.6, clean: .7, sit: 1.6, shower: 1.4, bath: 1.4 } },
  triumph: { n: 'Triumphant', ic: '🏆', leis: 1.15, soc: 1.5, m: { dance: 2.2, nap: .3, sit: .4 } }, worn: { n: 'Worn out', ic: '🫠', leis: .75, soc: .7, m: { tv: 1.7, sit: 2.5, nap: 2.5, bath: 1.8, soak: 1.8, train: .1, workout: .1, dance: .2, tinker: .5, clean: .5 } },
  sore: { n: 'In a huff', ic: '⚡', leis: .8, soc: .55, m: { clean: 2.2, scrub: 2, train: 2, workout: 2, dance: .4, sit: .6 } },
};
/** n: days */
function selfMood(p, k, n) { if (!p.me || !big(p)) return; if (p.me.m?.[0] === 'grief' && k !== 'grief' && G.t < p.me.m[1]) return; p.me.m = [k, Math.round(G.t + n * 1440)]; if (p._r?.me) p._r.me.at = ''; }
/** 'grief' 'love' 'triumph' 'worn' 'sore' or null */
const moodOf = p => { const m = p.me?.m; return m && G.t < m[1] && SELFMOODS[m[0]] ? m[0] : p.needs.energy < -22 && !asleep(p) ? 'worn' : null; };
/** what can be seen from outside: 'loo' 'angry' 'sad' 'tired' 'happy' or null; looked up once a minute of the game */
function feelOf(p) {
  const at = Math.floor(G.t); if (p._feelT === at) return p._feel; p._feelT = at; const n = p.needs, md = moodOf(p), mad = q => q !== p && !q.away && p.rel[q.id]?.f > G.t && dist(p, q) < 8;
  return p._feel = n.bladder < -50 ? 'loo' : p._mad > G.t - 40 || md === 'sore' || G.people.some(mad) ? 'angry' : md === 'grief' || p._mood < 8 ? 'sad' : md === 'worn' ? 'tired' : md || p._mood > 75 || p._smile > G.t - 5 ? 'happy' : null;
}
/** how one stands (the first one mostly), walks and sits with it, what the hands do meanwhile, the mood of the whole body in SELFMOOD, and the small moments */
const FEELWAY = {
  angry: { st: ['fold', 'hips'], wk: 'heavy', ih: 'fold', m: 'sore', g: { tap: 6, sigh: 1, look: 1 } }, sad: { st: ['clasp', 'behind'], wk: 'shy', si: 'slouch', ih: 'lap', m: 'grief', g: { sigh: 5, scratch: .5, nose: 1 } },
  tired: { st: ['lean'], wk: 'lazy', si: 'slouch', m: 'worn', g: { yawn: 6, neck: 2, arms: 1.5, sigh: 1 } }, happy: { st: ['bounce', 'rock'], wk: 'bouncy', m: 'triumph', g: { sway: 4, hop: 2.5, look: 1, arms: .5 } }, loo: { wk: 'shy', wh: 'clasp', ih: 'lap', g: { tap: 3, look: 1 } },
};
const SELFSTIR = { breakup: ['grief', 1.5], cheated: ['sore', 1.2], reject: ['grief', .4], crush: ['love', 1], love: ['love', 2], firstkiss: ['love', 1.5], steady: ['love', 2], engage: ['love', 2.5], marry: ['love', 3], baby: ['triumph', 1.5], promo: ['triumph', 1], comet: ['triumph', 1.5], fired: ['sore', 1.2], demoted: ['sore', .8] };
listen('ev', (_, p, k, a) => {
  if (!p.me) return; const M = SELFSTIR[k]; if (M) selfMood(p, M[0], M[1]); if (k === 'died') { const R = p.rel[a]; selfMood(p, 'grief', R?.kin || R?.s || (R?.l || 0) > 50 ? 3 : 1.2); } if (k === 'fight' && p.pers.nice < 7 && a != null && !moodOf(p)) selfMood(p, 'sore', hasQuirk(p, 'fuse') ? .05 : .22); if (k === 'grade' || k === 'skill') { if (p.skills[a] === 10) selfMood(p, 'triumph', 1); }
  if (k === 'do:read') selfPickUp(p, 1); if (k === 'do:tv') selfPickUp(p, .7, chance(.4) ? 'films' : null); if (k === 'do:paint' && selfKnack(p, 'art') && p.hh && !G.out) { const v = irnd(3, 9) * 10; pay(v); bubble(p, '✍️'); } if (/^do:(chess|game|pinball)/.test(k) && hasQuirk(p, 'loser') && chance(.3)) { selfMood(p, 'sore', .1); bubble(p, '😤'); }
});

/* ---------- free will: everything that pulls is multiplied by who somebody is ---------- */
const SELFBENT = {
  clean: p => p.pers.neat > 7 ? 1.5 : p.pers.neat < 4 ? .35 : 1, scrub: p => p.pers.neat > 7 ? 1.4 : 1, wash: p => p.pers.neat > 7 ? 1.3 : 1, nap: p => p.pers.active < 4 ? 1.8 : p.pers.active > 7 ? .25 : 1, sit: p => p.pers.active < 4 ? 2 : p.pers.active > 7 ? .2 : 1, tv: p => 1.25 - p.pers.active * .05, soak: p => 1.2 - p.pers.active * .04, bath: p => 1.2 - p.pers.active * .04,
  game: p => .6 + p.pers.playful * .08, pinball: p => .5 + p.pers.playful * .1, swing: p => .5 + p.pers.playful * .1, dance: p => .3 + (p.pers.playful + p.pers.active + p.pers.outgoing) * .047, chat: p => .4 + p.pers.outgoing * .12, homework: p => p.pers.neat < 4 && p.pers.active < 6 && hour() < 18.5 ? .1 : 1, train: p => .4 + p.pers.active * .12, workout: p => .4 + p.pers.active * .12, admire: p => .8, speech: p => .5 + hobbyLv(p, 'style') * .12, studyclean: p => p.pers.neat > 6 ? 1.3 : .3, toys: () => 1,
};
/** how much of today went into it already: nobody does one thing all day long */
const selfSated = (p, k) => 1 - Math.min(.72, (p.me.d?.on === day() ? p.me.d[k] || 0 : 0) / 260);
const selfKeen = (p, k, o) => ((o ? .34 : .2) + hobbyLv(p, k) * .16) * selfSated(p, k);
/** an hour of the same thing today makes it half as tempting: k key of the activity */
const selfFresh = (p, k, n = 70) => p.me.d?.on === day() && p.me.d.m?.[k] ? 1 / (1 + p.me.d.m[k] / n) : 1;
/** hobbies that have something to do them with at home, looked up again when the house changes */
/** changes when something is built and when another lot is loaded (lotVer alone stays the same then) */
let selfLotL = null, selfLotN = 0; const selfLotV = () => { if (selfLotL !== L) { selfLotL = L; selfLotN++; } return selfLotN * 1e6 + lotVer; };
let selfHobV = -1, selfHob = {}; const selfHobThings = () => { if (selfHobV !== selfLotV()) { selfHobV = selfLotV(); selfHob = {}; for (const o of L.objs) for (const k of OBJ[o.type].acts || []) { const h = !SELFFEEDS[k] && hobbyAt(k, o); if (h) selfHob[h] = 1; } } return selfHob; };
/** what stays the same while p looks round for something to do; K: pull per activity, looked up once */
let selfNow = {}; function selfState(p) {
  if (selfNow.p === p && selfNow.t === G.t && selfNow.w === p._cur) return selfNow; const me = p.me, X = {}; for (const q of me.q) { const x = QUIRKS[q]?.x; if (x) for (const k in x) X[k] = (X[k] || 1) * x[k]; }
  return selfNow = { p, t: G.t, w: p._cur, X, K: {}, M: p.hh ? SELFMOODS[moodOf(p)] : null, hurry: selfUrgent(p), day: me.f.am && !p.away ? me.f.am < 0 === hour() < 13 ? 1.08 : .94 : 1, dark: hasQuirk(p, 'dark') && !G.out && hourDark() };
}
/** multiplies what makes p want to do k with o */
function bent(p, k, o) {
  if (!p.me) return 1; const C = selfState(p), i = k === 'train' ? k + o?.type : k; let m = C.K[i];
  if (m == null) {
    m = C.hurry && !(ACTS[k]?.ad?.bladder > 0) ? .2 : 1; const h = hobbyAt(k, o); if (h) m *= SELFFEEDS[k] ? clamp(.8 + hobbyLv(p, h) * .055, .8, 1.35) : selfKeen(p, h, 1) * selfFresh(p, k) * C.day; else if (TASTE[k]) m *= selfFresh(p, k); const b = SELFBENT[k]; if (b) m *= b(p);
    if (C.M) m *= C.M.m[k] ?? (h && !SELFFEEDS[k] || TASTE[k] ? C.M.leis : 1); C.K[i] = m *= C.X[k] || 1;
  }
  return C.dark && o && !roomAt(o.x + .5, o.z + .5) ? m * .15 : m;
}
/** and what makes p want to talk to q */
function bentSoc(p, q) {
  const me = p.me; if (!me) return 1; const o = p.pers.outgoing, D = selfToday(p), M = p.hh && SELFMOODS[moodOf(p)], R = p.rel[q.id]; let m = (.5 + o * .135) * (p.needs.social < 0 ? 1.15 : 1 / (1 + (D.talk || 0) / (25 + o * 26))); if (M) m *= M.soc; if (R) m *= clamp(.75 + (R.d + R.l) * .003, .5, 1.35);
  if (me.f.am > 0 && hour() < 9.5 && hour() > 4) m *= .3; if (!q.hh && p.hh && o < 4) m *= .5; if (moodOf(q) === 'grief' && p.pers.nice > 5 && (R?.l || 0) > 15) m *= 2; return m;
}

/* ---------- places ---------- */
const selfCells = f => { const l = []; for (let i = 0; i < 60 && l.length < 5; i++) { const c = f(); if (c && walkable(...c) && cost[pi(...c)] < 3) l.push(c); } return l; };
/** a step or two aside, in the same room */
const selfNear = (p, r = 3) => { const [x, z] = p._on?.exit || cellOf(p), rm = roomAt(x, z), t = taken(p); return selfCells(() => { const c = [x + irnd(-r, r), z + irnd(-r, r)]; return lvl(c[1]) === lvl(z) && roomAt(...c) === rm && !t.has(pi(...c)) ? c : null; }); };
/** a spot outside, one of the nearer ones */
const selfOut = p => { const t = taken(p), d = c => Math.hypot(c[0] - p.x, c[1] - wzOf(p.z)); return G.out ? selfNear(p, 8) : selfCells(() => { const c = [irnd(2, LW - 3), irnd(2, LD - 3)]; return !roomAt(...c) && !t.has(pi(...c)) && c[1] < LD - 1 ? c : null; }).sort((a, b) => d(a) - d(b)); };
/** cells in front of a window, with the direction to look */
let selfPaneV = -1, selfPanes = []; function selfPanesAt() { if (selfPaneV !== selfLotV()) { selfPaneV = selfLotV(); selfPanes = []; for (const k in L.walls) if (L.walls[k].t === 2) { const [a, b] = sides(k); for (const [c, d] of [[a, b], [b, a]]) if (roomAt(...c) && !roomAt(...d) && lvl(c[1]) === lvl(d[1])) selfPanes.push([c, d]); } } return selfPanes; }
function* selfGo(p, S, c) {
  const at = S.at || 'here'; if (at === 'here') { const g = selfNear(p); if (g.length && !(yield* goto(p, g.slice(0, 3)))) return false; if (!g.length) yield* ownSpot(p); return true; }
  if (at === 'garden') { const g = selfOut(p); return !!g.length && (yield* goto(p, g.slice(0, 2))); }
  if (at === 'seat') { const s = findSeat(p, S.table && !!findSeat(p, true)); if (s) { p._seat = s; try { c.seat = yield* use(p, s.o, s.si); } finally { p._seat = null; } } if (!c.seat) { if (!S.up) return false; yield* ownSpot(p); } return true; }
  if (at === 'window') { const l = selfPanesAt().filter(([a]) => walkable(...a) && cost[pi(...a)] < 3 && !taken(p).has(pi(...a))).sort((a, b) => Math.hypot(a[0][0] - p.x, a[0][1] - p.z) - Math.hypot(b[0][0] - p.x, b[0][1] - p.z)).slice(0, 4); if (!l.length) return false; const w = pick(l); if (!(yield* goto(p, [w[0]]))) return false; p.face = angTo(p, w[1][0] + .5, w[1][1] + .5); return true; }
  if (at === 'door') { const d = doorCell(); if (!(yield* goto(p, [d.inn]))) return false; p.face = angTo(p, d.out[0] + .5, d.out[1] + .5); return true; }
  if (at === 'bed') { const o = objById(p.bed); if (!o || !(yield* goto(p, cellsAround(o)))) return false; c.o = o; p.face = angTo(p, ...center(o)); return true; }
  for (const t of at) { const o = nearest(p, t); if (!o) continue; if (OBJ[o.type].slots?.some(s => s.at) ? !(yield* use(p, o)) : !(yield* goto(p, cellsAround(o)))) continue; c.o = o; if (!p._on) p.face = angTo(p, ...center(o)); return true; } return false;
}
const selfHas = S => Array.isArray(S.at) ? S.at.some(t => L.objs.some(o => isA(o, t) && !o.broken && !o.fire)) : S.at === 'window' ? selfPanesAt().length > 0 : true;

/* ---------- what people do with nothing but themselves ----------
   h hobby · b how tempting it always is · f how much fun it promises · w instead: a function that gives the pull, 0 for never · fit how well it suits somebody as a habit
   at where · ps pose (sit: the one when seated) · pr thing in the hand · m minutes · r needs per minute · sk skill and rate · bb thoughts · snd a sound now and then · end what comes of it · go a course of its own */
const selfBig = p => p.age !== 'child', selfLight = () => !hourDark(), selfCrowd = (p, r = 6) => { let rm; return G.people.filter(q => !q.away && q !== p && big(q) && !asleep(q) && !q._hold && dist(p, q) < r && roomAt(q.x, q.z) === (rm ??= roomAt(p.x, p.z))); };
const selfFace = (p, q) => { p.face = angTo(p, q.x, q.z); }, selfCheer = (q, n) => q.needs.fun = clamp(q.needs.fun + n);
/** who watches it, and what they think of it */
function selfWatch(p, good = 4, bad = -1) { for (const q of selfCrowd(p)) { const y = q.pers.playful + q.pers.nice > 9; selfCheer(q, y ? good : bad); bubble(q, y ? pick(['😄', '😂', '👏']) : pick(['🤨', '🙄', '😐'])); if (!q._cur && !q._on) selfFace(q, p); selfFeel(p, q, y ? 1.5 : -.5); } }
const selfFeel = (p, q, d) => { for (const [a, b] of [[p, q], [q, p]]) { const R = rel(a, b); R.met = 1; R.d = clamp(R.d + d); R.l = clamp(R.l + d * .35); } };
const dueRite = (p, u, a, b) => p.me.f[u] && !(p.me.f[u] === 'lap' && bellyOf(p)) && p.me['on' + u] !== Math.floor((G.t - 300) / 1440) && a && b ? 1 : 0, riteDone = (p, u) => p.me['on' + u] = Math.floor((G.t - 300) / 1440);
/** the track round the house, the same for everybody until something is built: cells of a closed round, or null */
let selfRingV = -1, selfRing = null; function selfRingAt() {
  if (blockDirty) refreshBlock(); if (selfRingV === selfLotV()) return selfRing; selfRingV = selfLotV(); selfRing = null; const l = [], ok = c => walkable(...c) && !roomAt(...c) && cost[pi(...c)] < 3;
  for (const [x, z] of [[2, 2], [LW - 3, 2], [LW - 3, LD - 3], [2, LD - 3]]) { let b = null, d = 9; for (let a = -1; a < 4; a++) for (let e = -1; e < 4; e++) { const c = [x < 9 ? x + a : x - a, z < 9 ? z + e : z - e], q = Math.hypot(a, e); if (q < d && ok(c)) { b = c; d = q; } } if (b) l.push(b); }
  if (l.length < 3) return null; const r = []; for (let i = 0; i < l.length; i++) { const w = findPath(...l[i], [l[(i + 1) % l.length]]); if (!w) return null; r.push(...w); } return selfRing = r;
}
/** runs along these cells; false when something was built meanwhile or p has had enough */
function* selfTrack(p, l) {
  const v = selfLotV(), sp = 3.6 * (p.age === 'child' ? .85 : 1), n = p.needs; pose(p, 'run'); for (const [x, z] of l) while (true) {
    if (v !== selfLotV() || worn(p) || !walkable(x, z)) { selfRingV = -1; pose(p, 'idle'); return false; } const dt = yield, X = x + .5 - p.x, Z = z + .5 - p.z, d = Math.hypot(X, Z), s = sp * dt; p._pose = 'run'; learn(p, 'body', dt, 1); n.fun = clamp(n.fun + dt * .9); n.hygiene = clamp(n.hygiene - dt * .55); n.energy = clamp(n.energy - dt * .18);
    if (d > .001) p.face = angTo(p, x + .5, z + .5); if (d <= s) { p.x = x + .5; p.z = z + .5; break; } p.x += X / d * s; p.z += Z / d * s;
  } pose(p, 'idle'); return true;
}
const PASTIMES = {
  recipes: { n: 'Write down a recipe', ic: '📒', h: 'cook', b: 5, f: 30, at: 'seat', table: 1, ps: 'write', pr: 'pad', m: [35, 60], r: { fun: .5, comfort: .3 }, sk: ['cooking', .45], bb: ['🧂', '🍲', '🌿', '🤔'], ok: selfBig },
  sauce: { n: 'Try out a sauce', ic: '🥄', h: 'cook', b: 5.6, f: 32, at: ['stove'], ps: 'cook', pr: 'pan', m: [18, 30], r: { fun: .8 }, sk: ['cooking', .8], bb: ['🌶️', '🍋', '🧄', '😋'], snd: 'stir', ok: p => selfBig(p) && G.stock >= 3 && !G.out, end(p) { G.stock -= 1; const g = rnd(0, 6) + p.skills.cooking + (selfKnack(p, 'cook') ? 4 : 0); p.needs.hunger = clamp(p.needs.hunger + 10); bubble(p, g > 5 ? '😋' : '🤢'); if (g > 9) for (const q of selfCrowd(p)) { q.needs.hunger = clamp(q.needs.hunger + 6); selfCheer(q, 5); bubble(q, '😋'); selfFeel(p, q, 2); } } },
  sketch: { n: 'Sketch', ic: '✏️', h: 'art', b: 5.6, f: 34, at: 'seat', up: 1, ps: 'sketchup', sit: 'sketch', pr: 'pad', m: [35, 65], r: { fun: .6, comfort: .2 }, sk: ['creativity', .5], bb: ['✏️', '👀', '🌳', '🤏'], snd: 'page', out: 1, end(p) { const q = pick(selfCrowd(p)); if (!q || !chance(.35 + p.skills.creativity * .05)) return; const good = rnd(0, 7) + p.skills.creativity > 4.5; bubble(p, '🖼️'); bubble(q, good ? '😍' : '🥔'); selfFeel(p, q, good ? 5 : 1); if (p.hh && q.hh && p.me.sk !== q.id) { p.me.sk = q.id; remember(q, '✏️', good ? `Was drawn by ${p.first}, and looks nice in it` : `Was drawn by ${p.first}. It looks like a potato`, good); } } },
  chalk: { n: 'Draw on the ground with chalk', ic: '🖍️', h: 'art', b: 5, f: 34, at: 'garden', ps: 'crouch', m: [25, 45], r: { fun: .8 }, sk: ['creativity', .35], bb: ['🌈', '🐙', '☀️', '🚀'], out: 1, ok: p => p.age === 'child' && selfLight() },
  song: { n: 'Sing a favourite song', ic: '🎤', h: 'music', b: 5, f: 28, at: 'here', ps: 'sing', m: [12, 24], r: { fun: 1.2 }, sk: ['charisma', .3], bb: ['🎶', '🎵', '🎤'], voice: 'sing', out: 1, tick(p, dt) { if (chance(dt * .12)) for (const q of selfCrowd(p, 5)) { const good = p.skills.creativity > 3 || selfKnack(p, 'music') || q.pers.nice > 6; selfCheer(q, good ? 2 : -1); if (chance(.4)) bubble(q, good ? '🎶' : '🙉'); } }, end(p) { if (!selfKnack(p, 'music')) return; for (const q of selfCrowd(p)) { selfCheer(q, 8); q.needs.social = clamp(q.needs.social + 6); selfFeel(p, q, 3); bubble(q, '🥹'); } } },
  airguitar: { n: 'Play a guitar that is not there', ic: '🎸', h: 'music', b: 4.4, f: 32, at: 'here', ps: 'strum', m: [10, 20], r: { fun: 1.4, energy: -.05 }, bb: ['🎸', '🤘', '⚡', '🔥'], voice: 'hum', out: 1, ok: p => p.pers.playful > 3, end: p => selfWatch(p, 4) },
  birds: { n: 'Watch the birds', ic: '🔭', h: 'nature', b: 5.6, f: 32, at: 'garden', ps: 'spy', pr: 'spyglass', m: [25, 50], r: { fun: .65 }, bb: ['🐦', '🦉', '🪶', '🤫'], out: 1, ok: selfLight, end(p) { const D = p.me; D.b = (D.b || 0) + irnd(0, 2); if (D.b >= 12 && !D.bb) { D.bb = 1; remember(p, '🐦', 'Has seen twelve different birds, one of them twice', 1); } } },
  ramble: { n: 'Go for a ramble round the garden', ic: '🥾', h: 'nature', b: 5.4, f: 30, sk: ['body', .15], bb: ['🍃', '🐌', '🍄', '🌼'], out: 1, ok: selfLight, *go(p, c) { for (let i = 0; i < 4; i++) { const g = selfOut(p); if (!g.length || !(yield* goto(p, [g[0]]))) break; yield* wait(p, rnd(5, 9), { pose: pick(['crouch', 'skyward', 'ponder']), r: { fun: 1.3 }, tick: dt => { if (chance(dt * .15)) bubble(p, pick(this.bb)); } }); } if (selfKnack(p, 'nature') && !G.out && p.hh && p.me.mu !== day() && G.stock < foodCap()) { p.me.mu = day(); const n = irnd(2, 4); G.stock = Math.min(foodCap(), G.stock + n); bubble(p, '🍄'); float(p, `+${n} 🍄`, '#5ec26a'); } } },
  stretching: { n: 'Stretch', ic: '🤸', h: 'sport', b: 4.6, f: 26, at: 'here', ps: 'stretch', m: [15, 25], r: { fun: .7, comfort: .5 }, sk: ['body', .4], bb: ['🤸', '😮‍💨', '💪'], out: 1 },
  jacks: { n: 'Do some jumping jacks', ic: '🏋️', h: 'sport', b: 5, f: 30, at: 'here', ps: p => chance(.5) ? 'jacks' : 'squat', m: [14, 26], r: { fun: .9, energy: -.09, hygiene: -.25 }, sk: ['body', .9], bb: ['💦', '💪', '1️⃣', '😤'], voice: 'pant', out: 1, ok: p => p.age !== 'elder', end(p) { if (selfKnack(p, 'sport')) p.needs.energy = clamp(p.needs.energy + 9); } },
  jog: { n: 'Run round the house', ic: '👟', h: 'sport', b: 5.6, f: 32, bb: ['👟', '💨', '😮‍💨'], ok: p => !G.out && selfLight() && p.age !== 'elder' && !!selfRingAt(), *go(p) { const R = selfRingAt(); if (!R) return; let at = 0, d = 1e9; R.forEach((c, i) => { const e = Math.hypot(c[0] - p.x, c[1] - p.z); if (e < d) { d = e; at = i; } }); const kit = () => { if (!(p.fit?.by && G.t < p.fit.t)) dress(p, 'sport', 60); }; kit(); if (!(yield* goto(p, [R[at]], 1))) return; const n = irnd(1, 2) + (hobbyLv(p, 'sport') > 6 ? 1 : 0); for (let r = 0; r < n && !worn(p); r++, kit()) if (!(yield* selfTrack(p, [...R.slice(at + 1), ...R.slice(0, at + 1)]))) break; yield* wait(p, 5, { pose: 'tired' }); if (selfKnack(p, 'sport')) p.needs.energy = clamp(p.needs.energy + 10); bubble(p, '🏅'); } },
  radio: { n: 'Take the radio apart', ic: '📻', h: 'tinker', b: 5.6, f: 32, at: 'seat', table: 1, ps: 'fiddle', pr: 'gadget', m: [40, 70], r: { fun: .55 }, sk: ['mechanical', .55], bb: ['🔩', '🔧', '📻', '⚡'], snd: 'ratch', ok: selfBig, end(p) { bubble(p, chance(.3) ? '🔩' : '📻'); const o = L.objs.find(o => o.broken && lvl(o.z) === lvl(p.z)); if (o && selfKnack(p, 'tinker')) { o.broken = false; selfTell(`${p.first} walked past, hit it once, and the ${thing(o.type)} works again`, '👊', p, 1); } } },
  crank: { n: 'Screw something together', ic: '🪛', h: 'tinker', b: 4.6, f: 34, at: 'here', ps: 'crouch', pr: 'wrench', m: [20, 40], r: { fun: .8 }, sk: ['mechanical', .3], bb: ['🔧', '⚙️', '🚲'], ok: p => p.age === 'child' || p.pers.neat < 5 },
  diary: { n: 'Write in the diary', ic: '📔', h: 'words', b: 5.4, f: 28, at: 'seat', ps: 'write', pr: 'diary', m: [30, 55], r: { fun: .5, comfort: .4, social: .15 }, sk: ['creativity', .3], bb: ['💭', '✍️', '🤐', '❤️'], snd: 'page', ok: p => p.age !== 'child' || p.skills.logic > 1, end(p) { if (moodOf(p) === 'grief' && p.me.m) p.me.m[1] -= 240; } },
  editor: { n: 'Write to the newspaper', ic: '🗞️', h: 'words', b: 4.6, f: 26, at: 'seat', table: 1, ps: 'write', pr: 'pad', m: [30, 50], r: { fun: .5 }, sk: ['charisma', .35], bb: ['🗞️', '😤', '❗', '🧐'], ok: p => selfBig(p) && p.me.ed !== day(), end(p) { p.me.ed = day(); if (selfKnack(p, 'words') && p.hh && !G.out) { const v = irnd(3, 9) * 10; pay(v); bubble(p, '🗞️'); } } },
  paper: { n: 'Read the paper', ic: '📰', h: 'words', b: 3.6, f: 24, at: 'seat', ps: 'read', sit: 'sitread', pr: 'paper', up: 1, m: [25, 40], r: { fun: .5, comfort: .4 }, bb: ['📰', '🤨', '😮', '🌧️'], snd: 'page', ok: p => p.age !== 'child' && p.me.pa !== day() && hour() < 14, fit: (P, p) => p.age === 'elder' ? 3 : p.age === 'child' ? 0 : 1, end(p) { p.me.pa = day(); selfPickUp(p, 1.2); selfPickUp(p, .8, pick(['weather', 'cash', 'people', 'work'])); } },
  patience: { n: 'Play patience', ic: '🃏', h: 'games', b: 5.4, f: 32, at: 'seat', table: 1, ps: 'cards', pr: 'cards', m: [25, 50], r: { fun: .7 }, sk: ['logic', .4], bb: ['🃏', '♠️', '🤔', '😤'], snd: 'page', end(p) { const won = chance(.3 + p.skills.logic * .04 + (selfKnack(p, 'games') ? .4 : 0)); selfCheer(p, won ? 10 : -2); bubble(p, won ? '🏆' : '😤'); if (!won && hasQuirk(p, 'loser')) selfMood(p, 'sore', .08); } },
  yoyo: { n: 'Play with the yo-yo', ic: '🪀', h: 'games', b: 5, f: 32, at: 'here', ps: 'yoyo', pr: 'yoyo', m: [14, 28], r: { fun: 1.1 }, bb: ['🪀', '😲', '🙃'], out: 1, ok: p => p.age === 'child' || p.age === 'teen' || p.pers.playful > 6 },
  juggling: { n: 'Juggle', ic: '🤹', h: 'games', b: 4.4, f: 32, at: 'here', ps: 'juggle', pr: 'balls', m: [12, 24], r: { fun: 1.1 }, sk: ['body', .3], bb: ['🤹', '😅', '🎪'], out: 1, ok: p => p.pers.playful > 5 && selfBig(p), end: p => selfWatch(p, 6, 0) },
  beetle: { n: 'Examine a beetle', ic: '🐞', h: 'science', b: 5.2, f: 30, at: 'garden', ps: 'crouch', pr: 'lens', m: [20, 40], r: { fun: .75 }, sk: ['logic', .45], bb: ['🐞', '🐜', '🔎', '❓'], out: 1, ok: selfLight },
  brew: { n: 'Try an experiment at the sink', ic: '⚗️', h: 'science', b: 5.6, f: 34, at: ['ksink', 'basin'], ps: 'mix', pr: 'flask', m: [20, 40], r: { fun: .8 }, sk: ['logic', .6], bb: ['⚗️', '🧪', '💡', '🫧'], ok: p => !G.out, end(p) { const x = p.x + Math.sin(p.face) * .4, z = p.z + Math.cos(p.face) * .4; if (chance(.22 - p.skills.logic * .015)) { burst(x, 1.2, z, 30, ['#333333', '#777777'], { v: .8, up: 1.2, size: .25, glow: .3, g: -.2 }); snd('boom', p); p.needs.hygiene = clamp(p.needs.hygiene - 45); bubble(p, '🫣'); selfWatch(p, 6, -2); } else { burst(x, 1.2, z, 26, ['#8fe0c0', '#c9b8ff', '#ffffff'], { v: .6, up: 1.4, glow: 2, g: .1, size: .07 }); bubble(p, '💡'); selfCheer(p, 6); } } },
  album: { n: 'Sort the collection', ic: '📚', h: 'collect', b: 5.6, f: 32, at: 'seat', table: 1, ps: 'sort', pr: 'album', m: [35, 60], r: { fun: .55, comfort: .4 }, sk: ['logic', .2], bb: ['🔎', '🗂️', '✨', '😌'], snd: 'page' },
  hunt: { n: 'Look for something to keep', ic: '🔎', h: 'collect', b: 5.2, f: 30, bb: ['🔎', '👀', '🌿'], out: 1, ok: selfLight, *go(p) { for (let i = 0; i < 3; i++) { const g = selfOut(p); if (!g.length || !(yield* goto(p, [g[0]]))) return; yield* wait(p, rnd(7, 12), { pose: 'crouch', prop: 'lens', r: { fun: 1 } }); } const m = p.me, F = SELFFINDS[m.f.find || 0]; if (!chance(.75)) { bubble(p, '🤷'); return; } m.n = (m.n || 0) + 1; bubble(p, F[1]); selfCheer(p, 9); float(p, `${F[1]} ${m.n}`, '#e8b429'); if (m.n % 10 === 0) { remember(p, F[1], `The collection is growing: ${F[0]}`, 1); ev(p, 'hob', 'collect'); } if (selfKnack(p, 'collect') && p.hh && !G.out && chance(.4)) { const v = irnd(2, 12) * 10; pay(v); bubble(p, '🤝'); } } },
  look: { n: 'Try on things in front of the mirror', ic: '🪞', h: 'style', b: 5.4, f: 30, at: ['mirror', 'dresser', 'basin'], ps: 'preen', m: [18, 35], r: { fun: .8 }, sk: ['charisma', .4], bb: ['👗', '🎩', '💅', '🤔'], snd: 'rustle', ok: p => !G.out, end(p) { bubble(p, chance(.7) ? '😎' : '🙈'); } },
  knit: { n: 'Knit', ic: '🧶', h: 'style', b: 5.4, f: 30, at: 'seat', ps: 'knit', pr: 'knit', m: [40, 70], r: { fun: .5, comfort: .5 }, sk: ['creativity', .35], bb: ['🧶', '🧣', '1️⃣', '😌'], ok: p => p.age !== 'child' || p.pers.neat > 6, end(p) { const m = p.me; if ((m.kn = (m.kn || 0) + 1) % 5) return; const q = fam().filter(q => q !== p && !q.away && big(q)).sort((a, b) => rel(p, b).l - rel(p, a).l)[0]; if (!q) return; selfFeel(p, q, 7); selfCheer(q, 6); bubble(q, '🧣'); remember(q, '🧣', `Got a scarf from ${p.first}. It is very long`, 1); selfTell(`${p.first} has knitted a scarf for ${q.first}. It would fit two`, '🧣', p); } },
  wireless: { n: 'Listen to the radio', ic: '📻', h: 'screen', b: 5.4, f: 34, at: ['stereo'], ps: 'listen', m: [25, 45], r: { fun: .8 }, bb: ['📻', '😮', '🎙️', '🤣'], ok: p => !G.out, tick(p, dt, c) { if (c.o) { c.o.on = G.t; c.o.music = 1; } }, end(p) { selfPickUp(p, 1); } },
  scene: { n: 'Act out a film scene', ic: '🎭', h: 'screen', b: 5, f: 34, at: 'here', ps: 'drama', m: [12, 24], r: { fun: 1.2 }, sk: ['charisma', .45], bb: ['🎬', '😱', '💔', '🗡️'], voice: 'gasp', out: 1, ok: p => p.pers.outgoing + p.pers.playful > 7, end(p) { selfWatch(p, 5); if (selfKnack(p, 'screen')) for (const q of selfCrowd(p)) selfCheer(q, 6); } },

  /* ---------- because one is like that ---------- */
  tidy: { n: 'Straighten things', ic: '🧽', w: (p, md) => p.pers.neat > 6 ? (p.pers.neat - 4) * 1.5 * selfSated(p, 'tidy') ** 3 : 0, *go(p) { selfToday(p).tidy = (selfToday(p).tidy || 0) + 60; const l = L.objs.filter(o => !OBJ[o.type].layer && !OBJ[o.type].stair && lvl(o.z) === lvl(p.z) && roomAt(o.x + .5, o.z + .5) && OBJ[o.type].env > 0 && !o._u?.some(Boolean)).sort((a, b) => way(p, a) - way(p, b)).slice(0, 6).sort(() => Math.random() - .5).slice(0, 3); for (const o of l) { if (!(yield* goto(p, cellsAround(o)))) continue; p.face = angTo(p, ...center(o)); yield* wait(p, rnd(4, 7), { pose: 'scrub', prop: 'rag', skill: 'cleaning', rate: .4, r: { fun: .4 } }); bubble(p, pick(['📐', '✨', '😌'])); } const rm = roomAt(p.x, p.z); for (const q of present()) if (roomAt(q.x, q.z) === rm) q.needs.room = clamp(q.needs.room + 12); p.aspS = clamp(p.aspS + 1); } },
  loll: { n: 'Do nothing, properly', ic: '🦥', w: (p, md) => (p.pers.active < 4 ? 7.5 - p.pers.active : md === 'worn' ? 6 : md === 'grief' ? 5 : 0) * selfSated(p, 'loll') ** 2, at: 'seat', ps: 'slump', m: [35, 70], r: { comfort: 1, energy: .04, fun: .15 }, bb: ['☁️', '💤', '🥱', '…'], tick(p, dt) { selfToday(p).loll = (selfToday(p).loll || 0) + dt * 1.6; } },
  later: { n: 'Put it off until later', ic: '🙃', w: p => (p.pers.active < 5 && p.pers.neat < 5) && p.me.lt !== day() && L.objs.some(o => o.type === 'dish' || o.broken || o.type === 'mailbox' && G.bill > 0) ? 9 : 0, *go(p) { p.me.lt = day(); const o = L.objs.filter(o => o.type === 'dish' || o.broken || o.type === 'mailbox' && G.bill > 0).sort((a, b) => way(p, a) - way(p, b))[0]; if (!o || !(yield* goto(p, cellsAround(o)))) return; p.face = angTo(p, ...center(o)); yield* wait(p, 5, { pose: 'ponder' }); bubble(p, '🤷'); yield* wait(p, 2, { pose: 'idle' }); selfCheer(p, 6); p._bad[o.id] = G.t + 240; for (const q of selfCrowd(p)) if (q.pers.neat > 6) { bubble(q, '😤'); selfFeel(p, q, -2); } } },
  pace: { n: 'Walk up and down', ic: '🐾', w: (p, md) => (p.pers.active > 7 ? 5.5 : 0) + (md === 'sore' ? 4 : 0), bb: ['🐾', '⏳', '💢'], *go(p) { for (let i = 0; i < 5; i++) { const g = selfNear(p, 5).sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) - Math.hypot(a[0] - p.x, a[1] - p.z)); if (!g.length || !(yield* goto(p, [g[0]]))) return; p.needs.fun = clamp(p.needs.fun + 2); yield* wait(p, 1.2); } learn(p, 'body', 5, .5); } },
  nonsense: { n: 'Do something silly', ic: '🤪', w: p => p.pers.playful > 6 ? (p.pers.playful - 2.6) * 1.15 * selfSated(p, 'silly') ** 2 : 0, out: 1, *go(p) { selfToday(p).silly = (selfToday(p).silly || 0) + 45; const k = pick(['robot', 'statue', 'gallop', 'hop']); if (k === 'gallop') { p._gait = 'gallop'; try { for (let i = 0; i < 4; i++) { const g = selfNear(p, 5); if (!g.length || !(yield* goto(p, [g[0]]))) break; bubble(p, pick(['🐴', '🏇', '🌵'])); selfCheer(p, 5); } } finally { p._gait = null; } } else if (k === 'hop') { yield* selfGo(p, {}, {}); yield* wait(p, 10, { pose: 'cheer', r: { fun: 1.6 }, tick: dt => { if (chance(dt * .3)) bubble(p, pick(['🦘', '🐸', '🌋'])); } }); } else { yield* selfGo(p, {}, {}); yield* wait(p, k === 'statue' ? 16 : 14, { pose: k, r: { fun: 1.5 }, tick: dt => { if (chance(dt * .2)) bubble(p, k === 'robot' ? pick(['🤖', '🔋', '01']) : '🗿'); } }); } selfWatch(p, 7, -2); } },
  ring: { n: 'Ring a friend', ic: '☎️', w: p => p.pers.outgoing > 5 && hour() > 8.5 && hour() < 21.5 && p.me.ri !== day() && selfFriends(p).length ? (p.pers.outgoing - 3) * 1.5 + 22 * pull(p.needs.social) : 0, at: ['phone'], *go(p, c) { if (!(yield* selfGo(p, this, c))) return; const q = pick(selfFriends(p).slice(0, 4)); if (!q) return; p.me.ri = day(); snd('ring', p); const k = talkTopic(p, q); yield* wait(p, rnd(18, 32), { pose: 'phone', prop: 'phone', r: { social: 1.6, fun: .3 }, tick: dt => { if (chance(dt * .16)) bubble(p, pick(['😂', TOPICS[k][1], '🙃', '😮'])); } }); const d = 3 + talkedAbout(p, q, k, true) * .5; selfFeel(p, q, clamp(d, -2, 7)); ev(p, 'soc:chat', q.id); } },
  hideout: { n: 'Have a moment alone', ic: '🫥', w: p => p.pers.outgoing < 4 && !G.out && p.me.hi !== day() && present().some(q => !q.hh && !q.svc && q.visit && selfCrowd(p, 9).includes(q)) && (p._crowd || 0) > 45 ? 16 : 0, *go(p, c) { p.me.hi = day(); p._crowd = 0; const rm = roomAt(p.x, p.z), l = L.objs.filter(o => OBJ[o.type].slots?.some(s => SIT[s.on?.[4]] || s.on?.[4] === 'sleep') && roomAt(o.x + .5, o.z + .5) !== rm && roomAt(o.x + .5, o.z + .5) && asT(o) !== 'toilet' && !present().some(q => q !== p && roomAt(q.x, q.z) === roomAt(o.x + .5, o.z + .5))).sort((a, b) => way(p, a) - way(p, b)), o = l[0]; if (o ? !(yield* use(p, o)) : !(yield* goto(p, selfOut(p).slice(0, 2)))) return; yield* wait(p, rnd(30, 50), { pose: p._on ? OBJ[o.type].cat === 'bed' ? 'sleep' : 'sitread' : 'read', prop: OBJ[o?.type]?.cat === 'bed' ? null : 'book', r: { comfort: .8, fun: .4, energy: .05 } }); bubble(p, '😌'); } },
  grumble: { n: 'Grumble about everything', ic: '🗯️', w: (p, md) => (p.pers.nice < 4 ? 6.5 - p.pers.nice : 0) * selfSated(p, 'grum') ** 2 + (md === 'sore' ? 3 : 0), at: 'window', ps: 'grumble', m: [12, 24], r: { fun: .5 }, bb: ['🗯️', '😒', '🌧️', '💸', '👵'], voice: 'grunt', end(p) { selfToday(p).grum = (selfToday(p).grum || 0) + 60; for (const q of selfCrowd(p)) { bubble(q, q.pers.nice > 7 ? '🫂' : '🙄'); if (q.pers.nice < 6) selfFeel(p, q, -1); } } },
  bringtea: { n: 'Bring somebody a cup of tea', ic: '🫖', w: p => p.pers.nice > 6 && selfBig(p) && !G.out && p.me.bt !== day() && selfTea(p) ? p.pers.nice - 1.5 : 0, *go(p, c) { const q = selfTea(p), k = nearest(p, 'ksink') || nearest(p, 'basin'); if (!q || !k || !(yield* use(p, k))) return; p.me.bt = day(); snd('water', p); yield* wait(p, 5, { pose: 'cook' }); pose(p, 'idle', 'mug'); p._carry = 'mug'; try { if (q.away || asleep(q) || !(yield* goto(p, around(q)))) return; selfFace(p, q); yield* wait(p, 3, { pose: 'warm', prop: 'mug' }); } finally { p._carry = null; } if (q.away) return; q.needs.comfort = clamp(q.needs.comfort + 14); q.needs.social = clamp(q.needs.social + 10); q.needs.hunger = clamp(q.needs.hunger + 3); bubble(q, '🥰'); bubble(p, '🫖'); if (q.me?.m?.[0] === 'grief') q.me.m[1] -= 300; selfFeel(p, q, 5); ev(p, 'soc:tea', q.id); } },
  weep: { n: 'Look at an old photograph', ic: '🖼️', w: (p, md) => md === 'grief' ? 9 * selfSated(p, 'weep') ** 2 : 0, at: 'seat', up: 1, ps: 'read', sit: 'gaze', pr: 'photo', m: [18, 32], r: { comfort: .3, fun: -.05 }, bb: ['🕯️', '😢', '🤍', '💭'], end(p) { selfToday(p).weep = (selfToday(p).weep || 0) + 80; const m = p.me.m; if (m?.[0] === 'grief') m[1] -= 180; bubble(p, '😮‍💨'); } },
  swoon: { n: 'Daydream about somebody', ic: '💭', w: (p, md) => md === 'love' ? 8 * selfSated(p, 'swoon') ** 2 : 0, at: 'window', ps: 'ponder', m: [14, 26], r: { fun: 1 }, bb: ['💗', '💭', '🌹', '🦋'], voice: 'hum', end(p) { selfToday(p).swoon = (selfToday(p).swoon || 0) + 80; const l = Object.keys(p.rel).filter(i => p.rel[i].c || p.rel[i].s).sort((a, b) => p.rel[b].d - p.rel[a].d), q = byId(+l[0]); if (q) { rel(p, q).d = clamp(rel(p, q).d + 2); } } },
  brag: { n: 'Celebrate, once more', ic: '🥳', w: (p, md) => md === 'triumph' ? 8 * selfSated(p, 'brag') ** 2 : 0, *go(p) { selfToday(p).brag = (selfToday(p).brag || 0) + 80; p._gait = 'strut'; try { const q = pick(present().filter(q => q !== p && big(q) && !asleep(q) && (q.hh || q.visit))); if (q && (yield* goto(p, around(q)))) selfFace(p, q); } finally { p._gait = null; } yield* wait(p, 8, { pose: 'cheer', r: { fun: 1.4 } }); bubble(p, '🏆'); selfWatch(p, 3, -2); } },
  stomp: { n: 'Slam a few doors', ic: '🚪', w: (p, md) => md === 'sore' && p.pers.nice < 6 ? 8 * selfSated(p, 'slam') ** 2 : 0, *go(p) { selfToday(p).slam = (selfToday(p).slam || 0) + 90; const d = doorCell(); for (let i = 0; i < 2; i++) { if (!(yield* goto(p, [i ? d.out : d.inn], 1))) return; snd('doorshut', p); snd('thud', p); yield* wait(p, 2.5, { pose: 'stomp' }); bubble(p, '💢'); for (const q of selfCrowd(p, 9)) bubble(q, '😬'); } if (p.me.m?.[0] === 'sore') p.me.m[1] -= 90; } },

  /* ---------- after getting up ---------- */
  sunstretch: { n: 'Greet the morning', ic: '🌅', at: 'window', ps: 'stretch', m: [8, 12], r: { energy: .2, fun: .8 }, bb: ['🌅', '🥱', '☀️'], fit: P => .5 + P.active * .15 },
  firstcup: { n: 'Have the first cup of the day', ic: '☕', at: ['espresso', 'ksink', 'basin'], fit: (P, p) => p.age === 'child' ? 0 : 1.8, *go(p, c) { if (!(yield* selfGo(p, this, c))) return; yield* wait(p, 3, { pose: 'cook' }); const g = selfNear(p, 2); if (g.length) yield* goto(p, g.slice(0, 2)); yield* wait(p, 12, { pose: 'warm', prop: 'mug', r: { energy: .5, comfort: 1, bladder: -.5 }, tick: dt => { if (chance(dt * .12)) bubble(p, pick(['☕', '😌', '…'])); } }); p.me.te = day(); } },
  paperrite: { n: 'Fetch the paper and read it', ic: '🗞️', at: ['mailbox'], fit: (P, p) => p.age === 'elder' ? 3 : p.age === 'child' ? 0 : 1.2 - P.playful * .08, *go(p, c) { if (yield* selfGo(p, this, c)) yield* wait(p, 2, { pose: 'cook' }); yield* selfGen(p, 'paper', PASTIMES.paper, {}); } },
  weather: { n: 'Look at the sky and nod', ic: '⛅', at: 'garden', ps: 'skyward', m: [8, 14], r: { fun: .8 }, bb: ['⛅', '🌬️', '🧥', '👍'], fit: (P, p) => p.age === 'elder' ? 1.8 : 1, end: p => selfPickUp(p, .5, 'weather') },
  mirrorsong: { n: 'Sing to the bathroom mirror', ic: '🪞', at: ['basin', 'mirror'], ps: 'sing', m: [7, 12], r: { fun: 1.4 }, voice: 'sing', bb: ['🎶', '🪥', '🎤'], fit: P => .2 + P.playful * .09 + P.outgoing * .09 },
  lap: { n: 'Run once round the house', ic: '👟', fit: (P, p) => p.age === 'elder' ? 0 : Math.max(0, P.active - 4) * .7, *go(p) { yield* PASTIMES.jog.go.call(PASTIMES.jog, p); } },
  edge: { n: 'Sit and stare for a while', ic: '😶', at: 'seat', ps: 'gaze', m: [12, 20], r: { comfort: 1.2 }, bb: ['…', '😶', '🥱'], fit: P => .3 + (10 - P.active) * .14 },
  rounds: { n: 'See whether everybody is still there', ic: '👀', ok: p => fam().some(q => q !== p && !q.away && !little(q)), fit: P => .2 + P.nice * .1 + P.outgoing * .06, *go(p) { yield* selfRounds(p, ['👋', '☀️'], 1); } },
  dream: { n: 'Write down the dream', ic: '💭', at: 'seat', ps: 'write', pr: 'diary', m: [10, 18], r: { fun: .8 }, sk: ['creativity', .3], bb: ['🐘', '🪜', '🦷', '🎈', '🥕'], fit: P => .3 + (10 - P.outgoing) * .08 },
  makebed: { n: 'Make the bed', ic: '🛏️', at: 'bed', ps: 'scrub', m: [5, 8], sk: ['cleaning', .6], bb: ['📐', '😌'], fit: P => Math.max(0, P.neat - 4) * .6, end(p) { p.needs.room = clamp(p.needs.room + 14); p.aspS = clamp(p.aspS + 1); } },

  /* ---------- before going to bed ---------- */
  locks: { n: 'Check the front door twice', ic: '🔐', fit: P => .4 + P.neat * .1, *go(p) { const d = doorCell(); for (let i = 0; i < 2; i++) { if (!(yield* goto(p, [d.inn]))) return; p.face = angTo(p, d.out[0] + .5, d.out[1] + .5); snd('rotate', p); yield* wait(p, 3, { pose: 'cook' }); bubble(p, i ? '👍' : '🔐'); if (!i) { const g = selfNear(p, 4).filter(c => Math.hypot(c[0] - p.x, c[1] - p.z) > 2); if (g.length) yield* goto(p, [g[0]]); yield* wait(p, 1.5, { pose: 'ponder' }); bubble(p, '🤨'); } } p.needs.comfort = clamp(p.needs.comfort + 8); } },
  stars: { n: 'Look at the stars', ic: '✨', at: 'garden', ps: 'skyward', m: [12, 20], r: { fun: 1 }, bb: ['✨', '🌙', '🪐', '🤏'], fit: (P, p, me) => .5 + (me.l.includes('science') ? 2 : 0) + (me.l.includes('nature') ? 1 : 0), end: p => selfPickUp(p, .4, 'space') },
  milk: { n: 'Drink warm milk', ic: '🥛', at: ['fridge'], fit: (P, p) => p.age === 'child' || p.age === 'elder' ? 1.8 : .7, *go(p, c) { if (!(yield* selfGo(p, this, c))) return; snd('open', p); yield* wait(p, 3, { pose: 'cook' }); const g = selfNear(p, 2); if (g.length) yield* goto(p, g.slice(0, 2)); yield* wait(p, 10, { pose: 'warm', prop: 'mug', r: { comfort: 1.5, hunger: .4 } }); bubble(p, '🥛'); } },
  lastpage: { n: 'Read one more page', ic: '🔖', at: 'seat', ps: 'sitread', pr: 'book', m: [15, 30], r: { fun: .8, comfort: .6 }, bb: ['🔖', '😮', '🥱'], snd: 'page', fit: (P, p, me) => .7 + (me.l.includes('words') ? 2.5 : 0) },
  thanks: { n: 'Write down three good things', ic: '📝', at: 'seat', ps: 'write', pr: 'pad', m: [8, 14], r: { fun: .5 }, bb: ['1️⃣', '2️⃣', '3️⃣', '🙂'], fit: P => P.nice * .14, end(p) { p.aspS = clamp(p.aspS + 2); } },
  underbed: { n: 'Look under the bed', ic: '🔦', at: 'bed', ps: 'crouch', m: [5, 8], bb: ['🔦', '🧦', '😨', '👾'], fit: (P, p) => p.age === 'child' ? 3 : P.playful * .05 + .15, end(p) { p.needs.comfort = clamp(p.needs.comfort + 10); bubble(p, chance(.8) ? '👍' : '🧦'); } },
  goodnight: { n: 'Say good night to everybody', ic: '🌙', ok: p => fam().some(q => q !== p && !q.away && !little(q)), fit: P => .2 + P.nice * .12, *go(p) { yield* selfRounds(p, ['🌙', '😴'], 1.5); } },
  clothes: { n: 'Lay out tomorrow’s clothes', ic: '🧥', at: ['dresser', 'bed1', 'bed2'], ps: 'cook', m: [5, 9], bb: ['🧥', '🧦', '👔'], snd: 'rustle', fit: P => Math.max(0, P.neat - 3) * .35 },
  lampnight: { n: 'Say good night to the furniture', ic: '🛋️', fit: P => P.playful * .07, *go(p) { for (const o of L.objs.filter(o => !OBJ[o.type].layer && !OBJ[o.type].stair && roomAt(o.x + .5, o.z + .5) && lvl(o.z) === lvl(p.z) && !o._u?.some(Boolean)).sort((a, b) => way(p, a) - way(p, b)).slice(1, 4)) { if (!(yield* goto(p, cellsAround(o)))) continue; p.face = angTo(p, ...center(o)); yield* wait(p, 3, { pose: 'wave' }); bubble(p, pick(['🌙', '🛋️', '💤'])); selfCheer(p, 3); } } },

  /* ---------- because of a quirk ---------- */
  plants: { n: 'Talk to the plant', ic: '🪴', q: 'plants', b: 8, at: ['plant', 'roses', 'veg', 'xmas', 'tree', 'hedge'], ps: 'talk', m: [8, 16], r: { social: 1.4, fun: .8 }, bb: ['🪴', '😊', '💧', '🤫'], voice: 'hum' },
  sock: { n: 'Look for the second sock', ic: '🧦', q: 'sock', w: p => hour() > 5 && hour() < 11 && p.me.so !== day() ? 11 : 0, *go(p) { p.me.so = day(); for (let i = 0; i < 3; i++) { const g = selfNear(p, 5); if (!g.length || !(yield* goto(p, [g[0]]))) return; yield* wait(p, 4, { pose: i === 1 ? 'ponder' : 'crouch' }); bubble(p, i < 2 ? '🧦' : chance(.35) ? '🎉' : '🤷'); } } },
  biscuit: { n: 'Get up for a biscuit', ic: '🍪', q: 'biscuit', w: () => 0, at: ['fridge'], *go(p, c, A = {}) { p._gait = 'sneak'; try { if (!(yield* selfGo(p, this, c))) return; } finally { p._gait = null; } if (G.stock >= 1 && !A.paid) { G.stock--; A.paid = 1; } snd('open', p); yield* wait(p, 9, { pose: 'drink', prop: 'toast' in PROPS ? 'toast' : null, r: { hunger: 2, fun: 1 }, tick: dt => { if (chance(dt * .3)) bubble(p, pick(['🍪', '🤫'])); } }); } },
  list: { n: 'Write a list', ic: '📋', q: 'list', w: p => hour() < 13 && p.me.li !== day() ? 11 : 0, at: 'seat', table: 1, ps: 'write', pr: 'pad', m: [10, 18], r: { fun: .5 }, bb: ['📋', '☑️', '🧐'], end(p) { p.me.li = day(); } },
  curtain: { n: 'Watch the street through the curtain', ic: '👀', q: 'curtain', b: 6.5, at: 'window', ps: 'spy', m: [14, 26], r: { fun: .9, social: .4 }, bb: ['👀', '🤫', '🏘️', '🐈'], ok: selfLight, end(p) { const q = pick(towns().filter(q => big(q) && p.rel[q.id]?.met)); if (q && chance(.4)) learnQuirk(p, q); } },
  coins: { n: 'Count the small change', ic: '🪙', q: 'coins', b: 6, at: 'seat', table: 1, ps: 'sort', m: [12, 22], r: { fun: .9 }, sk: ['logic', .25], bb: ['🪙', '💰', '4️⃣', '🧮'], end(p) { if (p.hh && !G.out && p.me.co !== day()) { p.me.co = day(); pay(irnd(1, 4)); } } },
  mutter: { n: 'Talk it over with nobody', ic: '💬', q: 'self', b: 5.5, at: 'here', ps: 'mutter', m: [8, 16], r: { social: .9, fun: .4 }, bb: ['💬', '🤔', '☝️', '🙂'], out: 1, end(p) { for (const q of selfCrowd(p)) bubble(q, '🤨'); } },
  baptise: { n: 'Give a piece of furniture a name', ic: '🏷️', q: 'names', w: p => G.out || p.me.na > day() - 5 || L.objs.filter(o => o.nm).length > 7 ? 0 : 7, *go(p) { p.me.na = day(); const o = pick(L.objs.filter(o => !OBJ[o.type].layer && !OBJ[o.type].stair && !OBJ[o.type].sys && roomAt(o.x + .5, o.z + .5) && lvl(o.z) === lvl(p.z) && !several(o.type) && !o.nm)); if (!o || !(yield* goto(p, cellsAround(o)))) return; p.face = angTo(p, ...center(o)); yield* wait(p, 4, { pose: 'ponder' }); const n = pick(SELFNAMES.filter(n => !L.objs.some(o => o.nm === n))) || pick(SELFNAMES); o.nm = n; bubble(p, '🏷️'); yield* wait(p, 4, { pose: 'wave' }); selfCheer(p, 10); remember(p, '🏷️', `The ${thing(o.type)} is called ${n} now`, 1); selfTell(`${p.first} has thought about it. The ${thing(o.type)} is called ${n} from now on`, '🏷️', p); } },
  wood: { n: 'Touch wood three times', ic: '🪵', q: 'wood', w: p => p.me.wo !== day() && hour() > 5.5 && hour() < 11 ? 12 : 0, at: ['table', 'chair', 'dresser', 'counter'], ps: 'cook', m: [3, 4], bb: ['🪵', '🤞'], end(p) { p.me.wo = day(); p.aspS = clamp(p.aspS + 3); for (let i = 0; i < 3; i++) snd('hammer', p); } },
  forget: { n: 'Wonder what it was', ic: '🤔', q: 'forget', b: 6, *go(p) { const g = selfOut(p).concat(selfNear(p, 7)), c = pick(g); if (!c || !(yield* goto(p, [c]))) return; yield* wait(p, 6, { pose: 'ponder' }); bubble(p, '❓'); const h = selfNear(p, 5); if (h.length && (yield* goto(p, [h[0]]))) { bubble(p, chance(.3) ? '💡' : '🤷'); selfCheer(p, 3); } } },
  screws: { n: 'Tighten a few screws', ic: '🪛', q: 'screws', b: 6, *go(p) { const o = pick(L.objs.filter(o => (OBJ[o.type].tech || /chair|bed|table/.test(asT(o))) && !o.broken && !o._u?.some(Boolean) && lvl(o.z) === lvl(p.z) && !OBJ[o.type].car)); if (!o || !(yield* goto(p, cellsAround(o)))) return; p.face = angTo(p, ...center(o)); yield* wait(p, rnd(10, 16), { pose: 'crouch', prop: 'wrench', skill: 'mechanical', rate: .7, r: { fun: 1 } }); if (OBJ[o.type].tech && chance(.1 - p.skills.mechanical * .01)) { o.broken = true; bubble(p, '🫣'); selfTell(`${p.first} has improved the ${thing(o.type)}. It does nothing now`, '🪛', p, 1); } else bubble(p, '🔩'); } },
  daydream: { n: 'Lose the thread', ic: '☁️', q: 'dream', b: 6, at: 'window', ps: 'skyward', m: [10, 22], r: { fun: 1 }, sk: ['creativity', .5], bb: ['☁️', '🐋', '🎈', '…'], out: 1 },
  wander: { n: 'Walk in their sleep', ic: '🌙', q: 'walks', w: () => 0, *go(p) { p._gait = 'sleepwalk'; p._nap = 1; try { for (let i = 0; i < 2; i++) { const g = i ? selfOut(p) : selfNear(p, 7); if (g.length) yield* goto(p, [g[0]]); yield* wait(p, 4, { pose: 'idle' }); bubble(p, '💤'); } const o = objById(p.bed); if (o) yield* goto(p, cellsAround(o)); } finally { p._gait = null; p._nap = 0; } } },
  waving: { n: 'Wave at strangers', ic: '👋', q: 'waves', w: p => !G.out && selfLight() && present().some(q => !q.hh && !q.svc && !q.visit && !p.rel[q.id]?.met) ? 12 : 0, at: 'garden', ps: 'wave', m: [5, 9], r: { social: 1 }, bb: ['👋', '😀'], end(p) { for (const q of present()) if (!q.hh && !q.svc && big(q) && !p.rel[q.id]?.met && Math.abs(q.x - p.x) < 16) { selfFeel(p, q, 4); bubble(q, '👋'); ev(p, 'meet'); break; } } },
};
const SELFRISE = ['sunstretch', 'firstcup', 'paperrite', 'weather', 'mirrorsong', 'lap', 'edge', 'rounds', 'dream', 'makebed'], SELFREST = ['locks', 'stars', 'milk', 'lastpage', 'thanks', 'underbed', 'goodnight', 'clothes', 'lampnight'];
const SELFNAMES = ['Gertrude', 'Mr Wobble', 'Aunt Hilda', 'The Admiral', 'Dumpling', 'Clive', 'Little Norbert', 'Madame Croak', 'Uncle Fred', 'Sunday', 'The Duke', 'Marjorie', 'Pickle', 'Professor Oak', 'Lord Cushion', 'Beryl'];
const selfFriends = p => G.people.filter(q => !q.hh && !q.svc && !q.ghost && atHome(q) && big(q) && (p.rel[q.id]?.d || 0) > 8).sort((a, b) => p.rel[b.id].d - p.rel[a.id].d);
/** who could do with a cup of tea: first those who are sad */
const selfTea = p => present().filter(q => q !== p && big(q) && (q.hh || q.visit) && !asleep(q) && !q._hold && !isMad(p, q) && (moodOf(q) === 'grief' || moodOf(q) === 'worn' || q.needs.comfort < 10 || q.needs.social < 0)).sort((a, b) => (moodOf(b) === 'grief') - (moodOf(a) === 'grief') || rel(p, b).l - rel(p, a).l)[0];
function* selfRounds(p, bb, d) { for (const q of fam().filter(q => q !== p && !q.away && !little(q)).slice(0, 5)) { if (q.away || !(yield* goto(p, around(q)))) continue; selfFace(p, q); yield* wait(p, 2.6, { pose: 'wave' }); bubble(p, pick(bb)); if (!asleep(q)) { bubble(q, '😊'); q.needs.social = clamp(q.needs.social + 4); } p.needs.social = clamp(p.needs.social + 4); selfFeel(p, q, d); } }

const selfDo = (k, auto) => { const S = PASTIMES[k], a = { n: S.n, ic: S.ic, key: 'my:' + k, auto, save: ['self', k, auto ? 1 : 0], gen: p => selfGen(p, k, S, a) }; return a; };
RESUME.self = (p, k, au) => PASTIMES[k] && p.me && k !== 'wander' ? selfDo(k, !!au) : null;
for (const k in PASTIMES) if (PASTIMES[k].h) HOBBY_OF['my:' + k] = PASTIMES[k].h;
/** one of the pastimes, from the way there to what comes of it */
function* selfGen(p, k, S, A) {
  const f = p.me.f; if (f.rm === k && hour() < 13) riteDone(p, 'rm'); if (f.re === k && hour() > 17) riteDone(p, 're'); if (S.go) { yield* S.go(p, {}, A); return; } const c = {};
  if (!(yield* selfGo(p, S, c))) { p._bad['my:' + k] = G.t; if (!A.auto) bubble(p, '🤷'); return; } const t0 = G.t, ps = typeof S.ps === 'function' ? S.ps(p) : c.seat && S.sit || S.ps; let sn = rnd(2, 5), was = 0;
  yield* wait(p, rnd(...S.m), { pose: ps, prop: S.pr, r: S.r, skill: S.sk?.[0], rate: S.sk?.[1], tick: (dt, t) => { was = t; if (S.bb && chance(dt * .1)) bubble(p, pick(S.bb)); if (S.snd && (sn -= dt) < 0) { sn = rnd(3, 8); snd(S.snd, p); } if (S.voice && chance(dt * .1)) Voice.act(p, S.voice, .5); S.tick?.(p, dt, c); }, until: () => worn(p) || S.r?.fun > 0 && S.h && p.needs.fun > 97 && G.t - t0 > 25 }); if (was > 4) S.end?.(p, c); else if (was < 1 && !A.auto && !S.sk) givesUp(p);
}
/** somebody who has to go, and soon: nobody holds them up now, and they start nothing long themselves */
const selfUrgent = p => !little(p) && p.needs.bladder < -52;
{ const f = kindness; kindness = function (p, q) { return selfUrgent(q) ? null : f(p, q); }; }
/** what anybody may do, and what belongs to a quirk */
let selfOpen = null; const selfOdd = {};
/** adds what p would like to do without any furniture: [pull, activity] */
function ownWill(p, c) {
  const hurry = present().filter(q => q !== p && selfUrgent(q)).map(q => q.first); for (let i = c.length; hurry.length && i--;) if (c[i][1]?.key?.startsWith('soc:') && hurry.includes(c[i][1].who)) c.splice(i, 1);
  const me = p.me, n = p.needs; if (!me || !p.hh || little(p) || p.brk || Math.min(n.hunger, n.bladder, n.energy) < -40 || p.ill && sev(p) > .45) return; const H = hour(), fun = pull(n.fun), md = moodOf(p), out = !!G.out, did = p._did || [], leis = (md ? SELFMOODS[md].leis : 1) * .9, K = {}, T = selfHobThings(); let work = false;
  const t = H < 12 ? H + 24 : H, bed = bedHour(p); if (!out && !G.trip) { if (dueRite(p, 'rm', H > 4 && H < 11.5, n.energy > 45 && n.bladder > -20)) c.push([26 * rnd(.85, 1.15), selfDo(me.f.rm, true)]); if (dueRite(p, 're', t > bed - 1.1 && t < bed + 1.4, n.energy > -35)) c.push([64, selfDo(me.f.re, true)]); work = dueSoon(p); } if (work || bedtime(p) && n.energy < 60) return;
  // decide() takes one of the best three, so only the best are looked at closely
  const l = [], cold = !out && isWinter() && hobbyLv(p, 'nature') < 5 && p.pers.active < 6, one = k => {
    const S = PASTIMES[k], key = 'my:' + k; if (p._bad[key] > G.t - 90 || out && !S.out || cold && S.at === 'garden') return; if (S.w && S.ok && !S.ok(p)) return;
    let s = S.w ? S.w(p, md) : S.h ? (S.b + S.f * fun) * (K[S.h] ??= selfKeen(p, S.h) * (T[S.h] ? .72 : 1)) * leis : S.b * leis * selfSated(p, key); if (!(s > 2)) return; if (S.h === 'sport') s *= md === 'worn' ? .1 : .45 + p.pers.active * .11;
    const i = did.indexOf(key); l.push([s * selfFresh(p, key, 40) * (i < 0 ? 1 : .3 + i * .13) * rnd(.72, 1.28), k, S]);
  };
  if (!selfOpen) { selfOpen = []; for (const k in PASTIMES) { const S = PASTIMES[k]; if (S.q) (selfOdd[S.q] ||= []).push(k); else if (S.h || S.w) selfOpen.push(k); } }
  selfOpen.forEach(one); for (const q of me.q) selfOdd[q]?.forEach(one); l.sort((x, y) => y[0] - x[0]); let top = 0; for (const e of c) if (e[0] > top) top = e[0];
  for (let i = 0, n = 0; i < l.length && n < 3 && l[i][0] > top * .72; i++) { const [s, k, S] = l[i]; if (!S.w && S.ok && !S.ok(p) || !selfHas(S) || S.at === 'garden' && hasQuirk(p, 'dark') && hourDark()) continue; if (s > top) top = s; c.push([s, selfDo(k, true)]); n++; }
  if (!out && p.pers.active < 4 && H > 12.5 && H < 17 && n.energy < 55 && me.np !== day()) { const o = nearest(p, 'sofa') || objById(p.bed); if (o && freeSlot(p, o) >= 0 && ACTS.nap.ok(p, o)) { me.np = day(); c.push([12, objAct('nap', o, true)]); } }
  if (p.pers.nice > 4) for (const q of present()) if (q !== p && q.hh && big(q) && moodOf(q) === 'grief' && !asleep(q) && !q._hold && (p.rel[q.id]?.l || 0) > 20 && !(p._sooth > G.t - 200)) { p._sooth = G.t; c.push([13, socialAct('hug', q, true)]); break; }
}

/* ---------- quirks ----------
   n what the panel says · t what it does · odd: one of the funny ones · w how well it fits (scales, person) · x pull of activities · soc of things to do with others · each: every minute, k = what p is doing, a = asleep */
const selfClose = (p, r) => G.people.filter(q => !q.away && q !== p && big(q) && dist(p, q) < r && lvl(q.z) === lvl(p.z));
const QUIRKS = {
  tenor: { n: 'Sings in the shower', t: 'Showers are more fun, for some people', ic: '🚿', odd: 1, w: P => .4 + P.outgoing * .12, x: { shower: 1.15, bath: 1.15 }, each(p, k) { if (k !== 'shower' && k !== 'bath') return; selfCheer(p, 1); if (chance(.3)) { bubble(p, pick(['🎶', '🎵', '🧼'])); Voice.act(p, 'sing', .5); for (const q of selfClose(p, 7)) if (!asleep(q) && chance(.4)) { const g = q.pers.nice > 4; selfCheer(q, g ? 1 : -1); bubble(q, g ? '🎶' : '🙉'); } } } },
  plants: { n: 'Talks to plants', t: 'Plants are company, and they never interrupt', ic: '🪴', odd: 1, w: P => .5 + (10 - P.outgoing) * .08 },
  sock: { n: 'Never finds the second sock', t: 'Mornings begin on the floor', ic: '🧦', odd: 1, w: P => .2 + (10 - P.neat) * .14 },
  biscuit: { n: 'Eats biscuits at night', t: 'Gets up around two. The crumbs know nothing', ic: '🍪', odd: 1, w: P => 1, each(p, k, a) { const H = hour(); if (a && H > 1 && H < 3.2 && p.me.bi !== day() && p._cur?.a.auto && p.needs.energy > 5 && p.needs.energy < 66 && chance(.05)) { p.me.bi = day(); if (G.stock < 1 || !chance(.6)) return; const b = p._cur.a; stopAll(p); enqueue(p, selfDo('biscuit', true)); if (b.o) enqueue(p, objAct('sleep', b.o, true)); } } },
  list: { n: 'Makes a list for everything', t: 'With a list in the pocket everything is learned a bit faster', ic: '📋', w: P => P.neat * .16 },
  cold: { n: 'Is always cold', t: 'Uncomfortable outdoors after dark, happy by the fire', ic: '🧣', w: () => .8, each(p, k, a) { if (a || G.out) return; const r = roomAt(p.x, p.z), warm = r && L.objs.some(o => OBJ[o.type].warm && roomAt(o.x + .5, o.z + .5) === r); if (warm) p.needs.comfort = clamp(p.needs.comfort + .4); else if (!r && (hourDark() || isWinter())) { p.needs.comfort = clamp(p.needs.comfort - .3); if (chance(.06)) bubble(p, '🥶'); } } },
  drops: { n: 'Drops things', t: 'Now and then a plate does not arrive', ic: '🫳', odd: 1, no: 'hands', w: P => .2 + (10 - P.neat) * .11, each(p, k) { if (p._carry === 'plate' && STEPS[p._pose] && !G.out && chance(.03)) { const [x, z] = cellOf(p); if (inLot(x, z)) addObj('dish', x, z, 0, 0, { ox: .2, oz: .1 }); snd('clink', p); bubble(p, '😬'); for (const q of selfCrowd(p)) bubble(q, '🙈'); } } },
  whistle: { n: 'Whistles while walking', t: 'Cheers up some and drives out the others', ic: '😗', w: P => .3 + P.outgoing * .08 + P.playful * .06, each(p) { if (p._pose !== 'walk' || !chance(.12)) return; bubble(p, '🎵'); Voice.act(p, 'hum', .5); for (const q of selfCrowd(p)) { selfCheer(q, q.pers.nice > 3 ? 1.5 : -1.5); if (q.pers.nice < 4) bubble(q, '🙄'); } } },
  snore: { n: 'Snores', t: 'Whoever sleeps in the same room sleeps a little less', ic: '😪', odd: 1, w: (P, p) => p.age === 'child' ? .1 : p.age === 'elder' ? 2 : .9, each(p, k, a) { if (!a) return; if (chance(.05)) bubble(p, '🪚', 1); for (const q of selfClose(p, 5)) if (asleep(q) && !hasQuirk(q, 'snore') && roomAt(q.x, q.z) === roomAt(p.x, p.z)) { q.needs.energy = clamp(q.needs.energy - .03); if (chance(.012)) { bubble(q, '😑'); learnQuirk(q, p, 'snore'); } } } },
  walks: { n: 'Walks in their sleep', t: 'Some nights there is a round through the house', ic: '🌙', odd: 1, w: () => .8, each(p, k, a) { const H = hour(); if (a && !G.out && H > 1.5 && H < 4 && p._cur?.a.auto && p.me.wa !== day() && chance(.03)) { p.me.wa = day(); if (!chance(.4)) return; const b = p._cur.a; stopAll(p); enqueue(p, selfDo('wander', true)); if (b.o) enqueue(p, objAct('sleep', b.o, true)); } } },
  dark: { n: 'Is afraid of the dark', t: 'Stays out of the garden at night', ic: '🔦', w: (P, p) => p.age === 'child' ? 2 : .6, each(p, k, a) { if (!a && !G.out && hourDark() && !roomAt(p.x, p.z)) { selfCheer(p, -.4); if (chance(.12)) bubble(p, pick(['😨', '🔦'])); } } },
  hugs: { n: 'Hugs everybody', t: 'Hugs four times as often as others', ic: '🤗', w: P => Math.max(0, P.nice - 3) * .3, soc: { hug: 5 } },
  puns: { n: 'Tells terrible puns', t: 'Jokes come often. They are not good, but they work', ic: '🥁', odd: 1, w: P => .1 + P.playful * .17, soc: { joke: 4 }, on(p, k, a) { if (k === 'soc:joke') for (const q of selfCrowd(p)) { bubble(q, chance(.5) ? '🙄' : '🤣'); selfCheer(q, 2); } } },
  curtain: { n: 'Watches the street through the curtain', t: 'Knows more about the neighbours than they do', ic: '👀', odd: 1, w: (P, p) => .4 + (10 - P.nice) * .08 + (p.age === 'elder' ? 1 : 0) },
  hoard: { n: 'Cannot throw anything away', t: 'Clears up less, but finds something useful now and then', ic: '📦', w: P => .3 + (10 - P.neat) * .1, x: { clean: .55 }, each(p) { if (p.hh && !G.out && !p.away && p.me.ho !== day() && hour() > 10 && chance(.002)) { p.me.ho = day(); const v = irnd(1, 8) * 5; pay(v); bubble(p, '📦'); remember(p, '📦', 'Found something useful in a drawer at last', 1); } } },
  coins: { n: 'Counts the small change', t: 'It is never quite the same', ic: '🪙', w: (P, p) => .3 + P.neat * .08 + (p.asp === 'fortune' ? 1.4 : 0) },
  fussy: { n: 'Is fussy about food', t: 'Suffers from bad meals and shines after good ones', ic: '🧐', no: 'hungry', w: P => .4 + (10 - P.nice) * .09 },
  hungry: { n: 'Could always eat', t: 'Hungry a bit sooner, and happier with a full plate', ic: '🥪', w: () => 1, each(p, k, a) { if (!a) p.needs.hunger = clamp(p.needs.hunger - .03); if (p._pose === 'siteat') selfCheer(p, 1); } },
  short: { n: 'Gets by on little sleep', t: 'Tires more slowly than the others', ic: '🔋', w: P => .2 + P.active * .12, each(p, k, a) { if (!a) p.needs.energy = clamp(p.needs.energy + .022); } },
  hotpot: { n: 'Dances while cooking', t: 'Cooking is more fun. So is watching it', ic: '🩰', odd: 1, w: P => .2 + P.playful * .1 + P.active * .05, each(p, k) { if (p._pose !== 'cook' || !['meal', 'dinner', 'grill', 'my:sauce'].includes(k)) return; selfCheer(p, 1); if (chance(.15)) bubble(p, '🎶'); for (const q of selfCrowd(p, 5)) selfCheer(q, .4); } },
  tea: { n: 'Cannot think before the first cup', t: 'Learns slowly without it and faster with it', ic: '🍵', no: 'short', w: (P, p) => p.age === 'child' ? 0 : 1.1 },
  self: { n: 'Talks to nobody in particular', t: 'Being alone is not so bad', ic: '💬', odd: 1, w: P => .6 },
  names: { n: 'Gives names to the furniture', t: 'Ask about Gertrude', ic: '🏷️', odd: 1, w: P => .2 + P.playful * .13 },
  wood: { n: 'Touches wood three times', t: 'Every morning. It has worked so far', ic: '🪵', w: () => .8 },
  yawns: { n: 'Has a catching yawn', t: 'One begins, and the whole room follows', ic: '🥱', odd: 1, w: P => .3 + (10 - P.active) * .1 },
  loser: { n: 'Cannot lose', t: 'Plays again at once, and in a huff', ic: '🥇', w: P => .3 + (10 - P.nice) * .13, x: { chess: 1.4, game: 1.3, pinball: 1.4 } },
  tears: { n: 'Cries at adverts', t: 'Television does them good', ic: '😢', odd: 1, w: P => .2 + P.nice * .1, x: { tv: 1.25 }, each(p, k) { if (k === 'tv' && p._pose !== 'walk') { p.needs.social = clamp(p.needs.social + .35); if (chance(.06)) { bubble(p, '😭'); Voice.act(p, 'sob', .5); selfCheer(p, 4); } } } },
  hands: { n: 'Washes hands three times', t: 'Always clean, seldom quick', ic: '🧼', w: P => Math.max(0, P.neat - 4) * .35, x: { wash: 5 } },
  dream: { n: 'Loses the thread', t: 'Stands about and has ideas', ic: '☁️', w: P => .3 + (10 - P.active) * .08 },
  screws: { n: 'Cannot leave a screw alone', t: 'Repairs things that are broken, and some that are not', ic: '🪛', w: (P, p) => p.age === 'child' ? 0 : .3 + (p.me?.l?.includes('tinker') ? 2 : p.skills.mechanical * .2), x: { repair: 2.5 } },
  tales: { n: 'Tells tall stories', t: 'Makes friends faster, until somebody checks', ic: '🎣', odd: 1, w: P => .2 + P.outgoing * .12 },
  forget: { n: 'Forgets why they came in', t: 'Goes there and back again', ic: '🤔', odd: 1, w: (P, p) => p.age === 'elder' ? 1.8 : .6 },
  cats: { n: 'Is followed by cats', t: 'Every cat in the house has made up its mind', ic: '🐈', w: () => L?.objs.some(o => o.type === 'catbed') ? 1.6 : .25, each(p, k, a) { if (a) return; for (const o of L.objs) if (o._cat && !o._cat.st && Math.hypot(o._cat.x - p.x, o._cat.z - p.z) < 3) { selfCheer(p, .3); p.needs.social = clamp(p.needs.social + .3); if (chance(.05)) bubble(p, '🐈'); } } },
  sneeze: { n: 'Sneezes like a slammed door', t: 'The whole room jumps', ic: '🤧', odd: 1, w: () => .8, each(p, k, a) { if (a || p._busySoc || !chance(.0035)) return; illFit(p, 'sneeze'); for (const q of selfCrowd(p, 8)) { bubble(q, '😳'); if (q._r?.me && !q._on) q._r.me.g = { k: 'hop', u: 0 }; learnQuirk(q, p, 'sneeze'); } } },
  fuse: { n: 'Explodes, and forgets it', t: 'Quarrels often and never for long', ic: '🌋', no: 'loyal', w: P => .1 + (10 - P.nice) * .13, soc: { argue: 2, sorry: 3 }, each(p) { for (const i in p.rel) { const R = p.rel[i]; if (R.f > G.t + 90) R.f = G.t + 90; } } },
  loyal: { n: 'Never forgets a kindness', t: 'Friendships do not cool down', ic: '💝', w: P => P.nice * .12 },
  tailor: { n: 'Sits cross-legged on everything', t: 'Comfortable where others are not', ic: '🧘', odd: 1, w: P => .2 + P.playful * .08, each(p) { if (p._on && p._pose === 'sit') p.needs.comfort = clamp(p.needs.comfort + .25); } },
  counts: { n: 'Counts everything', t: 'Forty-one steps to the fridge. Logic comes by itself', ic: '🔢', w: P => .2 + P.neat * .09, each(p) { if (p._pose === 'walk') { learn(p, 'logic', 1, .35); if (chance(.05)) bubble(p, pick(['1️⃣', '7️⃣', '4️⃣', '9️⃣'])); } } },
  early: { n: 'Is always ten minutes early', t: 'It has been noticed, at work and at school', ic: '⏱️', no: 'forget', w: P => .1 + P.neat * .1 },
  laugh: { n: 'Has a laugh you can hear in the street', t: 'Nobody else has to know what was funny', ic: '😂', odd: 1, w: P => .2 + P.playful * .08 + P.outgoing * .06, on(p, k) { if (k === 'soc:joke' || k === 'soc:tickle' || k === 'soc:show') { Voice.act(p, 'laugh', 1); for (const q of selfClose(p, 11)) if (!asleep(q)) { selfCheer(q, 3); if (chance(.5)) bubble(q, '😄'); } } } },
  waves: { n: 'Waves at strangers', t: 'Most of them wave back', ic: '👋', w: P => Math.max(0, P.outgoing - 4) * .25 },
};
const hasQuirk = (p, k) => !!p.me?.q.includes(k);
/** what p knows about q: at home nothing stays secret */
const knownQuirks = (p, q) => (q.me?.q || []).filter(k => p === q || p.hh && q.hh || (p.rel[q.id]?.q || '').split(' ').includes(k));
function learnQuirk(p, q, k) {
  if (!q.me || p.hh && q.hh) return; const l = knownQuirks(p, q); k = k || pick(q.me.q.filter(j => !l.includes(j))); if (!k || l.includes(k)) return; const R = rel(p, q); R.q = (R.q ? R.q + ' ' : '') + k; if (!p.hh) return; ev(p, 'quirk', q.id); bubble(p, QUIRKS[k].ic); selfTell(`${p.first} has found out something about ${q.first}: ${QUIRKS[k].n}`, QUIRKS[k].ic, p);
}
listen('ev', (_, p, k, a) => { for (const q of p.me?.q || []) QUIRKS[q]?.on?.(p, k, a); });
{ const f = learn; learn = function (p, s, dt, rate = 1) { const m = p.me; if (m) { if (m.li === day() && m.q.includes('list')) rate *= 1.12; if (m.q.includes('tea')) rate *= m.te === day() ? 1.14 : .88; if ((m.v.science || 0) > 2) rate *= 1.1; const h = m.l.some(k => HOBBIES[k]?.sk === s); rate *= h ? 1.15 : .92; } return f(p, s, dt, rate); }; } // what one was born for comes easier
{ const f = eat; eat = function* (p, amt, q, key) { const D = G.food?.dish, own = p._cur?.a.key === 'eatserved' || p._cur?.a.key === 'dinner'; yield* f(p, amt, q, key); if (!p.me) return; if (hasQuirk(p, 'fussy')) { selfCheer(p, q < 3 ? -7 : q > 6 ? 10 : 0); bubble(p, q < 3 ? '🤨' : q > 6 ? '👌' : '🍽️'); } if (own && D && D === RECIPES[p.me.f.dish]?.[0]) { selfCheer(p, 14); p.aspS = clamp(p.aspS + 2); bubble(p, '😍'); if (p.hh && p.me.fd !== day()) { p.me.fd = day(); remember(p, RECIPES[p.me.f.dish][1], 'Favourite dish for dinner. A good day', 1); } } }; }
{ const f = serveFood; serveFood = function* (p, at, amt, q, n, label, ic) { yield* f(p, at, amt, q + (selfKnack(p, 'cook') ? 1.6 : 0), n, label, ic); if (G.food) G.food.dish = label; }; }
/** what p cooks when nobody chooses: often the favourite of somebody at home */
function ownDish(p, l) { const w = fam().filter(q => !q.away && q.me && RECIPES[q.me.f.dish]?.[2] <= p.skills.cooking); if (w.length && chance(.25 + p.pers.nice * .04)) return RECIPES[pick(w).me.f.dish]; return pick(l); }

/* ---------- a chair of one's own, and one's side of the bed ---------- */
/** taken off the way to a seat when p chooses where to sit */
const ownSeat = (p, o) => p.me?.f.seat === o.id ? 7 : p.hh && fam().some(q => q !== p && q.me?.f.seat === o.id && !q.away) ? -2.5 : 0;
{ const f = sitOn; sitOn = function (p, o, si, ps) { f(p, o, si, ps); const m = p.me; if (!m || !p.hh || G.out || !SIT[OBJ[o.type].slots[si].on[4]] || !['chair', 'armchair', 'sofa', 'bench', 'recliner'].includes(asT(o))) return; if (m.f.seat && !objById(m.f.seat)) m.f.seat = null;
  if (m.f.seat !== o.id) { const T = m.f.try || (m.f.try = {}); T[o.id] = (T[o.id] || 0) + 1; for (const i in T) if (i !== String(o.id) && T[i] > 0) T[i] -= .34; if (T[o.id] >= (m.f.seat ? 9 : 4) && (asT(o) === 'sofa' || !fam().some(q => q !== p && q.me?.f.seat === o.id))) { m.f.seat = o.id; delete m.f.try; if (p._idle != null) bubble(p, '👑'); } }
  const own = fam().find(q => q !== p && q.me?.f.seat === o.id && !q.away && !asleep(q) && dist(q, p) < 7 && roomAt(q.x, q.z) === roomAt(p.x, p.z)); if (own && asT(o) !== 'sofa' && !(own.me.se === day())) { own.me.se = day(); bubble(own, '😤'); if (own.pers.nice < 6) selfFeel(own, p, -2); } }; }
{ const f = use; use = function* (p, o, only) { const s = p.me?.f.side; if (only == null && s != null && OBJ[o.type]?.cat === 'bed' && OBJ[o.type].slots.length > 1 && freeSlot(p, o, s) === s) only = s; return yield* f(p, o, only); }; }

/* ---------- small moments while somebody stands about: called from 4f-self.js ---------- */
const selfKeyOf = p => Object.values(p.pers).join() + p.age + (p.me.q.includes('tailor') ? 't' : '');
function selfHabits(p) {
  const k = selfKeyOf(p); if (p._hab?.k !== k) {
    const P = p.pers, R = selfDice(p.id * 31 + 7), kid = p.age === 'child', st = { hips: P.outgoing + P.active - 9, fold: 9 - P.nice + (kid ? -4 : 0), behind: P.neat - 5 + (p.age === 'elder' ? 4 : 0), pockets: 11 - P.neat - P.active * .3 - (kid ? 3 : 0), clasp: P.nice - P.outgoing + 1, bounce: P.active * 1.6 - 9 + (kid ? 4 : 0), lean: 9 - P.active - P.neat * .3, rock: P.playful - 5 + (kid ? 4 : 0) };
    const l = Object.keys(st).map(n => [Math.max(.1, st[n]) * (.5 + R()), n]).sort((a, b) => b[0] - a[0]).map(e => e[1]), wk = P.nice < 4 ? 'heavy' : P.outgoing < 3 ? 'shy' : P.active + P.playful > 13 ? 'bouncy' : P.neat > 7 ? 'neat' : P.active < 4 ? 'lazy' : null;
    p._hab = { k, l, wk, wh: !kid && (l[0] === 'pockets' || wk === 'lazy' && R() < .5) ? 'pockets' : null, si: p.me.q.includes('tailor') ? 'tailor' : kid ? (R() < .5 ? 'knee' : 'slouch') : P.neat > 7 ? 'upright' : P.active > 7 ? 'knee' : P.active < 4 ? 'slouch' : R() < .6 ? 'crossed' : null };
  } const h = p._hab, s0 = h.l[chance(.62) ? 0 : chance(.7) ? 1 : 2], F = FEELWAY[feelOf(p)], s = F?.st ? F.st[chance(.65) ? 0 : irnd(0, F.st.length - 1)] : s0 === 'fold' ? h.l.find(n => n !== 'fold') : s0; /* folded arms look cross: only who is cross folds them */ return { st: s, sh: ['bounce', 'lean', 'rock'].includes(s) ? null : s, wk: F?.wk || h.wk, wh: F ? F.wh : h.wh, si: F?.si || h.si, ih: F?.ih || (h.si === 'upright' ? 'lap' : null) };
}
/** what p does with the next ten seconds of waiting */
function selfMoment(p, n) {
  const P = p.pers, md = moodOf(p), e = p.needs.energy, F = FEELWAY[feelOf(p)], W = F && chance(.8) ? F.g : { yawn: e < 0 ? 3 : e < 35 ? 1.2 : .15, watch: p.age === 'child' ? 0 : .3 + P.neat * .08, tap: P.active * .12 + (P.nice < 4 ? .6 : 0), scratch: .5 + (10 - P.neat) * .06, chin: .3 + (p.me.l.includes('science') || p.me.l.includes('words') ? .8 : .1), neck: P.active * .06 + (p.age === 'elder' ? .6 : .2), shrug: .3, look: .5 + P.outgoing * .06, sigh: md === 'grief' || md === 'worn' ? 3 : md === 'love' ? 1.5 : .2, dust: P.neat > 6 ? 1.2 : .1, sway: hobbyLv(p, 'music') * .16 + (md === 'love' ? 1.5 : 0) + P.playful * .05, hop: P.playful > 6 ? .7 : 0, nose: P.neat < 4 || p.age === 'child' ? .5 : .05, twirl: ['long', 'waves', 'ponytail', 'braids', 'pigtails'].includes(p.look.hair) ? .8 : 0, arms: P.active > 6 || e < 10 ? .6 : .1 }, k = selfDraw(Object.keys(W), k => W[k]);
  if (k === 'sway' && speed < 3) { bubble(p, '🎵'); if (chance(.5)) Voice.act(p, 'hum', .35); } if (k === 'sigh' && md === 'love') bubble(p, '💗', 1); if (k === 'yawn' && hasQuirk(p, 'yawns')) for (const q of selfCrowd(p, 5)) if (q._r?.me && !q._r.me.g && ['idle', 'sit'].includes(q._show)) q._r.me.g = { k: 'yawn', u: -.25 * Math.random() }; return k;
}

/* ---------- every minute ---------- */
listen('everyMinute', () => {
  for (const p of G.people) {
    if (p.away && p.hh && p.me?.ea !== day() && hasQuirk(p, 'early')) { if (p.away.k === 'work' && p.job) p.job.perf = clamp(p.job.perf + 2); else if (p.away.k === 'school') p.grade = Math.min(100, p.grade + 1.5); p.me.ea = day(); }
    if (p.away || !p.me || little(p) || p.svc || p.ghost) continue; const a = asleep(p), k = p._cur?.a.key || '', D = selfToday(p), n = p.needs, stuck = STEPS[p._pose] || p._pose === 'idle';
    if (p._busySoc || p._hold) D.talk = (D.talk || 0) + 1; if (!p.hh) { if (chance(.1)) for (const q of p.me.q) if (q === 'snore' || q === 'whistle' || q === 'sneeze') QUIRKS[q].each(p, k, a); continue; }
    if (!a && !stuck && (TASTE[k] || k.startsWith('my:'))) { const M = D.m || (D.m = {}); M[k] = (M[k] || 0) + 1; } const h = !a && !stuck && k ? hobbyAt(k, p._cur.a.o) : null; if (h) { practise(p, h, 1); if (!SELFFEEDS[k] || h === 'cook') n.fun = clamp(n.fun + (hobbyLv(p, h) - 3.2) * .045); for (const q of selfCrowd(p, 6)) if (q.me) { if (q.age === 'child' || q.age === 'teen') q.me.h[h] = Math.min(10, (q.me.h[h] || 0) + (p.parents.includes(q.id) ? 0 : .0035)); if (q._cur && hobbyAt(q._cur.a.key, q._cur.a.o) === h && q.id > p.id) selfFeel(p, q, .12); } }
    for (const q of p.me.q) QUIRKS[q].each?.(p, k, a); if (a) continue; if (k === 'coffee') p.me.te = day(); if (k.startsWith('my:')) { const S = PASTIMES[k.slice(3)]; if (S?.q) { D[k] = (D[k] || 0) + 4; for (const q of selfCrowd(p, 7)) if (!q.hh) learnQuirk(q, p, S.q); } }
    if (p.pers.neat > 6 && n.room < 45) { n.room = clamp(n.room - .12 * (p.pers.neat - 6)); if (chance(.02)) bubble(p, pick(['🧹', '😣'])); } if (p.pers.neat < 4 && n.room < 5) n.room = Math.min(5, n.room + .5); // dirt hurts one and bores the other
    if (p.pers.outgoing < 4 && selfCrowd(p, 8).some(q => !q.hh)) p._crowd = (p._crowd || 0) + 1; else if (p._crowd > 0) p._crowd -= .5;
    if (grown(p) && chance(.05)) for (const q of selfCrowd(p, 8)) if (!q.hh && !q.svc && canRomance(p, q) && !rel(p, q).eye) { rel(p, q).eye = 1; const c = chemistry(p, q); if (c > 1) { bubble(p, '😳'); if (p._r?.me) p._r.me.g = { k: 'shrug', u: 0 }; } else if (c < 0) bubble(p, '😶'); break; }
  }
});
/** p.me.d of yesterday is still needed when the hobbies cool down */
listen('hourly', (_, H) => {
  if (H === 0) { for (const p of G.people) { selfCool(p); if (hasQuirk(p, 'loyal')) for (const i in p.rel) if (p.rel[i].d > 0 && p.rel[i].met) p.rel[i].d = clamp(p.rel[i].d + 1.2); } } if (!G.out && !G.trip) clubDay(H);
});

/* ---------- clubs: a contest on Saturday, and somebody who drops in because of the same thing ---------- */
function clubDay(H) {
  const S = G.slf, at = p => !p.away && !p._dying && big(p) && !p.brk; if (H === 9 && weekday() === 5 && day() > 1 && !G.event) {
    const l = fam().filter(at).flatMap(p => p.me.l.concat(selfDear(p)[0]).filter(k => (p.me.v[k] || 0) > 1 && p.me.h[k] >= 5).map(k => [p.me.h[k] + rnd(0, 2) - (S.con?.p === p.id ? 3 : 0), p, k])).sort((a, b) => b[0] - a[0]); if (!l.length) return; const [, p, k] = l[0], H2 = HOBBIES[k]; S.con = { p: p.id, k, on: day(), n0: selfToday(p)[k] || 0 }; note(`“${H2.club}” is looking for the best on the lane today. ${p.first} is taking part, and every minute of practice until five o’clock counts`, H2.ic, p); S.said = G.t;
  }
  if (H === 17 && S.con?.on === day() && !S.con.end) {
    const C = S.con, p = byId(C.p), k = C.k, H2 = HOBBIES[k]; C.end = 1; if (!p?.hh || p._dying) return; const q = towns().filter(q => atHome(q) && q.me && big(q) && (q.age === 'child') === (p.age === 'child')).sort((a, b) => hobbyLv(b, k) - hobbyLv(a, k))[0], mine = p.me.h[k] * .7 + (H2.sk ? p.skills[H2.sk] : 5) * .35 + Math.min(3, ((selfToday(p)[k] || 0) - C.n0) / 50) + rnd(0, 3), l = [q ? hobbyLv(q, k) * .7 + (H2.sk ? q.skills[H2.sk] : 5) * .35 + rnd(1, 4.5) : 6, rnd(4, 10.5), rnd(3, 9.5)].map((v, i) => [v, i]), pl = 1 + l.filter(e => e[0] > mine).length, v = [0, 200, 80, 30, 0][pl];
    if (v) pay(v); p.me.w = p.me.w || {}; if (pl < 4) p.me.w[k] = Math.min(p.me.w[k] || 9, pl); S.said = G.t; ev(p, 'contest', pl); selfMood(p, pl < 3 ? 'triumph' : hasQuirk(p, 'loser') ? 'sore' : moodOf(p) || 'worn', pl < 3 ? 1 : .2); if (pl > 2 && !hasQuirk(p, 'loser')) p.me.m = null; if (pl < 4) hangPrize(p, k, pl);
    if (pl === 1) { note(`${p.first} comes first at “${H2.club}” and brings home ${money(v)}`, '🏅', p); snd('fanfare'); remember(p, '🏅', `First prize from “${H2.club}”`, 1); p.aspS = clamp(p.aspS + 18); ev(p, 'wincon'); if (q) selfFeel(p, q, hasQuirk(q, 'loser') ? -6 : 3); } else if (pl < 4) { note(q && l[0][0] > mine ? `${p.first} comes ${pl === 2 ? 'second' : 'third'} at “${H2.club}”, behind ${q.first}. ${money(v)}, and an idea for next time` : `${p.first} comes ${pl === 2 ? 'second' : 'third'} at “${H2.club}”. ${money(v)}, and an idea for next time`, '🎗️', p); remember(p, '🎗️', `A prize from “${H2.club}”`, 1); } else { note(`${p.first} comes fourth at “${H2.club}”. There were four`, '🥔', p); remember(p, '🥔', `Fourth at “${H2.club}”, out of four`, 0); }
  }
  if (H > 10 && H < 18 && day() - (S.vis ?? -9) >= 4 && !G.event && chance(.16) && !present().some(q => !q.hh && !q.svc)) { const p = pick(fam().filter(p => at(p) && !asleep(p) && selfDear(p).some(k => (p.me.v[k] || 0) > 1))); if (!p) return; const k = selfDear(p)[0], q = towns().filter(q => atHome(q) && big(q) && q.me && (q.age === 'child') === (p.age === 'child') && !isMad(q, p)).map(q => [hobbyLv(q, k) + rnd(0, 2) + (p.rel[q.id]?.d || 0) * .02, q]).sort((a, b) => b[0] - a[0])[0]?.[1]; if (!q) return; S.vis = day(); S.said = G.t; q.me.h[k] = Math.max(q.me.h[k], 4.2); invite(q, HOBBIES[k].come); enqueue(q, { ...socialAct('chat', p, true), gen: function* (a) { a._topic = HOBBIES[k].tp; try { yield* doSocial(a, p, 'chat'); selfFeel(a, p, 4); practise(p, k, 20); } finally { a._topic = null; } } }); }
}
/** a framed certificate on the nearest free piece of wall */
function hangPrize(p, k, pl) {
  if (G.out || L.objs.filter(o => o.type === 'diploma').length > 11) return; const x0 = p.away ? 13 : p.x, z0 = p.away ? 8 : p.z % STOREY; let b = null, bd = 1e9; for (let z = 0; z < LD; z++) for (let x = 0; x < LW; x++) { if (!roomAt(x, z)) continue; const d = Math.hypot(x - x0, z - z0) + rnd(0, 2); if (d >= bd) continue; for (let r = 0; r < 4; r++) if (L.walls[backEdge({ x, z, r })] && canPlace('diploma', x, z, r)) { b = [x, z, r]; bd = d; } }
  if (b) { addObj('diploma', b[0], b[1], b[2], pl - 1, { who: p.id, hob: k }); lotVer++; refreshRooms(); }
}
OBJ.diploma = { n: 'Framed certificate', cat: 'career', p: 0, w: 1, d: 1, layer: 'wall', env: 5, cols: ['#e3b23c', '#b9bec4', '#b9743c'], acts: ['admire'], d1: 'It says so there, with a stamp.', sys: 1 };
MODEL.diploma = c => [B(.5, .38, .035, 'wood:#5b3a26', 0, 1.42, -.44), B(.44, .32, .01, '#fffaf0', 0, 1.45, -.42), B(.24, .022, .006, '#5a5550', 0, 1.7, -.412), ...[0, 1, 2].map(i => B(.3 - i * .05, .009, .005, '#a8a29a', -.02, 1.655 - i * .028, -.412)), rot(C(.045, .012, mat(c, { metalness: .6, roughness: .35 }), .12, 1.53, -.415), Math.PI / 2), rot(B(.026, .075, .006, 'fab:#c9525a', .105, 1.455, -.413), 0, 0, -.18), rot(B(.026, .075, .006, 'fab:#c9525a', .138, 1.455, -.413), 0, 0, .18)];

/* ---------- wishes ---------- */
/** nobody wishes for what bores them */
{ const f = wantPull; wantPull = function (p, k, a) { const h = p.me && k.startsWith('do:') && HOBBY_OF[k.slice(3)]; const d = p.me?.wl?.[k]; return f(p, k, a) * (h ? .35 + hobbyLv(p, h) * .16 : 1) * (d == null ? 1 : [.15, .25, .4, .65, .85][day() - d] ?? 1); }; }
/** and nobody wishes for the same thing day after day */
{ const f = newWant; newWant = function (p) { const w = f(p); if (w && p.me) { const l = p.me.wl = p.me.wl || {}; for (const k in l) if (day() - l[k] > 4) delete l[k]; l[w.k] = day(); } return w; }; }
const selfCurious = (p, q) => q.me && knownQuirks(p, q).length < q.me.q.length;
WANTS.push(
  ['hob', k => `An hour of ${HOBBIES[k]?.n.toLowerCase()}`, '⏳', 450, { knowledge: 3, pleasure: 3, growup: 3, family: 2.2, romance: 2, fortune: 2, popularity: 2 }, p => p.me ? selfDear(p).slice(0, 2).filter(k => p.me.h[k] > 2) : []],
  ['club', () => 'Get into a club', '🎫', 1500, { popularity: 3, growup: 2, knowledge: 2, pleasure: 2 }, p => p.me && !Object.keys(p.me.c).length && p.me.h[selfDear(p)[0]] > 3 ? [null] : []],
  ['wincon', () => 'Win a club contest', '🏅', 2200, { popularity: 3, fortune: 3, knowledge: 2, growup: 2 }, p => p.me && Object.keys(p.me.c).length ? [null] : []],
  ['quirk', q => `Find out what is odd about ${q}`, '🕵️', 700, { popularity: 2.4, knowledge: 2.4, romance: 1.5 }, p => p.me ? names(others(p, q => !q.hh && selfCurious(p, q))) : []],
);
