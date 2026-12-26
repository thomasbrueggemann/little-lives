/* ============================================================
   MOTION: movements with a beginning, a middle and an end.

   A POSE (4-people.js) is what a body does all the time, written with sines.
   A PHRASE is something it does once, or in rounds, written as key frames.
   Phrases lie on top of poses, part of the body by part of the body, and
   blend by themselves. A SCORE says which phrases belong to a pose, an
   activity or a thing, for whom, and how often. A GAIT is a way of walking.
   See them: node moves.mjs <folder> <port> <out.jpg> <what> [ages]
   (contact sheet; the comment at its top lists what it can show).

   1. NOTATION of a phrase, one string: the length in seconds, then parts of
   the body, each with its key frames  time:values
     Motion.phrases({ yawn: '2.8 head .7:-16 1.6:-20,0,6 2.2:6 body .7:-7 1.7:-8 R .5:mouth 1.8:mouth face .4:yawn 1.8:yawn say .4:yawn' })
   - Before its first and after its last key a part comes from and goes back
     to what the pose has there. So write only what is new; no key at 0 and
     none at the end, unless it should start or stop with a jump.
   - 3.4[.8-1.6x2-4]  the stretch from .8 to 1.6 s is played 2 to 4 times: a
     repeated middle (make the values at both ends the same).  x* = until the
     score lets go, for ways of standing and sitting.  m behind it = some people do it with
     the other hand (left and right change places).
   - before a time:  !.6: arrives with a jerk   ^.6: swings a little too far
     ~.6: at an even pace.  Without: gently.  = as the value: the same again.
   - behind values:  %3,0,1@2.5  trembles: that much on top, 2.5 times a second.
   - + before a part ( +head ): on top of what the pose does, not instead.
   PARTS, in degrees; left out = 0, all sides seen from the person:
     body, head, tilt (the pelvis)   bend forward, turn to the left, lean to the left
     armL armR     lift forward, out to the side, turn inwards, bend the elbow, twist the forearm
     handL handR   wrist: up, turn, out
     legL legR     lift forward, out, turn out, bend the knee, toes down (sitting, or a leg in the air)
   in centimetres of a grown-up (small people get smaller ones):
     hips          to the left, up, forward. The feet stay where they are and
                   the knees do the rest; up is on the toes, above 6 is a jump
     stepL stepR   the foot from where it stands: outwards, up, forward, heel
                   up (degrees; negative: toes up), turn out (degrees).
                   To put a foot elsewhere just give the place, it is lifted on the way
     L R           the palm goes to a PLACE and the arm follows:  place/hold+out,up,forward
     fistL fistR   0 as at rest, 1 closed, -.3 spread; two values: first finger, the others
     eyes          to the left, up.   face  a name in FACES here or in LOOKS (4d-looks.js)
   at a moment:  say 1.2:yawn (Voice.ACT or a sound of snd), do 1:name (Motion.on({ name: p => … })),
     prop .3:cup 2.5:- (only while nothing else is in the hands)
   PLACES: mouth chin cheek nose eye brow temple ear crown nape neck hair · heart belly shoulder
     arm elbow wrist (of the other side) · hip pocket cross clasp behind small lap thigh knee oknee
     shin · front side up (free in the air: before the chest, beside the hip, over the head) ·
     rest back (arm and back of the seat) table · thing (where this hand works at the thing in
     use, see REACH in 4b-moves.js) · them.head them.shoulder them.arm them.back them.hand
     HOLD in 4b-moves.js has the ways to hold a hand: down in up fwd face cup back point hip chest …

   2. SCORES
     Motion.score('pose:cook', { do: { stir: 3, taste: c => c.skill('cooking') > 5 ? 2 : .3 }, gap: [0, .4] })
     key   act:<key of the activity>/<pose>  or  <pose>@<type of the thing>  or  act:<key>  or
           mv:<movement for two>:<0 or 1>  or  pose:<pose>. The first one found counts.
     post  ways of standing or sitting, one after the other, each for hold: [from, to] seconds;  legs  the same for the legs of who sits
     do    short phrases, with gap: [from, to] seconds between them (0 = one after the other)
     in    once when it starts;  out  once when it is over, on top of what comes next (arms, head, body)
     like  another key: everything from there, and what is written here on top
     sub   p => the name of the part of the score that counts just now (talking or listening)
     A weight is a number or a function of c, who somebody is:
       c.age kid old teen f (woman) · c.pers.active … · c.feel (happy sad angry tired loo or null)
       c.energy fun … -100 to 100 · c.skill(k) · c.preg · c.skirt · c.long (hair) · c.cold (outside,
       winter) c.rain c.out · c.near (people within 4 m) · c.soft c.table (the seat) · c.act (key) · c.o (the thing) · c.p
     Nobody does the same twice in a row, and two people near each other rarely do the same.
     Tempo and size of a movement follow age, mood and skill by themselves.

   3. GAITS
     Motion.gait({ sad: 'D-.14 head+.3 arm*.35 up-.04' })   changes to the plain walk, see WALK.

   EXAMPLES (more of b: stir, toss, washface, eatcut … at the end of 4k-moves.js)
     a) a moment while standing about, for everybody who has long hair:
        Motion.phrases({ 'i:hair': '3m head .6:4,0,14 2.4:4,-6,14 R .5:hair 1.1:hair+0,-14,2 1.4:hair 2:hair+0,-14,2 fistR .5:.3 2.4:.3' });
        Motion.score('pose:idle', { do: { 'i:hair': c => c.long ? 1 : 0 } });          (adds to the score that is there)
     b) an activity with rounds: chopping, then pushing it aside. The left hand holds, the right one works, the hips swing along:
        chop: '2.6[.4-.8x4-9] L .3:thing/down+-4,0,2 2.2:= R .3:thing/in+0,7 !.6:thing/in .8:thing/in+0,7 !2:thing/in+9 +body .6:3 2:3,-6 head .4:22 2:18 fistR .3:1 2.2:1'
        Motion.score('act:meal/cook', { do: { chop: c => 1 + c.skill('cooking') * .2, wipe: c => 2 - c.skill('cooking') * .1 }, gap: [0, .5] });
     c) a feeling that shows: a stamp with both fists thrown down
        stamp: '1.7 stepR .35:0,16,6 !.5:0,0,0 armL .35:35,12,0,95 !.52:-14,14,0,8 1.2:-10,12,0,14 armR .35:35,12,0,95 !.52:-14,14,0,8 1.2:-10,12,0,14 fistL .2:1 1.4:1 fistR .2:1 1.4:1 +body .35:-6 !.52:12 1.2:6 head .5:10,0,0%0,6,0@4 1.3:8 say .5:grunt'

   WHAT IS EXPENSIVE: almost nothing, all of it runs on a few numbers per person (about 3 µs). A hand
     at a place costs more than an arm in degrees (1 µs), them.* most. Weights are only worked out
     when somebody starts something new. More than 30 m from the camera only gaits and ways of standing are left.
     Names of the form x:… are for everyday phrases that fit many poses (p: standing, s: and l: sitting,
     w: walking, t: talking, i: a moment): a hand that carries something takes no part in them.
   RULES: nothing here may write to G or to p except p._… ; no Math.random (use c.r()), so that a
     game goes the same way whether somebody looks or not. Calm wins: gaps of idle phrases are long on purpose.
   ============================================================ */
const Motion = (() => {
  const RAD = Math.PI / 180, TWO = Math.PI * 2, LR = ['L', 'R'], SG = { L: 1, R: -1 }, FLIP = { L: 'R', R: 'L', '': '' }, ss = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v), mix = (a, b, k) => a + (b - a) * k;
  const EASE = { '': ss, '!': v => 1 - (1 - v) ** 3, '~': v => v, '^': v => { v -= 1; return 1 + 2.9 * v * v * v + 1.9 * v * v; } };

  /* ---------- reading the notation ---------- */
  const PH = {}, KIND = { tilt: 'c', body: 'c', head: 'c', hips: 'h', eyes: 'e', face: 'f', say: 's', do: 's', prop: 's' }; for (const k of LR) Object.assign(KIND, { ['arm' + k]: 'a', ['hand' + k]: 'w', ['leg' + k]: 'l', ['step' + k]: 'p', [k]: 'i', ['fist' + k]: 'g' });
  /** smile, mouth open, brows, tired */
  const FACES = { yawn: [0, .95, .35, .85], smile: [.9, 0, .1, 0], grin: [1, .3, .2, 0], laugh: [1, .75, .3, .2], frown: [-.4, 0, -.7, 0], sad: [-.85, 0, .6, .15], pout: [-.55, 0, -.25, 0], effort: [-.2, .12, -.8, .45], oh: [.1, .6, .9, 0], think: [-.05, 0, .35, .1], shut: [.15, 0, .1, .95], nod: [0, .1, .1, .97], blow: [-.1, .3, .1, .15] };
  const nums = (s, k) => s ? s.split(',').map(v => +v * k) : [];
  function read(name) {
    const d = PH[name]; if (typeof d !== 'string') return d; const w = d.trim().split(/\s+/), h = /^([\d.]+)(?:\[([\d.]+)-([\d.]+)x(\*|\d+)(?:-(\d+))?\])?(m?)$/.exec(w[0]), bad = x => { throw new Error(`phrase ${name}: ${x}`); }; if (!h) bad(w[0]);
    const lo = h[4] === '*' ? 1e9 : +h[4] || 0, D = { n: name, len: +h[1], s: +h[2] || 0, e: +h[3] || 0, lo, hi: +h[5] || lo, m: !!h[6], tr: [], ev: [] }; let c = null, last;
    for (let i = 1; i < w.length; i++) {
      const m = /^([!~^]?)([\d.]+):(.*)$/.exec(w[i]); if (!m) { const add = w[i][0] === '+', p = add ? w[i].slice(1) : w[i], kd = KIND[p]; if (!kd) bad(p); const sd = p.length === 1 ? p : /[LR]$/.test(p) ? p.slice(-1) : ''; c = { p, kd, sd, add, t: [], v: [], e: [], w: [] }; last = null; continue; }
      const t = +m[2], v = m[3]; if (c.kd === 's' || (c.kd === 'f' && !FACES[v] && v !== '=')) { D.ev.push([t, c.p, v]); continue; } if (!c.t.length) D.tr.push(c); if (c.t.length && t < c.t[c.t.length - 1]) bad(w[i]);
      const [body, wob] = v.split('%'); let val; if (body === '=') val = last; else if (c.kd === 'f') val = FACES[body]; else if (c.kd === 'i') { const f = /^([\w.]+)(?:\/(\w+))?(?:\+(.+))?$/.exec(body); if (!f || !(PLACE[f[1]] || f[1].startsWith('them.'))) bad(body); const o = nums(f[3], .01); val = { pl: f[1], how: f[2], o: [o[0] || 0, o[1] || 0, o[2] || 0] }; }
      else { const u = c.kd === 'h' || c.kd === 'p' ? .01 : c.kd === 'g' ? 1 : RAD; val = nums(body, u); if (c.kd === 'g' && val.length === 1) val.push(val[0]); while (val.length < 5) val.push(0); if (c.kd === 'p') { val[3] *= 100 * RAD; val[4] *= 100 * RAD; } }
      last = val; c.t.push(t); c.v.push(val); c.e.push(EASE[m[1]]); if (wob) { const [a, f] = wob.split('@'), u = c.kd === 'i' || c.kd === 'h' || c.kd === 'p' ? .01 : c.kd === 'g' ? 1 : RAD, o = nums(a, u); while (o.length < 5) o.push(0); c.w.push(o); c.f = +f * TWO; } else c.w.push(null);
    }
    D.ev.sort((a, b) => a[0] - b[0]); return PH[name] = D;
  }

  /* ---------- one part of a phrase at one moment ----------
     returns how much of it there is (0 to 1); its values are left in V, for a hand the two keys in seg */
  const V = [0, 0, 0, 0, 0], W5 = [0, 0, 0, 0, 0], seg = { i: 0, j: 0, k: 0 };
  function value(c, u, len) {
    const t = c.t, n = t.length; let i = 0, k = 0, w = 1; if (u <= t[0]) w = t[0] ? ss(u / t[0]) : 1; else if (u >= t[n - 1]) { i = n - 1; w = len > t[i] ? ss((len - u) / (len - t[i])) : 1; } else { while (u > t[i + 1]) i++; k = c.e[i + 1]((u - t[i]) / (t[i + 1] - t[i] || 1)); }
    const j = k ? i + 1 : i, a = c.v[i], b = c.v[j]; seg.i = i; seg.j = j; seg.k = k; if (c.kd !== 'i') for (let q = 0; q < a.length; q++) V[q] = k ? a[q] + (b[q] - a[q]) * k : a[q];
    if (c.f) { const x = c.w[i], y = c.w[j], s = Math.sin(u * c.f), z = Math.sin(u * c.f * .73 + 1); for (let q = 0; q < 5; q++) { const A = mix(x ? x[q] : 0, y ? y[q] : 0, k) * (q & 1 ? z : s); if (c.kd === 'i') W5[q] = A; else V[q] += A; } } return w;
  }
  const to3 = (a, x, y, z, w, add) => { if (add) { a[0] += x * w; a[1] += y * w; a[2] += z * w; } else { a[0] += (x - a[0]) * w; a[1] += (y - a[1]) * w; a[2] += (z - a[2]) * w; } };
  /** where the hips and the feet are; in the frame of the body, metres. Foot: out, up, forward, heel up, turned out */
  const F = { L: [0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0] }, O = { L: [0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0] }, still = () => { for (const k of LR) F[k].fill(0); return F; };
  const op = (H, k) => { const l = H[k], n = H['n' + k]++; return l[n] || (l[n] = { o: [0, 0, 0] }); };
  function playOn(T, r, a, legs) {
    const D = a.D, q = r.P.q, H = r.hn, full = D.n[1] !== ':' || a.prop ? '' : r.kid ? 'both' : r.ph;
    for (const c of D.tr) {
      if ((c.kd === 'l') !== legs) continue; let w = value(c, a.u, D.len) * a.g; if (w < .002) continue; if ((a.up || r.sat && !/^[sl]/.test(D.n)) && (c.kd === 'h' || c.kd === 'p' || c.p === 'tilt')) continue; const sd = a.mir ? FLIP[c.sd] : c.sd; if (full && (full === 'both' || full === sd) && 'aiwg'.includes(c.kd)) continue; const s = SG[sd], m = a.mir ? -1 : 1, z = a.amp;
      switch (c.kd) {
        case 'c': { const x = V[0] * z, y = V[1] * z * m, l = -V[2] * z * m; if (c.p === 'body') { to3(T.spine, x * .45, y * .45, l * .45, w, c.add); to3(T.chest, x * .55, y * .55, l * .55, w, c.add); } else if (c.p === 'head') { to3(T.neck, x * .3, y * .3, l * .3, w, c.add); to3(T.head, x * .7, y * .7, l * .7, w, c.add); if (!c.add) r.mh = Math.max(r.mh, w); } else to3(T.root, x, y, l, w, c.add); break; }
        case 'a': { to3(T['arm' + sd], -V[0] * z, -s * V[2], s * V[1] * z, w, c.add); to3(T['fore' + sd], -V[3], -s * V[4], 0, w, c.add); if (!c.add) { const h = op(H, sd); h.fk = 1; h.w = w; } break; }
        case 'w': to3(T['hand' + sd], -V[0], -s * V[1], s * V[2], w, c.add); break;
        case 'l': to3(T['leg' + sd], -V[0], s * V[2], s * V[1], w, c.add); to3(T['shin' + sd], V[3], 0, 0, w, c.add); to3(T['foot' + sd], V[4], 0, 0, w, c.add); break;
        case 'h': if (c.add) { r.sx += V[0] * q * m * w; r.bob += V[1] * q * w; r.sz += V[2] * q * w; } else { r.sx = mix(r.sx, V[0] * q * m, w); r.bob = mix(r.bob, V[1] * q, w); r.sz = mix(r.sz, V[2] * q, w); } break;
        case 'p': { const o = O[sd], x = V[0], y = V[2], i = c.v[seg.i], j = c.v[seg.j], go = Math.hypot(x, y) * w * (1 - w) * 4 * .16 + (seg.k ? Math.hypot(j[0] - i[0], j[2] - i[2]) * seg.k * (1 - seg.k) * .64 : 0); o[0] += x * q * w; o[1] += (V[1] * w + go) * q; o[2] += y * q * w; o[3] += V[3] * w; o[4] += V[4] * w; break; }
        case 'i': { const h = op(H, sd), i = c.v[seg.i], j = c.v[seg.j]; h.fk = 0; h.w = w; h.a = i; h.b = j; h.k = seg.k; for (let e = 0; e < 3; e++) h.o[e] = c.f ? W5[e] : 0; break; }
        case 'g': { const g = r.grip[sd]; g[0] = mix(g[0], V[0], w); g[1] = mix(g[1], V[1], w); break; }
        case 'e': r.look[0] = mix(r.look[0], V[0] * m, w); r.look[1] = mix(r.look[1], V[1], w); r.glance = Math.max(r.glance, .3); break;
        case 'f': { const f = r.face; f.s = mix(f.s, V[0], w); f.o = mix(f.o, V[1], w); f.b = mix(f.b, V[2], w); f.tired = mix(f.tired || 0, V[3], w); break; }
      }
    }
  }

  /* ---------- legs: the hips are somewhere, the feet are somewhere, the knees follow ---------- */
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), qC = new THREE.Quaternion(), eu = new THREE.Euler();
  const legSum = T => T.legL[0] + T.legR[0] * 1.7 + T.shinL[0] * 2.3 + T.shinR[0] * 3.1 + T.legL[2] * 4.7 + T.legR[2] * 5.3;
  /** bends both legs so that they reach from the hips (T.root, r.sx, r.bob, r.sz) to the feet in F */
  function legs(T, r) {
    const P = r.P, q = P.q, a = P.hip - P.knee, b = P.knee - P.ank, R = T.root, cx = Math.cos(R[0]), sx = Math.sin(R[0]), cy = Math.cos(R[1]), sy = Math.sin(R[1]), cz = Math.cos(R[2]), sz = Math.sin(R[2]), top = (a + b) * .9992, s0 = [0, 0, 0];
    const m0 = cy * cz, m1 = cx * sz + sx * sy * cz, m2 = sx * sz - cx * sy * cz, foot = (f, s) => { // the ankle over a foot that rolls over its ball or its heel
      const u = f[3], c = Math.cos(u), n = Math.sin(u), l = P.t; let z = 0, y = 0; if (u > 0) { z = .1 * l * (1 - c) + P.ank * n; y = .1 * l * n + P.ank * (c - 1); } else if (u < 0) { z = -.055 * l * (1 - c) + P.ank * n; y = -.055 * l * n + P.ank * (c - 1); }
      const e = s * f[4]; s0[0] = s * (.094 * P.w + f[0]) + Math.sin(e) * z; s0[1] = P.ank + f[1] + y; s0[2] = f[2] + Math.cos(e) * z; };
    // too high for a foot: up on the toes, and what is left over is a jump; too far away for it: the hips give way
    for (const k of LR) { const f = F[k], s = SG[k], X = r.sx + m0 * s * P.hx, Z = r.sz + m2 * s * P.hx, J = P.hip + r.bob + m1 * s * P.hx; foot(f, s); let h = Math.hypot(s0[0] - X, s0[2] - Z), over = J - s0[1] - Math.sqrt(Math.max(.05, top * top - h * h)); if (over < .0005) continue; if (r.gs) { r.bob -= over * clamp(1.4 - f[1] * 30, 0, 1); continue; } const l = Math.min(over, (h > .3 * q ? 1 : .012) * q); r.bob -= l; over -= l; if (over > .0005) { f[3] = Math.max(f[3], Math.asin(Math.min(.62, over / (.1 * P.t))) * 1.02); f[1] += Math.max(0, over - .062 * P.t); } }
    qA.setFromEuler(eu.set(R[0], R[1], R[2], 'XYZ')).invert();
    for (const k of LR) {
      const f = F[k], s = SG[k]; foot(f, s); const x = s0[0] - r.sx, y = s0[1] - P.hip - r.bob, z = s0[2] - r.sz;
      const dx = m0 * x + m1 * y + m2 * z - s * (P.hx + .012 * P.w), dy = -cy * sz * x + (cx * cz - sx * sy * sz) * y + (sx * cz + cx * sy * sz) * z, dz = sy * x - sx * cy * y + cx * cy * z;
      const D = clamp(Math.hypot(dx, dy, dz), Math.abs(a - b) + .12 * q, top), ck = clamp((D * D - a * a - b * b) / (2 * a * b), -1, 1), kn = Math.acos(ck), be = clamp(s * f[4] - R[1], -.8, .8), vy = -a - b * ck, vz = -b * Math.sin(kn), cb = Math.cos(be), sb = Math.sin(be), sg = clamp((vz * sb - dx) / (vy * cb), -.95, .95), y1 = Math.sqrt(1 - sg * sg) * vy, z1 = sg * vy * sb + vz * cb, al = Math.atan2(z1, -y1) - Math.atan2(dz, -dy), g = Math.asin(sg);
      const L = T['leg' + k], S = T['shin' + k], A = T['foot' + k]; L[0] = al; L[1] = be; L[2] = g; S[0] = kn; S[1] = S[2] = 0;
      qB.setFromEuler(eu.set(al, be, g, 'XYZ')); qC.set(Math.sin(kn / 2), 0, 0, Math.cos(kn / 2)); qB.multiply(qC).invert().multiply(qA); qC.setFromEuler(eu.set(f[3], s * f[4], 0, 'YXZ')); qB.multiply(qC); eu.setFromQuaternion(qB, 'XYZ'); A[0] = clamp(eu.x, -1.1, 1.3); A[1] = clamp(eu.y, -.8, .8); A[2] = clamp(eu.z, -.6, .6);
    }
  }
  /** feet stand still on the ground until they are too far from where they should be, then one of them takes a small step.
      go: walking; the feet come out of standing gently, and go back into it with a step */
  const nf = () => ({ x: 0, y: 0, z: 0, a: 0, h: 0, x0: 0, y0: 0, z0: 0, a0: 0, h0: 0, u: 9 }), _p = new THREE.Vector3(), from = f => { f.x0 = f.x; f.y0 = f.y; f.z0 = f.z; f.a0 = f.a; f.h0 = f.h; };
  function stand(r, du, go) {
    const N = r.ft || (r.ft = { on: 0, g: 0, L: nf(), R: nf(), last: 'L' }), g = r.g.position, a = r.g.rotation.y, c = Math.cos(a), s = Math.sin(a), P = r.P, q = P.q; if (go) { if (N.on === 1) { N.g = 0; from(N.L); from(N.R); } N.g = N.on ? Math.min(1, N.g + du * 4.4) : 1; }
    const e = go ? ss(N.g) : 0;
    for (const k of LR) {
      const f = N[k], w = F[k], o = SG[k];
      if (go) { if (e < 1) { const dx = f.x0 - g.x, dz = f.z0 - g.z; w[0] = mix(o * (dx * c - dz * s) - .094 * P.w, w[0], e); w[1] = mix(f.y0, w[1], e); w[2] = mix(dx * s + dz * c, w[2], e); w[3] = mix(f.h0, w[3], e); w[4] = mix(o * turnTo(f.a0 - a), w[4], e); } }
      else {
        const bx = o * (.094 * P.w + w[0]), X = g.x + bx * c + w[2] * s, Z = g.z - bx * s + w[2] * c, A = a + o * w[4];
        if (N.on !== 1) { // out of walking, or out of something else: from where the foot is now
          if (!N.on) { const b = r.b['foot' + k]; if (r.g.parent) { b.updateWorldMatrix(true, false); _p.setFromMatrixPosition(b.matrixWorld); } else _p.set(X, 0, Z); f.x = _p.x; f.z = _p.z; f.y = Math.max(0, _p.y - g.y - P.ank); f.a = A; f.h = 0; }
          const d = Math.hypot(f.x - X, f.z - Z); if (d > 1.2) { f.x = X; f.z = Z; f.y = f.h = 0; f.a = A; f.u = 9; } else { from(f); f.u = d < .02 && f.y < .01 ? 9 : 0; }
          if (k === 'R' && f.u === 0 && N.L.u === 0) (N.L.y0 >= f.y0 ? f : N.L).u = -.75;
        }
        const far = Math.hypot(f.x - X, f.z - Z), ang = turnTo(A - f.a);
        if (f.u >= 1) { if ((far > .06 * q || Math.abs(ang) > .32) && N[FLIP[k]].u >= .7 && du > 0) { from(f); f.u = 0; } else if (far > .34 * q) { const m = 1 - .34 * q / far; f.x += (X - f.x) * m; f.z += (Z - f.z) * m; } if (Math.abs(ang) > .95) f.a = A - Math.sign(ang) * .95; }
        if (f.u < 1) { f.u += du * 3.3; const v = ss(f.u), d = Math.hypot(X - f.x0, Z - f.z0), b = f.u > 0 ? Math.max(0, Math.sin(Math.PI * Math.min(1, f.u))) : 0; f.x = mix(f.x0, X, v); f.z = mix(f.z0, Z, v); f.y = mix(f.y0, 0, v) + b * (.018 + Math.min(.05, d * .16)) * q; f.a = f.a0 + turnTo(A - f.a0) * v; f.h = mix(f.h0, 0, v) + b * .22; }
        const dx = f.x - g.x, dz = f.z - g.z; w[0] = o * (dx * c - dz * s) - .094 * P.w; w[1] += f.y; w[2] = dx * s + dz * c; w[3] += f.h; w[4] = o * turnTo(f.a - a);
      }
      if (go) { const bx = o * (.094 * P.w + w[0]); f.x = g.x + bx * c + w[2] * s; f.z = g.z - bx * s + w[2] * c; f.y = w[1]; f.h = w[3]; f.a = a + o * w[4]; f.u = 9; }
    }
    N.on = go ? e < 1 ? 3 : 2 : 1;
  }

  /* ---------- walking ----------
     D metres per two steps · st part of the time a foot is on the ground · hh height of the hips · bob they go up and down · up a foot is lifted ·
     off the heel when it leaves · heel the toes when it lands · wid feet apart · out toes turned out · sway hips to the side · list hips tilt ·
     yaw hips turn · cy shoulders turn against them · lean chest, back spine, head, hb nod with every step, hl head to the side ·
     arm swing, ao away from the body, ab carried forward, el elbow, es elbow bends with the swing, aw forearm inwards, lag behind the legs ·
     fist · skip hops on every foot · stomp puts the foot down hard ·  one leg that hurts (limp) · zo steps further forward · bp when the hips are lowest */
  const WALK = { D: 1.461, st: .53, hh: .864, bob: .02, up: .072, off: .75, heel: .3, wid: 0, out: .07, sway: .014, list: .042, yaw: .075, cy: .16, lean: .035, back: 0, head: 0, hb: .012, hl: 0, arm: .42, ao: .115, ab: .03, el: .28, es: .34, aw: .12, lag: .3, fist: 0, skip: 0, stomp: 0, limp: 0, zo: 0, bp: .25 };
  const GK = Object.keys(WALK), GI = Object.fromEntries(GK.map((k, i) => [k, i])), GAIT = {}, GBASE = GK.map(k => WALK[k]);
  function gait(o) { for (const k in o) GAIT[k] = o[k].trim().split(/\s+/).map(w => { const m = /^([a-zA-Z]+)([+\-*=])([\d.-]+)$/.exec(w); if (!m || GI[m[1]] === undefined) throw new Error(`gait ${k}: ${w}`); return [GI[m[1]], m[2], +m[3]]; }); }
  /** which gaits apply to r now; from 6n-self.js: what somebody feels and how they always walk */
  let gaitsOf = () => [];
  function gaitNow(r, du) {
    const A = r.ga || (r.ga = { v: GBASE.slice(), to: GBASE.slice(), t: 0, new: 1 }); if ((A.t -= du) <= 0) { A.t = .4; const v = A.to; for (let i = 0; i < v.length; i++) v[i] = GBASE[i]; for (const n of gaitsOf(r)) { const g = GAIT[n]; if (g) for (const [i, o, x] of g) v[i] = o === '=' ? x : o === '*' ? v[i] * x : o === '+' ? v[i] + x : v[i] - x; } }
    const k = A.new ? 1 : 1 - Math.exp(-du * 4); A.new = 0; for (let i = 0; i < A.v.length; i++) A.v[i] += (A.to[i] - A.v[i]) * k; return A.v;
  }
  const hump = (v, a, b) => v <= a || v >= b ? 0 : Math.sin(Math.PI * (v - a) / (b - a)) ** 2;
  /** where one foot is at u (0 it lands, st it leaves, 1 it lands again); in units of a grown-up */
  function footAt(o, u, g, s) {
    const D = g[0], st = g[1], up = g[4], off = g[5], heel = g[6], sk = g[GI.skip], z0 = D * st * .5 - .05 + g[GI.zo]; let z, y = 0, f;
    if (u < st) { f = u < .1 ? -heel * (1 - u * 10) : u < st * .5 ? 0 : off * ((u - st * .5) / (st * .5)) ** 1.7; z = z0 - D * u; }
    else { const w = (u - st) / (1 - st), e = w * w * (3 - 2 * w) * .75 + w * .25, sp = g[GI.stomp]; z = mix(z0 - D * st, z0, e); y = up * Math.sin(Math.PI * w) ** 1.3 + sp * Math.sin(Math.PI * w ** 1.7) ** 1.5; f = mix(off, -heel, Math.min(1, w * 1.5)); }
    if (sk > .01) { // land, hop on the same foot, land again, then the knee comes up high
      let a, b = 0, c; if (u < .16) { a = .2 - D * u; c = u < .08 ? 0 : (u - .08) * 7; } else if (u < .3) { const w = (u - .16) / .14; a = mix(.2 - D * .16, .06, w); b = .1 * Math.sin(Math.PI * w); c = .56 * (1 - w); } else if (u < .5) { a = .06 - D * (u - .3); c = u < .38 ? 0 : .95 * ((u - .38) / .12) ** 1.6; } else { const w = (u - .5) / .5, e = ss(w) * .7 + w * .3; a = mix(.06 - D * .2, .2, e); b = .42 * Math.sin(Math.PI * Math.min(1, w * 1.06)) ** 1.4; c = mix(.95, .1, Math.min(1, w * 1.4)) + .3 * Math.sin(Math.PI * w); } z = mix(z, a, sk); y = mix(y, b, sk); f = mix(f, c, sk); }
    o[0] = g[GI.wid] * s.q; o[1] = y * s.q; o[2] = z * s.q; o[3] = f; o[4] = g[GI.out];
  }
  function walk(T, r, ph) {
    const du = r.du, g = gaitNow(r, du), G = k => g[GI[k]], P = r.P, q = P.q, N = r.ft; if (N && N.on === 1) { const u = g[1] * TWO; r.phase = ph = N.last === 'L' ? u + Math.PI : u; N.last = FLIP[N.last]; } // the first step: one foot is just leaving the ground
    r.gk = WALK.D / g[0]; r.gs = 1; const p = ph, c = Math.cos(p), s = Math.sin(p), c2 = Math.cos(2 * p), sk = G('skip'), base = p / TWO; for (const [k, o] of [['L', 0], ['R', .5]]) { let u = base + o; u -= Math.floor(u); footAt(F[k], u, g, P); }
    let hh = G('hh') - G('bob') * Math.cos(2 * p - G('bp')); const v = (2 * base) % 1, vv = v < 0 ? v + 1 : v; if (sk > .01) hh = mix(hh, .85 + .15 * hump(vv, .24, .68) - .03 * hump(vv, .66, 1.06) - .02 * hump(vv, -.1, .2), sk); const st = G('stomp'); if (st) hh -= .028 * (st / .1) * hump(vv, .02, .34);
    r.bob = (hh - .9) * q; r.sx = (G('sway') * s + G('limp') * .03 * (1 + s)) * q; r.sz = 0; const h = G('list') * s, list = h + G('limp') * .08 * s, y = -G('yaw') * c, cy = G('cy') * c, br = r.turn || 0;
    T.root[0] = 0; T.root[1] = y; T.root[2] = list + br * .5; T.spine[0] = G('back') + .02 * c2; T.spine[1] = -y * .5 + cy * .35; T.spine[2] = -list * .5; T.chest[0] = G('lean') - .015 * Math.cos(2 * p - .8); T.chest[1] = -y * .5 + cy * .65; T.chest[2] = -list * .8 - br * .2;
    const hd = G('hl'); T.neck[0] = G('head') * .35; T.head[0] = G('head') * .65 - (G('lean') + G('back')) * .55 + G('hb') * Math.cos(2 * p - 1.1) * 2; T.head[1] = -(y * 0 + cy) * .85 - br * 1.4; T.head[2] = list * .3 + hd * Math.sin(p - .7) - br * .3;
    const A = G('arm') * (1 - (r.busy || 0)), lag = G('lag'), kk = sk * .5; for (const [k, o] of [['L', 1], ['R', -1]]) { const w = Math.cos(p - lag) * o, fw = Math.max(0, -Math.cos(p - lag - .35) * o), a = T['arm' + k], f = T['fore' + k]; a[0] = A * w * (w < 0 ? .85 : 1) - G('ab'); a[2] = o * (G('ao') + kk * .4 + .05 * Math.abs(w) * A) - list * .4; a[1] = -o * (G('aw') * (.6 + fw)); f[0] = -G('el') - fw * G('es') * (A > .1 ? 1 : .5); f[1] = 0; f[2] = 0; T['hand' + k][0] = -.06 - .1 * Math.cos(p - lag - .9) * o * A; r.grip[k][0] = r.grip[k][1] = G('fist'); }
    r.lk = 1e-9;
  }

  /* ---------- who does what ---------- */
  const SC = {}, ON = {};
  function score(k, o) { const s = SC[k] || (SC[k] = { gap: [6, 16], hold: [14, 40] }); if (o.like) for (const n in SC[o.like]) { const v = SC[o.like][n]; s[n] ??= Array.isArray(v) || typeof v !== 'object' ? v : { ...v }; } for (const n in o) if (n === 'do' || n === 'post' || n === 'legs' || n === 'in' || n === 'out' || typeof o[n] === 'object' && !Array.isArray(o[n])) s[n] = Object.assign(s[n] || {}, typeof o[n] === 'string' ? { [o[n]]: 1 } : o[n]); else s[n] = o[n]; }
  function rnd01(M) { let s = M.s; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; M.s = s >>> 0 || 7; return M.s / 4294967296; }
  const between = (M, a) => a[0] + (a[1] - a[0]) * rnd01(M);
  /** who somebody is, for the weights */
  function whoIs(p, M, o) {
    const r = p._r, n = p.needs, l = p.look, x = p._on ? p.x : r.g.position.x, z = p._on ? p.z : r.g.position.z, out = !roomAt(Math.floor(p.x), Math.floor(p.z)), a = p.age;
    return { p, o, r: () => rnd01(M), pers: p.pers || { neat: 5, outgoing: 5, active: 5, playful: 5, nice: 5 }, age: a, kid: a === 'child' || a === 'toddler', old: a === 'elder', teen: a === 'teen', f: p.g === 'f', feel: M.feel, energy: n?.energy ?? 50, fun: n?.fun ?? 50, hunger: n?.hunger ?? 50, social: n?.social ?? 50, hygiene: n?.hygiene ?? 50, skill: k => p.skills?.[k] || 0, preg: (l.preg || 0) / 2, skirt: r.skirt, long: LONGHAIR.includes(l.hair) || l.hair === 'ponytail', glasses: l.glasses > 0 && l.glasses < 5, beard: l.beard > 1, out, cold: out && isWinter(), rain: out && (WX?.rain || 0) > .1, near: G.people.filter(q => q !== p && !q.away && !q._on === !p._on && Math.hypot(q.x - x, q.z - z) < 4).length, on: p._on?.o?.type ? asT(p._on.o) : '', soft: SOFT[p._on?.o?.type] || 0, table: p._on && !!p._v?.tb, act: p._cur?.a.key || '', hour: hour() };
  }
  /** one of these, by weight; not what came last, and rarely what somebody near is doing */
  function choose(p, M, tab, c) {
    if (!tab) return null; const l = Object.keys(tab); let sum = 0; const w = l.map(k => { let v = typeof tab[k] === 'function' ? +tab[k](c) || 0 : tab[k]; if (v <= 0) return 0; const i = M.mem.lastIndexOf(k); if (l.length > 1 && i >= 0) v *= i === M.mem.length - 1 ? 0 : i > M.mem.length - 4 ? .3 : .8; if (v && c.near) for (const q of G.people) if (q !== p && q._mo?.l.length && Math.hypot(q.x - p.x, q.z - p.z) < 4 && q._mo.l.some(a => a.D.n === k)) v *= .12; sum += v; return v; });
    if (!sum) return null; let x = rnd01(M) * sum, i = 0; while (i < l.length - 1 && (x -= w[i]) > 0) i++; while (!w[i] && i) i--; M.mem.push(l[i]); if (M.mem.length > 8) M.mem.shift(); return l[i] === '-' ? null : l[i];
  }
  const TEMPO = { child: 1.12, toddler: 1.1, elder: .84, happy: 1.08, angry: 1.14, tired: .8, sad: .84 }, SIZE = { child: 1.1, elder: .86, happy: 1.1, angry: 1.1, tired: .84, sad: .85 };
  /** p does this now. o: { layer: 'post' or 'legs', sp, amp, mir } */
  function start(p, n, o = {}) {
    const M = p._mo; if (!M || !n) return null; const D = read(n); if (!D) return null; const e = M.feel, a = { D, u: 0, g: 1, cut: 0, ev: 0, up: 0, sp: (o.sp || 1) * (TEMPO[p.age] || 1) * (TEMPO[e] || 1) * (.92 + .16 * rnd01(M)), amp: (SIZE[p.age] || 1) * (SIZE[e] || 1) * (.93 + .14 * rnd01(M)), mir: D.m && (o.mir ?? rnd01(M) < (p.id % 8 === 3 ? .8 : .3)), n: D.lo ? Math.round(mix(D.lo, D.hi, rnd01(M))) - 1 : 0 };
    if (D.lo > 1e8) a.n = 1e9; M.l.push(a); const k = o.layer || 'act'; if (M[k]) M[k].cut = 1; M[k] = a; if (k !== 'act') { const i = M.l.indexOf(M.act); if (i >= 0) { M.l.splice(i, 1); M.l.push(M.act); } } return a;
  }
  /** what shows of how p feels, in the pose n */
  const feel = (p, n) => n === 'desperate' ? 'loo' : n === 'tired' ? 'tired' : feelOf(p) || (p.needs.energy < -50 ? 'tired' : null);
  const LAY = ['legs', 'post'], letGo = a => { if (a && a.n > 0) a.n = 0; };
  const find = (n, k, o, mv) => (k && SC['act:' + k + '/' + n]) || (o && SC[n + '@' + o]) || (k && !STEPS[n] && SC['act:' + k]) || (mv && (SC['mv:' + mv.k + ':' + (mv.i ? 1 : 0)] || SC['mv:*:' + (mv.i ? 1 : 0)])) || SC['pose:' + n] || null;
  function direct(p, r, n, du, far) {
    const M = p._mo || (p._mo = { n: '', c: 0, o: 0, mv: 0, S: null, sub: '', l: [], post: null, legs: null, act: null, t: 0, tpost: 0, tlegs: 0, mem: [], feel: null, s: (p.id * 7919 + Math.floor(G.t) * 31 + 77) >>> 0 }); for (let i = 0; i < 3 && !M.warm; i++) rnd01(M); M.warm = 1;
    const o = p._use || p._on?.o || null, c = p._cur, mv = r.mv || 0, mk = mv ? mv.k : 0, fe = feel(p, n), busy = p._v?.path.length && !STEPS[n];
    if (M.n !== n || M.c !== c || M.o !== o || M.mv !== mk) {
      const S = busy ? null : find(n, c?.a.key, o?.type, mv); M.n = n; M.c = c; M.o = o; M.mv = mk;
      if (S !== M.S) { const was = M.S, k = S && was && S.fam && S.fam === was.fam; M.S = S; M.sub = ''; if (M.act) { M.act.cut = 1; M.act = null; } if (!k) for (const l of LAY) if (M[l]) { M[l].cut = 1; M[l] = null; } M.feel = fe; if (was?.out && !busy) { const x = choose(p, M, was.out, whoIs(p, M, o)); const a = start(p, x); if (a) a.up = 1; } M.tpost = M.tlegs = S?.wait ?? .4; M.t = S ? S.do && S.gap[1] < 3 ? .05 : between(M, S.gap) * .6 : 0; if (S?.in) { start(p, choose(p, M, S.in, whoIs(p, M, o))); M.t = 0; } }
    }
    if (M.feel !== fe) { M.feel = fe; letGo(M.post); letGo(M.legs); M.tpost = M.tlegs = .8; if (M.t > 4) M.t = 1.5; }
    const S = M.S; if (S && du > 0 && !busy) {
      let D = S; if (S.sub) { const k = S.sub(p, M) || ''; if (k !== M.sub) { M.sub = k; if (M.act) { letGo(M.act); M.act.cut = .5; } M.t = S[k]?.lead ?? .1; } D = S[k] || S; }
      for (const l of LAY) if (S[l] && (M['t' + l] -= du) <= 0) { const x = choose(p, M, S[l], whoIs(p, M, o)); if (x) start(p, x, { layer: l }); else if (M[l]) { letGo(M[l]); M[l] = null; } M['t' + l] = between(M, S.hold); }
      if (!far && !M.act && (M.t -= du) <= 0) { if (D.do) { const x = choose(p, M, D.do, whoIs(p, M, o)); if (x) start(p, x, D); } M.t = between(M, D.gap || S.gap) * (M.feel ? .7 : 1); }
    }
    for (let i = 0; i < M.l.length; i++) { const a = M.l[i], D = a.D; a.u += du * a.sp; if (a.n > 0 && a.u >= D.e) { a.u -= D.e - D.s; a.n--; while (a.ev && D.ev[a.ev - 1][0] >= D.s) a.ev--; } while (a.ev < D.ev.length && a.u >= D.ev[a.ev][0]) happen(p, r, D.ev[a.ev++], D, a); if (a.cut) a.g -= du * 4.4 * a.cut; if (a.g <= 0 || a.u >= D.len) { M.l.splice(i--, 1); if (a === M.act) M.act = null; for (const l of LAY) if (a === M[l]) M[l] = null; if (a.prop && r.propName === a.prop) setProp(r, null); } } return M;
  }
  function happen(p, r, [t, k, v], D, a) {
    if (a.cut) return; if (k === 'do') ON[v]?.(p); else if (k === 'face') { if (LOOKS[v]) grimace(p, v, Math.max(.8, D.len - t)); } else if (k === 'prop') { if (v === '-') { if (a.prop) setProp(r, null); a.prop = null; } else if (!r.propName && PROPS[v]) { setProp(r, v); a.prop = v; } } else if (speed === 1) { if (Voice.ACT[v]) Voice.act(p, v, .45); else snd(v, p); }
  }

  /** called by animate() after the pose: T is what the pose wants, everything here changes it. y: height of what is stood on */
  function run(T, r, name, y) {
    const p = r.who, H = (r.sat = SIT[name], r.hn) || (r.hn = { L: [], R: [], nL: 0, nR: 0 }), du = r.du; r.mh = H.nL = H.nR = 0; let M = null; if (!r.gs) { r.gk = 1; r.grip.L.fill(0); r.grip.R.fill(0); } if (r.ph) { const g = r.propName === 'plate' ? .12 : r.ph === 'both' ? .3 : .72; for (const k of LR) if (r.ph === k || r.ph === 'both') r.grip[k].fill(g); }
    if (p && G && p.pers && !p.ghost && p.age !== 'baby' && !(film?.F.pose && film.l?.includes(p))) { const g = r.g.position, c = camera.position, d = (c.x - g.x) ** 2 + (c.z - wzOf(g.z)) ** 2; r.far = d > (r.far ? 28 : 31) ** 2; M = direct(p, r, name, du, r.far); }
    for (const k of LR) O[k].fill(0); if (M) for (const a of M.l) playOn(T, r, a, false); r.rate = 11 + (M?.act ? 14 * M.act.g : 0);
    // legs that the pose has bent itself stay as they are
    const own = r.drop || r.plant || r.hop || SIT[name] || LIE[name] || Math.abs(legSum(T) - r.lk) > 1e-6;
    if (own) { if (r.ft) r.ft.on = 0; if (r.sat) { r.up += r.bob; r.bob = 0; } } else {
      const go = r.gs, h = r.hs || (r.hs = [0, 0, 0, 0, 0, 0]), c = r.cur.root, R = T.root; if (!go && !r.lk) still(); if (!r.ft?.on) { h[0] = c[0]; h[1] = c[1]; h[2] = c[2]; h[3] = r.body.position.x; h[4] = r.y - y; h[5] = r.bz; if (Math.abs(h[4]) > 1) h[4] = 0; }
      stand(r, du, go); let k = 1 - Math.exp(-r.dt * r.rate); if (go) k += (1 - k) * ss(r.ft.g); const to = [R[0], R[1], R[2], r.sx, r.bob, r.sz]; for (let i = 0; i < 6; i++) h[i] += (to[i] - h[i]) * k; R[0] = h[0]; R[1] = h[1]; R[2] = h[2]; r.sx = h[3]; r.bob = h[4]; r.sz = h[5];
      for (const k of LR) for (let i = 0; i < 5; i++) F[k][i] += O[k][i]; legs(T, r); r.gait = 1;
    }
    if (M) for (const a of M.l) playOn(T, r, a, true);
  }

  /* ---------- hands ---------- */
  const C = {}, at = (b, x, y, z) => { const p = C.v; p.set(x, y, z).applyMatrix4(b.matrixWorld); return p; };
  const hd = (x, y, z) => { C.v.set(x, y, z).applyMatrix4(C.r.H.matrixWorld); }, ch = (x, y, z) => { at(C.r.b.chest, x, (y - 1.24) * C.q, z); }, hip = (x, y, z) => { at(C.r.b.root, x, (y - .9) * C.q, z); };
  const front = (k, z) => Math.max(z * C.t * C.fat, (C.r.front?.[k] || 0) + z * C.t - .125 * C.t), joint = (n, up) => { const b = C.r.b[n]; b.updateWorldMatrix(true, false); C.v.setFromMatrixPosition(b.matrixWorld); C.v.y += up * C.t; };
  /** puts C.v where the palm goes and returns how the hand is held. s: 1 left, -1 right */
  const PLACE = {
    mouth: s => { hd(s * .05, -.095, .128); return 'cover'; }, chin: s => { hd(s * .006, -.122, .102); return 'face'; }, cheek: s => { hd(s * .062, -.062, .082); return 'cheek'; }, nose: s => { hd(s * .012, -.105, .13); return 'face'; }, eye: s => { hd(s * .048, -.04, .122); return 'face'; }, brow: s => { hd(s * .012, .05, .116); return 'face'; }, temple: s => { hd(s * .088, .03, .06); return 'cheek'; }, ear: s => { hd(s * .108, -.02, .015); return 'ear'; },
    crown: s => { hd(s * .05, .148, .0); return 'crown'; }, nape: s => { hd(s * .045, -.045, -.115); return 'crown'; }, neck: s => { hd(s * .062, -.13, .03); return 'cheek'; }, hair: s => { hd(s * .104, -.03, .02); return 'ear'; },
    heart: s => { ch(-s * .03, 1.25, front(1, .15 + C.bust)); return 'chest'; }, belly: s => { hip(s * .02, 1.03, front(0, .15)); return 'chest'; }, shoulder: s => { ch(-s * C.P.shx * .95, 1.36, .05 * C.t); return 'chest'; }, arm: s => { ch(-s * (C.P.shx + .035 * C.t), 1.24, .055 * C.t); return 'cross'; }, elbow: s => { joint('fore' + (s > 0 ? 'R' : 'L'), 0); C.v.addScaledVector(C.f, .045 * C.t); return 'cross'; }, wrist: s => { joint('hand' + (s > 0 ? 'R' : 'L'), .02); return 'down'; },
    hip: s => { hip(s * Math.max(.162 * C.t * C.fat, (C.r.hipW || 0) + .022), 1.03, .012); return 'akimbo'; }, pocket: s => { if (C.r.skirt || /kilt/.test(C.p.look.bottom)) return PLACE.side(s); hip(s * ((C.r.seatW || .16 * C.t * C.fat) - .034 * C.t), .865, .045 * C.t); return 'pocket'; }, cross: s => { if (s > 0) ch(-.1 * C.t, 1.19, front(1, .158 + C.bust)); else ch(.105 * C.t, 1.165, front(1, .19 + C.bust)); return 'cross'; }, clasp: s => { hip(s > 0 ? .028 : -.022, s > 0 ? .91 : .895, front(0, s > 0 ? .165 : .18)); return 'clasp'; },
    behind: s => { hip(s * .03, s > 0 ? .95 : .98, -(.15 + .02 * (s < 0)) * C.t); return 'behind'; }, small: s => { hip(s * .055, 1.06, -.125 * C.t); return 'small'; }, side: s => { hip(s * (Math.max(.17 * C.t, C.r.hipW || 0) + .06), .86, .06); return 'side'; }, front: s => { ch(s * .13, 1.12, .33 * C.q); return 'in'; }, up: s => { ch(s * .16, 1.86, .1 * C.q); return 'fwd'; },
    lap: s => { const n = C.r.b.shinL.position.y; hip(s * .02, .985 + (s < 0 ? .012 : 0), Math.max(.2 * C.q, (C.r.front?.[0] || 0) + .05)); return 'lap'; }, thigh: s => { limb(s, .62, .088); return 'down'; }, knee: s => { limb(s, .93, .088); return 'down'; }, oknee: s => { limb(-s, .93, .1); return 'down'; }, shin: s => { limb(-s, 1.05, .06); C.v.y -= .08 * C.q; C.v.addScaledVector(C.f, .06 * C.t); return 'clasp'; },
    rest: s => { const o = C.p._on?.o; if (!o?.type || OBJ[o.type].bare || !['armchair', 'sofa', 'recliner'].includes(asT(o))) return PLACE.thigh(s); side(o, s * 9); C.v.addScaledVector(C.f, .16); C.v.y = C.g.y + .665; return 'down'; }, back: s => { const o = C.p._on?.o; if (!o?.type || !side(o, s * .47 * C.q)) return PLACE.rest(s); C.v.addScaledVector(C.f, -.34); C.v.y = C.hy + .43 * C.q; return 'sofa'; }, table: s => { C.v.set(C.g.x + C.f.x * .42 + C.f.z * s * .17, C.g.y + .775, C.g.z + C.f.z * .42 - C.f.x * s * .17); return 'down'; },
    thing: s => { const b = s > 0 ? C.bL : C.bR, o = s > 0 ? C.bR : C.bL; if (b) { C.v.copy(b[0]); return b[1]; } if (o) { const d = (o[0].x - C.g.x) * C.f.z - (o[0].z - C.g.z) * C.f.x; C.v.copy(o[0]); C.v.x -= 2 * d * C.f.z; C.v.z += 2 * d * C.f.x; return o[1]; } return PLACE.front(s); },
  };
  Object.assign(HOLD, { cover: [[.95, .4, .05], [.15, 0, -1]], behind: [[.75, -.6, 0], [.1, .1, -1]], small: [[.8, -.45, -.1], [0, .1, 1]], lean: [[-.15, 1, .1], [.7, 0, -.4]], sofa: [[-1, -.15, -.1], [0, -1, .1]], side: [[.05, -1, .15], [1, 0, 0]] }); Object.assign(ELBOW, { cover: [.8, -.75, .1], behind: [1, -.1, -.5], small: [1, -.05, -.45], sofa: [.5, -.8, -.3], lean: [.35, -1, .25], side: [.8, 0, -.6] });
  /** C.v = beside p on a seat, l metres to the left, but no further than its arms; true if it does not come to that */
  const side = (o, l) => { const [x, z] = center(o), g = C.g, h = Math.max(...foot(o)) / 2 - .14, m = (g.x - x) * C.f.z - (g.z - z) * C.f.x, k = clamp(m + l, -h, h) - m; C.v.set(g.x + C.f.z * k, 0, g.z - C.f.x * k); return Math.abs(k - l) < .02; };
  /** a point on top of the leg of side s: k = 0 at the hip, 1 at the knee */
  const limb = (s, k, up) => { const n = s > 0 ? 'L' : 'R', a = C.r.b['leg' + n], b = C.r.b['shin' + n]; b.updateWorldMatrix(true, false); C.v.setFromMatrixPosition(a.matrixWorld); C.v2.setFromMatrixPosition(b.matrixWorld); C.v.lerp(C.v2, k); C.v.y += up * C.t; };
  const THEM = { head: (m, s) => [m.r.b.head, s * .02, .17, 0, 'crown'], shoulder: (m, s) => [m.r.b.chest, -s * m.r.P.shx * .95, (1.385 - 1.24) * m.r.P.q + .03, .02, 'crown'], arm: (m, s) => [m.r.b['arm' + (s > 0 ? 'R' : 'L')], 0, -.12 * m.r.P.q, .05, 'in'], back: (m, s) => [m.r.b.chest, 0, .02, -.14 * m.r.P.w, 'back'], hand: (m, s) => [m.r.b['hand' + (s > 0 ? 'R' : 'L')], 0, -.06, .02, 'in'] };
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(); C.v2 = new THREE.Vector3(); C.f = new THREE.Vector3();
  function spot(out, e, k) {
    const s = SG[k]; C.v = out; let how, o = e.o; if (e.pl.startsWith('them.')) { const m = C.p._mv?.m || C.p._hold || C.p._v?.pr?.[0], R = m?._r; if (!R) how = PLACE.front(s); else { const [b, x, y, z, h] = THEM[e.pl.slice(5)]({ r: R }, s); b.updateWorldMatrix(true, false); at(b, x, y, z); how = h; } } else how = PLACE[e.pl](s);
    if (o[0] || o[1] || o[2]) { const q = C.q, x = o[0] * s * q; out.x += x * C.cs + o[2] * q * C.sn; out.y += o[1] * q; out.z += -x * C.sn + o[2] * q * C.cs; } return e.how || how;
  }
  /** called by grips(): L and R are where the pose wants the hands ([point, hold] or nothing); returns the same with what the phrases want */
  const out1 = { L: [new THREE.Vector3(), 'in', 0, 1], R: [new THREE.Vector3(), 'in', 0, 1] };
  function hands(p, L, R, hy) {
    const r = p._r, H = r.hn; if (!H || !(H.nL || H.nR)) return [L, R]; const P = r.P; C.p = p; C.r = r; C.P = P; C.q = P.q; C.t = P.t; C.g = r.g.position; C.hy = hy + C.g.y; C.cs = Math.cos(r.g.rotation.y); C.sn = Math.sin(r.g.rotation.y); C.f.set(C.sn, 0, C.cs); C.fat = 1 + .1 * Math.max(0, P.bu); C.bust = P.f ? .025 : 0; C.bL = L; C.bR = R; const res = [L, R];
    for (let i = 0; i < 2; i++) {
      const k = LR[i], n = H['n' + k], l = H[k], base = i ? R : L; if (!n) continue; const o = out1[k]; let cw = base ? 1 : 0, how = base?.[1], rate = 1; if (base) o[0].copy(base[0]);
      for (let j = 0; j < n; j++) { const h = l[j]; if (h.fk) { cw *= 1 - h.w; continue; } let e = spot(_a, h.a, k); if (h.k && h.b !== h.a) { const e2 = spot(_b, h.b, k); _a.lerp(_b, h.k); if (h.k > .5) e = e2; } const w = h.w, W = h.o; if (W[0] || W[1] || W[2]) { const x = W[0] * SG[k] * C.q; _a.x += x * C.cs + W[2] * C.q * C.sn; _a.y += W[1] * C.q; _a.z += -x * C.sn + W[2] * C.q * C.cs; } const cn = cw + (1 - cw) * w; if (cw > .001) o[0].lerp(_a, w / cn * (cw < 1 ? 1 : 1)); else o[0].copy(_a); if (w > .5 || !how) how = e; cw = cn; rate = 2; }
      o[1] = how || 'in'; o[2] = cw; o[3] = rate; res[i] = cw > .01 ? o : null;
    } return res;
  }
  /** p plays this phrase now, whatever else they do; for things that happen to somebody. False: they are too busy */
  function play(p, n, o) { if (!p._r || p.away) return false; if (!p._mo) direct(p, p._r, p._show || 'idle', 0); return !!start(p, n, o); }
  return { feel, phrases: o => Object.assign(PH, o), score, gait, on: o => Object.assign(ON, o), play, run, walk, hands, legs, legSum, read, PH, SC, GAIT, FACES, PLACE, F, still, set gaits(f) { gaitsOf = f; } };
})();
