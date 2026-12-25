/* ============================================================
   Sound, part 1: the mixer and every short sound.
   Everything is synthesised, there are no audio files.
   Sounds are drawn once into small buffers and then played from
   there, which costs far less than keeping oscillators running.
     7-audio   mixer, clicks, coins, chimes, footsteps, tools
     7b-music  instruments, songs, people who play instruments
     7c-voices nonsense speech, laughter, crying
     7d-life   listens to the world: rooms, weather, activities
   ============================================================ */
const A = { c: null, mode: 'live', born: 0, live: 0, sting: 0, last: {}, clicked: 0 };
const SR = 32000, mtof = m => 440 * Math.pow(2, (m - 69) / 12), TAU = Math.PI * 2;

/* ---------- drawing sounds into arrays ---------- */
const Dsp = {
  /** s seconds of f(time, index) */
  fill(s, f, r = SR) { const n = Math.ceil(s * r), d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = f(i / r, i); return d; },
  /** no clicks: a short ramp at both ends */
  ends(d, a = .002, z = .02, r = SR) { const n = d.length, p = Math.min(n, a * r | 0), q = Math.min(n, z * r | 0); for (let i = 0; i < p; i++) d[i] *= i / p; for (let i = 0; i < q; i++) d[n - 1 - i] *= i / q; return d; },
  /** loudest sample becomes v */
  peak(d, v = .9) { let m = 1e-9; for (const x of d) if (x > m) m = x; else if (-x > m) m = -x; m = v / m; for (let i = 0; i < d.length; i++) d[i] *= m; return d; },
  mix(d, e, at = 0, v = 1) { for (let i = 0, j = at | 0; i < e.length && j < d.length; i++, j++) if (j >= 0) d[j] += e[i] * v; return d; },
  noise: (s, r = SR) => Dsp.fill(s, () => Math.random() * 2 - 1, r),
  /** ringing partials: [ratio, loudness, seconds until it has faded] */
  ring(f, s, parts, r = SR) {
    const n = Math.ceil(s * r), d = new Float32Array(n);
    for (const [q, a, dec] of parts) { const w = TAU * f * q / r; if (w > 2.8) continue; const k = 2 * Math.cos(w), e = Math.exp(-6.9 / (dec * r)); let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), v = a; for (let i = 0; i < n && v > 1e-5; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; d[i] += y * v; v *= e; } }
    return d;
  },
  /** filter in place: lp, hp, bp with frequency and resonance; f may be a function of time */
  filt(d, type, f, q = .7, r = SR) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, b1, b2, a1, a2; const fn = typeof f === 'function', set = f => { const w = TAU * Math.min(f, r * .47) / r, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al; if (type === 'lp') { b0 = b2 = (1 - c) / 2 / a0; b1 = (1 - c) / a0; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2 / a0; b1 = -(1 + c) / a0; } else { b0 = al / a0; b1 = 0; b2 = -b0; } a1 = -2 * c / a0; a2 = (1 - al) / a0; };
    set(fn ? f(0) : f); for (let i = 0; i < d.length; i++) { if (fn && !(i & 31)) set(f(i / r)); const x = d[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; } return d;
  },
  env(d, f, r = SR) { for (let i = 0; i < d.length; i++) d[i] *= f(i / r); return d; },
  /** a stretch of noise in a band with a soft start and a decay */
  puff: (s, f, q = 1, a = .004, dec = s / 2, type = 'bp') => Dsp.ends(Dsp.env(Dsp.filt(Dsp.noise(s), type, f, q), t => Math.min(1, t / a) * Math.exp(-t / dec * 2.3)), 0),
  /** the end flows into the beginning, so it can repeat for ever */
  loop(d, x = .4, r = SR) { const n = x * r | 0, m = d.length - n, o = d.slice(0, m); for (let i = 0; i < n; i++) { const k = i / n; o[i] = d[i] * Math.sqrt(k) + d[m + i] * Math.sqrt(1 - k); } return o; },
  /** a sine that slides from f to g */
  sweep(s, f, g, k = 5, r = SR) { let p = 0; return Dsp.fill(s, t => { p += TAU * (g + (f - g) * Math.exp(-t * k)) / r; return Math.sin(p); }, r); },
};
const waves = new Map();
/** the sound called n, drawn by f the first time it is needed; what nobody has heard for longest is forgotten above 50 MB */
function wave(n, f = DRAW[n], r = SR) {
  let b = waves.get(n); if (b) { waves.delete(n); waves.set(n, b); return b; } const d = f(); b = A.c.createBuffer(1, Math.max(1, d.length), r); b.getChannelData(0).set(d); waves.set(n, b); A.born += b.length;
  while (A.born > 13e6 && waves.size > 1) { const [k, old] = waves.entries().next().value; waves.delete(k); A.born -= old.length; } return b;
}

/* ---------- the mixer ----------
   music -> duck -+                 (duck: the band steps back for voices and chimes)
   events, world, voices, ambience -+-> glue -> master -> safety -> speakers
                  +-> a little shared room                                   */
function audioStart() {
  if (A.c) { if (A.c.state !== 'running' && A.c.state !== 'closed' && !document.hidden) A.c.resume().catch(() => { }); return; }
  try { A.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const c = A.c, g = (v, ...to) => { const n = c.createGain(); n.gain.value = v; to.forEach(t => n.connect(t)); return n; };
  const safe = c.createWaveShaper(), cu = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const x = i / 2048 - 1, a = Math.abs(x); cu[i] = Math.sign(x) * (a < .7 ? a : .7 + .25 * Math.tanh((a - .7) / .25)); } safe.curve = cu; safe.connect(c.destination); A.master = g(1, safe); // the music of the little films joins here
  const glue = c.createDynamicsCompressor(); glue.threshold.value = -16; glue.knee.value = 14; glue.ratio.value = 4; glue.attack.value = .004; glue.release.value = .16; glue.connect(A.master);
  const pre = g(.86, glue), room = c.createConvolver(), ir = c.createBuffer(2, c.sampleRate * .8 | 0, c.sampleRate); // the room gets darker as it fades
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < d.length; i++) { const t = i / c.sampleRate; y += (Math.random() * 2 - 1 - y) * (.12 + .5 * Math.exp(-t * 5)); d[i] = t < .008 ? 0 : y * Math.exp(-t * 6.5) * Math.min(1, (.8 - t) * 12); } } room.buffer = ir; room.connect(g(.5, pre));
  A.rev = room; A.duck = g(1, pre, g(.32, room)); A.mus = g(0, A.duck); A.snd = g(0, pre, g(.16, room)); A.wet = g(0, room); // wet: only the room, for ghosts
  A.fx = g(1, A.snd); A.wld = g(1, A.snd); A.vox = g(1, A.snd); A.amb = g(1, A.snd); A.sfx = A.fx; A.void = g(0, c.destination);
  c.onstatechange = () => { if (c.state !== 'running' && !document.hidden) A.need = 1; }; volumes(1);
}
/** the sliders; ears are not linear, so neither are they */
function volumes(now) { if (!A.c) return; const o = G?.opts || window.prefs || {}, s = Math.pow(o.sound ?? .7, 1.7) * 1.8, m = Math.pow(o.music ?? .5, 1.7) * 1.3, t = A.c.currentTime; A.on = s > 0; A.band = m > 0; for (const [n, v] of [[A.snd, s], [A.wet, s], [A.mus, m]]) now ? n.gain.setValueAtTime(v, t) : n.gain.setTargetAtTime(v, t, .03); }
const hearing = () => A.c && A.c.state === 'running' && A.on;
/* browsers keep quiet until the first click, phones cut the sound for calls, and a hidden tab should be silent */
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (!A.c || A.c.state !== 'running') audioStart(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => {
  const c = A.c; if (!c) return; clearTimeout(A.nap); const t = c.currentTime, g = A.master.gain; g.cancelScheduledValues(t);
  if (document.hidden) { g.setTargetAtTime(0, t, .05); A.nap = setTimeout(() => document.hidden && c.state === 'running' && c.suspend().catch(() => { }), 300); } else { if (c.state !== 'running') c.resume().catch(() => { }); g.setTargetAtTime(1, t, .12); }
});

/* ---------- playing ---------- */
/** plays a buffer; o: t start, v loudness, r speed, d length, a attack, z release, out target, loop, at offset */
function emit(b, o = {}) {
  const c = A.c, s = c.createBufferSource(), g = c.createGain(), t = o.t ?? c.currentTime + .005, v = o.v ?? 1; s.buffer = b; if (o.r && o.r !== 1) s.playbackRate.value = o.r; if (o.loop) s.loop = true;
  if (o.a) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + o.a); } else g.gain.setValueAtTime(v, t);
  s.connect(g); g.connect(o.out || A.fx); s.start(t, o.at || 0); if (o.d) { g.gain.setTargetAtTime(0, t + o.d, (o.z || .06) / 2); s.stop(t + o.d + (o.z || .06) * 3); } A.live++; s.onended = () => { A.live--; g.disconnect(); }; return { s, g };
}
/** where is x,z for somebody looking through the camera? k loudness, p left and right, w is there a wall between */
function hear(x, vz) {
  const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), z = wzOf(vz), dx = x - cam.x, dz = z - cam.z, h = Math.cos(cam.pitch) * cam.dist, d = Math.hypot(dx - s * h, Math.sin(cam.pitch) * cam.dist + eyeY - wyOf(vz), dz - c * h), side = dx * c - dz * s;
  const k = Math.pow(Math.min(1, 9 / d), 1.5), w = d < 60 && roomAt(x, vz) !== roomAt(cam.x, cam.z + seen * STOREY); return { k: k * (lvl(vz) !== seen ? .45 : w ? .72 : 1), p: clamp(side / (3 + d * .55), -.85, .85), w };
}
/** a place to play into: loudness, side and, behind a wall, a duller tone */
function spot(k, p = 0, dull = 0, out = A.wld) {
  const c = A.c, g = c.createGain(); g.gain.value = k; let n = g, pan = null, lp = null; if (dull !== null) { lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = dull ? 1500 : 15000; n.connect(lp); n = lp; }
  if (c.createStereoPanner) { pan = c.createStereoPanner(); pan.pan.value = p; n.connect(pan); n = pan; } n.connect(out); return { in: g, g: g.gain, pan: pan?.pan, lp: lp?.frequency, off: () => n.disconnect() };
}
/** a tone and a hiss without a buffer, for simple things */
function tone(f, t, d, v = .2, type = 'sine', out = A.fx, slide) { const c = A.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); g.gain.linearRampToValueAtTime(0, t + d + .015); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); A.live++; o.onended = () => { A.live--; g.disconnect(); }; }
/** the band steps back for s seconds */
function duck(s, v = .45) { const t = A.c.currentTime, g = A.duck.gain; if (t + s < (A.ducked || 0) && v >= A.duckv) return; A.ducked = t + s; A.duckv = v; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .05); g.setTargetAtTime(1, t + s, .35); }

/* ---------- short sounds ---------- */
const D = Dsp, few = (n, k, f) => wave(n + irnd(0, k - 1), f), knock = (f, s, a = 1) => D.ring(f, s, [[1, a, s * .9], [2.7, a * .4, s * .4], [5.2, a * .2, s * .2]]);
const metal = (f, s) => D.ring(f, s, [[1, .6, s], [2.32, .5, s * .8], [3.71, .35, s * .5], [5.93, .2, s * .3]]);
/* drawings that several sounds share */
const DRAW = {
  click: () => D.ends(D.mix(knock(760, .07), D.puff(.012, 2600, 1, .001, .008), 0, .5)),
  pop: () => D.ends(D.env(D.sweep(.11, 300, 820, 34), t => Math.exp(-t * 26)), .003),
  drawer: () => D.ends(D.mix(D.puff(.2, 1500, .8, .05, .12), knock(170, .1), .11 * SR, .8)),
  paper0: () => paper(.22),
  tick: () => D.ends(D.mix(knock(1750, .03), D.puff(.012, 3100, 2, .001, .008), 0, .5)),
  ratch: () => D.ends(D.mix(knock(520, .05), knock(690, .05), .045 * SR)),
  spook: () => { let p = 0; return D.ends(D.env(D.fill(2.2, t => { p += TAU * (430 + 210 * Math.sin(t * 1.9) + 9 * Math.sin(t * 34)) / SR; return Math.sin(p) + .12 * Math.sin(3 * p); }), t => Math.sin(t / 2.2 * Math.PI)), .01, .1); },
};
/** notes on an instrument of the band: [midi, when, how long, loudness] */
const tune = (ins, l, t, v, o) => { for (const [m, at, d = .3, w = 1] of l) Band.hit(ins, m, t + at, d, v * w, o); };
/* Each entry: (time, target, loudness, extra). Cheerful things are in C major and bad news in C minor, so that two at once still agree. */
const FX = {
  // the interface: short, soft and wooden
  click: (t, o) => emit(wave('click'), { t, v: .13, out: o, r: rnd(.98, 1.03) }),
  tab: (t, o) => emit(wave('click'), { t, v: .1, out: o, r: 1.33 }), back: (t, o) => emit(wave('click'), { t, v: .12, out: o, r: .74 }), hover: (t, o) => emit(wave('click'), { t, v: .035, out: o, r: 1.8 }),
  pop: (t, o) => emit(wave('pop'), { t, v: .17, out: o }),
  choose: (t, o) => { emit(wave('pop'), { t, v: .14, out: o, r: 1.4 }); tune('marimba', [[79, .03, .2]], t, .16, o); },
  select: (t, o) => tune('vibes', [[76, 0, .2], [83, .06, .3]], t, .09, o),
  faster: (t, o, k, x) => tune('marimba', [[67, 0], [71, .06], [74, .12], [79, .18]].slice(0, 1 + (x || 1)), t, .2, o), halt: (t, o) => tune('marimba', [[67, 0], [60, .09]], t, .2, o),
  open1: (t, o) => { FX.whoosh(t, o); tune('nylon', [[60, .02, 1], [67, .05, 1], [71, .08, 1], [76, .11, 1.2]], t, .17, o); }, whoosh: (t, o) => emit(wave('whoosh', () => D.ends(D.env(D.filt(D.noise(.32), 'bp', t => 500 + 5200 * t, 1.1), t => Math.sin(Math.min(1, t / .32) * Math.PI) ** 2))), { t, v: .13, out: o }),
  popup: (t, o) => tune('vibes', [[72, 0, .5], [79, .09, .8]], t, .15, o),
  deny: (t, o) => tune('marimba', [[51, 0, .1], [50, .1, .16]], t, .3, o),
  toast: (t, o) => tune('marimba', [[84, 0, .12]], t, .07, o),
  save: (t, o) => { emit(wave('click'), { t, v: .16, out: o, r: .9 }); tune('ep', [[72, .05, .25], [79, .16, .5]], t, .13, o); },
  // money
  coins: (t, o, k = 1) => { for (let i = 0; i < 4; i++) emit(few('coin', 3, () => D.ends(metal(rnd(1900, 2500), .16))), { t: t + i * rnd(.035, .06), v: .06 * k, out: o, r: rnd(.95, 1.1) }); },
  cash: (t, o) => { emit(wave('drawer'), { t, v: .13, out: o }); tune('glock', [[84, .07, .3], [88, .13, .6]], t, .13, o); FX.coins(t + .1, o); },
  buy: (t, o) => { emit(wave('drawer'), { t, v: .16, out: o }); tune('glock', [[79, .05, .2], [84, .11, .5]], t, .14, o); FX.coins(t + .09, o, .7); }, spend: (t, o) => FX.coins(t, o, .8),
  sell: (t, o) => { emit(wave('drawer'), { t, v: .15, out: o }); tune('glock', [[88, .05, .2], [84, .11, .2], [79, .17, .4]], t, .13, o); },
  // building
  place: (t, o) => { emit(few('thud', 3, () => D.ends(D.mix(D.mix(D.env(D.sweep(.2, 170, 68, 22), t => Math.exp(-t * 20)), knock(rnd(230, 290), .09), 0, .35), D.puff(.06, 700, .7, .002, .04), 0, .7))), { t, v: .27, out: o }); },
  hammer: (t, o) => { for (const at of [0, .13]) emit(few('nail', 2, () => D.ends(D.mix(knock(rnd(400, 470), .08), D.puff(.03, 2300, 1.4, .001, .02), 0, .6))), { t: t + at, v: .2, out: o, r: at ? 1.06 : 1 }); FX.place(t + .27, o); },
  raze: (t, o) => { FX.place(t, o); emit(wave('crumble', () => { const d = new Float32Array(.55 * SR); for (let i = 0; i < 16; i++) D.mix(d, D.puff(.09, rnd(350, 1700), 1.4, .002, .06), Math.pow(rnd(), 1.4) * .45 * SR, rnd(.3, 1)); return D.ends(d); }), { t: t + .02, v: .28, out: o }); },
  rotate: (t, o, k) => emit(wave('ratch'), { t, v: .16 * k, out: o }),
  // wants, skills and other milestones: chimes that wait for each other
  want: (t, o) => { tune('glock', [[79, 0, .3], [84, .07, .3], [88, .14, .3], [91, .21, .9]], t, .17, o); tune('vibes', [[60, 0, .9], [64, .07, .9], [72, .21, 1.1]], t, .16, o); FX.sparkle(t + .2, o); return .8; },
  sweets: (t, o) => { FX.rustle(t, o, .8); tune('glock', [[88, .1, .15], [93, .17, .15], [91, .26, .35]], t, .09, o); },
  sparkle: (t, o) => { for (let i = 0; i < 7; i++) tune('glock', [[pick([91, 93, 96, 98, 100, 103]), i * .055 + rnd(.02), .3, 1 - i * .11]], t, .045, o); },
  skill: (t, o) => { tune('marimba', [[60, 0], [64, .07], [67, .14], [71, .21], [72, .28], [76, .35]], t, .27, o); tune('vibes', [[72, .42, 1], [76, .42, 1], [79, .42, 1]], t, .13, o); return 1; },
  fanfare: (t, o) => { tune('brass', [[67, 0, .12], [67, .14, .12], [72, .28, .5], [76, .28, .5], [79, .28, .55]], t, .13, o); tune('glock', [[84, .28, .6], [91, .42, .8]], t, .1, o); return 1; },
  promo: (t, o) => { tune('snare', [[60, 0, .1, .5], [60, .07, .1, .6], [60, .14, .1, .8]], t, .16, o); tune('brass', [[60, .21, .14], [64, .21, .14], [67, .21, .14], [65, .39, .14], [69, .39, .14], [72, .39, .14], [67, .57, .8], [72, .57, .8], [76, .57, .8], [79, .57, .85]], t, .12, o); tune('bass', [[36, .21, .2], [41, .39, .2], [36, .57, .8]], t, .22, o); tune('ride', [[60, .57, 1]], t, .12, o); FX.sparkle(t + .75, o); return 1.6; },
  goal: (t, o) => { tune('vibes', [[60, 0], [67, .1], [72, .2], [74, .3], [79, .4, 1.2], [76, .4, 1.2]], t, .19, o); tune('brass', [[60, .4, .6], [64, .4, .6], [67, .4, .6]], t, .08, o); FX.sparkle(t + .5, o); return 1.3; },
  life: (t, o) => { for (let i = 0; i < 15; i++) tune('nylon', [[[48, 52, 55, 59, 60, 64, 67, 71, 72, 76, 79, 83, 84, 88, 91][i], i * .045, 1.4]], t, .15, o); tune('brass', [[55, .7, .2], [60, .7, .2], [64, .7, .2], [57, .95, .2], [60, .95, .2], [65, .95, .2], [59, 1.2, .2], [62, 1.2, .2], [67, 1.2, .2], [60, 1.45, 1.3], [64, 1.45, 1.3], [67, 1.45, 1.3], [72, 1.45, 1.35]], t, .1, o); tune('glock', [[79, .7], [81, .95], [83, 1.2], [84, 1.45, 1], [88, 1.6, 1], [91, 1.75, 1.2]], t, .12, o); tune('bass', [[48, .7, .2], [41, .95, .2], [43, 1.2, .2], [36, 1.45, 1.2]], t, .22, o); return 2.7; },
  baby: (t, o) => { tune('glock', [[76, 0], [79, .22], [84, .44, .6], [83, .88], [79, 1.1], [81, 1.32, .5], [79, 1.76, 1.2]], t, .15, o); tune('vibes', [[60, 0, .6], [64, .22, .6], [59, .88, .6], [62, 1.1, .6], [60, 1.76, 1], [64, 1.76, 1]], t, .13, o); return 2.4; },
  wedding: (t, o) => { for (const [m, at] of [[72, 0], [71, .32], [67, .64], [69, .96], [64, 1.28], [67, 1.6], [60, 1.92]]) emit(wave('peal' + m, () => D.ends(D.ring(mtof(m), 2.4, [[.5, .4, 2.4], [1, .7, 2], [1.19, .35, 1.5], [1.5, .25, 1.2], [2, .4, 1], [2.67, .2, .6], [4, .1, .4]]), .003)), { t: t + at, v: .13, out: o }); tune('brass', [[60, 1.92, 1], [64, 1.92, 1], [67, 1.92, 1]], t, .07, o); return 2.9; },
  party: (t, o) => { emit(wave('blower', () => { let p = 0; return D.ends(D.env(D.filt(D.fill(.55, t => { p += (290 + 130 * Math.min(1, t * 6) + 9 * Math.sin(t * 160)) / SR; return (p % 1) * 2 - 1; }), 'bp', 1200, 1.2), t => Math.min(1, t * 30) * (t < .42 ? 1 : Math.exp(-(t - .42) * 30))), .004); }), { t, v: .1, out: o }); tune('marimba', [[72, .3], [76, .4], [79, .5], [84, .6, .4]], t, .25, o); tune('shaker', [[60, .3], [60, .4], [60, .5], [60, .6]], t, .15, o); return 1; },
  birthday: (t, o) => { tune('marimba', [[67, 0], [67, .16], [72, .32], [76, .48], [74, .64], [72, .8], [77, .96], [76, 1.12], [74, 1.28], [72, 1.44, .4]], t, .28, o); tune('nylon', [[48, 0, .3], [55, .32, .3], [52, .64, .3], [53, .96, .3], [55, 1.28, .3], [48, 1.44, .8], [64, 1.44, .8], [67, 1.44, .8]], t, .22, o); tune('clap', [[60, .32], [60, .64], [60, .96], [60, 1.28], [60, 1.44]], t, .14, o); tune('glock', [[84, 1.44, .8], [91, 1.52, 1]], t, .1, o); return 1.9; },
  kiss1: (t, o) => { for (let i = 0; i < 10; i++) tune('nylon', [[[60, 64, 67, 71, 74, 76, 79, 83, 86, 88][i], i * .05, 1.3]], t, .13, o); return .9; },
  // bad news
  bad: (t, o) => { tune('clar', [[58, 0, .15], [55, .17, .15], [51, .34, .4]], t, .2, o); tune('bass', [[36, .34, .5]], t, .22, o); return .7; },
  fear: (t, o) => { tune('clar', [[63, 0, .16], [62, .16, .16], [61, .32, .16], [60, .48, .7]], t, .17, o); tune('clar', [[54, .48, .7], [51, .48, .7]], t, .12, o); tune('kick', [[60, .48, .4], [60, .72, .4]], t, .22, o); return 1.1; },
  warn: (t, o) => { tune('ep', [[63, 0, .2], [60, .14, .4]], t, .17, o); return .4; },
  sad: (t, o) => { tune('clar', [[75, 0, .5], [74, .55, .25], [72, .85, .5], [67, 1.4, 1.2]], t, .15, o); tune('ep', [[48, 0, 1.3], [55, 0, 1.3], [63, 0, 1.3], [44, 1.4, 1.8], [51, 1.4, 1.8], [60, 1.4, 1.8]], t, .13, o); return 2.6; },
  heart: (t, o) => { tune('ep', [[75, 0, .3], [72, .14, .3], [68, .28, .3], [63, .42, .9], [56, .42, .9]], t, .16, o); return 1; },
  fired: (t, o) => { tune('brass', [[58, 0, .22], [57, .26, .22], [56, .52, .22], [55, .78, .7], [51, .78, .7], [48, .78, .7]], t, .2, o); return 1.4; },
  ghost: (t, o) => { emit(wave('spook'), { t, v: .06, out: o }); tune('vibes', [[48, 0, 2], [54, .5, 1.6]], t, .14, o); return 2; },
  // post, door, telephone, kitchen
  mail: (t, o) => { emit(wave('paper0'), { t, v: .2, out: o }); emit(wave('thud0', () => D.ends(knock(150, .1))), { t: t + .16, v: .14, out: o }); tune('vibes', [[67, .22, .3], [72, .34, .5]], t, .14, o); return .6; },
  paid: (t, o) => { emit(wave('paper0'), { t, v: .16, out: o }); FX.place(t + .16, o); tune('glock', [[84, .3, .4]], t, .1, o); return .5; },
  grade: (t, o) => { tune('marimba', [[72, 0], [76, .09], [79, .18], [84, .27, .4]], t, .24, o); return .6; },
  parcel: (t, o) => { FX.place(t, o); FX.place(t + .17, o); tune('marimba', [[67, .3], [72, .38]], t, .18, o); return .5; },
  fixed: (t, o) => { emit(wave('ratch'), { t, v: .18, out: o }); tune('glock', [[79, .14, .2], [86, .22, .5]], t, .11, o); return .4; },
  broke: (t, o) => { emit(wave('boing', () => { let p = 0; return D.ends(D.env(D.fill(.5, t => { p += TAU * (170 + 60 * Math.sin(t * 95) * Math.exp(-t * 5) + 90 * t) / SR; return Math.sin(p) + .4 * Math.sin(2 * p) + .2 * Math.sin(3.02 * p); }), t => Math.exp(-t * 7))); }), { t, v: .15, out: o }); emit(wave('clat', () => { const d = new Float32Array(.4 * SR); for (let i = 0; i < 7; i++) D.mix(d, metal(rnd(700, 2200), .12), i * i * .007 * SR, .5); return D.ends(d); }), { t: t + .08, v: .1, out: o }); return .5; },
  boom: (t, o) => { emit(wave('boom', () => D.ends(D.mix(D.env(D.sweep(.9, 130, 38, 9), t => Math.exp(-t * 5)), D.puff(.7, 520, .5, .004, .5), 0, 1.6))), { t, v: .3, out: o }); return .5; },
  zap: (t, o) => emit(wave('zap', () => D.ends(D.env(D.filt(D.fill(.35, t => (Math.sin(TAU * 100 * t) > .2 ? 1 : -1) * rnd(.3, 1)), 'bp', 1900, .8), t => (Math.sin(t * 73) > -.3 ? 1 : .1) * Math.exp(-t * 6)))), { t, v: .22, out: o }),
  bell: (t, o) => { for (const [m, at] of [[76, 0], [72, .42]]) emit(wave('chime' + m, () => D.ends(D.ring(mtof(m), 1.7, [[1, .7, 1.7], [2, .22, 1.1], [2.76, .2, .8], [5.4, .08, .3], [.5, .2, 1.4]]), .003)), { t: t + at, v: .22, out: o }); duck(1.4, .6); },
  dinner: (t, o) => { for (let i = 0; i < 5; i++) emit(wave('tri', () => D.ends(D.ring(1750, .5, [[1, .5, .5], [2.41, .4, .4], [4.1, .15, .2]]))), { t: t + i * .1, v: .13 - i * .012, out: o, r: i % 2 ? 1 : 1.01 }); tune('marimba', [[67, .5], [72, .6]], t, .17, o); return .7; },
  ring: (t, o, k) => { const n = [[770, 1209], [697, 1336], [852, 1477], [770, 1336], [941, 1209]]; for (let i = 0; i < 5; i++) for (const f of n[(i * 3 + 1) % 5]) tone(f, t + i * .1, .07, .035 * k, 'sine', o); for (const r of [.75, 1.9]) emit(wave('purrr', () => D.ends(D.env(D.fill(.6, t => Math.sin(TAU * 440 * t) + Math.sin(TAU * 484 * t)), t => .5 + .5 * Math.sin(t * TAU * 20)), .01, .02)), { t: t + r, v: .06 * k, out: o }); },
  horn: (t, o) => { for (const at of [0, .2]) emit(wave('horn', () => D.ends(D.filt(D.fill(.17, t => [1, 2, 3, 4, 5].reduce((s, h) => s + (Math.sin(TAU * 392 * h * t) + Math.sin(TAU * 494 * h * t)) / h, 0)), 'lp', 2200), .008, .03)), { t: t + at, v: .06, out: o }); },
  // emergencies: loud enough to notice, never shrill
  alarm: (t, o) => { for (let i = 0; i < 9; i++) emit(wave('firebell', () => D.ends(D.ring(820, .3, [[1, .6, .3], [2.2, .5, .25], [2.95, .35, .2], [4.2, .2, .1]]))), { t: t + i * .115, v: .26, out: o, r: i % 2 ? 1 : 1.015 }); tune('brass', [[51, 0, .3], [57, 0, .3], [51, .55, .5], [57, .55, .5]], t, .09, o); duck(1.6, .3); return 1.3; },
  siren: (t, o) => siren('fire', t, o), police: (t, o) => siren('police', t, o),
  burglar: (t, o) => { tune('bass', [[40, 0, .2], [41, .22, .2], [40, .44, .2], [46, .66, .7]], t, .26, o); tune('clar', [[64, .66, .8], [70, .66, .8]], t, .15, o); for (let i = 0; i < 6; i++) { tone(950, t + .9 + i * .3, .13, .05, 'triangle', o); tone(712, t + 1.05 + i * .3, .13, .05, 'triangle', o); } duck(2.6, .25); return 2.2; },
  // around the house
  open: (t, o, k) => emit(wave('fridge', () => { const d = D.env(D.filt(D.noise(.5), 'lp', 420), t => Math.exp(-t * 9)); D.mix(d, knock(130, .12), 0, .7); for (let i = 0; i < 4; i++) D.mix(d, D.ring(rnd(1500, 2300), .1, [[1, .3, .1], [2.6, .2, .06]]), (.16 + i * .07) * SR, .28); return D.ends(d); }), { t, v: .3 * k, out: o }),
  flush: (t, o, k) => emit(wave('flush', () => { const d = D.filt(D.noise(3.4), 'bp', t => t < 1.6 ? 620 + 520 * Math.sin(t * 1.6) : 900 - 160 * t, .6), g = D.fill(3.4, t => Math.sin(TAU * (210 - 32 * t) * t) * (.4 + .6 * Math.sin(t * 41)) * Math.exp(-((t - 2.1) ** 2) * 6)); D.mix(D.env(d, t => Math.min(1, t * 6) * (t < 1.7 ? 1 : Math.exp(-(t - 1.7) * 2.2))), g, 0, .28); return D.ends(D.mix(d, knock(240, .08), 0, .6), .002, .3); }), { t, v: .3 * k, out: o }),
  water: (t, o, k) => emit(wave('tap', () => D.ends(D.mix(D.puff(.05, 900, 2, .002, .03), D.ends(D.env(D.filt(D.noise(.7), 'bp', 1300, .5), t => Math.min(1, t * 5) * Math.exp(-t * 2)), .01, .2), .03 * SR, 1.3))), { t, v: .4 * k, out: o }),
  splash: (t, o, k) => { emit(few('splash', 2, () => { const d = D.puff(.6, 950, .6, .008, .35); for (let i = 0; i < 9; i++) D.mix(d, drop(rnd(420, 1200)), rnd(.05, .4) * SR, .35); return D.ends(d); }), { t, v: .3 * k, out: o }); },
  sizzle: (t, o, k) => emit(wave('whoof', () => D.ends(D.env(D.filt(D.noise(.7), 'bp', t => 300 + 3200 * t, .6), t => Math.min(1, t * 14) * Math.exp(-t * 4)), .002, .1)), { t, v: .2 * k, out: o }),
  step: (t, o, k, x) => emit(few('step' + x, 4, () => footstep(x)), { t, v: .24 * k, out: o, r: rnd(.93, 1.08) }),
  dooropen: (t, o, k) => emit(few('dopen', 2, () => D.ends(D.mix(D.mix(knock(rnd(1200, 1500), .03), D.puff(.03, 2400, 2, .001, .02), .03 * SR, .4), creak(.26, rnd(290, 360)), .05 * SR, .16))), { t, v: .22 * k, out: o }),
  doorshut: (t, o, k) => emit(few('dshut', 2, () => D.ends(D.mix(D.mix(D.env(D.sweep(.2, 140, 70, 20), t => Math.exp(-t * 22)), D.puff(.08, 480, .8, .002, .05), 0, .8), knock(1350, .03), .045 * SR, .3))), { t, v: .34 * k, out: o }),
  // between people
  like: (t, o, k) => tune('vibes', [[76, 0, .25], [79, .08, .25], [83, .16, .6]], t, .19 * k, o), no: (t, o, k) => tune('clar', [[62, 0, .12], [57, .13, .22]], t, .2 * k, o), huff: (t, o, k) => { tune('clar', [[54, 0, .1], [53, .11, .1], [54, .22, .1], [53, .33, .2]], t, .22 * k, o); FX.punch(t, o, k * .5); },
  moan: (t, o, k) => emit(wave('spook'), { t, v: .07 * k, out: o, r: rnd(.7, .95) }), thud: (t, o) => { FX.place(t, o); FX.sit(t + .06, o, 1.3); },
  // coming and going
  arrive: (t, o) => { tune('nylon', [[60, 0, .9], [67, .09, .9], [72, .18, .9], [74, .27, .9], [79, .36, 1.4]], t, .27, o); return .9; }, home: (t, o) => { tune('vibes', [[79, 0, .3], [76, .13, .3], [72, .26, 1]], t, .17, o); tune('nylon', [[48, .26, 1.2], [55, .26, 1.2]], t, .18, o); return .8; },
  blip: (t, o, k) => { const n = pick([[72, 79], [76, 83], [84, 72], [79, 79], [67, 64]]); n.forEach((m, i) => emit(wave('blip', () => D.ends(D.filt(D.fill(.07, t => Math.sin(TAU * 440 * t) > 0 ? .5 : -.5), 'lp', 2400), .002, .02)), { t: t + i * .075, v: .09 * k, out: o, r: mtof(m) / 440 })); },
  sit: (t, o, k) => emit(few('sit', 2, () => D.ends(D.mix(D.puff(.24, 330, .6, .03, .16), creak(.12, 210), .05 * SR, .1), .004)), { t, v: .5 * k, out: o }),
  key: (t, o, k) => emit(few('key', 5, () => D.ends(D.mix(knock(rnd(900, 1500), .025), D.puff(.02, rnd(2200, 3600), 1.6, .001, .012), 0, .8))), { t, v: .15 * k, out: o, r: rnd(.9, 1.1) }),
  page: (t, o, k) => emit(few('page', 3, () => paper(rnd(.28, .4))), { t, v: .15 * k, out: o }),
  chop: (t, o, k) => emit(few('chop', 3, () => D.ends(D.mix(knock(rnd(300, 380), .07), D.puff(.025, 1900, 1, .001, .015), 0, .6))), { t, v: .2 * k, out: o, r: rnd(.95, 1.06) }),
  stir: (t, o, k) => { for (let i = 0; i < 3; i++) emit(few('stir', 3, () => D.ends(metal(rnd(950, 1300), .11))), { t: t + i * rnd(.16, .22), v: .09 * k, out: o, r: rnd(.95, 1.05) }); },
  clink: (t, o, k) => emit(few('clink', 4, () => D.ends(D.ring(rnd(1700, 2500), .2, [[1, .5, .2], [2.63, .3, .12], [4.2, .1, .06]]))), { t, v: .1 * k, out: o, r: rnd(.95, 1.06) }),
  munch: (t, o, k) => { for (let i = 0; i < 3; i++) emit(few('munch', 4, () => D.puff(.08, rnd(650, 1100), 1.6, .012, .05)), { t: t + i * rnd(.19, .24), v: .3 * k, out: o, r: rnd(.9, 1.1) }); },
  gulp: (t, o, k) => { for (let i = 0; i < 2; i++) emit(wave('gulp', () => D.ends(D.env(D.sweep(.12, 210, 420, 14), t => Math.sin(t / .12 * Math.PI)))), { t: t + i * .28, v: .1 * k, out: o, r: 1 - i * .08 }); },
  ice: (t, o, k) => { for (let i = 0; i < 3; i++) emit(few('ice', 3, () => D.ends(D.mix(D.puff(.05, 2700, 1.2, .002, .035), D.ring(rnd(1900, 2700), .06, [[1, .4, .06]]), 0, .5))), { t: t + i * .12, v: .1 * k, out: o }); },
  brush: (t, o, k) => emit(few('brush', 3, () => D.ends(D.env(D.filt(D.noise(.34), 'bp', rnd(1500, 2200), .9), t => Math.sin(t / .34 * Math.PI) ** 1.5), .01)), { t, v: .07 * k, out: o }),
  scrub: (t, o, k) => { for (let i = 0; i < 2; i++) emit(few('scrub', 3, () => D.ends(D.env(D.filt(D.noise(.16), 'bp', rnd(1300, 1900), 1.1), t => Math.sin(t / .16 * Math.PI)), .004)), { t: t + i * .19, v: .11 * k, out: o, r: i ? 1.1 : 1 }); },
  sweep: (t, o, k) => emit(few('swp', 2, () => D.ends(D.env(D.filt(D.noise(.5), 'bp', t => 1100 + 1800 * t, .7), t => Math.sin(t / .5 * Math.PI) ** 2), .01)), { t, v: .16 * k, out: o }),
  wrench: (t, o, k) => { if (chance(.5)) for (let i = 0; i < 6; i++) emit(wave('tick'), { t: t + i * .055, v: .1 * k, out: o }); else emit(few('clang', 2, () => D.ends(metal(rnd(620, 820), .22))), { t, v: .13 * k, out: o }); },
  spark: (t, o, k) => emit(few('spark', 2, () => D.ends(D.env(D.filt(D.fill(.2, t => rnd(-1, 1) * (rnd() < .22 ? 1 : .08)), 'bp', 2700, .7), t => Math.exp(-t * 11)))), { t, v: .17 * k, out: o }),
  drip: (t, o, k) => emit(few('drip', 3, () => drop(rnd(700, 1150))), { t, v: .11 * k, out: o }),
  toy: (t, o, k) => { const n = irnd(0, 2); if (n === 0) emit(few('squeak', 2, () => { let p = 0; const f = rnd(700, 850); return D.ends(D.env(D.fill(.22, t => { p += TAU * (f + 420 * Math.sin(t * 14)) / SR; return Math.sin(p) + .3 * Math.sin(2 * p); }), t => Math.sin(t / .22 * Math.PI)), .004); }), { t, v: .05 * k, out: o }); else if (n === 1) tune('glock', [[pick([72, 74, 76, 79]), 0, .2], [pick([79, 81, 84]), .14, .3]], t, .06 * k, o); else FX.chop(t, o, k * .7); },
  dig: (t, o, k) => emit(few('dig', 3, () => D.ends(D.mix(D.puff(.22, 820, .6, .02, .13), D.puff(.07, 260, .9, .004, .05), .1 * SR, .8))), { t, v: .22 * k, out: o }),
  rustle: (t, o, k) => emit(few('rust', 3, () => D.ends(D.env(D.filt(D.fill(.35, () => rnd(-1, 1) * (rnd() < .12 ? 1 : .12)), 'bp', 2300, .6), t => Math.sin(t / .35 * Math.PI)), .004)), { t, v: .17 * k, out: o }),
  punch: (t, o, k) => emit(few('punch', 3, () => D.ends(D.mix(D.env(D.sweep(.18, 190, 72, 26), t => Math.exp(-t * 24)), D.puff(.05, 1000, .8, .001, .03), 0, 1))), { t, v: .34 * k, out: o, r: rnd(.92, 1.08) }),
  pillow: (t, o, k) => emit(few('pillow', 3, () => D.puff(.2, 420, .6, .008, .12)), { t, v: .4 * k, out: o, r: rnd(.9, 1.15) }),
  creak: (t, o, k) => emit(few('swg', 3, () => creak(.42, rnd(420, 560))), { t, v: .035 * k, out: o }),
  chess: (t, o, k) => emit(few('piece', 2, () => D.ends(D.mix(knock(620, .06), knock(810, .05), .02 * SR, .4))), { t, v: .16 * k, out: o }),
  smack: (t, o, k) => emit(few('smack', 2, () => D.ends(D.mix(D.env(D.sweep(.09, 500, 1500, 20), t => Math.sin(t / .09 * Math.PI) ** 2), D.puff(.03, 1800, 1.4, .001, .02), .062 * SR, .9))), { t, v: .16 * k, out: o }),
  purr: (t, o, k) => emit(wave('purr', () => D.ends(D.env(D.filt(D.noise(4.2), 'lp', 380, .9), t => (.3 + .7 * Math.max(0, Math.sin(TAU * 25 * t))) * (.55 + .45 * Math.sin(TAU * .7 * t))), .2, .5)), { t, v: .55 * k, out: o }),
  meow: (t, o, k) => emit(few('meow', 3, () => { let p = 0; const s = rnd(.45, .7), f = rnd(560, 680); const d = D.fill(s, t => { const u = t / s; p += (f * (1 + .38 * Math.sin(u * 2.6)) + 5 * Math.sin(t * 40)) / SR; return ((p % 1) * 2 - 1); }), e = D.filt(d.slice(), 'bp', t => 900 + 900 * Math.sin(Math.min(1, t / s) * Math.PI), 3), g = D.filt(d, 'bp', 2700, 4); return D.ends(D.env(D.mix(e, g, 0, .35), t => Math.sin(Math.min(1, t / s) * Math.PI) ** .7), .02, .06); }), { t, v: .16 * k, out: o }),
  quack: (t, o, k) => { const n = irnd(2, 4); for (let i = 0; i < n; i++) emit(few('quack', 3, () => { let p = 0; const f = rnd(210, 250); return D.ends(D.env(D.filt(D.fill(.17, t => { p += f * (1.15 - t) / SR; return (p % 1) * 2 - 1 + rnd(-.2, .2); }), 'bp', 1150, 2.6), t => Math.min(1, t * 60) * Math.exp(-t * 9)), .003); }), { t: t + i * .23, v: .16 * k * (1 - i * .15), out: o, r: rnd(.95, 1.05) }); },
  ping: (t, o, k) => { const n = irnd(0, 3); if (n < 2) tune('glock', [[pick([76, 79, 83, 88]), 0, .15], [pick([84, 91]), .07, .2]].slice(0, n + 1), t, .17 * k, o); else if (n === 2) emit(wave('flip', () => D.ends(D.mix(knock(210, .05), D.puff(.03, 1600, 1, .001, .02), 0, .7))), { t, v: .24 * k, out: o }); else for (let i = 0; i < 6; i++) emit(wave('tick'), { t: t + i * .06, v: .09 * k, out: o, r: 1.3 }); },
  glug: (t, o, k) => { for (let i = 0; i < 3; i++) emit(few('drip', 3, () => drop(rnd(700, 1150))), { t: t + i * .1, v: .1 * k, out: o, r: rnd(.4, .7) }); },
  whizz: (t, o, k) => emit(wave('whizz', () => D.ends(D.env(D.filt(D.noise(.6), 'bp', t => 1500 + 1800 * Math.exp(-t * 6), 2.5), t => Math.min(1, t * 20) * Math.exp(-t * 5)), .002, .1)), { t, v: .12 * k, out: o }),
};
const paper = s => D.ends(D.env(D.filt(D.fill(s, t => rnd(-1, 1) * (.35 + .65 * Math.abs(Math.sin(t * 37 + Math.sin(t * 91))))), 'bp', t => 1100 + 1700 * t / s, .7), t => Math.sin(Math.min(1, t / s) * Math.PI) ** .8), .006, .05);
const drop = f => { let p = 0; return D.ends(D.env(D.fill(.11, t => { p += TAU * f * (1 + 2.6 * t) / SR; return Math.sin(p); }), t => Math.exp(-t * 38)), .002); };
/** wood on wood: many tiny sticks and slips */
const creak = (s, f) => { let p = 0; const d = new Float32Array(s * SR | 0), g = knock(f * 2.2, .03); for (let t = 0; t < s;) { D.mix(d, g, t * SR, .5 + .5 * Math.sin(t / s * Math.PI)); t += 1 / (f * .22 * (1 + .5 * Math.sin(p += .11))); } return D.ends(D.filt(d, 'bp', f * 2.4, 1.2), .02, .05); };
/** what a shoe does on wood, tile, carpet, grass, stone and snow */
function footstep(k) {
  const j = rnd(.92, 1.08), low = (f, v) => D.env(D.sweep(.1, f * 1.7, f, 60), t => v * Math.exp(-t * 42));
  if (k === 'wood') return D.ends(D.mix(D.mix(low(92 * j, .9), knock(310 * j, .05), 0, .3), D.puff(.03, 1300, .8, .002, .02), .012 * SR, .35)); if (k === 'tile') return D.ends(D.mix(D.mix(low(120 * j, .4), knock(780 * j, .035), 0, .4), D.puff(.025, 2300, 1, .001, .015), 0, .55)); if (k === 'carpet') return D.ends(D.mix(low(78 * j, .7), D.puff(.07, 420, .7, .006, .04), 0, .4));
  if (k === 'grass') return D.ends(D.mix(low(70 * j, .35), D.puff(.13, 1500 * j, .5, .02, .08), 0, .5)); if (k === 'snow') { const d = low(64, .3); return D.ends(D.mix(D.fill(.2, (t, i) => d[i] || 0), D.env(D.filt(D.fill(.2, () => rnd(-1, 1) * (rnd() < .3 ? 1 : .25)), 'bp', 1050 * j, .8), t => Math.sin(Math.min(1, t / .19) * Math.PI) ** .6), 0, .8), .004); } return D.ends(D.mix(low(96 * j, .5), D.puff(.06, 1000 * j, .7, .003, .035), 0, .7));
}
/** comes down the street from the left, stops at the house */
function siren(k, t, o) {
  const b = wave('siren' + k, () => { let p = 0, q = 0; const T = k === 'fire' ? 1.1 : 1.5; return D.loop(D.filt(D.fill(T * 2 + .02, t => { const u = (t % T) / T, f = k === 'fire' ? (u < .5 ? 440 : 587) : 520 + 380 * Math.sin(u * Math.PI); q += (f - (q || f)) * .004; p += TAU * (q || f) / SR; return Math.sin(p) + .3 * Math.sin(2 * p) + .22 * Math.sin(3 * p); }), 'lp', 1900), .02); });
  const n = spot(0, -.8, 0, o), e = emit(b, { t, v: 1, out: n.in, loop: 1 }); n.g.setValueAtTime(.012, t); n.g.exponentialRampToValueAtTime(.13, t + 5); n.g.setValueAtTime(.13, t + 6.4); n.g.linearRampToValueAtTime(0, t + 7.2); if (n.pan) n.pan.linearRampToValueAtTime(0, t + 5.5); e.s.stop(t + 7.3); duck(6, .45);
}

/* ---------- asking for a sound ---------- */
/* chimes: one after the other. Kept here so that a wedding, a goal and a want do not all ring in the same second */
const CHIME = new Set(['want', 'skill', 'fanfare', 'promo', 'goal', 'life', 'baby', 'wedding', 'party', 'birthday', 'kiss1', 'bad', 'fear', 'warn', 'sad', 'heart', 'fired', 'ghost', 'mail', 'paid', 'grade', 'parcel', 'fixed', 'broke', 'boom', 'dinner', 'burglar', 'alarm', 'arrive', 'home']);
const URGENT = new Set(['alarm', 'siren', 'police', 'burglar']), GAP = { like: 1.5, no: 1, huff: 1.5, click: .03, coins: .15, cash: .12, spend: .4, toast: .25, place: .04, hover: .04, purr: 3.5, ring: 2, horn: 1.2, siren: 7, police: 7, flush: 2 };
/** play n; p: the person or thing it comes from, x: anything else the sound wants to know, v: softer or louder */
function snd(n, p, x, v = 1) {
  if (!hearing()) return; const now = A.c.currentTime; let t = now + .01;
  if (n === 'click') n = clickOf(); if (n === 'place' && mode === 'build' && tool && tool.k !== 'place') n = { raze: 'raze', paper: 'sweep', floor: 'place' }[tool.k] || 'hammer'; if (n === 'water' && p?._pose === 'fish') n = 'splash'; if (n === 'cry') return Voice.wail(p); if (A.cue) n = RICH[n]?.[A.cue.ic] || n;
  const f = FX[n]; if (!f || (A.last[n] ?? -9) > now - (GAP[n] ?? .07)) return; if (['click', 'tab', 'back', 'choose', 'pop'].includes(n)) A.clicked = now;
  if (p) { if (speed > 2) return; const h = hear(p.x, p.z), k = h.k * v * (speed > 1 ? .7 : 1); if (k < .02) return; A.last[n] = now; const s = spot(1, h.p, h.w ? 1 : null); f(t, s.in, k, x); return; }
  if (CHIME.has(n)) { t = Math.max(t, A.sting); if (t > now + (URGENT.has(n) ? 6 : 2.4)) return; A.last[n] = t; A.cue = null; A.rang = now; const s = f(t, A.fx, 1, x) || .4; A.sting = t + s; duck(t - now + s, .42); return; }
  A.last[n] = now; f(t, A.fx, 1, x);
}
/** a click sounds like the thing that was clicked */
function clickOf() {
  const e = window.event?.currentTarget, c = e?.classList; if (!c || !e.closest) return 'click'; if (c.contains('pitem')) return 'choose'; if (c.contains('hub') || c.contains('act')) return 'back'; if (c.contains('face')) return 'select';
  if (e.closest('#speeds') || /^m-/.test(e.id)) return ''; if (e.closest('#ptabs,.seg,.tabs,#cats')) return 'tab'; return 'click';
}
/* the same call can mean different things; the picture on the message says which */
const RICH = { fanfare: { '👑': 'life', '🧒': 'baby', '💒': 'wedding', '🎉': 'party', '🎂': 'party', '🌹': 'kiss1', '🚓': 'goal', '🤍': 'goal', '☄️': 'goal' }, want: { '💍': 'goal' }, bad: { '🔧': 'broke', '💥': 'boom' }, alarm: { '🎭': 'burglar' } };
/* messages that arrive without a sound of their own get one that fits their picture */
const CUES = { '✉️': b => b ? 'bad' : G.bill > 0 ? 'mail' : 'paid', '📝': b => b ? 'warn' : 'grade', '🔧': b => b ? 'broke' : 'fixed', '💔': () => 'heart', '💋': () => 'kiss1', '🌹': () => 'kiss1', '👻': () => 'ghost', '📉': () => 'fired', '⚡': () => 'zap', '💥': () => 'boom', '💾': b => b ? 'warn' : 'save', '🛒': () => G.stock < 6 ? 'warn' : 'parcel', '💌': () => 'mail', '📦': b => b ? 'bad' : 'parcel', '💦': () => 'splash', '😵': () => 'thud', '✏️': () => 'grade', '🏅': () => 'grade', '👶': () => 'grade', '🌅': () => 'goal', '🧯': () => 'fixed', '🐠': () => 'splash', '🏘️': () => 'fanfare', '🕯️': () => 'sad', '🎭': () => A.c.currentTime < (A.last.burglar ?? -999) + 150 ? 'bad' : 'burglar', '💸': () => 'warn', '🏠': () => 'warn', '🙅': () => '', '🔒': () => '' };
/** called by note(): the sound waits a moment, because the event itself often has a better one */
function cue(ic, bad) { if (!hearing()) return; const t = A.c.currentTime; if (A.rang > t - .02 || speed > 2 && !bad) return; A.cue = { ic, t, n: CUES[ic] ? CUES[ic](bad) : bad ? 'warn' : 'toast' }; }
function tickCue() { const q = A.cue; if (!q || A.c.currentTime < q.t + .02) return; A.cue = null; if (q.n && A.c.currentTime < q.t + 1) snd(q.n); }
