/* ============================================================
   Sound, part 2: a small band that plays written songs.
   Themes, chords and forms are composed by hand below; the band
   works out bass lines, chord voicings, drums, ornaments and the
   improvised choruses while it plays, so no two rounds are equal.
   ============================================================ */
/* ---------- instruments: f draws one note, v loudness, z release in seconds ---------- */
const INS = (() => {
  /** a plucked string: a burst of noise runs round a delay line that is as long as one period */
  const string = (f, s, { bright = .5, t60 = 2.5, at = .17, thump = 0 }) => {
    const n = s * SR | 0, d = new Float32Array(n), per = SR / f - .5, N = Math.floor(per), fr = per - N, g = Math.pow(10, -3 * per / SR / t60), ex = D.noise((N + 2) / SR); let y = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < ex.length; i++) { y += (ex[i] - y) * bright; ex[i] = y; }
    const c = Math.max(1, at * N | 0); let v1 = 0; for (let i = 0; i < n; i++) { const x = i < N ? ex[i] - (i >= c ? ex[i - c] : 0) : 0, j = i - N, v = j > 0 ? d[j] * (1 - fr) + d[j - 1] * fr : 0; d[i] = x + g * .5 * (v + v1); v1 = v; }
    if (thump) D.mix(d, D.env(D.sweep(.16, 150, 90, 20), t => Math.exp(-t * 26)), 0, thump); return D.ends(D.peak(d), .001, .15);
  };
  const vib = (f, s, h, { rate = 5.1, depth = .006, breath = .03, a = .05, soft = 0 }) => { // a held note with its overtones and some air
    let p = 0; const air = D.filt(D.noise(s), 'bp', Math.min(7000, f * 2.2), .8), hs = h.map((v, i) => [i + 1, v]).filter(([k, v]) => v && k * f < SR * .42); return D.ends(D.peak(D.fill(s, (t, i) => { p += TAU * f * (1 + depth * Math.min(1, t * 1.6) * Math.sin(TAU * rate * t)) / SR; let y = 0; for (const [k, v] of hs) y += v * Math.sin(k * p) * (k > 1 ? Math.min(1, t / (a * (1 + soft * k)) ) : 1); return (y + air[i] * breath * (1 + 2.5 * Math.exp(-t * 26))) * Math.min(1, t / a); })), .002, .2);
  };
  const drum = (v, f, z = .03) => ({ v, z, drum: 1, f: () => D.ends(D.peak(f()), .0008, .01) });
  return {
    nylon: { v: .8, z: .09, f: f => string(f, 1.9, { bright: .34, t60: 2.6 * Math.pow(220 / f, .35), thump: .1 }) },
    bass: { v: .85, z: .08, f: f => { const d = string(f, 1.7, { bright: .1, t60: 1.9, at: .3 }); return D.ends(D.peak(D.mix(d, D.ring(f, 1.7, [[1, .55, 1.6], [2, .22, .9]]), 0, 1)), .003, .1); } },
    ep: { v: .4, z: .12, f: f => { const T = 2.6 * Math.pow(260 / f, .3), w = TAU * f; return D.ends(D.peak(D.fill(Math.min(3, T + .3), t => Math.exp(-t * 2.6 / T) * (.72 * Math.sin(w * t + 1.05 * Math.exp(-t * 1.7) * Math.sin(w * t)) + (f < 900 ? .2 * Math.exp(-t * 13) * Math.sin(14 * w * t) : 0) + .16 * Math.sin(w * 1.002 * t)))), .002, .3); } },
    vibes: { v: .5, z: .16, f: f => D.ends(D.env(D.peak(D.ring(f, 2.6, [[1, 1, 2.6], [3.99, .2, .8], [10.2, .06, .12]])), t => .84 + .16 * Math.cos(TAU * 4.6 * t)), .0015, .3) },
    marimba: { v: .62, z: .1, f: f => D.ends(D.peak(D.mix(D.ring(f, .9, [[1, 1, .85], [3.93, .24, .22], [9.6, .08, .06]]), D.puff(.01, 1800, 1, .001, .006), 0, .3)), .001, .05) },
    glock: { v: .42, z: .2, f: f => D.ends(D.peak(D.ring(f, 1.5, [[1, 1, 1.5], [2.76, .26, .5], [5.4, .08, .16]])), .001, .2) },
    piano: { v: .7, z: .13, f: f => { const T = 4.2 * Math.pow(130 / f, .42), l = []; for (let n = 1; n < 15 && n * f < 7500; n++) { const q = n * Math.sqrt(1 + .00035 * n * n), a = Math.abs(Math.sin(Math.PI * n * .13)) / Math.pow(n, .85) * Math.exp(-n * f / 3400), dec = T / (1 + .32 * n); l.push([q, a, dec * .55]); if (n < 6) l.push([q * 1.0009, a * .6, dec * 1.3]); } return D.ends(D.peak(D.mix(D.ring(f, Math.min(3, T), l), D.puff(.03, 900, .8, .001, .02), 0, .08)), .001, .3); } },
    flute: { v: .3, z: .1, f: f => vib(f, 3, [1, .34, .13, .05], { breath: .05, a: .06 }) },
    clar: { v: .28, z: .09, f: f => vib(f, 3, [1, .04, .4, .05, .2, .04, .09], { breath: .02, a: .045, depth: .0045, rate: 4.8 }) },
    brass: { v: .34, z: .1, f: f => vib(f, 2, [1, .8, .62, .46, .33, .22, .15, .1, .06], { breath: .015, a: .03, soft: .8, depth: .003 }) },
    pad: { v: .3, z: .7, f: f => { const l = [-.0035, 0, .0041].map(d => [0, f * (1 + d)]), y = D.fill(4, () => { let s = 0; for (const o of l) { o[0] += o[1] / SR; if (o[0] > 1) o[0] -= 1; s += o[0] * 2 - 1; } return s; }); return D.ends(D.env(D.peak(D.filt(D.filt(y, 'lp', Math.min(2300, f * 3.4), .6), 'lp', 2600, .6)), t => Math.min(1, t / .5)), .01, .9); } },
    syn: { v: .4, z: .07, f: f => { let p = 0, q = .3; const y = D.fill(1.6, () => { p = (p + f / SR) % 1; q = (q + f * 1.006 / SR) % 1; return p + q - 1; }); return D.ends(D.env(D.peak(D.filt(y, 'lp', t => 900 + 2600 * Math.exp(-t * 6), 1.1)), t => Math.exp(-t * 1.4)), .004, .2); } },
    sbass: { v: .7, z: .04, f: f => { let p = 0; const y = D.fill(.9, () => { p = (p + f / SR) % 1; return p * 2 - 1; }); return D.ends(D.env(D.peak(D.mix(D.filt(y, 'lp', t => 220 + 1100 * Math.exp(-t * 13), 1.3), D.fill(.9, t => Math.sin(TAU * f * t)), 0, .7)), t => Math.exp(-t * 2.4)), .003, .1); } },
    // drums ignore the pitch
    kick: drum(.8, () => D.mix(D.env(D.sweep(.26, 118, 46, 24), t => Math.exp(-t * 13)), D.puff(.012, 1500, .8, .001, .007), 0, .25)), dkick: drum(.95, () => D.mix(D.env(D.sweep(.3, 165, 48, 28), t => Math.exp(-t * 11)), D.puff(.015, 2300, .8, .001, .008), 0, .45)),
    snare: drum(.45, () => D.mix(D.puff(.17, 2300, .5, .001, .1), D.ring(190, .12, [[1, .5, .12], [1.7, .3, .08]]), 0, 1)), clap: drum(.42, () => { const d = new Float32Array(.22 * SR | 0); for (const at of [0, .011, .021]) D.mix(d, D.puff(.18, 1450, .9, .001, at > .02 ? .1 : .012), at * SR, 1); return d; }),
    rim: drum(.34, () => D.ring(1680, .05, [[1, .6, .05], [1.47, .5, .035], [2.6, .2, .015]])), brush: drum(.3, () => D.env(D.filt(D.noise(.3), 'bp', 2500, .5), t => Math.sin(Math.min(1, t / .3) * Math.PI))), tap: drum(.34, () => D.puff(.12, 2500, .5, .002, .06)),
    shaker: drum(.24, () => D.env(D.filt(D.filt(D.noise(.1), 'hp', 3600, .7), 'lp', 7500, .6), t => Math.min(1, t / .022) * Math.exp(-Math.max(0, t - .022) * 62))), hat: drum(.2, () => D.env(D.filt(D.filt(D.noise(.07), 'hp', 6200), 'lp', 10500), t => Math.exp(-t * 75))), ohat: drum(.18, () => D.env(D.filt(D.filt(D.noise(.26), 'hp', 5600), 'lp', 10500), t => Math.exp(-t * 17))),
    ride: drum(.2, () => D.mix(D.ring(520, 1.2, [[4.1, .3, 1.1], [5.43, .26, .9], [6.79, .2, .8], [8.21, .16, .6], [9.7, .1, .4]]), D.puff(.03, 5200, 1, .001, .015), 0, .7)), conga: drum(.5, () => D.mix(D.env(D.sweep(.26, 232, 204, 30), t => Math.exp(-t * 15)), D.puff(.02, 1500, 1, .001, .01), 0, .3)), tumba: drum(.5, () => D.mix(D.env(D.sweep(.32, 176, 152, 30), t => Math.exp(-t * 12)), D.puff(.02, 1100, 1, .001, .01), 0, .25)), slap: drum(.42, () => D.mix(D.puff(.06, 1700, 1.2, .001, .03), D.ring(420, .07, [[1, .4, .06]]), 0, 1)),
    cow: drum(.24, () => D.ring(560, .2, [[1, .5, .16], [1.503, .6, .18], [2.9, .14, .07]])), guiro: drum(.24, () => { const d = new Float32Array(.17 * SR | 0); for (let t = 0; t < .15; t += .0105) D.mix(d, D.puff(.012, 2700, 2, .001, .005), t * SR, .4 + t * 4); return d; }),
  };
})();

/* ---------- the songs ----------
   chords: bars between |, two chords share a bar. Tune: name, octave, /length in eighths; - is a rest.
   form: I introduction, A B themes, S T improvised over them, E ending */
const SONGS = {
  sunday: { bpm: 126, style: 'bossa', lead: ['vibes', 'flute', 'nylon'], form: 'IAABASTBAE',
    A: ['Fmaj9|Fmaj9|Gm9|C13|Am7|D7b9|Gm9 C13|Fmaj9', '- c5 a4 c5/3 d5/2|c5/2 a4 g4/5|- bb4 g4 bb4/3 d5/2|c5/2 a4 e4/5|- g4 e4 g4/3 c5/2|c5/2 a4 f#4/3 eb5/2|d5/3 bb4 a4/2 g4/2|g4 a4/5 -/2'],
    B: ['Bbmaj9|Bbm6|Am7|Abdim7|Gm9|Gm9 A7b9|Dm9 G13|Gm9 C7b9', 'd5/3 f5/3 d5/2|db5/3 f5/3 db5/2|c5/3 e5/3 c5/2|b4/3 d5/3 b4/2|bb4/2 a4 g4 bb4/2 d5/2|f5/3 e5 c#5/4|f5/2 e5 d5 b4/2 a4/2|bb4/2 a4 g4 db5/2 c5/2'] },
  buttons: { bpm: 116, style: 'toy', sw: .6, lead: ['marimba', 'clar', 'glock'], form: 'IAABASBAE',
    A: ['C6|A7|Dm7|G7|C6|E7|Am7 D9|Dm7 G7', 'e5 g5 - e5 c5/2 -/2|c#5 e5 - c#5 a4/2 -/2|d5 f5 - d5 a4 b4 c5 d5|b4/3 g4 -/4|e5 g5 - e5 c5/2 -/2|b4 d5 - b4 g#4/2 e4/2|a4 c5 e5 a5 f#5/2 e5/2|d5 f5 b4 d5 g4/2 -/2'],
    B: ['Fmaj7|Fm6|Em7|A7|Dm7|G7|C6|G7', 'a4/3 c5 e5/2 c5/2|ab4/3 c5 d5/2 c5/2|g4/3 b4 d5/2 b4/2|a4 c#5 e5 g5 e5/2 c#5/2|f5/3 e5 d5/2 a4/2|b4/3 d5 f5/2 d5/2|e5/2 g5/2 c6/2 -/2|-/2 g5 f5 e5 d5 c5 b4'] },
  flatpack: { bpm: 138, style: 'bossa', lead: ['flute', 'vibes', 'ep'], form: 'IAABASTBAE',
    A: ['Gmaj9|Bb13|Am9|D13|Gmaj9|E7b9|Am9|Ab13', 'b4/2 d5 b4/2 a4 g4/2|g4/2 bb4 d5/3 c5/2|b4/2 c5 e5/3 c5/2|b4/4 f#4/2 a4/2|b4/2 d5 f#5/3 e5/2|d5/2 b4 g#4/3 f5/2|e5/2 c5 a4 g4 a4 c5/2|c5/2 bb4 gb4/3 -/2'],
    B: ['Cmaj9|Cm9 F13|Bm7|E7|Am9|Cm6 D13|Gmaj9|D7sus', 'g5/3 e5 d5/2 b4/2|g5/3 eb5 d5/2 c5/2|f#5/3 d5 a4/2 b4/2|g#4/2 b4 d5/3 e5/2|c5/3 b4 a4/2 e5/2|eb5/3 c5 b4/2 a4/2|g4/2 a4 b4 d5/4|c5/2 a4/2 g4/2 a4/2'] },
  sawdust: { bpm: 148, style: 'swing', sw: .64, lead: ['piano', 'vibes', 'clar'], form: 'IAABASSBAE',
    A: ['Bb6 G7|Cm7 F7|Dm7 G7|Cm7 F7|Bb7|Eb6 Edim7|Bb6 G7|Cm7 F7sus', 'f4 bb4 d5/2 b4 d5 f5/2|eb5/2 c5 g4 a4/2 -/2|- a4 c5 f5 d5/2 b4/2|c5/3 eb5 c5/2 a4/2|ab4/3 bb4 d5/2 f5/2|g5/2 eb5/2 g5/2 e5/2|f5/2 d5 bb4 b4/2 d5/2|c5/2 a4 c5 bb4/2 -/2'],
    B: ['D7|D7|G7|G7|C7|C7|F7|F7', 'f#4/2 a4/2 c5/2 e5/2|d5/6 -/2|f4/2 a4/2 b4/2 d5/2|b4/6 -/2|e4/2 g4/2 bb4/2 d5/2|c5/6 -/2|eb5 c5 a4 f4 eb5/2 c5/2|a4/2 f4 g4 a4 bb4 c5 d5'] },
  kettle: { bpm: 84, style: 'calm', lead: ['ep', 'flute', 'nylon'], form: 'IABASBAE',
    A: ['Cmaj9|Em7|Fmaj9|Fmaj9 G13sus|Am9|D9|Fmaj7|G13sus', '-/2 e5/2 d5 g4/3|-/2 d5 b4 g4/4|-/2 c5/2 a4 e4/3|-/4 f4/2 a4/2|c5/3 b4 c5/4|-/2 e5/2 d5 f#4/3|-/2 e5 c5 a4/4|c5/2 a4/2 d5/4'],
    B: ['Dm9|G13|Em7|A7b9|Dm9|Fm6|Cmaj9|G13sus', 'f5/3 e5 c5/4|-/2 e5 d5 b4/4|d5/3 b4 g4/4|-/2 bb4 c#5 e5/4|f5/3 e5 a4/4|-/2 ab4 c5 d5/4|e5/6 d5/2|-/8'] },
  laundry: { bpm: 98, beats: 6, style: 'waltz', lead: ['nylon', 'vibes', 'flute'], form: 'IABASBAE',
    A: ['Gmaj7|Em9|Cmaj7|D7sus|Bm7|Em9|Am9|D7sus', 'd5/3 b4 g4/2|f#4/3 g4 b4/2|e5/3 d5 b4/2|a4/4 g4/2|f#5/3 d5 b4/2|g4/3 b4 d5/2|c5/3 b4 e4/2|g4/2 a4/4'],
    B: ['Cmaj7|Cm6|Bm7|E7b9|Am9|D13|Gmaj7|D7sus', 'g5/3 e5 b4/2|g5/3 eb5 c5/2|d5/3 f#5 a4/2|g#4/2 b4/2 f5/2|e5/3 c5 b4/2|a4/2 f#4/2 b4/2|g4/6|-/6'] },
  porch: { bpm: 66, style: 'calm', night: 1, lead: ['vibes', 'clar'], form: 'IABASBE',
    A: ['Ebmaj9|Cm9|Abmaj9|Bb13sus|Gm7|C7b9|Fm9|Bb13sus', '-/2 g4/2 bb4/4|d5/3 c5 g4/4|-/2 c5/2 eb5/4|c5/2 ab4/2 g4/4|-/2 f4/2 bb4/4|db5/3 c5 e4/4|-/2 ab4/2 g4/4|eb5/4 c5/4'],
    B: ['Abmaj9|Abm6|Gm7|Cm9|Fm9|Db9|Ebmaj9|Bb13sus', 'eb5/4 c5/4|eb5/4 b4/4|d5/4 bb4/4|-/2 eb5/2 d5/4|c5/3 ab4 g4/4|f4/3 ab4 eb5/4|bb4/8|-/8'] },
  sugars: { bpm: 122, style: 'swing', sw: .63, lead: ['clar', 'piano', 'nylon'], form: 'IAABASTBAE',
    A: ['Dm6|Dm6|A7b9|Dm6|D7|Gm6|E7b9 A7b9|Dm6 A7', 'a4 f4 a4 d5/3 f5/2|e5/2 d5 b4/3 a4/2|bb4 g4 bb4 c#5/3 e5/2|d5/6 -/2|c5 a4 c5 f#5/3 a5/2|g5/2 d5 bb4/3 e5/2|d5 b4 g#4 e4 c#5/2 bb4/2|a4/3 f4 e4/2 -/2'],
    B: ['Fmaj7|D7b9|Gm7|C7|Am7|D7b9|Gm7|A7', 'c5/3 a4 e5/4|eb5/3 c5 f#4/4|bb4/3 g4 d5/4|e5/3 d5 bb4/4|g5/3 e5 c5/4|f#5/2 eb5/2 c5/2 a4/2|bb4/3 d5 f5/4|e5/2 c#5/2 bb4/2 g4/2'] },
  ducks: { bpm: 104, style: 'folk', lead: ['flute', 'nylon', 'marimba'], form: 'IAABASBAE',
    A: ['D|Bm7|G|A|D|F#m7|G A|D', 'f#5/2 e5 d5 a4/2 d5/2|f#5/2 e5 d5 b4/4|g4 b4 d5/2 g5/2 f#5 e5|e5/6 -/2|f#5/2 e5 d5 a4/2 d5/2|c#5/2 a4 f#4 a4/4|b4 d5 g5/2 e5/2 c#5/2|d5/6 -/2'],
    B: ['G|D|Em7|A7|G|Gm6|D Bm7|Em7 A7', 'b5/3 a5 g5/2 d5/2|a5/3 f#5 d5/4|g5/3 f#5 e5/2 b4/2|c#5 d5 e5/2 a4/4|b5/3 a5 g5/2 d5/2|bb5/3 a5 g5/2 d5/2|f#5/2 a5/2 f#5/2 d5/2|e5/2 g5/2 c#5/2 e5/2'] },
  velvet: { bpm: 116, style: 'disco', lead: ['syn', 'brass', 'ep'], form: 'IAABASTBAE',
    A: ['Am9|D13|Fmaj9|E7#9|Am9|D13|Fmaj9|E7#9', 'a4 - c5 d5 - e5 -/2|d5 - b4 a4 - f#4 -/2|g4 - a4 c5 - e5 -/2|d5 b4 g#4/2 -/4|a4 - c5 d5 - e5 g5/2|f#5 - d5 b4 - a4 -/2|c5 - a4 c5 - g5 e5/2|d5 b4 g#4 b4 e5/2 -/2'],
    B: ['Dm9|G13|Cmaj9|E7|Dm9|G13|Fmaj9|E7#9', 'f5/3 e5 d5/2 c5/2|b4/3 d5 e5/4|g5/3 e5 d5/2 e5/2|d5/2 b4/2 g#4/4|f5/3 e5 d5/2 f5/2|e5/3 d5 b4/4|a4/2 c5/2 e5/2 g5/2|g#5/4 -/4'] },
  mango: { bpm: 124, style: 'latin', lead: ['flute', 'piano', 'brass'], form: 'IAABASTBAE',
    A: ['Cm7|F9|Cm7|F9|Abmaj7|G7|Cm7|G7', '- g4 c5 eb5 d5 c5 - a4|-/2 a4 c5 eb5/2 d5/2|- g4 c5 eb5 g5 eb5 - f5|- eb5 c5 a4 g4/4|c5/3 eb5 g5/2 eb5/2|d5/3 b4 f5/4|eb5 d5 c5 g4 c5/4|-/4 g4 a4 b4 d5'],
    B: ['Fm7|Bb7|Ebmaj7|Abmaj7|Dm7b5|G7|Cm7|G7', 'ab4/3 c5 eb5/4|d5/3 ab4 f4/4|g4/3 bb4 d5/4|c5/3 g4 eb4/4|f4/3 ab4 c5/4|b4/2 d5/2 f5/2 ab5/2|g5/6 -/2|-/8'] },
  confetti: { bpm: 122, style: 'pop', lead: ['syn', 'glock', 'syn'], form: 'IAABASBAE',
    A: ['F|C|Dm7|Bb|F|C|Bb|C', 'a4 c5 - c5 d5 c5 a4/2|g4 c5 - c5 e5 d5 c5/2|a4 d5 - d5 f5 e5 d5/2|d5/2 bb4/2 f5/4|a4 c5 - c5 d5 c5 f5/2|e5 d5 - c5 g4/4|bb4 d5 - f5 g5 f5 d5/2|e5/4 -/4'],
    B: ['Bb|C|Am7|Dm7|Bb|C|F|C', 'f5/3 d5 bb4/2 d5/2|e5/3 c5 g4/4|g5/3 e5 c5/2 e5/2|f5/3 d5 a4/4|f5/3 g5 f5/2 d5/2|e5/2 g5/2 c5/2 e5/2|f5/6 -/2|-/4 c5 d5 e5 g5'] },
};
/* the same tune in other clothes: the title theme becomes the waltz-slow music of a date */
const like = (n, o) => ({ ...SONGS[n], ...o });
Object.assign(SONGS, {
  rose: like('sunday', { bpm: 74, style: 'calm', lead: ['clar', 'piano', 'vibes'], form: 'IABASBE', key: -2 }), pennies: like('buttons', { bpm: 126, lead: ['clar', 'marimba', 'flute'], key: 5 }), lantern: like('laundry', { bpm: 84, lead: ['piano', 'piano'], key: -2, thin: 1 }), shelf: like('kettle', { bpm: 72, lead: ['piano', 'vibes'], key: 3, thin: 1 }),
  stretch: like('velvet', { bpm: 126, lead: ['marimba', 'syn'], key: 2 }), kitchen: like('flatpack', { bpm: 120, lead: ['nylon', 'vibes'], key: -3 }), crumbs: like('sunday', { bpm: 112, style: 'swing', sw: .62, lead: ['piano', 'clar'], key: 3 }),
});
/* measured, so that every song sounds equally loud */
for (const [n, v] of Object.entries({ sunday: .82, buttons: 1.15, flatpack: .8, sawdust: .95, kettle: 1.1, laundry: 1.2, porch: 1.5, sugars: .88, ducks: 1.35, velvet: .85, mango: .88, confetti: .95, rose: 1.45, lantern: 1.6, shelf: 1.6, stretch: .85, kitchen: .88 })) SONGS[n].v = v;
/** which songs belong where, and how many quiet seconds lie between two of them */
const POOL = { title: [['sunday']], cas: [['buttons']], buy: [['flatpack', 'kitchen']], build: [['sawdust', 'crumbs']], day: [['kettle', 'laundry'], 25, 55], night: [['porch', 'shelf'], 35, 75], date: [['rose']], radio: [['velvet', 'mango', 'confetti']], cafe: [['sugars', 'crumbs']], park: [['ducks'], 15, 35], market: [['pennies', 'kitchen']], library: [['lantern', 'shelf'], 8, 20], gym: [['stretch', 'confetti']], club: [['velvet', 'mango', 'confetti']] };

const Band = (() => {
  const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, acc = a => a === 'b' ? -1 : a === '#' ? 1 : 0;
  /* chord quality: its notes, and the scale to improvise with */
  const MAJ = [0, 2, 4, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], MIX = [0, 2, 4, 5, 7, 9, 10], ALT = [0, 1, 4, 5, 7, 8, 10];
  const QUAL = { '': [[0, 4, 7], MAJ], 6: [[0, 4, 7, 9], MAJ], maj7: [[0, 4, 7, 11], MAJ], maj9: [[0, 4, 7, 11, 14], MAJ], m7: [[0, 3, 7, 10], DOR], m9: [[0, 3, 7, 10, 14], DOR], m6: [[0, 3, 7, 9], DOR], 7: [[0, 4, 7, 10], MIX], 9: [[0, 4, 7, 10, 14], MIX], 13: [[0, 4, 9, 10, 14], MIX], '7b9': [[0, 4, 7, 10, 13], ALT], '7#9': [[0, 4, 7, 10, 15], ALT], '7sus': [[0, 5, 7, 10], MIX], '13sus': [[0, 5, 9, 10, 14], MIX], dim7: [[0, 3, 6, 9], [0, 2, 3, 5, 6, 8, 9, 11]], m7b5: [[0, 3, 6, 10], [0, 1, 3, 5, 6, 8, 10]] };
  const chord = s => { const [, n, a, q] = /^([A-G])([b#]?)(.*)$/.exec(s), Q = QUAL[q]; return { r: (NOTE[n.toLowerCase()] + acc(a) + 12) % 12, t: Q[0], s: Q[1] }; };
  const parsed = new Map(), section = (S, k) => { const id = S[k][0] + S[k][1]; let r = parsed.get(id); if (!r) { const tb = S[k][1].split('|'); r = S[k][0].split('|').map((c, i) => { let e = 0; return { ch: c.split(' ').map(chord), mel: tb[i].split(' ').map(x => { const [n, d = 1] = x.split('/'), m = /^([a-g])([b#]?)(\d)$/.exec(n), o = { e, d: +d, m: m && 12 * (+m[3] + 1) + NOTE[m[1]] + acc(m[2]) }; e += +d; return o; }) }; }); parsed.set(id, r); } return r; };
  /** one note, now or soon */
  function hit(ins, m, t, d, v, out) { const I = INS[ins], z = I.drum ? 60 : Math.round(m / 4) * 4, b = wave('i' + ins + z, () => I.f(mtof(z))); return emit(b, { t, v: v * I.v, r: I.drum ? 1 : Math.pow(2, (m - z) / 12), d: I.drum ? 0 : d, z: I.z, out }); }
  /** the chord in the middle of the keyboard, close to where the hands already are */
  const voicing = (P, c) => { const up = c.t.length > 3 ? c.t.slice(1) : c.t, mid = P.mid || 60, l = up.map(i => { let n = 48 + (c.r + P.key + i) % 12; while (n < mid - 6) n += 12; return n > 71 ? n - 12 : n; }).sort((a, b) => a - b); P.mid = clamp(l.reduce((a, b) => a + b, 0) / l.length * .7 + 60 * .3, 56, 64); return l; };
  const low = (n, a = 33) => { while (n >= a + 12) n -= 12; while (n < a) n += 12; return n; };

  /* ---------- how each style accompanies one bar; e counts eighths ---------- */
  const strum = (P, l, e, d, v, ins = 'nylon', gap = .011) => l.forEach((m, i) => P.add('comp', ins, m, e, d, v * rnd(.85, 1.05), i * gap)), steps = (P, ins, l, v, part = 'drum') => l.forEach(([e, w = 1]) => P.add(part, ins, 60, e, 1, v * w * rnd(.8, 1.1)));
  const STYLE = {
    bossa(P, b) {
      const { ch, nx, i, full } = b, c1 = ch[1] || ch[0], r = low(ch[0].r + P.key), f = low(ch[0].r + P.key + (ch[0].t[2] === 6 ? 6 : 7), r - 5 < 33 ? 33 : 31); P.add('bass', 'bass', r, 0, 2.6, .8); P.add('bass', 'bass', ch[1] ? r : f, 3, .9, .5); P.add('bass', 'bass', ch[1] ? low(c1.r + P.key) : f, 4, 2.6, .72); P.add('bass', 'bass', chance(.4) ? low(nx.r + P.key) + pick([-1, 1]) : low(c1.r + P.key), 7, .9, .5);
      const v0 = voicing(P, ch[0]), v1 = ch[1] ? voicing(P, c1) : v0; for (const e of [[0, 3, 6], [2, 5], [0, 3, 5], [1, 3, 6]][i % 2 ? 1 : chance(.7) ? 0 : irnd(2, 3)]) strum(P, e > 3 ? v1 : v0, e, 1.5, .42); if (i % 2 && chance(.35)) strum(P, voicing(P, nx), 7, 1.2, .34);
      if (!full) return; steps(P, 'shaker', [0, 1, 2, 3, 4, 5, 6, 7].map(e => [e, e % 2 ? .5 : e % 4 ? .75 : 1]), .55); steps(P, 'rim', (i % 2 ? [[2], [5]] : [[0], [3], [6]]), .5); steps(P, 'kick', [[0], [3, .5], [4, .8], [7, .5]], .26);
    },
    swing(P, b) {
      const { ch, nx, i, full } = b, w = []; const tone = (c, k) => low(c.r + P.key + c.t[k % c.t.length], 32); const c1 = ch[1] || ch[0]; w[0] = tone(ch[0], 0); w[1] = tone(ch[0], ch[1] ? pick([1, 2]) : 1); w[2] = tone(c1, ch[1] ? 0 : 2); const to = low(nx.r + P.key, 32); w[3] = chance(.6) ? to + (w[2] > to ? 1 : -1) : tone(c1, pick([1, 2])); w.forEach((m, k) => P.add('bass', 'bass', m, k * 2, 1.7, k % 2 ? .66 : .76));
      const v0 = voicing(P, ch[0]), v1 = ch[1] ? voicing(P, c1) : v0, long = chance(.4); for (const e of pick([[0, 3], [1, 4], [3, 6], [2, 5], [0, 5], [3], [1, 6]])) strum(P, e > 3 ? v1 : v0, e, long ? 1.6 : .6, .32, P.S.lead[0] === 'nylon' ? 'nylon' : 'piano', .004);
      steps(P, 'brush', [[0, .8], [2, 1], [4, .8], [6, 1]], full ? .5 : .3); if (!full) return; steps(P, 'ride', [[0, .8], [2, 1], [3, .55], [4, .8], [6, 1], [7, .55]], .34); steps(P, 'hat', [[2], [6]], .5); if (chance(.35)) steps(P, 'tap', [[pick([1, 3, 5, 7]), .8]], .5); if (i % 8 === 7) steps(P, 'tap', [[5], [6], [6.67], [7.34]], .55);
    },
    toy(P, b) { const { ch, nx, i, full } = b, c1 = ch[1] || ch[0]; P.add('bass', 'nylon', low(ch[0].r + P.key, 40), 0, 1.2, .8); P.add('bass', 'nylon', ch[1] ? low(c1.r + P.key, 40) : low(ch[0].r + P.key + 7, 38), 4, 1.2, .7); if (chance(.3)) P.add('bass', 'nylon', low(nx.r + P.key, 40) - 1, 7, .8, .5); const v0 = voicing(P, ch[0]), v1 = ch[1] ? voicing(P, c1) : v0; strum(P, v0.map(m => m + 0), 2, .5, .36, 'marimba', .003); strum(P, v1, 6, .5, .36, 'marimba', .003); if (!full) return; steps(P, 'shaker', [[0], [1, .5], [2], [3, .5], [4], [5, .5], [6], [7, .5]], .4); steps(P, 'rim', [[2], [6]], .32); if (i % 4 === 3) steps(P, 'rim', [[5], [7, .7]], .3); },
    calm(P, b) {
      const { ch, i, full } = b, c1 = ch[1] || ch[0], thin = P.S.thin, ins = thin ? 'piano' : P.S.night || P.lead !== 'ep' ? 'ep' : 'nylon', v0 = voicing(P, ch[0]); P.add('bass', 'bass', low(ch[0].r + P.key), 0, ch[1] ? 3.6 : 6.5, thin ? .4 : .62); if (ch[1]) P.add('bass', 'bass', low(c1.r + P.key), 4, 3.4, .55); else if (chance(.4)) P.add('bass', 'bass', low(ch[0].r + P.key + 7, 31), 5, 2.4, .4);
      strum(P, v0, 0, ch[1] ? 3.7 : 7.4, .27, ins, .035); if (ch[1]) strum(P, voicing(P, c1), 4, 3.6, .25, ins, .035); const top = v0.slice().reverse(); for (const [k, e] of pick([[3, 5], [3, 4, 6], [5], [2, 5, 7], []]).entries()) P.add('comp', ins, top[k % top.length] + (chance(.3) ? 12 : 0), e, 2, .17);
      if (!thin && full) for (const m of v0.slice(0, 3)) P.add('pad', 'pad', m, 0, 7.3, P.S.night ? .3 : .22); if (full && !P.S.night && !thin) { steps(P, 'shaker', [[2], [6, .8]], .3); steps(P, 'rim', i % 2 ? [[4]] : [[4], [7, .5]], .16); }
    },
    waltz(P, b) { const { ch, i, full } = b, v = voicing(P, ch[0]), thin = P.S.thin, ins = thin || P.lead === 'nylon' ? thin ? 'piano' : 'ep' : 'nylon'; P.add('bass', 'bass', low(ch[0].r + P.key + (i % 2 && chance(.4) ? 7 : 0)), 0, 4.4, thin ? .4 : .62); strum(P, v, 2, 1.4, .27, ins, .014); strum(P, v, 4, 1.7, .23, ins, .014); if (!full || thin) return; steps(P, 'brush', [[2, .8], [4, .7]], .3); steps(P, 'shaker', [[0, .7], [2], [3, .5], [4]], .24); for (const m of v.slice(0, 2)) P.add('pad', 'pad', m, 0, 5.4, .18); },
    folk(P, b) { const { ch, i, full } = b, c1 = ch[1] || ch[0], put = (c, e0, n) => { const v = voicing(P, c), o = [0, 2, 1, 2, 0, 2, 1, 2]; for (let k = 0; k < n; k++) if (k) P.add('comp', 'nylon', v[o[k] % v.length] + (k % 4 === 3 ? 12 : 0), e0 + k, 2.2, k % 2 ? .27 : .33); P.add('bass', 'nylon', low(c.r + P.key, 38), e0, 3.2, .62); if (n > 4) P.add('bass', 'nylon', low(c.r + P.key + 7, 38), e0 + 4, 3, .48); }; if (ch[1]) { put(ch[0], 0, 4); put(c1, 4, 4); } else put(ch[0], 0, 8); if (!full) return; steps(P, 'shaker', [[0, .7], [1, .4], [2], [3, .4], [4, .7], [5, .4], [6], [7, .5]], .32); steps(P, 'kick', [[0], [4, .8]], .24); if (i % 4 === 3) steps(P, 'rim', [[6], [7, .7]], .22); },
    disco(P, b) {
      const { ch, i, full } = b, r = low(ch[0].r + P.key, 29), v = voicing(P, ch[0]); steps(P, 'dkick', [[0], [2], [4], [6]], .62); if (full) { steps(P, 'clap', [[2], [6]], .62); steps(P, 'ohat', [[1], [3], [5], [7]], .62); steps(P, 'hat', [.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5].map(e => [e, .8]), .4); } else steps(P, 'hat', [[1], [3], [5], [7]], .5); if (i % 8 === 7) steps(P, 'snare', [[6.5], [7], [7.5]], .4);
      for (const [e, o, w] of [[0, 0, 1], [1, 12, .7], [1.5, 0, .5], [2, 0, .9], [3, 12, .75], [4, 0, 1], [5, 12, .7], [5.5, 7, .55], [6, 0, .9], [7, pick([10, 12]), .75]]) P.add('bass', 'sbass', r + o, e, .8, w * .72); for (const m of v.slice(0, 3)) P.add('pad', 'pad', m + 12, 0, 7.4, .2); for (const e of i % 2 ? [1, 2.5, 5, 6.5] : [1, 2.5, 4.5, 7]) strum(P, v, e, .45, .34, 'ep', .002);
    },
    latin(P, b) {
      const { ch, nx, i, full } = b, r = low(ch[0].r + P.key), f = low(ch[0].r + P.key + 7, 33), v = voicing(P, ch[0]), w = voicing(P, nx); if (i % 2 === 0) P.add('bass', 'bass', r, 0, 2.6, .8); P.add('bass', 'bass', f, 3, 2.6, .76); P.add('bass', 'bass', low(nx.r + P.key), 6, 1.8, .8);
      for (const [e, k] of i % 2 ? [[1, 0], [2, 1], [3, 2], [5, 0], [6, 1], [7, 2]] : [[0, 2], [2, 0], [3, 1], [4, 2], [6, 0], [7, 1]]) { const m = (e === 7 ? w : v)[k % v.length]; P.add('comp', 'piano', m, e, .8, .4); if (k !== 1) P.add('comp', 'piano', m + 12, e, .8, .32); }
      steps(P, 'conga', [[0, .45], [1, .3], [3, .3], [4, .45], [5, .3], [6, 1], [7, .9]], .6); steps(P, 'slap', [[2]], .6); if (i % 2) steps(P, 'tumba', [[3], [6, .7]], .55); if (!full) return; steps(P, 'cow', [[0], [2, .7], [4], [6, .7]], .5); steps(P, 'guiro', [[0], [2, .6], [3, .6], [4], [6, .6], [7, .6]], .5); steps(P, 'kick', [[0], [4]], .4);
    },
    pop(P, b) { const { ch, i, full } = b, r = low(ch[0].r + P.key, 29), v = voicing(P, ch[0]); steps(P, 'dkick', [[0], [2], [4], [6]], .58); steps(P, 'clap', full ? [[2], [6]] : [[6]], .6); steps(P, 'shaker', [0, 1, 2, 3, 4, 5, 6, 7].map(e => [e, e % 2 ? 1 : .5]), .6); if (full) steps(P, 'ohat', [[1], [3], [5], [7]], .4); for (const [e, w] of [[0, 1], [1.5, .7], [3, .9], [4, .8], [5.5, .7], [7, .8]]) P.add('bass', 'sbass', r, e, 1.1, w * .72); const a = [v[0], v[1], v[2], v[1] + 12, v[0] + 12, v[2], v[1], v[2]]; a.forEach((m, k) => P.add('comp', 'marimba', m + 12, k, .5, k % 2 ? .2 : .27)); for (const m of v) P.add('pad', 'pad', m, 0, 7.4, .2); if (i % 8 === 7) steps(P, 'clap', [[7], [7.5]], .4); },
    /** one person at an instrument: the better they are, the more hands they have */
    solo(P, b) { if (P.skill < 2.5) return; const { ch } = b, c1 = ch[1] || ch[0], v = voicing(P, ch[0]), g = P.S.ins, busy = P.skill > 5; P.add('comp', g, low(ch[0].r + P.key, 38), 0, 3.4, .55); if (busy) { P.add('comp', g, low(c1.r + P.key + (ch[1] ? 0 : 7), 38), 4, 3, .48); const u = ch[1] ? voicing(P, c1) : v; for (const e of P.S.beats === 6 ? [2, 4] : [2, 3, 6]) strum(P, (e > 3 ? u : v).slice(0, 3), e, 1.2, .24, g, .01); } else strum(P, v.slice(0, 2), P.S.beats === 6 ? 2 : 4, 2, .26, g, .014); },
  };

  /* ---------- tune and improvisation ---------- */
  const CELLS = [[[0, 1], [1, 1], [2, 1], [3, 3], [6, 2]], [[1, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 1]], [[0, 3], [3, 1], [4, 4]], [[2, 1], [3, 1], [4, 1], [5, 3]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2]], [[0, 2], [3, 1], [4, 1], [5, 3]], [[1, 2], [3, 2], [5, 3]], [[0, 6]], [[4, 1], [5, 1], [6, 1], [7, 1]]];
  function improvise(P, b, n) {
    const J = P.jam; if (b.i % 4 === 0 || !J.c) { J.c = pick(CELLS); J.c2 = pick(CELLS); J.dir = pick([-1, 1]); } if (b.i % 4 === 3 && chance(.5)) return; let p = J.p || 74; // two bars ask, two bars answer
    for (const [e, d] of b.i % 2 ? J.c2 : J.c) { if (e >= n) continue; const c = b.ch[b.ch.length > 1 && e >= n / 2 ? 1 : 0], root = c.r + P.key, on = e % 2 === 0 || d > 1, set = on ? c.t : c.s, ok = m => set.some(i => (m - root - i) % 12 === 0); if (p > 82) J.dir = -1; if (p < 65) J.dir = 1; if (chance(.18)) J.dir *= -1; let q = p + J.dir * (on && chance(.3) ? 3 : 1), g = 0; while (!ok(q) && g++ < 12) q += J.dir; p = q; P.add('lead', P.lead, p, e, Math.min(d, n - e) * .95, on ? .74 : .6, rnd(.004, .016)); } J.p = p;
  }
  function sing(P, b, k) {
    const again = P.seen[k] > 1, S = P.S; for (const { e, d, m } of b.mel) { if (!m) continue; let n = m + P.key + (P.lead === 'glock' ? 12 : 0), v = (e % 4 ? .7 : .8), at = rnd(.002, .014); if (P.skill != null) { const s = P.skill; if (chance(Math.max(0, .2 - s * .032))) n += pick([-1, 1, 2]); at += Math.max(0, rnd(.17 - s * .022)); }
      if (again && d >= 3 && chance(.22)) { P.add('lead', P.lead, n, e, .9, v, at); P.add('lead', P.lead, n + 2, e + .5, .5, v * .7, at); P.add('lead', P.lead, n, e + 1, d - 1.1, v * .85, at); continue; } if (again && d >= 2 && e > 0 && chance(.14)) { P.add('lead', P.lead, n, e - .34, .34, v * .5, at); } P.add('lead', P.lead, n, e, d * .96, v, at); if (S.style === 'disco' && b.full) P.add('comp', 'syn', n - 12, e, d * .5, .22, at); }
  }
  const PARTS = { lead: [.85, .12], comp: [1.15, -.22], bass: [.58, 0], drum: [1.2, .18], pad: [.8, -.05] };
  function piece(key, name, out, opt = {}) {
    const S = opt.S || SONGS[name], c = A.c, P = { key: (S.key || 0) + (opt.key || 0), id: key, name, S, sec: 0, bar: 0, next: c.currentTime + (opt.wait ?? .25), q: [], seen: {}, jam: {}, turn: irnd(0, 1), skill: opt.skill, sp: spot(0, 0, 0, out), part: {}, end: 0 };
    for (const k in PARTS) { const g = c.createGain(); g.gain.value = PARTS[k][0]; let n = g; if (c.createStereoPanner && PARTS[k][1]) { n = c.createStereoPanner(); n.pan.value = PARTS[k][1]; g.connect(n); } n.connect(P.sp.in); P.part[k] = g; }
    P.u = 30 / S.bpm * (opt.slow || 1); P.add = (part, ins, m, e, d, v, late = 0) => { const sw = S.sw || .5, i = Math.floor(e / 2) * 2, f = e - i; P.q.push({ part, ins, m, t: P.next + (i + (f <= 1 ? f * 2 * sw : 2 * sw + (f - 1) * 2 * (1 - sw))) * P.u + late + rnd(.004), d: Math.max(.05, d * P.u), v }); }; return P;
  }
  function writeBar(P) {
    const S = P.S, k = S.form[P.sec], n = S.beats || 8, src = section(S, k === 'B' || k === 'T' ? 'B' : 'A'), lo = k === 'I' ? 4 : 0, i = P.bar + lo;
    if (k === 'E') { const c = src[0].ch[0], v = voicing(P, c); if (P.skill == null || P.skill > 3) { P.add('bass', S.style === 'disco' || S.style === 'pop' ? 'sbass' : S.style === 'solo' ? S.ins : 'bass', low(c.r + P.key), 0, 7, .7); strum(P, v, .1, 7, .3, S.style === 'solo' ? S.ins : S.style === 'bossa' ? 'nylon' : 'ep', .06); } P.add('lead', P.lead, v[v.length - 1] + 12, .8, 6, .5); P.next += n * P.u * 1.4; P.end = P.next; return; }
    if (!P.bar) { P.lead = S.lead[(P.turn + (k === 'S' || k === 'T' ? 1 : k === 'B' ? 0 : Math.floor((P.seen.A || 0) / 2))) % S.lead.length]; if (isWinter() && P.lead === 'vibes' && S.lead.length > 2 && P.turn % 2) P.lead = 'glock'; P.seen[k] = (P.seen[k] || 0) + 1; }
    const nk = P.bar + lo + 1 < 8 ? src[i + 1] : section(S, S.form[P.sec + 1] === 'B' || S.form[P.sec + 1] === 'T' ? 'B' : 'A')[0], b = { ch: src[i].ch, mel: src[i].mel, nx: nk.ch[0], i, full: k !== 'I' && !(k === 'A' && P.sec === 1 && P.turn < 2) };
    STYLE[S.style](P, b); if (k === 'A' || k === 'B') sing(P, b, k); else if (k !== 'I') improvise(P, b, n); if (k === 'B' && S.style !== 'solo' && S.style !== 'calm' && P.seen.B > 1) P.add('pad', P.lead === 'clar' ? 'flute' : 'clar', voicing(P, b.ch[0])[1] + 12, 0, n * .92, .22); // a second voice answers the bridge
    P.next += n * P.u * (P.skill != null ? 1 + Math.max(0, rnd(.12 - P.skill * .015)) : rnd(.998, 1.002)); if (++P.bar + lo >= 8) { P.bar = 0; P.sec++; if (P.sec >= S.form.length) P.sec = 1; }
  }
  /** keeps about a second of music ahead of the clock; drawing new notes is spread over several frames */
  function play(P) {
    const now = A.c.currentTime, t0 = performance.now(); if (P.next < now - .05 && !P.end) { P.next = now + .12; P.q.length = 0; } // the computer was busy: go on, do not catch up
    while (!P.end && P.next < now + 1.3 && P.q.length < 160) { writeBar(P); P.q.sort((a, b) => a.t - b.t); } while (P.q.length && P.q[0].t < now + 1) { const e = P.q.shift(); if (e.t > now + .002) { const s = hit(e.ins, e.m, e.t, e.d, e.v, P.part[e.part]); if (P.kill) P.kill.push(s); } if (performance.now() - t0 > 5) break; }
  }
  const aim = (P, k, p = 0, dull = 0, s = .3) => { const t = A.c.currentTime; if (Math.abs((P.k ?? -1) - k) > .01) { P.sp.g.setTargetAtTime(k, t, s); P.k = k; } if (P.sp.pan && Math.abs((P.p ?? 9) - p) > .02) { P.sp.pan.setTargetAtTime(p, t, s); P.p = p; } if (P.dl !== dull) { P.sp.lp.setTargetAtTime(dull ? 1100 : 15000, t, s); P.dl = dull; } };
  const leave = (P, s = .45) => { P.gone = A.c.currentTime + s * 5; P.sp.g.cancelScheduledValues(A.c.currentTime); P.sp.g.setTargetAtTime(0, A.c.currentTime, s); gone.push(P); };
  const gone = [], keep = {}, last = {}; let cur = null, rest = 0, was = '';
  /** what should be playing right now: [songs, loudness, side, dull] */
  function scene() {
    if (mode === 'title' || !G) return mode === 'cas' ? ['cas', .9] : ['title', 1]; if (mode === 'cas') return ['cas', .9]; if (mode === 'buy' || mode === 'build') return [mode, .8];
    let o = null, bk = .05; for (const s of L.objs) if (s.music && (isA(s, 'stereo') || isCar(s)) && !s.broken && G.t - (s.on || -999) < 300) { const [x, z] = center(s), h = hear(x, z); if (h.k > bk) { bk = h.k; o = h; } } const calm = speed ? 1 : .6; if (o) return ['radio', .95 * Math.min(1, .25 + o.k) * calm, o.p * .6, o.w]; if (solos.size && [...solos.values()].some(s => s.near)) return null;
    if (G.out) { const p = TWTUNE[G.out.pl] || G.out.pl, ins = p === 'park' || roomAt(cam.x, cam.z) > 0; return [p, (p === 'club' || p === 'gym' ? .85 : p === 'library' ? .35 : .55) * calm * (ins ? 1 : .55), 0, ins ? 0 : 1]; }
    { const e = G.event, m = e?.pl?.mu; if (m || e?.k === 'date') return [m || 'date', .6 * calm]; } const h = hour(); return h > 6 && h < 20.5 ? ['day', .5 * calm] : ['night', .5 * calm];
  }
  function tick() {
    const now = A.c.currentTime; for (let i = gone.length - 1; i >= 0; i--) if (now > gone[i].gone) { gone[i].sp.off(); gone.splice(i, 1); }
    const w = A.band ? scene() : null, k = w && w[0]; if (cur && cur.id !== k) { if (cur.S && !cur.end) keep[cur.id] = { name: cur.name, sec: cur.sec, key: cur.key, turn: cur.turn, seen: cur.seen, t: now }; leave(cur, w ? .4 : .8); cur = null; }
    if (!w) { was = ''; return; } const pool = POOL[k];
    if (k !== was) { was = k; rest = pool[1] && keep[k] === undefined ? now + (G && G.t - 480 < 5 ? 5 : 8) : now + .3; }
    if (!cur) { if (now < rest) return; const K = keep[k]; delete keep[k]; const back = K && now - K.t < 240, l = pool[0], n = back ? K.name : l.length > 1 ? pick(l.filter(x => x !== last[k])) : l[0]; cur = piece(k, n, A.mus, { key: !back && last[k] === n ? pick([-3, -2, 2, 3]) : 0 }); if (back) Object.assign(cur, { sec: Math.min(K.sec, SONGS[n].form.length - 2), key: K.key, turn: K.turn, seen: K.seen }); else if (last[k] === n) cur.turn = irnd(1, 3); last[k] = n; }
    aim(cur, w[1] * (cur.S.v || 1), w[2], w[3] ? 1 : 0, cur.k == null ? .05 : .35); play(cur); if (cur.end && now > cur.end + .3) { leave(cur, .3); cur = null; rest = now + (pool[1] ? rnd(pool[1], pool[2]) : rnd(.6, 1.6)); }
  }

  /* ---------- people who play: piano, guitar, drums ---------- */
  const solos = new Map();
  function perform(p, ins) {
    let s = solos.get(p.id); const sk = Math.floor(p.skills?.creativity || 0), now = A.c.currentTime, h = hear(p.x, p.z); if (s && (s.ins !== ins || s.P.end && now > s.P.end)) { stop(p.id); s = null; if (now < (A.last['solo' + p.id] || 0)) return; }
    if (!s) { if (h.k < .03) return; const S = ins === 'drums' ? like(pick(['velvet', 'mango', 'sawdust']), { form: 'AABA' }) : like(sk < 3 ? pick(['buttons', 'ducks']) : pick(['sunday', 'laundry', 'kettle', 'sugars', 'ducks', 'flatpack']), { style: 'solo', ins, lead: [ins], form: sk < 3 ? 'AAE' : sk < 7 ? 'ABAE' : 'ABASTBAE' }); s = { ins, P: piece('solo' + p.id, '', A.wld, { S, skill: sk, slow: 1.45 - sk * .045, wait: .15 }), miss: Math.max(0, .22 - sk * .025) }; s.P.kill = []; solos.set(p.id, s); }
    s.t = now; s.near = h.k > .12; aim(s.P, 1.05 * h.k, h.p, h.w ? 1 : 0, .12); const P = s.P; if (P.kill.length > 90) P.kill.splice(0, 45); if (ins !== 'drums') return play(P);
    const add = P.add; P.add = (part, i, m, e, d, v, l) => { if (part === 'drum' && !chance(s.miss)) add(part, i, m, e, d, v * 1.25, (l || 0) + rnd(s.miss * .25)); }; play(P); P.add = add;
  }
  function stop(id) { const s = solos.get(id); if (!s) return; solos.delete(id); const t = A.c.currentTime; leave(s.P, .05); for (const n of s.P.kill) try { n.s.stop(t + .25); } catch (e) { } A.last['solo' + id] = t + rnd(.8, 2.5); }
  /** whoever has not been heard from since the last look has stopped playing */
  const sweep = () => { for (const [id, s] of solos) if (A.c.currentTime - s.t > .3) stop(id); };
  return { hit, tick, perform, sweep, piece, play, section, aim, state: () => ({ id: cur?.id, name: cur?.name, sec: cur && cur.S.form[cur.sec], solos: solos.size, gone: gone.length }) };
})();
