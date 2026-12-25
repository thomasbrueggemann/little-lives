/* The lane and us: what they say about the family that is played, rumours that reach us, neighbours who ring for a
   reason of their own, evenings at their house, the weekly paper, and the people who come for work.

   per household  rep  { kind: 0-100 }  what they say, fading by 5 % a day · repw { kind: 'party' } why
                  owe  [{ i: who, x: which thing, d: since }]  lent, not back yet
   G.lv           ears what we have heard { g, k, by, t, d, a: ids, v: 1 true, -1 nonsense }
                  next when somebody may ring again · nb whose house we are visiting · adv advice we gave
                  crew { post: id }  who does that work at the moment · pap the last weekly paper */

/* ---------- what they say about us, and what comes of it ---------- */
const LANEREP = { kind: '💛', host: '🎉', cook: '🍰', famous: '🏆', odd: '🎩', gossip: '🤫', noisy: '📯', scandal: '🫖', sharp: '🌶️', stingy: '🔒' };
Object.assign(HF, { rep: {}, repw: {}, owe: [] });
/** it counts for more when it is new; from 30 on they talk about it */
function laneRep(k, n, why) {
  const R = G.rep || (G.rep = {}), was = R[k] || 0; R[k] = clamp(was + n, 0, 100); if (why) (G.repw || (G.repw = {}))[k] = why; if (R[k] < .5) delete R[k];
  if (was < 30 && R[k] >= 30 && G.lv) { const p = fam().find(grown) || fam()[0]; if (p) laneRumour('us ' + k, [p]); }
}
const laneSays = k => G.rep?.[k] || 0, laneTop3 = () => Object.keys(G.rep || {}).filter(k => LANEREP[k] && G.rep[k] >= 12).sort((a, b) => G.rep[b] - G.rep[a]);
const LANEDEED = { 'soc:prank': ['odd', 8], fight: ['sharp', 5], 'soc:flowers': ['kind', 4], 'soc:advice': ['kind', 3], breakup: ['scandal', 9], burgled: ['famous', 4], promo: ['famous', 5], newdish: ['cook', 5] };
buildHook('ev', (g, p, k, a) => { g(p, k, a); const D = LANEDEED[k]; if (!p.hh || !G.lv) return; if (D && !(k === 'fight' && byId(a)?.hh)) laneRep(D[0], D[1], k.replace('soc:', '')); if (k === 'soc:gossip') laneGossip(p, byId(a)); else if (k === 'soc:chat' && chance(.22)) laneHear(p, byId(a)); if (k === 'soc:chat' || k === 'soc:joke' || k === 'soc:advice') { const q = byId(a); if (q?.crewk) laneStory(p, q); } if (k === 'soc:prank') { const q = byId(a); if (q && !q.hh) G.lv.mad = [q.id, day() + irnd(1, 3)]; } });
buildHook('endEvent', g => { const E = G.event, l = E && evLevel(E.s), out = !!G.out; g(); if (!E || out || !isParty(E)) return; if (l > 1) laneRep('host', [0, 0, 12, 20, 30][l], 'party'); if (l > 1 && fam().some(p => p.skills.cooking > 5)) laneRep('cook', 9, 'party'); if (l > 2 || hour() > 22 || hour() < 5) laneRep('noisy', 14, 'party'); });
listen('caught', (_, p, q) => { if ((p.hh || q.hh) && (partnerOf(p) && partnerOf(p) !== q || partnerOf(q) && partnerOf(q) !== p) && !(G.repw?.sd === day())) { G.repw.sd = day(); laneRep('scandal', 12, 'heart'); } });
/** once an hour: music after half past ten carries across the lane */
function laneNoise(H) { if (G.out || H > 1 && H < 23) return; if (L.objs.some(o => o.music && isA(o, 'stereo') && !o.broken && G.t - (o.on || -999) < 60) || L.objs.some(o => isA(o, 'drums') && o._u?.some(Boolean))) laneRep('noisy', 7, 'music'); }
buildHook('acceptChance', (g, p, q, S, k) => { const v = g(p, q, S, k); return p.hh && !q.hh && G.rep ? v + clamp((laneSays('kind') + laneSays('host') + laneSays('famous')) * .07 - (laneSays('sharp') + laneSays('gossip') * .6 + laneSays('stingy') * .6) * .09, -9, 9) : v; });
buildHook('orderFood', (g, p, u) => { const m = G.money; g(p, u); const v = Math.floor((m - G.money) * .1); if (v > 0 && laneSays('kind') >= 40) { pay(v); note(`The shop takes ${money(v)} off. One hears only good things about you`, '💛', p); } });

/* ---------- rumours that reach us ---------- */
const laneEar = g => laneState().ears.find(e => e.g === g.i);
/** q lets something slip, if there is anything p does not know yet */
function laneHear(p, q) {
  const S = laneState(); if (!p || !q || q.hh) return null; const g = S.gos.find(g => g.kn[q.id] && !laneEar(g) && !(g.a.includes(p.id) && !g.k.startsWith('us'))); if (!g) return null; const t = laneTale(g, q); if (!t) return null;
  S.ears.unshift({ g: g.i, k: g.k, by: q.id, n: q.first, t, d: day() + 1, a: g.a.slice(), v: 0 }); S.ears.length = Math.min(S.ears.length, 14); bubble(q, '🤫'); note(`${q.first}: “${t}”`, '👂', q); return g;
}
/** gossip works both ways: first one hears, then one gives */
function laneGossip(p, q) {
  if (laneHear(p, q) || !q || q.hh) return; const S = laneState(), e = S.ears.find(e => !e.k.startsWith('us') && !e.a.includes(q.id) && S.gos.some(g => g.i === e.g && !g.kn[q.id])), e2 = S.ears.find(e => e.k === 'affair' && e.a.some(i => partnerOf(byId(i) || {}) === q)); if (!e && !e2) return;
  laneRep('gossip', 7, 'gossip'); if (e2) { const x = e2.a.map(byId).find(x => x && partnerOf(x) === q), z = byId(e2.a.find(i => i !== x.id)); if (z && !laneSoft(q) && laneTie(x, z)?.k === 'affair') { laneFound(q, x, z, p); note(`${q.first} goes very quiet and then goes home`, '🕵️', q, 1); goHome(q); remember(p, '🕵️', laneTx('told', { p: q }), 0); } return; }
  const g = S.gos.find(g => g.i === e.g); g.kn[p.id] ||= [0, e.by]; laneHand(g, p, q); note(`${q.first} knows it now, too. It will be all over the lane by noon`, '🤫', q); if (g.kn[q.id]?.[0]) for (const i of g.a) { const x = byId(i); if (x && !x.hh) { rel(x, p).d = clamp(rel(x, p).d - 6); } }
}
/** p asks the person concerned to their face */
function laneTrue(p, q, e) {
  const g = laneState().gos.find(g => g.i === e.g), ok = !g || (g.kn[e.by]?.[0] || 0) < 1, nice = q.pers.nice + q.pers.outgoing > 8; e.v = ok ? 1 : -1; feel(q, p, ok ? nice ? 7 : -9 : 4, ok && nice ? 5 : 0); rel(p, q).met = rel(q, p).met = 1; bubble(q, ok ? '😳' : '😄'); note(`${q.first}: “${laneTx(ok ? nice ? 'true yes' : 'true no' : 'true nonsense')}”`, ok ? '😳' : '😄', q);
}
const laneAskAct = (q, e) => ({ n: 'Ask whether it is true', ic: '👂', save: ['laneask', q.id, e.g], gen: function* (a) { let d = 0; yield* withPerson(a, q, function* () { pose(a, 'talk'); reactPose(q, 'listen'); yield* wait(a, 6, { tick: dt => { if (chance(dt * .4)) bubble(a, '❓'); } }); d = 1; }); if (d) laneTrue(a, q, e); } });
RESUME.laneask = (p, i, g) => { const q = byId(i), e = laneState().ears.find(e => e.g === g); return q && !q.away && e ? laneAskAct(q, e) : null; };

/* ---------- somebody rings the bell. who(p): the visitor, or [visitor, something] · o: what each answer brings ----------
   & they like each other more · $ money · S food · f fun · r.kind+5 reputation · k.logic a little skill · in: comes in · m0 a memory with the answer */
function laneFx(s, p, q, a) {
  for (const t of s.split(' ')) { let m; if (t === 'in') laneIn(p, q); else if ((m = /^([&$Sf])(-?\d+)$/.exec(t))) { const n = +m[2]; if (m[1] === '&') { feel(q, p, n, n / 2); feel(p, q, n * .7, n / 3); } else if (m[1] === '$') pay(n); else if (m[1] === 'S') G.stock = clamp(G.stock + n, 0, foodCap()); else p.needs.fun = clamp(p.needs.fun + n); } else if ((m = /^r\.(\w+)([+-]\d+)$/.exec(t))) laneRep(m[1], +m[2], 'door'); else if ((m = /^k\.(\w+)$/.exec(t))) p.skills[m[1]] = Math.min(10, p.skills[m[1]] + .3); else if ((m = /^m(\d)$/.exec(t))) remember(p, a[1], a[0], +m[1]); }
}
const laneIn = (p, q) => { q.visit = G.t + rnd(110, 170); stopAll(q); enqueue(q, { n: 'Visit', ic: '🚪', auto: true, gen: function* (a) { yield* goto(a, [doorCell().inn]); } }); };
/** somebody who could come now. People whose story has not begun yet may ring, too: that changes nothing in their lives */
const laneNear = f => laneDraw(towns().filter(q => atHome(q) && big(q) && homeOf(q) && !homeOf(q).played && !unwell(q) && f(q)), q => 1 + q.pers.outgoing * .3 + (q.rel && fam().some(p => p.rel[q.id]?.met) ? 2 : 0)), laneLike = (p, q) => rel(q, p).d;
const laneJob = q => JOBS[q.job.t].t[q.job.level];
/** the small odd requests: "~knock 0" and so on in 0c-de-lane.js hold title, question, two answers and what follows */
const LANEKNOCK = [['$-20 &8 r.kind+6', '&-4 r.stingy+5'], ['S1 &8 r.kind+3', '&-1'], ['&5 f6 r.odd+3', '&4'], ['in &12 r.kind+5', 'k.mechanical &4'], ['&2', 'S-1 f10 &5'], [() => chance(.3) ? [2, '$-5 S6 f14'] : '$-5 &3', '&-2'], ['&10 r.kind+4 k.body', '&3 f4'], ['&-3 k.cooking r.sharp+3', '&9 S3'], ['f14 &10 k.charisma r.odd+4', '&1'], ['S6 &6', 'S2 &8 r.cook+6']];
const LANEVISIT = {
  cake: { w: () => day() < 5 && !G.lv.wel ? 9 : .8 + laneSays('kind') / 40, who: p => laneNear(q => grown(q) && q.pers.nice > 3 && laneLike(p, q) > -5), prop: 'lanecake', o: ['in &12 S4 f8 m1', '&4 S4'], on: () => { G.lv.wel = 1; } },
  borrow: { w: () => G.owe.length > 2 || laneSays('stingy') > 50 ? 0 : 1.6, who: p => { const q = laneNear(q => grown(q) && !G.owe.some(e => e.i === q.id)); return q && [q, irnd(0, laneBook().lend.length - 1)]; }, v: x => ({ u: laneBook().lend[x] }), o: [(p, q, x) => { G.owe.push({ i: q.id, x, d: day() }); return '&9 r.kind+7'; }, '&-6 r.stingy+9'] },
  noise: { w: () => laneSays('noisy') > 18 ? 3 : 0, who: p => laneNear(q => grown(q) && q.pers.playful < 7), o: ['&7 r.noisy-14', '&-13 r.noisy+9 f10', (p, q) => chance(.3 + p.skills.charisma * .07) ? 'in &14 r.noisy-6 r.host+6' : [3, '&-6 r.odd+6']] },
  crush: { w: 1.4, who: p => laneAbout(p, (q, S) => laneTies(q), q => { const r = towns().find(r => rel(q, r).c && !rel(q, r).s && laneFree(q) && laneFree(r) && laneLives(r)); return r; }), o: [(p, q, r) => laneTold(p, q, r, 'crush', () => laneState().plan.push([20, 'flowers', q.id, r])), (p, q, r) => { if (chance(.5)) rel(q, byId(r)).c = 0; return '&5 k.charisma'; }] },
  feud: { w: 1.6, who: p => laneAbout(p, 0, q => laneFeud(q)), o: [(p, q, r) => laneTold(p, q, r, 'feud', () => laneState().plan.push([20, 'cake', q.id, r])), (p, q, r) => { const T = laneTie(q, byId(r)); if (T) T.d = day(); return '&6 r.sharp+5'; }, (p, q, r) => { const x = byId(r); if (!chance(.35 + p.skills.charisma * .06 + laneSays('kind') / 250)) { feel(q, p, -6); feel(x, p, -6); return [3, 'k.charisma']; } lanePeace(q, x, 0, p); feel(x, p, 12, 6); return '&12 r.kind+14 m1'; }] },
  hurt: { w: 2, who: p => laneAbout(p, 0, q => laneTies(q).find(([x, T]) => T.k === 'hurt' && T.w === q.id)?.[0]), o: [(p, q, r) => { const x = byId(r); feel(q, x, 34, 12); feel(x, q, 14, 6); return laneTold(p, q, r, 'hurt'); }, (p, q, r) => { lanePart(q, byId(r), 'affair'); return '&8 r.scandal+4'; }] },
  party: { w: () => hour() > 15 && hour() < 20 ? 2.4 + laneSays('host') / 30 - laneSays('sharp') / 30 : 0, who: p => laneNear(q => grown(q) && laneLike(p, q) > 8 && !homeOf(q).hol && membersOf(homeOf(q)).filter(atHome).length), o: [(p, q) => { const h = homeOf(q); laneVisitHome(h, 1); return '&6'; }, '&-2'] },
  job: { w: 1.6, who: p => p.age === 'adult' && !p.job && laneNear(q => q.job && !q.mate && !q.job.pt && laneLike(p, q) > 0), v: (x, q) => ({ u: laneJob(q) }), o: [(p, q) => { p.job = { t: q.job.t, level: clamp(q.job.level - 2, 0, 2), perf: 10 }; p.jDay = p.jBack = day(); ev(p, 'job'); remember(p, '💼', `Started as ${laneJob(p)}`, 1); tipDid('job'); ui('all'); return '&10'; }, '&1'] },
  child: { w: () => hour() > 13 && hour() < 19 ? 2.2 : 0, who: p => { const k = fam().find(k => k.age === 'child' && !k.away && !asleep(k)); const q = k && laneDraw(towns().filter(q => atHome(q) && q.age === 'child' && laneLives(q)), q => 1); return q && [q, k.id]; }, r: 1, o: [(p, q, k) => { const c = byId(k); q.visit = G.t + 150; enqueue(c, socialAct('joke', q)); feel(q, c, 12, 8); feel(c, q, 12, 8); return 'in'; }, '&-2'] },
  love: { w: 1.6, who: p => { for (const x of fam().filter(x => grown(x) && !x.away && !asleep(x) && !partnerOf(x))) { const q = laneNear(q => !laneSoft(q) && laneFree(q) && !laneLate(q) && canRomance(x, q) && laneYears(x, q) && (rel(q, x).c || fancy(q, x) > .1 && rel(q, x).d > 5)); if (q) return [q, x.id]; } }, r: 1, prop: 'laneflowers', o: [(p, q, x) => { const y = byId(x); rel(q, y).c = 1; feel(q, y, 14, 8); feel(y, q, 12, 5); rel(y, q).met = rel(q, y).met = 1; return 'in'; }, (p, q, x) => { const y = byId(x); rel(q, y).c = 0; feel(q, y, -4); return 'f0'; }] },
  tell: { w: 1.4, who: p => laneNear(q => q.pers.outgoing > 5 && laneState().gos.some(g => g.kn[q.id] && !laneEar(g) && !g.a.includes(q.id))), o: [(p, q) => { laneHear(p, q); return 'in &7 r.gossip+3'; }, '&-3 r.kind+3'] },
  sorry: { w: 3, who: p => { const e = G.owe.find(e => day() - e.d > 5), q = e && byId(e.i); return q && atHome(q) && q.pers.neat < 6 ? [q, e.x] : null; }, v: x => ({ u: laneBook().lend[x] }), o: [(p, q, x) => { G.owe = G.owe.filter(e => e.i !== q.id); return '&4 S2'; }, (p, q, x) => { G.owe = G.owe.filter(e => e.i !== q.id); return '&9 r.kind+4'; }] },
  knock: { w: 4.5, who: p => { const S = G.lv, K = LANEKNOCK, l = K.map((_, i) => i).filter(i => !(S.kn || []).includes(i)), i = pick(l.length ? l : K.map((_, i) => i)), q = laneNear(q => grown(q) && laneLike(p, q) > -25); return q && [q, i]; }, on: x => { const S = G.lv; (S.kn ||= []).push(x); if (S.kn.length > 7) S.kn.shift(); } },
};
/** somebody who trusts us a little and has this on their mind */
const laneAbout = (p, _, f) => { const l = towns().filter(q => laneLives(q) && grown(q) && !laneSoft(q) && laneLike(p, q) > -8).sort(() => rnd() - .5); for (const q of l) { const r = f(q); if (r && !laneSoft(r) && laneLives(r)) return [q, r.id]; } return null; };
/** our advice is taken, and later we hear how it went */
function laneTold(p, q, r, k, f) { f?.(); laneState().adv = [q.id, p.id, r, k, day() + 2]; return '&7 k.charisma'; }
function laneAdvice() {
  const S = laneState(), A = S.adv; if (!A || day() < A[4]) return; S.adv = null; const [q, p, r] = A.map(byId); if (!q || !p?.hh || !r) return; const R = rel(q, r), good = A[3] === 'crush' ? !!R.s : A[3] === 'feud' ? laneTie(q, r)?.k !== 'feud' : laneTie(q, r)?.k !== 'hurt' && R.s; feel(q, p, good ? 13 : -9, good ? 8 : -2); letterFrom(q.first, laneTx(`adv ${good ? 1 : 0}`, { p, q, r })); if (good) laneRep('kind', 9, 'advice');
}
/** the question at the door. Asked again after loading */
function laneAsk1(k, q, p, x) {
  const V = LANEVISIT[k], r = V.r || ['crush', 'feud', 'hurt'].includes(k) ? byId(x) : null, kn = k === 'knock', B = laneBook(), v = { p, q, r, ...(V.v?.(x, q)) }, key = kn ? 'knock ' + x : 'v ' + k, T = B[key], tx = l => laneFill(l, v), O = kn ? LANEKNOCK[x] : V.o, bt = kn ? [T[2], T[3]] : B[key + ' o'], A = kn ? T.slice(4) : B[key + ' a'];
  dialog({ ic: `<img class="lport" src="${portrait(q)}" alt="">`, title: tx(T[0]), text: tx(kn ? T[1] : T[1 + (q.id + day()) % (T.length - 1)]), ask: ['lane', q.id, k, p.id, x], esc: false, buttons: O.map((o, i) => [tx(bt[i]), () => { q._asked = 1; let e = typeof o === 'function' ? o(p, q, x) : o, n = i; if (Array.isArray(e)) [n, e] = e; const t = A[n] && tx(A[n]); const was = q.visit; laneFx(e, p, q, [t, LANEIC[k] || '🚪']); if (t) note(t, '🚪', q); if (!/\bin\b/.test(e) && q.visit === was && !G.trip) goHome(q); ui('all'); }, i ? 'ghost' : 'main']) });
}
carHook('askAgain', (g, a) => { if (a[0] !== 'lane') return g(a); const q = byId(a[1]), p = byId(a[3]); if (q && p && LANEVISIT[a[2]]) { if (q.away) { q.away = null; } laneAsk1(a[2], q, p, a[4]); } });
const laneRingAct = (k, pid, x) => ({ n: 'Visit', ic: '🚪', auto: false, save: ['lanering', k, pid, x], gen: function* (a) {
  const d = doorCell(), pr = LANEVISIT[k].prop; if (pr) a._carry = pr; yield* goto(a, [d.out]); pose(a, 'wave', pr || null); bubble(a, '👋'); snd('bell'); yield* wait(a, 3); for (let w = 0; (modal || G.event) && w < 40;) w += yield; const p = byId(pid)?.away ? fam().find(q => grown(q) && !q.away) : byId(pid); a._carry = null; if (!p || G.trip || G.event) { goHome(a); return; } rel(a, p).met = rel(p, a).met = 1; laneAsk1(k, a, p, x); yield* wait(a, 1);
} });
RESUME.lanering = (p, k, pid, x) => LANEVISIT[k] ? laneRingAct(k, pid, x) : null;
/** may somebody ring now, and who has a reason? */
function laneKnock(H) {
  const S = laneState(); if (G.t < S.next || H < 9 || H > 20 || G.out || G.trip || G.event || modal || G.calls.some(c => c.st === 1) || !chance(.3) || present().some(q => !q.hh && !q.ghost && q.visit)) return; const l = fam().filter(p => grown(p) && !p.away && !asleep(p) && !p._dying && !unwell(p)); if (!l.length) return; const p = l.find(p => p.id === G.sel) || pick(l);
  const ks = Object.keys(LANEVISIT).filter(k => k !== S.lastk), wt = Object.fromEntries(ks.map(k => { const w = LANEVISIT[k].w; return [k, typeof w === 'function' ? w() : w]; })); for (let n = 0; n < 4; n++) { const k = laneDraw(ks, k => wt[k]); if (!k) break; wt[k] = 0; const w = LANEVISIT[k].who(p); if (!w) continue; const [q, x] = Array.isArray(w) ? w : [w, 0]; laneRing(k, q, p, x); return; } S.next = G.t + 300;
}
function laneRing(k, q, p, x) { const S = laneState(); S.lastk = k; S.next = G.t + rnd(1.1, 2.5) * 1440; LANEVISIT[k].on?.(x); bring(q, chance(.5) ? -8 : LW + 8); q.visit = G.t + 90; enqueue(q, laneRingAct(k, p.id, x)); }

/* ---------- things that were lent ---------- */
function laneOwed() {
  for (const e of [...G.owe]) { const q = byId(e.i), n = day() - e.d; if (!q) { G.owe = G.owe.filter(x => x !== e); continue; } if (q.hh) { G.owe = G.owe.filter(x => x !== e); continue; } if (n > 2 && atHome(q) && chance(.05 + q.pers.neat * .03)) { G.owe = G.owe.filter(x => x !== e); G.stock = clamp(G.stock + 2, 0, foodCap()); feel(q, fam().find(grown) || fam()[0], 4, 3); note(laneTx('lend back', { q, u: laneBook().lend[e.x] }), '🪜', q); return; } }
}
/** can I have it back? Somebody untidy or unfriendly remembers it differently */
function laneBackAsk(p, q, e) { G.owe = G.owe.filter(x => x !== e); const ok = chance(.45 + q.pers.nice * .05 + p.skills.charisma * .02), x = laneBook().lend[e.x]; feel(q, p, ok ? 1 : -9, 0); feel(p, q, ok ? 3 : -14, -3); if (!ok) laneRep('sharp', 5, 'lend'); note(laneTx(ok ? 'lend yes' : 'lend no', { q, u: x }), '🪜', q, !ok); }

/* ---------- whoever is played a prank thinks of something, too ---------- */
OBJ.laneforks = { n: 'Forks in the lawn', d1: 'One can eat in the garden now.', w: 1, d: 1, env: -4, p: 0, cols: ['#c9d2d6'], layer: 'item', acts: ['lanepull'], sys: 1 };
MODEL.laneforks = () => [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => { const x = (i % 3 - 1) * .3, z = (Math.floor(i / 3) - 1) * .3; return [B(.012, .17, .006, STEEL, x, 0, z), B(.05, .012, .006, STEEL, x, .17, z), ...[-.021, 0, .021].map(a => B(.007, .07, .005, STEEL, x + a, .18, z))]; });
function laneForks() {
  const S = G.lv, q = S.mad && byId(S.mad[0]); if (!S.mad || day() < S.mad[1] || G.out || G.trip) return; S.mad = null; if (!q || q.hh || !atHome(q)) return; let n = 0; S.fork = q.id;
  for (let i = 0; i < 60 && n < 3; i++) { const x = irnd(1, LW - 2), z = irnd(LD - 7, LD - 2); if (!roomAt(x, z) && walkable(x, z) && !L.objs.some(o => o.x === x && o.z === z)) { addObj('laneforks', x, z); n++; } } if (n) { feel(q, fam()[0], 6); note(`Forks are standing in our lawn, in neat rows. Across the road ${q.first} is watering something that is not thirsty`, '🍴', q); }
}
ACTS.lanepull = { n: 'Pull out the forks', ic: '🍴', ad: { room: 8 }, auto: p => big(p) ? 3 + p.pers.neat * .8 : -99, ok: big, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o))) || !L.objs.includes(o)) return; p.face = angTo(p, o.x + .5, o.z + .5); yield* wait(p, 12, { pose: 'tend', r: { fun: .4 }, tick: dt => { if (chance(dt * .3)) bubble(p, pick(['🍴', '😤', '😆'])); }, until: () => !L.objs.includes(o) }); if (!L.objs.includes(o)) return; removeObj(o); snd('drop', p); if (L.objs.some(o => o.type === 'laneforks')) return; const q = byId(G.lv.fork), n = irnd(25, 29); if (q && p.hh) { const t = `${p.first} has pulled out ${n} forks. One of them had a name on it: ${q.first}`; note(t, '🍴', p); remember(p, '🍴', t, 0); } } };

/* ---------- an evening at their house ---------- */
const laneNb = () => G.homes.find(h => h.id === G.lv?.nb);
Object.defineProperty(PLACES, 'nb', { configurable: true, enumerable: false, get: () => ({ n: 'The house next door', ic: '🏠', d: 'It smells of somebody else’s soup there.', h: [9, 24], fee: 0, crowd: [0, 0] }) }); // not listed among the places of the town
Object.defineProperty(LOTS, 'nb', { configurable: true, enumerable: false, value: () => { const h = laneNb(), m = h ? membersOf(h) : []; L = h?.lot ? JSON.parse(JSON.stringify(h.lot)) : h ? homeDecor(h, HOUSES[h.k](m)) : emptyLot(); } });
/** why nobody opens, or nothing */
function laneShut(h) { const m = membersOf(h).filter(q => atHome(q) && big(q)); return !m.length ? 'Nobody is in' : hour() < 9 || hour() > 21 ? 'Too late to ring there, or too early' : !m.some(q => fam().some(p => p.rel[q.id]?.met && rel(q, p).d > -15)) && laneSays('sharp') + laneSays('scandal') > 60 ? 'Somebody is in. The curtain has just moved' : ''; }
function laneVisitHome(h, party) {
  if (G.trip || G.event) { note('Not while the house is full of guests', '🎉'); return; } const w = laneShut(h); if (w && !party) { note(w, '🏠'); return; } const l = fam().filter(p => canGo(p, 'nb') && !asleep(p) && !unwell(p)); if (!l.length) { note('Nobody is free to go', '🚗'); return; } laneState().nb = h.id; laneState().fete = party ? 1 : 0;
  if (party) { const g = l.filter(p => p.needs.energy > 5), s = g.includes(selP()) ? [selP(), ...g.filter(p => p !== selP())] : g; travel('nb', (g.length ? s : l).map(p => p.id)); } else goOut('nb');
}
buildHook('fillPlace', g => {
  if (G.out.pl !== 'nb') return g(); const S = laneState(), h = laneNb(), m = h ? membersOf(h).filter(q => atHome(q) && !little(q)) : [], put = (q, n) => { bring(q, 0); const c = insideCell(); q.x = c[0] + .5; q.z = c[1] + .5; q.visit = G.t + n; for (const k in NEEDS) q.needs[k] = Math.max(q.needs[k], 55); };
  for (const q of m) put(q, 2000); const us = fam().filter(p => !p.away), host = m.find(grown) || m[0]; for (const q of m) for (const p of us) rel(p, q).met = rel(q, p).met = 1; if (!host) return;
  if (S.fete) { S.fete = 0; for (const q of lanePals(host).concat(towns().filter(q => grown(q) && laneLives(q) && !laneFeud(host) && rel(host, q).d > 10)).filter((q, i, l) => atHome(q) && q.away && grown(q) && l.indexOf(q) === i).slice(0, 4)) put(q, irnd(150, 300)); for (const o of L.objs) if (isA(o, 'stereo')) { o.on = G.t + 200; o.music = 1; } const c = insideCell(), t = L.objs.find(o => isA(o, 'table')); G.food = { at: t ? cellsAround(t) : [c], amt: 60, q: 3 + host.skills.cooking * .6, n: 10, until: G.t + 300 }; startEvent('outing', us.find(p => p.id === G.sel) || us[0], m.concat(present().filter(q => q.visit && !m.includes(q))).map(q => q.id), 250); note(laneTx('fete', { q: host }), '🎉', host); for (const p of us) if (big(p)) ev(p, 'party'); }
  else { note(laneTx('visit', { q: host }), '🏠', host); feel(host, us[0], 3, 3); }
});
buildHook('arrive', g => { if (G.out.pl !== 'nb') g(); });
buildHook('tickOut', g => { if (G.out.pl === 'nb' && hour() >= 23.5 && !G.trip) { note(laneTx('late'), '🕰️'); travel('home', fam().filter(p => !p.away).map(p => p.id)); return; } return g(); });
listen('travel', (_, to) => { if (to === 'nb' && G.trip) note(laneTx('drive'), '🚗'); });

/* ---------- people with work on the lane. look and character, so that they stay who they are ---------- */
const LANECREW = {
  post: { ic: '📮', g: 'f', pers: [6, 8, 7, 5, 8], job: 'order', look: { skin: 3, hair: 'ponytail', hairc: 1, top: 'jacket', topc: 5, bottom: 'trousers', botc: 6 } }, paper: { ic: '📰', g: 'm', pers: [3, 7, 9, 8, 6], age: 'teen', look: { skin: 1, hair: 'messy', hairc: 3, top: 'tee', topc: 1, bottom: 'shorts', botc: 6 } },
  cleaner: { ic: '🧹', g: 'm', pers: [10, 3, 6, 3, 7], job: 'culinary' }, fixer: { ic: '🔧', g: 'f', pers: [4, 6, 8, 7, 5], job: 'science' }, gardener: { ic: '✂️', g: 'm', pers: [5, 2, 6, 4, 9], job: 'art' }, nanny: { ic: '🧸', g: 'f', pers: [7, 6, 5, 9, 8], job: 'medicine' },
  fireman: { ic: '🧯', g: 'm', pers: [6, 7, 9, 6, 7], job: 'athletics' }, police: { ic: '🚓', g: 'f', pers: [8, 5, 7, 2, 6], job: 'order' }, doctor: { ic: '🩺', g: 'm', pers: [7, 4, 4, 6, 7], job: 'medicine' },
}, laneCrewKey = p => G.lv?.crew && Object.keys(G.lv.crew).find(k => G.lv.crew[k] === p.id);
/** who does this work at the moment. Whoever gives it up is followed by somebody new */
function laneCrew(k) {
  const S = laneState(), C = S.crew || (S.crew = {}); let q = byId(C[k]); if (q && !q.hh && !homeOf(q)) return q; const was = q, D = LANECREW[k], old = G.people.find(p => p.svc === k), B = laneBook()['crew ' + k], n = S.crewn?.[k] || 0, [a, b] = B[0].split('/')[n % 2].split(' ').slice(-2), g = n % 2 ? D.g === 'f' ? 'm' : 'f' : D.g; (S.crewn ||= {})[k] = n + 1;
  q = old || mkPerson({ g, age: D.age || 'adult', look: { ...(D.look || SVC[k].look), ...(g === 'm' && (D.look || SVC[k].look).bottom === 'skirt' ? { bottom: 'trousers' } : {}) }, pers: D.pers }); q.first = a; q.last = b; if (old && old.g !== g) { q.first = SVC[k].names[old.g === 'f' ? 0 : 1].replace('Dr. ', ''); S.crewn[k] = 2; } q.bio = B[1]; q.crewk = k; q.days = 3; if (!old) { q.away = { k: 'off' }; initRun(q); G.people.push(q); } C[k] = q.id; delete q.svc; if (was) news(laneTx('crew new', { p: was, q }), D.ic); return q;
}
buildHook('svcPerson', (g, k) => { if (!LANECREW[k] || !G.lv) return g(k); const q = laneCrew(k); q.svc = k; return q; });
buildHook('moveIn', (g, q) => { const k = q.crewk; delete q.svc; delete q.crewk; if (k && !q.job && q.age === 'adult' && LANECREW[k].job) q.job = { t: LANECREW[k].job, level: 2, perf: 20 }; return g(q); });
/** off duty they are neighbours like everybody else: one can ring them up, meet them in the café, marry them */
function laneDuty() { const C = G.lv?.crew; if (C) for (const k in C) { const q = byId(C[k]); if (q?.svc && q.away && !G.calls.some(c => c.id === q.id && c.st)) { delete q.svc; if (q.visit) q.visit = null; } } }
/** three parts of their story, one at a time, to whoever they like */
function laneStory(p, q) {
  const k = laneCrewKey(q), S = laneState(), D = S.sto || (S.sto = {}); if (!k || !p.hh || !grown(p)) return; const n = D[k]?.[0] === q.id ? D[k][1] : 0, B = laneBook()['crew ' + k], d = rel(q, p).d; if (n > 2 || (S.crewn?.[k] || 0) % 2 === 0 || d < [8, 24, 42][n] || D[k]?.[2] === day() || modal) return; D[k] = [q.id, n + 1, day()];
  dialog({ ic: `<img class="lport" src="${portrait(q)}" alt="">`, title: full(q), text: laneFill(B[2 + n], { p, q }), ask: ['lanestory', q.id, p.id, n], buttons: n < 2 ? [['Listen', NIL]] : [[B[5], () => laneStoryEnd(p, q, k, 0)], [B[6], () => laneStoryEnd(p, q, k, 1)]] }); feel(p, q, 6, 6);
}
function laneStoryEnd(p, q, k, i) { const t = laneFill(laneBook()['crew ' + k][7 + i], { p, q }); feel(q, p, 16, 16); feel(p, q, 10, 10); remember(p, LANECREW[k].ic, t, 1); laneRep('kind', 8, 'advice'); dialog({ ic: LANECREW[k].ic, title: full(q), text: t, buttons: [['Close', NIL]] }); laneState().log.unshift({ d: day() + 1, ic: LANECREW[k].ic, t, a: [q.id], k: 'crew' }); }
carHook('askAgain', (g, a) => { if (a[0] !== 'lanestory') return g(a); const q = byId(a[1]), p = byId(a[2]), k = q && laneCrewKey(q); if (p && k) { laneState().sto[k] = [q.id, a[3], -1]; laneStory(p, q); } });
/** who likes the family does not charge for the last half hour */
for (const k of ['cleaner', 'fixer', 'gardener', 'nanny']) { const f = SVC[k].bye; SVC[k].bye = (q, c) => { f?.(q, c); const p = fam().find(p => rel(q, p).d > 30); if (p) { pay(15); note(`${q.first} gives ${money(15)} back. Friends do not pay for the last half hour`, LANECREW[k].ic, q); } }; }

/* ---------- the weekly paper ---------- */
const LANEBIG = { '🕯️': 9, '👶': 7, '🏘️': 6, stay: 5, wed: 9, leave: 8, found: 8, apart: 7, came: 6, cup: 6, engaged: 5, hol: 4, car: 4, house: 5, split: 4, fall: 4, feud: 3, peace: 4, jobless: 3, pals: 2, learn: 2, mend: 3 };
function lanePaper() {
  const S = laneState(), D = day() + 1, l = S.log.filter(e => e.d > D - 8 && e.k !== 'crew').concat(G.news.filter(n => n.d > D - 8 && !'🚚📦📰'.includes(n.ic) && !S.log.some(e => e.t === n.t)).map(n => ({ ...n, k: n.ic }))).sort((a, b) => (LANEBIG[b.k] || 1) - (LANEBIG[a.k] || 1)), B = laneBook(), us = laneTop3()[0], said = S.gos.filter(g => Object.keys(g.kn).length).slice(0, 3).map(g => laneTale(g, byId(+Object.keys(g.kn).at(-1)) || {})).filter(Boolean), n = (S.pap?.n || 0) + 1, at = (l, i) => l[(i * 7 + n * 5) % l.length];
  S.pap = { n, d: D, l: l.slice(0, 5).map(e => [e.ic, e.t]), s: said, u: us || '', ads: [0, 1, 2].map(i => at(B.ad, i)).filter((x, i, a) => a.indexOf(x) === i), c: LANECUP.indexOf(laneCup()), r: 0 };
}
/** the paper has come: the child throws it, or it simply lies there */
function lanePaperDay(H) { if (weekday() !== 6 || H !== 7 || G.lv.pap?.d === day() + 1 || day() < 2) return; lanePaper(); if (!G.out && !G.trip) note('“The Hedge” has come, the weekly paper of the lane. It lies in the mailbox', '📰'); }
/** a horoscope that is the same all week for the same sign */
const laneStars = p => { const l = laneBook().stars, i = Object.values(SIGNS12).indexOf(signOf(p)); return l[(i * 5 + (laneState().pap?.n || 0) * 3) % l.length]; };

listen('dialog', (_, o) => { if (G.lv && o.ask && !String(o.ask[0]).startsWith('lane')) G.lv.next = Math.max(G.lv.next, G.t + 240); });
listen('fillDefaults', () => { G.rep = G.rep || {}; G.repw = G.repw || {}; G.owe = G.owe || []; });
listen('hourly', (_, H) => { if (!G.plot) return; laneDuty(); laneNoise(H); if (H === 7) laneForks(); lanePaperDay(H); if (H === 11) { laneOwed(); laneAdvice(); } laneKnock(H); });
