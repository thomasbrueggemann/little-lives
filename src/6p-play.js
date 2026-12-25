/* ============================================================
   Things to do at home, part 3: the rules.
   PLAYG: whatever several people do together. One begins, others are asked or
   come by themselves, turns go round, somebody wins, somebody is a bad loser.
   PLAYS: what one does alone, with several degrees of success.
   Below: the band, hide and seek, washing, the camera, letters and the rest.
   ============================================================ */
const playFits = (a, p) => a.includes({ toddler: 'l', child: 'c', teen: 't', adult: 'a', elder: 'e' }[p.age] || '-'), playOut = o => !roomAt(o.x, o.z) && lvl(o.z) === 0;
/** how well it goes, 0 awful to 4 wonderful: skill, luck and a little mood */
const playLv = (p, sk, e = 0) => clamp(Math.floor((sk ? p.skills[sk] : 4) * .32 + rnd(0,3) - .6 + (p._mood || 0) / 130 + e),0,4);
const playIdle = q => !q.away && !q.svc && !q.ghost && !q._hold && !q._busySoc && !q._pg && (q.hh || q.visit > G.t) && !offNow(q) && !asleep(q) && (!q._cur || q._cur.a.auto && !/sleep|pee|bath|wash|eat|dinner|nap|care|commute|repair/.test(q._cur.a.key || '')) && !q._q.some(a => !a.auto) && q.needs.hunger > -25 && q.needs.bladder > -20 && q.needs.energy > -35 && !(q.hh && dueSoon(q)) && !(q.hh && bedtime(q));
const playNear = (p, q, d = 7) => lvl(p.z) === lvl(q.z) && dist(p, q) < d;
/** something small and dry about what just happened. Asked for: always. Unasked: at most one line in half a day */
function playSay(p, k, lv, A, v = {}) {
  const T = playTx(k), l = T[lv] || T[lv - 1] || T[lv + 1] || T[2]; if (!l || !p.hh || G.out) return; const au = A ? A.auto : p._cur?.a.auto, id = k + lv; if (au && (G.plN > G.t - 720 || G.plL?.includes(id))) return; G.plL = [id, ...(G.plL || []).filter(i => i !== id)].slice(0,16); if (!au && p._plS > G.t - 6) return; if (au) G.plN = G.t; p._plS = G.t;
  const s = pick(l), [ic, tx] = [s.slice(0, s.indexOf(' ')), s.slice(s.indexOf(' ') + 1)]; note(tx.replace(/\{(\w+|\$)\}/g, (_, n) => n === 'p' ? p.first : v[n] ?? ''), ic, p, lv === 0 && v.bad !== 0);
}
let playTxs; const playTx = k => { if (!playTxs) { playTxs = {}; for (const r of PLAYTX.trim().split('\n')) { const m = /^(\w+) (\d) (.+)$/.exec(r); if (m) ((playTxs[m[1]] ||= {})[m[2]] ||= []).push(m[3]); } } return playTxs[k] || {}; };
const playOnce = (p, k, ic, tx, good = 1) => { const m = p.plM || (p.plM = []); if (!p.hh || m.includes(k)) return; m.push(k); remember(p, ic, tx, good); };
const playOft = (p, k, add) => { const D = p._plD?.d === day() ? p._plD : (p._plD = { d: day() }); if (add) D[k] = (D[k] || 0) + 1; return Math.pow(.5, D[k] || 0); };
const playTaste = (b, tr, c = .3, ages = '') => p => Math.max(.2, b + (tr ? (p.pers[tr] - 5) * c : 0) + (playFits(ages, p) ? 1.5 : 0));
/** an entry of a submenu, or the same activity after loading */
const playAct = (k, o, auto, n, ic, x) => { const a = objAct(k, o, auto, [n, ic, x]); a.save = ['plx', k, o.id, n, ic, x]; a.auto = auto; return a; };
RESUME.plx = (p, k, id, n, ic, x) => { const o = objById(id); return o && ACTS[k]?.ok(p, o) ? playAct(k, o, false, n, ic, x) : null; };

/* ---------- together ----------
   a ages, max people, sk skill, ps pose, go minutes between two turns, d seconds one turn takes, rd turns each until somebody has won
   t taste [basis, trait, weight, ages who love it], need: alone it makes no sense, co: nobody wins, everybody builds, out: outside, by day */
const PLAYG = {
  cards: { n: 'Play cards', ic: '🃏', a: 'ctae', max: 4, sk: 'logic', ps: 'cardplay', go: 3, d: 1.5, rd: 4, t: [2.4, 'playful',.25, 'e'], hob: 'games', bet: 1 },
  board: { n: 'Get out a board game', ic: '🎲', a: 'ctae', max: 4, sk: 'logic', ps: 'dicey', go: 3, d: 1.8, rd: 5, t: [2.6, 'playful',.3, 'c'], hob: 'games', need: 1, sit: 1 },
  charades: { n: 'Play charades', ic: '🎭', a: 'ctae', max: 6, sk: 'charisma', ps: 'arms', go: 9, d: 8, rd: 1, t: [1, 'outgoing',.35], hob: 'art', need: 1 },
  darts: { n: 'Throw darts', ic: '🎯', a: 'tae', max: 3, sk: 'body', ps: 'darts', go: 2.2, d: 1.5, rd: 6, t: [2.4, 'playful',.25], hob: 'games', fly: [[-.1,1.45,.5], [0,1.6,-.4],.32,.12] },
  billiard: { n: 'Play billiards', ic: '🎱', a: 'tae', max: 4, sk: 'logic', ps: 'cue', go: 3.4, d: 2.4, rd: 5, t: [2.8, 'outgoing',.2], hob: 'games' },
  foosball: { n: 'Play table football', ic: '⚽', a: 'ctae', max: 4, sk: 'body', ps: 'foos', go: 2.6, d: 1, rd: 5, t: [2.6, 'playful',.3, 'ct'], hob: 'games', need: 1 },
  pingpong: { n: 'Play table tennis', ic: '🏓', a: 'ctae', max: 2, sk: 'body', ps: 'racket', go: 1.1, d: .9, rd: 11, t: [2.2, 'active',.4], hob: 'sport', need: 1, net: ['paddleball',1.0,.55,.28] },
  badminton: { n: 'Play badminton', ic: '🏸', a: 'ctae', max: 4, sk: 'body', ps: 'smash', go: 1.6, d: 1, rd: 9, t: [2, 'active',.4], hob: 'sport', need: 1, out: 1, net: ['shuttle',1.7,1,1.3] },
  padgame: { n: 'Play on the console', ic: '🎮', a: 'ctae', max: 2, sk: 'logic', ps: 'padsit', go: 4, d: 1, rd: 4, t: [2.8, 'playful',.3, 'ct'], hob: 'games', tv: 1, bad: .03 },
  jigsaw: { n: 'Do the jigsaw', ic: '🧩', a: 'ctae', max: 4, sk: 'logic', ps: 'puzzle', go: 5, d: 1, co: .24, t: [2, 'active',-.3, 'e'], hob: 'games' },
  hopscotch: { n: 'Play hopscotch', ic: '🦘', a: 'c', max: 2, sk: 'body', ps: p => playU(p) < 0 ? 'clap' : 'hop', go: 3, d: 2.4, rd: 4, t: [3, 'active',.3], hob: 'sport', out: 1 },
  marbles: { n: 'Play marbles', ic: '🔮', a: 'c', max: 4, sk: 'logic', ps: 'floor', go: 2.4, d: 1, rd: 5, t: [3, 'playful',.2], hob: 'collect', bet: 2 },
  dolls: { n: 'Play with the dolls’ house', ic: '🏠', a: 'c', max: 2, sk: 'creativity', ps: 'floor', go: 9, d: 1, co: 0, t: [3.4, 'playful',.2], hob: 'art' },
  trains: { n: 'Run the trains', ic: '🚂', a: 'ctae', max: 4, sk: 'mechanical', ps: 'arms', go: 8, d: 1, co: 0, t: [1.8, 'neat',.25, 'c'], hob: 'tinker', bad: .03 },
  bricks: { n: 'Build with bricks', ic: '🧱', a: 'lctae', max: 4, sk: 'creativity', ps: 'floor', go: 3, d: 1, co: 0, t: [1.4, 'playful',.2, 'lc'], hob: 'tinker' },
  den: { n: 'Live in the den', ic: '⛺', a: 'c', max: 2, sk: 'charisma', ps: 'lotus', go: 8, d: 1, co: 0, t: [3.2, 'playful',.3], hob: 'words' },
  treehouse: { n: 'Climb up', ic: '🌳', a: 'ct', max: 3, sk: 'charisma', ps: 'dangle', go: 8, d: 1, co: 0, t: [3.8, 'active',.3], hob: 'nature', out: 1 },
  trampoline: { n: 'Jump', ic: '🤸', a: 'ctae', max: 2, sk: 'body', ps: 'tramp', go: 5, d: 1, co: 0, t: [1.6, 'active',.4, 'c'], hob: 'sport', out: 1, tire: .3, bad: .03 },
  skiprope: { n: 'Skip', ic: '➰', a: 'ct', max: 2, sk: 'body', ps: p => p._tan > G.t ? 'tangle' : 'skip', go: 4, d: 1, rd: 4, t: [2.2, 'active',.4, 'c'], hob: 'sport', out: 1, tire: .3 },
  hoop: { n: 'Shoot some hoops', ic: '🏀', a: 'ctae', max: 4, sk: 'body', ps: 'dribble', go: 1.8, d: 1.7, rd: 6, t: [1.8, 'active',.4, 't'], hob: 'sport', out: 1, tire: .15, fly: [[0,1.8,.3], [0,2.32,.22],.8,1.1, 'bball'] },
  football: { n: 'Play football', ic: '⚽', a: 'ctae', max: 4, sk: 'body', ps: (p, o) => p._use === o && playSlot(p, o) === 1 ? 'keeper' : 'kick', go: 2.2, d: 1.3, rd: 5, t: [1.8, 'active',.45, 'c'], hob: 'sport', out: 1, tire: .2, face: (p, o) => playSlot(p, o) === 1 && toWorld(o,0,6), fly: [[0,.12,.4], [0,.8,-.1],.6,.5, 'fball'] },
  boules: { n: 'Play boules', ic: '🥈', a: 'ctae', max: 4, sk: 'body', ps: 'bowl', go: 3, d: 1.9, rd: 4, t: [1.6, 'active',-.1, 'e'], hob: 'games', out: 1, fly: [[-.1,.6,.4], [0,.05,-.6],.8,.7, 'boule'] },
  campfire: { n: 'Sit by the campfire', ic: '🔥', a: 'ctae', max: 4, sk: 'charisma', ps: 'fireside', go: 9, d: 1, co: 0, t: [1.4, 'outgoing',.25], hob: 'nature' },
  picbook: { n: 'Look at picture books', ic: '🦆', a: 'lctae', max: 2, sk: 'logic', ps: 'lotusread', go: 9, d: 1, co: 0, t: [.6, 'nice',.1, 'lc'], hob: 'words' },
  science: { n: 'Do an experiment', ic: '🧪', a: 'c', max: 2, sk: 'logic', ps: 'cook', go: 9, d: 1, co: .22, t: [2.6, 'neat',-.2], hob: 'science' },
  project: { n: 'Build the school project', ic: '🌋', a: 'ctae', max: 2, sk: 'creativity', ps: 'cook', go: 6, d: 1, co: .2, t: [.8, 'neat',.2, 'c'], hob: 'tinker' },
};
const playSlot = (p, o) => OBJ[o.type].slots.findIndex(s => s.at && String(slotCell(o, s)) === String(cellOf(p)));
const playHost = (o, k) => k === 'board' ? L.objs.find(t => t._g?.k === k && t._g.box === o.id) : o;
const playTables = () => { const by = new Map(); for (const o of L.objs) if (o.type === 'chair' && !o.broken) { const f = dirOf(o.r), t = L.objs.find(t => t.type === 'table' && o.x + f[0] >= t.x && o.x + f[0] < t.x + foot(t)[0] && o.z + f[1] >= t.z && o.z + f[1] < t.z + foot(t)[1]); if (t) by.set(t, [...(by.get(t) || []), o]); } return [...by].filter(([t, l]) => l.length > 1 && !(G.food?.n && G.t < G.food.until)); };
const playOk = (k, D) => (p, o) => playFits(D.a, p) && !o.broken && (!D.out || !hourDark() || p._cur?.a.o === o) && (k !== 'board' || playTables().length > 0) && (k !== 'project' || schoolAge(p) || o._g || fam().some(schoolAge));
/** asks others to join in, those who like it and each other first */
function playCall(p, o, k, D, only) {
  const T = playHost(o, k) || o, room = D.max - (T._g?.ids.length || 1), l = present().filter(q => q !== p && playFits(D.a, q) && playOk(k, D)(q, o) && (only ? q.id === only : playIdle(q)));
  const want = q => PLAYG[k].t[0] * .5 + (q.pers.playful - 5) * .3 + (playFits(D.t[3] || '', q) ? 3 : 0) + (p.rel[q.id]?.d || 0) / 22 - way(p, q) * .08 - (q.needs.fun > 88 ? 3 : 0) - (isMad(q, p) || isMad(p, q) ? 99 : 0) + rnd(-2,2) + (k === 'project' || k === 'picbook' ? (grown(q) && !grown(p) ? 3 : 0) : 0);
  for (const [w, q] of l.map(q => [want(q), q]).sort((a, b) => b[0] - a[0]).slice(0, room)) {
    if (w < (only ? -20 : 1.2)) { if (only) { bubble(q, '🙅'); playSay(p, 'nojoin',2, null, { q: q.first }); } continue; }
    if (only && !playIdle(q) && (q._cur && !q._cur.a.auto || asleep(q))) { bubble(q, '⏳'); continue; } if (q._cur?.a.auto) finish(q, true); enqueue(q, objAct(k, o, true), true); bubble(q, D.ic); T._g && (T._g.ask = [...(T._g.ask || []), q.id]);
  }
}
/** whoever is free and likes one of the players comes and watches */
function playCrowd(T, g, D) {
  const c = present().filter(q => q.age !== 'baby' && playIdle(q) && !g.ids.includes(q.id) && !g.ask?.includes(q.id) && g.ids.some(i => (q.rel[i]?.d || 0) > 20)); if (!c.length || (g.fans || 0) > 1) return;
  const q = pick(c); if (q._cur?.a.auto) finish(q, true); g.fans = (g.fans || 0) + 1; enqueue(q, { n: 'Watch', ic: '👀', key: 'watch', auto: true, o: T, gen: a => playWatch(a, T,25) }, true);
}
function* playWatch(p, T, m) {
  const g = T._g; if (!g) return; const [x, z] = center(T), hot = new Set((OBJ[T.type].slots || []).filter(s => s.at).map(s => pi(...slotCell(T, s)))), c = beside(cellsAround(T), new Set([...taken(p), ...hot])).filter(q => roomAt(...q) === roomAt(T.x, T.z)); if (!(yield* goto(p, c.length ? c : cellsAround(T)))) return; p.face = angTo(p, x, z);
  yield* wait(p, m, { pose: 'arms', r: { fun: .5, social: .5 }, tick: dt => { p.face = angTo(p, x, z); if (g.hot > G.t - 2 && !(p._ch > G.t)) { p._ch = G.t + 4; pose(p, chance(.6) ? 'clap' : 'cheer'); } else if (!(p._ch > G.t) && p._pose !== 'arms') pose(p, 'arms'); }, until: () => T._g !== g }); g.fans--;
}
const playPose = (p, D, o) => { const n = typeof D.ps === 'function' ? D.ps(p, o) : D.ps; if (p._pose !== n) pose(p, n); };
function* playGame(p, o, k, x, A) {
  const D = PLAYG[k], alone = x?.[2] === -1, bet = x?.[2] > 0 && D.bet === 1 ? x[2] : 0, only = x?.[2] < -1 ? -x[2] : 0; let T = playHost(o, k), fresh = 0;
  if (D.sit) { if (!T) { if (!(yield* use(p, o))) return; yield* wait(p,1.5, { pose: 'cook' }); const l = playTables().filter(([, c]) => c.filter(s => openSeat(p, s) >= 0).length > 1).sort((a, b) => way(p, a[0]) - way(p, b[0]))[0]; if (!l) return bubble(p, '🪑'); T = l[0]; p._gear = 'carryup'; }
    try { const c = (playTables().find(l => l[0] === T)?.[1] || []).filter(s => openSeat(p, s) >= 0).sort((a, b) => way(p, a) - way(p, b))[0]; if (!c || !(yield* use(p, c,0))) return; } finally { p._gear = null; } }
  else if (k === 'charades') { const g = o._g, [cx, cz] = center(o), f = dirOf(o.r), n = g ? g.ids.length : 0, a = [0,.8,-.8,1.6,-1.6,2.4][n] || 0, X = cx + f[0] * (2.3 - Math.cos(a) * 1.4) + f[1] * Math.sin(a) * 1.7, Z = cz + f[1] * (2.3 - Math.cos(a) * 1.4) - f[0] * Math.sin(a) * 1.7; if (!(yield* goto(p, beside([[Math.floor(X), Math.floor(Z)]], taken(p)).filter(c => roomAt(...c) === roomAt(o.x + f[0], o.z + f[1])),0,1))) return; p._post = 0; }
  else { const S = o._sl || (o._sl = {}); let ok = false; for (let n = 0; n < 2 && !ok; n++) { const i = OBJ[o.type].slots.findIndex((q, i) => freeSlot(p, o, i) === i && !(S[i] && S[i] !== p.id && byId(S[i])?._cur?.a.o === o)); if (i < 0) break; S[i] = p.id; ok = yield* use(p, o, i); if (!ok) delete S[i]; } if (!ok) return; }
  if (!L.objs.includes(T)) return; let g = T._g; if (g) g.ids = g.ids.filter(i => byId(i)?._pg === g); if (!g || g.k !== k || !g.ids.length) { g = T._g = { k, ids: [], pt: {}, nx: G.t + 4, i: 0, n: 0, bet, box: o.id, x: x?.[0] }; fresh = 1; }
  if (g.ids.length >= D.max) return; g.ids.push(p.id); g.pt[p.id] = 0; p._pg = g; const s0 = G.t; g.t0 ??= s0; if (D.co === undefined) for (const i in g.pt) g.pt[i] = 0; if (g.ids.length > 1) { bubble(p, D.ic); g.nx = Math.max(g.nx, G.t + 2); }
  if (fresh && !alone) playCall(p, o, k, D, only); let lone = 0, cry = 0;
  try {
    yield* wait(p, A?.auto ? 80 : 200, { skill: D.sk, rate: .7, r: { fun: 1, comfort: ['fireside', 'dangle', 'lotus'].includes(D.ps) ? .3 : 0, energy: -(D.tire || 0) }, tick: dt => {
      g.ids = g.ids.filter(i => byId(i)?._pg === g); const n = g.ids.length; if (n > 1) { lone = 0; p.needs.social = clamp(p.needs.social + .55 * dt); p.needs.fun = clamp(p.needs.fun + .25 * dt); for (const i of g.ids) if (i !== p.id) { const R = rel(p, byId(i)); R.met = 1; R.d = clamp(R.d + .05 * dt); } } else lone += dt; if (n < D.max && G.t - (g.call ??= G.t) > 25 && p.id === g.ids[0] && !alone) { g.call = G.t; if (chance(.5)) playCall(p, o, k, D); }
      if (D.tv) o.on = G.t; playPose(p, D, o); if (D.sit || k === 'cards' || !SIT[p._pose] && p._pose !== 'tramp') { if (!p._on) { const [X, Z] = k === 'charades' ? playMid(g) : D.face?.(p, o) || center(T); p.face = angTo(p, X, Z); } } if (D.each) D.each(p, o, g, dt, T); if (G.t >= g.nx && p.id === g.ids[0] && (n > 1 || !D.need)) playTurn(T, g, D, k, o, A);
    }, until: () => worn(p) || o.broken || !L.objs.includes(o) || (D.out && hourDark() && G.t - s0 > 20) || (D.need && lone > (g.n ? 5 : 22)) || (enough(p, s0) && (g.n === 0 || G.t - s0 > 70)) });
    if (D.need && !g.n && lone > 20) { bubble(p, '😕'); if (!A?.auto) playSay(p, 'lonely',2, A); }
  } finally { p._pg = null; p._act = -99; p._gear = null; g.ids = g.ids.filter(i => i !== p.id); if (!g.ids.length && T._g === g) T._g = null; }
  if (G.t - s0 > 15) { playOft(p, k,1); ev(p, 'do:' + k); PLAYDONE[k]?.(p, o, g, A); }
}
const playMid = g => { const l = g.ids.map(byId).filter(Boolean); return [l.reduce((s, q) => s + q.x,0) / l.length, l.reduce((s, q) => s + q.z,0) / l.length]; };
function playTurn(T, g, D, k, o, A) {
  const l = g.ids.map(byId).filter(Boolean), q = l[g.i++ % l.length]; g.nx = G.t + D.go * rnd(.8,1.25); if (q._v?.path.length) return; q._act = G.t; q._actd = D.d; let lv = playLv(q, D.sk, (g.fans || 0) * .15); g.n++;
  if (D.bet === 1 && l.length > 1 && grown(q) && chance(.012 + Math.max(0, q.pers.playful - q.pers.nice) * .012)) lv = playCheat(q, l, g, A); g.pt[q.id] = (g.pt[q.id] || 0) + lv; PLAYTURN[k]?.(q, o, lv, l, g, T); if (D.fly) playToss(q, o, D.fly, lv); if (D.net) playRally(q, o, D, g, l);
  if (lv === 4) { g.hot = G.t; if (chance(.5)) bubble(q, pick(['😎', '✨', '💪', '🎉'])); for (const w of l) if (w !== q && !w._on && chance(.4)) bubble(w, pick(['😮', '👏', '😤'])); } else if (lv === 0 && chance(.4)) bubble(q, pick(['😬', '🙈', '💢']));
  if (l.length > 1 && chance(.07) && !G.out) playCrowd(T, g, D); if (D.bad && chance(D.bad * .5)) playBreak(q, o,1, A);
  if (D.co !== undefined) { if (D.co) { o.pr = Math.min(100, (o.pr || 0) + D.go * D.co * (.6 + lv * .3) * (l.length > 1 ? 1.15 : 1)); if (o.pr >= 100) { o.pr = 0; o.dn = (o.dn || 0) + 1; g.hot = G.t; PLAYEND[k](l, o, g, A); } } if (l.length > 1 && chance(.25)) { const w = pick(l.filter(w => w !== q)); if (lv < 1 && q.pers.nice < 4 && chance(.4)) { changeRel(w, q,-4,-1); bubble(w, '😠'); } else { changeRel(q, w,1.5,.6); changeRel(w, q,1.5,.6); bubble(w, pick(['😄', '💬', '🙂'])); } } }
  else if (g.n >= l.length * D.rd) playOver(T, g, D, k, l, A);
}
/** somebody has won: applause, bad losers, friends made over it */
function playOver(T, g, D, k, l, A) {
  g.n = 0; g.nx = G.t + 7; const s = l.slice().sort((a, b) => g.pt[b.id] - g.pt[a.id]), w = s[0], z = s[s.length - 1]; for (const i in g.pt) g.pt[i] = 0; g.ov = (g.ov || 0) + 1; if (l.length < 2) { if (g.ov === 1) playSay(w, k,1, A); return; }
  g.hot = G.t; bubble(w, '🏆'); w.needs.fun = clamp(w.needs.fun + 12); w._smile = G.t + 20; bump(w, 'won'); ev(w, 'won'); sparkle(w);
  for (const q of l) if (q !== w) { const sore = q.pers.nice < 4 || (q._mood < -10 && q.pers.nice < 6); if (sore && chance(.6)) { bubble(q, '😤'); changeRel(q, w,-7,-2); if (chance(.12)) fury(q, w,3); if (q === z) playSay(q, 'sore',0, A, { q: w.first, bad: 0 }); } else { changeRel(q, w,4,1.6); changeRel(w, q,4,1.6); if (chance(.5)) bubble(q, pick(['😄', '🤝', '👏'])); } }
  if (g.bet) for (const q of l) if (q !== w) { if (w.hh && !q.hh) pay(g.bet); else if (!w.hh && q.hh) pay(-Math.min(g.bet, G.money)); if (g.bet > 50 && q.pers.nice < 6 && chance(.5)) changeRel(q, w,-5,-1); }
  if (D.bet === 2 && z.plB !== 0) { z.plB = Math.max(0, (z.plB ?? 8) - 2); w.plB = (w.plB ?? 8) + 2; } if (isFriend(w, z)) playOnce(w, 'fr' + z.id, D.ic, `Won against ${z.first}, stayed friends`); playSay(w, k, g.bet && w.hh && !z.hh ? 4 : l.length > 2 ? 3 : 2, A, { q: z.first, $: money(g.bet || 0) });
}
function playCheat(q, l, g, A) {
  const e = l.filter(w => w !== q).find(w => chance(.12 + w.skills.logic * .05)); if (!e) { bubble(q, '😇'); return 6; } bubble(e, '🫵'); bubble(q, '😳'); g.pt[q.id] = -6; g.hot = G.t; for (const w of l) if (w !== q) changeRel(w, q,-9,-3); if (chance(.35)) fury(e, q,5); playOnce(q, 'cheat', '🃏', 'Was caught with a card up the sleeve',0); playSay(q, 'cheat',0, A, { q: e.first, bad: 0 }); return 0;
}
/** who may come along, and for what stakes */
const playSub = k => (p, o) => {
  const D = PLAYG[k], g = playHost(o, k)?._g; if (g?.ids.length || D.max < 2) return; const it = [{ n: D.need ? 'Whoever feels like it' : 'And see who joins in', ic: D.ic, f: () => order(playAct(k, o, false, D.n, D.ic,0)) }]; if (!D.need) it.push({ n: 'Just me', ic: '🧍', f: () => order(playAct(k, o, false, D.n, D.ic,-1)) });
  if (D.bet === 1 && grown(p)) for (const v of [20,100]) if (G.money >= v * 3) it.push({ n: `For ${money(v)}`, ic: '💵', f: () => order(playAct(k, o, false, `For ${money(v)}`, '💵', v)) });
  for (const q of present()) if (q !== p && playFits(D.a, q) && (q.hh || q.visit > G.t) && !q.svc && !q.ghost && !asleep(q)) it.push({ n: `With ${q.first}`, ic: '👤', f: () => order(playAct(k, o, false, `With ${q.first}`, D.ic,-q.id)) }); return it.length > 1 ? it.slice(0,10) : undefined;
};
for (const k in PLAYG) {
  const D = PLAYG[k], ta = playTaste(...D.t); ACTS[k] = { n: D.n, ic: D.ic, ad: { fun: D.co === undefined ? 46 : 40, social: 8 }, v: 1, ok: playOk(k, D), to: playSub(k), gen: (p, o, x, A) => playGame(p, o, k, x, A),
    nm: (p, o) => playHost(o, k)?._g?.ids.length && !playHost(o, k)._g.ids.includes(p.id) ? 'Join in' : D.n,
    auto: (p, o) => { if (worn(p)) return -999; const g = playHost(o, k)?._g; if (g?.ids.length) return g.ids.length >= D.max || g.ids.some(i => isMad(p, byId(i))) ? -99 : (4 + g.ids.reduce((s, i) => s + (p.rel[i]?.d || 0),0) / 30) * playOft(p, k); return D.need && !present().some(q => q !== p && playFits(D.a, q) && playIdle(q)) ? -99 : 0; } };
  const T0 = k === 'project' ? p => p.age === 'child' && isSchoolDay() ? 3 : .3 : k === 'campfire' ? p => hourDark() && !bedtime(p) ? ta(p) + 2.4 : .4 : ta; TASTE[k] = p => T0(p) * playOft(p, k);
}

/* ---------- alone ----------
   n ic a t hob as above, ps pose, pr thing in the hand, gear carried along, m minutes, ad what it is good for, r what it gives, e easier or harder, pro: grows over days, hide: the thing itself is taken along */
const PLAYS = {
  mixdrink: { on: 'bar', n: 'Invent a drink', ic: '🍸', a: 'tae', ps: 'shake', pr: 'glass', m: 12, sk: 'creativity', ad: { fun: 26 }, r: { fun: 1.6 }, t: [1.6, 'playful',.3], hob: 'cook', ok: () => G.out || G.stock >= 1 },
  stoke: { on: 'fireplace', n: 'Put a log on', ic: '🪵', a: 'tae', ps: 'crouch', m: 5, at: 1, ad: { room: 1 }, t: [.3, 'neat',.1, 'e'], ok: (p, o) => !(o.lit > G.t + 60), auto: (p, o) => (hourDark() || isWinter()) && !(o.lit > G.t) ? 5 : -99 },
  fishcare: { on: 'aquarium', n: 'Clean the aquarium', ic: '🐠', a: 'tae', ps: 'scrub', m: 16, sk: 'cleaning', ad: { room: 1 }, t: [.1], hob: 'nature', ok: (p, o) => !(o.cl > G.t - 2880), auto: p => p.pers.neat > 5 ? 5 : -99 },
  rocker: { n: 'Ride to the horizon', ic: '🐴', a: 'lc', ps: 'rodeo', m: 25, ad: { fun: 50 }, r: { fun: 1.3 }, t: [4, 'playful',.2, 'l'], hob: 'sport' },
  xylo: { n: 'Give a concert', ic: '🎼', a: 'lc', ps: 'floor', pr: 'sticks', m: 20, sk: 'creativity', ad: { fun: 46 }, r: { fun: 1.2 }, t: [3, 'outgoing',.3, 'l'], hob: 'music' },
  highsit: { n: 'Sit up high', ic: '🥄', a: 'l', ps: 'tray', m: 18, ad: { fun: 34, comfort: 12 }, r: { fun: 1.1, comfort: .4 }, t: [2.5] },
  toast: { n: 'Make toast', ic: '🍞', a: 'ctae', ps: 'cook', m: 5, sk: 'cooking', e: .6, ad: { hunger: 34 }, t: [.4], ok: () => G.stock >= 1, stock: 1, bad: .02 },
  micro: { n: 'Heat something up', ic: '🍲', a: 'ctae', ps: 'cook', m: 5, e: .3, ad: { hunger: 40 }, t: [.4, 'neat',-.1, 't'], ok: () => G.stock >= 1, stock: 1, bad: .02 },
  whisk: { n: 'Bake biscuits', ic: '🍪', a: 'ctae', ps: 'cook', m: 28, sk: 'cooking', ad: { fun: 22 }, r: { fun: .8 }, t: [1.3, 'nice',.25, 'e'], hob: 'cook', ok: () => !G.out && G.stock >= 3 && !(G.food?.n && G.t < G.food.until), stock: 3, bad: .02 },
  sew: { n: 'Sew something', ic: '🧵', a: 'tae', ps: 'sew', m: 60, sk: 'creativity', ad: { fun: 26 }, r: { fun: .5 }, t: [1.6, 'neat',.3, 'e'], hob: 'style', pro: .9, bad: .02 },
  typewrite: { n: 'Write a story for the paper', ic: '⌨️', a: 'tae', ps: 'typist', m: 70, sk: 'creativity', ad: { fun: 24 }, r: { fun: .4 }, t: [1.6, 'outgoing',-.3, 'e'], hob: 'words', pro: .8, bad: .02 },
  numbers: { n: 'Paint by numbers', ic: '🔢', a: 'ctae', ps: 'dab', m: 50, sk: 'creativity', ad: { fun: 28, comfort: 4 }, r: { fun: .7 }, t: [1.8, 'neat',.3, 'e'], hob: 'art', pro: .7 },
  pottery: { n: 'Throw a pot', ic: '🏺', a: 'ctae', ps: 'throwpot', m: 40, sk: 'creativity', ad: { fun: 30 }, r: { fun: .8, hygiene: -.25 }, t: [1.7, 'neat',-.25], hob: 'art', pro: 2.4 },
  shipkit: { n: 'Build the ship in the bottle', ic: '⛵', a: 'tae', ps: 'tweezer', m: 70, sk: 'mechanical', ad: { fun: 26 }, r: { fun: .6 }, t: [1.6, 'active',-.35, 'e'], hob: 'tinker', pro: .32 },
  chem: { n: 'Mix two things', ic: '⚗️', a: 'tae', ps: 'cook', m: 35, sk: 'logic', ad: { fun: 28 }, r: { fun: .8 }, t: [1.6, 'neat',-.3], hob: 'science' },
  crystal: { n: 'Listen to the ether', ic: '📻', a: 'ctae', ps: 'tuner', m: 45, sk: 'mechanical', ad: { fun: 26 }, r: { fun: .6 }, t: [1.5, 'outgoing',-.2, 'e'], hob: 'science' },
  massage: { n: 'Be kneaded', ic: '💆', a: 'tae', ps: 'kneaded', m: 30, ad: { comfort: 34, energy: 4 }, r: { comfort: 2.6, energy: .25, fun: .3 }, e: .4, t: [1.6, 'active',-.2, 'e'], bad: .03 },
  hammock: { n: 'Swing in the hammock', ic: '🌴', a: 'ctae', ps: 'lounge', m: 60, sk: 'body', e: .6, ad: { comfort: 34, energy: 10, fun: 12 }, r: { comfort: 1.6, energy: .22, fun: .5 }, t: [2, 'active',-.3], hob: 'nature', out: 1 },
  photolook: { n: 'Look at the photos', ic: '🖼️', a: 'ctae', ps: 'arms', m: 8, ad: { fun: 12, social: 6 }, r: { fun: 1.2, social: .8 }, t: [.8, 'nice',.1, 'e'], ok: () => (G.photos || []).length > 0 },
  ducks2: { n: 'Sail the ducks', ic: '🐤', a: 'c', ps: 'soak', m: 35, ad: { fun: 40, hygiene: 24 }, r: { fun: 1.3, hygiene: 3, comfort: 1 }, t: [2], ok: p => has('tub').length > 0, tub: 1 },
  cuppa: { n: 'Have a coffee', ic: '☕', a: 'tae', ps: 'drink', pr: 'cup', m: 10, ad: { energy: 26, comfort: 4 }, r: { energy: 1.2, fun: .5, bladder: -1.6 }, t: [.9, 'active',.1], ok: (p, o) => o.cup > 0 && (p.cof?.[0] !== day() || p.cof[1] < 4 || !p._cur), auto: p => p.cof?.[0] === day() && p.cof[1] > 1 || bedtime(p) || p.age === 'teen' && p.cof?.[0] === day() ? -99 : 0 },
  brew: { n: 'Make a pot of coffee', ic: '☕', a: 'tae', ps: 'cook', m: 6, sk: 'cooking', e: .7, ad: { energy: 10 }, t: [.2], ok: (p, o) => !(o.cup > 0), auto: p => hour() > 6 && hour() < 10 ? 8 : isParty(G.event) || mealtime() ? 3 : -99, bad: .02 },
  cuddly: { n: 'Cuddle', ic: '🧸', a: 'lct', ps: 'teddy', m: 14, ad: { comfort: 24, social: 20, fun: 8 }, r: { comfort: 1.8, social: 1.7, fun: .4 }, t: [1.4, 'outgoing',-.2, 'l'], hide: 1 },
};
function* playSolo(p, o, x, A, k) {
  const D = PLAYS[k], au = A?.auto; if (D.tub) { const t = nearest(p, 'tub'); if (!t || !(yield* use(p, o))) return; yield* wait(p,1.5, { pose: 'cook' }); if (!(yield* use(p, t))) return; } else if (D.at || !OBJ[o.type].slots?.length) { if (!(yield* goto(p, cellsAround(o)))) return; p.face = angTo(p, ...center(o)); p._use = o; } else if (!(yield* use(p, o))) return;
  if (D.stock && !G.out) { if (G.stock < D.stock) return; G.stock -= D.stock; } if (D.hide) o._hid = 1; if (D.gear) p._gear = D.gear; const s0 = G.t, lv = playLv(p, D.sk, D.e), z = (D.pro ? stint({ auto: au }) : D.m); let end = 0; p._act = -99; p._stop = 0;
  try { yield* wait(p, z, { pose: D.ps, prop: D.pr, skill: D.sk, rate: .8, r: D.r, tick: dt => { PLAYEACH[k]?.(p, o, dt, lv, G.t - s0); if (D.pro && (o.pr = (o.pr || 0) + dt * D.pro * (.6 + p.skills[D.sk] * .09)) >= 100) { o.pr = 0; end = 1; } }, until: () => end || p._stop || worn(p) && z > 12 || !L.objs.includes(o) || !D.pro && z > 20 && p.needs.fun > 97 && G.t - s0 > 25 }); } finally { o._hid = 0; p._gear = null; }
  if (au && G.t - s0 < 3 && !end) p._bad[o.id] = G.t; else playOft(p, k,1);
  if (!D.pro || end) PLAYFIN[k]?.(p, o, lv, A, x); else if (p.hh && !au) playSay(p, k,1, A, { n: Math.round(o.pr) }); ev(p, 'do:' + k); if (!D.pro || end) if (PLAYFIN[k] === undefined) playSay(p, k, lv, A); if (D.bad) playBreak(p, o, D.bad, A);
}
for (const k in PLAYS) { const D = PLAYS[k]; ACTS[k] = { n: D.n, ic: D.ic, ad: D.ad, v: 1, auto: (p, o) => worn(p) ? -999 : D.auto ? D.auto(p, o) : 0, ok: (p, o) => playFits(D.a, p) && !o.broken && (!D.out || !hourDark()) && (!D.ok || D.ok(p, o)), gen: (p, o, x, A) => playSolo(p, o, x, A, k) }; const T0 = playTaste(...D.t); TASTE[k] = p => T0(p) * playOft(p, k); if (D.on) OBJ[D.on].acts.push(k); }
ACTS.brew.v = ACTS.stoke.v = ACTS.fishcare.v = ACTS.whisk.v = ACTS.toast.v = ACTS.micro.v = 0; OBJ.fireplace.slots ||= [];

/* ---------- when things break: each in its own manner, with its own cure: [what happened, what to do, icon, minutes, pose, thing in the hand] ---------- */
const PLAYBAD = {
  coffeepot: ['The coffee machine has furred up and coughs', 'Descale it', '🫖',14, 'cook'], toaster: ['Half a slice is stuck in the toaster, glowing', 'Get the toast out with a wooden spoon', '🥄',8, 'cook'], microwave: ['The plate in the microwave turns, the light is off, the soup is cold', 'Change the fuse', '🔌',18, 'cook', 'wrench'], mixer: ['The mixer has climbed up its own dough', 'Free the mixer', '🥣',12, 'cook'],
  hoover: ['The vacuum cleaner has swallowed a sock and holds its breath', 'Pull the sock out', '🧦',10, 'crouch'], robovac: ['The robot sits in a corner, tangled in its own fringe', 'Cut the robot free', '✂️',12, 'crouch'], washer: ['The washing machine has set off across the room and stopped at the door', 'Push it back and level it', '🌀',22, 'crouch', 'wrench'], sewing: ['The sewing machine has sewn itself to the table', 'Unpick the knot', '🧵',14, 'cook'],
  typewriter: ['The letter E has jumped off the typewriter', 'Solder the E back on', '🔤',16, 'cook', 'wrench'], massage: ['The massage chair is stuck on programme five', 'Calm the chair down', '🔧',24, 'crouch', 'wrench'], console: ['The console shows one blue picture and has nothing to add', 'Blow into every opening', '💨',9, 'crouch'], railway: ['A level crossing no longer agrees with the timetable', 'Lay the track again', '🚧',20, 'crouch', 'wrench'],
  trampoline: ['A spring has left the trampoline in the direction of the neighbours', 'Fit a new spring', '🪛',18, 'crouch', 'wrench'], kite: ['The kite hangs in the tree and is having a lovely time', 'Get the kite down', '🪜',15, 'peg'], bicycle: ['The bicycle chain has come off, as chains do', 'Put the chain back on', '⛓️',10, 'crouch', 'wrench'], mic: ['The microphone only picks up a taxi rank', 'Untangle the cable', '🎙️',12, 'crouch'], synth: ['One key of the synthesiser is stuck and holds a very long note', 'Prise the key up', '🎹',12, 'cook'],
};
const playBreak = (p, o, c, A) => { if (o.broken || !chance(c * (p.hh ? 1 : .4))) return; o.broken = true; snd('bad'); bubble(p, '😶'); p._stop = 1; if (!(A?.auto && G.plN > G.t - 300)) { G.plN = G.t; note(PLAYBAD[o.type]?.[0] || `The ${thing(o.type)} just broke`, PLAYBAD[o.type]?.[2] || '🔧', p,1); } };
{
  const R = ACTS.repair, gen = R.gen, au = R.auto; R.nm = (p, o) => PLAYBAD[o.type]?.[1] || 'Repair'; R.icf = o => PLAYBAD[o.type]?.[2] || '🔧'; R.auto = (p, o) => PLAYBAD[o.type] ? (p.pers.neat > 6 || p.skills.mechanical >= 2 ? 6 : -99) : au(p, o); const ok = R.ok; R.ok = (p, o) => PLAYBAD[o.type] ? o.broken && big(p) && (p.age !== 'child' || PLAYBAD[o.type][3] < 13) : ok(p, o);
  R.gen = function* (p, o, x, A) { const B = PLAYBAD[o.type]; if (!B) return yield* gen(p, o, x, A); if (!(yield* goto(p, cellsAround(o)))) return; yield* ownSpot(p); const [X, Z] = center(o); p.face = angTo(p, X, Z); p._use = o; yield* wait(p, B[3] / (1 + p.skills.mechanical * .12), { pose: B[4], prop: B[5], skill: 'mechanical', rate: 1.2, until: () => !o.broken }); if (!o.broken) return; o.broken = false; bubble(p, '👍'); playSay(p, 'fixed',2, A); };
}

/* ---------- small things that fly, and what is added to a model while it is used ---------- */
const playG = new THREE.Group(), playFlies = []; scene.add(playG);
const PLAYM = { bball: () => GEAR.dribble[0][1](), fball: () => GEAR.kick[0][1](), boule: () => playBall(.045, STEEL), dart: () => GEAR.darts[0][1](), paddleball: () => playBall(.02, '#fffdf6'), shuttle: () => [S(.018, '#c9302c',0,0,0), cone(.035,.06, '#fffdf6',0,-.07,0,10)], toast: () => [B(.1,.1,.015, '#c98f55',0,0,0)], brick: () => [B(.11,.055,.055, 'plas:#e8604c',0,0,0)] };
const playFly = (k, a, b, d, arc) => { if (speed > 2 || playFlies.length > 24) return; const m = geoObj('pf' + k, PLAYM[k]); playG.add(m); playFlies.push({ m, a, b, d, arc, t: G.t }); };
const playPt = (o, x, y, z) => { const [X, Z] = toWorld(o, x, z); return [X, y, Z]; };
/** from the hand to the target; the worse, the further beside it */
function playToss(q, o, [a, b, d, arc, k = 'dart'], lv) { const f = q.face, s = Math.sin(f), c = Math.cos(f), m = (4 - lv) * .13, e = playPt(o, b[0] + rnd(-m, m), b[1] + (k === 'dart' ? rnd(-m, m) * .6 : 0), b[2] + (k === 'boule' ? rnd(-m, m) * 2 : 0)), y0 = a[1] * (q._r?.P.q || 1); setTimeout(() => G && playFly(k, [q.x + a[0] * c + a[2] * s, y0, q.z - a[0] * s + a[2] * c], e, d, arc), speed > 1 ? 200 : 750); if (k === 'fball') for (const w of present()) if (w._pg === q._pg && w !== q && playSlot(w, o) === 1) { w._act = G.t + .5; w._actd = 1; if (w._r) w._r.side = chance(.5) ? 1 : -1; } }
function playRally(q, o, D, g, l) { const w = l[g.i % l.length]; if (!w || w === q) return; const [k, y, d, arc] = D.net; playFly(k, [q.x, y * (q._r?.P.q || 1) + .1, q.z], [w.x, y * (w._r?.P.q || 1), w.z], d, arc); }
/** the nearest piece of wall in the same room that is still free */
const playNearWall = o => { let b = null, bs = 9; const R = roomAt(o.x, o.z); if (R) for (let a = -5; a < 7; a++) for (let c = -5; c < 7; c++) for (let r = 0; r < 4; r++) { const x = o.x + a, z = o.z + c, d = Math.hypot(a, c); if (d < bs && roomAt(x, z) === R && canPlace('scrawl', x, z, r)) { bs = d; b = [x, z, r]; } } return b; };
const playSpots = (p, n, f) => { const l = []; for (let i = 0; i < 160 && l.length < n; i++) { const c = [irnd(1, LW - 2), irnd(1, LD - 2) + lvl(p.z) * STOREY]; if (walkable(...c) && cost[pi(...c)] < 2 && f(c)) l.push(c); } return l; };
const playPuff = (o, y, n, c, x) => { const [X, Z] = center(o); burst(X, y, Z, n, c, x); };

/* ---------- what is special about each of them ---------- */
Object.assign(OBJ, { scrawl: { n: 'Drawing on the wall', w: 1, d: 1, env: -4, p: 0, cols: ['#ffffff'], layer: 'wall', slots: playAt([0,1]), acts: ['scrubwall', 'keepart'], sys: 1 } }); MODEL.scrawl = c => [playPic('scrawl',.8,.62, (x, w, h) => playScribble(x, w, h,3),0,1.0,-.482)];
const PLAYTURN = {
  hopscotch: (q, o, lv) => { if (!lv) bubble(q, '🙃'); }, skiprope: (q, o, lv) => { if (lv < 1) q._tan = G.t + 1.6; },
  billiard: (q, o, lv) => { const b = o._bl; if (b?.length) { const a = rnd(6.28); b[0].v = [Math.cos(a) * 2.6, Math.sin(a) * 2.6]; if (lv > 2 && b.length > 1) b.pop(); } if (!b || b.length < 2) o._bl = null; },
  bricks: (q, o, lv, l, g) => { if (lv < 1 && (o.tw || 0) > 2 || o.tw >= 11) { if (o.tw >= 11 && lv > 1) { playSay(q, 'bricks',4, null); playOnce(q, 'tower', '🧱', 'Built a tower as tall as the door handle'); } const n = o.tw; o.tw = 0; for (let i = 0; i < n; i++) playFly('brick', playPt(o,0, i * .06,0), playPt(o, rnd(-.7,.7),.03, rnd(-.7,.7)), rnd(.5,.9),.15); snd('bad'); g.hot = G.t; const b = l.find(w => w.age === 'toddler') || q; bubble(b, '💥'); for (const w of l) if (w !== b && !grown(w) && w.pers.nice < 5 && chance(.4)) { bubble(w, '😭'); changeRel(w, b,-5,-1); } } else o.tw = (o.tw || 0) + 1; },
  dolls: q => bubble(q, pick(['👑', '🛁', '🐉', '🍰', '👻'])), den: q => bubble(q, pick(['🔦', '👻', '🍪', '🤫', '🏴‍☠️'])), treehouse: q => bubble(q, pick(['🔭', '🏴‍☠️', '🐿️', '🤫', '🍎'])), trains: q => bubble(q, pick(['🚂', '⏱️', '🚦', '😌'])),
  picbook: (q, o, lv, l, g) => { bubble(q, pick(['🦆', '🎩', '🐻', '🌙'])); for (const w of l) if (little(w)) { w.talksP = (w.talksP || 0) + 6; w.needs.energy = clamp(w.needs.energy - 1); } },
  project: (q, o, lv, l) => { const c = l.find(w => !grown(w)); if (c && l.some(grown) && chance(.3)) bubble(l.find(grown), pick(['🤓', '✋', '📐'])); },
  science: (q, o, lv) => { playPuff(o,.95, lv < 1 ? 26 : 8, lv < 1 ? ['#555555', '#8661b0'] : ['#6bdf8a', '#8fc9e8', '#f2b84b'], { v: .5, up: 1.2, g: -.3, size: .16, life: 1 }); if (lv < 1) { q.needs.hygiene = clamp(q.needs.hygiene - 12); bubble(q, '😵'); } },
  campfire: (q, o, lv, l, g) => { g.what = pick(['song', 'apple', 'story', 'quiet']); o.lit = Math.max(o.lit || 0, G.t + 40); for (const w of l) { w._stick = null; if (g.what === 'apple') { const [x, z] = [0,.22]; const i = l.indexOf(w); w._stick = [Math.sin(i * 1.57) * .18,.5, Math.cos(i * 1.57) * .18]; w.needs.hunger = clamp(w.needs.hunger + 5); bubble(w, '🍎'); } else if (g.what === 'song') bubble(w, '🎶'); else if (g.what === 'story') { bubble(w, w === q ? '👻' : w.age === 'child' ? '😨' : '😄'); if (w.age === 'child' && w !== q && lv > 2) w.needs.fun = clamp(w.needs.fun + 4); } } },
  charades: (q, o, lv, l, g) => { pose(q, 'mime'); for (const w of l) if (w !== q) { bubble(w, pick(['❓', '🐔', '🚁', '🍝', '🧹'])); if (lv > 2) { changeRel(w, q,2,1); w._smile = G.t + 6; } } },
  trampoline: (q, o, lv) => { q._jump = .35 + q.skills.body * .05 + (q.age === 'child' ? .1 : 0); if (lv < 1) bubble(q, '😵‍💫'); },
};
PLAYG.charades.ps = p => playU(p) >= 0 ? 'mime' : p._pg?.hot > G.t - 2 ? 'clap' : 'arms';
PLAYG.trains.each = (p, o) => { o._run = G.t; };
const PLAYDONE = {
  hopscotch: (p, o, g, A) => playSay(p, 'hopscotch',3, A), dolls: (p, o, g, A) => playSay(p, 'dolls',2, A), trains: (p, o, g, A) => playSay(p, 'trains', grown(p) ? 3 : 1, A), den: (p, o, g, A) => playSay(p, 'den',2, A), trampoline: (p, o, g, A) => { p._jump = 0; playSay(p, 'trampoline', playLv(p, 'body'), A); },
  treehouse: (p, o, g, A) => { playOnce(p, 'tree', '🌳', 'Was the ruler of a tree for one afternoon'); playSay(p, 'treehouse', g.ov ? 3 : 2, A); }, charades: (p, o, g, A) => playSay(p, 'charades', playLv(p, 'charisma'), A),
  picbook: (p, o, g, A) => { if (p.age === 'toddler' && p.talksP >= 110 && !p.talks) { p.talks = true; note(`${p.first} learned to talk!`, '🗣️', p); snd('skill'); sparkle(p); } if (grown(p)) ev(p, 'care'); playSay(p, 'picbook', grown(p) ? 3 : 1, A); },
  campfire: (p, o, g, A) => { p._stick = null; if (hourDark()) playOnce(p, 'fire', '🔥', 'Sat by the fire until the stories grew longer than the logs'); playSay(p, 'campfire', g.what === 'story' ? 3 : 2, A); },
};
const PLAYEND = { // a common piece of work is finished
  jigsaw: (l, o, g, A) => { const w = l[0], miss = chance(.3); for (const q of l) { q.needs.fun = clamp(q.needs.fun + 15); if (!miss) playOnce(q, 'jig', '🧩', 'Finished a jigsaw of a thousand pieces'); } bubble(w, miss ? '😱' : '🧩'); playSay(w, 'jigsaw', miss ? 0 : 4, A, { bad: 0 }); g.hot = G.t; },
  science: (l, o, g, A) => { const w = l[0], lv = playLv(w, 'logic'); playPuff(o,1,40, ['#6bdf8a', '#f2b84b', '#e58bb0', '#ffffff'], { v: 1, up: 2.4, g: 3, glow: 1.5 }); if (schoolAge(w)) w.grade = clamp((w.grade || 60) + 2,0,100); playSay(w, 'science', lv, A); },
  project: (l, o, g, A) => { const c = l.find(schoolAge) || fam().find(schoolAge), ad = l.find(grown), lv = clamp(playLv(c || l[0], 'creativity') + (ad ? 1 : 0),0,4); playPuff(o,1.15,70, ['#ff7a2a', '#ffc04a', '#e8604c'], { v: .9, up: 3.4, g: 5, glow: 2.4, life: 1.4 }); snd('zap'); for (const q of l) { q.needs.hygiene = clamp(q.needs.hygiene - 14); q._smile = G.t + 20; } if (!c) return; c.grade = clamp((c.grade || 60) + 3 + lv * 2,0,100); if (ad) { changeRel(c, ad,8,4); changeRel(ad, c,8,4); playOnce(c, 'volc', '🌋', `Built a volcano with ${ad.first}. The ceiling remembers it too`); } ev(c, 'grade'); playSay(c, 'project', lv, A, { q: ad?.first || c.first }); },
};
const PLAYEACH = {
  stoke: (p, o, dt, lv, t) => { if (t > 2 && !(o.lit > G.t)) { o.lit = G.t + 240; playPuff(o,.5,20, ['#ffb14a', '#ff7a2a'], { v: .5, up: 1.6, glow: 3, size: .05 }); snd('crackle', p); } }, mixdrink: (p, o, dt) => { if (chance(dt * .5)) bubble(p, pick(['🍋', '🥒', '🌶️', '🧊', '🍒'])); },
  chem: (p, o, dt, lv) => { if (chance(dt * .6)) playPuff(o,1.1,3, [pick(['#6bdf8a', '#e58bb0', '#4aa3d8', '#f2b84b'])], { v: .1, up: .6, g: -.2, size: .14, life: 1.4, glow: .8 }); }, xylo: (p, o, dt) => { if (chance(dt * .12)) for (const q of present()) if (q !== p && big(q) && playNear(p, q,6)) { const like = q.pers.nice > 5; bubble(q, like ? '👏' : '🙉'); q.needs.fun = clamp(q.needs.fun + (like ? 1.5 : -1.5)); } },
  massage: (p, o, dt, lv) => { if (chance(dt * .1)) { p._act = G.t; p._actd = 3; bubble(p, pick(['😌', '😳', '🥐'])); } }, hammock: (p, o, dt, lv, t) => { if (lv < 1 && t > 6 && !p._fell) { p._fell = 1; p._stop = 1; bubble(p, '🙃'); snd('bad', p); } }, crystal: (p, o, dt) => { if (chance(dt * .14)) bubble(p, pick(['📡', '🎶', '🗣️', '❓', '🌍'])); },
  highsit: (p, o, dt) => { if (chance(dt * .25)) { bubble(p, pick(['🥄', '🥣', '😄'])); burst(p.x,1, p.z,3, ['#f2a13c', '#fff3c4'], { v: .8, up: 1.4, g: 6 }); } }, shipkit: (p, o, dt, lv) => { if (chance(dt * .0016 * (8 - p.skills.mechanical))) { o.pr = Math.max(0, (o.pr || 0) - 18); bubble(p, '🤧'); playSay(p, 'shipkit',0, p._cur?.a); } },
  cuddly: (p, o) => { if (o.own == null && !grown(p)) { o.own = p.id; o.nm = pick(['Button', 'Mr. Crumb', 'Pillow', 'Captain', 'Toffee', 'Mrs. Flap']); playOnce(p, 'ted', '🧸', `Found a friend for life: ${o.nm}`); } }, ducks2: (p, o, dt) => { if (chance(dt * .5)) burst(p.x,.7, p.z,4, ['#cfeeff', '#ffffff'], { v: .8, up: 1.6, g: 6 }); if (chance(dt * .1)) bubble(p, pick(['🐤', '⚓', '🌊'])); }, brew: (p, o, dt) => { if (chance(dt)) playPuff(o,1.15,1, ['#ffffff'], { v: .1, up: .5, g: -.1, size: .12, life: 1.2, glow: .5 }); },
};
const playSell = (p, n) => { if (p.hh && n > 0) { pay(Math.round(n)); if (n >= 500) ev(p, 'earn'); } };
const PLAYFIN = {
  mixdrink: (p, o, lv, A) => { p.needs.fun = clamp(p.needs.fun + lv * 5 - 4); if (!G.out) G.stock = Math.max(0, G.stock - 1); for (const q of present()) if (q !== p && big(q) && q.age !== 'child' && playNear(p, q,4) && playIdle(q)) { bubble(q, lv > 1 ? '😋' : '🤢'); q.needs.fun = clamp(q.needs.fun + lv * 3 - 2); changeRel(q, p, lv > 1 ? 3 : -1,1); } if (G.event) score(lv - 1); if (lv === 4) playOnce(p, 'mix', '🍸', 'Invented a drink that now has a name'); playSay(p, 'mixdrink', lv, A); },
  stoke: (p, o, lv, A) => playSay(p, 'stoke',2, A), fishcare: (p, o, lv, A) => { o.cl = G.t; o.dirt = 0; playSay(p, 'fishcare', lv, A); },
  toast: (p, o, lv, A) => { playFly('toast', playPt(o,0,1.05,-.1), playPt(o, rnd(-.3,.3),.9,.3),.8,.5); if (lv < 1) playPuff(o,1.15,14, ['#444444', '#777777'], { v: .3, up: .8, g: -.3, size: .22, glow: .2, life: 1.8 }); p.needs.hunger = clamp(p.needs.hunger + 12 + lv * 7); playSay(p, 'toast', lv, A); },
  micro: (p, o, lv, A) => { p.needs.hunger = clamp(p.needs.hunger + 26 + lv * 5); if (lv < 1) { playPuff(o,1.1,20, ['#f2c230', '#fff3c4'], { v: 1.2, up: 1.6, g: 7 }); p.needs.hygiene = clamp(p.needs.hygiene - 8); } playSay(p, 'micro', lv, A); },
  sew: (p, o, lv, A) => { playSell(p,30 + lv * 45); if (lv > 2) p.needs.comfort = clamp(p.needs.comfort + 10); playSay(p, 'sew', lv, A); }, typewrite: (p, o, lv, A) => { playSell(p, [0,30,90,180,420][lv]); if (lv === 4) { playOnce(p, 'pap', '📰', 'Had a story printed on page three'); sparkle(p); } playSay(p, 'typewrite', lv, A); },
  numbers: (p, o, lv, A) => { o.dn = (o.dn || 0) + 1; playSell(p,20 + lv * 15); playSay(p, 'numbers', lv, A); }, pottery: (p, o, lv, A) => { if (lv > 0) o.dn = Math.min(5, (o.dn || 0) + 1); if (o.dn >= 5 || lv === 4) { playSell(p,40 + lv * 40); o.dn = 0; } if (!lv) burst(...playPt(o,0,.6,-.5),18, ['#a9713f'], { v: 1.2, up: 1, g: 6 }); playSay(p, 'pottery', lv, A); },
  shipkit: (p, o, lv, A) => { o.dn = (o.dn || 0) + 1; playSell(p,260 + p.skills.mechanical * 60); p.aspPts += 800; sparkle(p); playOnce(p, 'ship', '⛵', 'Finished a ship inside a bottle, sails and all'); playSay(p, 'shipkit',4, A); },
  chem: (p, o, lv, A) => { if (lv < 1) { playPuff(o,1.1,60, ['#333333', '#777777', '#8661b0'], { v: 1.4, up: 1.6, g: -.2, size: .3, life: 1.8, glow: .3 }); snd('zap', p); p.needs.hygiene = clamp(p.needs.hygiene - 35); pose(p, 'flail'); } else if (lv === 4) playSell(p,300); else if (lv === 3) p.needs.energy = clamp(p.needs.energy + 25); playSay(p, 'chem', lv, A); },
  crystal: (p, o, lv, A) => { const n = hourDark() ? Math.min(4, lv + 1) : Math.min(2, lv); p.needs.social = clamp(p.needs.social + n * 5); playSay(p, 'crystal', n, A); }, hammock: (p, o, lv, A) => { p._fell = 0; playSay(p, 'hammock', lv, A); },
  photolook: (p, o, lv, A) => { const f = pick(G.photos), l = f.i.map(i => byId(i)).filter(q => q && q !== p); bubble(p, l.length ? pick(['🥹', '😄', '💗']) : '🤔'); for (const q of l) changeRel(p, q,2,1.5); playSay(p, 'photolook',2, A); },
  whisk: (p, o, lv, A) => { if (lv < 1) { playPuff(o,1.2,60, ['#ffffff', '#f3efe6'], { v: 1.6, up: 1.4, g: 1, size: .22, life: 1.6, glow: .6 }); p.needs.hygiene = clamp(p.needs.hygiene - 25); } else { const c = cellsAround(o)[0] || cellOf(p); G.stock += 0; p._bis = lv; enqueue(p, { n: 'Serve the biscuits', ic: '🍪', auto: A?.auto, gen: q => serveFood(q, [c],22,3 + lv,6, 'A tray of biscuits', '🍪') }, true); } playSay(p, 'whisk', lv, A); },
  cuppa: (p, o, lv, A) => { o.cup--; p.cof = p.cof?.[0] === day() ? [day(), p.cof[1] + 1] : [day(),1]; if (p.cof[1] > 3) { bubble(p, '⚡'); p.needs.comfort = clamp(p.needs.comfort - 20); playSay(p, 'cuppa',0, A, { bad: 0 }); } else playSay(p, 'cuppa', p.cof[1], A); },
  brew: (p, o, lv, A) => { o.cup = 6; o.cq = lv; playSay(p, 'brew', lv, A); if (A?.auto) enqueue(p, objAct('cuppa', o, true), true); },
  cuddly: (p, o, lv, A) => { o.wr = (o.wr || 0) + 1; if (p._mood < 0) p.needs.comfort = clamp(p.needs.comfort + 12); if (p.age === 'teen') playSay(p, 'cuddly',4, A, { q: o.nm || '' }); else playSay(p, 'cuddly', o.wr > 14 ? 0 : 2, A, { q: o.nm || '', bad: 0 }); },
};
ACTS.cuddly.nm = (p, o) => o.nm ? `Cuddle ${o.nm}` : 'Cuddle'; ACTS.cuddly.auto = (p, o) => o.own == null ? 4 : o.own === p.id ? (p._mood < 10 ? 7 : 2) : -99;

/* ---------- the rest, one by one ---------- */
/** walks with something in the hands: n legs over the lot */
function* playRoam(p, gait, n, f, run, each) { p._walkas = p._gear = gait; try { for (let i = 0; i < n; i++) { const c = playSpots(p,5, f).sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) - Math.hypot(a[0] - p.x, a[1] - p.z))[i % 2]; if (!c || !(yield* goto(p, [c], run))) continue; if (each && (yield* each(i)) === false) break; } } finally { p._walkas = p._gear = null; } }
/** a small child or a baby is carried to o and put there */
function* playBring(p, b, o, then) { yield* withPerson(p, b, function* () { b._hold = p; b._carried = p; if (b._cur) finish(b, true); release(b); pose(p, 'hold'); yield* wait(p,1); const ok = yield* goto(p, cellsAround(o)); b._carried = null; if (!ok || freeSlot(b, o) < 0) { placeLittle(b, p); return bubble(p, '🤷'); } b.x = p.x; b.z = p.z; sitOn(b, o,0); p.face = angTo(p, ...center(o)); yield* then(); }); }
const playInhouse = (p, o) => c => roomAt(...c) && roomAt(...c) === (roomAt(p.x, p.z) || roomAt(o.x, o.z)), playGarden = c => !roomAt(...c) && lvl(c[1]) === 0;
Object.assign(ACTS, {
  hide: { n: 'Play hide and seek', ic: '🙈', ad: { fun: 50, social: 10 }, v: 1, ok: p => p.age === 'child' || p.age === 'teen' || grown(p) && p.pers.playful > 5, auto: p => present().some(q => q !== p && q.age === 'child' && playIdle(q)) && !hourDark() ? 1 : -99, gen: function* (p, o, x, A) {
    if (!(yield* goto(p, cellsAround(o)))) return; const g = p._pg = { k: 'hide', ids: [p.id], found: [] }, l = present().filter(q => q !== p && playIdle(q) && (q.age === 'child' || q.pers.playful > 6 && big(q) || q.age === 'teen' && q.pers.playful > 3)).slice(0,4); if (!l.length) { p._pg = null; bubble(p, '😕'); return playSay(p, 'lonely',2, A); }
    const spots = L.objs.filter(q => !OBJ[q.type].layer && lvl(q.z) === lvl(p.z) && (isTall(q.type) || (OBJ[q.type].w * OBJ[q.type].d) > 1)).map(q => pick(cellsAround(q))).filter(Boolean).sort(() => rnd() - .5);
    for (const q of l) { const c = spots.pop(); if (!c) break; if (q._cur) finish(q, true); g.ids.push(q.id); enqueue(q, { n: 'Hide', ic: '🙈', auto: true, key: 'hide', gen: function* (a) { a._pg = g; try { if (!(yield* goto(a, [c, ...beside([c], taken(a))],1))) return; a._hid0 = 1; a.face = rnd(6.28); yield* wait(a,60, { pose: 'duck', r: { fun: 1, social: .3 }, until: () => g.found.includes(a.id) || p._pg !== g }); a._hid0 = 0; if (g.found.includes(a.id)) yield* wait(a,3, { pose: 'laugh' }); } finally { a._pg = null; } } }, true); }
    try { p.face = angTo(p, ...center(o)); yield* wait(p,9, { pose: 'count' }); bubble(p, '👀'); const left = () => l.filter(q => q._pg === g && !g.found.includes(q.id)); let last;
      for (let i = 0; i < 9 && left().length; i++) { const q = pick(left()); if (chance(.45) && spots.length) { yield* goto(p, [spots.pop()]); yield* wait(p,1.5, { pose: 'idle' }); bubble(p, '❓'); continue; } if (!(yield* goto(p, around(q)))) { g.found.push(q.id); continue; } p.face = angTo(p, q.x, q.z); g.found.push(last = q.id); bubble(p, '👉'); bubble(q, '😆'); p.needs.fun = clamp(p.needs.fun + 10); changeRel(p, q,3,1.5); changeRel(q, p,3,1.5); yield* wait(p,2, { pose: 'laugh' }); }
      const w = byId(last); ev(p, 'do:hide'); if (w) { ev(w, 'do:hide'); ev(w, 'won'); bump(w, 'won'); playOnce(w, 'hid', '🙈', 'Was found last of all'); playSay(p, 'hide', left().length ? 4 : 2, A, { q: w.first }); } } finally { p._pg = null; }
  } },
  kite: { n: 'Fly the kite', ic: '🪁', ad: { fun: 48 }, v: 1, ok: (p, o) => big(p) && !o.broken && !hourDark(), gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; const c = playSpots(p,6, c => playGarden(c) && Math.hypot(c[0] - o.x, c[1] - o.z) < 9); o._hid = 1; p._gear = 'kiteup'; try { if (c[0]) yield* goto(p, [c[0]],1); const lv = playLv(p, 'body',.3), s0 = G.t; p._kite = [o.c || 0,.4 + lv * .15]; p.face = 0; yield* wait(p, lv < 1 ? 14 : 45, { pose: 'kiteup', skill: 'body', rate: .4, r: { fun: 1.3 }, until: () => enough(p, s0) || worn(p) }); p._kite = null; if (lv < 1 && L.objs.some(t => t.type === 'tree' || t.type === 'pine')) playBreak(p, o,1, A); else playSay(p, 'kite', lv, A); ev(p, 'do:kite'); } finally { o._hid = 0; p._kite = p._gear = null; } } },
  cycle: { n: 'Ride a bicycle', ic: '🚲', ad: { fun: 40 }, v: 0, nm: p => (p.bike || 0) < 100 ? 'Learn to ride a bicycle' : 'Ride a bicycle', ok: (p, o) => big(p) && p.age !== 'elder' && !o.broken && !hourDark(), gen: function* (p, o, x, A) {
    if (!(yield* use(p, o))) return; p.bike ??= p.age === 'child' ? 0 : 100; const learn1 = p.bike < 100, h = learn1 && present().filter(q => q !== p && grown(q) && playIdle(q)).sort((a, b) => way(p, a) - way(p, b))[0]; o._hid = 1; p._bik = o.c || 0;
    if (h) { if (h._cur) finish(h, true); enqueue(h, { n: 'Hold the saddle', ic: '🚲', auto: true, key: 'steady', gen: function* (a) { a._walkas = 'steady'; try { for (let i = 0; i < 12 && p._bik != null; i++) { yield* goto(a, around(p),1); yield* wait(a,1, { pose: 'clap' }); } } finally { a._walkas = null; } } }, true); }
    try { yield* playRoam(p, 'cycle', A?.auto ? 7 : 12, playGarden,1, function* () { if (p.bike < 100) { p.bike += 5 + p.skills.body + (h ? 5 : 0); p._r && (p._r.wob = 1 - p.bike / 100); if (chance(.6 - p.bike * .005)) { p._walkas = p._gear = null; bubble(p, '🩹'); snd('bad', p); yield* wait(p,3, { pose: 'crouch' }); p.needs.comfort = clamp(p.needs.comfort - 6); p._walkas = p._gear = 'cycle'; } if (p.bike >= 100) { sparkle(p); snd('skill'); note(`${p.first} can ride a bicycle!`, '🚲', p); remember(p, '🚲', h ? `Learned to ride a bicycle. ${h.first} let go without saying so` : 'Learned to ride a bicycle, alone and with two plasters',1); if (h) { changeRel(p, h,10,6); changeRel(h, p,10,6); ev(h, 'teach', p.id); } return false; } } p.needs.fun = clamp(p.needs.fun + 5); learn(p, 'body',4); if (worn(p)) return false; }); if (!learn1) { playBreak(p, o,.04, A); playSay(p, 'cycle',2, A); } else if (p.bike < 100) playSay(p, 'cycle',0, A, { bad: 0 }); ev(p, 'do:cycle'); } finally { o._hid = 0; p._bik = null; }
  } },
  hoover: { n: 'Vacuum the room', ic: '🧹', ad: { room: 1 }, ok: (p, o) => big(p) && !o.broken, auto: (p, o) => p.pers.neat > 5 && o.day !== day() && hour() > 9 && hour() < 19 ? p.pers.neat : -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; o._hid = 1; o.day = day(); const R = playInhouse(p, o); try { yield* playRoam(p, 'vac',8, R,0, function* (i) { learn(p, 'cleaning',5); for (const q of L.objs) if (q.dirt && R([q.x, q.z])) q.dirt *= .85; if (i === 3) for (const q of present()) if (q !== p && playNear(p, q,5) && ['tv', 'read', 'jam'].includes(q._cur?.a.key)) { bubble(q, '🙉'); } p._walkas = 'vac'; yield* wait(p,1.5, { pose: 'vac' }); }); } finally { o._hid = 0; } const lv = playLv(p, 'cleaning'); if (lv === 4) playSell(p,12); p.needs.fun = clamp(p.needs.fun + p.pers.neat - 5); playSay(p, 'hoover', lv, A); playBreak(p, o,.04, A); } },
  robot: { n: 'Send the robot out', ic: '🤖', nm: (p, o) => o.run > G.t ? 'Call the robot back' : 'Send the robot out', ad: { room: 1 }, ok: (p, o) => big(p) && !o.broken, auto: (p, o) => o.day !== day() && hour() > 8 ? 5 : -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p,1.2, { pose: 'crouch' }); if (o.run > G.t) o.run = 0; else { o.run = G.t + 90; o.day = day(); playSay(p, 'robot',2, A); } } },
  laundry: { n: 'Do the washing', ic: '🧺', ad: { room: 1 }, ok: (p, o) => big(p) && !o.broken && !(o.run > G.t) && (G.lau || 0) > 0, auto: p => (G.lau || 0) > 5 && p.pers.neat > 3 ? 5 : -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p,4, { pose: 'cook', prop: 'cloth', skill: 'cleaning' }); if (!G.lau) return; o.ld = Math.min(9, Math.ceil(G.lau)); G.lau = Math.max(0, G.lau - 9); o.run = G.t + 40; o.wl = playLv(p, 'cleaning',.5); o.by = p.id; playSay(p, 'laundry',2, A); playBreak(p, o,.03, A); } },
  hang: { n: 'Hang up the washing', ic: '👕', ad: { room: 1 }, ok: (p, o) => big(p) && p.age !== 'child' && G.wet > 0 && !o.ln, auto: () => hourDark() ? -99 : 9, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; while (G.wet > 0 && (o.ln || 0) < 9) { p._act = G.t; p._actd = 1.4; yield* wait(p,2, { pose: 'peg', skill: 'cleaning' }); if (!(G.wet > 0)) break; G.wet--; o.ln = (o.ln || 0) + 1; } o.dt = G.t + 200; playSay(p, 'hang', isWinter() ? 0 : 2, A, { bad: 0 }); } },
  takedown: { n: 'Take down the washing', ic: '🧺', ad: { room: 1 }, ok: (p, o) => big(p) && o.ln > 0 && G.t > (o.dt || 0), auto: () => 8, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; while (o.ln > 0) { yield* wait(p,1.2, { pose: 'peg' }); if (o.ln > 0) { o.ln--; G.dry = (G.dry || 0) + 1; } } playSay(p, 'takedown',2, A); } },
  iron: { n: 'Iron', ic: '👔', ad: { room: 1 }, ok: p => (p.age === 'teen' || grown(p)) && G.dry > 0, auto: p => p.pers.neat > 4 ? 4 : -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; const lv = playLv(p, 'cleaning'), n = G.dry; yield* wait(p, n * 2.5, { pose: 'cook', skill: 'cleaning', until: () => !G.dry, tick: dt => { G.dry = Math.max(0, G.dry - dt / 2.5); if (chance(dt * .5)) playPuff(o,1,2, ['#ffffff'], { v: .1, up: .5, g: -.1, size: .16, life: 1, glow: .5 }); } }); G.dry = 0; for (const q of fam()) if (q.job && lv > 1) q.job.perf = Math.min(100, q.job.perf + 2); p.needs.room = clamp(p.needs.room + 10); playSay(p, 'iron', lv, A); } },
  photo: { n: 'Take a photo', ic: '📸', ad: { fun: 18, social: 10 }, ok: p => big(p) && p.age !== 'child' && !hourDark(), to: (p, o) => [{ n: 'Everybody together', ic: '👨‍👩‍👧', f: () => order(playAct('photo', o, false, 'Everybody together', '📸',0)) }, ...present().filter(q => q !== p && big(q) && !q.svc && !q.ghost).slice(0,7).map(q => ({ n: `Of ${q.first}`, ic: '👤', f: () => order(playAct('photo', o, false, `Of ${q.first}`, '📸', q.id)) }))], auto: () => (G.photos?.[0]?.d ?? -9) < day() - 3 && present().filter(playIdle).length > 1 ? 3 : -99, gen: function* (p, o, x, A) {
    if (!(yield* use(p, o))) return; const S = { on: 1 }, f = dirOf(o.r), [cx, cz] = center(o), l = present().filter(q => q !== p && q.age !== 'baby' && (x?.[2] ? q.id === x[2] : playIdle(q) && way(p, q) < 30)).slice(0,5); if (!l.length) return bubble(p, '🤷'); let here = 0;
    l.forEach((q, i) => { const c = [Math.floor(cx + f[0] * (2.6 + (i > 2 ? 1 : 0)) + f[1] * ((i % 3) * 1.01 - 1)), Math.floor(cz + f[1] * (2.6 + (i > 2 ? 1 : 0)) - f[0] * ((i % 3) * 1.01 - 1))]; if (q._cur?.a.auto) finish(q, true); enqueue(q, { n: 'Smile', ic: '😁', auto: true, key: 'smile', gen: function* (a) { if (!(yield* goto(a, [c, ...beside([c], taken(a))],1))) return; here++; a.face = angTo(a, cx, cz); a._smile = G.t + 20; yield* wait(a,25, { pose: pick(['cheer', 'wave', 'arms', 'laugh', 'idle']), r: { fun: .8 }, until: () => !S.on }); } }, true); });
    yield* wait(p,20, { pose: 'snap', skill: 'creativity', until: () => here >= l.length }); yield* wait(p,4, { pose: 'snap' }); p._act = G.t - .9; p._actd = 1.6; burst(cx,1.45, cz,14, ['#ffffff'], { v: 2.4, up: .4, g: 0, glow: 6, size: .2, life: .35 }); snd('shutter', p); const lv = playLv(p, 'creativity'); yield* wait(p,1.5); S.on = 0; if (!here) return; (G.photos || (G.photos = [])).unshift({ d: day(), i: [...l.map(q => q.id)], lv }); G.photos.length = Math.min(12, G.photos.length); G.phN = (G.phN || 0) + 1; ev(p, 'do:photo'); for (const q of l) changeRel(q, p,1.5,1); playSay(p, 'photo', lv, A, { q: pick(l).first });
  } },
  letter: { n: 'Write a letter', ic: '✉️', ad: { social: 30, fun: 6 }, ok: p => big(p) && playPals(p).length > 0, to: (p, o) => playPals(p).slice(0,8).map(q => ({ n: `To ${q.first}`, ic: '✉️', f: () => order(playAct('letter', o, false, `To ${q.first}`, '✉️', q.id)) })), auto: p => (p.let ?? -9) < day() - 3 && p.pers.outgoing < 7 ? 1.5 : -99, gen: function* (p, o, x, A) { const q = byId(x?.[2]) || playPals(p)[0]; if (!q || !(yield* use(p, o))) return; yield* wait(p,32, { pose: 'pen', skill: 'creativity', rate: .7, r: { social: .9, fun: .3 }, tick: dt => { if (chance(dt * .1)) bubble(p, pick(['✍️', '🤔', '💭'])); } }); const lv = playLv(p, 'charisma',.6); p.let = day(); (G.mail || (G.mail = [])).push({ t: G.t + 1440 * rnd(.9,1.8), a: q.id, b: p.id, lv }); changeRel(q, p,3 + lv * 2.5,2 + lv); ev(p, 'do:letter'); playSay(p, 'letter', lv, A, { q: q.first }); } },
  bury: { n: 'Bury the time capsule', ic: '⚱️', icf: () => '📦', ad: { fun: 1 }, ok: (p, o) => big(p) && !o.bur && playOut(o), auto: () => -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p,14, { pose: 'dig', skill: 'body', tick: dt => { if (chance(dt * 1.5)) playPuff(o,.1,5, ['#6b4a32', '#8a6a4c'], { v: .8, up: 1.4, g: 6 }); } }); o.bur = G.t; o.cap = fam().map(q => q.id); for (const q of fam()) if (big(q)) remember(q, '📦', 'Put something into a time capsule and promised not to tell',1); playSay(p, 'bury',2, A); } },
  digup: { n: 'Dig up the time capsule', ic: '⛏️', ad: { fun: 1 }, ok: (p, o) => big(p) && o.bur > 0, auto: () => -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p,14, { pose: 'dig', skill: 'body', tick: dt => { if (chance(dt * 1.5)) playPuff(o,.1,5, ['#6b4a32', '#8a6a4c'], { v: .8, up: 1.4, g: 6 }); } }); const d = Math.floor((G.t - o.bur) / 1440), l = (o.cap || []).map(info).filter(Boolean), gone = l.find(q => !byId(q.id) || !byId(q.id).hh); o.bur = 0; o.cap = null; if (d >= 7) { sparkle(p); p.aspPts += 1000; for (const q of present()) if (q.hh && big(q)) { q.needs.fun = clamp(q.needs.fun + 25); remember(q, '📦', `Opened a time capsule after ${d} days and recognised nothing but the handwriting`,1); } } playSay(p, 'digup', d < 7 ? 0 : gone ? 4 : 2, A, { q: gone?.first || p.first, n: d, bad: 0 }); } },
  highfeed: { n: 'Feed in the high chair', ic: '🥣', ad: { fun: 0 }, ok: (p, o) => big(p) && p.age !== 'child' && !o._u?.[0] && fam().some(b => b.age === 'toddler' && !b.away && !b._hold && b.needs.hunger < 85), auto: () => { const b = fam().find(b => b.age === 'toddler' && !b.away && !b._hold); return b && b.needs.hunger < 35 && !asleep(b) ? 14 + (35 - b.needs.hunger) * .3 : -99; }, gen: function* (p, o, x, A) {
    const b = fam().filter(b => b.age === 'toddler' && !b.away).sort((a, b) => a.needs.hunger - b.needs.hunger)[0]; if (!b) return; yield* playBring(p, b, o, function* () { const lv = playLv(p, 'charisma', b.pers.nice / 10 - .3); p._feed = b.id; p._gear = 'spoon'; try { yield* wait(p,14, { pose: 'feed', tick: (dt, t) => { b.needs.hunger = clamp(b.needs.hunger + 6 * dt); b.needs.fun = clamp(b.needs.fun + dt); b._act = G.t - .5; b._actd = 2; if (chance(dt * .22)) { bubble(b, lv < 2 ? '🙅' : '😋'); if (lv < 2) burst(b.x,1.05, b.z,8, ['#f2a13c', '#fff3c4'], { v: 1.3, up: 1.4, g: 6 }); } } }); } finally { p._feed = p._gear = null; } changeRel(b, p,5,3); changeRel(p, b,5,3); ev(p, 'care'); if (lv < 1) { p.needs.hygiene = clamp(p.needs.hygiene - 18); o.dirt = 30; } playSay(p, 'highfeed', lv, A, { q: b.first }); }); if (b._on?.o === o) { b._q = []; enqueue(b, { n: 'Sit up high', ic: '🥄', auto: true, gen: function* (q) { sitOn(q, o,0); q._act = -99; yield* wait(q,12, { pose: 'tray', r: { fun: 1 } }); } }); }
  } },
  pottysit: { n: 'Sit on the potty', ic: '🚽', ad: { bladder: 120 }, ok: p => p.age === 'toddler', gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; const hit = p.potty || chance(.4 + (p.pottyP || 0) / 160); yield* wait(p,7, { pose: 'potty', r: hit ? { bladder: 16 } : { bladder: 5 } }); if (p.potty) return; if (hit) { p.needs.bladder = 95; p.pottyP = (p.pottyP || 0) + 24; bubble(p, '🎉'); const q = present().find(q => q !== p && big(q) && playNear(p, q,8) && playIdle(q)); if (q) { pose(q, 'clap'); bubble(q, '👏'); } if (p.pottyP >= 110) { p.potty = true; note(`${p.first} is potty trained!`, '🚽', p); snd('skill'); sparkle(p); } else playSay(p, 'pottysit',3, { auto: 1 }); } else { p.pottyP = (p.pottyP || 0) + 6; bubble(p, '🤷'); } } },
  babymat: { n: 'Lay the baby on the mat', ic: '🐘', ad: { fun: 0 }, ok: (p, o) => big(p) && p.age !== 'child' && !o._u?.[0] && fam().some(b => b.age === 'baby' && !b.away && !b._hold), auto: () => { const b = fam().find(b => b.age === 'baby' && !b.away && !b._hold); return b && b.needs.fun < 30 && !asleep(b) && b.needs.hunger > 0 ? 10 : -99; }, gen: function* (p, o, x, A) { const b = fam().find(b => b.age === 'baby' && !b.away && !b._hold); if (!b) return; yield* playBring(p, b, o, function* () { p._post = 0; yield* wait(p,8, { pose: 'floor', r: { social: 1 }, tick: dt => { b.needs.fun = clamp(b.needs.fun + 3 * dt); b.needs.social = clamp(b.needs.social + 2 * dt); if (chance(dt * .3)) bubble(b, pick(['🐘', '⭐', '😄'])); } }); changeRel(p, b,3,2); playSay(p, 'babymat',2, A, { q: b.first }); }); } },
  windmobile: { n: 'Wind up the mobile', ic: '🌟', ad: { fun: 0 }, ok: (p, o) => big(p) && !(o.wind > G.t), auto: (p, o) => fam().some(b => little(b) && !b.away && playNear(o, b,5) && b.needs.energy < 60) ? 9 : -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p,2, { pose: 'cook' }); o.wind = G.t + 90; const lv = playLv(p, null); if (lv < 1 && p.needs.energy < 20) { yield* wait(p,12, { pose: 'sway', r: { energy: .8 } }); playSay(p, 'windmobile',0, A, { bad: 0 }); } else playSay(p, 'windmobile',2, A); } },
  pushcart: { n: 'Push the cart', ic: '🛒', ad: { fun: 50 }, ok: p => p.age === 'toddler', gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; o._hid = 1; try { yield* playRoam(p, 'cart',5, c => lvl(c[1]) === lvl(o.z) && !!roomAt(...c) === !!roomAt(o.x, o.z) && Math.hypot(c[0] - o.x, c[1] - o.z) < 7,0, function* () { p.needs.fun = clamp(p.needs.fun + 9); if (!p.walks) { p.walksP = (p.walksP || 0) + 6; if (p.walksP >= 110) { p.walks = true; note(`${p.first} took a first step!`, '👣', p); snd('skill'); sparkle(p); } } bubble(p, pick(['📦', '😄', '🚗'])); yield* wait(p,1.5, { pose: 'idle' }); }); } finally { o._hid = 0; } playSay(p, 'pushcart',2, A); } },
  crayons: { n: 'Draw', ic: '🖍️', ad: { fun: 46 }, ok: p => p.age === 'child', v: 1, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; const s0 = G.t; yield* wait(p,40, { pose: 'draw', skill: 'creativity', r: { fun: 1.1 }, until: () => enough(p, s0) }); if (G.t - s0 < 10) return; ev(p, 'do:crayons'); const w = p.hh && !G.out && p.pers.nice + p.pers.neat < 11 && chance(.3) && !L.objs.some(q => q.type === 'scrawl') && playNearWall(o); if (w) { addObj('scrawl', ...w,0, { by: p.id }); bubble(p, '😇'); return playSay(p, 'crayons',0, A); } const f = nearest(p, 'fridge'); if (f && p.hh && !G.out && (yield* use(p, f))) { yield* wait(p,1.5, { pose: 'cook' }); f.dr = { n: irnd(1,99), by: p.id }; const g = present().find(q => grown(q) && playNear(p, q,8)); if (g) { bubble(g, '🥹'); changeRel(g, p,3,2); } playSay(p, 'crayons', p.skills.creativity > 4 ? 4 : 2, A); } } },
  scrubwall: { n: 'Scrub the wall', ic: '🧽', ad: { room: 1 }, ok: p => big(p), auto: p => p.pers.neat > 5 && grown(p) ? 7 : -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p,14, { pose: 'scrub', skill: 'cleaning' }); if (L.objs.includes(o)) { removeObj(o); playSay(p, 'scrubwall',2, A); } } },
  keepart: { n: 'Call it art', ic: '🖼️', ad: { fun: 0 }, ok: (p, o) => grown(p) && !o.art, auto: () => -99, gen: function* (p, o) { if (!(yield* use(p, o))) return; yield* wait(p,4, { pose: 'arms' }); o.art = 1; const c = byId(o.by); if (c) { changeRel(c, p,12,6); remember(c, '🖍️', `${p.first} called it art`,1); } playSay(p, 'keepart',2, null, { q: c?.first || p.first }); } },
  cuddlysew: { n: 'Sew the ear back on', ic: '🪡', ad: { fun: 0 }, ok: (p, o) => o.wr > 14 && big(p) && p.age !== 'child', auto: () => 6, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; yield* wait(p,12, { pose: 'cook', skill: 'creativity' }); o.wr = 0; const c = byId(o.own); if (c) { changeRel(c, p,6,4); } playSay(p, 'cuddlysew',2, A, { q: o.nm || '' }); } },
});
const playPals = p => towns().filter(q => p.rel[q.id]?.met && !q.dead && big(q)).sort((a, b) => p.rel[b.id].l + p.rel[b.id].d - p.rel[a.id].l - p.rel[a.id].d);
Object.assign(TASTE, { hide: p => p.age === 'child' ? 3.5 : 1.4, kite: playTaste(2, 'active',.2, 'c'), cycle: p => p.age === 'child' ? (p.bike < 100 ? 4.5 : 3.2) : 1.4 + (p.pers.active - 5) * .3, crayons: playTaste(3.4, 'active',-.2), pushcart: () => 5, photo: playTaste(.8, 'outgoing',.15), letter: p => 1.2 + (5 - p.pers.outgoing) * .2 });

/* ---------- music together: everybody who plays on this floor plays in the same piece ---------- */
const PLAYINS = { violin: 'violins', dbass: 'bassist', accordion: 'squeeze', trumpet: 'blow', mic: 'croon', synth: 'keys' }, playIns = q => { const a = q._cur?.a, o = q._use; return PLAYINS[q._pose] || !a?.o ? null : ['jam', 'gig', 'busker'].includes(a.key) && Object.values(PLAYINS).includes(q._pose) ? OBJ[a.o.type].ins : q._pose === 'piano' ? 'piano' : q._pose === 'strum' ? 'guitar' : q._pose === 'drum' ? 'drums' : null; };
const playBand = p => present().filter(q => playIns(q) && (q === p || playNear(p, q,11))), playGood = l => l.reduce((s, q) => s + q.skills.creativity,0) / l.length + Math.min(2, (l.length - 1) * .6);
function* playMusic(p, o, m, A, each) {
  const n = OBJ[o.type].ins, big1 = n === 'mic' || n === 'synth'; if (!big1) o._hid = 1; let c = 0; const s0 = G.t;
  try { yield* wait(p, m, { pose: PLAYINS[n], skill: n === 'mic' ? 'charisma' : 'creativity', rate: .9, r: { fun: .7 }, tick: dt => {
    const l = playBand(p); if (l.length > 1) { p.needs.social = clamp(p.needs.social + .7 * dt); p.needs.fun = clamp(p.needs.fun + .3 * dt); for (const q of l) if (q !== p) { const R = rel(p, q); R.met = 1; R.d = clamp(R.d + .06 * dt); } } if ((c += dt) > 12) { c = 0; const k = playGood(l); for (const q of present()) if (big(q) && !l.includes(q) && playNear(p, q,8) && !asleep(q)) { q.needs.fun = clamp(q.needs.fun + (k - 2.5) * .8); if (chance(.35)) bubble(q, k > 5 ? '👏' : k > 2.5 ? '🎶' : '🙉'); if (k > 5 && !q._cur && !q._on) pose(q, 'clap'); } if (chance(.3)) bubble(p, '🎵'); }
    each?.(dt, l); }, until: () => worn(p) || o.broken || A?.auto && enough(p, s0) }); } finally { o._hid = 0; }
}
const playCallBand = (p, key, x) => { const free = L.objs.filter(q => !q.broken && (OBJ[q.type].ins ? freeSlot(p, q) >= 0 && !q._hid : (q.type === 'piano' || q.type === 'guitar') && freeSlot(p, q) >= 0) && lvl(q.z) === lvl(p.z)); for (const q of present().filter(q => q !== p && big(q) && playIdle(q) && (q.skills.creativity > 1 || q.pers.outgoing > 6 || typeof hobbyLv !== 'undefined' && hobbyLv(q, 'music') > 3)).sort((a, b) => b.skills.creativity - a.skills.creativity).slice(0,4)) { const o = free.sort((a, b) => way(q, a) - way(q, b)).find(o => ACTS[OBJ[o.type].ins ? key : o.type]?.ok(q, o)); if (!o) continue; free.splice(free.indexOf(o),1); if (q._cur) finish(q, true); enqueue(q, objAct(OBJ[o.type].ins ? key : o.type, o, true, OBJ[o.type].ins ? [key === 'gig' ? 'Play in the band' : 'Make music', '🎶', x] : undefined), true); bubble(q, '🎶'); } };
Object.assign(ACTS, {
  jam: { n: 'Make music', ic: '🎶', ad: { fun: 34, social: 6 }, v: 1, nm: (p, o) => o.type === 'mic' ? 'Sing' : 'Make music', ok: (p, o) => big(p) && !o.broken, auto: p => worn(p) ? -999 : playBand(p).some(q => q !== p) ? 4 * playOft(p, 'jam') : 0, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; playOft(p, 'jam',1); const join = playBand(p).length > 0; if (!join) playCallBand(p, 'jam',1); const s0 = G.t; let top = 1; yield* playMusic(p, o, stint(A), A, (dt, l) => { top = Math.max(top, l.length); }); if (G.t - s0 < 12) return; ev(p, 'do:jam'); const lv = Math.min(4, Math.floor(p.skills[o.type === 'mic' ? 'charisma' : 'creativity'] / 2.2)); if (top > 2) playOnce(p, 'jam', '🎶', 'Played together until nobody wanted to go to bed'); playSay(p, top > 1 ? 'jam' : 'solo', lv, A); } },
  gig: { n: 'Play for the guests', ic: '🎤', ad: { fun: 10 }, v: 1, ok: (p, o) => big(p) && !o.broken && !G.out && present().filter(q => !q.hh && q.visit > G.t).length > 1, auto: p => p.skills.creativity > 2 && isParty(G.event) ? 5 : -99, gen: function* (p, o, x, A) {
    if (!(yield* use(p, o))) return; const lead = x?.[2] !== 1; if (lead) { G.band ||= { n: pick(['The Late Buses', 'Four Left Shoes', 'Wet Paint', 'The Spare Keys', 'Cold Soup', 'The Quiet Neighbours', 'Lost Luggage', 'Sunday Trousers']), g: 0 }; playCallBand(p, 'gig',1); } let tip = 0, c = 0, most = 1;
    yield* playMusic(p, o,60, null, (dt, l) => { if (!lead) return; most = Math.max(most, l.length); if ((c += dt) > 12) { c = 0; const k = playGood(l), gs = present().filter(q => !q.hh && !q.svc && playNear(p, q,12)); if (G.event) score(k > 3 ? k * .7 : -2); if (k > 3) tip += gs.length * k * 1.3; } }); if (!lead || !p.hh) return; G.band.g++; const lv = clamp(Math.floor(playGood(playBand(p).concat(p)) / 2.2),0,4); if (tip > 0) pay(Math.round(tip)); if (G.band.g === 1) for (const q of fam()) if (q === p || q._cur?.a.key === 'gig') remember(q, '🎤', `First concert with ${G.band.n}`,1); ev(p, 'do:gig'); playSay(p, 'gig', lv, null, { x: G.band.n, $: money(Math.round(tip)) });
  } },
  busker: { n: 'Play by the street for coins', ic: '🪙', ad: { fun: 6 }, ok: p => big(p) && !G.out && !hourDark(), auto: p => p.skills.creativity > 4 && G.money < 800 ? 4 : -99, gen: function* (p, o, x, A) { if (!(yield* use(p, o))) return; o._hid = 1; let t = 0, c = 0; try { if (!(yield* goto(p, [[10, LD], [18, LD], [9, LD], [19, LD]]))) return; p.face = 0; yield* wait(p,90, { pose: PLAYINS[OBJ[o.type].ins], skill: 'creativity', rate: .8, r: { fun: .3, social: .3 }, until: () => worn(p) || hourDark(), tick: dt => { if ((c += dt) > 15) { c = 0; const n = Math.round(rnd(2,6) * (1 + p.skills.creativity)); t += n; if (p.hh) pay(n); } } }); } finally { o._hid = 0; } if (t) playSay(p, 'street', p.skills.creativity > 5 ? 4 : t > 60 ? 2 : 0, A, { $: money(t), bad: 0 }); } },
});
TASTE.jam = p => (1.6 + p.skills.creativity * .3 + (typeof hobbyLv === 'undefined' ? 0 : hobbyLv(p, 'music') * .2)) * playOft(p, 'jam');

/* ---------- the clock: washing gets dry, robots run, letters are answered ---------- */
playHook('everyMinute', f => { f(); if (!L || G.out) return; for (const o of L.objs) switch (o.type) {
  case 'washer': if (o.ld && !(o.run > G.t)) { G.wet = (G.wet || 0) + o.ld; const p = byId(o.by) || fam()[0]; o.ld = 0; snd('ding', p); if (p && o.wl < 1) { playSay(p, 'washer', chance(.5) ? 0 : 1, { auto: 1 }); G.pink = day() + 2; } } break;
  case 'robovac': if (o.run > G.t) { const d = L.objs.find(q => (q.type === 'puddle') && roomAt(q.x, q.z) === roomAt(o.x, o.z)); if (d && chance(.08)) removeObj(d); for (const q of L.objs) if (q.dirt && lvl(q.z) === lvl(o.z)) q.dirt = Math.max(0, q.dirt - .1); if (chance(.0012)) { o.run = 0; o.broken = true; } const b = fam().find(b => b.age === 'toddler' && !b.away && playIdle(b) && playNear(o, b,5)); if (b && chance(.05)) { bubble(b, '🤖'); b.needs.fun = clamp(b.needs.fun + 8); } } break;
  case 'mobile': if (o.wind > G.t) for (const b of fam()) if (little(b) && !b.away && playNear(o, b,5)) { b.needs.energy = clamp(b.needs.energy + (asleep(b) ? .3 : 0)); b.needs.fun = clamp(b.needs.fun + .3); b.needs.comfort = clamp(b.needs.comfort + .3); } break;
  case 'playmat': { const b = byId(o._u?.[0]); if (b) { b.needs.fun = clamp(b.needs.fun + 1); if (chance(.04)) bubble(b, pick(['🐘', '⭐', '🪞'])); } } break;
  case 'fireplace': case 'campfire': if (o.lit > G.t) for (const q of present()) if (playNear(o, q,4)) q.needs.comfort = clamp(q.needs.comfort + .12); }
});
playHook('hourly', (f, H) => { f(H); if (!L) return; if (H === 7) { G.lau = Math.min(24, (G.lau || 0) + fam().length * .9); if (!L.objs.some(o => o.type === 'washer')) G.lau = Math.min(G.lau,6); if (G.wet && !L.objs.some(o => o.type === 'clothesline')) { G.dry = (G.dry || 0) + G.wet; G.wet = 0; } }
  if (H > 8 && H < 19 && !G.out) for (const m of (G.mail || []).filter(m => m.t < G.t)) { G.mail.splice(G.mail.indexOf(m),1); const q = byId(m.a), p = byId(m.b); if (!q || !p?.hh) continue; changeRel(p, q,4 + m.lv * 2,3 + m.lv); p.needs.social = clamp(p.needs.social + 20); if (m.lv > 2) playOnce(p, 'pen' + q.id, '✉️', `Writes letters with ${q.first}`); playSay(p, 'answer', m.lv, null, { q: q.first, bad: 0 }); snd('ding'); } });

/* ---------- wants, hobbies ---------- */
WANTS.push(
  ['won', () => 'Win a game', '🏆',700, { popularity: 2, growup: 4, pleasure: 2, knowledge: 1 }, () => L.objs.some(o => OBJ[o.type].acts.some(k => PLAYG[k]?.rd)) ? [null] : []], ['do:cards', () => 'Play cards', '🃏',500, { fortune: 2, pleasure: 2, popularity: 1 }, () => has('cardtable')], ['do:board', () => 'Play a board game', '🎲',500, { family: 4, growup: 2 }, () => has('gamebox')], ['do:campfire', () => 'Sit by a campfire', '🔥',700, { family: 2, romance: 2, pleasure: 2, growup: 2 }, () => has('campfire')],
  ['do:jam', () => 'Make music', '🎶',600, { pleasure: 2, knowledge: 1, romance: 1, popularity: 2 }, () => L.objs.some(o => OBJ[o.type].ins) ? [null] : []], ['do:photo', () => 'Take a photo of somebody', '📸',600, { family: 3, popularity: 1 }, p => p.age === 'child' ? [] : has('tripod')], ['do:hide', () => 'Play hide and seek', '🙈',600, { growup: 5 }, p => p.age === 'child' ? has('den') : []], ['do:cycle', () => 'Ride a bicycle', '🚲',700, { growup: 4 }, p => p.age === 'child' ? has('bicycle') : []],
  ['do:letter', () => 'Write a letter', '✉️',500, { romance: 2, knowledge: 2, popularity: 1 }, p => playPals(p).length ? has('writedesk') : []], ['do:treehouse', () => 'Sit in the tree house', '🌳',500, { growup: 5 }, p => p.age === 'child' ? has('treehouse') : []], ['do:shipkit', () => 'Work on the ship in the bottle', '⛵',600, { knowledge: 3 }, p => p.age === 'child' ? [] : has('shipkit')], ['do:padgame', () => 'Play on the console', '🎮',350, { pleasure: 3, growup: 4 }, () => has('console')]);
if (typeof HOBBY_OF !== 'undefined') { for (const T of [PLAYG, PLAYS]) for (const k in T) if (T[k].hob) HOBBY_OF[k] = T[k].hob; Object.assign(HOBBY_OF, { jam: 'music', gig: 'music', busker: 'music', kite: 'nature', cycle: 'sport', hide: 'sport', photo: 'art', letter: 'words', crayons: 'art' }); }

/** may the little robot go there: no wall between, and nothing that stands flat on the floor */
const playEdge = (x, z, X, Z) => L.walls[edgeTo(x, z, X - x, Z - z)], playLow = (x, z) => !L.objs.some(q => { const [w, d] = foot(q); return x >= q.x && z >= q.z && x < q.x + w && z < q.z + d && !OBJ[q.type].layer && !/table|chair|bed|crib|robo/.test(q.type); });
/* ---------- what is added to a model while it is in use: on = a key that changes when it has to be built again ---------- */
const playGrp = (k, f) => geoObj('px' + k, f), playPart = (...l) => { const g = new THREE.Group(); l.forEach(m => m && g.add(m)); return g; };
const PLAYX = {
  billiard: { on: () => 1, mk: () => playPart(...['#fffdf6', '#e8604c', '#f2b84b', '#4aa3d8', '#6bbf73', '#8661b0', INK, '#d98a3d'].map((c, i) => playGrp('b' + i, () => [S(.028, c)]))), go: (o, g, dt) => {
    const B = o._bl || (o._bl = g.children.map((m, i) => ({ x: i ? .5 + Math.floor((i - 1) / 2) * .06 : -.6, z: i ? ((i % 3) - 1) * .062 : 0, v: [0,0] }))); for (const b of B) { b.x += b.v[0] * dt; b.z += b.v[1] * dt; if (Math.abs(b.x) > 1.02) { b.x = Math.sign(b.x) * 1.02; b.v[0] *= -.8; } if (Math.abs(b.z) > .55) { b.z = Math.sign(b.z) * .55; b.v[1] *= -.8; } const f = Math.exp(-dt * 1.1); b.v[0] *= f; b.v[1] *= f; }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], x = b.x - a.x, z = b.z - a.z, d = Math.hypot(x, z); if (d < .056 && d > 0) { const n = [x / d, z / d], v = (a.v[0] - b.v[0]) * n[0] + (a.v[1] - b.v[1]) * n[1]; b.x += n[0] * (.057 - d); b.z += n[1] * (.057 - d); if (v > 0) { a.v[0] -= v * n[0]; a.v[1] -= v * n[1]; b.v[0] += v * n[0]; b.v[1] += v * n[1]; } } } g.children.forEach((m, i) => { m.visible = !!B[i]; if (B[i]) m.position.set(B[i].x,.865, B[i].z); }); } },
  railway: { on: () => 1, mk: o => playPart(playGrp('loco', () => [B(.06,.05,.16, '#c9302c',0,.02,0), rot(C(.026,.1, INK,0,.075,-.02), Math.PI / 2), C(.01,.035, INK,0,.09,.05), B(.06,.05,.05, '#c9302c',0,.06,-.055)]), ...['#4aa3d8', '#f2b84b'].map((c, i) => playGrp('wag' + i, () => [B(.055,.055,.13, c,0,.02,0)]))), go: (o, g, dt) => { if (o._run > G.t - 1) o._ph = (o._ph || 0) + dt * .06; g.children.forEach((m, i) => { const u = (o._ph || 0) - i * .034, [x, z] = playRail(u), [X, Z] = playRail(u + .01); m.position.set(x,.485, z); m.rotation.y = Math.atan2(X - x, Z - z); }); } },
  bricks: { on: o => o.tw || 0, mk: (o, n) => playPart(...Array.from({ length: n }, (_, i) => { const m = playGrp('br' + i % 5, () => [B(.12,.058,.06, ['plas:#e8604c', 'plas:#4aa3d8', 'plas:#f2b84b', 'plas:#6bbf73', 'plas:#8661b0'][i % 5],0,0,0)]); m.position.set(Math.sin(i * 7) * .012,.008 + i * .058, Math.cos(i * 5) * .012); m.rotation.y = Math.sin(i * 3) * .16 + (i % 2) * 1.57; return m; })) },
  mobile: { on: () => 1, mk: () => playGrp('mob', () => [0,1,2,3].flatMap(i => { const a = i * 1.571, x = Math.cos(a) * .24, z = Math.sin(a) * .24; return [playLine(0,1.8,0, x,1.78, z,.005, 'wood:#c98f55'), playLine(x,1.78, z, x,1.6 - i * .03, z,.002, '#ffffff'), S(.045, ['#f2b84b', '#8fc9e8', '#e58bb0', '#bfe0a4'][i], x,1.55 - i * .03, z,1, i % 2 ? .7 : 1, i % 2 ? 1.3 : .5)]; })), go: (o, g, dt) => { g.position.z = .16; if (o.wind > G.t) g.rotation.y += dt * .7; } },
  robovac: { on: () => 1, mk: o => playGrp('robo' + (o.c || 0), () => [C(.17,.075, OBJ.robovac.cols[o.c || 0],0,.015,0), C(.06,.012, '#6bdf8a',0,.09,0), B(.24,.03,.02, STEEL,0,.03,.155)]), go: (o, g, dt) => {
    const w = o._w || (o._w = { x: 0, z: 0, a: 0 }); if (o.broken) return g.position.set(w.x,.02, w.z); if (!(o.run > G.t)) { const d = Math.hypot(w.x, w.z); if (d > .02) { const s = Math.min(1, dt * .8 / d); w.x -= w.x * s; w.z -= w.z * s; } } else { const x = w.x + Math.sin(w.a) * dt * .5, z = w.z + Math.cos(w.a) * dt * .5, [X, Z] = toWorld(o, x, z), [A1, B1] = toWorld(o, w.x, w.z), c = [Math.floor(X), Math.floor(Z)], e = [Math.floor(A1), Math.floor(B1)]; if (lvl(Z) === lvl(o.z) && (String(c) === String(e) || inLot(...c) && roomAt(...c) === roomAt(...e) && (c[0] === e[0] || c[1] === e[1]) && (walkable(...c) && walkable(...e) ? canStep(...e, c[0] - e[0], c[1] - e[1]) : !playEdge(...e, ...c) && playLow(...c)))) { w.x = x; w.z = z; } else w.a += rnd(1.2,3.6); w.a += Math.sin(G.t * .7) * dt * .4; } g.position.set(w.x,.02, w.z); g.rotation.y = w.a; } },
  clothesline: { on: o => o.ln || 0, mk: (o, n) => playPart(...Array.from({ length: n }, (_, i) => { const m = playGrp('cl' + (G.pink > day() ? 'p' : '') + i % 6, () => [playCloth(i % 6, G.pink > day() ? '#f29bb8' : null)]); m.position.set(-1.15 + (i % 5) * .56,1.67, i > 4 ? .16 : -.16); return m; })), go: (o, g) => g.children.forEach((m, i) => { m.rotation.x = isWinter() ? 0 : Math.sin(U.uTime.value * 1.3 + i) * .14; }) },
  campfire: { on: o => o.lit > G.t || o._g ? 1 : 0, mk: () => playPart(...[0,1,2].map(i => { const m = playGrp('fl' + i, () => [cone(.13 - i * .025,.5 - i * .08, glow(['#ff7a2a', '#ffb14a', '#ffe28a'][i],2.4 - i * .3),0,.08,0,9)]); m.position.set(Math.sin(i * 2) * .06,0, Math.cos(i * 2) * .06); return m; })), go: (o, g, dt) => { const t = U.uTime.value; g.children.forEach((m, i) => { m.scale.set(1 + Math.sin(t * 11 + i) * .12,1 + Math.sin(t * 9 + i * 2) * .25,1 + Math.cos(t * 12 + i) * .12); }); if (dt && chance(dt * 3)) playPuff(o,.5,1, ['#ffb14a'], { v: .2, up: 1.4, g: -.4, size: .03, glow: 3, life: 1.2 }); } },
  project: { on: o => 1 + Math.floor((o.pr || 0) / 20), mk: (o, n) => playGrp('vol' + n, () => { const h = .07 * n; return [cone(.12 + n * .035, h + .05, n > 3 ? '#8a5a3c' : '#e9dcc0',-.3,.765,-.1,14), n > 2 && cone(.05,.06, '#e8604c',-.3,.77 + h,-.1,9), n > 4 && [0,1,2].map(i => cone(.03,.09, 'leaf:#4c8a4a',-.05 + i * .06,.765,.08 - i * .1,7))].flat().filter(Boolean); }) },
  pottery: { on: o => (o.dn || 0) * 9 + Math.floor((o.pr || 0) / 26) + 1, mk: (o, n) => { const k = (n - 1) % 9, d = o.dn || 0; return playPart(playGrp('clay' + k, () => [Lt([[0,0], [.06 + k * .02,0], [.1 + k * .015,.05 + k * .02], [.07 + k * .02,.08 + k * .05], [.05 + k * .02,.08 + k * .05], [0,.03]], '#a9713f')]), ...Array.from({ length: d }, (_, i) => { const m = playGrp('pot' + i % 3, () => [Lt([[0,0], [.05,0], [.075,.06], [.035,.13], [.045,.16]], ['cer:#4f8fae', 'cer:#d9a52e', 'cer:#c9726a'][i % 3])]); m.position.set(-.32 + i * .16,.95,-.86); return m; })); }, go: (o, g, dt) => { const m = g.children[0]; m.position.set(0,.6,-.5); if (o._u?.[0]) m.rotation.y += dt * 9; } },
  shipkit: { on: o => 1 + Math.floor((o.pr || 0) / 20), mk: (o, n) => playGrp('shp' + n, () => { const w = 'wood:#8a5a34', l = [rot(C(.095,.34, mat('#cfe6ea', { transparent: true, opacity: .32, roughness: .05 }),.17,.87,-.55),0,0, Math.PI / 2), rot(C(.03,.1, mat('#cfe6ea', { transparent: true, opacity: .4 }),.27,.87,-.55),0,0,-Math.PI / 2), Q(.19,.035,.05, w,0,.82,-.55)]; if (n > 1) l.push(C(.004,.1, w,-.03,.85,-.55)); if (n > 2) l.push(C(.004,.12, w,.03,.85,-.55)); if (n > 3) l.push(B(.05,.05,.004, '#fffdf6',-.03,.88,-.545)); if (n > 4) l.push(B(.055,.06,.004, '#fffdf6',.03,.89,-.545), B(.02,.012,.003, '#c9302c',.03,.965,-.55)); return l; }) },
  numbers: { on: o => 1 + Math.floor((o.pr || 0) / 12.5) + (o.dn || 0) % 3 * 10, mk: (o, n) => playPart(playPic('nu' + n,.48,.38, (x, w, h) => { const k = n % 10, P = [['#8fc9e8', '#6bbf73', '#f2b84b', '#c9726a'], ['#1f2f5a', '#3f6f8a', '#f2e2a0', '#5b3a26'], ['#f2b0a0', '#d98a3d', '#7a4a6a', '#3f5f4a']][Math.floor(n / 10)]; x.fillStyle = '#fffdf6'; x.fillRect(0,0, w, h); for (let i = 0; i < 40; i++) { const a = i % 8, b = Math.floor(i / 8); x.beginPath(); x.rect(a * w / 8, b * h / 5, w / 8, h / 5); if ((i * 7) % 40 < k * 5) { x.fillStyle = P[b < 2 ? 0 : b < 3 ? (a + 1) % 3 ? 2 : 0 : b < 4 ? 1 : a % 3 ? 1 : 3]; x.fill(); } else { x.strokeStyle = '#b9c4cc'; x.stroke(); x.fillStyle = '#8a949c'; x.font = '12px sans-serif'; x.fillText(1 + (i * 5) % 9, a * w / 8 + 4, b * h / 5 + 15); } } },0,.925,-.598,-.43)) },
  jigsaw: { on: o => 1 + Math.floor((o.pr || 0) / 8.4), mk: (o, n) => playGrp('jg' + n, () => Array.from({ length: 24 }, (_, i) => { const on = (i * 5) % 24 < (n - 1) * 2, x = i % 6, z = Math.floor(i / 6), c = z < 2 ? '#8fc9e8' : z < 3 ? (x === 3 ? '#fffdf6' : '#6bbf73') : '#4c8a4a'; return on ? B(.082,.008,.082, c,-.21 + x * .084,.365,-.13 + z * .084) : rot(B(.05,.008,.05, c,-.44 + ((i * 11) % 9) * .11,.365, (i % 2 ? 1 : -1) * (.24 + (i % 3) * .05)),0, i); })) },
  photowall: { on: () => 1 + (G.phN || 0), mk: () => playPart(...(G.photos || []).slice(0,6).map((f, i) => { const l = f.i.map(info).filter(q => q?.look && byId(q.id)).slice(0,4), m = playPic('ph' + G.t + i,.36,.42, (x, w, h) => { x.fillStyle = ['#b9cfd8', '#d8c9a8', '#a9c49a'][i % 3]; x.fillRect(0,0, w, h); },-.56 + (i % 3) * .56, i < 3 ? 1.87 : 1.27,-.425), T = m.material.map, x = T.image.getContext('2d'); l.forEach((q, j) => { const g = new Image(); g.onload = () => { const n = l.length, s = 128 / Math.min(2, n) * 1.05; x.drawImage(g, n > 1 ? (j % 2) * 60 : 0, n > 2 ? Math.floor(j / 2) * 60 : 24, s, s); T.needsUpdate = true; }; g.src = portrait(q); }); return m; })) },
  fridge: { on: o => o.dr?.n || 0, mk: (o, n) => { const b = new THREE.Box3().setFromObject(objModel(o.type,0)); return playPart(playPic('dr' + n,.26,.2, (x, w, h) => playScribble(x, w, h, n),.06, b.max.y * .72, b.max.z + .004)); } },
  table: { on: o => o._g?.k === 'board' ? 1 : 0, mk: () => playGrp('gbd', () => [B(.42,.015,.42, '#f3e3b0',-.42,.775,0), B(.36,.004,.36, '#4f8f6a',-.42,.79,0), ...Array.from({ length: 10 }, (_, i) => C(.012,.03, ['#e8604c', '#4aa3d8', '#f2b84b'][i % 3], Math.sin(i * 2.1) * .14 - .42,.794, Math.cos(i * 1.7) * .14)), B(.02,.02,.02, '#fffdf6',-.15,.775,.1)]) },
  capsule: { on: o => o.bur ? 1 : 0, mk: () => playGrp('mound', () => [S(.34, 'dirt:#6b4a32',0,0,0,1.1,.3,.9), C(.012,.5, WOOD,.2,0,0), B(.16,.1,.01, 'wood:#e2c9a4',.2,.42,0)]) }, console: { on: () => 0 },
}; PLAYX.fridge2 = PLAYX.fridge;

const playKite0 = {};
const playFires = []; // the light of campfires that burn
playHook('syncView', (f, dt, t) => {
  f(dt, t); for (const q of playFires.splice(0)) lampSpots.splice(lampSpots.indexOf(q),1); if (!L) return; const d = dt * (speed ? Math.min(3, speed === 1 ? 1 : 2.4) : 0);
  for (const o of L.objs) { const X = PLAYX[o.type], hide = !!o._hid || !!o.bur; if (X) { const k = X.on(o); if (o._xk !== k || o._xm !== o._m) { o._x?.removeFromParent(); o._x = null; o._xk = k; o._xm = o._m; if (k && X.mk) o._m.add(o._x = X.mk(o, k)); } if (o._x && X.go) X.go(o, o._x, d); } if (hide || o._was) { for (const c of o._m.children) c.visible = c === o._x || !hide; o._was = hide; }
    if (o.type === 'campfire' && (o.lit > G.t || o._g)) { const [x, z] = center(o), q = [x, wyOf(o.z) + .7, wzOf(z), 0]; playFires.push(q); lampSpots.push(q); }
    if (o.type === 'playhorse') o._m.rotation.x = byId(o._u?.[0])?._r?.sway * .55 || 0; else if (o.type === 'washer') o._m.rotation.z = o.run > G.t && speed ? Math.sin(t * 40) * .006 : 0; }
  for (let i = playFlies.length; i--;) { const F = playFlies[i], u = (G.t - F.t) / F.d; if (u >= 1 || u < 0) { F.m.removeFromParent(); playFlies.splice(i,1); continue; } const z = lerp(F.a[2], F.b[2], u); F.m.position.set(lerp(F.a[0], F.b[0], u), lerp(F.a[1], F.b[1], u) + F.arc * 4 * u * (1 - u) + wyOf(z), wzOf(z)); F.m.rotation.x = u * 5; F.m.visible = lvl(z) <= topSeen(); }
  for (const p of G.people) { const K = playKite0[p.id]; if (!p._kite || p.away || !p._r) { if (K) { K.removeFromParent(); delete playKite0[p.id]; } continue; } let g = K; if (!g) { g = playKite0[p.id] = playPart(geoObj('kit' + p._kite[0], () => playKite(OBJ.kite.cols[p._kite[0]],0,0,0,0)), playGrp('kstr', () => [C(.004,1, '#fffdf6',0,0,0)])); playG.add(g); } const h = p._kite[1], a = new THREE.Vector3(p._r.g.position.x,1.35 * p._r.P.q, p._r.g.position.z + .3), b = new THREE.Vector3(a.x + Math.sin(t * .6) * 1.4, a.y + 2 + h * 3.4 + Math.sin(t * 1.3) * .35, a.z + 2.4 + h * 2.4); g.children[0].position.copy(b); g.children[0].rotation.set(-.5, Math.PI, Math.sin(t * 1.7) * .35); const s = g.children[1]; s.position.copy(a); s.scale.y = a.distanceTo(b); s.quaternion.setFromUnitVectors(playUp, b.sub(a).normalize()); }
});
playHook('clearWorld', f => { f(); playG.clear(); playFlies.length = 0; for (const k in playKite0) delete playKite0[k]; });
playHook('openCell', (f, o, c) => PLAYFAR[o.type] ? walkable(...c) && roomAt(...c) === roomAt(...(OBJ[o.type].layer === 'wall' ? [o.x, o.z] : [o.x + foot(o)[0] / 2, o.z + foot(o)[1] / 2])) : f(o, c)); const PLAYFAR = { dartboard: 1, hoop: 1, goal: 1, badminton: 1, hopscotch: 1, boules: 1, photowall: 1, scrawl: 1, marbles: 1, bricks: 1, xylo: 1 }; for (const k in PLAYFAR) OBJ[k].far = 6;
/* key, how it went (0 awful, 4 wonderful), picture, what is said; {p} who, {q} the other one */
const PLAYTX = String.raw`
nojoin 2 🙅 {q} would rather not play today
lonely 2 😕 Nobody has time to play with {p}. The dice stay in the box
sore 0 😤 {p} says the rules were unclear, the light was bad and {q} breathed too loudly
cheat 0 🃏 {q} found the fifth ace in {p}’s sleeve
fixed 2 🔧 Repaired. {p} looks at it a little longer than necessary
cards 1 🃏 {p} played patience and lost by two cards
cards 2 🃏 {p} won against {q}, who wants another round. And another
cards 3 🃏 {p} won with the worst hand of the evening
cards 4 💵 {p} won the pot. {q} pays in very small change
board 2 🎲 {p} won. {q} is reading the rules once more
board 3 🎲 {p} won. The missing piece was replaced by a button, as always
darts 1 🎯 {p} hit the board nine times and the wall the other times
darts 2 🎯 {p} beat {q}. The lamp was a lucky hit
darts 3 🎯 {p} won, and nobody was hurt. In darts that counts double
billiard 1 🎱 {p} potted almost everything, including the white one
billiard 2 🎱 {p} beat {q} and called every shot, some of them beforehand
billiard 3 🎱 {p} cleared the table and chalked the cue as if nothing had happened
foosball 2 ⚽ {p} won ten to eight. {q} blames the left goalkeeper
foosball 3 ⚽ {p} won. Spinning is forbidden from now on
pingpong 2 🏓 {p} won against {q} by two points and one net ball
pingpong 3 🏓 {p} won. The ball is still under the fridge
badminton 2 🏸 {p} won against {q} and the wind
badminton 3 🏸 {p} won. Three shuttlecocks now live on the roof
padgame 1 🎮 {p} finished the level alone and has nobody to tell
padgame 2 🎮 {p} beat {q}. The pad was at fault, says {q}
marbles 1 🔮 {p} beat {p} three times
marbles 2 🔮 {p} won two marbles from {q}, one of them the green one
hoop 1 🏀 {p} scored six times out of forty and only counts the six
hoop 2 🏀 {p} beat {q}. Both can no longer lift their arms
football 1 ⚽ {p} scored against an empty goal and celebrated properly
football 2 ⚽ {p} won against {q}. The flower bed came second to last
football 3 ⚽ {p} scored the winner. The neighbours have the ball
boules 1 🥈 {p} practised with four balls and four opinions
boules 2 🥈 {p} was nearer by a finger. It was measured, twice
skiprope 1 ➰ {p} skipped until the rope won
skiprope 2 ➰ {p} lasted longer than {q}
hopscotch 1 🦘 {p} hopped to ten and back
hopscotch 2 🦘 {p} won. The line was not touched, whatever {q} says
hopscotch 3 🦘 {p} hopped until the chalk was gone
jigsaw 0 🧩 The jigsaw is finished except for one piece. Everybody is looking at the dog next door
jigsaw 4 🧩 The jigsaw is finished! {p} put in the last piece, which had been kept in a pocket for it
bricks 4 🧱 {p} has run out of bricks. The tower reaches the door handle
dolls 2 🏠 In {p}’s dolls’ house the dragon has married the bathtub
trains 1 🚂 {p} let two trains meet. It was called an experiment
trains 3 🚂 All of {p}’s trains ran on time. Somewhere a real station is envious
den 2 ⛺ {p} lived in the den. The password has changed twice
trampoline 0 🤸 {p} landed beside the trampoline, but with style
trampoline 1 🤸 {p} jumped until lunch made itself known
trampoline 3 🤸 {p} managed a full turn. Nobody was looking
trampoline 4 🤸 {p} jumped so high that the neighbours waved
treehouse 2 🌳 {p} ruled the tree for a while. Taxes were paid in biscuits
treehouse 3 🌳 The council of the tree house met and forbade spinach
charades 0 🎭 {p} acted out a helicopter. Everybody said: chicken
charades 2 🎭 {p} played a toaster. It took eleven minutes
charades 4 🎭 {p} acted out a rainy Tuesday, and somebody guessed it
picbook 1 🦆 {p} knows the book by heart and still wants to know how it ends
picbook 3 🦆 {p} read the page with the duck four times, with voices
campfire 2 🔥 {p} toasted an apple. One side black, one side raw, all of it wonderful
campfire 3 🔥 {p} told the story of the well. Nobody wants to fetch water now
hide 2 🙈 {p} found everybody. {q} came last and had fallen asleep
hide 4 🙈 {p} gave up. {q} came out after half an hour and wants a medal
science 0 🧪 {p} has discovered a new smell
science 2 🧪 {p} grew a crystal, small but honest
science 4 🧪 {p} understood something today. It lit up, too
project 0 🌋 The volcano erupted sideways. {p} got points for courage
project 2 🌋 The volcano erupted! {p} and {q} have paint in their hair
project 4 🌋 The volcano erupted perfectly. The teacher asked {p} how much {q} had helped
mixdrink 0 🍸 {p} invented a drink with gherkins. It will not be repeated
mixdrink 2 🍸 {p}’s new drink tastes of holidays, though not of which
mixdrink 4 🍸 {p} invented a drink. Everybody wants the recipe, {p} does not know it
stoke 2 🪵 {p} put a log on and now stares into the fire like a retired captain
fishcare 0 🐠 {p} cleaned the aquarium. The fish are offended
fishcare 3 🐠 {p} cleaned the aquarium. The fish can see the television again
rocker 2 🐴 {p} rode forty miles and is still in the same room
xylo 1 🎼 {p} played the song with one note
xylo 4 🎼 {p} played a tune, and it was one
toast 0 🍞 {p}’s toast is ready. It has been ready for a while
toast 2 🍞 {p} made toast. It landed butter side up
toast 4 🍞 {p} caught the toast in the air. There were no witnesses
micro 0 🍲 {p} warmed up an egg. The egg is now everywhere
micro 2 🍲 Dinner for {p}: hot at the edges, winter in the middle
whisk 0 🍪 {p} switched the mixer on first and added the flour second
whisk 2 🍪 {p} baked biscuits. The shape is a cat, or a map
whisk 4 🍪 {p} baked biscuits so good that they are being counted
sew 0 🧵 {p} sewed a pair of trousers and the own sleeve to it
sew 1 🧵 {p} is still sewing. {n} per cent are trousers
sew 2 🧵 {p} sewed three cushions and sold two
sew 4 🧵 {p} sewed a dress that somebody bought off the ironing board
typewrite 0 ⌨️ The paper sent {p}’s story back, with corrections in red
typewrite 1 ⌨️ {p} has written {n} per cent of a story. The dog in it already has a name
typewrite 2 📰 The paper prints {p}’s story, below the weather
typewrite 4 📰 {p}’s story is on page three, with a drawing
numbers 1 🔢 {p} has filled in {n} per cent. All the sevens are blue
numbers 2 🔢 {p} finished the picture. It is a harbour, or a cow
numbers 4 🔢 {p} finished the picture and mixed up no number at all
pottery 0 🏺 {p}’s vase became a bowl, then a plate, then a question
pottery 1 🏺 {p} made an ashtray. Nobody smokes
pottery 2 🏺 {p} made a pot that stands, if one leans it on something
pottery 4 🏺 {p} made a vase, and it sold before it was dry
shipkit 0 🤧 {p} sneezed. The mast is somewhere in the carpet
shipkit 1 ⛵ The ship is {n} per cent finished. {p} is holding the breath
shipkit 4 ⛵ {p} pulled the thread and the sails went up. Nobody spoke for a moment
chem 0 💥 {p} has lost both eyebrows and one theory
chem 2 ⚗️ {p} turned something blue. It had been blue before
chem 3 ⚗️ {p} drank the wrong glass and cleaned the whole house in thoughts
chem 4 ⚗️ {p} found a glue that really holds. A firm pays for it, and for the chair
crystal 0 📻 {p} listened to a very good crackle
crystal 1 📻 {p} heard a weather report for a sea nobody here lives by
crystal 2 📻 {p} heard an opera, two taxis and somebody ordering soup
crystal 4 📻 {p} heard a station from the other side of the world. They played a waltz
massage 1 💆 {p} was kneaded, rolled and left to rise
massage 3 💆 {p} got up two centimetres taller
hammock 0 🌴 The hammock turned round once, and {p} with it
hammock 2 🌴 {p} did nothing for an hour and did it well
photolook 2 🖼️ {p} looked at the photos for a while. Who had chosen those trousers?
ducks2 2 🐤 {p}’s ducks have conquered the bathroom floor
cuppa 0 ⚡ {p} has had four coffees and can hear colours
cuppa 1 ☕ {p} drank the first coffee and is a person again
brew 0 ☕ {p}’s coffee can be cut into slices
brew 3 ☕ {p}’s coffee wakes the whole house, politely
cuddly 0 🧸 {q}’s ear is hanging by a thread. {p} is being very brave
cuddly 2 🧸 {p} told {q} everything. {q} keeps it to itself
cuddly 4 🧸 {p} is far too old for {q}. The door was closed
cuddlysew 2 🪡 {p} sewed the ear back on. {q} did not flinch
kite 1 🪁 {p}’s kite flew, mostly downwards
kite 2 🪁 {p}’s kite stood in the sky for a while and looked at the town
kite 4 🪁 {p}’s kite flew so high that a pigeon asked for the way
cycle 0 🩹 {p} can almost ride a bicycle. Two plasters and a great deal of will
cycle 2 🚲 {p} rode three times round the house and saw everything twice
hoover 0 🧹 {p} vacuumed and found out what the marble bag was for
hoover 2 🧹 {p} vacuumed. The dust has moved to the shelf
hoover 4 🪙 {p} vacuumed and found some coins, a button and a tooth
robot 2 🤖 {p} sent the robot out. It started with the same corner as ever
laundry 2 🧺 {p} switched on the washing machine and is watching it like television
washer 0 🩷 One red sock went in with the washing. The family will wear pink for two days
washer 1 🧦 Nine socks went in, eight came out. Nobody is surprised
hang 0 🧊 {p} hung up the washing. The trousers froze and can now stand by themselves
hang 2 👕 {p} hung up the washing. The whole street knows the pyjamas
takedown 2 🧺 {p} took down the washing. It smells of wind
iron 0 👔 {p} ironed a shirt and then the telephone rang. The shirt now has a window
iron 2 👔 {p} ironed everything, even the socks. Work will notice
iron 4 👔 {p}’s creases could cut bread
photo 0 📸 {p} took a photo of a thumb, with {q} behind it
photo 1 📸 {p} took a photo. {q} blinked, of course
photo 3 📸 {p} took a photo in which nobody looks at the camera and everybody looks happy
photo 4 📸 {p} took the photo that will still be shown in thirty years
letter 0 ✉️ {p} wrote to {q}, mostly about the weather
letter 2 ✉️ {p} wrote to {q}: two pages and a drawing of the kitchen
letter 4 ✉️ {p} wrote {q} a letter that somebody will keep in a drawer
answer 0 ✉️ {q} answered {p}: “Thank you for your letter.” That was all
answer 2 ✉️ {q} has written back to {p}, on both sides of the paper
answer 4 ✉️ {q} has written back to {p}. The letter was read three times, once aloud
bury 2 📦 The time capsule is buried. {p} already wants to know what is in it
digup 0 📦 {p} dug up the time capsule after {n} days. Everything looks exactly like last week
digup 2 📦 {p} opened the time capsule after {n} days: a bus ticket, a milk tooth and a list of plans
digup 4 📦 {p} opened the time capsule after {n} days. There is a note from {q} in it. Everybody was quiet for a while
highfeed 0 🥣 {q} is wearing the carrots. So is {p}
highfeed 2 🥣 {p} was an aeroplane, a train and a lorry. {q} ate the lorry
highfeed 4 🥣 {q} ate everything up. {p} does not quite trust it
pottysit 3 🚽 {p} did it, in the right place! The whole house knows
babymat 2 🐘 {q} met the elephant and approves of it
windmobile 0 😴 {p} wound up the mobile and was the first to fall asleep
windmobile 2 🌟 {p} wound up the mobile. The stars go round, slightly flat
pushcart 2 🛒 {p} delivered three bricks and a shoe
crayons 0 🖍️ {p} has drawn a horse on the wall. Life-size was the plan
crayons 2 🖍️ {p}’s drawing hangs on the fridge: the family, and a very big cat
crayons 4 🖍️ {p} drew the family so well that somebody was a little offended
scrubwall 2 🧽 {p} scrubbed the horse off the wall. One can still guess the ears
keepart 2 🖼️ {p} called it art. {q} asks for a bigger wall
solo 0 🎶 {p} practised. Next door somebody closed a window
solo 2 🎶 {p} practised a waltz. It almost turned round
solo 4 🎶 {p} played, and outside somebody stood still
jam 0 🎶 {p} and the others began together. After that it was every man for himself
jam 2 🎶 {p} and the others played, and at one point it was music
jam 4 🎶 {p} and the others played as if they had never done anything else
gig 0 🎤 {x} played. The guests asked for the way home
gig 2 🎤 {x} played for the guests. The hat brought {$}
gig 4 🎤 {x} played, and nobody went to the buffet. The hat brought {$}
street 0 🪙 {p} earned {$} by the street. Part of it was for stopping
street 2 🪙 {p} earned {$} by the street and one wave from the bus
street 4 🪙 {p} earned {$} by the street. Somebody missed the bus for it
`;
