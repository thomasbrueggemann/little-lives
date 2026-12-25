/* ============================================================
   The strange has small sounds: a tune in three that never ends, spoons on
   the floor, private thunder, a clock with thirteen strokes
   ============================================================ */
{
  const W = [[67, 0], [71, .3, .25, .6], [74, .6, .25, .6], [72, .9], [76, 1.2, .25, .6], [79, 1.5, .25, .6], [74, 1.8], [71, 2.1, .25, .6], [69, 2.4, .25, .6], [67, 2.7, .5]], clink = (f, a) => D.ring(f, .3, [[1, a, .3], [2.7, a * .5, .16], [5.1, a * .3, .08]]);
  Object.assign(FX, {
    oddin: (t, o) => { tune('vibes', [[60, 0, .8], [66, .12, .8], [72, .24, .8], [78, .36, 1.4]], t, .13, o); return 1.2; },
    oddout: (t, o) => { tune('vibes', [[78, 0, .5], [74, .12, .5], [72, .24, .5], [67, .36, 1.3]], t, .13, o); return 1.2; },
    oddchime: (t, o) => { tune('glock', [[72, 0, .8], [79, .2, .8], [84, .4, 1.4]], t, .1, o); return 1; },
    oddtune: (t, o, k) => tune('marimba', W.slice(0, irnd(6, 10)), t, .13 * k, o),
    oddorgan: (t, o, k) => { tune('ep', W, t, .15 * k, o); tune('glock', W.map(n => [n[0] + 12, n[1], .1, .4]), t, .05 * k, o); tune('ep', [[43, 0, .3], [50, .3, .2], [50, .6, .2], [48, .9, .3], [55, 1.2, .2], [55, 1.5, .2], [43, 1.8, .3], [50, 2.1, .2], [50, 2.4, .2]], t, .1 * k, o); },
    oddsunday: (t, o) => { tune('nylon', [[60, 0, 1], [64, .1, 1], [67, .2, 1], [72, .3, 1.6], [76, .5, 1.6]], t, .16, o); return 1.4; },
    oddthunder: (t, o, k) => emit(few('oddth', 2, () => D.ends(D.env(D.filt(D.noise(1.1), 'lp', t => 520 - 380 * t, .7), t => Math.min(1, t * 40) * Math.exp(-t * 3.2)), .003, .1)), { t, v: .5 * k, out: o, r: rnd(1, 1.3) }),
    oddclink: (t, o, k) => emit(few('oddcl', 4, () => D.ends(D.mix(clink(rnd(1900, 2900), .5), clink(rnd(2300, 3300), .4), rnd(.05, .12) * SR, .7))), { t, v: .1 * k, out: o, r: rnd(.9, 1.1) }),
    oddpop: (t, o, k) => emit(wave('pop'), { t, v: .3 * (k ?? 1), out: o, r: .8 }), oddbonk: (t, o, k) => emit(wave('oddbk', () => D.ends(knock(210, .16))), { t, v: .22 * k, out: o }),
    oddtick: (t, o, k) => { for (let i = 0; i < 6; i++) emit(wave('tick'), { t: t + i * .17, v: .16 * k, out: o, r: i % 2 ? .9 : 1.05 }); }, odddoor: (t, o, k) => FX.dooropen(t, o, k, 1),
    oddbell: (t, o) => { for (let i = 0; i < 4; i++) emit(wave('oddbl', () => D.ends(D.ring(392, 2, [[1, .6, 2], [2.01, .3, 1.4], [2.42, .25, 1.1], [3.02, .2, .8], [.5, .3, 2]]), .003)), { t: t + i * .42, v: .19, out: o, r: i % 2 ? .97 : 1 }); return 2; },
    oddpage: (t, o, k) => emit(wave('paper0'), { t, v: .14 * k, out: o, r: rnd(.8, 1.1) }),
    oddclap: (t, o, k) => { for (let i = 0; i < 22; i++) emit(few('oddcp', 3, () => D.ends(D.puff(.05, 1400, 1.1, .001, .03))), { t: t + i * .085 + rnd(0, .03), v: .26 * k * Math.sin((i + 2) / 25 * 3.14), out: o, r: rnd(.8, 1.2) }); },
    oddsea: (t, o, k) => emit(wave('oddse', () => D.ends(D.env(D.filt(D.noise(3), 'lp', t => 300 + 900 * Math.sin(t / 3 * 3.14), .6), t => Math.sin(t / 3 * 3.14) ** 2), .05, .3)), { t, v: .22 * k, out: o }),
  });
  Object.assign(CUES, { '🎈': () => 'pop', '🧳': () => 'toast', '🥄': () => 'oddclink', '🖼️': () => 'toast' });
}
