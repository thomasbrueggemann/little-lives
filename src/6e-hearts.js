/* ============================================================
   Matters of the heart: what a feels for b is not what b feels for a.
   Crushes and love, also unanswered, jealousy and fury that cools off by
   itself, and three days of waiting for a baby.
   In rel(a, b):  c  1 = a has a crush on b, 2 = a loves b
                  f  a is furious with b until this minute
                  w  the day since when a waits for an answer of the heart
                  no how often b has said no, u how often b has asked a for a favour
                  o  1 = friends by the rules of an older save
   In G.hearts:   mail love letters { a: from, b: to, t: when the answer is due, k }, day per kind of event
   In a person:   preg { t0, t: due, by: other parent, k: known, sp: sick spells, lab: it has started }
   ============================================================ */
const isMad = (w, x) => !!x && (w.rel[x.id]?.f || 0) > G.t;
/** how high the score must stand for a to fall for b: tastes and character decide, so it may stay one-sided */
const crushAt = (a, b) => 68 - fancy(a, b) * 20 - (a.asp === 'romance' ? 8 : 0);
/** after something tender: do they feel more than before? */
function hearts(a, b) {
  const pined = [pines(b, a) && b, pines(a, b) && a], up = []; for (const [x, y] of [[a, b], [b, a]]) { const R = rel(x, y), at = crushAt(x, y); if (!R.c && R.d >= at) R.c = 1; else if (R.c === 1 && R.l >= at - 8 && R.d > 45) R.c = 2; else continue; up.push([x, y, R.c]); }
  for (const [x, y, c] of up) { ev(x, c > 1 ? 'love' : 'crush', y.id); if (x.hh) remember(x, c > 1 ? '❤️' : '😍', c > 1 ? `In love with ${y.first}` : `Fell for ${y.first}`, 1); bubble(x, c > 1 ? '❤️' : '😍'); }
  const won = up.find(([, y]) => pined.includes(y)); if (won) return wonOver(won[1], won[0]); if (!up.length || !(a.hh || b.hh)) return; snd('want'); const [x, y, c] = up[0]; if (up.length > 1 && up[1][2] === c) note(c > 1 ? `${x.first} and ${y.first} are in love` : `${x.first} and ${y.first} have fallen for each other`, c > 1 ? '❤️' : '😍', x); else for (const [x, y, c] of up) note(c > 1 ? `${x.first} is in love with ${y.first}` : `${x.first} has fallen for ${y.first}`, c > 1 ? '❤️' : '😍', x);
}
/** what the heart adds to acceptChance(p, q): q decides about p */
function heartSays(p, q, S) { const R = q.rel[p.id] || {}; return (isMad(q, p) ? S === SOCIAL.sorry ? -12 : -75 : 0) + (S.rom ? (R.c || 0) * 8 + fancy(q, p) * 14 : fancy(q, p) * 7) + (S.status === 'engaged' ? R.c > 1 ? 20 : -20 : 0); }

/* ---------- two people, two opinions ---------- */
/** what somebody looks up to in others, by aspiration. 5 is ordinary */
const ADMIRES = { family: q => q.pers.nice, romance: q => (q.asp === 'romance' ? 6 : 4) + q.skills.charisma * .4, fortune: q => q.job ? 4.5 + q.job.level * .67 : 3.5, knowledge: q => 3 + Math.max(q.skills.logic, q.skills.creativity, q.skills.mechanical) * .7, popularity: q => q.pers.outgoing, pleasure: q => q.pers.playful, growup: q => q.pers.playful };
/** is b the kind of person a likes? From −1 to 1. What b thinks of a is another matter; a little of it has no reason at all */
const fancy = (a, b) => clamp(a.likes.filter(k => LIKES[k]?.[1](b)).length * .4 - (LIKES[a.dislike]?.[1](b) ? .5 : 0) + ((ADMIRES[a.asp] || ADMIRES.growup)(b) - 5) * .1 + ((a.id * 73 + b.id * 151) % 97 / 97 - .55) * .7, -1, 1);
/** how much a makes of something nice (v > 0) or nasty that happened with b. The same joke lands with one and not with the other */
function takes(a, b, v) {
  if (little(a) || little(b)) return 1; const A = rel(a, b), B = rel(b, a), did = A.lt === G.t, S = SOCIAL[did ? A.last : B.lt === G.t ? B.last : ''], near = A.kin || A.s;
  const f = fancy(a, b); if (v > 0) return clamp(.98 + f * .72 + (S?.tr ? (a.pers[S.tr] - 5) * .07 : 0) + ((a._mood ?? 35) - 35) * .002, near ? .75 : .3, near ? 1.3 : 1.8) * (!near && A.d > 62 + f * 40 ? .5 : 1); // everybody likes some people only up to a point
  if (S?.mean) return did ? .4 : clamp(1.4 - (a.pers.nice - 5) * .06, 1.1, 1.7); if (S) return did ? 1.2 : .6; return clamp(1 - f * .3 - (a.pers.nice - 5) * .05, .7, 1.4);
}
const isBest = (a, b) => a.rel[b.id]?.l >= 70 && (b.rel[a.id]?.l >= 50 || !!a.rel[b.id].o);
/** the feelings of both change, each by its own amount: who becomes a friend, who stops being one? */
function shift(a, b, v, w) {
  const A = rel(a, b), B = rel(b, a), was = [isFriend(a, b), isFriend(b, a)], top = [isBest(a, b), isBest(b, a)]; [[A, v], [B, w]].forEach(([R, [d, l]]) => { R.d = clamp(R.d + d); R.l = clamp(R.l + l); R.met = 1; });
  [[a, b, v], [b, a, w]].forEach(([p, q, [d]], i) => { const is = isFriend(p, q); if (!was[i] && is) { ev(p, 'friend', q.id); if (p.hh) remember(p, '🤝', `Became friends with ${q.first}`, 1); } if (was[i] && !is) ev(p, 'lostfriend', q.id); if (!top[i] && isBest(p, q)) ev(p, 'best', q.id); if (Math.abs(d) > 1) float(p, d > 0 ? d > 8 ? '++' : '+' : d < -8 ? '−−' : '−', d > 0 ? '#5ec26a' : '#e0503c', q); });
}
function changeRel(a, b, d, l) {
  const E = G.event, x = takes(a, b, d || l), y = takes(b, a, d || l);
  if (E && (a.id === E.host || b.id === E.host || E.k !== 'date') && [a, b].every(p => p.hh || E.ids.includes(p.id)) && !(a.hh && b.hh && !E.ids.includes(a.id) && !E.ids.includes(b.id))) score(d * ([a, b].some(p => p.hh && p._cur && !p._cur.a.auto) ? 2 : .7) * (E.k === 'date' ? .4 : isParty(E) ? .17 / Math.sqrt(Math.max(1, E.ids.length)) : .2)); // what the player asked for counts most
  shift(a, b, [d * x, l * x], [d * y, l * y]); const p = rel(a, b).lt === G.t ? a : rel(b, a).lt === G.t ? b : null; if (p) afterwards(p, p === a ? b : a, d);
}
/** something a holds against b, who hardly gives it a thought */
const hurt = (a, b, d, l) => shift(a, b, [d, l], [d * .15, l * .15]);

/* ---------- family is more than blood ---------- */
/** p and those before p, n generations back. Whoever is called mother or father counts, too */
function forebears(p, n) { const s = new Set([p.id]); let l = [p]; while (n--) l = l.flatMap(q => q.parents.concat(Object.keys(q.rel || {}).filter(i => q.rel[i].kin === 'parent').map(Number))).filter(i => !s.has(i) && s.add(i)).map(info).filter(Boolean); return s; }
/** whom p is or was married to, or is going out with */
const mates = p => [...(p.wed || []), ...(p.rel ? Object.keys(p.rel).filter(i => p.rel[i].s).map(Number) : [])];
/** is a, by marriage, a parent, grandparent, brother or sister of b? */
const stepOf = (a, b) => { const B = forebears(b, 2), P = forebears(a, 1), Q = forebears(b, 1); B.delete(b.id); P.delete(a.id); Q.delete(b.id); return mates(a).some(i => B.has(i)) || [...P].some(i => { const q = info(i); return q && mates(q).some(j => j !== i && Q.has(j)); }); };
/* also related: great-grandparents and great-aunts, step family, and whoever looked after the other as a child (roof). A couple stays one when their parents marry */
{ const f = related; related = function (a, b) {
  if (f(a, b) || a.rel?.[b.id]?.roof) return true; const A = forebears(a, 1), B = forebears(b, 1); if ([...forebears(b, 3)].some(i => A.has(i)) || [...forebears(a, 3)].some(i => B.has(i))) return true;
  return !a.rel?.[b.id]?.s && !a.wed.includes(b.id) && (stepOf(a, b) || stepOf(b, a));
}; }
/** a child remembers the grown-ups it lived with, and the children it was small with */
function oneRoof() { for (const h of G.homes) { const m = membersOf(h); for (const k of m) if (!grown(k)) for (const q of m) if (q !== k && (grown(q) || k.age !== 'teen')) rel(k, q).roof = rel(q, k).roof = 1; }
  for (const p of G.people) for (const i in p.rel) if (p.rel[i].c && !p.rel[i].s && byId(+i) && !canRomance(p, byId(+i))) p.rel[i].c = 0; // the lane marries after midnight has looked at the feelings
}
for (const n of ['fillDefaults', 'moveIn', 'takeAway', 'townDay']) listen(n, oneRoof);

/* ---------- unanswered ---------- */
/** a would like to be more than friends, b has no idea or no wish */
const pines = (a, b) => { const R = a.rel[b.id], S = b.rel[a.id]; return !!(R?.c && S && !S.c && !R.s) && canRomance(a, b); };
/** what the last talk leaves behind; p began it */
function afterwards(p, q, d) {
  const k = rel(p, q).last, S = SOCIAL[k], P = rel(p, q), Q = rel(q, p); if (!S || little(q)) return;
  if (d > 5 && Q.u && ['hug', 'compliment', 'flowers', 'advice', 'toast', 'show'].includes(k)) Q.u = Math.max(0, Q.u - 1);
  if (k === 'letdown' || k === 'spurn') { letDown(p, q, k === 'letdown', 1); return; } if (!canRomance(p, q)) return;
  if (S.rom && d < 0) { if (!P.c && !partnerOf(p) && P.d >= crushAt(p, q)) P.c = 1; if (!P.s) letDown(q, p, q.pers.nice + Q.d * .05 + rnd(-2, 2) > 4.5 && !isMad(q, p)); return; }
  if (d > 0 && !S.rom) for (const [x, y, R] of [[p, q, P], [q, p, Q]]) if (!R.c && R.d >= crushAt(x, y) && fancy(x, y) > .3 && !partnerOf(x) && !(partnerOf(y) && x.pers.nice > 3) && chance(.08)) { const pined = pines(y, x); R.c = 1; bubble(x, '😍'); ev(x, 'crush', y.id); if (x.hh) { remember(x, '😍', `Fell for ${y.first}`, 1); if (!y.rel[x.id].c) note(`${x.first} has fallen for ${y.first} and is telling nobody, very loudly`, '😍', x); } if (pined) wonOver(y, x); } // it can also happen without a single kiss
}
const KINDLY = [(a, b) => `${a.first} lets ${b.first} down gently. There is tea, and it helps a little`, (a, b) => `“You are lovely,” says ${a.first}, and ${b.first} knows what comes next`, (a, b) => `${a.first} explains to ${b.first} that it is not about the haircut`];
const HARSHLY = [(a, b) => `${a.first} laughs. ${b.first} was not telling a joke`, (a, b) => `“With you?” asks ${a.first}. ${b.first} will remember the tone`, (a, b) => `${a.first} turns ${b.first} down so loudly that the neighbours nod`];
const recall = (p, ic, tx, good) => { if (p.hh && !p.mem.some(m => m.tx === tx && m.day > day() - 5)) remember(p, ic, tx, good); };
/** a says no to b, kindly or not. Both keep it in mind. on: a chose to say it */
function letDown(a, b, kind, on) {
  const B = rel(b, a), c = B.c || 0; B.no = (B.no || 0) + (kind ? 1 : 2) + (on ? 2 : 0); if (kind) B.d = clamp(B.d + (on ? -5 : 5)); else { B.d = clamp(B.d - 10); B.l = clamp(B.l - 4); } if (on && c) B.c = kind ? c - 1 : 0; bubble(b, kind ? '😔' : '💔');
  if (!kind) { ev(b, 'spurned', a.id); if (b.pers.nice < 5 || c > 1) fury(b, a, 9); } if (!(a.hh || b.hh) || !on && B.nt > G.t - 480) return; B.nt = G.t;
  note(pick(kind ? KINDLY : HARSHLY)(a, b), kind ? '🍵' : '🙈', b, !kind); recall(b, kind ? '🍵' : '🙈', kind ? `Was let down gently by ${a.first}` : `Was laughed at by ${a.first}`, 0); recall(a, kind ? '🍵' : '🙈', kind ? `Let ${b.first} down gently` : `Laughed at the feelings of ${b.first}`, +kind);
}
SOCIAL.letdown = { n: 'Let down gently', ic: '🍵', cat: 'Friendly', base: 300, up: [1, 0], down: [-1, 0], dur: 12, b: ['🍵', '😔', '🌱'], if: (p, q) => pines(q, p) };
SOCIAL.spurn = { n: 'Crush all hope', ic: '🙈', cat: 'Mean', mean: 1, up: [-14, -6], dur: 7, b: ['🙅', '😂', '🙄'], if: (p, q) => pines(q, p) };
/** patience was rewarded: x has at last fallen for p */
function wonOver(p, x) { const R = rel(p, x), n = day() - (R.w ?? day()); delete R.w; delete R.no; ev(p, 'winover', x.id); if (p.hh) remember(p, '💘', `Won ${x.first} over`, 1); if (p.hh || x.hh) { burst(p.x, 1.8 + wyOf(p.z), wzOf(p.z), 40, ['#ff6d8f', '#ffb0c4', '#ffffff'], { v: 1.2, up: 1.8 }); note(n > 1 ? `It took ${p.first} ${n} days. Now ${x.first} sees it too` : `${p.first} was sure of it. Now ${x.first} is too`, '💘', p); } }
/** at midnight: the lifetime score follows the daily one a little, and feelings nobody looks after fade, on each side in its own time */
function drift(p, id, R) {
  const q = byId(+id), v = clamp((R.d - R.l) * .05, -1.2, 1.2); if (v > 0 || !R.kin) R.l = clamp(R.l + v); if (R.u) R.u = Math.max(0, R.u - .7); if (R.d + R.l < 76) delete R.o;
  if (q && !R.kin && !R.s && R.d > 0 && !little(p) && !little(q)) { const f = fancy(p, q); R.d = clamp(R.d + f); if (f < -.2) R.l = clamp(R.l + f * .4); }
  if (R.c && q && !canRomance(p, q)) R.c = 0; if (!R.c) { delete R.w; return; } const c = R.c, lone = q && pines(p, q); if (lone) { R.w ??= day(); if (R.d > 0) R.d = clamp(R.d - 1.5); } else { delete R.w; delete R.no; }
  if (homeOf(p)?.wait > day()) return; if (c === 1 && R.d < 35 || c === 2 && R.l < 35 || lone && (R.no > 2 || day() - R.w > 6 + c * 3 + (p.asp === 'family' ? 3 : p.asp === 'romance' ? -3 : 0)) && chance(.4)) { R.c = lone ? c - 1 : 0; if (!R.c && q) overIt(p, q, R, lone); }
}
function overIt(p, q, R, lone) {
  delete R.w; delete R.no; ev(p, 'overit', q.id); if (R.s) { ev(q, 'unloved', p.id); recall(p, '🥀', `Fell out of love with ${q.first}`, 0); recall(q, '🥀', `Lost the love of ${p.first}, somewhere between the dishes`, 0); if (p.hh || q.hh) note(`${p.first} is no longer in love with ${q.first}. It went quietly, like the good teaspoons`, '🥀', p, 1); return; }
  if (!lone || !p.hh) return; R.l = clamp(R.l - 5); p.aspS = clamp(p.aspS + 8); recall(p, '🩹', `Got over ${q.first}`, 1); note(`${p.first} is over ${q.first}. The pillow may be washed again`, '🩹', p);
}

/* ---------- sighs, letters and visits ---------- */
POSE.sigh = (T, t, r) => { POSE.idle(T, t, r); const k = Math.max(0, Math.sin(t * 1.25)); T.chest[0] = .13 - k * .2; T.head[0] = .2 - k * .34; T.head[2] = .12; T.armL[0] = T.armR[0] = -.4 - k * .06; T.foreL[0] = T.foreR[0] = -1.75; T.armR[1] = .6; T.armL[1] = -.6; T.armL[2] = .1; T.armR[2] = -.1; };
/** a thought with the face of q in it */
function musing(p, q, ic = '💘') { if (p.away || speed > 2 || film) return; overs.filter(o => o.p === p && o.k === 'b').forEach(o => o.t = 0); const o = { p, k: 'b', el: el('div', 'bub think wish', wishPic({ a: q.id, ic })), t: 3.4 }; o.el.setAttribute('aria-hidden', 'true'); $('#overs').append(o.el); overs.push(o); }
const PINING = [(p, q) => `${p.first} has been thinking about ${q.first} for twenty minutes. The kettle has given up`, (p, q) => `${p.first} is writing the name ${q.first} on a steamed-up window`, (p, q) => `${p.first} sighs in the direction of ${q.first}. It is the third sigh today`];
const pineAct = q => ({ n: 'Sigh', ic: '💘', who: q.first, key: 'pine', auto: true, gen: function* (a) {
  if (!q.away && dist(a, q) > 5) yield* goto(a, [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => [Math.floor(q.x) + x * 3, Math.floor(q.z) + z * 3]).filter(c => cost[pi(...c)] < 3)); yield* ownSpot(a); if (!q.away) a.face = angTo(a, q.x, q.z); musing(a, q);
  if (a.hh && !(G.hearts.day['pine' + a.id] > day() - 3)) { G.hearts.day['pine' + a.id] = day(); note(pick(PINING)(a, q), '💘', a); } babble(a, 'soft'); let n = 5; yield* wait(a, 14, { pose: 'sigh', r: { fun: -.3, social: -.2 }, tick: dt => { if ((n -= dt) < 0) { n = 6; musing(a, q, pick(['💘', '💭', '💔'])); } } });
} });
const flame = p => { const l = Object.keys(p.rel).filter(i => p.rel[i].c).map(i => byId(+i)).filter(q => q && pines(p, q)); return l.sort((a, b) => p.rel[b.id].l - p.rel[a.id].l)[0]; };
/** once a minute: now and then somebody in love has to stop for a moment */
function heartRules() {
  for (const p of present()) if (grown(p) && !p.svc && !p.ghost && p._pine !== day() + (hour() > 15 ? .5 : 0) && !p._cur && !p._q.length && !p._hold && (G.opts.will || !p.hh) && Math.min(p.needs.bladder, p.needs.hunger, p.needs.energy) > -30 && chance(.05)) { const q = flame(p); if (!q) continue; p._pine = day() + (hour() > 15 ? .5 : 0); enqueue(p, p.hh && atHome(q) && !G.out && lettersTo(p).includes(q) && chance(.3) ? billetAct(p, q) : pineAct(q)); }
}
/** whom p could write to */
const lettersTo = p => grown(p) ? towns().filter(q => p.rel[q.id]?.met && canRomance(p, q) && (p.rel[q.id].c || p.rel[q.id].d > 25) && !G.hearts.mail.some(m => m.a === p.id && m.b === q.id)) : [];
const billetAct = (p, q, no) => { const o = nearest(p, 'mailbox'); return { n: no ? 'Post a gentle no' : 'Post a love letter', ic: no ? '🍵' : '💌', who: q.first, key: 'billet', auto: false, save: ['billet', q.id, +!!no], gen: function* (a) {
  if (!o || !(yield* use(a, o))) return; yield* wait(a, 6, { pose: 'read', prop: 'book' }); snd('mail'); G.hearts.mail = G.hearts.mail.filter(m => m.a !== q.id || m.b !== a.id);
  if (no) { letDown(a, q, true, 1); return; } G.hearts.mail.push({ a: a.id, b: q.id, t: G.t + rnd(1000, 1600), k: 'ask' }); note([`A love letter to ${q.first} is on its way, with three crossings-out and too many stamps`, `A love letter to ${q.first} is on its way. The first four attempts are in the wastepaper basket`, `A love letter to ${q.first} is on its way. The envelope was closed, opened and closed again`][Math.floor(G.t / 1440) % 3], '💌', a);
} }; };
RESUME.billet = (p, i, no) => { const q = byId(i); return q && billetAct(p, q, no); };
ACTS.billet = { n: 'Write a love letter', ic: '💌', ok: p => p.hh && !G.out && (lettersTo(p).length > 0 || suitors(p).length > 0), to: p => [...suitors(p).map(q => ({ n: `A gentle no to ${q.first}`, ic: '🍵', f: () => order(billetAct(p, q, 1)) })), ...lettersTo(p).slice(0, 12).map(q => ({ n: q.first, ic: p.rel[q.id].c ? '😍' : '👤', f: () => order(billetAct(p, q)) }))], gen: function* () { } }; OBJ.mailbox.acts.push('billet');
/** who has written to p and is waiting? */
const suitors = p => G.hearts.mail.filter(m => m.k === 'due' && m.b === p.id).map(m => byId(m.a)).filter(q => q && pines(q, p));
const COURT = [(a, b) => `Dear ${b.first}, I have thought about how to say it, and then about who else could say it. Nobody wanted to. I like you. A lot. Yours, ${a.first}`, (a, b) => `Dear ${b.first}, this is not a love letter. It only looks like one, smells like one and has a heart on the back. Yours, ${a.first}`, (a, b) => `Dear ${b.first}, whenever you walk past, I water the same flower. It has drowned. Please say something. ${a.first}`];
const REPLY = [(a, b) => `Dear ${a.first}, I have read your letter four times, once upside down. The answer is yes, whatever the question was. Your ${b.first}`, (a, b) => `Dear ${a.first}, at last. I had begun to think that I would have to write it myself. Your ${b.first}`];
const ALAS = [(a, b) => `Dear ${a.first}, that was the nicest letter I have had this year, and the water company tried hard. But no. Your friend ${b.first}`, (a, b) => `Dear ${a.first}, I like you the way one likes a good bench: gladly, and not every evening. Let us stay friends. ${b.first}`];
function mailRound(H) {
  if (H < 9 || H > 18) return; for (const m of G.hearts.mail.filter(m => G.t >= m.t)) {
    G.hearts.mail.splice(G.hearts.mail.indexOf(m), 1); const a = byId(m.a), b = byId(m.b); if (!a || !b || a.hh === b.hh) continue; const A = rel(a, b), B = rel(b, a);
    if (m.k === 'due') { if (!pines(a, b) || !b.hh || (A.lt > m.s || B.lt > m.s)) continue; A.no = (A.no || 0) + 2; A.d = clamp(A.d - 10); letterFrom(a.first, `Dear ${b.first}, please forget the letter. A goose wrote it. Kind regards, ${a.first}`); recall(b, '✉️', `Never answered the letter from ${a.first}`, 0); continue; }
    if (!a.hh || !canRomance(a, b)) continue; const v = acceptChance(a, b, SOCIAL.flirt, 'flirt') + 12 + rnd(-18, 18); if (v > 0 && (B.d > 12 || B.c)) { letterFrom(b.first, pick(REPLY)(a, b)); shift(a, b, [12, 5], [14 * takes(b, a, 1), 6]); hearts(a, b); recall(a, '💌', `Got an answer from ${b.first}`, 1); a.aspS = clamp(a.aspS + 8); }
    else if (b.pers.nice > 4 && v > -45) { letterFrom(b.first, pick(ALAS)(a, b)); letDown(b, a, true); } else { A.no = (A.no || 0) + 1; A.d = clamp(A.d - 8); recall(a, '📭', `Wrote to ${b.first} and never got an answer`, 0); note(`No answer from ${b.first}. ${a.first} has checked the mailbox four times. It is still a mailbox`, '📭', a, 1); }
  }
  const D = G.hearts.day, on = (k, n, c) => !(D[k] > day() - n) && chance(c), sad = () => { const l = []; for (const q of towns()) if (grown(q) && atHome(q)) for (const p of fam()) if (pines(q, p)) l.push([q, p]); return l.length && pick(l); };
  if (H < 12 && on('letter', 4, .3)) { const x = sad(); if (x && !G.hearts.mail.some(m => m.a === x[0].id)) { D.letter = day(); letterFrom(x[0].first, pick(COURT)(...x)); G.hearts.mail.push({ a: x[0].id, b: x[1].id, s: G.t, t: G.t + 4300, k: 'due' }); recall(x[1], '💌', `Got a love letter from ${x[0].first}`, 1); } }
  if (H > 10 && !G.event && on('visit', 3, .12)) { const x = sad(), [q, p] = x || []; if (x && !p.away && !asleep(p) && !present().some(o => !o.hh && !o.svc)) { D.visit = day(); invite(q, EXCUSE[(q.exc = q.exc == null ? irnd(0, EXCUSE.length - 1) : q.exc + 1) % EXCUSE.length]); q.visit = G.t + 150; enqueue(q, hoverAct(p)); } }
}
const EXCUSE = ['is returning a bowl. It is not one of yours', 'wants to borrow sugar and has brought sugar', 'happened to be passing, for the fourth time', 'would like to know whether the street is loud enough'];
const HOVER = [(q, p) => `${q.first} is admiring the lamp next to ${p.first}. For eleven minutes now`, (q, p) => `${q.first} asks ${p.first} about the weather and then about the weather tomorrow`, (q, p) => `${q.first} says goodbye to ${p.first} and stays where ${they(q)} is`];
/** stands about near p and does not say it */
const hoverAct = p => ({ n: 'Say it, or not', ic: '😳', who: p.first, key: 'hover', auto: false, gen: function* (a) {
  for (let i = 0; i < 3 && !p.away && pines(a, p); i++) { yield* goto(a, around(p)); if (p.away) return; a.face = angTo(a, p.x, p.z); if (i === 1) note(pick(HOVER)(a, p), '😳', a); bubble(a, pick(['😳', '☕', '🌦️'])); yield* wait(a, 5, { pose: 'talk' }); musing(a, p); babble(a, 'soft'); yield* wait(a, 8, { pose: 'sigh' }); }
} });
/** does q want to go out with p? The answer holds for a few hours */
function saysNo(p, q, kind) {
  if (q.hh && kind !== 'date' || !big(q)) return false; const R = rel(q, p); if (R.s && !isMad(q, p) || !isMad(q, p) && R.d + (R.c || 0) * 15 + fancy(q, p) * 10 > (kind === 'date' ? 8 : -8) && !(R.nope > G.t - 180)) return false;
  if (!(R.nope > G.t - 180)) { R.nope = G.t; if (kind === 'date') { rel(p, q).no = (rel(p, q).no || 0) + 1; ev(p, 'reject'); } hurt(p, q, -4, 0); } snd('no', q); bubble(q, '🙅'); note(pick([(a, b) => `${a.first} has to wash the cat tonight. ${b.first} knows that there is no cat`, (a, b) => `${a.first} would love to, says ${a.first}, and stays where ${they(a)} is. ${b.first} has understood`])(q, p), '🙅', q); return true;
}
listen('hourly', (_, H) => { if (!G.out && !G.trip) mailRound(H); }); listen('everyMinute', heartRules);
listen('newGame', () => { for (const [a, b, d, l, c] of UNEVEN) { const p = lane1(a), q = lane1(b); if (p && q) Object.assign(rel(p, q), { d, l }, c ? { c } : {}); } });

/* ---------- both directions at a glance ---------- */
/** what a feels for b: [picture, word, colour] */
function viewOf(a, b) { const R = a.rel[b.id] || { d: 0, l: 0 }, m = (R.d + R.l) / 2; return R.f > G.t ? ['💢', 'Furious', '#cb4526'] : R.c > 1 ? ['❤️', 'In love', '#d9486b'] : R.c ? ['😍', 'Crush', '#e0708c'] : m >= 62 ? ['💛', 'Devoted', '#3fa05a'] : m >= 38 ? ['😊', 'Fond', '#5bb36b'] : m >= 12 ? ['🙂', 'Friendly', '#8fc06a'] : m > -12 ? ['😐', 'So-so', '#b5ab92'] : m > -35 ? ['🙁', 'Cool', '#7f9fb8'] : ['😠', 'Hostile', '#cb4526']; }
/** two lines with a small face in front: what p feels for q, and what q feels for p */
function bothWays(p, q) {
  const m = (a, b) => { const R = a.rel[b.id]; return R ? (R.d + R.l) / 2 : 0; }, odd = pines(p, q) || pines(q, p) || Math.abs(m(p, q) - m(q, p)) > 27;
  return `<div class="ways${odd ? ' odd' : ''}">${[[p, q], [q, p]].map(([a, b]) => { const [ic, w, c] = viewOf(a, b), R = a.rel[b.id] || { d: 0, l: 0 }; return `<div class="way" title="${esc(`${a.first} → ${b.first}: ${w}`)}"><img src="${portrait(a)}" alt=""><span><em>${ic}</em> <u>${w}</u></span><i style="--l:${(R.l + 100) / 2}%;--d:${(R.d + 100) / 2}%;--c:${c}"></i></div>`; }).join('')}${odd ? '<s>one-sided</s>' : ''}</div>`;
}
WANTS.push(
  ['winover', q => `Win ${q} over`, '💘', 2600, { romance: 6, family: 3, popularity: 2, pleasure: 2 }, p => grown(p) ? names(others(p, q => pines(p, q))) : []],
  ['soc:letdown', q => `Let ${q} down gently`, '🍵', 700, { family: 3, knowledge: 2, fortune: 2, popularity: 2, pleasure: 1 }, p => grown(p) ? names(others(p, q => pines(q, p))) : []],
  ['overit', q => `Get over ${q}`, '🩹', 900, { family: 2, knowledge: 3, fortune: 3, pleasure: 2, romance: 1 }, p => grown(p) ? names(others(p, q => pines(p, q) && p.rel[q.id].no > 1)) : []],
);
FEARS.push(
  ['spurned', q => `Being laughed at by ${q}`, '🙈', 1600, p => names(others(p, q => pines(p, q)))],
  ['unloved', q => `${q} falling out of love`, '🥀', 3000, p => { const q = partnerOf(p); return q && q.rel[p.id]?.c ? [q.id] : []; }],
);
Object.assign(DREAD, { spurned: () => 3, unloved: p => { const q = partnerOf(p); return q && rel(q, p).l < 45 ? 4 : .6; } }); Object.assign(STIRS, { spurned: { overit: 4, 'soc:argue': 3 }, unloved: { 'soc:kiss': 4, 'soc:hug': 4, date: 4 } }); STIRS.crush.winover = 3;
/** wants and fears about somebody who has died, left or changed go away: the first list needs its own condition, the second at least a chance of love */
const ONLYIF = ['engage', 'marry', 'winover', 'overit', 'soc:letdown', 'birthday', 'teach', 'private', 'carlesson', 'job', 'grade', 'growwell', 'badbirthday', 'unloved', 'cheated', 'spurned', 'breakup', 'gone'], FORLOVE = ['soc:flirt', 'soc:kiss', 'soc:serenade', 'steady', 'love'];
function canStill(p, w, all) {
  const n = typeof w.a === 'number', q = n && byId(w.a); if (n && !q || w.k === 'died' && !q.hh || FORLOVE.includes(w.k) && !canRomance(p, q) || w.k === 'steady' && partnerOf(p)) return false;
  if (!ONLYIF.includes(w.k)) return true; const l = all.find(W => W[0] === w.k)?.at(-1)(p) || []; return n ? l.includes(w.a) : l.length > 0;
}
{ const f = rollWants; rollWants = function (p) { p.wants = p.wants.filter(w => canStill(p, w, WANTS)); f(p); }; }
for (const n of ['bury', 'breakUp', 'takeAway']) listen(n, () => { for (const p of fam()) { if (!p.wants) continue; const l = p.wants.filter(w => canStill(p, w, WANTS)); p.fears = (p.fears || []).filter(w => canStill(p, w, FEARS)); if (l.length === p.wants.length) continue; p.wants = l; while (p.wants.length < 4) { const w = newWant(p); if (!w) break; p.wants.push(w); } } ui('wants'); });
listen('hourly', () => { const gone = w => typeof w.a === 'number' && !byId(w.a); for (const p of fam()) { if (![...p.wants || [], ...p.fears || []].some(gone)) continue; p.fears = (p.fears || []).filter(w => !gone(w)); p.wants = (p.wants || []).filter(w => !gone(w)); while (p.wants.length < 4) { const w = newWant(p); if (!w) break; p.wants.push(w); } ui('wants'); } }); // moved far away, or a friend from the holidays: nobody can give them flowers any more
/** who on the lane feels more, or less, than the other: [who, whom, today, long term, crush or love] */
const UNEVEN = [['Imani', 'Saga', -20, 72, 2], ['Saga', 'Imani', 22, 40], ['Gus', 'Odile', 62, 48, 1], ['Odile', 'Gus', 30, 32], ['Agnes', 'Gus', -34, -20], ['Gus', 'Agnes', 6, 8], ['Vera', 'Dario', -38, 10], ['Dario', 'Vera', 8, 40], ['Beatrix', 'Otto', 38, 30], ['Otto', 'Beatrix', 8, 6]];
/** older saves keep both directions as they are, and everybody who was a friend stays one */
listen('fillDefaults', () => {
  if (G.hearts) return; G.hearts = { mail: [], day: {} };
  for (const p of G.people) for (const i in p.rel) { const R = p.rel[i], q = byId(+i); if (q && (R.d + R.l) / 2 >= 38 && !isFriend(p, q)) R.o = 1; }
});

/* ---------- fury ---------- */
SOCIAL.slap = { n: 'Slap', ic: '🖐️', cat: 'Mean', mean: 1, mad: 1, up: [-16, -6], dur: 5, b: ['💢', '🖐️'], pose: 'box' };
function fury(w, x, hours) { const R = rel(w, x); R.f = Math.max(R.f || 0, G.t + hours * 60 * (1.4 - w.pers.nice * .08)); w._mad = G.t; }
/** an apology that was accepted takes a night off the anger */
function calmDown(w, x) { const R = rel(w, x); if (R.f > G.t) R.f = Math.max(G.t + 1, R.f - 720); }
/** p and q were tender with each other: who saw it? */
function caught(p, q) {
  for (const w of present()) {
    if (w === p || w === q || w.ghost || w.svc || !big(w) || asleep(w) || dist(w, p) > 9 || roomAt(w.x, w.z) !== roomAt(p.x, p.z)) continue; const c = partnerOf(w) === p ? p : partnerOf(w) === q ? q : null, o = c === p ? q : p;
    if (!c) { const h = [p, q].find(x => w.rel[x.id]?.c && canRomance(w, x)); if (h && w._jeal !== day()) { w._jeal = day(); hurt(w, h === p ? q : p, -14, -4); bubble(w, '💔'); } continue; }
    const known = isMad(w, c) && isMad(w, o), R = rel(w, c); hurt(w, c, known ? -12 : -45, known ? -4 : -18); hurt(w, o, known ? -8 : -30, known ? -2 : -10); bubble(w, '💔'); w._mad = G.t; if (known) continue;
    fury(w, c, R.s === 'married' ? 48 : 30); fury(w, o, 24); note(`${w.first} saw everything`, '💔', w, 1); ev(w, 'cheated', c.id); if (w.hh) remember(w, '💔', `Caught ${c.first} with ${o.first}`, 0); if (R.s !== 'married') breakUp(w, c);
    if (!w._hold && (G.opts.will || !w.hh)) { stopAll(w); enqueue(w, socialAct('slap', c, true)); }
  }
}
/** two who cannot bear each other any more */
const sour = (a, b) => rel(a, b).d + rel(b, a).d < -80 && rel(a, b).l + rel(b, a).l < 50;
/** after three evenings like that one of the couple brings it up. An answer changes something; without one it may simply end */
function crisis(p, q) {
  const A = rel(p, q), B = rel(q, p), over = () => { A.sour = B.sour = 0; };
  dialog({ ic: '🥀', title: `${p.first} and ${q.first}`, text: `“We have not said one kind word to each other for days,” says ${p.first} to the kitchen table. ${q.first} is standing right behind it.`, esc: () => { over(); if (chance(.4)) breakUp(p, q); else note(`Nobody answers ${p.first}. One can hear the fridge`, '🥀', p, 1); }, buttons: [
    ['Talk it out', () => { over(); if (chance(.45 + (A.l + B.l) / 400 + (p.skills.charisma + q.skills.charisma) * .015 + (p.pers.nice + q.pers.nice - 10) * .02)) { for (const R of [A, B]) { R.f = 0; R.d = Math.max(R.d, 5); R.l = clamp(R.l + 12); } for (const [x, y] of [[p, q], [q, p]]) remember(x, '🪴', `Talked all evening with ${y.first} and stayed`, 1); note(`${p.first} and ${q.first} talk until the soup is cold. It is a beginning`, '🪴', p); } else { for (const R of [A, B]) R.d = clamp(R.d + 15); note(`${p.first} and ${q.first} talk it over. The neighbours now know everything, too`, '🗯️', p, 1); } }],
    ['Three days of peace and quiet', () => { over(); A.room = B.room = day() + 3; note(`${p.first} and ${q.first} go round each other for three days, politely`, '🚪', p); }, 'ghost'],
    ['Separate', () => { over(); breakUp(p, q); }, 'ghost']] });
}
listen('hourly', (_, H) => {
  if (H === 6) for (const p of fam()) for (const i in p.rel) { const R = p.rel[i]; if (!R.room) continue; if (R.room < day()) { delete R.room; continue; } R.d = clamp(R.d + 16); R.l = clamp(R.l + 3); }
  if (H < 18 || H > 21 || G.out || G.trip || G.event || modal) return; for (const p of fam()) { const q = partnerOf(p); if (!q?.hh || p.id > q.id) continue; const R = rel(p, q); if (H === 18) R.sour = sour(p, q) && !(R.room > day()) ? (R.sour || 0) + 1 : 0; if (R.sour > 2 && !p.away && !q.away && !asleep(p) && !asleep(q)) return rel(p, q).d <= rel(q, p).d ? crisis(p, q) : crisis(q, p); }
});
/** once an hour anger that has run out turns back into something better */
function coolOff() { for (const p of G.people) for (const i in p.rel) { const R = p.rel[i]; if (!R.f || R.f > G.t) continue; R.f = 0; const q = byId(+i); if (!q) continue; R.d = clamp(R.d + 18); R.l = clamp(R.l + 5); if (p.hh || q.hh) note(`${p.first} is no longer furious with ${q.first}`, '🕊️', p); } }

/* ---------- waiting for a baby ---------- */
const BELLY = { hunger: 1.5, energy: 1.35, bladder: 1.5, comfort: 1.3 }, bellyOf = p => p.preg ? G.t - p.preg.t0 > 2700 ? 2 : G.t - p.preg.t0 > 1300 ? 1 : 0 : 0;
/** at home until the baby is here, on full pay */
const onLeave = p => !!p.preg && (bellyOf(p) > 0);
/** three days, and preferably not in the middle of the night */
function dueAt(t) { let d = t + 4320 + irnd(-120, 120); const h = (d / 60) % 24; if (h < 7 || h > 20.5) d += ((h < 7 ? 7 : 31) - h) * 60 + irnd(30, 240); return d; }
const expect = (m, f) => { m.preg = { t0: G.t, t: dueAt(G.t), by: f.id, sp: 0 }; };
function* wishBaby(p, q) {
  yield* doSocial(p, q, 'hug'); if (dist(p, q) > 2.5) return; if (rel(p, q).d < 40 || isMad(q, p)) { bubble(q, '🙅'); return; } if (p.preg || q.preg || G.stork) { note('There is already one on the way', '🍼', p); return; }
  const m = [p, q].find(x => x.g === 'f' && x.age === 'adult'), f = [p, q].find(x => x.g === 'm'); for (const x of [p, q]) bubble(x, m && f ? '❤️' : '👶'); burst(p.x, 1.8 + wyOf(p.z), wzOf(p.z), 50, ['#ffd9e2', '#cfe8ff', '#ffffff'], { v: 1.3, up: 2 });
  if (m && f) { if (chance(f.age === 'elder' ? .5 : .8)) { expect(m, f); snd('want'); note(`${p.first} and ${q.first} wished for a baby. Something in the air says yes`, '🍼', p); } else { snd('no', p); note(`${p.first} and ${q.first} wished for a baby. Not this time`, '🍼', p); } return; }
  G.stork = { t: G.t + 1440 + rnd(0, 300), par: [p.id, q.id] }; snd('want'); note(`${p.first} and ${q.first} wrote to the stork. Expect a delivery tomorrow`, '🪽', p);
}
RESUME.wish = (p, i) => { const q = byId(i); return q && !q.away && { n: 'Wish for a baby', ic: '🍼', auto: false, save: ['wish', i], gen: a => wishBaby(a, q) }; };
/** the same body in another size, without a jump */
function reshape(p) { const o = p._r; freshRig(p); if (o) for (const k of ['phase', 'cur', 'y', 'lay', 'tt', 'fNow']) if (o[k] !== undefined) p._r[k] = o[k]; if (o?.propName) setProp(p._r, o.propName); }
function bellyRules(p) {
  const B = p.preg; if (!B || p.away || p._dying) return; const s = bellyOf(p), idle = !p._hold && !p._busySoc && !p._rush && !asleep(p) && (!p._cur || p._cur.a.auto);
  if (!B.k && (G.t - B.t0 > 420 || B.sp) && !asleep(p)) { B.k = 1; note(`${p.first} is expecting a baby!`, '🍼', p); snd('fanfare'); for (const x of [p, byId(B.by)]) if (x?.hh) { remember(x, '🍼', 'A baby is on the way', 1); x.aspS = clamp(x.aspS + (x.asp === 'family' ? 25 : 5)); } }
  if (s !== (p.look.preg || 0)) { p.look.preg = s; if (p._r) reshape(p); if (s === 1) note(p.job && !p.job.pt ? `${p.first}’s belly is showing. From now on at home, on full pay` : `${p.first}’s belly is showing`, '🍼', p); }
  if (s < 2 && B.sp < 5 && idle && hour() > 6 && hour() < 20 && G.t - (B.sick || B.t0) > 200 && chance(.012)) { B.sp++; B.sick = G.t; stopAll(p); enqueue(p, queasy()); }
  if (G.out || G.trip) return; if (!B.warn && B.t - G.t < 420 && !asleep(p)) { B.warn = 1; note(`${p.first} can feel it: the baby comes today`, '🍼', p); }
  if (G.t < B.t || p._hold) return; if (p._cur?.a.key !== 'labour') { stopAll(p); p._q = []; if (p._cur) return; enqueue(p, labour()); }
}
const queasy = () => ({ n: 'Feel sick', ic: '🤢', key: 'sick', auto: true, gen: function* (a) { bubble(a, '🤢'); const t = nearest(a, 'toilet'), l = t && freeSlot(a, t) >= 0 ? cellsAround(t) : null; if (l) yield* goto(a, l, 1); if (t && l) { const [x, z] = center(t); a.face = angTo(a, x, z); } yield* wait(a, 9, { pose: 'crouch', r: { hygiene: -2, hunger: -1.5, comfort: -1.5 }, tick: dt => { if (chance(dt * .3)) bubble(a, '🤢'); } }); } });
const labour = () => ({ n: 'Have the baby', ic: '👶', key: 'labour', lock: 1, auto: false, gen: function* (a) {
  if (!a.preg) return; if (!a.preg.lab) { a.preg.lab = 1; note('The baby is coming!', '👶', a); snd('alarm'); }
  for (const q of present()) if (q !== a && q.hh && big(q) && !q._hold && !q._busySoc && (!asleep(q) || q.id === a.preg.by)) { stopAll(q); enqueue(q, { n: 'Panic', ic: '😱', auto: true, gen: function* (b) { bubble(b, '😱'); yield* goto(b, around(a), 1); b.face = angTo(b, a.x, a.z); yield* wait(b, 24, { pose: b.pers.active > 5 ? 'flail' : 'cheer', until: () => !a.preg }); if (!a.preg) yield* wait(b, 6, { pose: 'cheer' }); } }); }
  for (let i = 0; i < 4; i++) yield* wait(a, 4, { pose: i % 2 ? 'cry' : 'flail', tick: dt => { if (chance(dt * .4)) bubble(a, pick(['💢', '😤', '💪', '🌊'])); } }); deliver(a); if (!armsOf(a)) yield* wait(a, 6, { pose: 'cheer' });
} });
function deliver(p) {
  const B = p.preg; if (!B) return; p.preg = null; delete p.look.preg; if (p._r) reshape(p); const n = p.needs; n.energy = clamp(n.energy - 35); n.hunger = clamp(n.hunger - 25); n.bladder = Math.max(n.bladder, 30);
  if (chance(.1) && famNext() < 7) birth([p.id, B.by], 2); birth([p.id, B.by], 1); // its question comes to lie on top, so the first one is named first
}

/* ---------- the same behind closed doors ---------- */
function offBirth(a, b) {
  const k = mkPerson({ age: 'baby', last: a.last, look: mixLook(a, b, 'f'), parents: [a.id, b.id].filter(Boolean), hid: a.hid }); k.away = { k: 'off' }; initRun(k); G.people.push(k); for (const p of [a, b]) if (p.rel) { setKin(p, k, 'child', 'parent'); for (const T of [rel(p, k), rel(k, p)]) { T.d = 60; T.l = 45; T.met = 1; } } for (const q of kidsOf(a)) if (q !== k) setKin(q, k, 'sibling');
  for (const q of fam()) if (a.parents.includes(q.id) || b.parents.includes(q.id)) { setKin(q, k, 'family'); rel(q, k).met = rel(k, q).met = 1; ev(q, 'grandchild'); remember(q, '👶', `Became a grandparent: ${k.first}`, 1); note(b.rel ? `${full(a)} and ${b.first} have a baby: ${k.first}` : `${full(a)} has a baby: ${k.first}`, '👶', q); } news(b.rel ? `${full(a)} and ${full(b)} have a baby, ${k.first}` : `${full(a)} has a baby, ${k.first}`, '👶');
}
/** bellies of the neighbours; families you have played wait for you */
function townBellies() { for (const p of towns()) { if (!p.preg || homeOf(p)?.played) continue; if (G.t < p.preg.t) { const s = bellyOf(p); if (s !== (p.look.preg || 0) && atHome(p)) { p.look.preg = s; dropRig(p._r); p._r = null; } continue; } const f = info(p.preg.by) || { look: p.look, parents: [] }; p.preg = null; delete p.look.preg; dropRig(p._r); p._r = null; if (membersOf(homeOf(p) || { id: -1 }).length < 8) offBirth(p, f); else news(`${full(p)} has a baby. There are eight in that house already, so the cot stands at the grandparents’ by the sea`, '👶'); } }
