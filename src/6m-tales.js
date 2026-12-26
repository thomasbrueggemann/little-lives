/* ============================================================
   The tales: more stories for 6c-story.js, and somebody who tells them

   The texts stand in 0c-de-tales.js and are read when the first one is needed.
   What happens stands here. tale(key, [size, tone, theme], cast, steps, more) puts a plot into PLOTS:
     size   1 a moment, 2 some days, 3 weeks · tone  -1 hard, 0, 1 bright · theme  two of the same do not follow each other
     cast   () => people or null · more  { near: 1 it answers to something that has just happened, again, w, … }
     steps  one per question: a list with one entry per button, or a function (p, q, r, x) that returns the list,
            or { o: list, tx: number of the text to use instead, b: another block }. null as an entry hides the button
   An entry says in short what follows. The person stands behind the first letter, p if none does:
     $-60 money · f12 fq12 fun · e s z energy, company, washing · S6 food · k.cooking a skill · j20 work · i.cold an illness
     &20 p and q like each other more, &r20 p and r, &q20 q and r · L5 p and the lane · A8 fun for everybody at home
     m0 a good memory, b0 a bad one, c0 a line in the chronicle, w0 one in the news, l0:6 a letter in six days, all with that extra text
     o.vase a thing into the house, O.tree the garden, W.poster on a wall, x.lamp away with it · !q comes over · B40 on the bill
     n3 the next step in three days, g4:7 step 4 in seven · v.key remembers it here, u.ink:told for all houses · >0 this extra text is the answer
     ?55 this | that   a chance; ?45.cooking is better with the skill
   An entry can also be a function (p, q, r, x) that returns such a line, or [entry, may it be pressed?].

   The director (storyTime and newPlot at the end) decides when something comes and what.
   Saved: G.tl per household (log, act: last order of the player, bg card note: when the next may come, mail), G.tf for all houses
   ============================================================ */
Object.assign(HF, { tl: { log: [], act: 0, bg: 0, card: 0, note: 0, ch: 0, mail: [] } });
/** the texts: key → { ic, l: lines, x: extras } */
const TALES = () => {
  if (TALES.all) return TALES.all; const T = TALES.all = {}; let l, n = 0;
  for (const s of TALES_RAW.split('\n')) {
    const h = /^# ([~=])(\w*) ?(\S*)/.exec(s), i = s.indexOf(' = ');
    if (h) l = (T[h[1] === '=' ? 'card' + n++ : h[2]] = { ic: h[1] === '=' ? h[3] || s.slice(3) : h[3], l: [], x: [] }).l; else if (s === '#+') l = Object.values(T).at(-1).x; else if (s === '-') l.push(''); else if (i > 0) l.push(s.slice(0, i));
  }
  return T;
};
/** puts names and numbers in */
const talesFill = (t, who, v = {}) => { const he = (p, i) => (p?.g === 'f' ? ['she', 'her', 'her', 'She'] : ['he', 'him', 'his', 'He'])[i]; return t.replace(/\{([pqrhfnmk$tuv])(\d?)\}/g, (_, c, i) => c === 'h' ? i > 7 ? he(who[2], i > 8 ? 0 : 3) : he(who[i >> 2], i & 3) : c === 'f' ? G.fam : c === '$' ? money(v.$) : 'pqr'.includes(c) ? who['pqr'.indexOf(c)].first : v[c]); };
/** size, tone and theme of the stories in 6d-tales.js */
const TALES_OLD = { ring: [2, 1, 'love'], suit: [1, 0, 'work'], line: [1, 0, 'family'], spoons: [1, 0, 'odd'], letter: [1, 1, 'love'], tape: [1, 0, 'odd'], crumbs: [1, 0, 'odd'], band: [1, 1, 'friend'], affair: [2, -1, 'love'], debt: [2, -1, 'money'], feud: [2, -1, 'lane'], coat: [1, 0, 'loss'], parcel: [1, 0, 'lane'], essay: [1, 1, 'child'], idea: [2, 0, 'money'], will: [3, 0, 'age'], vase: [1, 0, 'child'], laundry: [2, 1, 'child'], purse: [1, 0, 'lane'], rumour: [2, -1, 'lane'], admirer: [2, 1, 'love'], dust: [1, 0, 'loss'], riddle: [3, 0, 'odd'], box: [2, 0, 'odd'] };
const talesKind = k => PLOTS[k]?.tl || TALES_OLD[k] || [3, 0, 'own'], talesFacts = () => G.tf ??= {};

{
  /* ---------- who is there ---------- */
  const home = f => fam().filter(p => !p.away && !p._dying && (!f || f(p))), one = f => pick(home(p => grown(p) && (!f || f(p)))), old = p => p.age === 'elder', teen = p => p.age === 'teen';
  const near = (p, f) => pick(towns().filter(q => atHome(q) && grown(q) && (!f || f(q)))), known = (p, f) => near(p, q => knows(p, q) && (!f || f(q)));
  const pair = (a, b) => a && b ? [a, b] : null, kid = (...a) => () => { const p = pick(home(p => a.includes(p.age))), l = p ? home(grown) : []; return pair(p, pick(l.filter(q => p.parents.includes(q.id))) || pick(l)); };
  const alone = p => (p = one(p)) && [p], beside = (f, g) => () => { const p = one(f); return pair(p, p && known(p, g && (q => g(p, q)))); };
  const couple = () => { for (const p of home(grown)) { const q = partnerOf(p); if (q?.hh && !q.away && grown(q)) return chance(.5) ? [p, q] : [q, p]; } return null; };
  const flat = () => { const l = home(p => grown(p) || teen(p)); for (const p of l.sort(() => rnd() - .5)) for (const q of l) if (p !== q && grown(p) && grown(q) && partnerOf(p) !== q && !p.parents.includes(q.id) && !q.parents.includes(p.id)) return [p, q]; return null; };
  const has = t => L.objs.some(o => isA(o, t)), room8 = () => famNext() < 8, done = (k, d = 2) => G.plot.done[k] != null && rested1(k, d), after = (k, from, to) => { const d = recent(k, to); return d && d.t < G.t - from * 1440 ? d : null; };
  const free = (a, b) => canRomance(a, b) && !partnerOf(a) && !partnerOf(b), some = n => G.people.find(p => p.first === n[0] && p.last === n[1]);

  /* ---------- things ---------- */
  /** the new thing glitters, and the camera looks at it */
  const show = (o, calm) => { if (!o) return null; o._u = []; meshObj(o); refreshRooms(); lotVer++; blockDirty = true; const [x, z] = center(o); if (!calm) snd('place'); if (!calm && mode === 'live') { showStorey(lvl(z)); cam.tx = x; cam.tz = wzOf(z); cam.tdist = Math.min(cam.tdist, 13); burst(x, .7, z, 22, ['#ffd36b', '#fff7d6', '#e58bb0'], { glow: 2, up: 2 }); } return o; };
  const lay1 = (type, x, z, r = 0) => { const o = { id: L.nid++, type, x, z, r, c: irnd(0, OBJ[type].cols.length - 1) }; L.objs.push(o); return o; };
  /** into the garden: a place with grass all around it, so that nobody has to climb over it */
  const outside = type => { refreshBlock(); const [w, d] = foot({ type, r: 0 }), l = []; for (let x = 1; x < LW - w; x++) for (let z = 1; z < LD - d; z++) { let ok = canPlace(type, x, z, 0); for (let a = -1; ok && a <= w; a++) for (let b = -1; ok && b <= d; b++) ok = !roomAt(x + a, z + b) && walkable(x + a, z + b) && !L.floor[idx(x + a, z + b)]; if (ok) l.push([x, z]); } const c = pick(l.filter(c => c[1] > 14)) || pick(l); return c && lay1(type, ...c); };
  const inside = type => squeeze(type) || outside(type);
  /** the walls at the back first: the camera stands in front of the house */
  const onWall = (type, p) => { let best, d = 1e9; for (let z = 0; z < topLvl() * STOREY + LD; z++) for (let x = 0; x < LW; x++) { if (!roomAt(x, z)) continue; const e = p && !p.away ? Math.hypot(p.x - x, p.z - z) + rnd(3) : -rooms[roomAt(x, z)].cells + rnd(9); for (let r = 0; r < 4; r++) if (e + (r > 1) * 9 < d && canPlace(type, x, z, r)) { best = [x, z, r]; d = e + (r > 1) * 9; } } return best && lay1(type, ...best); };
  const drop = (type, x) => { const l = L.objs.filter(o => isA(o, type) && !o._u?.some(Boolean)), o = l.find(o => o.id === x?.v[type]) || l.at(-1); if (!o) return; const [a, b] = center(o); burst(a, .5, b, 12, ['#e9e2d4', '#ffffff'], { v: .7 }); removeObj(o); lotVer++; refreshRooms(); };
  const tidy = () => { for (const o of L.objs.filter(o => o.type === 'dish' || o.type === 'puddle')) removeObj(o); lotVer++; refreshRooms(); };
  const dress = (p, o) => { Object.assign(p.look, o); p._pic = null; if (p._r && !p.away) freshRig(p); }, hair = (p, bold) => dress(p, { hair: pick((p.g === 'f' ? bold ? ['pixie', 'spiky', 'crop'] : ['bob', 'fringe', 'waves'] : bold ? ['spiky', 'buzz', 'quiff'] : ['side part', 'crop', 'short']).filter(h => h !== p.look.hair)) });
  /** something that comes to pass once while a step is told, not again after loading */
  const once = (x, f) => settled(x, () => (f(), 1));

  /* ---------- people who come and go ---------- */
  const newcomer = o => { const q = mkPerson(o); q.away = { k: 'off' }; initRun(q); G.people.push(q); return q; }, join = r => { r.hh = true; r.hid = G.home; r.away = null; r.jDay = r.jBack = r.wDay = r.back = day(); toKerb(r); freshRig(r); if (big(r)) rollWants(r); for (const p of fam()) if (p !== r) for (const [a, b] of [[p, r], [r, p]]) { const R = rel(a, b); R.met = 1; R.d = Math.max(R.d, 15); } note(`Welcome home, ${r.first}!`, '🧳', r); };
  /** leaves the lane for good: walks to the road and is not at home any more for anybody */
  const gone = q => { stopAll(q); q.hh = false; q.hid = -1; q.far = 1; if (G.sel === q.id) G.sel = fam()[0].id; if (!q.away) goHome(q); G.homes = G.homes.filter(h => h.id === G.home || membersOf(h).length); }, left = q => { dropRig(q._r); G.people = G.people.filter(p => p !== q); for (const p of G.people) delete p.rel[q.id]; };

  /* ---------- what the short lines mean ---------- */
  const up = (p, n, k) => { p.needs[k] = clamp(p.needs[k] + n); };
  function follow(s, x, B, cast) {
    let say; if (s[0] === '?') { const i = s.indexOf(' '), [n, k] = s.slice(1, i).split('.'), l = s.slice(i).split('|'); s = l[chance((+n + (k ? cast()[0].skills[k] * 4 : 0)) / 100) ? 0 : 1]; }
    for (const t of s.trim().split(/ +/)) {
      if (!t) continue; const who = cast(), [p, q, r] = who, [, c, w, a] = /^(.)([pqr](?=[-.\d]|$))?(.*)$/.exec(t), o = w ? who['pqr'.indexOf(w)] : p, n = parseFloat(a) || 0, k = a.slice(1), tx = () => talesFill(B.x[n], who, x.v), [i, d] = a.split(':');
      if (c === '$') pay(n); else if (c === 'f') lift1(o, n); else if (c === 'e') up(o, n, 'energy'); else if (c === 's') up(o, n, 'social'); else if (c === 'z') up(o, n, 'hygiene'); else if (c === 'S') G.stock = clamp(G.stock + n, 0, foodCap());
      else if (c === '&') { const [A, C] = w === 'r' ? [p, r] : w === 'q' ? [q, r] : [p, q]; if (A && C) { feel(A, C, n); if (Math.abs(n) > 9 && !C.away) bubble(C, n > 0 ? '💛' : '💢'); } } else if (c === 'L') { for (const q of towns().filter(q => atHome(q) && big(q)).sort(() => rnd() - .5).slice(0, 10)) feel(p, q, n); } else if (c === 'A') { for (const q of home(big)) lift1(q, n); }
      else if (c === 'k') { o.skills[k] = Math.min(10, o.skills[k] + 1); if (!o.away) float(o, '+1', '#5ec26a'); ev(o, 'skill', k); } else if (c === 'j') { if (o.job) o.job.perf = clamp(o.job.perf + n); } else if (c === 'i') catchIll(o, k, null, 1);
      else if (c === 'm' || c === 'b') o?.mem && remember(o, B.ic, tx(), c === 'm' ? 1 : 0, 1); else if (c === 'c') moment(B.ic, tx(), who.filter(q => q.hh || !q.away), 3, true, 3); else if (c === 'w') wag(tx()); else if (c === 'l') G.tl.mail.push({ t: G.t + d * 1440, tx: talesFill(B.x[+i], who, x.v) });
      else if (c === 'o' || c === 'O' || c === 'W') { const o = show((c === 'o' ? inside : c === 'O' ? outside : onWall)(k, p)); if (o) x.v[k] = o.id; } else if (c === 'x') drop(k, x); else if (c === '!') comes(o); else if (c === 'B') G.bill += n;
      else if (c === 'n') on(x, x.s + 1, n * rnd(.88, 1.15)); else if (c === 'g') on(x, +i, d * rnd(.88, 1.15)); else if (c === 'v') x.v[k] = 1; else if (c === 'u') talesFacts()[i.slice(1)] = d; else if (c === '>') say = n;
    }
    return say;
  }
  function step(key, i, f, x) {
    const cast = () => x.who.map(PLOTS[key].dead ? info : byId); let S = typeof f === 'function' ? f(...[0, 1, 2].map(i => cast()[i]), x) : f; if (!S) return null; if (!S.o) S = { o: S };
    const B = TALES()[S.b || key + (i || '')], T = B.l, who = cast(), fill = t => talesFill(t, cast(), x.v);
    return { ic: B.ic, t: T[0], tx: fill(S.tx != null ? B.x[S.tx] : T[1]), who, o: S.o.map((e, j) => {
      if (!e) return null; const [d, ok] = Array.isArray(e) ? e : [e], cost = !ok && typeof d === 'string' && /\$-(\d+)/.exec(d)?.[1];
      return [fill(T[2 + j * 2]), () => { let s = d; if (typeof d === 'function') s = d(...[0, 1, 2].map(i => cast()[i]), x); const say = follow(s || '', x, B, cast), p = byId(x.who[0]); if (p) bubble(p, B.ic); x.h = roofs(x); return fill(say == null ? T[3 + j * 2] : B.x[say]); }, cost ? afford(+cost) : ok];
    }).filter(Boolean) };
  }
  const tale = (key, tl, cast, steps, more) => { PLOTS[key] = { w: 1, again: tl[0] < 3 ? 80 : 0, tl, if: cast, ...more, s: steps.map((f, i) => (who, x) => step(key, i, f, x)) }; };

  /* ---------- moments ---------- */
  tale('tooth', [1, 1, 'child'], kid('child'), [['$-20 &12 m0', 'f10 &8 m1', '$-20 &10 mq2']], { w: 1.4 });
  tale('fringe', [1, 0, 'child'], kid('child'), [[[p => (hair(p), '$-45 f8 &4'), afford(45)], p => (hair(p, 1), 'f16 m0'), (p, q) => (hair(p, 1), hair(q, 1), '&14 m0 mq1')]], { w: 1.4 });
  tale('mural', [1, 1, 'child'], kid('toddler', 'child'), [['W.painting &4 m0', [p => { const r = roomAt(p.x, p.z) || roomAt(doorCell().inn[0], doorCell().inn[1]); for (const [k, i] of paperWork(r, 'plain')) L.walls[k][i] = 'plain'; rebuildLot(); lotVer++; return '$-60 f-6'; }, afford(60)], '&20 mq1']], { w: 1.4 });
  tale('word', [1, 1, 'child'], kid('toddler'), [['&8 fq6', 'c0 m1 &5', '&6 fq12 m1']], { w: 3, again: 0 });
  tale('glasses', [1, 1, 'age'], () => { const p = one(old); return pair(p, p && pick(home(q => q !== p && big(q)))); }, [[[p => { dress(p, { glasses: pick([1, 2, 3].filter(g => g !== p.look.glasses)) }); return '$-90 f6 m0'; }, afford(90)], 'f10 &12 m0', '&14']], { w: 1.8 });
  tale('song', [1, 0, 'love'], couple, [['&8 f4', '&-12 b0', '&15 f10 fq10 m0 mq0']], { w: 1.2 });
  tale('bailiff', [1, -1, 'money'], () => G.money < 320 && G.bill > 0 ? alone() : null, [[['x.lamp $140', () => has('lamp')], () => { G.bill = Math.round(G.bill / 2); return 'S-4 s10'; }, 'f18 e10 m0']], { w: 5 });
  tale('boss', [1, 0, 'work'], () => alone(p => p.job && G.money > 90), [['?45.cooking $-70 j30 f10 m2 | $-70 j-10 f-8 >0', '?55 $-25 j22 m2 | $-25 j-12 >1', 'j-8 f8']], { w: 1.2 });
  tale('rolls', [1, 1, 'lane'], () => alone(), [['S99 A3', 'L7 f12 w0', '$60 f4']]);
  tale('rota', [1, 0, 'home'], flat, [[() => (tidy(), '&-5 zq-6 f8'), '&8 f8', 'W.poster &6 fq6']], { w: 1.6 });
  tale('moon', [1, 1, 'child'], () => kid('child')()?.reverse(), [['&6 kq.creativity', '&-4 kq.logic', '&16 m0 mq0']], { w: 1.4 });
  tale('solo', [1, 0, 'alone'], () => { const p = fam().length < 2 && one(); return pair(p, p && near(p)); }, [['S-2 !q &14', 'f16 e6 m0', 'S6 k.cooking']], { w: 2.5 });
  tale('vases', [1, 1, 'love'], () => after('marry', .6, 8) && couple(), [[() => { for (let i = 0; i < 3; i++) show(inside('vase')); return 'A5'; }, '$230', 'f12 m0']], { near: 1 });
  tale('march', [1, 0, 'home'], () => after('fire', 1.2, 9) && alone(), [['W.poster f6', '?60 $150 | f3 >0', 'S-3 k.cooking m1']], { near: 1 });
  tale('clock', [1, 0, 'work'], () => { const j = G.tl.job, p = j && byId(j.p); return p?.hh && !p.away && !p.job && p.age === 'adult' && j.d >= day() - 6 && j.d < day() ? [p] : null; }, [['f20 e25', 'k.creativity f6 m0', p => { const j = G.tl.job; if (!luck(p, .5)) return 'f-4 >1'; p.job = { t: j.t, level: Math.max(0, j.l - 1), perf: 10 }; p.jDay = p.wDay = p.back = day(); return 'f8'; }]], { near: 1 });
  tale('soup', [1, 1, 'lane'], () => { const p = one(p => p.ill?.on); return towns().filter(q => atHome(q) && grown(q)).length > 5 ? pair(p, p && known(p)) : null; }, [['S15 m0', 'S4 &20 !q', 'S4 f10 m0']], { near: 1 });
  tale('dishes', [1, 0, 'loss'], () => { const d = after('loss', .5, 6), t = d && G.tree[d.who[0]]; return pair(t && (one(p => p.parents.includes(t.id) || p.wed.includes(t.id) || t.parents.includes(p.id)) || one()), t); }, [['f12 s30 S8', 'm0 f4', 'L5 s15 m1']], { near: 1, dead: 1, w: 3 });
  tale('shoe', [1, 1, 'lane'], () => { const p = after('party', .4, 5) && one(); return pair(p, p && known(p)); }, [['!q &14', 'o.plant f6', 'f14 m0']], { near: 1 });
  tale('poem', [1, 0, 'love'], kid('teen'), [['&10 k.creativity m0', '&16 m0 mq1', '&20']], { w: 1.4 });

  /* ---------- stories over some days ---------- */
  tale('friend', [2, 1, 'child'], kid('child'), [['o.chair n2', 'f5 n2', '&12 n2'], ['$2 &3 n3', '&6 f8 n3'], ['&14 m0 mq0 l2:4', '&22 m0 mq1 l2:4']], { w: 1.6 });
  tale('gnome', [2, 0, 'lane'], beside(), [['$-60 O.gnome n3', 'f6 n3', '&8 n3'], ['$-380 O.statue &-4 n3', '&-6 n3', '&6 f8 n3'], ['O.gnome !q &20 m0', '$50 &-6 m1', '&28 c2']]);
  tale('brush', [2, 1, 'love'], () => { const p = one(p => { const q = partnerOf(p); return q && !q.hh && atHome(q) && grown(q); }); return p ? [p, partnerOf(p)] : null; }, [['&8 n3', '&-4 n3', '$-4 &12 n3'], (p, q) => partnerOf(p) === q && ['o.lamp o.crate &10 n3', 'o.lamp &2 n3', 'o.lamp &16 f10 n3'], (p, q) => partnerOf(p) === q && [[(p, q) => { moveIn(q); return '&12 m0'; }, room8], '&8', (p, q) => { breakUp(p, q); return 'x.lamp'; }]], { w: 2.4 });
  tale('jar', [2, 0, 'money'], () => { const l = G.money < 900 ? home(big) : [], p = pick(l.filter(p => grown(p) || teen(p))); return pair(p, p && pick(l.filter(q => q !== p))); }, [['$-40 f6 n5', '$14 &-3 n6', '&6 n5'], ['A30 m0 mq0 c1', () => { if (G.bill) { G.bill = 0; G.billDay = null; ui('money'); return '&12'; } return '$120 &12'; }, 'o.aquarium f12 fq16']], { w: 2.4 });
  tale('butler', [2, 1, 'odd'], () => G.money > 8000 && !G.subs.cleaner ? alone() : null, [[() => (tidy(), 'A6 n3'), () => (tidy(), 'f10 n3'), 'f8 z30'], [[() => { G.subs.cleaner = true; return '$-600 A6'; }, afford(600)], 'f12 m0 l1:5']], { w: 2 });
  tale('wrong', [2, 1, 'friend'], () => alone(), [['s20 n3', 's6 n3', 's10 f8 n3'], ['f8 s8 n3', 'v.herb s10 n3'], (p, q, r, x) => ({ tx: x.v.herb ? 0 : null, o: [p => { G.tl.call = p.id; return 's30 m1 c2'; }, 'S8 s20 f10 m3'] })]);
  tale('shelf', [2, 0, 'home'], flat, [['&8 n2', 'f4 &-2 n2', 'e-12 n1'], ['&10 S-1', 'W.poster bq1 &-6 f8', 'm0 &20 fq8']], { w: 1.6 });
  tale('couch', [2, 0, 'friend'], beside(null, (p, q) => rel(p, q).d > 28 && partnerOf(p) !== q && homeOf(q) && membersOf(homeOf(q)).some(o => o !== q && grown(o))), [['!q o.lamp &10 n4', '$-120 o.lamp &5', '!q o.lamp &14 s15 n4'], (p, q, r, x) => { once(x, () => comes(q)); return [[(p, q) => { moveIn(q); return '&8'; }, room8], '&18 s10 m0 x.lamp', '&-14 x.lamp']; }]);
  tale('state', [2, 1, 'child'], kid('teen'), [['&12 f10 n2.5', '&2 fq8 n2.5', '&-8 k.charisma n2.5'], ['$-25 f14 &10 m0', () => (tidy(), '&6 m0'), '&20 m0 mq1']], { w: 1.6 });
  tale('tea', [2, 1, 'love'], () => { for (const p of home(p => old(p) && !partnerOf(p))) { const q = near(p, q => old(q) && free(p, q)); if (q) return [p, q]; } return null; }, [['f8 &6 n1', 'f6 &6 n1'], [(p, q) => { if (free(p, q)) rel(p, q).s = rel(q, p).s = 'steady'; return '&30 m0 mq0 c1'; }, '&18 f10 m2']], { w: 3 });
  tale('fern', [2, 0, 'friend'], beside(null, (p, q) => rel(p, q).d > 5), [['o.plant f-3 &4 n5', 'o.plant g2:5'], ['x.plant &22', '&8 m0'], ['?55 $-30 x.plant &8 | $-30 x.plant &-10 >0', 'x.plant &10 m1']]);
  tale('alibi', [2, 0, 'secret'], beside(null, (p, q) => rel(p, q).d > 0), [['&8 e-8 n3', '&-8 n3'], ['&25 m0 mq1', '&18 mq1', '&-25 w2']]);

  /* ---------- long ones ---------- */
  const mend = () => { for (const o of L.objs) if (o.broken) o.broken = false; };
  tale('tap', [3, 1, 'secret'], () => some(['Wilma', 'Kranz']) ? null : alone(), [['f5 n3.5', '$-80 n4', 'e-20 n3'],
    (p, q, r, x) => { once(x, () => show(inside('vase'))); return ['f6 n4.5', 'f4 n4.5', () => (mend(), 'f10 n4.5')]; }, ['W.painting f4 n5', 'S-1 s12 n4', 'f3 n5'],
    ['f8 g4:9', [() => { const q = newcomer({ first: 'Wilma', last: 'Kranz', g: 'f', age: 'elder', days: 1, pers: [8, 4, 6, 3, 6], skills: { mechanical: 9 }, look: { hair: 'bun', hairc: 7, glasses: 1, top: 'shirt', topc: 6, bottom: 'jeans', botc: 6 }, bio: TALES().tap3.x[1] }); moveIn(q); G.tl.fix = 0; return 'c0'; }, room8], 'v.key f-4 g4:7'],
    (p, q, r, x) => { const s = x.v.key && L.objs.find(o => isA(o, 'ksink') || isA(o, 'basin')); if (s) once(x, () => s.broken = true); return { tx: s ? 0 : null, o: [() => { mend(); p.skills.mechanical = Math.min(10, p.skills.mechanical + 1); return 'k.mechanical m1'; }, () => { mend(); G.tl.fix = 1; return 'S6 f10 s10 c2'; }] }; }]);
  tale('seed', [3, 1, 'child'], () => { const l = kid('child')(); return l && l[0].days < 4 ? l : null; }, [['&3 k.logic n4', '&8 n4', '&12 f8 n4'],
    (p, q, r, x) => { once(x, () => { x.v.o = show(outside('plant'))?.id; }); return ['$-2 f14 &8 n5', '&4 k.logic n5', '&-2 f-4 n5']; },
    (p, q, r, x) => { once(x, () => { const o = L.objs.find(o => o.id === x.v.o); if (o) { const c = [o.x, o.z]; removeObj(o); x.v.o = show(canPlace('tree', ...c, 0) ? lay1('tree', ...c) : outside('tree'))?.id; } else x.v.o = show(outside('tree'))?.id; }); return ['$-45 k.charisma n6', 'L3 f8 n6', '$-90 &14 n6']; },
    (p, q, r, x) => L.objs.some(o => o.id === x.v.o) && ['&12 f8 n11', 'O.bench &14 m0 mq0 n11'], (p, q, r, x) => L.objs.some(o => o.id === x.v.o) && ['f10 &6 m0', '$5 &20 m2 mq2 c1']], { w: 2 });
  tale('list', [3, 0, 'age'], () => { const p = one(p => old(p) && p.days < 9); return pair(p, p && pick(home(q => q !== p && (grown(q) || teen(q))))); }, [(p, q, r, x) => { G.tl.list = p.id; return ['f12 &12 z20 n2.7', '&4 n2.7', '&12 S4 kq.cooking n2.7']; }, ['$-300 o.drums f25 n2.7', 'f16 &8 n2.7'],
    (p, q, r, x) => { if (!r) { const l = towns().filter(q => atHome(q) && grown(q) && knows(p, q)).sort((a, b) => rel(p, a).d - rel(p, b).d); r = l[0] || near(p); if (!r) { x.s = 3; return { b: 'list3', o: ['$-450 o.telescope f20 g4:3', 'L3 f12 g4:3'] }; } x.who[2] = r.id; x.h = roofs(x); } return ['&r30 s15 m0 n2.7', '&r14 n2.7', 'm1 n2.7']; },
    ['$-450 o.telescope f20 n2.7', 'L3 f12 n2.7'], () => [() => (G.tl.list = 0, 'f15 m0 c2'), () => (G.tl.list = 0, '&22 m0 mq1 c2')]], { w: 3 });
  tale('rest', [1, 0, 'loss'], () => { const d = after('loss', .8, 9), t = d && d.who[0] === G.tl.list && G.tree[d.who[0]]; return pair(t && one(), t); }, [[() => (G.tl.list = 0, 'f20 s10 m0'), () => (G.tl.list = 0, 'W.poster s10')]], { near: 1, dead: 1, w: 9, again: 9 });
  tale('sib', [3, 1, 'family'], () => alone(p => p.age === 'adult' && !laneName(p) && !p.parents.some(byId)), [(p, q, r, x) => { if (!q) { const { skin, eyes, nose, noseW, fw, jaw, hairc } = p.look; q = newcomer({ age: 'adult', days: clamp(p.days + irnd(-4, 4), 1, 22), last: pick(LASTS.filter(l => l !== p.last)), look: { skin, eyes, nose, noseW, fw, jaw, hairc } }); addHome(q.last, [q]); offJob(q); x.who[1] = q.id; x.h = roofs(x); } return ['&12 n3', '&4 n3', 'n4']; },
    (p, q, r, x) => { once(x, () => { comes(q); setKin(p, q, 'sibling'); if (!p.parents.length) p.parents = [G.nid++]; q.parents = p.parents.slice(); G._kin = null; }); /* the same parents, even if nobody knows who: aunts and nieces are family, too */ return ['o.plant &30 n4', '&12 n4']; }, (p, q, r, x) => { once(x, () => comes(q)); return ['$-400 v.lent &18 n5', '&4 n5', '&-6 n5']; }, ['&20 m0 n5', '&6 m1 n5', '&4 n5'],
    (p, q, r, x) => [[(p, q) => { moveIn(q); return '&14 c0'; }, room8], x.v.lent ? '$400 &12 m1' : '&12 m1', (p, q) => (gone(q), 'f-6 l2:6')]], { w: 1.4 });
  tale('ex', [3, 0, 'love'], () => { const e = G.tl.ex, l = e && e.t < G.t - 1.4 * 1440 && e.t > G.t - 12 * 1440 && [byId(e.a), byId(e.b)]; if (!l || !l[0] || !l[1]) return null; if (!l[0].hh) l.reverse(); return l[0].hh && !l[0].away && !l[1].hh && atHome(l[1]) && !partnerOf(l[0]) && has('stereo') ? l : null; }, [['x.stereo &8 n4', '&2 f6 n4', '&6 s12 n4'],
    (p, q, r, x) => { once(x, () => hair(q, 1)); return ['&10 n4', 'S2 f-4 n4', '&6 f4 n4']; }, ['&14 n5', '&4 n5', '&-8 n6'],
    (p, q) => ({ tx: partnerOf(q) ? 0 : null, o: [free(p, q) && (() => { rel(p, q).s = rel(q, p).s = 'steady'; comes(q); return '&26 S-1 c1'; }), '!q &16 m2', '&-2 m3'] })], { w: 6, near: 1, again: 30 });
  const SKAR = { f: ['Runa', 'Ylva', 'Solvei'], m: ['Jarle', 'Eskil', 'Torge'] };
  tale('guest', [3, 1, 'child'], () => famNext() < 8 && G.people.every(p => p.last !== 'Skarholm') ? kid('child', 'teen')() : null, [['o.bed0 &8 n3', 'f5 n3', 'W.poster &-4'],
    (p, q, r, x) => { if (!r) { if (!room8()) return null; const g = pick(['f', 'm']); r = newcomer({ g, age: teen(p) ? 'teen' : 'child', first: pick(SKAR[g]), last: 'Skarholm', skills: { body: 3 }, look: { hairc: 5, skin: 0, eyes: 2, top: 'turtleneck', topc: 6 } }); join(r); x.who[2] = r.id; x.h = roofs(x); } return ['S8 &r14 &q10 n3', '&r10 f6 n3']; },
    ['B40 &r14 n4', '$-15 &q12 n4'], ['&16 f8 n4', '&r30 m0 n4'], [(p, q, r) => (gone(r), 'f-4 m2 l1:6'), (p, q, r) => { for (const a of fam()) if (a !== r) setKin(a, r, 'family'); r.parents = []; return '&r22 &q14 S4 c0'; }]], { w: 1.6 });
  tale('round', [3, 0, 'lane'], beside(), [[(p, q, r, x) => (x.v.n = 2, 'L3 &6 n4'), (p, q, r, x) => (x.v.n = -2, '$900 L-5 &-10 n4'), (p, q, r, x) => (x.v.n = 1, 'f8 n4')],
    (p, q, r, x) => { once(x, () => { comes(q); for (let i = 0; i < 2; i++) { const o = near(p, o => o !== q); if (o) comes(o); } }); return [p => luck(p, .5) ? (x.v.n += 2, 'k.charisma f10 n4') : (x.v.n--, 'f-5 n4 >0'), () => (x.v.n++, 'S-6 L4 n4')]; },
    [(p, q, r, x) => (x.v.n++, 'e-10 f8 n4'), (p, q, r, x) => (x.v.n += .5, 'S-1 k.logic n4')],
    (p, q, r, x) => { const vote = n => () => { n += x.v.n + rnd(1.5); return n > 4.4 ? '>0 O.fountain A14 L5 c3' : n > 2.2 ? '>2 A8 L3 m5' : '>1 O.statue f6 c4'; }; return [vote(p.skills.charisma / 3), vote(pick([-2, 0, 2.5])), vote(rel(p, q).d / 30)]; }]);
  tale('egg', [3, 1, 'money'], () => G.money > 1200 ? alone() : null, [[(p, q, r, x) => (x.v.$ = 3000, '$-500 n6'), (p, q, r, x) => (x.v.$ = 400, '$-50 n6'), 's5 n6'].map((f, i) => i > 1 ? f : [f, () => G.money >= [500, 50][i]]),
    (p, q, r, x) => { once(x, () => { for (let i = 0; i < 2; i++) show(inside('crate')); }); return ['$160 k.charisma x.crate n6', 'x.crate L5 w0 n6', 'f4 n6']; }, ['s14 f8 n7', '$-150 f4 n7', '$240 x.crate f6 n7'],
    (p, q, r, x) => { const v = x.v.$ || 0, all = v > 999; x.v.$ = v || 60; return [v ? () => 'm2 c1 $' + v + (all ? ' o.jukebox' : ' o.crate') : 'O.statue f6 >0', () => `$${x.v.$} f10 ${all ? 'c1' : ''} m2`, v ? 'f12 m2 l3:7' : null]; }], { w: 1.4 });
  tale('puss', [3, 1, 'pet'], () => !has('catbed') ? beside()() : null, [['S-1 f6 n3', 'o.catbed S-1 f8 n3', 'f3 n3'], ['&8 f6 n3', 'f-3 n3'], (p, q, r, x) => { once(x, () => comes(q)); return ['&20 n5', 'x.catbed f5 n5', 'x.catbed &12 f-6 n6']; },
    ['x.catbed o.catbed A10 m0 c1', 'x.catbed &22 A6 m0 w2']]);

  /* ---------- what the houses of the lane know about each other: the second half of a story is told next door ---------- */
  const F = talesFacts, own = (k, d, n, f) => () => { const l = done(k, d) && ownCast(...n); return l && l.every(p => p.hh ? !p.away : atHome(p)) && (!f || f(...l)) ? l : null; }, out = p => !p.hh, thief = p => p.job?.t === 'mischief', wide = { w: 5, again: 0, sec: 1 };
  tale('ink', [1, 1, 'secret'], () => { const l = [some(['Clara', 'Applewood']), some(['Theo', 'Applewood']), lane1('Barnaby')]; return done('apple') && l.every(Boolean) && l[0].hh && l[1].hh && !l[0].away && !l[2].hh && atHome(l[2]) ? l : null; }, [() => ({ tx: F().blot === 'sent' ? 0 : null, o: ['!r &r20 s15 u.ink:told', 'f14 m1 u.ink:kept', '&6 fq-6 u.ink:shown'] })], wide);
  tale('blot', [1, 1, 'secret'], () => { const l = ownCast('Barnaby', 'Beatrix'), c = some(['Clara', 'Applewood']); return done('bramble') && l && l[1].hh && !l[0].away && c && !c.hh ? [...l, c] : null; }, [() => ({ tx: F().ink ? 0 : null, o: ['&10 &r20 m1 u.blot:sent', '&16 f8 m1 u.blot:sent', '&8 b1 u.blot:burnt'] })], wide);
  tale('spoon', [2, 0, 'secret'], own('pepper', 2, ['Gus', 'Pip', 'Jasper'], (g, p, j) => out(j) && thief(j)), [['f-4 u.spoon:police', 'S-1 f8 n3', 'f20 e15 m0'], ['&r18 S-2 fq12 u.spoon:jam', '&r12 f14 m0 u.spoon:gift']], wide);
  tale('porridge', [1, 1, 'secret'], own('thistle', 2, ['Jasper', 'Mina', 'Nell', 'Gus'], (j, m, n, g) => m.hh && n.hh && out(g)), [['&-6 u.spoon:brass', 'e-10 S1 m0 u.spoon:back', '&r14 S5 f8 u.spoon:back']], wide);
  tale('pram', [1, 0, 'secret'], own('thistle', 2, ['Mina', 'Jasper', 'Imani', 'Arlo'], (m, j, i, a) => j.hh && a.hh && little(a) && out(i) && thief(j) && (F().page || day() > 12)), [() => ({ tx: F().page === 'torn' ? 0 : null, o: ['&-8 fq8', 'eq-20 &18 L6 mq2 w1'] })], wide);
  tale('page', [1, 0, 'secret'], own('okafor', 2, ['Imani', 'Amara', 'Mina', 'Jasper'], (i, a, m, j) => a.hh && out(m) && out(j) && thief(j)), [['&r12 u.page:given', '&-4 fq10 u.page:torn', 'f14 m0 u.page:star']], wide);
  tale('sums', [1, 1, 'secret'], own('moreau', 2, ['Lotte', 'Dario', 'Hana'], (l, d, h) => out(h)), [(p, q, r, x) => { once(x, () => comes(r)); return ['&r30 f12 m0 u.sis:yes', '&r22 k.creativity m0 u.sis:song', '&r3 u.sis:no']; }], wide);
  tale('nose', [1, 1, 'secret'], own('tanaka', 2, ['Vera', 'Hana', 'Lotte'], (v, h, l) => h.hh && out(l)), [() => ({ tx: ['yes', 'song'].includes(F().sis) ? 0 : null, o: ['&16 f8', '&-8', '!r &r20 &q20 &10 c1'] })], wide);
  tale('thurs', [1, 1, 'secret'], own('fennel', 2, ['Odile', 'Casper', 'Otto'], (o, c, m) => c.hh && out(m) && G.myst.end !== 'home'), [['&10', 'e-6 &12 m0', 'S-2 &10 &q8 S3 u.loaf:1']], wide);
  tale('cellar', [1, 1, 'secret'], own('lind', 2, ['Otto', 'Saga', 'Casper'], (o, s, c) => out(c) && G.myst.end !== 'home'), [() => ({ tx: F().loaf ? 0 : null, o: ['&r14 f8 m1', '&r26 f12 m2', '&10 fq12 L3'] })], wide);

  /* ---------- small questions of everyday life: [if it goes well, if not, the other button, more people or a condition], in the order of the texts */
  [['$35', 'e-6', 'f3'], ['S8 f4', 'f-5', 'f2'], ['$90 f4', 'S-5 f3', 'f1'], ['s14 f4', 'f-5', 'f2'], ['S8 f6 k.cooking', 'S-3 f-3', 'W.poster f3'], ['$70', 'f-4 s6', 'f3'], ['e18', 'e-10', 's8'], ['$60 s8', 's10 f-4', 'f3'], ['k.mechanical', 'e-8 f-3', 'f4'], ['S6 s6', 's-4', 'S1 f3'],
    ['$-25 O.gnome f8', '$-25 f-3', 'f2'], ['&12 f6', '&6 f-3 s5', '&5', 1], ['f12', 'f-2', 'f4'], ['s8 f6', '$-45', 'f5'], ['$50', '$-5 z-8', 'S1 f3'], ['f8 s6', 'f-5', 'e4'], ['f6', '$-50', '$-40'], ['S9 f6', 'f-4', 'f2'], [p => (hair(p), 'f12'), p => (hair(p, 1), 'f-3 s4'), 'f2'], ['$-60 $260', '$-60 W.painting f-2', 'f2'],
    ['$-10 s12 f6', '$-10 z-6 f-3', 's-2'], ['k.body', 's8 z-8 f-2', 's5'], ['$25 f6', 'f3', 'k.creativity'], ['s18 f8 L2', 'f-2', 'f5'], ['s14 f8', 'S-2 f3', 'f1'], ['k.body f3', 'k.body e-14', 'e8 f4'], ['k.logic s8', 's8 f2', 'f5'], ['z12', 'z-12 f-3', 'e-3'], ['$110', 'e-10 f-4', 'f4'], ['k.charisma f10 s10', 's6 f-6', 's5'],
    ['k.mechanical', 'f-4', 'f3'], ['&16 s6', '&-5', '&4', 1], ['f2 e5', 'f-5', 'f4'], ['$25 f-4', 'S5 $-10 f8', 'f6'], ['f8 e4', 's6 f-2', 'f5'], ['$50 f4', '$50 f-5', 'f6'], ['f10', 'f-1', 'f5'], ['k.charisma s10', 's6 f3', 's8'], ['o.chair f4', 'f-4', 'k.mechanical'], ['&14', '&8 z-8', '&-2', 1],
  ].forEach(([good, bad, other, two], i) => { const k = 'card' + i, need = /\$-(\d+)/.exec(good)?.[1]; PLOTS[k] = { card: 1, w: 0, again: 50, tl: [0, 0, 'card'], if: () => two ? beside()() : alone(p => grown(p) || teen(p)), s: [(who, x) => {
    const B = TALES()[k], T = B.l, cast = () => x.who.map(byId), f = t => talesFill(t, cast(), x.v), go = s => { bubble(byId(x.who[0]), B.ic); follow(typeof s === 'function' ? s(cast()[0]) : s, x, B, cast); };
    return { ic: B.ic, t: TALES().cardt.l[settled(x, () => irnd(0, 5))], tx: f(T[0]), who, o: [[f(T[1]), () => { const ok = luck(cast()[0], .5); go(ok ? good : bad); return f(T[ok ? 2 : 3]); }, need && afford(+need)], [f(T[4]), () => { go(other); return ''; }]] };
  }] }; });

  /* ---------- what is remembered for them ---------- */
  listen('breakUp', (_, a, b) => { G.tl.ex = { a: a.id, b: b.id, t: G.t }; });
  { const f = fire; fire = function (p) { const j = p.job && { p: p.id, t: p.job.t, l: p.job.level, d: day() }; f(p); if (j && p.hh && G.plot) G.tl.job = j; }; }
  listen('order', () => { G.tl.act = G.t; });

  /* ---------- the director ---------- */
  /** days of quiet after it */
  const HUSH = { loss: 2.2, breakup: 1.2, taken: 1.2, fired: .9, fire: .8, burgled: .6, repo: .6, marry: .6, baby: .7, party: .3 }, idle = () => G.t - G.tl.act > 2160, ago = k => day() - (F().t?.[k] ?? -999), soon = k => PLOTS[k].near || k === 'coat';
  /** v: how the last days were, below 0 hard · hush: something has only just happened */
  const sky = () => { const l = fam().filter(big); let v = 0; for (const p of l) { for (const m of p.mem) if (m.day > day() - 5) v += m.good ? .6 : -1.3; v += clamp((p._mood - 35) / 40, -1, 1); } return { v: v / (l.length || 1) - (G.money < 200) - (G.billDay != null && day() - G.billDay > 2) / 2, hush: G.plot.deeds.some(d => G.t < d.t + (HUSH[d.k] || 0) * 1440) }; };
  newPlot = function (now) { // now: only what answers to something that has just happened
    const P = G.plot, S = G.tl, W = sky(), c = [], said = [...new Set(S.log.map(e => e.k))].filter(k => PLOTS[k] && !PLOTS[k].card).slice(0, 3).map(talesKind), arcs = P.on.filter(x => talesKind(x.k)[0] > 2).length; if (P.on.length > 3) return null;
    const young = S.log.some(e => PLOTS[e.k]?.tl?.[0] > 2 && !e.s && e.t > G.t - 5760);
    for (const k in PLOTS) {
      const K = PLOTS[k], [z, m, th] = talesKind(k); if (now && (K.own || !soon(k)) || K.card || running(k) || P.done[k] != null && !(K.again && rested1(k, K.tl || m < 0 || soon(k) ? K.again : Math.max(K.again, 35))) || !K.own && (soon(k) ? ago(k) < 25 : G.t < P.fresh || ago(k) < [45, 45, 60, 90][z])) continue;
      if (!K.own && !soon(k) && (W.hush && (m < 1 || z > 2) || z > 2 && K.tl && (arcs > 1 || young))) continue; let who; try { who = K.if(); } catch (e) { console.error(k, e); } if (!who) continue;
      c.push([K.own ? 9 : rnd() ** (1 / ((K.w || .1) * (soon(k) ? 6 : 1) * (W.v < -.7 ? m > 0 ? 4.5 : m < 0 ? .12 : 1 : W.v > 1.5 ? m > 0 ? .6 : m < 0 ? 3.2 : 1 : 1) * (said.some(t => t[2] === th) ? .15 : 1) * (m < 0 && said[0]?.[1] < 0 ? .1 : 1) * (z < 3 ? 1 : (arcs ? 1 : 2.5) * (idle() ? .4 : 1)) * (ago(k) < 100 ? .3 : 1))), k, who]);
    }
    c.sort((a, b) => b[0] - a[0]); if (!c.length) return null; const [, k, who] = c[0]; if (!PLOTS[k].own) P.fresh = G.t + rnd(.9, 1.7) * 1440 * (idle() ? 1.7 : 1); return startPlot(k, who);
  };
  const card = () => { G.tl.card = G.t + rnd(2.2, 4) * 1440 * (idle() ? 1.6 : 1); for (const k of Object.keys(PLOTS).filter(k => PLOTS[k].card && !running(k) && ago(k) > 40).sort(() => rnd() - .5).sort((a, b) => ago(b) - ago(a))) { const who = PLOTS[k].if(); if (who) return startPlot(k, who); } return null; };
  /** the secrets of a ready household come in the evening, when everybody is back from work and school */
  const secret = () => { for (const k in PLOTS) if (PLOTS[k].sec && G.plot.done[k] == null && !running(k)) { const who = PLOTS[k].if(); if (who) return startPlot(k, who); } };
  storyTime = function (H) {
    const P = G.plot, S = G.tl; if (G.out || G.trip || G.event || modal || film || filmQ.some(q => G.t - q.t < 30) || $('#pie') || H < 9 || H > 20 || !home(p => big(p) && !asleep(p)).length || fam().some(p => p._dying)) return;
    const here = x => { if (x.v.eve) return false; const l = x.who.map(byId).filter(p => p?.hh); return G.t > x.t + (PLOTS[x.k].own ? 720 : 2880) ? !l[0]?.away : !l.some(p => p.away); };
    const W = sky(); let own = P.next && (H > 16 && !W.hush && G.t > (S.log[0]?.t || 0) + 240 && secret() || G.t > (S.log[0]?.t || 0) + 480 && P.on.find(x => (PLOTS[x.k].own || PLOTS[x.k].first) && G.t > x.t && here(x))); if (!own && P.next && (G.t < P.next || H < 19 && chance(.55))) return;
    if (!P.next) { P.next = G.t + (ownTale() ? 0 : 900); P.fresh = Math.max(P.fresh, G.t + 1000); S.card = G.t + 2600; if (P.next > G.t) return; }
    const due = P.on.filter(x => G.t >= x.t && here(x) && (!W.hush || x.v.heir || PLOTS[x.k].own || talesKind(x.k)[1] > 0)).sort((a, b) => a.t - b.t);
    /** what the player has just done is answered before older threads go on, but never twice in a row */
    let hot = !own && P.deeds.some(d => d.t > G.t - 5760) && !(S.log[0] && PLOTS[S.log[0].k] && soon(S.log[0].k));
    for (let i = 0; i < 6; i++) { const x = own || hot && newPlot(1) || !W.hush && G.t > S.card && (!due.length || G.t > S.card + 2880) && card() || due.shift() || newPlot(); if (!x || tellPlot(x)) return; own = hot = 0; }
  };
  /** a question is on the table: log it, say what was decided the last time, keep the next one away for a while */
  const told = o => {
    const P = G.plot, S = G.tl; if (o.ask[0] !== 'plot') { if (P.next) P.next = Math.max(P.next, G.t + 240); return; } const x = P.on.find(x => x.k === o.ask[1]), was = x?.v.was; if (!x) return; let e = S.log[0];
    if (!(e?.k === x.k && e.s === x.s && e.t > G.t - 60)) { S.log.unshift(e = { t: Math.round(G.t), k: x.k, s: x.s, n: o.title }); S.log.length = Math.min(S.log.length, 40); (F().t ??= {})[x.k] = day(); }
    P.next = G.t + rnd(650, 1150) * (idle() ? 1.6 : 1); { const h = P.next / 60 % 24; if (h < 9 || h > 19) P.next += ((33 - h) % 24 + rnd() ** 1.4 * 9) * 60; } if (was && o.body) { const n = day() - was[1]; o.body.append(el('p', 'was', esc(talesFill(TALES().was.l[Math.min(n, 2)], [], { n, t: was[0] })))); }
    o.buttons = o.buttons.map(([t, f, k, ok], i) => [t, () => { e.e = i; x.v.was = [t, day()]; f(); }, k, ok]);
  };
  { const f = dialog; dialog = function (o) { if (o.ask && G?.plot) told(o); return f(o); }; }

  /* ---------- in the background ---------- */
  /** once a week a line in the chronicle: the titles of what was told */
  const chapter = () => { const n = ++G.tl.ch, seen = [], T = TALES().chap.l, l = G.tl.log.filter(e => e.t > G.t - 10110 && e.t < G.t - 30 && PLOTS[e.k] && !PLOTS[e.k].card && !seen.includes(e.k) && seen.push(e.k)).sort((a, b) => talesKind(b.k)[0] - talesKind(a.k)[0]).slice(0, 3).sort((a, b) => a.t - b.t); chronicle('📖', talesFill(T[l.length], [], { n, t: l[0]?.n, u: l[1]?.n, v: l[2]?.n })); note(talesFill(T[4], [], { n }), '📖'); };
  /** something stands at the door, or somebody remembers a day long ago */
  const gift = () => {
    const l = home(p => grown(p) && !asleep(p)).flatMap(p => p.mem.filter(m => m.day && m.day < day() - 24 && !m.k).map(m => [p, m])), T = TALES(); if (l.length && chance(.5)) { const [p, m] = pick(l); note(talesFill(T.mem.l[m.good ? irnd(0, 1) : 2], [p], { t: m.tx }), m.ic, p); lift1(p, m.good ? 6 : -3); bubble(p, m.ic); return 1; }
    const p = one(), q = p && near(p, q => rel(p, q).d > 30), i = irnd(0, 4), t = ['vase', 0, 'plant', 'crate', 0][i]; if (!q || t && (L.objs.filter(o => isA(o, t)).length > 3 || !show(inside(t), 1))) return 0; if (i === 1) G.stock = Math.min(foodCap(), G.stock + 6); if (i > 3) pay(20); feel(p, q, 5); note(talesFill(T.door.l[i], [p, q]), ['💐', '🍲', '🪴', '📦', '💶'][i], p); return 1;
  };
  const HINT = ['tap', 'seed', 'list', 'sib', 'ex', 'guest', 'round', 'egg', 'puss'];
  listen('hourly', (_, H) => {
    const S = G.tl, T = TALES(); for (const m of S.mail.filter(m => G.t >= m.t)) { S.mail.splice(S.mail.indexOf(m), 1); letterFrom(null, m.tx); }
    for (const q of G.people.filter(q => q.far && q.away && !q.hh)) left(q); const c = H === 19 && byId(S.call); if (c?.hh && !c.away && !asleep(c)) { up(c, 14, 'social'); bubble(c, '☎️'); } if (S.fix && H === 18 && weekday() === 4) mend(); if (H === 20 && day() % 7 === 6) chapter();
    if (G.out || G.trip || H < 8 || H > 21 || G.t < S.bg) return; S.bg = G.t + rnd(.7, 1.3) * 1440; const a = G.plot.on.find(x => !x.v.hint && HINT.includes(x.k) && x.s > (x.k === 'guest') && x.who.every(i => byId(i)) && !moved(x)); // nobody hints at a story whose people have died or left
    if (a && chance(.5)) { a.v.hint = 1; return wag(talesFill(T.hint.l[HINT.indexOf(a.k)], a.who.map(byId))); } if (G.t > S.note && chance(.6) && !sky().hush) { S.note = G.t + rnd(3, 5) * 1440; if (gift()) return; }
    const [p, q] = towns().filter(q => atHome(q) && big(q)).sort(() => rnd() - .5); if (!q) return; const d = partnerOf(p) === q || kin(p, q) ? 'one' : chance(.45) ? 'up' : chance(.45) && rel(p, q).l < 50 ? 'down' : 'one'; if (d !== 'one') feel(p, q, d === 'up' ? 16 : -16); wag(talesFill(pick(T[d].l), [p, q]));
  });
}
/* a story that the lane has told to its end without us (offstage) does not begin again when somebody moves into that house */
{ const f = offstage; offstage = function () { const w = G.homes.filter(h => h.wait); f(); for (const h of w) if (!h.wait && LANE[h.tale]?.end && G.news.slice(0, 3).some(n => n.t === LANE[h.tale].end)) { h.told = 1; if (h.st.plot) h.st.plot.done[h.tale] = day(); } }; }
