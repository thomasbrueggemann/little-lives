/* ============================================================
   What one feels like today. decide() asks whim() about everything that
   is done for pleasure: the hour, the season, the mood,
   who else is at home, what one has had enough of, and what nobody has
   touched for days. Talk, needs and chores are left alone.
   Saved: p.sat (minutes lately, per activity), G.wh (the same for the
   household), G.wu (day a kind of thing was last used).
   ============================================================ */
const WHIMKIND = { tv: 'screen', game: 'screen', chat: 'screen', read: 'words', paint: 'art', piano: 'music', guitar: 'music', chess: 'games', stargaze: 'science', toys: 'games', pinball: 'games', soak: 'comfort', fish: 'nature', ducks: 'nature', swing: 'sport', ride: 'sport', tinker: 'tinker', sit: 'comfort', admire: 'art', dance: 'music', workout: 'sport', train: 'sport', speech: 'words', drink: 'cook', fishfood: 'nature', studycook: 'science', studymech: 'science', studyclean: 'science', kite: 'nature', cycle: 'sport', hide: 'sport', crayons: 'art', photo: 'art', letter: 'words', jam: 'music', gig: 'music', busker: 'music', cuddly: 'comfort', cuppa: 'comfort', swim: 'sport', poolplay: 'sport', poolfloat: 'comfort', poolsit: 'comfort', pooldive: 'sport', poolbomb: 'sport', poolring: 'comfort', poolair: 'comfort', poolskate: 'sport', coffee: 'comfort' };
for (const T of [PLAYG, PLAYS]) for (const k in T) WHIMKIND[k] ||= T[k].hob || 'comfort';
const WHIMOUT = new Set(['swing', 'fish', 'ducks', 'kite', 'cycle', 'swim', 'poolplay', 'poolfloat', 'poolsit', 'pooldive', 'poolbomb', 'poolring', 'poolair', ...[PLAYG, PLAYS].flatMap(T => Object.keys(T).filter(k => T[k].out))]);
const WHIMKINDS = ['sport', 'music', 'art', 'words', 'games', 'tinker', 'science', 'nature', 'screen', 'cook', 'style', 'collect', 'comfort'];
const whimHash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/** the hour, the season, the mood and the company, kept for half an hour of game time */
function whimNow(p) {
  const T = Math.floor(G.t / 30); if (p._wn?.T === T) return p._wn;
  const h = hour(), f = {}; for (const k of WHIMKINDS) f[k] = 1;
  if (h >= 5 && h < 11) { f.sport = 1.4; f.screen = .65; f.music = .75; f.games = .8; f.comfort = 1.15; }
  else if (h >= 11 && h < 17) { f.sport = 1.2; f.nature = 1.3; f.art = 1.15; f.tinker = 1.15; }
  else if (h >= 17 && h < 22) { f.games = 1.3; f.screen = 1.2; f.music = 1.15; f.sport = .8; f.cook = 1.15; }
  else { f.words = 1.6; f.screen = 1.1; f.music = .3; f.sport = .4; f.tinker = .6; f.games = .8; }
  const m = p._mood || 0; if (m < -15) { f.comfort *= 1.5; f.screen *= 1.2; f.games *= .7; f.sport *= p.pers.active > 6 ? 1.5 : .6; } else if (m > 40) { f.sport *= 1.2; f.music *= 1.25; f.art *= 1.1; f.comfort *= .8; }
  let n = 0; for (const q of G.people) if (q !== p && q.hh && !q.away && !asleep(q)) n++;
  const bad = typeof raining !== 'undefined' && raining(), win = isWinter(), hardy = whimHardy(p);
  return p._wn = { T, f, company: n, out: (bad ? .3 : 1) * (win ? (hardy ? 1 : .45) : G.opts.season === 'summer' ? 1.4 : 1), in: win || bad ? 1.15 : 1 };
}
/** the ones who swim in any weather and tell everybody about it */
const whimHardy = p => p.pers.active >= 8 || p.pers.active >= 6 && whimHash(p.first) % 3 === 0;
/** how much p feels like doing k with o right now: a factor on what decide() came up with */
function whim(p, k, o) {
  let d = WHIMKIND[k]; if (!d || !p.hh) return 1; if (k === 'train' && o.type !== 'punchbag') return 1;
  const N = whimNow(p); let f = N.f[d] * (WHIMOUT.has(k) ? N.out : N.in); // who somebody is: bent() in 6n-self
  const G1 = PLAYG[k]; if (G1) f *= N.company ? 1 + Math.min(3, N.company) * .12 : .6;
  // enough is enough: what one had today or yesterday, and what the whole house has been at
  const s = p.sat?.[k]; if (s > 15) f /= 1 + Math.pow((s - 15) / 75, 1.4);
  const H = G.wh; if (H?.n > 240) { const sh = (H[k] || 0) / H.n; if (sh > .06) f /= 1 + (sh - .06) * 40; }
  // what has not been touched for days draws the eye
  const u = day() - (G.wu?.[o.type] ?? -3); if (u > 1) f *= 1 + Math.min(u - 1, 5) * .45;
  return clamp(f, .08, 5);
}
/* what animals, hobbies and the garden put on the list (petWill, ownWill) is capped like everything else */
const WHIMMORE = /^(pet|my|outdo):/;
function whimCap(p, c) {
  if (!p.hh) return; const H = G.wh;
  for (const e of c) { const k = e[1]?.key; if (!k || !WHIMMORE.test(k)) continue; const s = p.sat?.[k]; if (s > 15) e[0] /= 1 + Math.pow((s - 15) / 75, 1.4); if (H?.n > 240) { const sh = (H[k] || 0) / H.n; if (sh > .06) e[0] /= 1 + (sh - .06) * 40; } }
}
/** of the things that are about as tempting, one: needs pick among the best three, pleasures from a wider handful */
function whimPick(c) {
  const t = c[0];
  if (!WHIMKIND[t[2]]) { const l = []; for (let i = 0; i < 3 && c[i] && c[i][0] > t[0] * .72; i++) l.push(c[i]); return pick(l); }
  let sum = 0, n = 0; while (n < 9 && c[n] && c[n][0] > t[0] * .3) sum += c[n][0] * c[n++][0];
  let r = rnd() * sum; for (let i = 0; i < n; i++) if ((r -= c[i][0] * c[i][0]) <= 0) return c[i]; return t;
}
/* what one is good at, lives from, loves or wishes for comes round every day or two, and what stands about
   unused is remembered by somebody. Without this it is one choice among forty and hardly ever the one taken */
const CALL = { art: ['paint', 'pottery', 'crayons', 'numbers'], music: ['piano', 'guitar'], sport: ['train', 'workout', 'hoop', 'swim', 'poolplay', 'pooldive', 'my:jog'], cook: ['whisk', 'meal', 'dinner'], words: ['read', 'typewrite'], nature: ['water', 'pickveg', 'fish'], games: ['chess', 'pinball'], science: ['stargaze'], tinker: ['tinker', 'shipkit'] };
const CALLOF = {}; for (const h in CALL) for (const k of CALL[h]) CALLOF[k] = h;
const CALLJOB = { art: 'art', music: 'music', radio: 'music', culinary: 'cook', athletics: 'sport', science: 'science' };
function callings(p) {
  const s = new Set(Object.keys(CALL).filter(h => hobbyLv(p, h) >= 4).sort((a, b) => hobbyLv(p, b) - hobbyLv(p, a)).slice(0, 2)), S = p.skills;
  if (CALLJOB[p.job?.t]) s.add(CALLJOB[p.job.t]);
  if (S.creativity >= 5) s.add(hobbyLv(p, 'music') > hobbyLv(p, 'art') ? 'music' : 'art'); if (S.cooking >= 5) s.add('cook'); if (S.body >= 5) s.add('sport');
  for (const w of p.wants || []) if (w.k.startsWith('do:') && CALLOF[w.k.slice(3)]) s.add(CALLOF[w.k.slice(3)]);
  return s;
}
/** an entry of decide()'s list that is overdue, or null */
function whimDue(p, c) {
  const n = p.needs, h = hour(); if (!p.hh || little(p) || G.out || G.event || h < 7 || h > 23 || Math.min(n.hunger, n.bladder, n.energy, n.hygiene) < -10 || bedtime(p)) return null;
  const D = day(), U = G.wu || {}, type = e => e[3]?.type, key = e => e[2] || e[1]?.key;
  // the longest untouched thing first, so that the guitar gets its turn beside the piano
  const oldest = l => l.sort((a, b) => (U[type(a)] ?? -3) - (U[type(b)] ?? -3) || b[0] - a[0])[0];
  for (const k of callings(p)) {
    const gap = D - (p.cl?.[k] ?? D - 2); if (gap < 1 || !chance(gap > 1 ? .6 : .2)) continue;
    const l = c.filter(e => CALLOF[key(e)] === k); if (l.length) return oldest(l);
  }
  if (chance(.07)) { const l = c.filter(e => type(e) && WHIMKIND[key(e)] && D - (U[type(e)] ?? -3) > 3); if (l.length) return oldest(l); }
  return null;
}
buildHook('everyMinute', g => {
  g(); if (!L || G.out) return; const H = G.wh ||= { n: 0 }, U = G.wu ||= {}, D = day();
  for (const p of G.people) {
    if (!p.hh || p.away) continue; const a = p._cur?.a, k = a?.key; if (CALLOF[k] && !asleep(p)) (p.cl ||= {})[CALLOF[k]] = D; if (!k || !WHIMKIND[k] && !WHIMMORE.test(k) || asleep(p)) continue;
    if (a.o) U[a.o.type] = D; const S = p.sat ||= {}; S[k] = (S[k] || 0) + 1; H[k] = (H[k] || 0) + 1; H.n++;
  }
});
/** a night's sleep takes most of it away */
buildHook('hourly', (g, h) => {
  g(h); if (h !== 4 || !G.wh) return;
  for (const p of G.people) if (p.sat) for (const k in p.sat) if ((p.sat[k] = Math.round(p.sat[k] * .45)) < 8) delete p.sat[k];
  for (const k in G.wh) if ((G.wh[k] = Math.round(G.wh[k] * .65)) < 4 && k !== 'n') delete G.wh[k];
});
HF.wh = HF.wu = null;
/* things that nobody reached for get a reason of their own */
TASTE.train = p => p.pers.active * .55 - 1 + (p._mood < -10 ? 2 : 0);
TASTE.workout ||= p => p.pers.active * .45 - 1.2;
