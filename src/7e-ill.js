/* ============================================================
   Coughing, sneezing, sniffing and hiccups, each in the voice of the person,
   and the sound of a small war against beetles
   ============================================================ */
{ const A1 = [690, 1180, 2500], E1 = [560, 1500, 2550], U1 = [520, 1050, 2400], I1 = [360, 2100, 2900], K1 = [500, 1700, 2500];
  Object.assign(Voice.ACT, {
    cough(T) { const S = [{ d: .16, f: U1, h: .12, p: 1.1 }], n = irnd(2, 4); for (let i = 0; i < n; i++) { const v = 1 - i * .16; S.push({ d: .012, f: K1, n: .3 * v, q: 1500, j: 1 }, { d: .05, f: A1, v: .75 * v, h: .5 * v, p: 1.25 - i * .08, g: .004 }, { d: .09, f: U1, v: .16 * v, h: .5 * v, p: .85, g: .02 }, { d: rnd(.05, .11), f: U1, h: .03 }); } return Voice.render(T, S, { rough: 5, tilt: 1.5, v: 1.05 }); },
    sneeze(T) { const S = []; const n = irnd(1, 3); for (let i = 0; i < n; i++) S.push({ d: .1 + i * .03, f: A1, h: .34, p: 1.2 + i * .14 }, { d: .07, f: A1, v: .3, h: .22, p: 1.3 + i * .16 }, { d: .07, f: A1 }); S.push({ d: .14, f: A1, h: .42, p: 1.7 }, { d: .05, f: I1 }, { d: .05, f: I1, n: .62, q: 3400, j: 1 }, { d: .07, f: I1, v: .85, h: .35, n: .3, q: 3000, p: 1.75, g: .008 }, { d: .22, f: U1, v: .55, h: .4, p: .95, g: .05 }, { d: .12, f: U1, h: .12 }); return Voice.render(T, S, { tilt: 1.7, rough: 2.5, v: 1.15 }); },
    sniff(T) { return Voice.render(T, [{ d: .07, f: E1, n: .1, q: 2900 }, { d: .13, f: I1, n: .24, q: 3600, h: .1 }, { d: .05, f: I1 }, ...(chance(.5) ? [{ d: .1, f: I1, n: .2, q: 3900, h: .08 }] : [])], { v: .5 }); },
    hiccup(T) { return Voice.render(T, [{ d: .035, f: I1, h: .35, p: 1.5 }, { d: .07, f: I1, v: 1, p: 2.1, g: .004 }, { d: .018, f: E1, n: .16, q: 1800, j: 1 }, { d: .05, f: E1 }], { tilt: 1.6, v: .95 }); },
  });
}
Object.assign(CUES, { '🤧': b => b ? 'warn' : 'toast', '🥣': () => 'dinner', '💊': () => 'grade', '🩺': b => b ? 'warn' : 'grade', '🪲': b => b ? 'broke' : 'toast', '🐸': () => 'pop', '🌤️': () => 'goal', '🌡️': b => b ? 'warn' : 'toast' });
Object.assign(FX, {
  hiss: (t, o, k) => emit(few('hiss', 2, () => D.ends(D.env(D.filt(D.noise(.55), 'bp', t => 5200 - 900 * t, .8), t => Math.min(1, t * 30) * (t < .38 ? 1 : Math.exp(-(t - .38) * 22))), .004, .06)), { t, v: .2 * k, out: o }),
  squash: (t, o, k) => emit(few('squash', 3, () => D.ends(D.mix(D.puff(.09, 190, 1.2, .001, .05), D.puff(.03, 2300, 1.6, .001, .018), .03 * SR, .7), .002, .04)), { t, v: .5 * k, out: o, r: rnd(.9, 1.15) }),
});
