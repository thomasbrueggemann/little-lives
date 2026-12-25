/* What the pool, the ice and the gates sound like */
Object.assign(FX, {
  skate: (t, o, k) => emit(few('skate', 3, () => D.ends(D.env(D.filt(D.fill(.42, () => rnd(-1, 1)), 'bp', rnd(2600, 3600), 1.6), t => Math.sin(Math.min(1, t / .42) * Math.PI) ** 1.5 * .6), .02, .1)), { t, v: .13 * (k || 1), out: o }),
  fall: (t, o, k) => emit(few('icefall', 2, () => D.ends(D.mix(D.env(D.sweep(.3, 150, 52, 20), t => Math.exp(-t * 14)), D.puff(.16, 900, .7, .002, .08), .02 * SR, .6))), { t, v: .32 * (k || 1), out: o }),
  latch: (t, o, k) => emit(wave('latch', () => D.ends(D.mix(D.mix(knock(1500, .025), knock(2300, .02), .07 * SR, .7), D.env(D.sweep(.3, 520, 640, 6), t => Math.sin(Math.min(1, t / .3) * Math.PI) * .12), .05 * SR, .5))), { t, v: .2 * (k || 1), out: o }),
  rolldoor: (t, o, k) => emit(wave('rolldoor', () => D.ends(D.env(D.filt(D.fill(1.9, t => (((t * 17) % 1) < .16 ? rnd(-1, 1) : rnd(-.22, .22)) + .35 * Math.sin(TAU * 74 * t)), 'lp', 1500, .8), t => Math.min(1, t * 9) * Math.min(1, (1.9 - t) * 6)), .02, .1)), { t, v: .16 * (k || 1), out: o }),
});
