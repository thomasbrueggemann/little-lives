/* ============================================================
   What animals sound like. x is how high the voice is, 0 a mountain dog, 1 a terrier, above that puppies
   ============================================================ */
Object.assign(FX, {
  petbark: (t, o, k, x = .5) => { const z = clamp(Math.round(x * 4), 0, 7), n = irnd(1, 3); for (let i = 0; i < n; i++) emit(few('petbark' + z, 3, () => { let p = 0; const s = .17 - z * .013, f = 135 * 1.33 ** z * rnd(.94, 1.06), F = 480 + z * 150; const d = D.fill(s, u => { const e = u / s; p += f * (1 + .75 * Math.sin(Math.min(1, e * 1.5) * Math.PI) - .3 * e) / SR; return (p % 1) * 2 - 1 + rnd(-.28, .28); }); return D.ends(D.env(D.mix(D.filt(d.slice(), 'bp', F, 1.2), D.filt(d, 'bp', F * 2.6, 2), 0, .5), u => Math.min(1, u * 160) * Math.max(0, 1 - u / s) ** .8), .002, .02); }), { t: t + i * rnd(.24, .32), v: (.3 - z * .018) * k, out: o, r: rnd(.95, 1.05) }); },
  petgrowl: (t, o, k, x = .5) => emit(few('petgrowl', 2, () => { let p = 0; return D.ends(D.env(D.filt(D.fill(1.1, u => { p += (62 + 9 * Math.sin(u * 5)) / SR; return ((p % 1) * 2 - 1) * (.6 + .4 * Math.sin(TAU * 27 * u)) + rnd(-.3, .3); }), 'lp', 620, 1.1), u => Math.sin(u / 1.1 * Math.PI) ** .6), .05, .1); }), { t, v: .26 * k, out: o, r: .8 + x * .6 }),
  pethiss: (t, o, k) => emit(few('pethiss', 2, () => D.ends(D.env(D.filt(D.noise(.7), 'bp', 4300, .7), u => Math.min(1, u * 14) * Math.max(0, 1 - u / .7)), .005, .05)), { t, v: .16 * k, out: o }),
  petshake: (t, o, k) => emit(few('petshake', 2, () => D.env(D.filt(D.noise(1.1), 'bp', 1100, .8), u => (.3 + .7 * Math.abs(Math.sin(TAU * 8.5 * u))) * Math.sin(Math.min(1, u / 1.1) * Math.PI))), { t, v: .2 * k, out: o }),
  petthrow: (t, o, k) => emit(few('petthrow', 2, () => D.env(D.filt(D.noise(.24), 'bp', u => 700 + 3200 * u, 1.2), u => Math.sin(u / .24 * Math.PI))), { t, v: .16 * k, out: o }),
  petfood: (t, o, k) => emit(few('petfood', 2, () => { const d = new Float32Array(1.6 * SR); for (let i = 0; i < 70; i++) D.mix(d, knock(rnd(1700, 4200), .03, .5), (.1 + rnd(1.3)) * SR, rnd(.15, .5)); return D.peak(d, .5); }), { t, v: .3 * k, out: o }),
  petwhistle: (t, o, k) => emit(wave('petwhistle', () => { let p = 0; return D.ends(D.env(D.fill(.5, u => { p += TAU * (u < .2 ? 1900 + 1200 * u : 1500 + 2600 * (u - .2)) / SR; return Math.sin(p); }), u => u > .17 && u < .22 ? 0 : 1), .01, .04); }), { t, v: .07 * k, out: o }),
  petsnore: (t, o, k) => emit(few('petsnore', 2, () => D.env(D.filt(D.noise(1.5), 'bp', u => 260 + 180 * Math.sin(u * 2), 2.2), u => Math.sin(Math.min(1, u / 1.5) * Math.PI) * (.6 + .4 * Math.sin(TAU * 19 * u)))), { t, v: .3 * k, out: o }),
});
Object.assign(GAP, { petbark: .5, petsnore: 6, petgrowl: 1.5, petwhistle: 1 });
Object.assign(CUES, { '🐾': b => b ? 'warn' : 'petbark', '🐕': b => b ? 'warn' : 'petbark', '🐈': () => 'meow', '🎾': () => 'pop' });
