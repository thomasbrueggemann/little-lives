/* ============================================================
   Sound of the things one does something with, and several people
   who play one and the same piece together
   ============================================================ */
{
  /** a long note drawn from one period that is read over and over; amp(k, hertz) is the strength of an overtone */
  const reed = (f, s, amp, { rate = 5.3, dep = .006, air = .02, a = .05, two = 0 } = {}) => {
    const N = 2048, w = new Float32Array(N); for (let k = 1; k * f < SR * .42 && k < 28; k++) { const v = amp(k, k * f); for (let i = 0; i < N; i++) w[i] += v * Math.sin(TAU * k * i / N); }
    const n = D.filt(D.noise(s), 'bp', Math.min(6000, f * 3), .8), at = p => { const x = (p % 1) * N, j = x | 0; return w[j] + (w[(j + 1) & 2047] - w[j]) * (x - j); }; let p = 0, q = .3;
    return D.ends(D.peak(D.fill(s, (t, i) => { p += f * (1 + dep * Math.min(1, t * 2) * Math.sin(TAU * rate * t)) / SR; let y = at(p); if (two) { q += f * two / SR; y += at(q); } return (y + n[i] * air) * Math.min(1, t / a); })), .004, .25);
  };
  const hill = (f, l) => l.reduce((s, [c, w, v]) => s + v * Math.exp(-(((f - c) / w) ** 2)), 0);
  Object.assign(INS, {
    violin: { v: .34, z: .1, f: f => reed(f, 2.4, (k, h) => (1 / k) * (.35 + hill(h, [[480, 260, .8], [1100, 500, .7], [2700, 900, 1.1]])), { air: .05, a: .09, dep: .008 }) },
    accord: { v: .3, z: .07, f: f => reed(f, 2.4, k => (k % 2 ? 1 : .45) / Math.pow(k, .8), { two: 1.007, dep: 0, air: .01, a: .03 }) },
    voice: { v: .42, z: .12, f: f => reed(f, 2.4, (k, h) => Math.pow(k, -.6) * (.06 + hill(h, [[720, 230, 1], [1180, 240, .55], [2700, 420, .2]])), { air: .04, a: .07, dep: .011, rate: 5.6 }) },
  });

  /* ---------- short sounds ---------- */
  const N = (k, d, f, q, a, r, v) => few(k, 3, () => D.ends(D.puff(d, f * rnd(.92, 1.08), q, a, r))), one = (n, make, v, j = .06) => (t, o, k) => emit(few(n, 3, () => D.ends(make())), { t, v: v * k, out: o, r: rnd(1 - j, 1 + j) }), thump = (f, s) => D.env(D.sweep(s, f * 1.8, f, 30), t => Math.exp(-t * 5 / s));
  const mixin = (...l) => { const d = new Float32Array(Math.max(...l.map(([x, at = 0]) => x.length + (at * SR | 0)))); for (const [x, at = 0, v = 1] of l) D.mix(d, x, at * SR | 0, v); return d; };
  Object.assign(FX, {
    cardflip: one('cardflip', () => D.puff(.05, 3400, .8, .002, .03), .2), dice: one('dice', () => mixin(...Array.from({ length: 7 }, (_, i) => [knock(rnd(900, 1500), .05), i * .07 + rnd(.02), 1 - i * .11])), .2), dart: one('dart', () => mixin([knock(230, .09)], [D.puff(.03, 1900, 1, .001, .02), 0, .6]), .3),
    cueball: one('cueball', () => mixin([knock(1900, .05)], [knock(2300, .04), .19, .6], [knock(2050, .04), .31, .35]), .24), clack: one('clack', () => mixin([knock(620, .06)], [knock(410, .06), .03, .6]), .16, .15), thock: one('thock', () => mixin([knock(980, .05)], [knock(760, .05), .34, .7]), .2, .1), twang: one('twang', () => mixin([D.puff(.05, 950, 2.5, .001, .03)], [knock(330, .09), 0, .5]), .28),
    thud1: one('thud1', () => mixin([thump(95, .16)], [D.puff(.04, 800, .8, .001, .03), 0, .5]), .34), swish: one('swish', () => D.env(D.filt(D.noise(.3), 'bp', t => 1800 + 4000 * t, .9), t => Math.sin(Math.min(1, t / .3) * Math.PI)), .12), clonk: one('clonk', () => mixin([knock(1300, .09)], [knock(1720, .07), .012, .7]), .22), boing: one('boing', () => D.env(D.sweep(.42, 130, 250, 7), t => Math.exp(-t * 7) * (1 + .5 * Math.sin(t * 95))), .15), rope: one('rope', () => D.puff(.05, 1500, 1.2, .002, .03), .16),
    brick: one('brick', () => mixin([knock(1500, .04)], [knock(1900, .03), .05, .5]), .17, .14), piece: one('piece', () => D.puff(.02, 2400, 1.6, .001, .014), .16, .14), scribble: one('scribble', () => { const d = new Float32Array(.5 * SR | 0); for (let t = 0; t < .42; t += .085) D.mix(d, D.puff(.075, rnd(2600, 3800), 1.4, .02, .03), t * SR | 0, rnd(.5, 1)); return d; }, .3),
    typekey: one('typekey', () => mixin([knock(870, .035)], [D.puff(.02, 3000, 1.2, .001, .012), .004, .8]), .2, .1), tyebell: (t, o, k) => { tune('glock', [[96, 0, .5]], t, .12 * k, o); emit(few('ratch', 1, DRAW.ratch), { t: t + .5, v: .12 * k, out: o }); }, stitch: one('stitch', () => mixin(...Array.from({ length: 9 }, (_, i) => [knock(480, .03), i * .062, .8 + (i % 2) * .2])), .13, .03),
    shovel: one('shovel', () => mixin([D.puff(.18, 1300, .7, .03, .09)], [thump(110, .12), .26, .7]), .24), shutter: (t, o, k = 1) => { emit(few('clickc', 2, () => D.ends(mixin([knock(1900, .02)], [D.puff(.015, 3800, 1, .001, .01), .05, 1]))), { t, v: .3 * k, out: o }); }, crackle: one('crackle', () => mixin(...Array.from({ length: 6 }, () => [D.puff(.012, rnd(900, 4200), 1.5, .0008, .007), rnd(.45), rnd(.3, 1)])), .5),
    ding: (t, o, k = 1) => tune('glock', [[91, 0, .5]], t, .2 * k, o), popup1: (t, o, k) => { emit(few('ratch', 1, DRAW.ratch), { t, v: .24 * k, out: o }); FX.boing(t + .02, o, k * .4); }, bubbles: one('bubbles', () => mixin(...Array.from({ length: 6 }, (_, i) => [D.env(D.sweep(.05, rnd(300, 600), rnd(700, 1200), 30), t => Math.exp(-t * 50)), i * .08 + rnd(.04), rnd(.4, 1)])), .13, .2),
    static: one('static', () => mixin([D.env(D.filt(D.noise(.9), 'bp', t => 900 + 1700 * Math.sin(t * 5) ** 2, 1.6), t => .5 + .5 * Math.sin(t * 17))], [D.env(D.sweep(.8, 900, 1500, 3), t => .1), .05]), .13), bike: (t, o, k) => tune('glock', [[93, 0, .2], [93, .13, .5]], t, .13 * k, o), spokes: one('spokes', () => mixin(...Array.from({ length: 6 }, (_, i) => [knock(2400, .012), i * .06, .7])), .1),
    toot: (t, o, k) => { for (const m of [79, 83, 86]) Band.hit('flute', m, t, .32, .16 * k, o); }, choo: one('choo', () => mixin(...[0, .13, .26, .39].map((at, i) => [D.puff(.09, 1700, .8, .01, .05), at, i % 2 ? .5 : .9])), .3), sizz: one('sizz', () => D.env(D.filt(D.noise(.7), 'bp', 5200, .9), t => Math.min(1, t * 20) * Math.exp(-t * 4)), .1),
    drone: one('drone', () => { let p = 0; return D.env(mixin([D.filt(D.fill(1.5, () => { p = (p + 118 / SR) % 1; return p * 2 - 1; }), 'lp', 420, .8), 0, .5], [D.filt(D.noise(1.5), 'bp', 900, .5), 0, .6]), t => Math.min(1, t * 6, (1.5 - t) * 6)); }, .1, .02), slosh: one('slosh', () => D.env(D.filt(D.noise(1.2), 'bp', t => 500 + 300 * Math.sin(t * 5.2), .8), t => Math.sin(t / 1.2 * Math.PI) ** 2), .16),
    xylo: (t, o, k, x) => { const S = [72, 74, 76, 79, 81, 84], n = irnd(2, 4); let i = irnd(0, 5); for (let j = 0; j < n; j++) { i = clamp(i + irnd(-1, 1), 0, 5); Band.hit('glock', S[i] + (x > 2 ? 0 : pick([0, 0, 1])), t + j * .19, .2, .16 * k, o); } }, lullaby: (t, o, k) => { const L1 = [79, 76, 79, 76, 77, 74, 72]; tune('glock', L1.map((m, i) => [m, i * .42, .5]), t, .06 * k, o); }, whizz1: one('whizz1', () => D.env(D.filt(D.noise(.35), 'bp', t => 2600 - 4000 * t, 1.4), t => Math.exp(-t * 9)), .1),
  });
  Object.assign(GAP, { drone: 1.3, slosh: 1, lullaby: 3.4, crackle: .3, choo: .5, xylo: .4 });
  Object.assign(CUES, { '📸': () => 'shutter', '🏆': () => 'want', '🎯': b => b ? 'thud1' : 'dart' });

  /* ---------- what is heard from whom ---------- */
  /** at the height of a turn */
  const TURN = { cardplay: 'cardflip', dicey: 'dice', darts: 'dart', cue: 'cueball', foos: 'clack', racket: 'thock', smash: 'twang', kick: 'thud1', bowl: 'clonk', dribble: 'swish' };
  /** in time with the body: how fast, what, how often, how loud */
  const BEAT = { hop: [5.2, 'rope', 1, .8], skip: [3.1, 'rope', 1, 1.2], tramp: [2.5, 'boing', 1, 1], dribble: [3.5, 'thud1', 1, .6], foos: [3.1, 'clack', .5, .5], sew: [1.4, 'stitch', .75, 1], dig: [1.3, 'shovel', 1, 1], cycle: [2, 'spokes', .6, 1], rodeo: [1.7, 'creak', 1, .6], throwpot: [1.6, 'slosh', .5, .4], typist: [15, 'typekey', .6, 1] };
  /** now and then: at least, at most, what, how loud; a star is the voice of the person */
  const THEN = { puzzle: [1.2, 3.5, 'piece', 1], draw: [.8, 2, 'scribble', 1], pen: [1, 2.6, 'scribble', .8], dab: [1.6, 4, 'scribble', .4], tuner: [1.6, 4, 'static', 1], tweezer: [2, 5, 'piece', .8], padsit: [.4, 1.6, 'blip', .8], vac: [1.3, 1.4, 'drone', 1], cart: [.7, 1.1, 'clack', .5], peg: [1.6, 3, 'piece', 1.2], lotusread: [5, 11, 'page', 1], dicey: [3, 7, 'piece', 1], kneaded: [1.3, 1.4, 'drone', .4], duck: [4, 9, '*giggle', .5], fireside: [6, 14, '*hum', .5], lotus: [6, 15, '*giggle', .5], tray: [5, 12, '*coo', .5], tramp: [5, 12, '*giggle', .7], mime: [4, 9, '*ooh', .6], clap: [3, 7, '*cheer', .4], teddy: [6, 14, '*aww', .4], typist: [5, 8, 'tyebell', 1], cycle: [9, 22, 'bike', 1] };
  /** by the thing somebody works at or kneels by */
  const AT = { ironing: [2.4, 5, 'sizz', 1], chemset: [1, 2.6, 'bubbles', 1], sciencekit: [1.4, 3.4, 'bubbles', .8], project: [1.4, 3, 'piece', 1.2], coffeepot: [1.2, 2.4, 'bubbles', .7], mixer: [1.3, 1.4, 'drone', .7], xylo: [.9, 1.7, 'xylo', 1], bricks: [.8, 2.2, 'brick', 1], marbles: [1.6, 3.6, 'clonk', .7], dollhouse: [2, 5, 'piece', 1], railway: [.55, .6, 'choo', 1], washer: [.9, 1.8, 'rustle', 1], playmat: [2, 5, 'toy', .7] };
  const say = (p, s, v) => s[0] === '*' ? Voice.act(p, s.slice(1), v) : snd(s, p, p.skills?.creativity, v), mem = new WeakMap();
  const every = (o, id, l, now) => { const k = o._psn || (o._psn = {}); if (!(k[id] > now - 9)) { k[id] = now + rnd(l[0]); return; } if (now < k[id]) return; k[id] = now + rnd(l[0], l[1]); if (o._r) say(o, l[2], l[3]); else { const [x, z] = center(o); snd(l[2], { x, z }, 0, l[3]); } };
  function people() {
    const now = A.c.currentTime; for (const p of G.people) {
      if (p.away || !p._r) continue; const q = p._pose, r = p._r, u = r.act ?? -1; if (!TURN[q] && !BEAT[q] && !THEN[q] && q !== 'cook' && q !== 'floor' && q !== 'arms' || hear(p.x, p.z).k < .05) continue; let m = mem.get(p); if (!m) mem.set(p, m = {});
      if (TURN[q] && u >= .42 && !(m.u >= .42)) snd(TURN[q], p); m.u = u; const b = BEAT[q]; if (b && !(q === 'dribble' && u >= 0)) { const n = Math.floor((r.tt || 0) * b[0] / Math.PI); if (n !== m.n && m.q === q && chance(b[2])) snd(b[1], p, 0, b[3]); m.n = n; } m.q = q;
      if (THEN[q]) every(p, q, THEN[q], now); else if (!b && !TURN[q]) { const T = AT[playThing(p)?.type]; if (T) every(p, 'at', T, now); }
    }
    for (const o of L.objs) { const l = o.run > G.t ? o.type === 'washer' ? [1.1, 1.3, 'slosh', 1] : o.type === 'robovac' && !o.broken ? [1.35, 1.4, 'drone', .35] : 0 : o.lit > G.t && o.type === 'campfire' ? [.4, 1.3, 'crackle', 1] : o.type === 'mobile' && o.wind > G.t ? [3.6, 4.4, 'lullaby', 1] : 0; if (l) every(o, 'o', l, now); }
  }

  /* ---------- playing together: one piece, everybody takes a part, and may come and go ---------- */
  const TOOL = { violins: 'violin', bassist: 'bass', squeeze: 'accord', blow: 'brass', croon: 'voice', keys: 'syn' }, heard = new Map(), solo = Band.perform; let E = null;
  Band.perform = (p, ins) => { heard.set(p.id, { p, ins, t: A.c.currentTime }); };
  const LEAD = { violin: 3, voice: 4, brass: 3, accord: 2, piano: 1, nylon: 1, syn: 2 }, HAND = { piano: 3, nylon: 3, syn: 2, accord: 2 };
  function start(l) {
    const sk = l.reduce((s, m) => s + m.sk, 0) / l.length, n = pick(sk < 3 ? ['buttons', 'ducks', 'porch'] : ['sunday', 'laundry', 'kettle', 'sugars', 'ducks', 'flatpack', 'mango', 'porch']), S = like(n, { lead: ['#'], form: sk < 3 ? 'AABAE' : sk < 6 ? 'IAABAE' : 'IABASTBAE', thin: 0 }), P = Band.piece('ens', '', A.wld, { S, slow: 1.32 - sk * .035, wait: .2 }), add = P.add; P.kill = [];
    const put = (m, part, n1, e, d, v) => { if (!m || chance(.2 - m.sk * .028)) return; const f = Math.max(0, .24 - m.sk * .034), off = chance(f) ? pick([-1, 1, 2]) : m.ins === 'violin' || m.ins === 'voice' ? rnd(-1, 1) * Math.max(0, .5 - m.sk * .1) : 0; let k = n1 + off; if (m.ins === 'brass' || m.ins === 'accord') while (k > 84) k -= 12; if (m.ins === 'voice') while (k > (isMan(m.p) ? 69 : 79)) k -= 12; add(part, m.ins, k, e, d, v, Math.max(0, rnd(.17 - m.sk * .024))); };
    P.add = (part, ins, m, e, d, v) => {
      const l = E.l, has = f => l.filter(f).sort((a, b) => b.sk - a.sk), top = has(x => LEAD[x.ins]).sort((a, b) => LEAD[b.ins] - LEAD[a.ins]), now = top[P.sec % Math.max(1, top.length)];
      if (part === 'drum') { const k = l.find(x => x.ins === 'drums'); if (k && !chance(.2 - k.sk * .025)) add(part, ins, m, e, d, v * 1.2, Math.max(0, rnd(.1 - k.sk * .015))); return; }
      if (part === 'bass') return put(l.find(x => x.ins === 'bass') || has(x => (x.ins === 'piano' || x.ins === 'syn') && x.sk > 3 && x !== now)[0], 'bass', m, e, d, v);
      if (part === 'lead') { put(now, 'lead', m, e, d, v); return; } const rest = top.filter(x => x !== now), c = has(x => HAND[x.ins] && x !== now)[0]; if (part === 'comp') { if (c) put(c, 'comp', m, e, d, v * 1.1); const j = E.bar === P.next ? ++E.k : (E.bar = P.next, E.k = 0), x = rest.filter(x => x !== c)[j]; if (x) put(x, 'pad', m + (m < 62 ? 12 : 0), 0, 6.5, v * 1.3); }
    }; return P;
  }
  const stopAll = () => { if (!E) return; const P = E.P, t = A.c.currentTime; P.sp.g.cancelScheduledValues(t); P.sp.g.setTargetAtTime(0, t, .07); for (const n of P.kill) try { n.s.stop(t + .4); } catch (e) { } setTimeout(() => P.sp.off(), 900); E = null; };
  const isMan = p => p.g === 'm';
  function together() {
    const now = A.c.currentTime, l = []; if (speed === 1) for (const p of G.people) { const ins = !p.away && p._r && TOOL[p._pose]; if (ins) heard.set(p.id, { p, ins, t: now }); }
    for (const [id, h] of heard) if (h.t < now - .25) heard.delete(id); else l.push(h); if (!l.length) return stopAll(); const a = l.find(h => E?.l.some(m => m.p === h.p)) || l[0], g = l.filter(h => h === a || lvl(h.p.z) === lvl(a.p.z) && dist(h.p, a.p) < 14); for (const h of l) if (g.length < 2 || !g.includes(h)) solo(h.p, h.ins);
    if (g.length < 2) return stopAll(); const m = g.map(h => ({ ...h, sk: Math.min(10, (h.ins === 'voice' ? h.p.skills.charisma : h.p.skills.creativity) || 0) })); if (!E) { if (now < (A.last.ens || 0)) return; E = { l: m }; E.P = start(m); } E.l = m; const x = g.reduce((s, h) => s + h.p.x, 0) / g.length, z = g.reduce((s, h) => s + h.p.z, 0) / g.length, h = hear(x, z);
    Band.aim(E.P, 1.05 * h.k, h.p, h.w ? 1 : 0, .12); if (E.P.kill.length > 160) E.P.kill.splice(0, 80); Band.play(E.P); if (h.k > .12 && now > (E.d || 0)) { E.d = now + .6; duck(1, .02); } if (E.P.end && now > E.P.end) { A.last.ens = now + rnd(1, 2.5); stopAll(); }
  }
  Band.ens = () => E && { n: E.P.S.bpm, who: E.l.map(m => [m.p.first, m.ins, m.sk]), q: E.P.q.length, sec: E.P.S.form[E.P.sec] };
  playHook('music', f => { f(); if (!A.c || A.c.state !== 'running' || !G || !L) return; if (!A.on || mode !== 'live' || !speed || modal) { heard.clear(); return stopAll(); } if (speed < 3) people(); together(); });
}
