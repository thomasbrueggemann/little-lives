/* ============================================================
   The wardrobe: clothes for every occasion, people who change by
   themselves, taste, and what new things cost.
   In a person:  look            what they wear every day, face and hair included
                 fits[occasion]  what they chose for it; whoever has not chosen gets something fitting that always stays the same
                 fit {k, t, by}  dressed for k until minute t (by = the player said so)
                 sty [loves, cannot stand], sd a number that decides what fits
   G.closets[home] lists what the household has bought. Everything in BASIC is free.
   For other teams: dress(p, occasion, minutes), occasion = a key of OCCASIONS or null for everyday
   ============================================================ */
const OCCASIONS = { day: ['Everyday', '👕'], out: ['Going out', '✨'], formal: ['Formal', '🎩'], work: ['Work', '💼'], sport: ['Sport', '🎾'], sleep: ['Sleep', '🌙'], bath: ['Bathrobe', '🛁'], swim: ['Swimming', '🩱'], winter: ['Winter', '🧣'] };
const FITPARTS = ['top', 'topc', 'topc2', 'topd', 'bottom', 'botc', 'botd', 'botc2', 'shoes', 'shoe', 'hat', 'hatc', 'hatc2', 'hatd', 'neck', 'neckc', 'neckc2', 'neckd', 'over', 'overc', 'overc2', 'overd', 'outfit'];
const STYLES = ['plain', 'smart', 'sporty', 'cosy', 'colourful', 'dark', 'romantic', 'odd'], STYLE_IC = { plain: '🥚', smart: '👔', sporty: '👟', cosy: '🧶', colourful: '🌈', dark: '🕶️', romantic: '🌷', odd: '🦆' };
/** colours that suit a taste: for the upper half, for the lower half */
const TINTS = { plain: [[10, 5, 9, 15, 6], [6, 12, 10]], smart: [[12, 10, 9, 13, 11], [11, 12, 10]], sporty: [[0, 5, 2, 3, 11], [11, 6, 10]], cosy: [[1, 13, 14, 15, 24, 18], [24, 14, 6]], colourful: [[0, 1, 2, 3, 7, 8, 4], [6, 4, 11]], dark: [[11, 13, 23, 7], [11, 12]], romantic: [[8, 17, 25, 9, 16], [15, 9, 12]], odd: [[7, 14, 2, 1, 16], [13, 3, 7]] };
const ageKey = a => ({ baby: 'b', toddler: 'b', child: 'c', teen: 't' }[a] || 'g');
const seedOf = p => p.sd ?? p.id ?? 3, fitDice = (p, k) => { let i = 0; const s = seedOf(p) * 5.31 + k.length * 1.7 + k.charCodeAt(1) * .31; return l => l[Math.floor(hash1(s + ++i * 2.9) * .9999 * l.length)]; };
/** [what p loves to wear, what p cannot stand] */
const styOf = p => { if (p.sty) return p.sty; const s = seedOf(p), a = Math.floor(hash1(s * 1.7 + 4) * 7.99), b = Math.floor(hash1(s * 2.3 + 9) * 6.99); return [STYLES[a], STYLES[(a + 1 + b) % 8]]; };
const styleOf = n => TOPS2[n]?.s ?? BOTTOMS2[n]?.s ?? STYLED[n] ?? '';
/** how well this suits p's taste, −2 to 2 */
function fitScore(p, l) { const [a, b] = styOf(p), s = [styleOf(l.top), isDress(l) ? '' : styleOf(l.bottom), l.topd > 1 && 'colourful'].join(' '), n = k => Math.min(2, s.split(k).length - 1); return clamp(n(a) - n(b), -2, 2); }
const forAge = (n, a) => (TOPS2[n]?.a ?? BOTTOMS2[n]?.a ?? 'bctg').includes(ageKey(a));

/* ---------- what fits an occasion ----------
   Written as top/bottom/shoes/neck/hat/over, each with colours behind colons: name:colour:second colour:pattern */
const WEARS = {
  outf: ['blouse/pencil skirt:11/heels', 'cocktail dress//heels/pendant', 'off-shoulder top/slim jeans:12/heels', 'jumpsuit//heels/pendant', 'wrap dress//ballerinas', 'leather jacket:11/slim jeans:11/boots:11', 'shirt dress//ballerinas', 'crop top/flared jeans:12/heels', 'blazer/wide trousers/heels', 'long dress//sandals', 'tunic/corduroys/boots', 'knit dress//boots:24'],
  outm: ['shirt/chinos/brogues:24', 'blazer:12:9/jeans:12/smart:24', 'leather jacket:11:9/slim jeans:11/boots:11', 'waistcoat:9:13/chinos:24/brogues:24', 'turtleneck/suit trousers:11/smart', 'bomber/cargo trousers:14/high-tops', 'polo/chinos:15/sneakers:9', 'cardigan:24:9/corduroys:14/brogues:24', 'shirt:::14/flared jeans:12/boots:24', 'long sleeve/jeans:6/high-tops:0'],
  outcf: ['party dress//ballerinas//bow', 'pinafore//ballerinas', 'long dress//sandals', 'sweater/pleated skirt/ballerinas'], outcm: ['shirt/chinos/smart/bow tie:0', 'cardigan/chinos:12/smart', 'polo/corduroys/sneakers'],
  formalf: ['evening gown//heels/pearls', 'cocktail dress:11//heels/pearls', 'long dress//heels/pendant', 'tuxedo:11:9/suit trousers:11/heels'], formalm: ['tuxedo:11:9/suit trousers:11/smart:11', 'suit:12:13/suit trousers:12/smart:11', 'waistcoat:9:10/suit trousers:11/brogues:11/necktie:13', 'tuxedo:12:9/suit trousers:12/smart:11', 'tuxedo:11:9/kilt:13/brogues:11'], formalcf: ['party dress//ballerinas', 'party dress:9//ballerinas//flower crown'], formalcm: ['shirt:9/suit trousers:11/smart/bow tie:13', 'waistcoat:9:12/suit trousers:12/smart/bow tie:0'],
  sleepf: ['pyjama top=', 'pyjama top=', 'nightdress//', 'sleep suit//slippers', 'camisole/pyjama trousers/'], sleepm: ['pyjama top=', 'pyjama top=', 'tee/boxers:9:::1/', 'tank/pyjama trousers/', 'sleep suit//slippers'], sleepb: ['sleep suit//', 'pyjama top='],
  bathf: ['bathrobe//slippers', 'towel//barefoot'], bathm: ['bathrobe//slippers', 'towel//barefoot', 'bathrobe//slippers'],
  sportf: ['sports top/leggings:11/sneakers', 'sports top/cycling shorts:11/sneakers//sweatband', 'track top/leggings:12/sneakers', 'tank/football shorts/sneakers', 'tee/joggers:10/sneakers//sweatband'], sportm: ['football shirt/football shorts:9/sneakers', 'tank/shorts:11/sneakers//sweatband', 'track top/joggers=/sneakers', 'tee/cycling shorts:11/sneakers', 'hoodie:10/joggers:10/sneakers'], sportb: ['football shirt/football shorts:9/sneakers', 'track top/joggers=/sneakers'],
  coat: ['jacket', 'hoodie', 'puffer jacket', 'duffle coat', 'long coat', 'bomber', 'puffer jacket', 'trench coat'],
};
/** uniforms by career; the last one that the level reaches counts. Unknown careers go in shirt and tie */
const WORKFIT = {
  culinary: { 0: 'tee:9/trousers:11/sneakers:11//cap:11/apron:9', 2: 'chef jacket:9:11/trousers:10/sneakers:11//chef hat:9' },
  medicine: { 0: 'scrubs:4/trousers:4/sneakers:9', 2: 'scrubs:5/trousers:5/sneakers:9/stethoscope:11', 3: 'lab coat:9:5/trousers:10/smart:11/stethoscope:11' },
  business: { 0: 'shirt:9/chinos:11/smart:11/necktie:0', 2: 'suit:10:12/suit trousers:10/smart:11', 4: 'suit:11:13/suit trousers:11/smart:11', 6: 'waistcoat:9:11/suit trousers:11/brogues:11/necktie:7/top hat:11' },
  art: { 0: 'overall:9/joggers/sneakers:9//cap:0', 2: 'smock:5/slim jeans:11/sneakers:9//beret:11', 5: 'turtleneck:11/wide trousers:11/smart:11/scarf:0/beret:0' },
  athletics: { 0: 'sleep suit:1//high-tops:1//cat ears:1', 1: 'football shirt:0:9/football shorts:9/sneakers:9', 3: 'football shirt:5:9:1/football shorts:9/sneakers:9//sweatband:9', 5: 'track top:12:9/joggers:12/sneakers:9/medal:0' },
  science: { 0: 'overall:9//sneakers:9//shower cap:5', 1: 'lab coat:9:5/trousers:10/sneakers:9', 4: 'lab coat:9:13/suit trousers:24/smart:24/necktie:3', 6: 'lab coat:9:7/trousers:11/wellies:2/bow tie:0' },
  order: { 0: 'uniform shirt:5/trousers:12/smart:11//peaked cap:12/safety vest:2', 2: 'uniform shirt:12/trousers:12/boots:11/necktie:11/peaked cap:12:9', 3: 'trench coat:15:9/trousers:24/brogues:24/necktie:13/fedora:24:11', 4: 'uniform shirt:9/trousers:12/smart:11/necktie:12/peaked cap:12:2' },
  politics: { 0: 'shirt:9/chinos:12/smart:11/badge:0', 2: 'suit:12:0/suit trousers:12/smart:11', 5: 'suit:12:9/suit trousers:12/smart:11///sash:13:2' },
  music: { 0: 'tee:11:9:4/slim jeans:11/high-tops:0', 2: 'leather jacket:11:9/slim jeans:11/boots:11', 5: 'leather jacket:0:11/leather trousers:11/boots:11/pendant/fedora:11:0' },
  mischief: { 0: 'hoodie:11/joggers:11/sneakers:11//beanie:11', 3: 'turtleneck:11/slim jeans:11/sneakers:11//flat cap:11', 6: 'long coat:11:13/trousers:11/smart:11//top hat:11' },
};
const FROCKS = { business: ['pencil skirt', 'heels'], politics: ['pencil skirt', 'heels'] };
/** reads one line of the tables above into parts of a look */
function wearSpec(s, p, D = fitDice(p, s)) {
  const same = s.includes('='), [t, b = '', sh = '', n = '', h = '', o = ''] = s.replace('=', '').split('/').map(x => x.split(':')), num = (v, d) => v === undefined || v === '' ? d : +v, T = TINTS[styOf(p)[0]], tc = num(t[1], D(T[0])), l = { top: t[0], topc: tc, topc2: num(t[2], tc === 9 ? D([13, 6, 11]) : 9), topd: num(t[3], 0), bottom: b[0] || 'trousers', botc: num(b[1], D(T[1])), botd: num(b[4], 0), shoes: Math.max(0, SHOES.indexOf(sh[0] || 'barefoot')), shoe: num(sh[1], D([11, 9, 24])) };
  if (s.startsWith('bathrobe')) l.bottom = 'boxers'; if (s.startsWith('pyjama')) { l.bottom = 'pyjama trousers'; l.botc = l.topc; l.topd = l.botd = D([0, 1, 1, 2, 6, 13, 14, 11]); l.botc2 = l.topc2; } else if (same) l.botc = l.topc;
  if (n?.[0]) { l.neck = Math.max(0, NECKS.indexOf(n[0])); l.neckc = num(n[1], D([0, 13, 5])); l.neckc2 = num(n[2], 9); } if (h?.[0]) { l.hat = h[0]; l.hatc = num(h[1], D(T[0])); l.hatc2 = num(h[2], 9); } if (o?.[0]) { l.over = OVERS.indexOf(o[0]); l.overc = num(o[1], 9); l.overc2 = num(o[2], 2); } return l;
}
/** what p wears for an occasion as long as nobody has chosen something */
function fitDefault(p, k) {
  const f = p.g === 'f', a = ageKey(p.age), D = fitDice(p, k), l = p.look, kid = a === 'b' || a === 'c', from = n => { const L2 = (WEARS[n] || WEARS[n + (f ? 'f' : 'm')]).filter(s => forAge(s.split(/[/:=]/)[0], p.age)), w = L2.map(s => [fitScore(p, wearSpec(s, p)) + hash1(seedOf(p) + s.length * 3.1 + n.length) * 1.6 - (s.includes('kilt') ? 1.4 : 0), s]).sort((x, y) => y[0] - x[0]); return wearSpec(w[0]?.[1] || 'tee/jeans/sneakers', p); };
  if (k === 'out') return from(kid ? 'outc' + (f ? 'f' : 'm') : 'out'); if (k === 'formal') { if (!kid && weds(p)) return f ? { ...wearSpec('wedding dress:9//heels:9/pearls/veil:9', p) } : wearSpec('tuxedo:11:9/suit trousers:11/smart:11', p); return from(kid ? 'formalc' + (f ? 'f' : 'm') : 'formal'); }
  if (k === 'sleep') { const o = from(a === 'b' ? 'sleepb' : 'sleep'); if (p.age === 'elder' && D([0, 1, 1])) Object.assign(o, { hat: 'night cap', hatc: o.topc, hatc2: 9 }); return o; }
  if (k === 'bath') return from('bath'); if (k === 'sport') return from(a === 'b' ? 'sportb' : 'sport');
  if (k === 'swim') { const c = D([4, 0, 5, 12, 2, 13]); return { top: 'swimsuit', bottom: 'shorts', topc: c, topc2: 9, botc: c, topd: D([0, 1, 6, 0, 20]), outfit: 'swim' }; }
  if (k === 'winter') {
    const w = warmLook(l), o = {}; for (const q of FITPARTS) if (w[q] !== undefined) o[q] = w[q]; if (p.sd === undefined) return o; const c = D(WEARS.coat); if (forAge(c, p.age) && l.top !== 'suit') { o.top = c; o.topc = D(TINTS[styOf(p)[0]][0]); o.topd = 0; o.topc2 = 9; }
    if (!o.hat) { o.hat = D(['beanie', 'bobble hat', 0, 0, 'beanie']); o.hatc = D([0, 2, 5, 13, 11]); o.hatc2 = 9; } if (!o.neck) { o.neck = D([1, 0, 1]); o.neckc = D([0, 3, 13, 2, 5]); } return o;
  }
  if (k === 'work' && p.job) { const W = WORKFIT[p.job.t]; let s = 'shirt:9/chinos:11/smart:11/necktie:0'; for (const n in W) if (p.job.level >= +n) s = W[n]; const o = wearSpec(s, p), F2 = FROCKS[p.job.t]; if (F2 && f && D([0, 1])) { o.bottom = F2[0]; o.shoes = SHOES.indexOf(F2[1]); if (o.neck === 7) o.neck = 0; } return o; }
  const o = {}; for (const q of FITPARTS) if (l[q] !== undefined) o[q] = l[q]; return o;
}
const bareLook = l => { const o = { ...l }; for (const k of FITPARTS) delete o[k]; return { ...o, shoe: l.shoe }; };
/** the whole look of p for an occasion */
function fitLook(p, k) {
  if (p._try && k === 'try') return { ...bareLook(p.look), topd: 0, topc2: 9, ...p._try }; if (!k || k === 'day') return p.look; const o = p.fits?.[k] || fitDefault(p, k), l = { ...bareLook(p.look), topd: 0, topc2: 9, ...o };
  if (k === 'sleep' || k === 'swim' || k === 'bath') { l.glasses = 0; l.ear = 0; if (k !== 'swim') l.make = 0; } return l;
}
/** are they the two who get married today */
const weds = p => G?.event?.k === 'wedding' && (G.event.host === p.id || partnerOf(p)?.id === G.event.host) || p._cur?.a.key === 'soc:marry';

/* ---------- when people change ---------- */
/** p puts on what belongs to an occasion, for so many minutes (by: the player asked for it) */
function dress(p, k, mins = 90, by) { p.fit = k && k !== 'day' ? { k, t: G.t + mins, ...(by && { by: 1 }) } : by ? { k: 'day', t: G.t + mins, by: 1 } : null; }
const SPORTY = { workout: 1, train: 1, climb: 1, yoga: 1, skate: 1, gym: 1 };
/** what p has to wear at this moment, looked at in every picture */
function fitNow(p, bed) {
  if (p.age === 'baby' || p.ghost) return null; const s = p._pose, cold = wrapUp(p); if (s === 'shower' || s === 'bath' || s === 'soak') return 'swim'; if (bed) return 'sleep'; if (p._try) return 'try'; if (p.svc) return cold ? 'winter' : null;
  let k = p.fit && G.t < p.fit.t ? p.fit.k : null; if (p.age === 'toddler' && !{ sleep: 1, swim: 1, bath: 1 }[k]) k = null; if (cold && k !== 'swim' && k !== 'bath') return 'winter'; return k === 'day' ? null : k;
}
/** every minute: what the day asks for. Whoever lives in the house dresses up for its parties as well */
function fitRules(p) {
  if (p.fa !== p.age) { if (p.fa) { delete p.fits; p.fit = null; if (p.age === 'toddler') takesAfter(p); growOld(p); } p.fa = p.age; } // everything is too small
  if (p.age === 'baby' || p.ghost || p.svc || !p.away && !p._r) return; const a = p.away, key = p._cur?.a.key, s = p._pose, neat = p.pers.neat, lazy = 10 - neat, h = hour(), E = G.event, h1 = hash1(seedOf(p) + day()), by = p.fit?.by && G.t < p.fit.t;
  if (a) { if (a.k === 'work' && a.until && p.job) { if (by && { sleep: 1, swim: 1, bath: 1 }[p.fit.k]) oddAtWork(p); if (!by || a.until > p.fit.t) p.fit = { k: 'work', t: a.until + 12 + h1 * 60 + lazy * 6 }; } return; }
  if (key === 'sleep' || key === 'cribsleep') { if (s === 'sleep') p.fit = { k: 'sleep', t: G.t + (little(p) ? 40 : neat > 7 ? 8 + h1 * 10 : neat < 3 ? 60 + h1 * 170 : 20 + h1 * 60) }; return; }
  if (s === 'shower' || s === 'bath') { p.fit = G.out ? null : { k: 'bath', t: G.t + 9 + h1 * 6 + lazy }; return; } if (s === 'soak') { p.fit = { k: isWinter() ? 'bath' : 'swim', t: G.t + 9 }; return; }
  if (little(p)) return; if (SPORTY[key] && s !== 'walk' && s !== 'idle') { if (!by) p.fit = { k: 'sport', t: G.t + 10 + lazy * 3 + h1 * 12 }; return; }
  const wet = p.fit && G.t < p.fit.t && { bath: 1, swim: 1 }[p.fit.k]; if (key === 'soc:marry') { p.fit = { k: 'formal', t: G.t + 240 }; const q = partnerOf(p); if (q && !q.away) q.fit = { k: 'formal', t: G.t + 240 }; return; } if (wet || by) return;
  if (E && (p.id === E.host || E.ids.includes(p.id) || p.hh && !G.out && !little(p) && { wedding: 1, party: 1, birthday: 1 }[E.k])) { const k = E.k === 'wedding' ? 'formal' : E.k === 'date' || E.k === 'party' && (h > 16 || p.pers.outgoing > 6) || E.k === 'birthday' && p.pers.outgoing > 4 ? 'out' : null; if (k) { p.fit = { k, t: G.t + 20 + h1 * 50 }; return; } }
  if (G.out?.pl === 'club' && p.hh) { p.fit = { k: 'out', t: G.t + 30 }; return; }
  if (p.hh && !G.out && p.job && workday(p) && p.jDay !== day() && h > jobH(p)[0] - 1.1 && h < jobH(p)[0] + 1) { p.fit = { k: 'work', t: G.t + 100 }; return; }
  if (p.hh && !G.out && p.fit?.k === 'sleep' && schoolAge(p) && dueSoon(p)) p.fit = null;
  if (p.hh && !G.out && !E && !p.fit && !dueSoon(p) && (styOf(p)[0] === 'cosy' || neat < 3) && h1 > .4 && bedtime(p) && p.needs.energy < 40) p.fit = { k: 'sleep', t: G.t + 120 }; // pyjamas are also evening dress
  if (p.fit && G.t >= p.fit.t) p.fit = null;
}
/** the player sent somebody to work in pyjamas */
function oddAtWork(p) { if (p.oddW === day()) return; p.oddW = day(); const k = p.fit.k, fun = p.pers.playful > 5; p.job.perf = clamp(p.job.perf + (fun ? 4 : -8), -100, 120); remember(p, OCCASIONS[k][1], k === 'sleep' ? 'Went to work in pyjamas' : k === 'swim' ? 'Went to work in a swimsuit' : 'Went to work in a bathrobe', fun); note(k === 'sleep' ? `${p.first} went to work in pyjamas. Two colleagues asked where one can buy them` : `${p.first} went to work dressed for the bathroom. The boss has decided not to have seen it`, OCCASIONS[k][1], p, !fun); }
/** two people, one dress */
function sameClothes() {
  const E = G.event; if (!E && !G.out || (G.twin ?? -99) > day() - 5) return; const l = present().filter(p => big(p) && !p.svc && !p.ghost && p._r?.look1); for (const p of l) for (const q of l) { if (p.id >= q.id || !p.hh && !q.hh || dist(p, q) > 5) continue; const a = p._r.look1, b = q._r.look1; if (a.top !== b.top || a.topc !== b.topc || a.topd !== b.topd || !TOPS2[a.top] || p.fit?.k === 'work') continue;
    G.twin = day(); const fun = p.pers.playful + q.pers.playful > 11; for (const [x, y] of [[p, q], [q, p]]) { grimace(x, fun ? 'joy' : 'disgust', 4); bubble(x, fun ? '👯' : '😤'); changeRel(x, y, fun ? 6 : -3, 0); } remember(p, '👯', `Wore the same as ${q.first}`, fun); remember(q, '👯', `Wore the same as ${p.first}`, fun); note(fun ? `${p.first} and ${q.first} are wearing the same thing. They have decided to be twins today` : `${p.first} and ${q.first} are wearing the same thing. Each of them was first`, '👯', p); return; }
}
{
  const t0 = tick, mo = mood; let last = -1; tick = dt => { t0(dt); if (!G) return; const m = Math.floor(G.t); if (m === last) return; last = m; for (const p of G.people) fitRules(p); if (m % 7 === 0) sameClothes(); if (m % 1440 === 300) G.people.forEach(growOld); };
  mood = p => { const v = mo(p); return p._chic ? clamp(v + p._chic) : v; };
}

/* ---------- the tailor ----------
   A new outfit is sewn while the game goes on, one piece per picture; when it is ready, its owner turns round once and has it on. */
let tailorT = -1;
function sewn(p, k, now) {
  if (now || !p._r?.tt) return buildRig(fitLook(p, k), p.age, p.g); if (p._sew?.k !== k || p._sew.w !== p._try) p._sew = { k, w: p._try, l: fitLook(p, k) }; if (tailorT === frameNo) return null; tailorT = frameNo; const n = needle = { n: 1 };
  try { return buildRig(p._sew.l, p.age, p.g); } catch (e) { if (e !== n) throw e; return null; } finally { needle = null; }
}
function wearRig(p, r, k, l) {
  const o = p._r; p._wear = k; p._r = r; r.look1 = l; for (const q of ['elder', 'phase', 'cur', 'y', 'lay', 'tt', 'fNow', 'spin']) r[q] = o[q]; if (o.propName) setProp(r, o.propName); dropRig(o); peopleG.add(r.g); p._sew = null; p._chic = big(p) && k !== 'try' ? fitScore(p, l) * 2 : 0;
}
const RESTFACE = { low: [.5, 0, 0, .12, 0], high: [.1, 0, .12, 0, .08] }, FACE_AT = { cry: 'sorrow', shy: 'shyness', flirt: 'love', argue: 'anger', kneel: 'love', tired: 'weary' };
/** called for everybody in every picture */
function changeFor(p, bed) {
  const k = fitNow(p, bed), T = p._turn, now = performance.now(), r0 = p._r; if (!r0.look1) { r0.look1 = p.look; if (p._chic === undefined) p._chic = big(p) ? fitScore(p, p.look) * 2 : 0; } r0.look2 = p._fcT > now ? p._fc : FACE_AT[p._pose]; r0.rest = p._mood < -25 ? RESTFACE.low : p._mood > 70 ? RESTFACE.high : null; if (T) { const u = (now - T.t) / T.d; if (u > .45 && T.r) { wearRig(p, T.r, T.k, T.l); T.r = null; puff(p, T.l); } p._r.spin = u < 1 ? { a: u * u * (3 - 2 * u) * Math.PI * 2, u } : null; if (u >= 1) p._turn = null; return; }
  if (k === (p._wear || null) && !(k === 'try' && p._try !== p._r.tried) && !p._r.worn) return; const hid = bed || k === 'swim' || p._r.worn || !p._r.tt || p._pose === 'sleep', r = sewn(p, k, !p._r.tt || mode !== 'live'); if (!r) return; const l = p._sew?.l || fitLook(p, k); r.tried = p._try;
  if (hid || p._on || p._pose !== 'idle' && p._pose !== 'model' && p._pose !== 'cook' && p._pose !== 'talk' || calm.matches) { const was = p._r.tt; wearRig(p, r, k, l); if (was && !hid) puff(p, l); return; }
  p._turn = { r, k, l, t: now, d: 850 / clamp(speed || 1, 1, 2.5) };
}
function puff(p, l) { if (p.away || !speed) return; const c = [CLOTH[l.topc], CLOTH[isDress(l) ? l.topc : l.botc], '#fffaf0']; burst(p.x, .9 * (p._r.P?.q || 1), p.z, 14, c, { v: .9, up: .7, g: 1.6, size: .05, life: .7 }); snd('swish', p); }
POSE.twirl = (T, t, r) => { const u = r.spin?.u ?? .5, k = Math.sin(u * Math.PI); T.armL[2] = .5 + k * .5; T.armR[2] = -.5 - k * .5; T.foreL[0] = T.foreR[0] = -.7 * k; T.root[2] = .05 * Math.sin(u * 6.3); T.head[0] = -.12 * k; T.legL[0] = -.18 * k; T.shinL[0] = .5 * k; };
{ const a0 = animate; animate = (r, name, t, dt, y) => { const s = r.spin; if (s) { r.g.rotation.y += s.a; if (POSE[name] && (name === 'idle' || name === 'model' || name === 'cook' || name === 'talk')) name = 'twirl'; } a0(r, name, t, dt, y); }; }
{ const b0 = bubble; bubble = (p, ic, th) => { b0(p, ic, th); if (p && FACE_OF[ic]) grimace(p, FACE_OF[ic]); }; }

/* ---------- shopping ---------- */
const SHOEP = [0, 0, 0, 0, 35, 60, 30, 8, 12, 25, 45, 70];
const priceOf = (k, v) => k === 'top' ? TOPS2[v]?.p || 0 : k === 'bottom' ? BOTTOMS2[v]?.p || 0 : k === 'hat' ? HATS[v]?.p || 0 : k === 'shoes' ? SHOEP[v] || 0 : k === 'neck' ? PRICES.neck[v] || 0 : k === 'over' ? PRICES.over[v] || 0 : 0;
const WARES = ['top', 'bottom', 'shoes', 'hat', 'neck', 'over'], wareId = (k, v) => k[0] + (k === 'hat' ? typeof v === 'number' ? HATK[v] : v : v);
/** everything that hangs in the wardrobes of this house */
function closet() { const l = new Set(G.closets?.[G.home] || []); for (const p of fam()) for (const f of [p.look, ...Object.values(p.fits || {}), ...Object.keys(OCCASIONS).slice(1).map(k => fitDefault(p, k))]) for (const k of WARES) if (f[k]) l.add(wareId(k, f[k])); return l; }
function buyWares(l) { const c = G.closets || (G.closets = {}), m = c[G.home] || (c[G.home] = []); for (const i of l) if (!m.includes(i)) m.push(i); }
/** something new that suits p's taste */
function newWear(p) {
  const f = p.g === 'f', D = l => pick(l), s = styOf(p)[chance(.72) ? 0 : 1], ok = T => Object.keys(T).filter(n => !T[n].hid && T[n].p && forAge(n, p.age) && !(T[n].f === 1 && !f) && !T[n].occ && !/pyjama|night|sleep suit|robe|chef|scrubs|uniform|lab coat|safety|overall|boxers|wetsuit/.test(n)), like = l => { const m = l.filter(n => styleOf(n).includes(s)); return m.length > 1 ? m : l; };
  const t = D(like(ok(TOPS2))), T = TINTS[s], one = isDress({ top: t }), hats = HATK.filter(n => HATS[n].a?.includes(ageKey(p.age)) && 'wsx'.includes(HATS[n].k) && !(HATS[n].g === 1 && !f)); return { top: t, topc: D(T[0]), topc2: 9, topd: TOPS2[t].coat || chance(.6) ? 0 : D([1, 6, 7, 8, 9, 12, 13, 18]), bottom: one ? 'trousers' : D(like(ok(BOTTOMS2))), botc: D(T[1]), shoes: D(f && one ? [5, 6, 7] : [0, 1, 2, 11]), shoe: D([11, 9, 24]), ...(chance(.35) && { hat: D(hats), hatc: D(T[0]) }), ...(chance(.25) && { neck: D(f ? [1, 3, 4, 5] : [1, 6, 7]), neckc: D(T[0]) }) };
}
const undies = p => p.g === 'f' ? { top: big(p) && p.age !== 'child' ? 'camisole' : 'tank', topc: 9, bottom: 'boxers', botc: 9, botd: 12, shoes: 3 } : { top: p.age === 'elder' ? 'long sleeve' : 'tank', topc: 9, bottom: 'boxers', botc: 9, botd: pick([6, 14, 1]), shoes: 3 };
Object.assign(OBJ, { rail: { n: 'Clothes rail', cat: 'bed', p: 190, w: 2, d: 1, env: 2, cols: ['#8b8f96', '#c98f55', '#2c2e35'], slots: [{ at: [-.5, 1] }, { at: [.5, 1] }], acts: ['tryon', 'dress'], d1: 'Next season’s fashion, last season’s money. Try before you buy.' } });
MODEL.rail = c => [[-.86, .86].map(x => [C(.02, 1.62, c, x, .06, 0), B(.05, .05, .52, c, x, .03, 0), [-.23, .23].map(z => S(.032, INK, x, .032, z))]), rot(C(.016, 1.72, c, 0, 1.66, 0, .016), 0, 0, Math.PI / 2), B(1.7, .03, .4, 'wood:#c98f55', 0, .2, 0), ...[['fab:#e8604c', .46], ['fab:#f5d35e', .62], ['fab:#22305c', .78], ['fab:#f7f3ea', .5], ['fab:#8661b0', .66], ['fab:#2f8f83', .84], ['fab:#7a2436', .58], ['fab:#cfb48c', .9]].map(([k, h], i) => { const x = -.68 + i * .195; return [C(.004, .07, STEEL, x, 1.61, 0), rot(B(.012, .02, .36, 'wood:#a9713f', x, 1.585, 0), 0, .1), R(.062, h, .37 - .03 * (i % 2), k, x, 1.58 - h, 0, .028), R(.05, .3, .09, k, x, 1.24, .215, .024), R(.05, .3, .09, k, x, 1.24, -.215, .024)]; }), R(.24, .1, .15, 'fab:#c9525a', -.55, .235, .06, .03), R(.24, .1, .15, 'fab:#2c2e35', -.2, .235, .06, .03), R(.3, .16, .22, 'fab:#f3efe6', .45, .235, .02, .02)].flat(3);
Object.assign(REACH, { rail: { e: .32, L: [-.14, 1.34, .1, 'in', .03, 1.6], R: [.14, 1.34, .1, 'in', .03, 2.1] } }); OBJKIND.rail = 'metal';
const chicLover = p => (p.asp === 'popularity' || p.asp === 'romance' ? 1.1 : 0) + (p.pers.outgoing + p.pers.neat - 9) * .16 + (p.likes?.includes('dress') ? 1 : 0);
Object.assign(ACTS, {
  tryon: { n: 'Try things on', ic: '🪞', ad: { fun: 14 }, v: 1, ok: p => big(p), gen: function* (p, o) {
    if (!(yield* use(p, o))) return; let best = null, bs = -9; try { for (let i = 0; i < 3; i++) { yield* wait(p, 2, { pose: 'cook' }); const l = p._try = newWear(p); yield* wait(p, 6, { pose: 'model', r: { fun: 2.4 } }); const s = fitScore(p, { topd: 0, ...l }); bubble(p, s > 0 ? pick(['😍', '✨', '👌']) : s < 0 ? pick(['🥴', '🤢', '🙈']) : pick(['🤔', '🤷'])); if (s > bs) { bs = s; best = l; } for (const q of present()) if (q !== p && big(q) && !q._cur?.a.o && dist(p, q) < 4 && chance(.35)) { bubble(q, pick(fitScore(q, { topd: 0, ...l }) > 0 ? ['👏', '😍', '👍'] : ['😂', '🙈', '🤨'])); changeRel(q, p, 1, 0); } yield* wait(p, 2.5, { pose: 'hips' }); } } finally { p._try = null; }
    ev(p, 'do:tryon'); if (p.hh && bs > 0 && best && TOPS2[best.top] && !(p.eye?.d > day() - 4)) p.eye = { n: best.top, d: day(), c: best.topc };
  } },
  getdressed: { n: 'Change clothes', ic: '🧦', ok: (p, o) => p.age !== 'baby' && !G.out, auto: p => p.fit?.k === 'sleep' && !bedtime(p) && hour() > 5 && hour() < 15 && p.pers.neat > 2 ? 26 : -99, ad: { room: 1 },
    to: (p, o) => Object.keys(OCCASIONS).filter(k => k !== 'swim' && k !== 'winter' && (k !== 'work' || p.job) && (big(p) || k === 'day' || k === 'sleep')).map(k => ({ n: OCCASIONS[k][0], ic: OCCASIONS[k][1], f: () => order(changeAct(k, o)) })), gen: (p, o) => changeInto(p, o, null) },
});
const changeAct = (k, o) => ({ n: 'Change clothes', ic: OCCASIONS[k][1], key: 'getdressed', o, save: ['change', k, o.id], gen: p => changeInto(p, o, k, 1) });
resumers.change = (p, k, id) => { const o = objById(id); return o ? changeAct(k, o) : null; };
function* changeInto(p, o, k, by) {
  if (!(yield* use(p, o))) return; yield* wait(p, 2.5, { pose: 'cook' }); if (big(p) && p.pers.playful + p.pers.outgoing > 6 && !calm.matches) { try { p._try = undies(p); yield* wait(p, 3, { pose: 'model' }); } finally { p._try = null; } }
  if (by) dress(p, k, 300, 1); else p.fit = null; yield* wait(p, 2, { pose: 'model' }); const s = fitScore(p, fitLook(p, k)); bubble(p, s > 0 ? '✨' : s < 0 ? '🥴' : '👌');
}
for (const t of ['dresser', 'mirror']) OBJ[t].acts = [...OBJ[t].acts, 'getdressed', 'tryon']; ACTS.dress.n = 'Plan the outfits'; ACTS.dress.ic = '👗';
TASTE.tryon = p => 1.1 + chicLover(p); if (typeof HOBBY_OF !== 'undefined') HOBBY_OF.tryon = 'style';
SOCIAL.outfit = { n: 'Praise the outfit', ic: '👗', cat: 'Friendly', base: 34, up: [8, 2], down: [-4, -1], dur: 7, b: ['👗', '✨', '🧵', '👒'] };
{
  const so = socialOptions, ac = acceptChance; socialOptions = (p, q) => { const l = so(p, q); return p.praised?.[q.id] >= day() - 1 || !q._r?.look1 || p.away ? l.filter(o => o[1] !== 'outfit') : l; };
  acceptChance = (p, q, S, k) => ac(p, q, S, k) + (k === 'outfit' ? 4 * fitScore(q, q._r?.look1 || q.look) + (q.newT > day() - 3 ? 14 : 0) : 0);
  const e0 = ev; ev = (p, k, a) => { e0(p, k, a); if (k === 'soc:outfit' && a != null) { const q = byId(a); if (q) { (p.praised || (p.praised = {}))[q.id] = day(); q.needs.fun = clamp(q.needs.fun + 5); } } };
}
WANTS.push(['wear:new', () => 'Wear something new', '👗', 700, { popularity: 4, romance: 3, pleasure: 2, growup: 1 }, p => has('dresser').concat(has('mirror'), has('rail')).slice(0, 1)], ['do:tryon', () => 'Try things on', '🪞', 350, { popularity: 3, pleasure: 2, romance: 2, growup: 1 }, p => has('dresser').concat(has('mirror'), has('rail')).slice(0, 1)], ['soc:outfit', q => `Praise what ${q} is wearing`, '✨', 400, { popularity: 2, romance: 1, family: 1 }, p => names(others(p, q => big(q)))]);
delete OUTFIT.swim; delete OUTFIT.pj; // nothing has to be sewn in advance any more
{ // whoever is new gets a number of their own: it decides what they wear for which occasion
  const m0 = mkPerson; mkPerson = o => { const p = m0(o); p.sd = o.sd ?? irnd(1, 9999); p.fa = p.age; for (const k of ['fits', 'sty']) if (o[k]) p[k] = JSON.parse(JSON.stringify(o[k])); if (!p.sty) p.sty = tasteIn(p.look); return p; };
}
/** cloth in a hurry, and now and then a zip */
FX.swish = (t, o) => { emit(wave('swish', () => D.ends(D.env(D.filt(D.noise(.42), 'bp', t => 1400 + 2600 * Math.abs(Math.sin(t * 15)), .9), t => Math.abs(Math.sin(t * 15)) * Math.exp(-t * 5)))), { t, v: .10, out: o }); if (chance(.3)) emit(wave('zip', () => D.ends(D.env(D.filt(D.noise(.22), 'bp', t => 2200 + 9000 * t, 5), t => (.35 + .65 * (Math.sin(t * 900) > 0)) * Math.sin(Math.min(1, t / .22) * Math.PI)))), { t: t + .34, v: .10, out: o }); };

/* ---------- who looks how ----------
   New people get a taste first, and clothes, hair and colours that go with it. Children take whole features from one parent. */
Object.assign(HAIRFOR, { short: 'bctaefm', crop: 'ctaem', spiky: 'ctam', curly: 'bctaefm', bob: 'bctaef', long: 'ctaf', ponytail: 'bctaf', bun: 'taef', braids: 'bctaf', bald: 'aem', 'side part': 'ctaem', quiff: 'tam', buzz: 'ctaem', receding: 'aem', pixie: 'taef', waves: 'taef', fringe: 'bctaf', pigtails: 'bcf', afro: 'ctaefm' });
const hairAge = a => ({ baby: 'b', toddler: 'b', child: 'c', teen: 't', adult: 'a' }[a] || 'e'), hairsFor = (g, age) => HAIRS.filter(h => HAIRFOR[h].includes(hairAge(age)) && HAIRFOR[h].slice(1).includes(g));
const bell = (s = .5) => +clamp(.5 + (rnd() + rnd() - 1) * s, 0, 1).toFixed(2), wearFor = (T, g, age, s) => { const l = Object.keys(T).filter(n => !T[n].hid && T[n].p && T[n].a?.includes(ageKey(age)) && (T[n].f !== 1 || g === 'f') && !T[n].occ && !/pyjama|night|sleep|robe|chef|scrubs|uniform|lab coat|safety|overall|boxers|wetsuit|rash|ballet|gown|sports top|football|coat|cycling/.test(n) && T[n].s.includes(s)); return l; };
/** a face, hair and clothes for somebody new */
moreLook = (l, g, age) => {
  const f = g === 'f', a = ageKey(age), up = a === 't' || a === 'g', old = age === 'elder', o = { ...l }; for (const k in SLIDERS) if (o[k] == null) o[k] = bell(); for (const k in FEATS) if (o[k] == null) o[k] = bell(.62);
  if (o.skin > 3 && chance(.8)) { if (o.hairc < 7) o.hairc = pick([0, 0, 1]); o.eyes = pick([0, 0, 4, 6]); } else { if (chance(.12)) o.hairc = 13; if (chance(.4)) o.eyes = pick([1, 2, 3, 7, 8, 9, 10]); } if (old) o.hairc = pick([7, 7, 7, 10, 11, 12]); else if (up && chance(.05)) o.hairc = pick([8, 9, 14, 15, 17]);
  const H = hairsFor(g, age); o.hair = pick(H); if (o.hair === 'mohawk' && chance(.7)) o.hair = pick(H);
  const s = pick(STYLES), T = TINTS[s], t = pick([...Object.keys(STYLED).filter(n => TOPS.indexOf(n) >= 0 && STYLED[n].includes(s) && (f || !/dress/.test(n))), ...wearFor(TOPS2, g, age, s)].concat('tee')), b = pick([...BASIC.bottom.filter(n => STYLED[n]?.includes(s) && (f || !/skirt|leggings/.test(n)) && (up || n !== 'pencil skirt')), ...wearFor(BOTTOMS2, g, age, s)].concat(chance(.5) ? 'jeans' : 'trousers'));
  Object.assign(o, { top: t, topc: pick(T[0]), topc2: pick([9, 9, 10, 11, 6, 13]), topd: TOPS2[t]?.coat || chance(.52) ? 0 : pick([1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 18]), bottom: b, botc: pick(T[1]), shoes: pick(f && isDress({ top: t }) ? [5, 1, 7, 2] : [0, 0, 1, 2, 11, 12].slice(a === 'b' ? 0 : 0, a === 'b' ? 2 : 6)), shoe: pick([11, 9, 24, 0, 12]) }); if (o.topc2 === o.topc) o.topc2 = 11;
  o.freck = chance(.2) ? chance(.2) ? 2 : 1 : 0; o.mark = chance(.16) ? irnd(1, 6) : 0; o.beard = !f && (age === 'adult' || old) && chance(.45) ? pick([1, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10]) : 0; o.make = f && up ? pick(age === 'teen' ? [0, 0, 1, 1, 2, 5] : [0, 1, 1, 2, 3, 4, 5, 6, 8]) : 0;
  o.glasses = a === 'b' ? 0 : chance(old ? .5 : up ? .16 : .08) ? pick(old ? [1, 2, 5, 5, 3] : up ? [1, 2, 3, 6, 10] : [1, 2, 6]) : 0; if (f && up && chance(.5)) { o.ear = irnd(1, 4); o.metal = irnd(0, 1); } if (up && chance(.12)) { o.neck = f ? pick([3, 4, 4, 5]) : 4; } if (chance(.07)) { o.hat = pick(up ? ['cap', 'beret', 'beanie', 'flat cap', 'bucket hat'] : ['cap', 'cat ears', 'beanie', 'bucket hat']); o.hatc = pick(T[0]); } return o;
};
/** features that run in families, always handed on together */
const TRAITSETS = { nose: ['nose', 'noseW', 'bridge', 'tip'], eyes: ['eyeS', 'eyeT', 'eyeX', 'eyeY', 'lid'], brows: ['brow', 'browH', 'browA', 'fore'], mouth: ['lips', 'lipU', 'mouthW', 'mouthY'], chin: ['jaw', 'chin', 'chinW'], face: ['fw', 'cheek', 'full'], ears: ['earS', 'earO'], build: ['build'] };
mixFace = (l, A, B) => {
  A = fullLook(A); B = fullLook(B); const o = { ...l, from: {} }; for (const s in TRAITSETS) { const w = chance(.5) ? 1 : 0, mix = chance(.2) ? .5 : 0, X = w ? B : A, Y = w ? A : B; for (const k of TRAITSETS[s]) o[k] = +clamp(lerp(X[k] ?? .5, Y[k] ?? .5, mix) + rnd(-.05, .05), 0, 1).toFixed(2); if (!mix) o.from[s] = w; }
  o.freck = pick([A.freck, B.freck]); o.mark = chance(.5) ? pick([A, B].map(q => [1, 4, 6].includes(q.mark) ? q.mark : 0)) : 0; if ([8, 9, 14, 15, 16, 17].includes(o.hairc)) o.hairc = pick([0, 1, 2, 3]); if (o.hairc === 7 || o.hairc > 9 && o.hairc < 13) o.hairc = pick([1, 2, 3]); o.beard = o.make = 0; for (const k of ['ear', 'neck', 'hat', 'wr', 'grey']) delete o[k]; return o;
};
{ // the people of the lane get faces that one recognises
  const X = { Odile: { hair: 'low bun', ear: 1, over: 0, bridge: .7, mark: 1 }, Agnes: { glasses: 5, neck: 3, hairc: 10, tip: .85, earS: .8 }, Casper: { hair: 'mop top', lid: .3 }, Willa: { tip: .9, full: .7 }, Gus: { beard: 5, full: .9, over: 0 }, Pip: { earO: .95, earS: .8, mark: 4 }, Dario: { hair: 'slicked back', beard: 8, neck: 4, browA: .3, mark: 6 }, Lotte: { hair: 'side ponytail', ear: 2 }, Kenji: { hair: 'crew cut', glasses: 10, neck: 7, neckc: 13 }, Vera: { hair: 'lob', ear: 1, browH: .2, mouthW: .3 }, Hana: { browH: .75 }, Beatrix: { hair: 'set curls', ear: 4, neck: 3, make: 3, mouthW: .85, browH: .9 }, Barnaby: { beard: 6, fore: .9, tip: .1 }, Imani: { hair: 'high puff', ear: 3, lipU: .7 }, Amara: { ear: 2, lipU: .7, mark: 4 }, Saga: { hair: 'plaited crown', eyeX: .8, freck: 2 }, Otto: { beard: 6, bridge: .95, chinW: .9 }, Mina: { hair: 'high ponytail', browA: .75, chinW: .7 }, Jasper: { hair: 'undercut', beard: 1, mark: 5 }, Clara: { tip: .35, eyeX: .62, mouthW: .62 }, Theo: { hair: 'short curls', earO: .75, chinW: .72, bridge: .66, mouthW: .7 }, Juno: { tip: .35, eyeX: .62, mouthW: .7, chinW: .65 } };
  for (const n of [...NEIGHBOURS, ...READY.members]) { let i = 0; const s = [...n.first].reduce((x, c) => x * 1.7 + c.charCodeAt(0), 3) % 97; for (const k in FEATS) { const v = hash1(s + ++i * 1.93); n.look[k] ??= +(.5 + (v - .5) * .5).toFixed(2); } Object.assign(n.look, X[n.first]); n.sd = Math.round(s * 31); }
}
/** hair turns grey in small steps, and lines come, both at their own pace */
function growOld(p) {
  if (p.sd === undefined || p.age !== 'adult' && p.age !== 'elder' || p.ghost) return; /* people from older saves keep their look */ const l = p.look, h = hash1(seedOf(p) * 1.3 + 7), n = STAGE.adult.days, f = p.age === 'elder' ? 1 : clamp((p.days / n - .35 - h * .2) / .65, 0, 1), wr = p.age === 'elder' ? 0 : Math.round(f * 3) / 6, dye = [5, 8, 9, 14, 15, 16, 17].includes(l.hairc), grey = p.age === 'elder' || dye ? 0 : Math.round(f * (1.25 - h * .9) * 4) / 5, was = JSON.stringify([l.wr || 0, l.grey || 0, l.hairc]);
  if (p.age === 'elder' && l.hairc === 7) { if (h < .3) l.hairc = 11; else if (p.days > 5 && h > .72) l.hairc = 10; else if (h < .42) l.hairc = 12; } if (wr) l.wr = wr; else delete l.wr; if (grey) l.grey = grey; else delete l.grey; if (JSON.stringify([l.wr || 0, l.grey || 0, l.hairc]) !== was) { p._pic = null; if (p._r) p._r.worn = 1; }
}
/** at two one can see whose nose it is */
function takesAfter(p) { const F = p.look.from; if (!F) return; const s = ['nose', 'chin', 'ears', 'eyes', 'mouth'].find(k => F[k] !== undefined), q = s && info(p.parents[F[s]]), d = q && Math.max(...TRAITSETS[s].map(k => Math.abs((p.look[k] ?? .5) - .5))); if (!q || d < .13) return; note({ nose: `Now one can see it: ${p.first} has the nose of ${q.first}`, chin: `Now one can see it: ${p.first} has the chin of ${q.first}`, ears: `Now one can see it: ${p.first} has the ears of ${q.first}. They will have to be grown into`, eyes: `Now one can see it: ${p.first} has the eyes of ${q.first}`, mouth: `Now one can see it: ${p.first} has the mouth of ${q.first}, and uses it just as much` }[s], '🪞', p); if (q.mem) remember(q, '🪞', `${p.first} looks more like me every day`, 1); }
/** the taste that somebody's clothes give away: [loves, cannot stand] */
function tasteIn(l) { const s = `${styleOf(l.top)} ${isDress(l) ? '' : styleOf(l.bottom)}`.trim().split(/ +/).filter(Boolean), a = pick(s.length ? s : STYLES); return [a, pick(STYLES.filter(k => !s.includes(k) && k !== a))]; }

/* ---------- the creator and the wardrobe screen ---------- */
/** small pictures for the panel: one is sewn and taken at a time, and kept */
const thumbQ = [], casShots = new Map(), PLAINFACE = Object.fromEntries(Object.keys(SLIDERS).map(k => [k, .5]));
function thumbFor(img, kind, key, m) {
  const head = /hair|beard|make|glasses|hat/.test(kind), k = [kind, key, m.g, kind === 'hair' ? m.age : ageKey(m.age), head ? m.look.skin : ''].join(); if (casShots.has(k)) img.src = casShots.get(k); else thumbQ.push({ img, k, kind, key, g: m.g, age: m.age, skin: m.look.skin, head });
}
function sewThumb() {
  let t = thumbQ[0]; while (t && (!t.img.isConnected || casShots.has(t.k))) { if (t.img.isConnected) t.img.src = casShots.get(t.k); thumbQ.shift(); t = thumbQ[0]; } if (!t) return;
  const { kind, key, age, g } = t, c = Math.floor(hash1(String(key).length * 7.7 + String(key).charCodeAt(1) * 1.3 + String(key).charCodeAt(2) * .7) * 11.9), hue = [0, 1, 5, 4, 6, 7, 3, 13, 12, 14, 8, 2][c], one = kind === 'top' && isDress({ top: key }), l = { ...PLAINFACE, skin: t.skin, hair: kind === 'make' ? 'bun' : kind === 'glasses' ? 'crop' : 'short', hairc: age === 'elder' ? 7 : 2, eyes: 0, top: 'tee', topc: 9, bottom: 'trousers', botc: 11, shoes: 0, shoe: 9, make: 0 };
  if (kind === 'print') Object.assign(l, { topd: key, topc: 5, topc2: 9 }); else if (kind === 'printb') Object.assign(l, { botd: key, botc: 5, botc2: 9 }); else l[kind] = key; if (kind === 'top') { l.topc = hue; if (TOPS2[key]?.under > 1) l.topc = 11; } if (kind === 'bottom') l.botc = [6, 12, 24, 14, 10, 13, 11, 4][c % 8]; if (kind === 'shoes') { l.shoe = 13; l.bottom = 'shorts'; } if (kind === 'hat') l.hatc = hue; if (kind === 'neck') l.neckc = hue; if (kind === 'over') l.overc = key === 1 ? 9 : 0;
  const n = needle = { n: 2 }; let r; try { r = buildRig(l, age, g); } catch (e) { if (e !== n) throw e; return; } finally { needle = null; }
  for (let i = 0; i < 8; i++) animate(r, 'idle', 1, .1); r.ex.w = 1; const P = r.P, q = P.q; if (!t.head) r.H.visible = false; const long = one && key !== 'towel', [y, h, yaw] = kind === 'hair' ? [P.head + .045 * P.hs, .40 * P.hs, .5] : kind === 'hat' ? [P.head + .085 * P.hs, .40 * P.hs, .4] : t.head ? [P.head + .06 * P.hs, .27 * P.hs, .22] : kind === 'top' ? long ? [.80 * q, 1.62 * q, .35] : [1.12 * q, .92 * q, .3] : kind === 'bottom' || kind === 'printb' ? [.52 * q, 1.12 * q, .4] : kind === 'shoes' ? [.075 * q, .36 * q, .75] : kind === 'neck' ? [1.34 * q, .48 * q, .25] : kind === 'over' ? [1.0 * q, 1.25 * q, .4] : [1.20 * q, .46 * q, .2];
  const d = h * 2.4, u = kind === 'shoes' ? .9 : .06; try { casShots.set(t.k, t.img.src = snap(r.g, [Math.sin(yaw) * d, y + d * u, Math.cos(yaw) * d], [0, y, 0], null, .95)); } finally { dropRig(r); } thumbQ.shift(); if (casShots.size > 420) casShots.delete(casShots.keys().next().value);
}
function casAge(m, k) {
  const l = m.look, was = m.age; m.age = k; if (!hairsFor(m.g, k).includes(l.hair)) l.hair = pick(hairsFor(m.g, k)); if (k === 'elder') { if (l.hairc < 8) l.hairc = pick([7, 7, 11, 10]); } else if ([7, 10, 11, 12].includes(l.hairc)) l.hairc = irnd(0, 5);
  if (ageKey(was) !== ageKey(k)) { m.fits = {}; if (!forAge(l.top, k) || !forAge(l.bottom, k)) { const n = moreLook(randomLook(m.g, k), m.g, k); for (const q of ['top', 'bottom', 'topd', 'shoes']) l[q] = n[q]; } if (!forAge2(HATS[hatName(l)], k)) l.hat = 0; } if (!grown(m)) l.beard = 0; m.asp = little(m) || k === 'child' ? 'growup' : m.asp === 'growup' ? 'family' : m.asp; m.bio = undefined;
}
const hatName = l => typeof l.hat === 'number' ? HATK[l.hat] : l.hat || 'none', forAge2 = (T, a) => !T?.a || T.a.includes(ageKey(a));
/** the couple on the stage gets a child that takes after both */
function casChild(i, j) {
  const n = blank(pick(['toddler', 'child', 'child', 'teen'])), z = cas.m.length; n.par = [i, j]; cas.m.push(n); for (const a of [i, j]) cas.m[a].rel[z] = 'parent'; cas.i = z; cas.occ = 'day'; cas.used = 1; inherit(n); casRig(); drawCas(); showOff('wave'); snd('pop');
}
const SUITED = { sleep: /pyjama|night|sleep suit|boxers|^tee$|tank|camisole|long sleeve/, bath: /bathrobe|towel|sleep suit|slippers|flip|barefoot|boxers/, sport: /sport|track|football|rash|tank|^tee$|hoodie|cycling|joggers|leggings|shorts|bomber|sneakers|high-tops|ballet/, formal: /^suit|jumpsuit|tux|gown|cocktail|waistcoat|blazer|party dress|wedding|long dress|blouse|pencil|chinos|kilt|turtleneck|smart|brogues|heels|ballerinas/, winter: /jacket|coat|hoodie|bomber|sweater|knit|turtleneck|cardigan|trousers|jeans|corduroys|joggers|chinos|boots|wellies|high-tops/ }, INDOORS = /pyjama|night|bathrobe|towel|boxers|wetsuit/;
/** the page with the clothes: an occasion, a part, pictures, colours */
function casWear(m, b, h) {
  const { sec, sw, chips, tiles, up, redo, keep } = h, E = cas.edit, K = cas.occ, occ = Object.keys(OCCASIONS).filter(k => k === 'day' || m.age !== 'baby' && (k !== 'work' || E && m.job) && (m.age !== 'toddler' || { sleep: 1, swim: 1, winter: 1 }[k])), F = K === 'day' ? m.look : m.fits?.[K] || fitDefault(m, K);
  const own = () => { const f = m.fits || (m.fits = {}); return K === 'day' ? m.look : f[K] || (f[K] = { ...F }); }, set = (k, v) => { own()[k] = v; }, [love] = styOf(m), one = isDress(F), swim = K === 'swim', parts = swim ? [['top', 'Suit']] : [['top', 'Top'], ...(one ? [] : [['bottom', 'Bottom']]), ...(m.age === 'baby' ? [] : [['shoes', 'Shoes'], ['hat', 'Hat'], ['neck', 'Neck'], ['over', 'Over it']])]; if (!parts.some(p => p[0] === cas.part)) cas.part = 'top'; const P = cas.part;
  b.append(chips(occ.map(k => [k, `${OCCASIONS[k][1]} ${OCCASIONS[k][0]}`]), K, k => { cas.occ = k; casRig(); showOff('', 1); }, 'occ')); if (parts.length > 1) b.append(chips(parts, P, k => { cas.part = k; }, 'part'));
  const tag = (k, v, st = '') => { const pr = E && !cas.own.has(wareId(k, v)) ? priceOf(k, v) : 0, lv = st.includes(love) || E?.eye?.n === v; return pr ? [`${lv ? '♥ ' : ''}${money(casPrice(pr))}`, 'pr'] : lv ? ['♥', 'lv'] : null; }, spin = ['', 1];
  if (!swim && (P === 'top' || P === 'bottom')) {
    const T = P === 'top' ? TOPS2 : BOTTOMS2, re = SUITED[K], all = cas.all, l = (P === 'top' ? TOPS : BOTTOMS).filter(n => !T[n]?.hid && (n !== 'towel' || K === 'bath') && forAge(n, m.age) && (n === F[P] || all || !(m.g !== 'f' && (T[n]?.f === 1 || /dress|skirt/.test(n))) && (re ? re.test(n) : !INDOORS.test(n)))), st = cas.sty && l.some(n => styleOf(n).includes(cas.sty)) ? cas.sty : '';
    if (K === 'bath') l.push('towel'); b.append(chips([['', 'All'], ...STYLES.filter(s => l.some(n => styleOf(n).includes(s))).map(s => [s, STYLE_IC[s], cap(s)])], st, k => cas.sty = k, 'sty')); b.append(tiles([...new Set(l)].filter(n => !st || styleOf(n).includes(st) || n === F[P]).map(n => [n, n, tag(P, n, styleOf(n))]), F[P], k => { set(P, k); if (P === 'top' && TOPS2[k]?.coat) set('topd', 0); }, P, spin)); if (!all) b.append(btn('Show everything', () => { cas.all = 1; drawCas(); }, 'dice'));
  }
  if (P === 'shoes') b.append(tiles(SHOES.map((n, i) => [i, n, tag('shoes', i)]).filter(([i, n]) => i === F.shoes || !(m.g !== 'f' && /heels|ballerinas/.test(n) && !cas.all) && !(SUITED[K] && !cas.all && !SUITED[K].test(n) && K !== 'sleep')), F.shoes, k => set('shoes', k), 'shoes'));
  if (P === 'hat') { const cur = hatName(F); b.append(tiles(HATK.filter(n => n === cur || forAge2(HATS[n], m.age) && (cas.all || !(HATS[n].g === 1 && m.g !== 'f') && !(HATS[n].g === 2 && m.g !== 'm') && (K !== 'winter' || !HATS[n].k || HATS[n].k === 'w' || HATS[n].k === 's'))).map(n => [n, n, tag('hat', n)]), cur, k => set('hat', k === 'none' ? 0 : k), 'hat', ['model', 0, 1.6])); }
  if (P === 'neck') b.append(tiles(NECKS.map((n, i) => [i, n, tag('neck', i)]), F.neck || 0, k => set('neck', k), 'neck', ['model', 0, 1.6])); if (P === 'over') b.append(tiles(OVERS.map((n, i) => [i, n, tag('over', i)]), F.over || 0, k => set('over', k), 'over', spin));
  const cf = { top: 'topc', bottom: 'botc', shoes: 'shoe', hat: 'hatc', neck: 'neckc', over: 'overc' }[P], has1 = P === 'top' || P === 'bottom' || P === 'shoes' || (P === 'hat' ? hatName(F) !== 'none' : F[P]); if (has1) b.append(sec('Colour', sw(CLOTH, F[cf] ?? { hat: 0, neck: 1, over: 9 }[P], i => { set(cf, i); if (swim) set('botc', i); }))); const T0 = TOPS2[F.top], printable = P === 'top' ? !T0?.coat && !/suit$|hoodie|tuxedo|scrubs|robe/.test(F.top) || swim : P === 'bottom';
  const c2 = { top: 'topc2', bottom: 'botc2', hat: 'hatc2', neck: 'neckc2', over: 'overc2' }[P]; if (c2 && has1 && (P === 'top' ? F.topd || T0 || /^(suit|tank|sundress|polo)$/.test(F.top) : P === 'bottom' ? F.botd : P === 'hat' || F.neckd || F.over)) b.append(sec(F.top === 'suit' && P === 'top' ? 'Tie colour' : 'Second colour', sw(CLOTH, F[c2] ?? 9, i => set(c2, i), 'Second colour ')));
  if (printable) { const pk = P === 'top' ? 'topd' : 'botd'; b.append(sec('Pattern', tiles(DESIGNS.map((n, i) => [i, n]), F[pk] || 0, i => set(pk, i), P === 'top' ? 'print' : 'printb', spin))); }
  const r = el('div', 'row2'); r.append(btn('🎲 Put something together', () => { keep(); const o = K === 'day' || K === 'out' ? newWear(m) : fitDefault({ ...m, fits: null, sd: irnd(1, 9999) }, K); if (K === 'day') { for (const q of FITPARTS) if (q !== 'outfit') delete m.look[q]; Object.assign(m.look, { topc2: 9, topd: 0 }, o); } else (m.fits || (m.fits = {}))[K] = { topc2: 9, topd: 0, ...o }; snd('swish'); redo(['', 1]); }, 'dice')); if (K !== 'day' && m.fits?.[K]) r.append(btn('Back to the usual', up(() => { delete m.fits[K]; }, spin), 'dice')); b.append(r); const s = fitScore(m, fitLook(m, K)); b.append(el('small', 'hint', s > 0 ? `${esc(m.first)} likes that very much` : s < 0 ? `${esc(m.first)} would rather go in a sack` : `${esc(m.first)} is happiest in something ${love}`));
}
const casPrice = v => Math.round(v * (G?.out?.pl === 'market' ? .8 : 1));
/** what is on the stage and not yet in the wardrobe */
const casNew = () => { const m = cas.m[0], s = new Map(); for (const f of [m.look, ...Object.values(m.fits || {})]) for (const k of WARES) if (f[k] && !cas.own.has(wareId(k, f[k])) && priceOf(k, f[k])) s.set(wareId(k, f[k]), [k, f[k], casPrice(priceOf(k, f[k]))]); return s; };
const casBill = () => { let n = 0; for (const [, x] of casNew()) n += x[2]; return n; };
function casTake(p, m, sum) {
  const l = [...casNew()], K = cas.occ, was = JSON.stringify(p.fits?.[K] || 0); buyWares(l.map(x => x[0])); if (sum) { pay(-sum); snd('cash', p); p.newT = day(); p.needs.fun = clamp(p.needs.fun + 12); ev(p, 'wear:new'); if (l.some(x => x[1][1] === p.eye?.n)) { p.eye = null; p.needs.fun = clamp(p.needs.fun + 15); remember(p, '👗', 'Finally bought what looked so good at the rail', 1); } else if (sum >= 150) remember(p, '🛍️', `Something new to wear for ${money(sum)}`, 1); }
  p.look = { ...m.look }; if (Object.keys(m.fits || {}).length) p.fits = m.fits; else delete p.fits; p._sew = p._turn = null; freshRig(p); if (['out', 'formal', 'sport', 'work'].includes(K) && JSON.stringify(p.fits?.[K] || 0) !== was) dress(p, K, 180, 1); const s = fitScore(p, fitLook(p, K)); setTimeout(() => { if (G && !p.away) { bubble(p, s > 0 ? '😍' : s < 0 ? '🥴' : '✨'); if (s < 0) grimace(p, 'doubt', 4); } }, 500);
}
/* ---------- what one falls for ---------- */
{
  const on = q => q._r?.look1 || q.look; // counted is what somebody has on at the moment, so dressing up is worth it
  for (const [k, n, f] of [['beard', 'beards', l => l.beard > 1], ['specs', 'glasses', l => l.glasses > 0], ['hat', 'hats', l => hatName(l) !== 'none'], ['jewel', 'jewellery', l => l.ear > 0 || l.neck > 2 && l.neck < 6], ['freck', 'freckles', l => l.freck > 0], ['chic', 'well-dressed people', l => /smart|romantic/.test(styleOf(l.top))]]) LIKES[k] ??= [n, q => f(on(q))];
  LIKES.bright[1] = p => [8, 9, 14, 15, 16, 17].includes(p.look.hairc); LIKES.red[1] = p => [3, 6, 13].includes(p.look.hairc); // grey is not dyed
}
/* ---------- a few words about somebody ---------- */
const ABOUT = {
  neat: [['Has a chair for clothes that are neither clean nor dirty.', 'Finds everything. Not where it belongs, but finds it.'], ['Alphabetises the spices. And the neighbours.', 'Irons the tea towels, just to be safe.']], outgoing: [['Practises phone calls beforehand. Then writes a letter.', 'Likes people best through a window.'], ['Has never waited for a bus without making a friend.', 'Says good morning to everybody, twice if necessary.']],
  active: [['Considers the sofa a sort of sport.', 'Takes the lift in houses that have no lift.'], ['Has been for a run already. And you?', 'Cannot sit through a film without doing knee bends.']], playful: [['Reads the instructions first. All of them. Aloud.', 'Laughs once a year, and writes down why.'], ['Has a rubber duck for every occasion.', 'Knows eleven jokes and uses them all daily.']], nice: [['Always says what everybody thinks. Preferably at dinner.', 'Keeps a list. You do not want to be on it.'], ['Apologises to furniture.', 'Always brings cake. Sometimes even the whole cake.']],
};
const ABOUT_ASP = { family: 'Wants a big table, and somebody on every chair.', romance: 'Falls in love between two bus stops.', fortune: 'Knows what the sofa cost. Will tell you.', knowledge: 'Wants to know why. And why that is.', popularity: 'Knows by name everybody who matters, and their dogs.', pleasure: 'Believes in breakfast at any time of the day.', growup: 'Is going to be an astronaut, or a baker, or a horse.' };
const ABOUT_STY = { plain: 'Owns the same shirt seven times.', smart: 'Wears a collar to bring out the rubbish.', sporty: 'Dresses as if the starting gun could go off at any moment.', cosy: 'Would marry a jumper.', colourful: 'Can be seen from the next village.', dark: 'Has forty shades of black and tells them apart.', romantic: 'Never leaves the house without something that flutters.', odd: 'Once went to a funeral dressed as a duck. It was the wrong day, too.' };
function aboutThem(m) { const k = Object.keys(TRAITS).sort((a, b) => Math.abs(m.pers[b] - 5) - Math.abs(m.pers[a] - 5) + rnd(-1.5, 1.5)), a = pick(ABOUT[k[0]][m.pers[k[0]] > 5 ? 1 : 0]), b = pick([ABOUT_STY[styOf(m)[0]], ABOUT_ASP[m.asp] || ABOUT_ASP.growup, pick(ABOUT[k[1]][m.pers[k[1]] > 5 ? 1 : 0])]); return a + ' ' + b; }
listen('drawPanel', () => { const p = selP(); if (tab === 'story' && p?.bio) $('#pbody .treeb')?.after(el('p', 'hint about', esc(p.bio))); });
