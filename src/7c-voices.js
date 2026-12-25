/* ============================================================
   Sound, part 3: voices.
   Everybody speaks the same made-up language, each with a throat
   of their own. A buzz from the vocal cords runs through five
   resonances that move from sound to sound, as in a real mouth.
   ============================================================ */
const Voice = (() => {
  const VR = 24000, STEP = 40;
  const VOW = { a: [760, 1180, 2500], e: [530, 1840, 2480], i: [290, 2250, 2950], o: [500, 860, 2420], u: [320, 900, 2240], A: [620, 1200, 2420], I: [400, 1950, 2550], U: [450, 1080, 2300] };
  /* sounds before a vowel: k kind, f where the mouth starts, n pitch of the noise, v with the voice */
  const CON = {
    b: { k: 's', f: [220, 800, 2200], n: 900, v: 1 }, d: { k: 's', f: [240, 1750, 2650], n: 3200, v: 1 }, g: { k: 's', f: [240, 2000, 2350], n: 1900, v: 1 }, p: { k: 's', f: [260, 850, 2200], n: 1000 }, t: { k: 's', f: [260, 1750, 2650], n: 3500 }, k: { k: 's', f: [260, 2000, 2350], n: 2000 },
    m: { k: 'n', f: [260, 1050, 2150] }, n: { k: 'n', f: [270, 1600, 2500] }, l: { k: 'l', f: [370, 1250, 2750] }, r: { k: 'l', f: [370, 1080, 1650] }, w: { k: 'l', f: [310, 720, 2250] }, y: { k: 'l', f: [280, 2200, 2950] }, v: { k: 'f', f: [280, 1150, 2300], n: 1900, v: 1, a: .1 }, z: { k: 'f', f: [280, 1700, 2600], n: 4300, v: 1, a: .16 }, sh: { k: 'f', f: [300, 1800, 2500], n: 2900, a: .26 }, h: { k: 'h' },
  };
  const ONSET = 'b b d d d g m m n n l l l r w y v z sh p t k h'.split(' '), VOWS = 'a a e e i o o u A I U ai oi au ei'.split(' '), CODA = ['', '', '', '', '', 'n', 'm', 'l', 'n'], GLIDE = { ai: ['a', 'I'], oi: ['o', 'I'], au: ['a', 'U'], ei: ['e', 'I'] };
  /** a word that is always the same for the same meaning */
  const words = new Map();
  function word(key) {
    let w = words.get(key); if (w) return w; let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.codePointAt(0), 16777619); const r = () => { h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }, one = a => a[r() * a.length | 0], n = 1 + (r() < .75) + (r() < .28); w = []; for (let i = 0; i < n; i++) w.push({ c: one(ONSET), v: one(VOWS), z: i === n - 1 || r() < .2 ? one(CODA) : '' }); w[n > 2 ? 1 : r() < .75 ? 0 : n - 1].s = 1; words.set(key, w); return w;
  }
  const small = Array.from({ length: 26 }, (_, i) => 'little' + i); // the small words that hold a sentence together
  /** the throat of p: pitch, length, breath, roughness, speed */
  function throat(p) {
    if (p._voice && p._voice.age === p.age) return p._voice; const f = p.g === 'f', r = k => ((Math.sin((p.id + 1) * k) * 43758.5453) % 1 + 1) % 1, a = p.age, fat = (p.look?.build ?? .5) - .5;
    const f0 = { baby: 420, toddler: 345, child: f ? 285 : 265, teen: f ? 228 : 142, elder: f ? 172 : 112 }[a] || (f ? 203 : 113), len = { baby: 1.55, toddler: 1.42, child: 1.3, teen: f ? 1.19 : 1.06, elder: f ? 1.13 : .99 }[a] || (f ? 1.16 : 1);
    return p._voice = { age: a, f0: f0 * (1 + (r(12.9) - .5) * .26) * (1 - fat * .14), len: len * (1 + (r(78.2) - .5) * .08) * (1 - fat * .07), air: .02 + r(39.3) * .05 + (a === 'elder' ? .04 : 0) + (p.ghost ? .3 : 0), rough: (a === 'elder' ? .022 : .008) + r(5.1) * .006, tilt: (f ? 4200 : 3600) + r(21.7) * 2800, pace: (1 + (r(63.1) - .5) * .24) * (a === 'elder' ? 1.14 : a === 'toddler' ? 1.18 : 1), wide: .8 + r(91.7) * .5, laugh: Math.floor(r(33.3) * 3) };
  }
  /** turns a list of mouth positions into sound. seg: d seconds, f three resonances, v voice, h breath, n noise at q, p pitch at its end, j jump there at once */
  function render(T, segs, o = {}) {
    let n = 0; for (const s of segs) n += s.d; n = Math.ceil((n + .06) * VR); const out = new Float32Array(n), F = segs[0].f.slice(), tilt = 1 - Math.exp(-TAU * T.tilt * (o.tilt || 1) / VR), oq = o.oq || .6, fs = [[0, 75], [0, 105], [0, 170], [3500, 260], [4400, 320]];
    let k = 0, left = segs[0].d, av = 0, ah = 0, af = 0, ff = 2000, f0 = T.f0 * (segs[0].p || 1), ph = 0, src = 0, jit = 0, dc = 0, last = 0; const R = fs.map(() => [0, 0, 0, 0, 0]); let nb = 0, nc = 0, na = 0, n1 = 0, n2 = 0;
    for (let i = 0; i < n; i++) {
      if (i % STEP === 0) {
        while (left <= 0 && k < segs.length) { k++; left += segs[k] ? segs[k].d : 9; } const s = segs[k] || { v: 0, h: 0, d: 1 }, dt = STEP / VR; left -= dt; const c = s.j ? 1 : 1 - Math.exp(-dt / (s.g || .013)); if (s.f) for (let q = 0; q < 3; q++) F[q] += (s.f[q] - F[q]) * c;
        const ca = 1 - Math.exp(-dt / (s.n && !s.v ? .0018 : .007)); av += ((s.v || 0) - av) * ca; ah += ((s.h || 0) - ah) * ca; af += ((s.n || 0) - af) * ca; if (s.q) ff = s.q; if (s.p) f0 += (T.f0 * s.p - f0) * (1 - Math.exp(-dt / .035)); jit += ((Math.random() * 2 - 1) - jit) * .12;
        for (let q = 0; q < 5; q++) { const fr = Math.min(q < 3 ? F[q] * T.len : fs[q][0] * T.len, VR * .46), e = Math.exp(-Math.PI * fs[q][1] * (s.nasal ? 1.7 : 1) / VR), a = R[q]; a[1] = -e * e; a[0] = 2 * e * Math.cos(TAU * fr / VR); a[2] = 1 - a[0] - a[1]; } { const e = Math.exp(-Math.PI * 900 / VR); nc = -e * e; nb = 2 * e * Math.cos(TAU * Math.min(ff * (.6 + .4 * T.len), 9000) / VR); na = 1 - e; }
      }
      const vibr = o.vib ? 1 + o.vib * Math.sin(TAU * 5.4 * i / VR) : 1, dp = f0 * vibr * (1 + jit * T.rough * 2.2 * (o.rough || 1)) / VR; ph += dp; if (ph >= 1) ph -= 1; let g = ph < oq ? (2 * ph * oq - 3 * ph * ph) / (oq * oq) : 0; if (ph >= oq && ph < oq + dp) g = -(1 - (ph - oq) / dp); // the cords open slowly and shut at once
      const w = Math.random() * 2 - 1; src += (g * av + w * (ah + av * T.air) * (ph < oq ? .5 : .25) - src) * tilt; let y = src * 2.2; for (let q = 0; q < 5; q++) { const a = R[q], z = a[2] * y + a[0] * a[3] + a[1] * a[4]; a[4] = a[3]; a[3] = z; y = z; }
      const z = na * w + nb * n1 + nc * n2; n2 = n1; n1 = z; y += z * af * 4.2; dc += (y - dc) * .004; last = y - dc; out[i] = last;
    }
    D.mix(out, D.filt(out.slice(), 'hp', 1900, .6, VR), 0, 1.6); // teeth and lips: speech is brighter than its vowels
    let e = 0, m = 0; for (const x of out) { e += x * x; m = Math.max(m, Math.abs(x)); } const g = Math.min(.105 / Math.sqrt(e / n + 1e-9), .8 / (m + 1e-9)) * (o.v || 1); for (let i = 0; i < n; i++) out[i] *= g; return D.ends(out, .002, .03, VR);
  }
  /** mouth positions for one syllable */
  function syllable(S, s, d, p, loud = 1, breath = 0) {
    const c = CON[s.c], g = GLIDE[s.v], v = VOW[g ? g[0] : s.v], v2 = g && VOW[g[1]], z = s.z && CON[s.z], q = loud * .9;
    if (c.k === 's') { S.push({ d: c.v ? .035 : .045, f: c.f, v: c.v ? .1 : 0, p }, { d: .009, f: c.f, n: c.v ? .3 : .42, q: c.n, j: 1 }); if (!c.v) S.push({ d: .028, f: v, h: .3 }); } else if (c.k === 'n') S.push({ d: .052, f: c.f, v: .42 * loud, nasal: 1, p, g: .006 }); else if (c.k === 'l') S.push({ d: .045, f: c.f, v: .6 * loud, p }); else if (c.k === 'f') S.push({ d: .07, f: c.f, v: c.v ? .25 : 0, n: c.a, q: c.n, p }); else S.push({ d: .05, f: v, h: .32, p });
    S.push({ d: d * (v2 ? .5 : 1), f: v, v: q, h: breath, p: p * 1.02, g: .018 }); if (v2) S.push({ d: d * .5, f: v2, v: q * .9, h: breath, p, g: .03 }); if (z) S.push({ d: .055, f: z.f, v: .4 * loud, nasal: z.k === 'n', p: p * .97, g: .012 });
  }
  const MOOD = { '': { up: 1, w: 1, t: 1, v: 1 }, mad: { up: 1.2, w: 1.6, t: .84, v: 1.25, tilt: 1.9, oq: .5, rough: 2 }, soft: { up: .95, w: .75, t: 1.2, v: .62, tilt: .6, oq: .72, h: .06 }, whisper: { up: 1, w: .5, t: 1.05, v: .45, hush: 1 }, sad: { up: .92, w: .6, t: 1.3, v: .7, tilt: .65 }, joy: { up: 1.13, w: 1.5, t: .92, v: 1.08, tilt: 1.3 } };
  /** a sentence; ic is what it is about */
  function sentence(T, mood, ic) {
    const M = MOOD[mood] || MOOD[''], S = [], l = [], n = irnd(2, 4), end = mood === 'mad' ? 'shout' : chance(.28) ? 'ask' : chance(.3) ? 'wow' : 'tell'; for (let i = 0; i < n; i++) l.push(word(pick(small))); l.splice(irnd(Math.max(0, n - 1), n), 0, word(ic || pick(small))); const all = l.flat(), N = all.length; let i = 0;
    for (const w of l) { for (const s of w) { const u = i / Math.max(1, N - 1), fin = i === N - 1, acc = (s.s ? .17 : -.02) * T.wide * M.w; let p = M.up * (1.09 - .17 * u + acc); if (fin) p *= end === 'ask' ? 1.3 : end === 'tell' ? .8 : end === 'wow' ? 1.12 : .95; syllable(S, s, (s.s ? rnd(.115, .16) : rnd(.06, .09)) * (fin ? 1.45 : 1) * T.pace * M.t, p, s.s ? 1 : .74, M.h || 0); if (fin && end === 'ask') S.push({ d: .07, f: S[S.length - 1].f, v: .7, p: p * 1.18 }); i++; } if (chance(.16) && i < N) S.push({ d: rnd(.05, .13), f: VOW.A }); }
    if (M.hush) for (const s of S) if (s.v) { s.h = s.v * .5; s.v = 0; } return render(T, S, { tilt: M.tilt, oq: M.oq, rough: M.rough, v: M.v });
  }
  /* sounds that are not words. Each returns samples */
  const ACT = {
    laugh(T) { const S = [], v = [VOW.a, VOW.e, VOW.o][T.laugh], n = irnd(4, 8), top = rnd(1.35, 1.75); for (let i = 0; i < n; i++) { const u = i / n, p = top * (1 - .34 * u) * (1 + (i % 2 ? .04 : 0)); S.push({ d: .055, f: v, h: .3 - .1 * u, p }, { d: rnd(.07, .095) * T.pace, f: v, v: 1 - .55 * u, h: .05, p: p * 1.03 }); } S.push({ d: .2, f: VOW.A, h: .12 }); return render(T, S, { tilt: 1.3 }); },
    giggle(T) { const S = [], n = irnd(4, 6); for (let i = 0; i < n; i++) { const p = 1.7 - .06 * i; S.push({ d: .04, f: VOW.i, h: .22, p }, { d: .055, f: VOW.i, v: .8 - i * .08, p }); } return render(T, S); },
    sob(T) { const S = [{ d: .22, f: VOW.I, h: .16, p: 1.35 }], n = irnd(3, 5); for (let i = 0; i < n; i++) { const p = 1.45 - .1 * i; S.push({ d: .04, f: VOW.A, h: .22, p }, { d: rnd(.12, .2), f: VOW.A, v: .85 - i * .12, h: .05, p: p * .9, g: .03 }); } S.push({ d: .1, f: VOW.A }, { d: .16, f: VOW.i, n: .1, q: 2600 }, { d: .05, f: VOW.i }); return render(T, S, { rough: 2.4, tilt: .9 }); },
    wail(T) { const S = [], n = irnd(2, 3); for (let i = 0; i < n; i++) { const d = rnd(.5, .8), v = [820, 1500, 2600].map(x => x * .86); S.push({ d: .13, f: v, h: .15, p: .85 }, { d: d * .3, f: [600, 1500, 2600], v: .8, p: 1.12, g: .05 }, { d: d * .5, f: v, v: 1, h: .04, p: 1.02, g: .04 }, { d: d * .3, f: [560, 1250, 2500], v: .55, p: .72, g: .05 }); } return render(T, S, { rough: 3.6, tilt: 1.25, vib: .022 }); },
    coo(T) { const p = rnd(.8, 1); return render(T, [{ d: .06, f: CON.g.f, v: .3, p }, { d: rnd(.2, .4), f: pick([VOW.u, VOW.a, VOW.U]), v: .7, p: p * 1.2, g: .05 }, { d: .15, f: VOW.u, v: .4, p: p * .9 }], { vib: .015 }); },
    cheer(T) { return pick([() => render(T, [{ d: .06, f: CON.w.f, v: .6, p: 1.25 }, { d: .22, f: VOW.u, v: 1, p: 1.5, g: .04 }, { d: .05, f: VOW.u, h: .3, p: 1.9 }, { d: .42, f: VOW.u, v: 1, p: 2.05, g: .04 }, { d: .12, f: VOW.u, v: .5, p: 1.7 }], { tilt: 1.5, vib: .012 }), () => render(T, [{ d: .06, f: CON.y.f, v: .6, p: 1.4 }, { d: .22, f: VOW.e, v: 1, p: 1.85, g: .04 }, { d: .24, f: VOW.I, v: .8, p: 1.6, g: .05 }], { tilt: 1.6 })])(); },
    yawn(T) { return render(T, [{ d: .55, f: VOW.a, h: .13, p: 1.1, g: .15 }, { d: .5, f: [820, 1200, 2450], v: .7, h: .1, p: 1.25, g: .1 }, { d: .5, f: VOW.U, v: .4, h: .12, p: .72, g: .16 }, { d: .15, f: VOW.u, h: .08 }], { oq: .75, tilt: .6 }); },
    gasp(T) { return render(T, [{ d: .16, f: VOW.a, h: .4, p: 1.5 }, { d: .05, f: VOW.a }, { d: .34, f: VOW.a, v: 1, p: 2.1, g: .02 }, { d: .14, f: VOW.A, v: .6, p: 1.6 }], { tilt: 1.8, rough: 1.8 }); },
    grunt(T) { return render(T, [{ d: .03, f: VOW.U, h: .3, p: 1 }, { d: .1, f: VOW.U, v: .8, h: .1, p: 1.05 }, { d: .09, f: VOW.U, h: .2, p: .8 }], { rough: 2 }); },
    mmm(T) { const p = rnd(1, 1.1); return render(T, [{ d: .16, f: CON.m.f, v: .7, p, nasal: 1 }, { d: .3, f: CON.m.f, v: .8, p: p * 1.22, nasal: 1 }, { d: .18, f: CON.m.f, v: .5, p: p * .9, nasal: 1 }], { tilt: .7 }); },
    aww(T) { return render(T, [{ d: .12, f: VOW.o, v: .6, p: 1.05, h: .05 }, { d: .3, f: VOW.o, v: .8, p: 1.3, h: .05, g: .05 }, { d: .25, f: VOW.U, v: .5, p: .85, h: .06, g: .06 }], { oq: .7, tilt: .8, v: .7 }); },
    ugh(T) { return render(T, [{ d: .05, f: VOW.U, h: .2, p: 1.1 }, { d: .2, f: VOW.U, v: .9, p: 1, g: .03 }, { d: .05, f: CON.g.f, v: .3, p: .8 }, { d: .1, f: CON.k.f, n: .13, q: 1500 }], { rough: 2.2 }); },
    ooh(T) { return render(T, [{ d: .15, f: VOW.u, v: .8, p: 1.35, g: .03 }, { d: .07, f: VOW.u }, { d: .15, f: VOW.u, v: .8, p: 1.45 }, { d: .07, f: VOW.u }, { d: .2, f: VOW.u, v: .7, p: 1.25 }]); },
    /** hums or sings a line of the title tune, moved to where this voice is comfortable */
    tune(T, words) { const l = Band.section(SONGS.sunday, chance(.5) ? 'A' : 'B').slice(...pick([[0, 2], [2, 4], [4, 6]])).flatMap(b => b.mel), base = 69 + 12 * Math.log2(T.f0 / 440), ms = l.filter(x => x.m).map(x => x.m), mid = ms.reduce((a, b) => a + b, 0) / ms.length, sh = Math.round((base + 4 - mid) / 12) * 12, S = [], u = .27; for (const { d, m } of l) { if (!m) { S.push({ d: d * u, f: CON.m.f }); continue; } const p = mtof(m + sh) / T.f0; if (words) { S.push({ d: .05, f: CON.l.f, v: .6, p }, { d: d * u - .05, f: pick([VOW.a, VOW.a, VOW.u]), v: .9, p, g: .02 }); } else S.push({ d: d * u - .03, f: CON.m.f, v: .7, nasal: 1, p }, { d: .03, f: CON.m.f, v: .35, nasal: 1, p }); } return render(T, S, { vib: .014, tilt: words ? 1.1 : .6 }); },
    hum: T => ACT.tune(T, 0), sing: T => ACT.tune(T, 1),
    snore(T) { const f = rnd(26, 38), a = D.env(D.filt(D.noise(1.15, VR), 'lp', 520 * T.len, 1.2, VR), t => (.12 + .88 * Math.pow(.5 + .5 * Math.sin(TAU * f * t + Math.sin(t * 9)), 2)) * Math.sin(Math.min(1, t / 1.15) * Math.PI) ** .7, VR), b = D.env(D.filt(D.noise(1.1, VR), 'bp', 800 * T.len, .8, VR), t => Math.sin(Math.min(1, t / 1.1) * Math.PI) ** 2, VR), d = new Float32Array(2.7 * VR); D.mix(d, a, 0, 1.5); D.mix(d, b, 1.45 * VR, .5); return D.ends(D.peak(d, .22), .01, .05, VR); },
    breath(T) { const d = new Float32Array(2.7 * VR); D.mix(d, D.env(D.filt(D.noise(1, VR), 'bp', 1250 * T.len, .9, VR), t => Math.sin(Math.min(1, t) * Math.PI) ** 2, VR), 0, 1); D.mix(d, D.env(D.filt(D.noise(1.2, VR), 'bp', 700 * T.len, .8, VR), t => Math.sin(Math.min(1, t / 1.2) * Math.PI) ** 2, VR), 1.35 * VR, .8); return D.ends(D.peak(d, .05), .01, .05, VR); },
    pant(T) { return render(T, [{ d: .12, f: VOW.A, h: .22, p: 1 }, { d: .1, f: VOW.A }, { d: .13, f: VOW.U, h: .16, p: 1 }], { v: .5 }); },
  };
  const talkers = new Map();
  /** p makes a sound that ends early when ok() stops being true */
  function speak(p, make, v, ok, keep) {
    const h = hear(p.x, p.z); let k = h.k * v; if (k < .03) return 0; const old = talkers.get(p.id); if (old && !keep) hushOne(p.id, old); else if (old) return 0; if (talkers.size > 5) { const q = [...talkers].sort((a, b) => a[1].k - b[1].k)[0]; if (q[1].k >= k) return 0; hushOne(...q); }
    const d = make(throat(p)), b = A.c.createBuffer(1, d.length, VR); b.getChannelData(0).set(d); const n = spot(k, h.p, h.w ? 1 : 0, A.vox), e = emit(b, { out: n.in }), s = d.length / VR; if (p.ghost) n.in.connect(A.rev); talkers.set(p.id, { p, n, e, k, v, ok, end: A.c.currentTime + s, w: h.w }); return s;
  }
  function hushOne(id, s) { const t = A.c.currentTime; talkers.delete(id); s.n.g.cancelScheduledValues(t); s.n.g.setTargetAtTime(0, t, .025); try { s.e.s.stop(t + .15); } catch (e) { } s.p._talk = 0; }
  const engaged = p => !p.away && (p._busySoc || p._hold || ['phone', 'speech', 'talk', 'sittalk'].includes(p._pose));
  /** nonsense speech; the mood follows from what is being said */
  function say(p, mood) {
    p._talk = performance.now() + 1300; if (!hearing() || speed !== 1) return; const k = p._cur?.a.key || p._hold?._cur?.a.key || '', ic = overs.find(o => o.p === p && o.k === 'b')?.el.textContent; const T = SOCIAL[k.slice(4)]; if (!mood) mood = T?.mean ? 'mad' : T?.rom ? 'soft' : /secret|gossip/.test(k) ? 'whisper' : /sorry|breakup/.test(k) ? 'sad' : /joke|tickle|show|toast|pillow/.test(k) ? 'joy' : p._mood < -25 ? 'sad' : p._mood > 65 && chance(.5) ? 'joy' : '';
    const song = k === 'soc:serenade' && p._pose === 'sing'; if (song && talkers.has(p.id)) return; const s = speak(p, T => song ? ACT.sing(T) : sentence(T, mood, ic), mood === 'whisper' ? .8 : 1, () => engaged(p)); if (s) { p._talk = performance.now() + s * 1000; duck(s * .8, .72); }
  }
  const act = (p, n, v = 1, ok = () => !p.away) => { const s = hearing() ? speak(p, ACT[n], v, ok, 1) : 0; if (s && !/snore|breath|hum|mmm|pant/.test(n)) p._talk = performance.now() + s * 900; return s; };
  function tick(run) { const t = A.c.currentTime; for (const [id, s] of talkers) { if (t > s.end) { talkers.delete(id); continue; } if (!run || !s.ok()) { hushOne(id, s); continue; } const h = hear(s.p.x, s.p.z); s.k = h.k * s.v; s.n.g.setTargetAtTime(s.k, t, .06); s.n.pan?.setTargetAtTime(h.p, t, .06); if (h.w !== s.w) { s.w = h.w; s.n.lp.setTargetAtTime(h.w ? 1500 : 15000, t, .1); } } }
  /** many people far away, for cafés and clubs */
  const crowd = () => { const d = new Float32Array(7.6 * VR); for (let i = 0; i < 22; i++) { const q = { id: i * 3 + 1, g: i % 2 ? 'f' : 'm', age: 'adult' }; D.mix(d, i % 9 === 4 ? ACT.laugh(throat(q)) : sentence(throat(q), pick(['', '', 'joy', 'soft'])), rnd(0, 6) * VR, rnd(.25, .7)); } return D.loop(D.peak(D.filt(D.filt(d, 'lp', 1500, .6, VR), 'hp', 170, .7, VR), .7), .6, VR); };
  return { say, act, tick, crowd, throat, sentence, render, ACT, VR, wail: p => p && !p.away && act(p, 'wail', .6), busy: id => talkers.has(id), hush: () => { for (const [i, s] of talkers) hushOne(i, s); }, count: () => talkers.size };
})();
/** p says something nobody understands. mood: '', mad, soft, whisper, sad or joy */
function babble(p, mood) { Voice.say(p, mood); }
