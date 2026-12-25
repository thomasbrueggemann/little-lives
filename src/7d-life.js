/* ============================================================
   Sound, part 4: listening to the world.
   Looks at what people, things and the weather are doing and
   makes the matching noise, so that the simulation itself does
   not have to know about sound.
   ============================================================ */
const Life = (() => {
  /* ---------- sounds that go on: short loops ---------- */
  const crackle = (d, n, lo, hi, v) => { for (let i = 0; i < n; i++) D.mix(d, D.puff(.03, rnd(lo, hi), 2, .0005, .006), rnd(0, d.length - 1200), v * Math.pow(rnd(), 2.5)); return d; };
  const soft = (s, f, q = .5, type = 'lp') => D.filt(D.noise(s), type, f, q), slow = (d, n, k) => D.env(d, t => 1 - k + k * Math.sin(TAU * n * t + Math.sin(TAU * n * .37 * t) * 2)), bubbles = (d, n, lo, hi, v) => { for (let i = 0; i < n; i++) D.mix(d, drop(rnd(lo, hi)), rnd(0, d.length - 4000), v * rnd(.3, 1)); return d; };
  const BED = {
    fire: () => crackle(D.mix(slow(soft(4.4, 260), 1.1, .3), soft(4.4, 900, .5, 'bp'), 0, .35), 130, 700, 2600, 1.6), hearth: () => crackle(D.env(soft(6.4, 200), () => .3), 75, 700, 2400, 1), spray: () => slow(soft(2.4, 2300, .4, 'bp'), 3, .15),
    fountain: () => bubbles(slow(soft(5.4, 1300, .35, 'bp'), .8, .15), 150, 500, 1500, .4), shower: () => slow(D.mix(soft(4.4, 1900, .35, 'bp'), soft(4.4, 520, .6, 'bp'), 0, .7), .6, .12), tap: () => bubbles(slow(soft(3.4, 1150, .6, 'bp'), 2, .2), 40, 400, 900, .4),
    sizzle: () => crackle(slow(D.filt(D.filt(D.noise(4.4), 'bp', 2300, .5), 'lp', 4600), 1.7, .3), 80, 1200, 3200, 1.1), jets: () => bubbles(slow(soft(4.4, 420, .6), 1.3, .25), 130, 220, 700, .35), belt: () => D.mix(D.fill(2.4, t => .4 * Math.sin(TAU * 55 * t) + .25 * Math.sin(TAU * 110 * t) + .1 * Math.sin(TAU * 220 * t)), soft(2.4, 700, .7, 'bp'), 0, .5),
    tank: () => bubbles(D.fill(5.4, t => .05 * Math.sin(TAU * 100 * t)), 46, 420, 1000, .5), lab: () => bubbles(soft(4.4, 200), 60, 300, 1100, .9), buzz: () => crackle(D.env(D.filt(D.fill(3.4, t => Math.sign(Math.sin(TAU * 50 * t)) * .5), 'bp', 420, .8), t => (Math.sin(t * 5) + Math.sin(t * 13.7) > .2 ? 1 : .15)), 26, 1500, 2900, 3), pour: () => bubbles(slow(soft(2.4, 1700, .6, 'bp'), 4, .3), 50, 800, 1700, .3),
    engine: () => { let p = 0; return D.mix(D.filt(D.fill(2.4, t => { p += (46 + 1.5 * Math.sin(t * 5.2)) / SR; const u = p % 1; return Math.exp(-u * 5) * (1 + .3 * Math.sin(p * Math.PI)) - .2; }), 'lp', 420, .8), soft(2.4, 520, .6), 0, .5); },
    smoke: () => { const d = new Float32Array(1.6 * SR); for (let i = 0; i < 3; i++) D.mix(d, D.ends(D.fill(.13, t => Math.sin(TAU * 1980 * t) + .25 * Math.sin(TAU * 3960 * t)), .004, .02), i * .22 * SR, .7); return d; },
    tv: () => { const V = Voice, r = V.VR, d = new Float32Array(15 * r); let t = .3; for (let i = 0; t < 12; i++) { const T = V.throat({ id: 40 + i % 2 * 7, g: i % 2 ? 'f' : 'm', age: 'adult' }), s = V.sentence(T, pick(['', 'joy', 'mad']), 'tv' + i % 5); D.mix(d, s, t * r, 1); t += s.length / r + .12; if (i % 3 === 2) { for (let k = 0; k < 7; k++) D.mix(d, V.ACT.laugh(V.throat({ id: 60 + k, g: k % 2 ? 'f' : 'm', age: 'adult' })), (t + rnd(.25)) * r, .3); t += .9; } } return D.filt(D.filt(D.peak(d.subarray(0, Math.min(d.length, (t + .5) * r)).slice()), 'hp', 320, .7, r), 'lp', 2600, .7, r); },
    // the air outside and inside
    air: () => D.mix(slow(soft(9.4, 210), .13, .3), slow(soft(9.4, 1500, .4, 'bp'), .21, .6), 0, .16), wind: () => { const f = t => 330 + 150 * Math.sin(t * .83) + 90 * Math.sin(t * 2.1); return D.env(D.mix(D.filt(D.noise(12.4), 'bp', f, 2.2), soft(12.4, 240), 0, .8), t => .6 + .4 * Math.sin(t * .62 + 1.4 * Math.sin(t * .31))); }, room: () => D.mix(soft(5.4, 170), D.fill(5.4, t => .05 * Math.sin(TAU * 100 * t) + .02 * Math.sin(TAU * 200 * t)), 0, 1),
    crickets: () => { const d = new Float32Array(8.4 * SR); for (const [f, r, n, v, o] of [[4150, .62, 3, .5, 0], [3700, .97, 4, .32, .21], [4480, 1.31, 2, .24, .5]]) for (let t = o; t < 8; t += r * rnd(.94, 1.08)) { const g = D.ends(D.env(D.fill(n * .034, u => Math.sin(TAU * f * u)), u => Math.sin(u / .034 * Math.PI) ** 2)); D.mix(d, g, t * SR, v * rnd(.7, 1)); } return D.mix(d, soft(8.4, 230), 0, .12); },
    crowd: () => Voice.crowd(),
  }, RATE = { tv: Voice.VR, crowd: Voice.VR }, WHOLE = { crowd: 1, belt: 0, smoke: 1 };
  const bed = n => wave('bed' + n, () => { const r = RATE[n] || SR, d = BED[n](); return D.peak(WHOLE[n] ? d : D.loop(d, .38, r), .8); }, RATE[n] || SR);
  const on = new Map();
  /** l lists what should be heard now: [key, bed, loudness, side, dull, speed, bus]. Everything else fades out */
  function loops(l) {
    const t = A.c.currentTime; l = l.filter(w => w[2] > .008).sort((a, b) => b[2] - a[2]).slice(0, 12); const keep = new Set(l.map(w => w[0])); for (const [k, s] of on) if (!keep.has(k)) { on.delete(k); s.n.g.setTargetAtTime(0, t, .12); s.e.forEach(e => e.s.stop(t + .9)); }
    let made = 0; for (const [k, name, v, p = 0, dull = 0, rate = 1, out = A.wld] of l) { let s = on.get(k); if (!s) { if (made++) continue; const b = bed(name), n = spot(0, p, dull, out); s = { n, v: -1, p, dull, rate, e: [emit(b, { out: n.in, loop: 1, at: rnd(b.duration), r: rate })] }; on.set(k, s); } if (Math.abs(s.v - v) > .02 * (v + .02)) { s.n.g.setTargetAtTime(v, t, .16); s.v = v; } if (Math.abs(s.p - p) > .02) { s.n.pan?.setTargetAtTime(p, t, .15); s.p = p; } if (s.dull !== dull) { s.n.lp.setTargetAtTime(dull ? 1300 : 15000, t, .15); s.dull = dull; } if (Math.abs(s.rate - rate) > .03) { s.e[0].s.playbackRate.setTargetAtTime(rate, t, .25); s.rate = rate; } }
  }

  /* ---------- birds and other neighbours ---------- */
  /** whistled notes: [when, how long, from, to, loudness] */
  const whistle = (s, l, trem = 0) => { const d = new Float32Array(s * SR | 0); for (const [at, n, f, g, v = 1] of l) { let p = 0; D.mix(d, D.ends(D.env(D.fill(n, t => { const u = t / n; p += TAU * (f + (g - f) * u + trem * f * Math.sin(t * 190)) / SR; return Math.sin(p); }), t => Math.sin(t / n * Math.PI) ** .7), .003, .008), at * SR, v); } return D.peak(d, .7); };
  const BIRD = {
    tit: () => { const l = [], n = irnd(3, 5), f = rnd(3600, 4100); for (let i = 0; i < n; i++) l.push([i * .27, .11, f, f * .97], [i * .27 + .13, .1, f * .78, f * .76]); return whistle(n * .27 + .1, l); },
    sparrow: () => { const l = [], n = irnd(2, 5); for (let i = 0; i < n; i++) { const f = rnd(2900, 3700); l.push([i * .19, .055, f, f * 1.35], [i * .19 + .055, .06, f * 1.35, f * .85]); } return whistle(n * .19 + .1, l); },
    blackbird: () => { const l = []; let t = 0; for (let i = irnd(5, 8); i > 0; i--) { const f = pick([1720, 1930, 2180, 2320, 2600, 2900]), n = rnd(.09, .24); l.push([t, n, f, f * rnd(.86, 1.15)]); t += n + rnd(.01, .06); } for (let i = 0; i < 5; i++) { const f = rnd(3000, 4000); l.push([t, .035, f, f * rnd(.8, 1.2), .3]); t += .045; } return whistle(t + .1, l, .003); },
    finch: () => { const l = []; let t = 0, f = rnd(3900, 4300); for (let i = 0; i < 11; i++) { l.push([t, .05, f * 1.12, f * .9, .5 + i * .05]); t += .095 - i * .003; f *= .965; } l.push([t, .2, f * .9, f * 1.4]); return whistle(t + .25, l); },
    robin: () => { const l = []; let t = 0; for (let i = irnd(7, 11); i > 0; i--) { const f = rnd(2700, 4600), n = rnd(.03, .1); l.push([t, n, f, f * rnd(.75, 1.3), rnd(.4, 1)]); t += n + rnd(.005, .05); } return whistle(t + .1, l); },
    dove: () => { const f = rnd(430, 480); return whistle(2.5, [[0, .28, f * .93, f, .6], [.36, .62, f, f * 1.12], [1.06, .45, f * 1.02, f * .95, .8], [1.62, .3, f * .95, f, .6], [2.0, .3, f, f * .93, .6]], .012); },
    owl: () => { const f = rnd(330, 380); return whistle(3.2, [[0, .55, f, f * .98], [1.3, .12, f, f, .5], [1.5, .12, f, f, .5], [1.72, 1.1, f * 1.02, f * .95]], .012); },
    crow: () => { const d = new Float32Array(1.5 * SR); for (let i = 0; i < irnd(2, 3); i++) { let p = 0; D.mix(d, D.ends(D.env(D.filt(D.fill(.28, t => { p += (470 - 260 * t) / SR; return (p % 1) * 2 - 1 + rnd(-.5, .5); }), 'bp', 1250, 1.4), t => Math.sin(t / .28 * Math.PI)), .01), i * .43 * SR); } return D.peak(d, .6); },
    dog: () => { const d = new Float32Array(1.3 * SR); let t = 0; for (let i = irnd(2, 4); i > 0; i--) { let p = 0; const f = rnd(270, 330); D.mix(d, D.ends(D.env(D.filt(D.fill(.15, u => { p += f * (1.25 - 2.6 * u) / SR; return (p % 1) * 2 - 1; }), 'bp', 720, 1.1), u => Math.sin(u / .15 * Math.PI)), .004), t * SR); t += rnd(.24, .36); } return D.peak(D.filt(d, 'lp', 1500), .6); },
  };
  const near = {}, after = (k, a, b, first) => { const t = A.c.currentTime; if (near[k] === undefined) near[k] = t + rnd(first ?? a * .4, first ?? b); if (t < near[k]) return false; const late = t - near[k] > 8; near[k] = t + rnd(a, b); return !late; };
  function call(n, v) { const b = wave(n + irnd(0, 3), BIRD[n]), s = spot(v * rnd(.45, 1), rnd(-.85, .85), 0, A.amb); if (chance(.5)) s.lp.value = 2600; emit(b, { out: s.in, r: rnd(.94, 1.06) }); }
  function ambience(l, run) {
    const home = !G.out, pl = TWTUNE[G.out?.pl] || G.out?.pl, inn = roomAt(cam.x, cam.z + seen * STOREY) > 0, far = clamp((cam.dist - 12) / 20, 0, 1), out = (inn ? .28 + .4 * far : 1) * (run ? 1 : .5), q = inn ? 1 : 0, h = hour(), W = isWinter(), night = h < 5.4 || h > 20.6, amb = (n, v, dull = 0) => l.push(['amb' + n, n, v, n === 'crickets' ? .25 : 0, dull, 1, A.amb]);
    if (W) amb('wind', .1 * out, q); else amb('air', .085 * out, q); if (night && !W) amb('crickets', .06 * out, q); if (inn) amb('room', .035 * (run ? 1 : .6));
    if (!home && ['cafe', 'club', 'market', 'gym'].includes(pl)) amb('crowd', { cafe: .13, club: .14, market: .12, gym: .05 }[pl] * clamp(present().length / 8, .3, 1.2) * (run ? 1 : .4), inn ? 0 : 1); if (!run) return;
    if (!night) { const dawn = h < 8 ? 1 : h > 18 ? .7 : 0; if (W) { if (after('bird', 16, 40)) call(pick(['robin', 'crow']), .06 * out); } else { if (after('bird', dawn ? 1.2 : 3.5, dawn ? 4 : 11, 1)) call(dawn ? pick(['blackbird', 'blackbird', 'robin', 'tit', 'finch', 'sparrow']) : pick(['tit', 'sparrow', 'finch', 'robin', 'blackbird']), .065 * out); if (after('dove', 14, 45)) call('dove', .08 * out); } } else if (after('owl', W ? 40 : 18, W ? 110 : 60)) call('owl', .09 * out); if (after('dog', 40, 130)) call('dog', .06 * out);
    for (const o of L.objs) if (o.type === 'pond' && !W && after('duck', 7, 24, 3)) snd('quack', { x: o.x + 1, z: o.z + 1 });
  }

  /* ---------- what things do ---------- */
  const WET = /sink|basin|shower|bath|toilet|dish|tub/;
  function things(l) {
    const add = (k, n, x, z, v, r) => { const h = hear(x, z); l.push([k, n, h.k * v, h.p, h.w ? 1 : 0, r]); }; let smoke = 0;
    for (const o of L.objs) {
      if (o._cat) { const c = o._cat; if (!c.hold && after('meow' + o.id, 18, 60)) snd('meow', c); } if (!o.fire && !o.broken && !o.on && !HUM[asT(o)]) continue; const [x, z] = center(o);
      if (o.fire) { add(o, 'fire', x, z, .75); smoke = 1; } else if (o.broken) { if (!WET.test(asT(o))) add(o, 'buzz', x, z, .09); else if (after('leak' + o.id, .5, 1.4, .2)) snd('drip', { x, z }); } else if (isA(o, 'tv') && G.t - (o.on ?? -99) < .6) add(o, 'tv', x, z, .26); else if (HUM[asT(o)]) add(o, ...[HUM[asT(o)][0], x, z, HUM[asT(o)][1]]);
    }
    if (smoke) for (const o of L.objs) if (o.type === 'smoke') { const [x, z] = center(o); add(o, 'smoke', x, z, .12); }
    for (const c of cars) { const go = !(c.here && !c.left && c.wait > 0); add(c, 'engine', c.x, LD + 3.5, go ? .34 : .16, go ? 1.7 + Math.min(1, Math.abs(c.x - c.stop || 9) / 20) * .5 : 1); if (c.here && !c.heard) { c.heard = 1; snd('doorshut', { x: c.x, z: LD + 3.5 }); } }
    for (const p of G.people) { if (p.away || !p._r) continue; const q = p._pose, u = p._on?.o || p._use, ty = u?.type ? asT(u) : '', n = q === 'shower' ? ['shower', .24] : q === 'cook' && p._r.propName === 'pan' ? ['sizzle', .15] : q === 'cook' && ty === 'wheel' ? ['belt', .1] : q === 'cook' && ty === 'lab' ? ['lab', .2] : q === 'scrub' && /ksink|basin/.test(ty) ? ['tap', .15] : q === 'scrub' && p._rush && !p._r.propName ? ['spray', .28] : q === 'soak' ? ['jets', .3] : q === 'run' && ty === 'treadmill' ? ['belt', .13] : q === 'pour' && p._r.propName === 'can' ? ['pour', .15] : 0; if (n) add(p, n[0], p.x, p.z, n[1]); }
  }
  const HUM = { fireplace: ['hearth', .3], fountain: ['fountain', .24], aquarium: ['tank', .12] };

  /* ---------- what people do; sounds follow the movement of the body ---------- */
  const memo = new WeakMap(), rugs = o => OBJ[o.type].layer === 'rug';
  function ground(p) {
    const x = Math.floor(p.x), z = Math.floor(p.z); if (p._v?.cl) return 'wood'; if (!inLot(x, z)) return z > LD ? 'stone' : isWinter() ? 'snow' : 'grass'; if (L.objs.some(o => rugs(o) && x >= o.x && z >= o.z && x < o.x + foot(o)[0] && z < o.z + foot(o)[1])) return 'carpet';
    const f = FLOORS[L.floor[idx(x, z)]]; return f ? { check: 'tile', tile: 'tile', carpet: 'carpet', stone: 'stone', wood: 'wood', patt: 'tile', terr: 'tile', conc: 'tile', big: 'tile', octa: 'tile', star: 'tile', hexa: 'tile', penny: 'tile', steel: 'tile', stud: 'carpet', cork: 'carpet', shag: 'carpet', flor: 'carpet', loz: 'carpet', sisal: 'carpet', road: 'carpet', clink: 'stone', grav: 'stone', cobb: 'stone', step: 'stone' }[f[2]] || 'wood' : z >= STOREY ? 'wood' : isWinter() ? 'snow' : 'grass';
  }
  const TREAD = { baby: 0, toddler: .35, child: .7, teen: .95, elder: .75 };
  function body(p) {
    const r = p._r, q = p._pose, t = r.tt || 0; let s = memo.get(p); if (!s) memo.set(p, s = { q, n: 0, at: 0, smile: p._smile, mad: p._mad }); const fresh = s.q !== q; if (fresh) { s.q = q; s.n = null; s.at = A.c.currentTime; }
    if (p._smile !== s.smile) { s.smile = p._smile; if (p._smile > G.t) snd('like', p); } if (p._mad !== s.mad) { s.mad = p._mad; if (p._mad >= G.t - 1) snd('huff', p); }
    const h = hear(p.x, p.z).k; if (h < .06) return; const now = A.c.currentTime, on = p._on?.o || p._use, ty = on?.type || '', prop = r.propName, k = p._cur?.a.key || '', beat = (w, off = 0) => { const n = Math.floor(t * w / Math.PI + off); if (n === s.n) return false; const f = s.n === null; s.n = n; return !f; }, again = (a, b) => { if (now < (s.next || 0) && !fresh) return false; s.next = now + rnd(a, b); return true; };
    switch (q) {
      case 'walk': case 'sneak': { const n = Math.floor(r.phase / Math.PI - .5); if (n !== s.n) { const f = s.n === null; s.n = n; if (!f && (speed < 2 || n % 2)) snd('step', p, ground(p), TREAD[p.age] ?? (q === 'sneak' ? .4 : p._wear ? .6 : 1)); } break; }
      case 'run': if (beat(10, .5)) { if (ty !== 'treadmill' || speed < 2) snd('step', p, ty === 'treadmill' ? 'stone' : ground(p), 1.3); if (ty === 'treadmill' && again(5, 11)) Voice.act(p, 'pant', .3); } break;
      case 'type': if (ty.startsWith('tv') || prop === 'pad') { if (beat(5) && chance(.4)) snd('blip', p); } else if (beat(17) && chance(k === 'game' ? .5 : .62)) snd(k === 'game' && chance(.16) ? 'blip' : 'key', p); break;
      case 'cook': if (prop === 'pan') { if (beat(6) && chance(.3)) snd('stir', p); } else if (/fridge|larder|cooler/.test(ty)) { if (again(1, 1.8) && !fresh) snd('clink', p); } else if (/counter|stove|range|grill|oven|sink|dish/.test(ty)) { if (beat(6)) snd(/dish|sink/.test(ty) ? 'clink' : 'chop', p); } else if (/espresso|coffee/.test(ty)) { if (again(1.4, 2.4)) snd('clink', p); } else if (/wardrobe|dresser/.test(ty) && fresh) snd('rustle', p); break;
      case 'scrub': if (prop === 'wrench') { if (beat(9 / 4)) snd(chance(.3) ? 'spark' : 'wrench', p); } else if (/ksink/.test(ty)) { if (beat(4.5) && chance(.6)) snd('clink', p); } else if (!p._rush && !/basin/.test(ty) && beat(4.5)) snd('scrub', p); break;
      case 'crouch': if (prop === 'wrench') { if (beat(3) && chance(.7)) snd('wrench', p); } else if (prop === 'toy') { if (again(.9, 2.6) && !fresh) { snd('toy', p); if (chance(.18)) Voice.act(p, 'giggle', .6); } } else if (ty === 'safe') { if (again(.4, 1.5)) snd('rotate', p); } else if (prop === 'sack') { if (again(.8, 1.6)) snd('rustle', p); } else if (/^(plant|pickveg)$/.test(k)) { if (beat(3)) snd('dig', p); } else if (k === 'present') { if (again(.5, .9)) snd('rustle', p); } break;
      case 'sweep': if (beat(3.6, .5)) snd('sweep', p); break; case 'paint': if (beat(3.3) && chance(.8)) snd('brush', p); break; case 'box': if (beat(6, .5)) snd('punch', p); break; case 'shake': if (beat(13)) snd('ice', p); break;
      case 'eat': case 'siteat': if (prop === 'cup') { if (beat(1.1)) snd('gulp', p); } else if (beat(2.2, .5) && s.n % 2) { snd('munch', p); if (chance(.7)) snd('clink', p); if (chance(.05)) Voice.act(p, 'mmm', .5); } break;
      case 'drink': if (beat(.9, .5) && s.n % 2) { snd('gulp', p); if (prop === 'glass') snd('ice', p); } break;
      case 'read': case 'sitread': if (again(7, 15) && !fresh) snd('page', p); break; case 'think': if (/chess/.test(ty) && again(4, 10) && !fresh) snd('chess', p); break;
      case 'swing': if (beat(2.1)) snd('creak', p); if (p.age === 'child' && again(6, 14) && !fresh) Voice.act(p, 'giggle', .7); break;
      case 'climb': if (beat(3) && chance(.6)) snd('rustle', p); if (again(5, 10)) Voice.act(p, 'grunt', .4); break; case 'chin': if (beat(2.4) && s.n % 2) Voice.act(p, 'grunt', .4); break; case 'dance': if (beat(5.2) && speed < 2) snd('step', p, 'carpet', .7); if (again(6, 16) && !fresh) Voice.act(p, pick(['cheer', 'laugh', 'ooh']), .6); break;
      case 'fish': if (fresh) snd('whizz', p); else if (again(6, 16)) snd('drip', p); break; case 'pour': if (prop !== 'can' && again(1, 2)) snd(/bar|punch|fountain/.test(ty) ? 'glug' : 'rustle', p); break; case 'bath': if (again(1.2, 4)) snd(chance(.3) ? 'splash' : 'drip', p); break; case 'soak': if (again(9, 22) && !fresh) Voice.act(p, 'mmm', .5); break;
      case 'shower': if (again(5, 15) && !fresh && chance(.6)) Voice.act(p, chance(.4) ? 'sing' : 'hum', .6); break;
      case 'sleep': if (p.age !== 'baby' && beat(1.3) && s.n % 2) Voice.act(p, (p.id * 7 + (p.age === 'elder' ? 0 : 3)) % 10 < 4 ? 'snore' : 'breath', .55, () => p._pose === 'sleep'); break;
      case 'laugh': if (again(2.2, 4)) Voice.act(p, 'laugh', .9); break; case 'cry': if (again(1.9, 3.4)) Voice.act(p, 'sob', .75, () => p._pose === 'cry'); break; case 'cheer': if (again(1.6, 3.4)) Voice.act(p, 'cheer', .7); break;
      case 'flail': if (k === 'soc:pillow') { if (beat(3.2)) snd('pillow', p); if (again(2, 4)) Voice.act(p, 'giggle', .8); } else if (again(2, 4)) Voice.act(p, 'gasp', .9); break;
      case 'hug': if (fresh) { snd('rustle', p); s.next = now + 1.1; } else if (now > s.next) { s.next = now + 99; if (k === 'soc:kiss' || k === 'soc:marry') snd('smack', p); else if (k) Voice.act(p, 'aww', .6); } break;
      case 'hold': if (again(2.2, 4.5)) { const b = p._cur && G.people.find(x => x.age === 'baby' && !x.away && dist(x, p) < 1.5); if (chance(.55) || !b) Voice.act(p, 'aww', .5); else Voice.act(b, 'coo', .6); } break;
      case 'baby': if (again(6, 18) && !fresh) Voice.act(p, 'coo', .5); break; case 'phone': if (again(2.6, 4.2) && !fresh) babble(p); break; case 'speech': if (!p._busySoc && again(2.4, 3.8)) babble(p, chance(.3) ? 'joy' : ''); break; case 'talk': if (!p._busySoc && !p._hold && fresh) babble(p); break;
      case 'tired': if (again(7, 15)) Voice.act(p, 'yawn', .6); break; case 'desperate': if (again(6, 13)) Voice.act(p, 'ugh', .5); break; case 'hungry': if (again(6, 13)) Voice.act(p, 'grunt', .5); break; case 'sit': if (fresh) snd('sit', p); else if (k === 'ride' && beat(2.6)) snd('creak', p); break;
      case 'piano': case 'strum': case 'drum': if (speed === 1) Band.perform(p, q === 'piano' ? 'piano' : q === 'strum' ? 'nylon' : 'drums'); break;
    }
    if (p.ghost && after('ghost' + p.id, 9, 22, 2)) snd('moan', p);
  }

  /* ---------- what the player does and what the town brings ---------- */
  let was = null, slowly = 0; const swung = new WeakMap();
  function watch() {
    const w = { m: mode, s: speed, d: modal, $: G ? G.money : 0, sel: G ? G.sel : null, pl: G ? G.out?.pl || 'home' : '', id: G }; if (!was || was.id !== w.id) { was = w; near.bird = undefined; return; } const o = was; was = w; if (w.m !== o.m) { if (w.m === 'buy' || w.m === 'build') snd('open1'); else if (w.m === 'live' && (o.m === 'buy' || o.m === 'build')) snd('back'); return; }
    if (w.d > o.d) { if (!A.cue) snd('popup'); } else if (w.s !== o.s && mode === 'live') w.s ? snd('faster', null, o.s ? w.s : 1) : snd('halt'); if (w.pl !== o.pl) { snd(w.pl === 'home' ? 'home' : 'arrive'); return; } if (o.$ - w.$ >= 1) snd(mode === 'live' ? 'spend' : 'buy'); if (w.sel !== o.sel && w.sel != null && A.c.currentTime > A.clicked + .15) snd('select');
  }
  function doors() { for (const d of doorLeaves) { const a = swung.get(d); if (a === undefined) { swung.set(d, d.a > .3); continue; } if (!a && d.a > .3) { swung.set(d, true); snd('dooropen', d); } else if (a && d.a < .1) { swung.set(d, false); snd('doorshut', d); } } }
  /** draws the most common sounds ahead of time, one per frame, so that the first click does not stutter */
  const ready = ['click', 'pop', 'choose', 'open1', 'buy', 'place', 'coins', 'popup', 'toast', 'faster', 'halt', 'mail', 'select', 'want', 'like', 'no', 'skill']; let warm = 0;
  function tick() {
    const run = !!G && mode === 'live' && speed > 0 && !modal; tickCue(); Voice.tick(run && speed < 3); if (!A.on) { was = null; if (on.size) loops([]); return; } if (warm < ready.length) FX[ready[warm++]](A.c.currentTime, A.void, 1, 3);
    watch(); if (run && speed < 3) { doors(); for (const p of G.people) if (!p.away && p._r) body(p); }
    const t = performance.now(); if (t < slowly) return; slowly = t + 180; const l = []; if (G && ['live', 'buy', 'build'].includes(mode) && L) { if (run) things(l); if (speed > 1) for (const w of l) w[2] *= speed > 2 ? .35 : .7; ambience(l, run); } loops(l);
  }
  return { tick, bed, BED, BIRD, loops, on, state: () => [...on.keys()].map(k => k.type || k.first || (typeof k === 'string' ? k : 'car')) };
})();
addEventListener('pointerover', e => { if (e.target.closest?.('.pitem') && A.c && !e.target.closest('.pitem').contains(e.relatedTarget)) snd('hover'); }, { passive: true });
/** once per frame: everything that can be heard */
function music() { if (!A.c || A.c.state !== 'running') return; Life.tick(); Band.sweep(); Band.tick(); }
