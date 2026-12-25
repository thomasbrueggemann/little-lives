/* ============================================================
   What cars sound like
   ============================================================ */
/** an engine: every cylinder is a short thump, f tells how many a second */
const motorWave = (s, f, a) => { let p = 0; return D.ends(D.env(D.filt(D.fill(s, t => { p += f(t) / SR; const u = p % 1; return Math.exp(-u * 5) * (1 + .3 * Math.sin(p * Math.PI)) - .2; }), 'lp', 520, .8), a), .01, .12); };
Object.assign(FX, {
  carstart: (t, o, k) => emit(wave('cstart', () => D.mix(D.mix(D.fill(2.1, () => 0), D.ends(D.env(D.filt(D.fill(.62, t => Math.sign(Math.sin(TAU * (9 + 2 * t) * t)) * .5 + Math.sin(TAU * 118 * t) * .5), 'bp', 420, .8), t => Math.min(1, t * 20)), .01, .06), 0, 1), motorWave(1.5, t => 26 + 62 * Math.exp(-t * 2.4) + 10 * Math.min(1, t * 6), t => Math.min(1, t * 9) * Math.exp(-Math.max(0, t - .7) * 2.2)), .55 * SR | 0, 1.2)), { t, v: .34 * (k || 1), out: o }),
  cardrive: (t, o, k) => emit(wave('cdrive', () => motorWave(2.6, t => 30 + 34 * Math.min(1, t * .8), t => Math.min(1, t * 3) * Math.exp(-t * .75))), { t, v: .26 * (k || 1), out: o }),
  carfail: (t, o, k) => { for (const i of [0, 1, 2]) emit(wave('cfail', () => D.ends(D.env(D.filt(D.fill(.55, t => Math.sin(TAU * (92 - 34 * t) * t) + .6 * Math.sign(Math.sin(TAU * (8.5 - 4 * t) * t))), 'bp', 380, .9), t => Math.min(1, t * 18) * Math.exp(-t * 2)), .01, .06)), { t: t + i * .72, v: .24 * (k || 1), out: o, r: 1 - i * .07 }); },
  caroff: (t, o, k) => emit(wave('coff', () => motorWave(.7, t => 26 - 18 * t, t => Math.exp(-t * 4))), { t, v: .26 * (k || 1), out: o }),
  cardoor: (t, o, k) => { emit(wave('cdoor', () => D.ends(D.mix(D.mix(D.env(D.sweep(.24, 120, 58, 18), t => Math.exp(-t * 19)), D.puff(.1, 620, .8, .002, .05), 0, .7), knock(1900, .03), .03 * SR, .35))), { t, v: .27 * (k || 1), out: o }); },
  caralarm: (t, o) => { for (let i = 0; i < 12; i++) emit(wave('calarm', () => D.ends(D.filt(D.fill(.22, t => [1, 2, 3].reduce((s, h) => s + Math.sin(TAU * (660 + 420 * t) * h * t) / h, 0)), 'lp', 3200), .008, .03)), { t: t + i * .3, v: .09, out: o, r: i % 2 ? .8 : 1 }); return 1.8; },
  radio: (t, o, k) => emit(wave('ctune', () => D.ends(D.env(D.filt(D.noise(.5), 'bp', t => 700 + 2600 * Math.abs(Math.sin(t * 9)), 5), t => Math.sin(Math.min(1, t / .5) * Math.PI)), .01)), { t, v: .16 * (k || 1), out: o }),
});
for (const k of ['caralarm']) URGENT.add(k); Object.assign(GAP, { cardoor: .16, carstart: 1, caralarm: 3 });
