/* ============================================================
   Things to do at home, part 2: how people move and what they hold.
   POSE bends the body, HANDS says where the palms go, GEAR what is carried
   along: a violin under the chin, a bicycle under the seat, a cue in both hands.
   r.act runs from 0 to 1 while somebody has a go (p._act = when it began).
   ============================================================ */
const playUp = new THREE.Vector3(0, 1, 0), playM = new THREE.Matrix4(), playQ = new THREE.Quaternion(), playV = new THREE.Vector3(), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k, 0, 1)));
/** turns the y axis of a thing to y and its front to z */
const playLay = (y, z) => { const Y = new THREE.Vector3(...y).normalize(), Z = new THREE.Vector3(...z), X = new THREE.Vector3().crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };
const playLotus = T => { T.legL[0] = T.legR[0] = -2.45; T.legL[1] = .68; T.legR[1] = -.68; T.legL[2] = 1.39; T.legR[2] = -1.39; T.shinL[0] = T.shinR[0] = 2.55; T.footL[0] = T.footR[0] = .5; T.spine[0] = .1; }, playKneel = (T, r) => { T.legL[0] = T.legR[0] = -.12; T.shinL[0] = T.shinR[0] = 1.69; T.footL[0] = T.footR[0] = .7; r.drop = .415 * r.P.q; }, playStand = (T, w = .16) => { T.legL[2] = w; T.legR[2] = -w; T.legL[0] = T.legR[0] = -.16; T.shinL[0] = T.shinR[0] = .3; T.footL[0] = T.footR[0] = -.14; }, playArms = (T, a = -.6, f = -1.1) => { T.armL[0] = T.armR[0] = a; T.foreL[0] = T.foreR[0] = f; };
Object.assign(POSE, {
  cardplay(T, t, r) { sitLegs(T); playArms(T); T.head[0] = .2; T.head[1] = sin(t * .5 + r.seed) * .3 * (sin(t * .21 + r.seed) > .3 ? 1 : 0); T.chest[0] = .06; if (r.act >= 0) T.chest[0] += sin(r.act * Math.PI) * .12; },
  dicey(T, t, r) { sitLegs(T); playArms(T); T.head[0] = .12; T.chest[2] = r.act >= 0 && r.act < .6 ? sin(t * 16) * .03 : 0; T.head[1] = sin(t * .4 + r.seed) * .25; },
  darts(T, t, r) { POSE.idle(T, t, r); T.root[1] = .35; T.head[1] = -.3; T.legL[2] = .12; T.legR[2] = -.12; T.legR[0] = -.12; T.armL[0] = .1; const u = r.act; if (u >= 0) { T.chest[0] = u < .55 ? -.04 : .1; T.root[2] = -.03; } },
  cue(T, t, r) { const k = r.act >= 0 ? 1 : 0; T.legL[0] = k ? -.35 : -.1; T.shinL[0] = k ? .45 : .1; T.legR[0] = k ? .3 : 0; T.shinR[0] = k ? .2 : .1; T.spine[0] = k * .62; T.chest[0] = k * .42; T.head[0] = -k * .6; T.neck[0] = -k * .3; T.head[1] = k ? 0 : sin(t * .4 + r.seed) * .2; r.drop = k * .05 * r.P.q; },
  foos(T, t, r) { playStand(T, .14); T.chest[0] = .2; T.head[0] = .28; T.root[2] = sin(t * 3.1 + r.seed) * .05; T.chest[1] = sin(t * 5.3) * .1; playArms(T, -.6, -1); },
  racket(T, t, r) { const u = r.act, s = u >= 0 ? sin(u * Math.PI) : 0; playStand(T, .2); r.bob = -.03 + abs(sin(t * 4 + r.seed)) * .025; T.root[1] = u >= 0 ? (u < .4 ? -.45 * ease(u / .4) : -.45 + .9 * ease((u - .4) / .25)) : 0; T.chest[1] = T.root[1] * .5; T.head[1] = -T.root[1]; T.chest[0] = .14 + s * .1; playArms(T, -.5, -1.2); },
  smash(T, t, r) { POSE.racket(T, t, r); const u = r.act; if (u >= 0) { r.bob += sin(u * Math.PI) * .14; T.head[0] = -.3 * sin(u * Math.PI); } },
  padsit(T, t, r) { playLotus(T); playArms(T); const k = sin(t * .8 + r.seed); T.chest[2] = k * .12; T.chest[0] = .16 + (sin(t * .37 + r.seed) > .5 ? .14 : 0); T.head[0] = -.06; T.head[2] = k * .1; if (r.act >= 0) { T.chest[0] = -.1; T.head[0] = -.2; r.bob = abs(sin(t * 9)) * .03; } },
  puzzle(T, t, r) { playLotus(T); playArms(T, -.7, -.8); T.chest[0] = .3; T.head[0] = .25; T.head[1] = sin(t * .5 + r.seed) * .25; },
  lotus(T, t, r) { playLotus(T); playArms(T, -.4, -1); T.head[1] = sin(t * .4 + r.seed) * .2; T.head[0] = .05; },
  lotusread(T, t, r) { playLotus(T); T.armL[0] = T.armR[0] = -.62; T.foreL[0] = T.foreR[0] = -1.25; T.armL[2] = -.12; T.armR[2] = .12; T.head[0] = .34; },
  floor(T, t, r) { playKneel(T, r); T.spine[0] = .2; T.head[0] = .3; T.head[1] = sin(t * .6 + r.seed) * .15; playArms(T, -.9, -.6); },
  hop(T, t, r) { const s = abs(sin(t * 5.2)); r.bob = s * .2 * r.P.q; T.legL[0] = -.95; T.shinL[0] = 1.75; T.legR[0] = -.3 * (1 - s); T.shinR[0] = .62 * (1 - s); T.footR[0] = .25 * s; T.armL[2] = .95 + sin(t * 5) * .2; T.armR[2] = -.95 + sin(t * 5) * .2; T.head[0] = .2; },
  skip(T, t, r) { const f = t * 6.2, s = Math.max(0, sin(f)); r.bob = s * .13 * r.P.q; T.legL[0] = T.legR[0] = -.22 * (1 - s); T.shinL[0] = T.shinR[0] = .46 * (1 - s); T.footL[0] = T.footR[0] = -.2 + .5 * s; playArms(T, -.12, -.75); T.armL[2] = .3; T.armR[2] = -.3; T.head[0] = -.05; },
  tangle(T, t, r) { POSE.idle(T, t, r); T.chest[0] = .35; T.head[0] = .3; T.legL[0] = -.4; T.shinL[0] = .8; T.root[2] = sin(t * 5) * .1; },
  tramp(T, t, r) { const f = t * 2.5 + r.seed, s = abs(sin(f)), h = r.jump || .5, n = Math.floor(f / Math.PI) % 4; r.bob = s * h - .06 * (1 - s); const u = s > .5 ? (s - .5) * 2 : 0; T.legL[0] = T.legR[0] = -.3 * (1 - s); T.shinL[0] = T.shinR[0] = .6 * (1 - s); if (r.sk > 2 && n === 1) { T.legL[2] = u * .7; T.legR[2] = -u * .7; T.armL[2] = .3 + u * 2; T.armR[2] = -.3 - u * 2; } else if (r.sk > 1 && n === 2) { T.legL[0] = T.legR[0] = -1.5 * u; T.shinL[0] = T.shinR[0] = 1.9 * u; playArms(T, -.8 * u, -1.2 * u); } else if (r.sk > 4 && n === 3) T.root[1] = ease(u) * 3.1; else { T.armL[2] = .4 + s * 1.7; T.armR[2] = -.4 - s * 1.7; } T.head[0] = -.1; },
  dribble(T, t, r) { const u = r.act; if (u < 0) { playStand(T, .12); T.spine[0] = .22; T.head[0] = -.12; T.armR[0] = -.5; T.foreR[0] = -.7 + sin(t * 7) * .25; T.armL[2] = .4; T.foreL[0] = -.9; return; } const k = ease(u / .45); T.legL[0] = T.legR[0] = -.5 * (1 - k); T.shinL[0] = T.shinR[0] = (1 - k); r.drop = .1 * (1 - k) * r.P.q; r.bob = u > .4 ? sin(clamp((u - .4) / .4, 0, 1) * Math.PI) * .16 : 0; playArms(T, -1.6 - k * 1.1, -1.2 + k); T.head[0] = -.4; },
  kick(T, t, r) { const u = r.act; if (u < 0) { POSE.idle(T, t, r); playStand(T, .1); T.head[0] = .1; r.bob = abs(sin(t * 3)) * .015; return; } const w = u < .35 ? ease(u / .35) : 1 - ease((u - .35) / .2) * 2.1; T.legR[0] = w * .8; T.shinR[0] = Math.max(.1, w * 1.1); T.legL[0] = -.2; T.shinL[0] = .3; T.root[1] = w * .25; T.armL[0] = -w * .7; T.armR[0] = w * .6; T.armL[2] = .5; T.armR[2] = -.5; T.chest[0] = .12; T.head[0] = .15; },
  keeper(T, t, r) { playStand(T, .24); T.spine[0] = .2; T.root[2] = sin(t * 2.2) * .06; const u = r.act, s = r.side || 1; if (u >= 0) { const k = sin(u * Math.PI); T.root[2] = -s * k * .9; r.bob = k * .3; T.armL[2] = T.armR[2] = 0; T.armL[0] = T.armR[0] = -2.7 * k; return; } T.armL[2] = .8; T.armR[2] = -.8; playArms(T, -.7, -.6); },
  bowl(T, t, r) { const u = r.act; if (u < 0) { POSE.idle(T, t, r); T.armL[2] = .45; T.foreL[2] = -1.2; T.head[0] = .16; return; } const k = sin(clamp(u / .8, 0, 1) * Math.PI); T.legL[0] = -.7 * k; T.shinL[0] = 1.1 * k; T.legR[0] = .3 * k; T.shinR[0] = .8 * k; T.spine[0] = .4 * k; T.head[0] = -.3 * k; r.drop = .17 * k * r.P.q; T.armR[0] = u < .35 ? ease(u / .35) * .8 : .8 - ease((u - .35) / .2) * 2.1; T.foreR[0] = -.1; T.armL[2] = .5 * k; },
  kiteup(T, t, r) { playStand(T, .14); T.chest[0] = -.14; T.head[0] = -.42; T.head[1] = sin(t * .7) * .25; T.root[2] = sin(t * .9) * .05; playArms(T, -1.1, -1); },
  count(T, t, r) { POSE.idle(T, t, r); T.head[0] = .25; T.chest[0] = .1; playArms(T, -1.3, -2.2); r.bob = abs(sin(t * 3)) * .008; },
  duck(T, t, r) { POSE.crouch(T, t, r); T.head[0] = .3 + sin(t * .9) * .15; T.head[1] = sin(t * .7) * .5; playArms(T, -1.2, -1.9); T.root[2] = sin(t * 11) * (sin(t * .5) > .6 ? .012 : 0); },
  dangle(T, t, r) { sitLegs(T); T.shinL[0] = 1.3 + sin(t * 1.7 + r.seed) * .35; T.shinR[0] = 1.3 - sin(t * 1.7 + r.seed) * .35; T.head[1] = sin(t * .4 + r.seed) * .5; T.head[0] = .1; T.armL[2] = .25; T.armR[2] = -.25; },
  violins(T, t, r) { POSE.idle(T, t, r); T.head[1] = .35; T.head[2] = -.22; T.head[0] = .08; T.root[2] = sin(t * 1.5) * .05; T.chest[1] = sin(t * 1.1) * .08; },
  bassist(T, t, r) { POSE.idle(T, t, r); T.head[0] = .12 + abs(sin(t * 4.4)) * .06; T.head[1] = .15; T.root[2] = sin(t * 2.2) * .04; T.chest[0] = .08; },
  squeeze(T, t, r) { POSE.idle(T, t, r); T.root[2] = sin(t * 1.6) * .05; T.chest[1] = sin(t * 1.6) * .1; T.head[2] = -sin(t * 1.6) * .1; r.bob = abs(sin(t * 3.2)) * .012; },
  blow(T, t, r) { POSE.idle(T, t, r); T.head[1] = 0; T.head[0] = -.06; T.chest[0] = -.1 + sin(t * 1.1) * .06; T.root[2] = sin(t * 1.3) * .04; r.bob = abs(sin(t * 2.6)) * .01; },
  croon(T, t, r) { T.head[0] = -.14 + sin(t * 1.4) * .06; T.chest[2] = sin(t * 1.4) * .09; T.root[2] = sin(t * 1.4) * .05; T.legL[0] = -.1; T.shinL[0] = .2 + sin(t * 2.8) * .1; T.armL[2] = .9 + sin(t * .9) * .4; T.armL[0] = -.4; T.foreL[0] = -.4; },
  keys(T, t, r) { POSE.idle(T, t, r); T.chest[0] = .14; T.head[0] = .16 + abs(sin(t * 4.2)) * .08; T.root[2] = sin(t * 2.1) * .06; T.shinL[0] = .15 + abs(sin(t * 4.2)) * .2; T.legL[0] = -.08; },
  tray(T, t, r) { sitLegs(T); T.legL[2] = .25; T.legR[2] = -.25; T.shinL[0] = 1.2 + sin(t * 3) * .3; T.shinR[0] = 1.2 - sin(t * 3) * .3; T.head[1] = sin(t * .8 + r.seed) * .35; T.head[0] = r.act >= 0 ? -.12 : .08; playArms(T, -.7, -.9); },
  potty(T, t, r) { sitLegs(T); T.legL[0] = T.legR[0] = -1.75; T.shinL[0] = T.shinR[0] = 2; T.legL[2] = .28; T.legR[2] = -.28; T.spine[0] = .25; T.head[0] = -.1; T.chest[2] = sin(t * 14) * (sin(t * .8) > .5 ? .02 : 0); playArms(T, -.8, -1.2); },
  rodeo(T, t, r) { sitLegs(T); T.legL[0] = T.legR[0] = -.9; T.legL[2] = .4; T.legR[2] = -.4; T.shinL[0] = T.shinR[0] = 1.2; T.root[0] = r.sway = sin(t * 3.4) * .17; T.chest[0] = -T.root[0] * .5; T.head[0] = -T.root[0] * .5; },
  draw(T, t, r) { sitLegs(T); T.legL[0] = T.legR[0] = -1.55; T.shinL[0] = T.shinR[0] = 1.6; T.chest[0] = .3; T.head[0] = .34; T.head[2] = .14; T.head[1] = .15; playArms(T, -.7, -.9); },
  sew(T, t, r) { sitLegs(T); T.chest[0] = .2; T.head[0] = .3; playArms(T); T.footR[0] = -.1 + sin(t * 8) * .06; },
  typist(T, t, r) { sitLegs(T); playArms(T, -.62, -1.02); T.head[0] = .1 + (sin(t * .5) > .7 ? -.25 : 0); T.head[1] = sin(t * .31 + r.seed) * .15; T.chest[0] = .08; },
  pen(T, t, r) { sitLegs(T); playArms(T); T.chest[0] = .24; const k = sin(t * .33 + r.seed) > .6; T.head[0] = k ? -.15 : .32; T.head[1] = k ? .3 : .08; T.head[2] = .08; },
  dab(T, t, r) { POSE.pen(T, t, r); T.chest[0] = .18; T.head[0] = .18; T.head[2] = sin(t * .4) * .1; },
  throwpot(T, t, r) { sitLegs(T); T.legL[2] = .36; T.legR[2] = -.36; T.legL[0] = T.legR[0] = -1.35; T.chest[0] = .34; T.head[0] = .28; playArms(T, -.7, -.7); T.head[1] = sin(t * .5) * .08; },
  tweezer(T, t, r) { sitLegs(T); T.chest[0] = .3; T.head[0] = .2; T.head[2] = .06; playArms(T); r.bob = 0; },
  tuner(T, t, r) { sitLegs(T); T.chest[0] = .12; T.head[2] = -.12 + sin(t * .4) * .08; T.head[1] = -.15; playArms(T); },
  kneaded(T, t, r) { sitLegs(T); const k = r.act >= 0 ? 3 : 1; r.bob = sin(t * 43) * .004 * k; T.chest[0] = -.12 + sin(t * 2.2) * .05 * k; T.chest[2] = sin(t * 31) * .012 * k; T.head[2] = sin(t * 27) * .03 * k; T.head[0] = -.12; T.shinL[0] = T.shinR[0] = 1.15; playArms(T, -.2, -1); },
  lounge(T, t, r) { T.chest[0] = .34; T.spine[0] = .16; T.neck[0] = .2; T.head[0] = -.05; T.legL[0] = T.legR[0] = -.34; T.shinL[0] = .1; T.shinR[0] = .5; T.legR[0] = -.62; T.armL[2] = .3; T.armR[2] = -2.5; T.foreR[2] = -1.6; T.root[2] = 0; },
  fireside(T, t, r) { sitLegs(T); T.legL[0] = T.legR[0] = -1.62; T.shinL[0] = T.shinR[0] = 1.62; T.chest[0] = .16; T.head[0] = .06; T.head[1] = sin(t * .4 + r.seed) * .35; playArms(T); },
  peg(T, t, r) { POSE.idle(T, t, r); T.head[0] = -.28; T.chest[0] = -.06; T.head[1] = sin(t * .7) * .2; playArms(T, -2.3, -.5); },
  dig(T, t, r) { const s = sin(t * 2.6); T.legL[0] = -.45; T.shinL[0] = .6; T.legR[0] = .2; T.shinR[0] = .25; T.spine[0] = .34 + s * .16; T.chest[1] = Math.max(0, -s) * .4; T.head[0] = .1; r.drop = .05 * r.P.q; },
  snap(T, t, r) { playStand(T, .14); T.spine[0] = .3; T.head[0] = -.12; T.head[2] = -.05; playArms(T, -.9, -1.5); if (r.act > .6) { T.head[2] = .2; T.spine[0] = .12; } },
  teddy(T, t, r) { POSE.idle(T, t, r); T.head[2] = .22; T.head[0] = .16; T.root[1] = sin(t * 1.4) * .15; T.root[2] = sin(t * 1.4) * .05; playArms(T, -.5, -1.6); },
  vac(T, t, r) { POSE.walk(T, t, r); T.spine[0] = .16; T.head[0] = .2; T.chest[1] = sin(t * 3) * .14; },
  cart(T, t, r) { POSE.walk(T, t, r); T.spine[0] = .2; playArms(T, -.9, -.4); },
  cycle(T, t, r) { const f = r.phase * 1.2, a = sin(f), b = cos(f), q = r.P.q; r.bob = 0; r.gait = 0; r.drop = r.P.hip - .8 * q; T.legL[0] = -.95 + a * .32; T.shinL[0] = 1.12 - b * .3 - a * .12; T.legR[0] = -.95 - a * .32; T.shinR[0] = 1.12 + b * .3 + a * .12; T.footL[0] = T.footR[0] = -.1; T.spine[0] = .3; T.head[0] = -.22; T.root[2] = (r.wob || 0) * sin(t * 6) * .16; playArms(T, -.9, -.5); },
  feed(T, t, r) { POSE.idle(T, t, r); T.spine[0] = .22; T.head[0] = .1; T.armL[0] = -.3; },
  steady(T, t, r) { POSE.run(T, t, r); T.spine[0] = .35; T.head[0] = -.2; },
  mime(T, t, r) { const n = Math.floor(t / 3.2 + r.seed) % 6; if (n === 0) { const s = sin(t * 5); T.armL[2] = 1.4 + s * .4; T.armR[2] = -1.4 - s * .4; T.legL[0] = -.9 * Math.max(0, s); T.shinL[0] = 1.1 * Math.max(0, s); } else if (n === 1) { POSE.crouch(T, t, r); T.armL[2] = .9 + sin(t * 9) * .3; T.armR[2] = -.9 - sin(t * 9) * .3; r.bob = abs(sin(t * 4)) * .08; } else if (n === 2) { T.armR[0] = -2.9; T.head[0] = -.3; T.root[1] = t * 2 % 6.283; } else if (n === 3) { playArms(T, -1.4, -.2 + sin(t * 8) * .3); T.chest[0] = -.12; playStand(T, .3); } else if (n === 4) { POSE.run(T, t, r); } else { T.spine[0] = .7; T.armR[0] = -1.6 + sin(t * 2) * .4; T.head[0] = -.4; T.armL[0] = .4; } },
  arms(T, t, r) { POSE.idle(T, t, r); T.head[0] = sin(t * .8 + r.seed) * .05; T.root[2] = .035; T.legL[2] = .1; },
  clap(T, t, r) { POSE.idle(T, t, r); playArms(T, -.8, -1.3); T.head[2] = sin(t * 2) * .05; r.bob = abs(sin(t * 4.5)) * .012; },
  sitclap(T, t, r) { sitLegs(T); playArms(T, -.8, -1.3); T.head[2] = sin(t * 2) * .05; },
  bow(T, t, r) { const k = sin(clamp((t % 4) / 2, 0, 1) * Math.PI); T.spine[0] = .8 * k; T.chest[0] = .3 * k; T.head[0] = .2 * k; T.armR[0] = -.4 * k; T.foreR[0] = -1.4 * k; T.armR[2] = .3 * k; T.armL[2] = .1 + .6 * k; },
  carryup(T, t, r) { POSE.walk(T, t, r); playArms(T, -.7, -1.1); },
});
Object.assign(SIT, { cardplay: 1, dicey: 1, padsit: 1, puzzle: 1, lotus: 1, lotusread: 1, dangle: 1, tray: 1, potty: 1, rodeo: 1, draw: 1, sew: 1, typist: 1, pen: 1, dab: 1, throwpot: 1, tweezer: 1, tuner: 1, kneaded: 1, fireside: 1, sitclap: 1 }); LIE.lounge = 1; Object.assign(STEPS, { vac: 1, cart: 1, cycle: 1, steady: 1, hop: 1, carryup: 1 });
Object.assign(REST, { feed: 1, teddy: 1, violins: 1, bassist: 1, squeeze: 1, blow: 1, clap: 1, arms: 1, bow: 1, mime: 1, count: 1, duck: 1, darts: 1, cue: 1, racket: 1, smash: 1, dribble: 1, kick: 1, keeper: 1, bowl: 1, kiteup: 1, skip: 1, tangle: 1, dig: 1, peg: 1, snap: 1 });
Object.assign(STOOL, { foosball: .2, billiard: .12, coffeepot: .2, toaster: .2, microwave: .2, mixer: .2, chemset: .18, synth: .16, mic: .34, violin: 0 });
Object.assign(REACH, {
  gamebox: { e: -.02, L: [-.14, .74, -.16, 'in'], R: [.14, .5, -.16, 'in', .03, 2] }, billiard: { e: .74, s: 1.2 }, foosball: { e: .6 }, pingpong: { e: .74, s: 1.34 },
  coffeepot: { e: .22, L: [-.16, 1.02, -.12, 'in'], R: [.1, 1.02, -.12, 'in', .02, 2] }, toaster: { e: .22, L: [-.12, 1.08, -.1, 'in'], R: [.17, 1.03, -.12, 'in', .015, 3] }, microwave: { e: .22, L: [-.2, .92, .12, 'down'], R: [.2, 1.04, .05, 'in', .012, 4] }, mixer: { e: .22, L: [-.13, 1.03, .02, 'in'], R: [.1, 1.3, -.1, 'in', .012, 3] },
  washer: { e: .28, c: 1, L: [-.15, .46, .3, 'in', .02, 2], R: [.13, .42, .28, 'in', .06, 3] }, ironing: { e: .2, c: 1, L: [-.26, .85, .04, 'down'], R: [.12, .93, 0, 'down', .17, 2.2] }, project: { e: .28, L: [-.17, .95, -.04, 'in', .02, 3], R: [.16, 1, -.02, 'in', .035, 4] }, sciencekit: { e: .28, c: 1, L: [-.12, .8, 0, 'in', .012, 2], R: [.14, .9, 0, 'in', .03, 3] }, chemset: { e: .22, c: 1, L: [-.26, 1.02, 0, 'in', .01, 2], R: [.2, 1.06, 0, 'in', .04, 2.4] },
  marbles: { e: .3, L: [-.18, .06, .3, 'down'], R: [.08, .06, .2, 'down', .04, 2.4] }, bricks: { e: .4, L: [-.12, .12, .2, 'in', .03, 2], R: [.12, .16, .18, 'in', .05, 2.6] }, dollhouse: { e: .16, L: [-.16, .32, .02, 'in', .03, 1.7], R: [.16, .72, .02, 'in', .05, 2.3] }, railway: { e: .84, s: 1.32, L: [-.2, .5, .74, 'down'], R: [.12, .53, .66, 'down', .03, 1.6] }, xylo: { e: .24, c: 1, L: [-.12, .09, .1, 'in', .02, 5], R: [.1, .12, .1, 'in', .09, 7] },
  cuddly: { e: .18, L: [-.1, .45, .06, 'in'], R: [.1, .45, .06, 'in'] }, mobile: { e: .1, L: [-.08, 1.3, -.18, 'in'], R: [.06, 1.72, .12, 'in', .03, 4] }, synth: { e: .22, c: 1, L: [-.24, .945, .12, 'down', .06, 5], R: [.24, .945, .12, 'down', .07, 6.3] }, mic: { e: .14, c: 1 }, highchair: { e: .38, c: 1 }, tripod: { e: .1, c: 1 }, clothesline: { e: .2 }, capsule: { e: .34 }, bathtoys: { e: -.12, L: [-.12, .6, -.24, 'in'], R: [.12, .6, -.24, 'in', .03, 2] }, hoover: { e: .24 }, robovac: { e: .1, L: [-.08, .1, -.05, 'in'], R: [.08, .1, -.05, 'in', .02, 5] }, violin: { e: .16 }, accordion: { e: .26 }, trumpet: { e: .16 }, dbass: { e: .26 }, skiprope: { e: .12 }, kite: { e: .2 },
});

/** palms: (person, time, k) → [left, right], each [place, hold]. k.body: metres seen from the person, x to their left; k.ob: seen from the thing */
const HANDS = {
  cardplay: (p, t, k) => { const u = p._r.act, y = k.hip + .4 * k.q, a = k.body(-.04, y + .02, .3 * k.q), e = u >= 0 ? sin(u * Math.PI) : 0; return [[k.body(.08, y, .3 * k.q), 'in'], [a.lerp(k.body(-.03, .755, .52), e), e > .3 ? 'down' : 'in']]; },
  dicey: (p, t, k) => { const u = p._r.act; if (u < 0) return [[k.body(.17, .77, .36), 'down'], [k.body(-.17, .77, .36), 'down']]; const s = u < .6 ? sin(t * 19) * .035 : 0, c = u < .6 ? k.body(-.02, 1.0 + s, .32) : k.body(-.05, .84, .5); return [[u < .6 ? k.body(.05, 1.0 + s, .32) : k.body(.17, .77, .36), u < .6 ? 'cup' : 'down'], [c, 'cup']]; },
  darts: (p, t, k) => { const u = p._r.act; if (u < 0) return [k.L, [k.body(-.14, k.y + 1.02 * k.q, .26 * k.q), 'in']]; const e = u < .5 ? 0 : ease((u - .5) / .14); return [k.L, [k.body(-.13, k.y + 1.5 * k.q, .16 * k.q).lerp(k.body(-.08, k.y + 1.42 * k.q, .6 * k.q), e), 'in']]; },
  cue: (p, t, k) => { const u = p._r.act; if (u < 0) return [[k.body(-.1, k.y + 1.12 * k.q, .26 * k.q), 'in'], [k.body(-.16, k.y + .92 * k.q, .24 * k.q), 'in']]; const s = u < .6 ? sin(u * 21) * .06 : u < .75 ? -.16 : .02; return [[k.body(.02, .9, .8 * k.q), 'down'], [k.body(-.17, .98, .02 - s * -1), 'in']]; },
  foos: (p, t, k) => { const o = k.o; if (!o) return [k.L, k.R]; const f = k.body(0, 0, 1).sub(k.body(0, 0, 0)), n = [-.48, .16].map(x => [x, .6]).concat([-.16, .48].map(x => [x, -.6])).map(([x, z]) => k.ob(x, .93, z)).sort((a, b) => a.distanceTo(p._r.g.position) - b.distanceTo(p._r.g.position))[0], w = sin(t * 7 + p.id) * .04; return [[k.body(.24, .96, .3), 'down'], [n.addScaledVector(f, w), 'in']]; },
  racket: (p, t, k) => { const u = p._r.act, R = u < 0 ? [-.24, 1.0, .34] : u < .4 ? mix3([-.24, 1.0, .34], [-.56, 1.02, -.02], ease(u / .4)) : mix3([-.56, 1.02, -.02], [.12, 1.24, .46], ease((u - .4) / .28)); return [[k.body(.26, k.y + 1.02 * k.q, .3 * k.q), 'in'], [k.body(R[0] * k.q, k.y + R[1] * k.q, R[2] * k.q), 'in']]; },
  smash: (p, t, k) => { const u = p._r.act, R = u < 0 ? [-.24, 1.1, .34] : u < .4 ? mix3([-.24, 1.1, .34], [-.3, 1.6, -.12], ease(u / .4)) : mix3([-.3, 1.6, -.12], [-.05, 1.42, .52], ease((u - .4) / .24)); return [[k.body(.28, k.y + (u >= 0 ? 1.4 : 1.02) * k.q, .3 * k.q), 'in'], [k.body(R[0] * k.q, k.y + R[1] * k.q, R[2] * k.q), 'in']]; },
  padsit: (p, t, k) => { const y = k.hip + .24 * k.q + (p._r.act >= 0 ? .3 * k.q : 0), z = .33 * k.q; return [[k.body(.075, y, z), 'in'], [k.body(-.075, y, z), 'in']]; },
  puzzle: (p, t, k) => { const a = t * .45 + p.id, s = a % 1, x = Math.floor(a), e = sin(s * Math.PI); return [[k.body(.2, .37, .4), 'down'], [k.body(-.16, .38, .38).lerp(k.body(-.05 + sin(x * 5) * .16, .37 + e * .06, .55 + sin(x * 3) * .08), ease(s * 1.6)), 'down']]; },
  lotus: (p, t, k) => [[k.body(.24 * k.q, k.hip + .12 * k.q, .26 * k.q), 'down'], [k.body(-.24 * k.q, k.hip + .12 * k.q, .26 * k.q), 'down']],
  lotusread: (p, t, k) => [[k.ch(.125, -.045, .262 * (.35 + .65 * k.q)), 'up'], [k.ch(-.125, -.045, .262 * (.35 + .65 * k.q)), 'up']],
  skip: (p, t, k) => [[k.body(.32 * k.q, k.y + .95 * k.q + cos(t * 6.2) * .03, .1), 'in'], [k.body(-.32 * k.q, k.y + .95 * k.q + cos(t * 6.2) * .03, .1), 'in']],
  dribble: (p, t, k) => { const u = p._r.act; if (u < 0) return [k.L, [k.body(-.2, k.y + (.72 + .16 * sin(t * 7)) * k.q, .36 * k.q), 'down']]; if (u > .55) return [[k.body(.1, k.y + 1.75 * k.q, .3 * k.q), 'fwd'], [k.body(-.1, k.y + 1.75 * k.q, .3 * k.q), 'fwd']]; const e = ease(u / .45), y = k.y + lerp(.95, 1.78, e) * k.q, z = lerp(.34, .2, e) * k.q; return [[k.body(.115, y, z), 'in'], [k.body(-.115, y, z), 'in']]; },
  kiteup: (p, t, k) => [[k.body(.05, k.y + (1.06 + sin(t * 1.3) * .04) * k.q, .3 * k.q), 'in'], [k.body(-.07, k.y + (1.3 + sin(t * 1.3 + 1) * .06) * k.q, .3 * k.q), 'in']],
  count: (p, t, k) => [[k.hd(.045, .005, .125), 'face'], [k.hd(-.045, .005, .125), 'face']],
  duck: (p, t, k) => [[k.hd(.07, .1, .02), 'face'], [k.hd(-.07, .1, .02), 'face']],
  violins: (p, t, k) => { const c = playFid(p), q = .4 + .6 * k.q, s = sin(t * 3.4 + sin(t * 1.3)) * .17; return [[k.ch(...c.p.map((v, i) => v + c.d[i] * .43 * q)), 'up'], [k.ch(c.p[0] + c.b[0] * (.3 + s) * q, c.p[1] + (.07 + c.b[1] * (.3 + s)) * q, c.p[2] + c.b[2] * (.3 + s) * q), 'down']]; },
  bassist: (p, t, k) => [[k.body(.12, k.y + (1.42 + sin(t * .9) * .1) * k.q, .38 * k.q), 'in'], [k.body(-.1 + sin(t * 8.8) * .015, k.y + 1.0 * k.q, .5 * k.q), 'back']],
  squeeze: (p, t, k) => { const w = (.2 + .1 * sin(t * 1.6)) * k.q, y = k.y + 1.13 * k.q; return [[k.body(w + .1 * k.q, y, .29 * k.q), 'in'], [k.body(-w - .1 * k.q, y, .29 * k.q), 'in']]; },
  blow: (p, t, k) => [[k.hd(.015, -.13, .33), 'cup'], [k.hd(-.02, -.05, .36), 'down']],
  croon: (p, t, k) => { const o = k.o; return [k.L, [o?.type === 'mic' ? k.ob(0, 1.38, .06) : k.hd(-.03, -.12, .14), 'cup']]; },
  tray: (p, t, k) => { const u = p._r.act, s = sin(t * 5 + p.id); return [[k.body(.11, .77, .22), 'down'], [u >= 0 ? k.hd(-.03, -.05, .12) : k.body(-.1, .8 + abs(s) * .09, .23), 'in']]; },
  potty: (p, t, k) => [[k.body(.08, k.hip + .2 * k.q, .3 * k.q), 'in'], [k.body(-.08, k.hip + .2 * k.q, .3 * k.q), 'in']],
  rodeo: (p, t, k) => { const s = p._r.sway || 0, y = .76, z = .4; return [[k.body(.12, y - z * sin(s), z + y * sin(s) * .4), 'in'], [k.body(-.12, y - z * sin(s), z + y * sin(s) * .4), 'in']]; },
  draw: (p, t, k) => [[k.body(.13, .48, .36), 'down'], [k.body(-.05 + sin(t * 4.3) * .05, .5, .42 + cos(t * 3.1) * .05), 'in']],
  sew: (p, t, k) => { const s = (t * .35) % 1; return [[k.ob(-.24, .79, -.36 - s * .1), 'down'], [k.ob(.02, .79, -.36 - s * .1), 'down']]; },
  typist: (p, t, k) => [[k.ob(-.09 + Math.floor(sin(t * 9) * 2) * .02, .83 + Math.max(0, sin(t * 15)) * .02, -.4), 'down'], [k.ob(.09 + Math.floor(sin(t * 8 + 1) * 2) * .02, .83 + Math.max(0, sin(t * 13 + 1)) * .02, -.4), 'down']],
  pen: (p, t, k) => { const l = (t * .16) % 1, thk = sin(t * .33 + p._r.seed) > .6; return [[k.ob(-.2, .755, -.36), 'down'], thk ? [k.hd(-.03, -.12, .12), 'face'] : [k.ob(-.06 + l * .14, .77 + abs(sin(t * 11)) * .008, -.42), 'in']]; },
  dab: (p, t, k) => [[k.ob(-.26, .76, -.3), 'down'], [k.ob(.02 + sin(t * .9) * .14, .97 + cos(t * 1.3) * .08 + abs(sin(t * 4)) * .01, -.42), 'in']],
  throwpot: (p, t, k) => { const h = .06 + .08 * (.5 + .5 * sin(t * .8)), w = .1 + .02 * sin(t * .5); return [[k.ob(-w, .6 + h, -.44), 'in'], [k.ob(w, .6 + h, -.44), 'in']]; },
  tweezer: (p, t, k) => [[k.ob(-.17, .87, -.5), 'in'], [k.ob(.2 + sin(t * .9) * .012, .88 + sin(t * 1.4) * .008, -.48), 'in']],
  tuner: (p, t, k) => [[k.hd(.115, 0, .02), 'ear'], [k.ob(.1, .86, -.4), 'in']],
  kneaded: (p, t, k) => [[k.body(.35, .68, .18), 'down'], [k.body(-.35, .68, .18), 'down']],
  fireside: (p, t, k) => p._stick ? [[k.body(.07, k.hip + .24 * k.q, .3 * k.q), 'down'], [k.body(-.08, k.hip + .3 * k.q, .3 * k.q), 'in']] : [[k.body(.1, k.hip + .14 * k.q, .34 * k.q), 'down'], [k.body(-.1, k.hip + .14 * k.q, .34 * k.q), 'down']],
  peg: (p, t, k) => { const h = Math.min(1.66, k.y + 1.72 * k.q); return [[k.body(.17, h, .42), 'fwd'], [k.body(-.15 + sin(t * 3) * .03, h, .42), 'fwd']]; },
  dig: (p, t, k) => { const s = sin(t * 2.6), l = Math.max(0, s); return [[k.body(.02 + Math.max(0, -s) * .2, k.y + (.72 - s * .1) * k.q, .46 * k.q), 'in'], [k.body(-.12, k.y + (1.0 - s * .1) * k.q, .2 * k.q), 'down']]; },
  snap: (p, t, k) => k.o?.type === 'tripod' ? [[k.ob(.1, 1.24, -.02), 'cup'], [k.ob(-.1, 1.33, .02), 'down']] : [[k.hd(.07, -.02, .17), 'cup'], [k.hd(-.07, .03, .16), 'cup']],
  teddy: (p, t, k) => [[k.ch(-.03, -.03, .24 * (.4 + .6 * k.q)), 'back'], [k.ch(.02, .05, .26 * (.4 + .6 * k.q)), 'back']],
  vac: (p, t, k) => { const s = sin(t * 3) * .09; return [[k.body(-.04, k.y + .88 * k.q, .42 * k.q + s), 'in'], [k.body(-.17, k.y + 1.0 * k.q, .16 * k.q + s), 'in']]; },
  cart: (p, t, k) => [[k.body(.11, .52, .3), 'down'], [k.body(-.11, .52, .3), 'down']],
  cycle: (p, t, k) => { const q = p._r.bq || k.q; return [[k.body(.2 * q, .955 * q, .45 * q), 'down'], [k.body(-.2 * q, .955 * q, .45 * q), 'down']]; },
  feed: (p, t, k) => { const b = p._feed && byId(p._feed), u = (t * .3) % 1, m = b?._r ? new THREE.Vector3(0, -.05, .2).applyMatrix4(b._r.H.matrixWorld) : k.body(0, 1, .5), h = k.body(-.2, k.y + 1.0 * k.q, .3); return [k.L, [h.lerp(m, u < .4 ? ease(u / .4) : u < .65 ? 1 : 1 - ease((u - .65) / .35)), 'in']]; },
  steady: (p, t, k) => [[k.body(.1, .82, .42), 'down'], [k.body(-.12, .82, .42), 'down']],
  arms: (p, t, k) => [[k.body(-.09, k.y + 1.12 * k.q, .2 * k.q), 'back'], [k.body(.1, k.y + 1.07 * k.q, .23 * k.q), 'back']],
  clap: (p, t, k) => { const w = .012 + .09 * abs(sin(t * 9)); return [[k.body(w, k.y + 1.18 * k.q, .33 * k.q), 'in'], [k.body(-w, k.y + 1.18 * k.q, .33 * k.q), 'in']]; },
  sitclap: (p, t, k) => { const w = .012 + .09 * abs(sin(t * 9)); return [[k.body(w, k.hip + .42 * k.q, .33 * k.q), 'in'], [k.body(-w, k.hip + .42 * k.q, .33 * k.q), 'in']]; },
  carryup: (p, t, k) => [[k.body(.17 * k.q, k.y + 1.0 * k.q, .3 * k.q), 'in'], [k.body(-.17 * k.q, k.y + 1.0 * k.q, .3 * k.q), 'in']],
};
/** where the violin lies: its middle in the space of the chest, the way of its neck, the way of the bow */
const playFid = p => { const P = p._r.P, q = P.q; return { p: [.13 * (.5 + .5 * q), (P.neck - P.chest) - .015 * q, .2 * (.45 + .55 * q)], d: [.62, .02, .78], b: [-.8, .06, .6] }; };

/** what is carried: [name, maker, where it hangs, how it is laid each frame]. where: a bone, or g for the ground under the feet */
const playPaddle = c => [C(.075, .012, c, 0, 0, 0), B(.022, .014, .1, 'wood:#c98f55', 0, 0, -.115)], playBall = (r, c) => [S(r, c)], gearSet = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); };
const playCueM = () => [C(.012, 1.35, 'wood:#c98f55', 0, 0, 0, .006), C(.0125, .4, 'wood:#5b2f2a', 0, 0, 0)];
const GEAR = {
  cardplay: [['fan', () => [-2, -1, 0, 1, 2].map(i => rot(B(.058, .084, .002, i % 2 ? '#fffdf6' : '#f6efe0', i * .018, .02 - Math.abs(i) * .004, i * .003), 0, 0, -i * .2)), 'handL', (m, p) => { m.visible = p._r.act < .7; gearSet(m, -.03, -.13, .03, -1.9, 0, 0); }]],
  dicey: [['cup', () => [Lt([[0, 0], [.036, 0], [.042, .1], [.037, .1], [.032, .01], [0, .01]], 'lea:#7a3a22')], 'handR', m => gearSet(m, .05, -.09, -.02, Math.PI / 2)]],
  darts: [['dart', () => [playLine(0, 0, -.05, 0, 0, .09, .004, STEEL), cone(.018, .05, '#e8604c', 0, 0, -.1, 4)].map((m, i) => { if (i) { m.rotation.x = Math.PI / 2; m.position.set(0, 0, -.06); } return m; }), 'handR', (m, p) => { m.visible = p._r.act < .62; gearSet(m, .02, -.12, .02, 1.5); }]],
  cue: [['cue', playCueM, 'stick', (p, k, L, R) => p._r.act < 0 ? [k.body(-.15, k.y + .02, .27 * k.q), k.body(-.11, k.y + 1.5, .27 * k.q)] : [L.clone().lerp(R, 1.75), L.clone().lerp(R, -.5)]]],
  racket: [['paddle', () => playPaddle('plas:#c9302c'), 'handR', m => gearSet(m, .02, -.2, .02, 1.55, 0, 1.4)]],
  smash: [['bracket', () => [playTorus(.105, .007, STEEL, 0, .3, 0), ...[-2, -1, 0, 1, 2].flatMap(i => [B(.002, .19, .002, '#ffffff', i * .034, .205, 0), B(.19, .002, .002, '#ffffff', 0, .3 + i * .034, 0)]), C(.007, .32, 'metal:#3d5a98', 0, -.12, 0), C(.013, .13, INK, 0, -.14, 0)], 'handR', m => gearSet(m, .01, -.09, .02, .35 + Math.PI)]],
  padsit: [['pad', () => [R(.15, .03, .07, 'plas:#2c2e35', 0, 0, 0, .014), S(.022, 'plas:#2c2e35', -.06, .008, -.035, 1, .8, 1.3), S(.022, 'plas:#2c2e35', .06, .008, -.035, 1, .8, 1.3), ...[-1, 1].map(k => C(.01, .012, STEEL, k * .035, .03, 0))], 'g', (m, p) => { const r = p._r, q = r.P.q; gearSet(m, 0, r.y + r.P.hip + .24 * q + (r.act >= 0 ? .3 * q : 0) - .015, .34 * q, .5); }]],
  lotusread: [['pbook', () => [rot(B(.17, .21, .01, '#4aa3d8', .086, 0, 0), 0, -.3), rot(B(.17, .21, .01, '#4aa3d8', -.086, 0, 0), 0, .3), rot(B(.16, .2, .012, '#fffaf0', .082, .004, .01), 0, -.3), rot(B(.16, .2, .012, '#fffaf0', -.082, .004, .01), 0, .3), rot(B(.09, .09, .004, '#f2c230', .085, .05, .024), 0, -.3), rot(B(.1, .06, .004, '#6bbf73', -.085, .05, .024), 0, .3)], 'chest', (m, p) => gearSet(m, 0, .02, .27 * (.35 + .65 * p._r.P.q), -.5, Math.PI)]],
  skip: [['rope', () => [put(geo('ropeu', () => { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * .36, -Math.sin(a) * 1.02, 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .008, 5); }), '#e8604c', 0, 0, 0), playLine(-.36, 0, 0, -.27, 0, 0, .014, 'wood:#e2c9a4'), playLine(.27, 0, 0, .36, 0, 0, .014, 'wood:#e2c9a4')], 'g', (m, p, t) => { const r = p._r, q = r.P.q; m.scale.setScalar(q); gearSet(m, 0, r.y + .95 * q, .1, -(t * 6.2 + Math.PI)); }]],
  tangle: [['rope0', () => [.1, .22, .35].map((y, i) => playTorus(.13 - i * .01, .009, '#e8604c', 0, y, 0, 1.4 + i * .2, i)), 'g', m => gearSet(m, 0, 0, 0)]],
  dribble: [['bball', () => [S(.12, 'plas:#d9702f'), playTorus(.1205, .003, INK, 0, 0, 0), playTorus(.1205, .003, INK, 0, 0, 0, Math.PI / 2)], 'g', (m, p, t) => { const r = p._r, q = r.P.q, u = r.act; m.visible = u < .52; if (u < 0) { const s = (1 + sin(t * 7)) / 2; gearSet(m, -.2, .12 + (.62 * q + r.y) * Math.sqrt(s), .38 * q, t * 3); } else { const e = ease(u / .45); gearSet(m, 0, r.y + lerp(.95, 1.8, e) * q, lerp(.36, .22, e) * q); } }]],
  kick: [['fball', () => [S(.11, '#fffdf6'), ...[0, 1, 2, 3, 4].map(i => S(.036, INK, Math.sin(i * 1.257) * .09, .03, Math.cos(i * 1.257) * .09))], 'g', (m, p) => { m.visible = p._r.act < .45; gearSet(m, -.08, .11, .42); }]],
  bowl: [['boule', () => playBall(.045, STEEL), 'handR', (m, p) => { m.visible = p._r.act < .5; gearSet(m, .02, -.13, .02); }]],
  violins: [['fiddle', () => playFiddle('wood:#a9552f', .92), 'chest', (m, p) => { const c = playFid(p); m.scale.setScalar(.4 + .6 * p._r.P.q); m.position.set(...c.p); m.quaternion.copy(playLay(c.d, [.1, 1, .05])); }], ['fbow', () => [C(.004, .68, 'wood:#5b3a26', 0, 0, 0), C(.0025, .64, '#fffdf6', 0, .02, .02), B(.012, .05, .025, INK, 0, .02, .01)], 'stick', (p, k, L, R) => { const c = playFid(p); return [R, k.ch(c.p[0], c.p[1] + .06 * (.4 + .6 * k.q), c.p[2])]; }]],
  bassist: [['bassv', () => playFiddle('wood:#8a4b2a', 1.85), 'g', (m, p) => { const q = p._r.P.q; m.scale.setScalar(.35 + .65 * q); gearSet(m, .06, .72 * (.35 + .65 * q) + .06, .4 * q, -.13, .12); }]],
  squeeze: [['abox', () => [R(.12, .34, .2, 'plas:#b8323a', 0, -.17, 0, .025), ...Array.from({ length: 8 }, (_, i) => B(.01, .03, .08, '#fffdf6', -.06, -.14 + i * .034, .09))], 'g', (m, p, t) => playSqz(m, p, t, -1)], ['aboxl', () => [R(.12, .34, .2, 'plas:#b8323a', 0, -.17, 0, .025), ...Array.from({ length: 12 }, (_, i) => S(.008, '#fffdf6', .062, -.12 + (i >> 1) * .045, (i & 1) * .05 - .02))], 'g', (m, p, t) => playSqz(m, p, t, 1)], ['abell', () => Array.from({ length: 9 }, (_, i) => R(.1, .31 - (i % 2) * .03, .18 - (i % 2) * .03, i % 2 ? '#1f1f22' : 'fab:#d9b45a', -.4 + i * .1, -.155 + (i % 2) * .015, 0, .008)), 'g', (m, p, t) => { const q = p._r.P.q; playSqz(m, p, t, 0); m.scale.set((.2 + .1 * sin(t * 1.6)) * q * 2 * 1.1, q, q); }]],
  blow: [['horn', () => playHorn('metal:#d9a52e'), 'head', m => gearSet(m, 0, -.092, .345)]],
  tray: [['spoon', () => [C(.004, .1, STEEL, 0, 0, 0), S(.013, STEEL, 0, .1, 0, 1, 1.4, .5)], 'handR', m => gearSet(m, 0, -.08, .02, 1.2)]],
  spoon: [['spoonb', () => [C(.004, .13, STEEL, 0, 0, 0), S(.016, '#f2a13c', 0, .135, 0, 1, 1.3, .7)], 'handR', m => gearSet(m, 0, -.1, .02, 1.5)]],
  draw: [['crayon', () => [C(.007, .09, '#e8604c', 0, 0, 0)], 'handR', m => gearSet(m, .01, -.13, .01, 2.6)]],
  pen: [['quill', () => [C(.004, .17, '#fffdf6', 0, 0, 0), B(.02, .1, .002, '#fffdf6', 0, .06, 0)], 'handR', m => gearSet(m, .012, -.13, .01, -.5, 0, .2)]],
  dab: [['fine', () => [C(.004, .16, 'wood:#e2c9a4', 0, 0, 0), C(.005, .02, '#4aa3d8', 0, .16, 0, .001)], 'handR', m => gearSet(m, .01, -.1, .02, 1.3)]],
  tweezer: [['tweez', () => [playLine(-.006, 0, 0, 0, .16, 0, .003, STEEL), playLine(.006, 0, 0, 0, .16, 0, .003, STEEL)], 'handR', m => gearSet(m, .01, -.1, .03, 1.4, 0, .5)]],
  tuner: [['phones', () => [playTorus(.105, .009, INK, 0, .02, 0, 0, 0, 20, Math.PI), rot(C(.035, .025, INK, .108, .005, 0), 0, 0, Math.PI / 2), rot(C(.035, .025, INK, -.108, .005, 0), 0, 0, Math.PI / 2)], 'head', m => { m.scale.setScalar(1.2); gearSet(m, 0, .055, .005); }]],
  fireside: [['stickap', () => [C(.007, 1, 'wood:#7a5a3c', 0, 0, 0, .004), S(.04, '#c9302c', 0, .97, 0), C(.003, .03, 'wood:#5b3a26', .01, 1, 0)], 'stick', (p, k, L, R) => p._stick ? [k.body(-.1, k.hip + .3 * k.q, .16 * k.q), k.ob(...p._stick).setY(.55)] : null]],
  peg: [['shirt', () => [playCloth(0)], 'g', (m, p) => { m.visible = p._r.act < 0; gearSet(m, 0, Math.min(1.66, p._r.y + 1.72 * p._r.P.q) - .02, .44); }]],
  dig: [['shovel', () => [C(.013, 1.1, WOOD, 0, 0, 0), R(.16, .24, .02, STEEL, 0, 1.0, 0, .01), playLine(-.06, 0, 0, .06, 0, 0, .012, WOOD)], 'stick', (p, k, L, R) => [R, L.clone().lerp(R, -1.3)]]],
  teddy: [['bear', () => playBear('fab:#a9713f'), 'chest', (m, p) => { const q = p._r.P.q; gearSet(m, 0, -.13, .19 * (.4 + .6 * q)); m.scale.setScalar(.75 + .25 * q); }]],
  vac: [['vpipe', () => [C(.014, .9, STEEL, 0, 0, 0), rot(R(.3, .05, .1, INK, 0, .88, 0, .02), .5)], 'stick', (p, k, L, R) => [R.clone().lerp(L, -.35), k.body(-.02, .05, 1.0 * k.q + sin(p._r.tt * 3) * .09)]], ['vbody', () => MODEL.hoover('plas:#e8604c').slice(0, 7), 'g', (m, p, t) => gearSet(m, .4, 0, -.45 + sin(t * 1.1) * .05, 0, .3)]],
  cart: [['pcart', () => MODEL.pushcart('wood:#e8604c'), 'g', m => gearSet(m, 0, 0, .56, 0, Math.PI)]],
  cycle: [['bike', () => playBike('metal:#e8604c'), 'g', (m, p) => { const q = p._r.bq = p._r.P.q * .98; m.scale.setScalar(q); gearSet(m, 0, 0, .22 * q, 0, 0, p._r.cur.root[2]); }]],
  snap: [], carryup: [['boxg', () => [R(.34, .09, .26, '#4aa3d8', 0, 0, 0, .01), B(.26, .004, .18, '#f2c230', 0, .09, 0)], 'g', (m, p) => gearSet(m, 0, p._r.y + .94 * p._r.P.q, .32 * p._r.P.q)]],
};
const playSqz = (m, p, t, k) => { const q = p._r.P.q, w = (.2 + .1 * sin(t * 1.6)) * q; m.scale.setScalar(q); gearSet(m, k * (w + .045 * q), p._r.y + 1.13 * q, .29 * q, 0, k > 0 ? 0 : 0); };
/** a piece of washing, hanging from its upper edge: shirt, trousers, towel, sock */
const playCloth = (n, c) => { const q = 'fab:' + (c || ['#4aa3d8', '#f3efe6', '#e8604c', '#f2b84b', '#8661b0', '#6bbf73'][n % 6]), k = n % 4; return k === 0 ? G3(R(.3, .42, .03, q, 0, -.44, 0, .012), rot(R(.14, .17, .03, q, -.19, -.22, 0, .012), 0, 0, -.5), rot(R(.14, .17, .03, q, .19, -.22, 0, .012), 0, 0, .5)) : k === 1 ? G3(R(.32, .6, .02, q, 0, -.6, 0, .008)) : k === 2 ? G3(R(.13, .62, .03, q, -.075, -.62, 0, .012), R(.13, .62, .03, q, .075, -.62, 0, .012), R(.28, .16, .032, q, 0, -.16, 0, .012)) : G3(...[-.12, .1].map(x => G3(R(.07, .2, .025, q, x, -.2, 0, .01), R(.07, .06, .1, q, x, -.24, .035, .02)))); };
Object.assign(PROPS, { cloth: () => [G3(playCloth(1)), 'R', [0, -.1, .03]] });

/* ---------- the machinery ---------- */
/** wraps a function of the game: f(old, …arguments) */
const playHook = (n, f) => { const g = window[n]; window[n] = function (...a) { return f(g, ...a); }; };
const playU = p => { const u = (G.t - (p._act ?? -99)) / (p._actd || 1.6); return u >= 0 && u < 1 ? u : -1; }, playThing = p => p._on?.o.type ? p._on.o : p._use || p._cur?.a.o;
/** hangs things on somebody and takes them off again */
function playGear(p, n) {
  const r = p._r, want = GEAR[n] || null; if (r.gear === want) return; if (r.gm) for (const m of r.gm) m.parent?.remove(m); r.gm = null; r.gear = want; if (!want) return;
  r.gm = want.map(([k, mk, at]) => { const m = geoObj('pg' + k, () => G3(mk())); (at === 'g' ? r.g : at === 'stick' ? r.b.handR : r.b[at]).add(m); return m; });
}
playHook('bodyTo', (f, p, dt) => { const r = p._r; r.act = playU(p); r.sk = p.skills?.body || 0; r.jump = p._jump; f(p, dt); if (p._walkas && (p._show === 'walk' || p._show === 'run')) p._show = p._walkas; playGear(p, p._gear ?? (GEAR[p._show] ? p._show : null)); });
const playSit = {}; // things that do not stand still while somebody sits on them
playHook('grips', (f, p, t, dt) => {
  f(p, t, dt); const r = p._r; if (!r.gm) return; r.gear.forEach(([, , at, put1], i) => { const m = r.gm[i]; if (at !== 'stick') { put1(m, p, t); return; }
    const g = r.g.position, q = r.P.q, cs = cos(p._f), sn = sin(p._f), body = (x, y, z) => new THREE.Vector3(g.x + x * cs + z * sn, y + g.y, g.z - x * sn + z * cs), k = playEye(p, body); const w = h => { h.updateWorldMatrix(true, false); return new THREE.Vector3(0, -.075 * r.P.t, .01).applyMatrix4(h.matrixWorld); }, ab = put1(p, k, w(r.b.handL), w(r.b.handR)); m.visible = !!ab; if (!ab) return;
    const [a, b] = ab, d = b.clone().sub(a).normalize(); playQ.setFromUnitVectors(playUp, d); playM.compose(a, playQ, playV.set(1, 1, 1)); r.b.handR.updateWorldMatrix(true, false); playM.premultiply(_im.copy(r.b.handR.matrixWorld).invert()).decompose(m.position, m.quaternion, m.scale); });
});
function playEye(p, body) { const r = p._r, o = playThing(p); return { body, q: r.P.q, y: r.y, hip: r.y + r.P.hip, o, ch: (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(r.b.chest.matrixWorld), ob: (x, y, z) => { if (!o?.type) return body(0, y, .4); const [X, Z] = toWorld(o, x, z); return new THREE.Vector3(X, y, Z); }, hd: (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(r.H.matrixWorld) }; }
/** getting onto a trampoline, into a hammock, up into a tree */
const playWay = {
  treehouse: (p, v, at) => { const o = p._on.o, w = (x, z) => { const [X, Z] = toWorld(o, x, z); return { x: X, z: Z }; }, f = o.r * Math.PI / 2 + Math.PI, up = [0, .3, .6, .9, 1.2, 1.5, 1.8].map((y, i) => ({ ...w(0, 1.16 - i * .015), y, f, pose: 'climb', dur: .42 })); return [[{ ...w(0, 1.4), walk: 1, f }, ...up, { ...w(0, .5), y: 1.82, f, pose: 'crouch', dur: .7 }, { x: p.x, z: p.z, dur: .6 }], [{ ...w(0, .5), y: 1.82, f, pose: 'crouch', dur: .7 }, ...up.slice().reverse(), { ...w(0, 1.4), y: 0, f, pose: 'idle', dur: .3 }]]; },
  trampoline: (p, v, at) => { const x = p._on.exit, b = { x: x[0] + .5, z: x[1] + .5 }; return [[{ x: p.x, z: p.z, dur: 1, hop: .5, late: 'idle' }], [{ ...b, dur: .8, hop: .5, pose: 'idle', y: 0 }]]; },
  hammock: (p, v, at) => { const o = p._on.o, s = (() => { const [cx, cz] = center(o), a = o.r * Math.PI / 2, d = (v.x - cx) * Math.sin(a) + (v.z - cz) * Math.cos(a); return d < 0 ? -1 : 1; })(), w = (x, z) => { const [X, Z] = toWorld(o, x, z); return { x: X, z: Z }; }, f = o.r * Math.PI / 2 + (s > 0 ? 0 : Math.PI); return [[{ ...w(.1, s * .8), walk: 1, f }, { ...w(.1, s * .3), f, pose: 'sit', y: .44, dur: .6 }, { x: p.x, z: p.z, dur: .9 }], [{ ...w(.1, s * .3), f, pose: 'sit', y: .44, dur: .8 }, { ...w(.1, s * .8), f, pose: 'idle', y: 0, dur: .5 }]]; },
};
playHook('wayOnto', (f, p, v) => (playWay[p._on.o.type] || f)(p, v));
