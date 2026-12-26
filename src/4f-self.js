/* ============================================================
   How somebody stands, walks, sits and waits: by character and by mood.
   All of it lies on top of the poses in 4-people.js and 4b-moves.js, only
   while somebody is standing, walking or sitting without using their hands,
   and it ends with the next order. Who has which habit is in 6n-self.js,
   which fills r.me. Also the poses and things for the pastimes there.
   ============================================================ */

/* ---------- things to hold: one or two pieces, each [bone, model, place, turn] ---------- */
const SELFPROP = (() => {
  const page = '#fffaf0', both = (m, p = [0, .02, .27], ro = [-.5, Math.PI, 0]) => ['chest', m, p, ro], pen = c => ['handR', () => G3(C(.0045, .13, c, 0, -.03, 0), C(.0045, .02, '#3a3a44', 0, -.05, 0, .001)), [0, -.115, .03], [1.15, 0, -.3]];
  const lines = (n, w, y, z) => Array.from({ length: n }, (_, i) => B(w - (i % 3 === 2 ? w * .4 : 0), .004, .002, '#8d8a86', i % 3 === 2 ? -w * .2 : 0, y - i * .021, z));
  return {
    pad: [both(() => G3(B(.19, .25, .012, 'paint:#2f8f83', 0, 0, 0), B(.175, .235, .004, page, 0, .007, .009)), [0, -.065, .215], [-1.12, Math.PI, 0]), pen('plas:#f2b84b')],
    diary: [both(() => G3(rot(B(.13, .19, .012, 'paint:#8661b0', .066, 0, 0), 0, -.2), rot(B(.13, .19, .012, 'paint:#8661b0', -.066, 0, 0), 0, .2), rot(B(.12, .18, .01, page, .062, .005, .01), 0, -.2), rot(B(.12, .18, .01, page, -.062, .005, .01), 0, .2)), [0, -.065, .215], [-1.12, Math.PI, 0]), pen('plas:#e8604c')],
    paper: [both(() => G3(...[1, -1].map(s => { const g = G3(B(.21, .3, .003, page, 0, 0, 0), ...lines(6, .17, .2, .003), ...lines(9, .17, .2, -.0045), B(.17, .022, .002, '#5a5550', 0, .245, -.004), s > 0 ? B(.1, .07, .002, '#9aa3a0', .02, .03, -.0045) : null, s < 0 ? B(.17, .022, .002, '#5a5550', 0, .245, .003) : null); g.position.x = s * .1; g.rotation.y = -s * .18; return g; })), [0, .02, .31], [-.28, Math.PI, 0])],
    spyglass: [['head', () => G3(...[1, -1].flatMap(s => [rot(C(.021, .055, INK, s * .031, 0, 0, .025), Math.PI / 2), rot(C(.026, .035, 'plas:#4b5b45', s * .031, 0, .05, .028), Math.PI / 2), rot(C(.022, .002, 'metal:#9fd0e8', s * .031, 0, .086), Math.PI / 2)]), B(.03, .014, .03, INK, 0, -.005, .015)), [0, .083, .12]]],
    gadget: [both(() => G3(R(.2, .13, .06, 'wood:#a9713f', 0, 0, 0, .015), C(.032, .008, INK, -.05, .06, .035), B(.07, .05, .004, STEEL, .045, .045, .032), C(.004, .04, 'plas:#e8604c', .03, .12, .01), C(.004, .05, 'plas:#4aa3d8', .05, .12, .0), S(.012, 'plas:#f5d35e', .07, .138, 0), rot(C(.0025, .16, STEEL, -.085, .13, 0), 0, 0, .35)), [0, -.04, .27], [-.5, Math.PI, 0]), ['handR', () => G3(C(.009, .06, 'plas:#e8604c', 0, -.02, 0), C(.0035, .08, STEEL, 0, -.1, 0)), [0, -.1, .02], [1.1, 0, -.3]]],
    cards: [['handL', () => G3(...[-2, -1, 0, 1, 2].map(i => { const g = G3(B(.05, .075, .0015, page, 0, 0, i * .0016), B(.03, .05, .001, i % 2 ? 'paint:#e8604c' : 'paint:#3d5a98', 0, .012, i * .0016 - .0012)); g.rotation.z = -i * .2; g.position.x = i * .012; return g; })), [.02, -.09, .03], [-.3, Math.PI, 0]], ['handR', () => G3(B(.05, .075, .0015, page, 0, 0, 0), B(.03, .05, .001, 'paint:#e8604c', 0, .012, -.0012)), [0, -.14, .02], [.6, Math.PI, 0]]],
    lens: [['handR', () => G3(C(.007, .09, 'wood:#5b3a26', 0, -.02, 0), rot(put(geo('selflens', () => new THREE.TorusGeometry(.036, .005, 8, 24)), 'metal:#d9a52e', 0, .108, 0), 0, 0, 0), rot(C(.034, .002, 'metal:#cfe8f4', 0, .108, 0), Math.PI / 2)), [0, -.09, .03], [1.9, 0, 0]]],
    flask: [['handR', () => G3(Lt([[0, 0], [.045, 0], [.05, .012], [.016, .075], [.016, .11], [.02, .114], [.013, .114], [.013, .075], [0, .07]], 'cer:#dff0f2'), Lt([[0, .004], [.046, .006], [.03, .046], [0, .046]], 'plas:#6bbf73')), [.02, -.12, -.03], [Math.PI / 2, 0, 0]], ['handL', () => G3(C(.009, .1, 'cer:#dff0f2', 0, 0, 0), C(.0095, .05, 'plas:#e8604c', 0, 0, 0)), [-.02, -.12, -.03], [Math.PI / 2, 0, 0]]],
    album: [both(() => G3(...[1, -1].map(s => { const g = G3(B(.17, .23, .012, 'paint:#c9525a', 0, 0, 0), B(.16, .215, .006, '#e9dcc0', 0, .007, .009), ...[0, 1, 2].flatMap(i => [0, 1].map(j => B(.045, .045, .002, ['paint:#4aa3d8', 'paint:#f2b84b', 'paint:#6bbf73', 'paint:#e58bb0', 'paint:#8661b0', 'paint:#e8604c'][(i * 2 + j + (s > 0 ? 3 : 0)) % 6], j * .066 - .033, .022 + i * .066, .013)))); g.position.x = s * .085; g.rotation.y = -s * .16; return g; })), [0, -.06, .225], [-1.05, Math.PI, 0])],
    knit: [both(() => G3(rot(C(.004, .24, 'wood:#d9b25e', .05, -.02, .0), 0, 0, .7), rot(C(.004, .24, 'wood:#d9b25e', -.05, -.02, .012), 0, 0, -.7), B(.13, .16, .012, 'fab:#e8604c', 0, -.13, 0), B(.13, .025, .013, 'fab:#f3e3c3', 0, -.1, 0), B(.13, .025, .013, 'fab:#f3e3c3', 0, -.05, 0)), [0, .0, .24], [-.35, Math.PI, 0])],
    mirrorbit: [['handR', () => G3(C(.008, .08, 'plas:#e58bb0', 0, -.02, 0), R(.03, .07, .012, 'plas:#e58bb0', 0, .06, 0, .005), B(.022, .06, .014, 'fab:#f3efe6', 0, .065, .008)), [0, -.1, .02], [1.4, 0, 0]]],
    rag: [['handR', () => G3(Q(.13, .015, .1, 'fab:#f2b84b', 0, 0, 0)), [0, -.15, .02], [.3, 0, 0]]],
    photo: [both(() => G3(R(.15, .19, .014, 'wood:#5b3a26', 0, 0, 0, .006), B(.12, .16, .004, '#f3e3c3', 0, .015, .008), S(.022, 'fab:#e3b08a', 0, .115, .008, 1, 1.1, .2), S(.04, 'fab:#4f8f8a', 0, .05, .006, 1, .8, .15)), [0, -.01, .24], [-.6, Math.PI, 0])],
    yoyo: [['handR', 0, [0, -.12, .02]]], balls: [['chest', 0, [0, .1, .3]]],
  };
})();
/** two things have parts that move by themselves */
const SELFTOY = {
  yoyo: () => { const g = new THREE.Group(), s = put(geo('yostring', () => { const c = new THREE.CylinderGeometry(.0016, .0016, 1, 5); c.translate(0, -.5, 0); return c; }), '#efe9dc', 0, 0, 0), d = G3(rot(C(.03, .012, 'plas:#e8604c', .008, 0, 0), 0, 0, Math.PI / 2), rot(C(.03, .012, 'plas:#f2b84b', -.004, 0, 0), 0, 0, Math.PI / 2)); g.add(s, d); return g; },
  balls: () => G3(...['#e8604c', '#f2b84b', '#4aa3d8'].map(c => S(.035, 'fab:' + c, 0, 0, 0))),
};
{ const f = setProp; setProp = function (r, name) {
  if (r.propName === name) return; if (r._p2) { r._p2.parent?.remove(r._p2); r._p2 = null; } const D = name && SELFPROP[name]; if (!D) return f(r, name);
  if (r.prop) { r.prop.parent.remove(r.prop); r.prop = null; } r.propName = name;
  D.forEach(([bone, m, pos, ro], i) => { let c; if (m) { const k = 'self' + name + i; if (!propCache[k]) { const g = new THREE.Group(), x = m(); if (ro) x.rotation.set(...ro); g.add(x); propCache[k] = bake(g); } c = propCache[k].clone(); } else c = SELFTOY[name]();
    c.position.set(...pos); if (bone === 'chest') c.position.z *= .35 + .65 * r.P.q; if (bone === 'head') { c.position.multiplyScalar(r.P.hd || 1); } r.b[bone].add(c); if (i) r._p2 = c; else r.prop = c; });
}; }
Object.assign(HELD, { pad: 'both', diary: 'both', paper: 'both', spyglass: 'both', gadget: 'both', cards: 'both', lens: 'R', flask: 'both', album: 'both', knit: 'both', mirrorbit: 'R', rag: 'R', photo: 'both', yoyo: 'R', balls: 'both' });

/* ---------- poses ---------- */
const selfArms = T => { T.armL[0] = T.armR[0] = -.62; T.foreL[0] = T.foreR[0] = -1.25; T.armL[2] = -.12; T.armR[2] = .12; };
Object.assign(POSE, {
  write(T, t, r) { POSE.sit(T, t, r); selfArms(T); T.head[0] = sin(t * .31 + r.seed) > .8 ? -.12 : .34; T.head[1] = sin(t * .31 + r.seed) > .8 ? .3 : 0; T.chest[0] = .08; },
  /** a look at the model, a look at the paper */
  sketch(T, t, r) { POSE.write(T, t, r); const up = sin(t * .9 + r.seed) > .35; T.head[0] = up ? -.04 : .34; T.head[1] = up ? .12 : 0; T.head[2] = up ? .1 : 0; },
  sketchup(T, t, r) { POSE.idle(T, t, r); selfArms(T); const up = sin(t * .9 + r.seed) > .35; T.head[0] = up ? -.04 : .34; T.head[2] = up ? .1 : 0; },
  fiddle(T, t, r) { POSE.sit(T, t, r); selfArms(T); T.head[0] = .36; T.head[2] = sin(t * .7) * .1; T.chest[0] = .12; },
  sort(T, t, r) { POSE.sit(T, t, r); selfArms(T); T.head[0] = .34; T.head[1] = sin(t * .8) * .14; },
  knit(T, t, r) { POSE.sit(T, t, r); selfArms(T); T.head[0] = sin(t * .23 + r.seed) > .3 ? .3 : .02; },
  cards(T, t, r) { POSE.sit(T, t, r); selfArms(T); T.head[0] = .26; T.head[1] = sin(t * .5) * .1; },
  gaze(T, t, r) { POSE.sit(T, t, r); T.head[0] = -.1; T.head[1] = .25 + sin(t * .2 + r.seed) * .15; T.head[2] = .08; T.chest[0] = -.04; },
  slump(T, t, r) { POSE.sit(T, t, r); T.legL[0] = T.legR[0] = -1.36; T.shinL[0] = T.shinR[0] = .75; T.footL[0] = T.footR[0] = .25; T.legL[2] = .2; T.legR[2] = -.2; T.spine[0] = -.16; T.chest[0] = -.1; T.neck[0] = .2; T.head[0] = .08; T.head[2] = sin(t * .3) * .1; T.armL[2] = .5; T.armR[2] = -.5; },
  /** with the glasses in front of the eyes; the bird is somewhere up there */
  spy(T, t, r) { POSE.idle(T, t, r); T.head[0] = -.16 + sin(t * .43) * .1; T.head[1] = sin(t * .29 + r.seed) * .55; T.chest[1] = T.head[1] * .4; T.armL[0] = T.armR[0] = -1.5; T.foreL[0] = T.foreR[0] = -1.9; T.armL[2] = .3; T.armR[2] = -.3; },
  stretch(T, t, r) { const m = Math.floor(t / 5) % 3, s = sin(t * 1.2566), a = abs(s); POSE.idle(T, t, r); if (m === 0) { T.armL[2] = 2.7; T.armR[2] = -2.7; T.chest[2] = s * .3; T.spine[2] = s * .2; T.head[2] = s * .1; } else if (m === 1) { T.spine[0] = a * .75; T.chest[0] = a * .6; T.head[0] = a * .3; T.armL[0] = T.armR[0] = -a * 1.7; T.foreL[0] = T.foreR[0] = -.05; T.root[0] = a * .2; T.legL[0] = T.legR[0] = -a * .2; } else { T.legL[0] = -.75; T.shinL[0] = .95; T.footL[0] = -.2; T.legR[0] = .5; T.shinR[0] = .35; T.footR[0] = -.4; T.armL[2] = .9; T.armR[2] = -.9; T.foreL[0] = T.foreR[0] = -1.8; r.drop = .13 * r.P.q; T.chest[0] = .06; } },
  squat(T, t, r) { const a = .5 - .5 * cos(t * 2.6); T.legL[0] = T.legR[0] = -1.45 * a; T.shinL[0] = T.shinR[0] = 1.75 * a; T.footL[0] = T.footR[0] = -.3 * a; T.legL[2] = .12; T.legR[2] = -.12; T.spine[0] = .28 * a; T.chest[0] = .1; T.armL[0] = T.armR[0] = -1.5 * a; T.foreL[0] = T.foreR[0] = -.15; r.drop = .33 * a * r.P.q; },
  jacks(T, t, r) { const a = abs(sin(t * 3.6)); T.armL[2] = .15 + a * 2.6; T.armR[2] = -.15 - a * 2.6; T.legL[2] = a * .38; T.legR[2] = -a * .38; T.shinL[0] = T.shinR[0] = .12; T.legL[0] = T.legR[0] = -.06; r.bob = abs(sin(t * 7.2)) * .09 - .03; },
  yoyo(T, t, r) { POSE.idle(T, t, r); const u = (t * .55) % 1, d = sin(Math.PI * u) ** .8; T.armR[0] = -.55 - (1 - d) * .25; T.foreR[0] = -1.1 - (1 - d) * .3; T.head[0] = .12 + d * .2; T.head[1] = -.15; const q = r.prop; if (r.propName === 'yoyo' && q?.children[1]) { const l = .05 + d * .5 * r.P.q; q.children[0].scale.y = l; q.children[1].position.y = -l; q.children[1].rotation.x = t * 30; q.quaternion.copy(q.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(r.g.quaternion); } },
  juggle(T, t, r) { POSE.idle(T, t, r); T.armL[0] = -.55 + sin(t * 8) * .12; T.armR[0] = -.55 + sin(t * 8 + 3.14) * .12; T.foreL[0] = T.foreR[0] = -1.35; T.head[0] = -.12; T.legL[0] = T.legR[0] = -.08; T.shinL[0] = T.shinR[0] = .16; const q = r.prop; if (r.propName === 'balls' && q) q.children.forEach((b, i) => { const u = (t * 1.27 + i / 3) % 1, s = Math.floor(t * 1.27 + i / 3) % 2 ? 1 : -1; b.position.set(s * (.17 - .34 * u), -.22 + 2.6 * u * (1 - u), .02); }); },
  mix(T, t, r) { POSE.idle(T, t, r); T.armL[0] = -.7; T.armR[0] = -.95; T.foreL[0] = -1.25; T.foreR[0] = -1.3; T.armL[2] = -.05; T.armR[2] = .05; T.head[0] = .22; T.handR[2] = sin(t * 2.4) * .3; T.chest[0] = .06; },
  preen(T, t, r) { const m = Math.floor(t / 3.2) % 3, s = sin(t * .9); POSE.idle(T, t, r); T.root[1] = m === 1 ? s * .7 : 0; T.head[1] = m === 1 ? -s * .6 : s * .25; T.head[0] = -.05; T.chest[0] = -.06; T.armR[0] = m === 2 ? -1.05 : -.2; T.foreR[0] = m === 2 ? -2.2 : -.4; T.legR[0] = -.12; T.shinR[0] = .22; },
  /** a whole theatre, with one actor */
  drama(T, t, r) { const m = Math.floor(t / 2.6) % 4, s = sin(t * 2.4); POSE.idle(T, t, r); if (m === 0) { T.armR[0] = -1.75; T.foreR[0] = -.2; T.armR[2] = -.3; T.head[0] = -.16; T.head[1] = -.2; T.legL[0] = -.3; T.shinL[0] = .3; T.chest[0] = -.1; } else if (m === 1) { T.armL[0] = -1.1; T.foreL[0] = -2.3; T.armL[2] = -.2; T.head[0] = -.3; T.head[1] = .3; T.chest[0] = -.18; T.armR[2] = -.5; } else if (m === 2) { T.armL[2] = 1.3; T.armR[2] = -1.3; T.foreL[0] = T.foreR[0] = -.5; T.chest[1] = s * .3; T.head[0] = -.1; } else { T.spine[0] = .4; T.chest[0] = .2; T.head[0] = -.35; T.armL[0] = T.armR[0] = -.9 + s * .1; T.foreL[0] = T.foreR[0] = -.8; T.legL[0] = T.legR[0] = -.3; T.shinL[0] = T.shinR[0] = .5; } },
  grumble(T, t, r) { POSE.unwell(T, t, r); T.chest[0] = .05; T.spine[0] = .02; T.head[0] = .12; T.head[2] = 0; T.head[1] = sin(t * 2.6) > .55 ? sin(t * 9) * .22 : sin(t * .4) * .3; T.footR[0] = Math.max(0, sin(t * 7)) * -.28; T.legL[0] = T.legR[0] = 0; T.shinL[0] = T.shinR[0] = 0; },
  /** not a muscle. Nearly */
  statue(T, t, r) { const m = Math.floor(r.seed * 7) % 2; T.armR[2] = m ? -2.5 : -1.2; T.armR[0] = m ? 0 : -.4; T.foreR[0] = m ? 0 : -1.4; T.armL[0] = -.5; T.foreL[0] = -2.1; T.armL[2] = -.25; T.legR[0] = -.35; T.shinR[0] = .5; T.head[0] = -.2; T.head[1] = -.35; T.chest[1] = .15; T.root[2] = sin(t * 1.1) > .97 ? .06 : 0; },
  robot(T, t, r) { const u = t * 1.6, a = Math.round(sin(u)), b = Math.round(cos(u * .7)); T.armL[0] = a > 0 ? -1.5 : 0; T.foreL[0] = -1.5 * (a > 0 ? .1 : 1); T.armR[0] = b > 0 ? -1.5 : 0; T.foreR[0] = -1.5 * (b > 0 ? .1 : 1); T.armL[2] = .3; T.armR[2] = -.3; T.head[1] = a * .5; T.chest[1] = b * .35; T.root[1] = -a * .3; T.spine[0] = b < 0 ? .25 : 0; T.legL[0] = T.legR[0] = -.12; T.shinL[0] = T.shinR[0] = .24; r.drop = .01; },
  /** a horse, and somebody on it */
  gallop(T, t, r) { const p = r.phase, c = cos(p); POSE.walk(T, t, r); T.armL[0] = -1.1 + c * .14; T.armR[0] = -1.1 + c * .14; T.foreL[0] = T.foreR[0] = -.9; T.armL[2] = -.08; T.armR[2] = .08; T.chest[0] = .12; T.head[0] = -.1; r.bob += abs(sin(p)) * .05; },
  strut(T, t, r) { const p = r.phase, c = cos(p); POSE.walk(T, t, r); T.chest[0] = -.14; T.spine[0] = -.06; T.head[0] = -.12; T.armL[2] = .26; T.armR[2] = -.26; T.armL[0] = c * .55; T.armR[0] = -c * .55; T.chest[1] = c * .24; T.root[2] = c * .05; },
  /** asleep, but on the way somewhere */
  sleepwalk(T, t, r) { POSE.walk(T, t, r); T.armL[0] = T.armR[0] = -1.45; T.foreL[0] = T.foreR[0] = -.12; T.armL[2] = .04; T.armR[2] = -.04; T.head[0] = .16 + sin(t * .8) * .06; T.head[2] = .12; T.chest[1] = 0; },
  ponder(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -1.02; T.foreR[0] = -2.2; T.armR[2] = .25; T.armL[0] = -.5; T.foreL[0] = -1.6; T.armL[2] = -.3; T.head[0] = -.06; T.head[1] = sin(t * .7) * .4; T.head[2] = .1; T.legR[0] = -.1; T.shinR[0] = .2; },
  mutter(T, t, r) { POSE.talk(T, t, r); T.head[1] = sin(t * .8) * .5; T.chest[1] = sin(t * .5) * .15; },
  /** holding a cup with both hands, in no hurry */
  warm(T, t, r) { POSE.idle(T, t, r); T.armL[0] = T.armR[0] = -.55; T.foreL[0] = T.foreR[0] = -1.55; T.armL[2] = -.16; T.armR[2] = .16; T.head[0] = .04; T.head[1] = sin(t * .25 + r.seed) * .3; },
  skyward(T, t, r) { POSE.idle(T, t, r); T.head[0] = -.42; T.head[1] = sin(t * .22 + r.seed) * .4; T.chest[0] = -.12; T.armL[0] = T.armR[0] = .12; },
  shoulder(T, t, r) { POSE.idle(T, t, r); T.head[0] = .3 + sin(t * .5) * .06; T.chest[0] = .22; T.spine[0] = .06; T.armL[0] = T.armR[0] = -.1; T.armL[2] = .02; T.armR[2] = -.02; T.foreL[0] = T.foreR[0] = -.08; },
});
for (const k of ['write', 'sketch', 'fiddle', 'sort', 'knit', 'cards', 'gaze', 'slump']) SIT[k] = 1;
for (const k of ['gallop', 'strut', 'sleepwalk']) STEPS[k] = 1;
for (const k of ['sketchup', 'spy', 'stretch', 'squat', 'jacks', 'yoyo', 'juggle', 'mix', 'preen', 'drama', 'grumble', 'statue', 'robot', 'ponder', 'mutter', 'warm', 'skyward', 'shoulder']) REST[k] = 1;

/* ---------- where the hands are ----------
   side: 1 left, -1 right · from the chest (c), the hips (h) or the head (f) · [x to the outside, up, forward, how] */
const SELFHAND = {
  write: { c: [[.09, -.1, .25, 'up'], [.045, .035, .27, 'down']], wob: 1 }, sketch: { c: [[.09, -.1, .25, 'up'], [.04, .04, .28, 'down']], wob: 2 }, sketchup: { c: [[.09, -.1, .25, 'up'], [.04, .04, .28, 'down']], wob: 2 },
  fiddle: { c: [[.12, -.03, .25, 'in'], [.05, .06, .2, 'down']], wob: 1 }, sort: { c: [[.15, -.09, .26, 'up'], [.05, .035, .28, 'down']], wob: 3 }, knit: { c: [[.075, .01, .2, 'in'], [.075, .01, .2, 'in']], wob: 1.5 }, cards: { c: [[.07, .02, .24, 'cup'], [.06, -.02, .25, 'cup']], wob: 3 },
  spy: { f: [[.052, .058, .15, 'face'], [.052, .058, .15, 'face']] }, mix: { c: [[.07, .0, .27, 'cup'], [.06, .09, .25, 'cup']] }, grumble: { c: [[-.08, -.1, .165, 'back'], [-.08, -.15, .185, 'back']] }, paper: { c: [[.19, -.02, .27, 'in'], [.19, -.02, .27, 'in']] }, photo: { c: [[.08, -.05, .22, 'in'], [.08, -.05, .22, 'in']] }, warm: { c: [[.035, -.06, .21, 'cup'], [.045, -.06, .21, 'cup']] },
  desperate: { h: [[.02, -.03, .13, 'cup'], [.012, .0, .145, 'cup']] },
  // small habits while standing
  hips: { h: [[.155, .1, .02, 'back'], [.155, .1, .02, 'back']] }, fold: { c: [[-.08, -.1, .165, 'back'], [-.08, -.145, .18, 'back']] }, behind: { h: [[.035, .05, -.15, 'down'], [.02, .08, -.17, 'down']] }, pockets: { h: [[.14, -.03, .075, 'down'], [.14, -.03, .075, 'down']] }, clasp: { h: [[.018, .05, .16, 'cup'], [.018, .075, .17, 'cup']] }, knees: { h: [[.12, .1, .3, 'down'], [.12, .1, .3, 'down']] }, lap: { h: [[.03, .13, .2, 'down'], [.03, .15, .2, 'down']] },
  // small moments
  yawn: { f: [, [-.01, -.075, .14, 'face']] }, watch: { c: [[-.02, .02, .22, 'back'], null] }, scratch: { f: [, [.06, .13, .03, 'face']] }, chin: { f: [, [-.005, -.12, .11, 'face']] }, dust: { h: [, [.09, -.02, .13, 'down']] }, nose: { f: [, [.0, -.01, .15, 'face']] }, twirl: { f: [, [.1, .0, .06, 'face']] },
};
const SELFKEEP = { clasp: 1, hips: 2, fold: 3, pockets: 4 }; // the same ways of standing in idleHands
const _selfv = new THREE.Vector3();
{ const f = armTo; armTo = function (p, k, to, how, dt, on) {
  const r = p._r, w = p._show, M = r.me; let H = null;
  if (M && !p._v?.path.length && !p._busySoc && !p._hold) { const g = M.g && !(k === 'L' && HELD[r.propName]) ? SELFHAND[M.g.k] : null; H = SELFHAND[w === 'sitread' || w === 'read' ? r.propName : w === 'gaze' && r.propName === 'photo' ? 'photo' : w === 'warm' && r.propName === 'mug' ? 'warm' : w]; if (g && (w === 'idle' || w === 'sit' || w === 'gaze' || w === 'slump') && !r.propName) { const l = (g.c || g.h || g.f)[k === 'L' ? 0 : 1]; if (l) H = g; } if (!H && M.hand && !r.propName && (w === 'idle' || w === 'sit' || w === 'walk')) H = SELFHAND[M.hand]; }
  else if (M?.hand && w === 'walk' && !r.propName && !p._carry && !p._hold && !p._busySoc) H = SELFHAND[M.hand];
  if (H && (w === 'idle' || w === 'walk') && H === SELFHAND[M.hand] && SELFKEEP[M.hand]) { // where hips, pockets and belly are, idleHands knows
    const n = SELFKEEP[M.hand], g = r.g.position, cs = cos(p._f), sn = sin(p._f), was = [r.stand, r.side], i = k === 'L' ? 0 : 1; if (w === 'walk' && n === 4 && (/skirt|kilt/.test(p.look.bottom) || isDress(p.look))) return f(p, k, to, how, dt, on);
    r.stand = n; r.side = n === 2 && i ? -1 : 1; const a = idleHands(r, p, (x, y, z) => new THREE.Vector3(g.x + x * cs + z * sn, y + g.y, g.z - x * sn + z * cs), null)[i]; [r.stand, r.side] = was; return f(p, k, a[0], a[1], dt, a);
  }
  const l = H && (H.c || H.h || H.f)[k === 'L' ? 0 : 1];
  if (l) {
    const s = k === 'L' ? 1 : -1, q = r.P.q, c = .35 + .65 * q, W = H.wob && k === 'R' ? H.wob : 0, a = r.tt * 5; to = new THREE.Vector3(s * l[0], l[1], l[2]);
    if (H.wob > 1 && k === 'L' && w === 'knit') to.x += sin(a) * .012; if (W) { to.x += sin(a) * .012 * W; to.y += cos(a * .77) * .008 * W; }
    if (H.f) to.applyMatrix4(r.H.matrixWorld); else if (H.c) { to.multiplyScalar(c); to.applyMatrix4(r.b.chest.matrixWorld); } else { const cs = cos(p._f), sn = sin(p._f), x = to.x * (.45 + .55 * q) * r.P.w, z = H === SELFHAND.lap ? Math.max(to.z * c, (r.front?.[0] || 0) + .035) : to.z * c; to.set(r.g.position.x + x * cs + z * sn, r.y + r.P.hip + to.y * q + r.g.position.y, r.g.position.z - x * sn + z * cs); }
    how = l[3]; on = 1;
  } return f(p, k, to, how, dt, on);
}; }

/* ---------- habits on top of standing, walking and sitting ----------
   r.me = { st: how one stands, wk: how one walks, si: how one sits, m: mood, hand: what the hands do, g: a small moment { k, u } } */
const SELFSTAND = {
  hips: (T, t, r) => { T.chest[0] = -.05; T.head[0] = -.03; }, fold: (T, t, r) => { T.head[0] = .05; T.armL[2] = -.1; T.armR[2] = .1; }, behind: T => { T.chest[0] = -.07; T.spine[0] = -.02; }, pockets: (T, t, r) => { T.chest[0] = .07; T.head[0] = .03; }, clasp: (T, t) => { T.head[0] = .1; T.chest[0] = .03; },
  bounce(T, t, r) { const s = Math.max(0, sin(t * 3.4)); r.bob = s * .022; T.footL[0] = T.footR[0] = s * .22; T.legL[0] = T.legR[0] = -s * .05; T.armL[0] += s * .1; T.armR[0] += s * .1; T.foreL[0] = T.foreR[0] = -1.35; T.armL[2] = .16; T.armR[2] = -.16; T.head[2] = sin(t * 1.7) * .1; },
  lean(T, t, r) { const s = r.seed > 3 ? 1 : -1, o = sin(t * .16 + r.seed) > 0 ? 1 : -1, d = s * o; T.root[2] = d * .07; T.legL[2] = -d * .07; T.legR[2] = -d * .07; T.spine[2] = -d * .1; T.chest[0] = .09; T[d > 0 ? 'legR' : 'legL'][0] = -.16; T[d > 0 ? 'shinR' : 'shinL'][0] = .34; T.head[2] = d * .05; },
  rock(T, t, r) { const s = sin(t * 1.5); T.root[2] = s * .06; T.legL[2] = T.legR[2] = -s * .06; T.head[2] = -s * .1; T.head[1] = sin(t * .4) * .35; T.armL[0] = s * .2; T.armR[0] = -s * .2; },
};
const SELFWALK = {
  bouncy(T, t, r) { r.bob += abs(sin(r.phase)) * .03; T.armL[0] *= 1.35; T.armR[0] *= 1.35; T.head[2] = cos(r.phase) * .07; T.chest[0] = -.02; }, neat(T) { T.armL[0] *= .55; T.armR[0] *= .55; T.chest[0] = -.03; T.chest[1] *= .5; },
  heavy(T) { T.head[0] = .16; T.chest[0] = .13; T.armL[2] = .24; T.armR[2] = -.24; T.armL[0] *= 1.15; T.armR[0] *= 1.15; T.foreL[0] -= .3; T.foreR[0] -= .3; }, shy(T) { T.head[0] = .2; T.chest[0] = .08; T.armL[0] *= .4; T.armR[0] *= .4; T.armL[2] = .02; T.armR[2] = -.02; }, lazy(T, t, r) { T.chest[0] = .1; T.head[0] = .06; T.head[2] = cos(r.phase) * .05; T.root[2] = cos(r.phase) * .03; },
};
const SELFSIT = {
  crossed(T, t, r) { const L = r.seed > 3; const a = L ? 'legL' : 'legR', b = L ? 'shinL' : 'shinR', c = L ? 'footL' : 'footR', s = L ? -1 : 1; T[a][0] = -1.72; T[a][2] = s * .3; T[b][0] = 1.36 + sin(t * .9) * .04; T[c][0] = .3 + sin(t * 1.7) * .12; T.chest[0] = -.03; }, upright(T) { T.legL[2] = .03; T.legR[2] = -.03; T.chest[0] = -.04; T.spine[0] = -.02; },
  slouch(T, t) { T.legL[0] = T.legR[0] = -1.4; T.shinL[0] = T.shinR[0] = .95; T.footL[0] = T.footR[0] = .1; T.legL[2] = .17; T.legR[2] = -.17; T.spine[0] = -.1; T.chest[0] = -.05; T.head[0] = .1; }, knee(T, t) { const s = Math.max(0, sin(t * 11)); T.footR[0] = -s * .16; T.legR[0] -= s * .035; T.shinR[0] += s * .02; T.chest[0] = .1; },
  /** in a skirt: knees together, one ankle in front of the other */
  ankles(T, t, r) { const L = r.seed > 3; T.legL[2] = -.02; T.legR[2] = .02; T[L ? 'shinL' : 'shinR'][0] = 1.28; T[L ? 'shinR' : 'shinL'][0] = 1.5; T.shinL[2] = -.25; T.shinR[2] = .25; T.footL[0] = T.footR[0] = .08; T.chest[0] = -.03; },
  tailor(T, t, r) { playLotus(T, r); r.up = (r.back ? .13 : .06) * r.P.q; T.spine[0] = 0; T.chest[0] = -.03; }, // the shins lie on the seat; pointing down they went through every cushion
};
const SELFMOOD = {
  grief(T) { T.head[0] = .46; T.chest[0] += .2; T.spine[0] += .08; T.armL[0] *= .4; T.armR[0] *= .4; }, love(T, t) { T.head[2] += sin(t * 1.1) * .12; T.chest[2] += sin(t * 1.1) * .05; T.head[0] = -.06; }, triumph(T) { T.chest[0] -= .1; T.head[0] = -.16; T.armL[0] *= 1.25; T.armR[0] *= 1.25; }, worn(T, t) { T.head[0] = .22; T.chest[0] += .1; T.armL[0] *= .5; T.armR[0] *= .5; }, sore(T) { T.head[0] = .14; T.chest[0] += .07; T.armL[2] = .2; T.armR[2] = -.2; },
};
/** d how long · k(T, u, r) what the body adds, u from 0 to 1 · sit: also when sitting */
const selfBell = u => sin(Math.PI * clamp(u, 0, 1)) ** .6;
const SELFGEST = {
  yawn: { d: 2.6, sit: 1, k(T, u, r) { const b = selfBell(u); T.head[0] -= b * .3; T.chest[0] -= b * .1; r.face.o = b * .95; r.face.tired = b * .8; } }, watch: { d: 2, sit: 1, k(T, u) { const b = selfBell(u); T.head[0] += b * .34; T.head[1] = b * .12; } },
  tap: { d: 3.4, k(T, u, r) { T.footR[0] = -Math.max(0, sin(u * 38)) * .3; T.head[1] = sin(u * 4) * .3; } }, scratch: { d: 1.7, sit: 1, k(T, u) { T.head[2] -= selfBell(u) * .16; T.head[0] += .05; } }, chin: { d: 3.2, sit: 1, k(T, u) { const b = selfBell(u); T.head[1] = b * .28; T.head[0] -= b * .06; } },
  neck: { d: 2.6, sit: 1, k(T, u) { const b = selfBell(u); T.head[2] = sin(u * 6.28) * .42 * b; T.head[0] += cos(u * 6.28) * .18 * b; T.chest[2] += sin(u * 6.28) * .05; } }, shrug: { d: 1, sit: 1, k(T, u, r) { const b = selfBell(u); T.armL[2] += b * .25; T.armR[2] -= b * .25; T.foreL[0] -= b * .9; T.foreR[0] -= b * .9; T.head[2] = b * .14; } },
  look: { d: 2.8, sit: 1, k(T, u) { T.head[1] = sin(u * 6.28) * .75; T.chest[1] = sin(u * 6.28) * .2; } }, sigh: { d: 2, sit: 1, k(T, u) { const b = selfBell(u); T.chest[0] += (u < .4 ? -b * .1 : b * .16); T.head[0] += u < .4 ? -b * .08 : b * .22; } }, dust: { d: 1.8, k(T, u) { T.head[0] += selfBell(u) * .4; T.chest[0] += selfBell(u) * .12; } },
  sway: { d: 5, sit: 1, k(T, u) { const s = sin(u * 25) * selfBell(u); T.chest[2] += s * .08; T.head[2] -= s * .16; T.root[2] += s * .02; T.footR[0] -= Math.max(0, s) * .15; } }, hop: { d: .8, k(T, u, r) { const s = abs(sin(u * 6.28)); r.bob += s * .07; T.legL[0] -= s * .1; T.legR[0] -= s * .1; T.shinL[0] += s * .2; T.shinR[0] += s * .2; } }, nose: { d: 1.1, sit: 1, k(T, u) { T.head[0] -= selfBell(u) * .1; } },
  twirl: { d: 2.8, sit: 1, k(T, u) { T.head[2] -= selfBell(u) * .14; T.head[1] += sin(u * 3) * .15; } }, arms: { d: 2.6, k(T, u) { const b = selfBell(u); T.armL[2] = .1 + b * 2.7; T.armR[2] = -.1 - b * 2.7; T.chest[0] -= b * .14; T.head[0] -= b * .12; } },
};
{ const own = (n, tab, key) => { const f = POSE[n]; POSE[n] = function (T, t, r) { f(T, t, r); const M = r.me; if (!M || M.at !== n) return; let h = M[key]; if (n === 'idle' && (M.fe || r.stand === 3)) r.stand = 0; /* a feeling has its own hands, and only who is cross folds the arms */ if (n === 'sit' && r.skirt && (h === 'crossed' || h === 'slouch' || h === 'tailor')) h = 'ankles'; if (n === 'sit' && r.seats && h === 'tailor') h = 'upright'; if (h && tab[h]) tab[h](T, t, r); if (M.m && SELFMOOD[M.m]) SELFMOOD[M.m](T, t, r); const g = M.g, D = g && SELFGEST[g.k]; if (D && n !== 'walk' && (n === 'idle' || D.sit)) D.k(T, g.u, r); }; }; own('idle', SELFSTAND, 'st'); own('walk', SELFWALK, 'wk'); own('sit', SELFSIT, 'si');
  const f = POSE.cook; POSE.cook = function (T, t, r) { f(T, t, r); if (!r.me?.dc) return; const s = sin(t * 3.2); T.root[2] = s * .07; T.legL[2] = -s * .07; T.legR[2] = -s * .07; T.chest[2] = -s * .09; T.head[2] = s * .1; T.legL[0] = Math.max(0, s) * -.22; T.shinL[0] = Math.max(0, s) * .42; T.legR[0] = Math.max(0, -s) * -.22; T.shinR[0] = Math.max(0, -s) * .42; }; } // who dances at the stove
/** what p's body is up to: called for everybody in view, every frame. selfHabits and selfMoment are in 6n-self.js */
{ const f = bodyTo; bodyTo = function (p, dt) {
  f(p, dt); const r = p._r; if (!p.me || p.age === 'baby' || p.age === 'toddler') { if (r) r.me = null; return; } if (p._gait && p._show === 'walk') p._show = p._gait; const w = p._show, n = w === 'gallop' || w === 'strut' ? '' : w, M = r.me || (r.me = { at: '', n: rnd(4, 14) }), still = (n === 'idle' || n === 'sit') && !p._hold && !p._busySoc && !r.propName && !p._carry && !p.ill;
  const fe = feelOf(p); if (M.at !== n || M.fe !== fe) { M.at = n; M.fe = fe; M.t = 0; M.g = null; M.st = M.si = M.hand = null; M.dc = n === 'cook' && hasQuirk(p, 'hotpot'); if (n === 'idle' || n === 'sit' || n === 'walk') { M.m = FEELWAY[fe]?.m || moodOf(p); M.h = selfHabits(p); M.wk = M.h.wk; if (n === 'sit') { M.si = M.h.si; } if (n === 'walk' && M.h.wh && !p._carry && !r.propName) M.hand = M.h.wh; } }
  if (!speed || !still) { if (M.g && !still) M.g = null; if (M.hand && n !== 'walk') M.hand = null; return; } M.t += dt * Math.min(2, PACE[speed]);
  if (M.t > 1.6 && !M.st && n === 'idle') { M.st = M.h.st; M.hand = M.h.sh; } if (M.t > 2 && n === 'sit' && !M.hand) M.hand = M.h.ih || '-';
  if (M.g) { M.g.u += dt * Math.min(2, PACE[speed]) / SELFGEST[M.g.k].d; if (M.g.u >= 1) M.g = null; } else if (speed < 3 && (M.n -= dt * PACE[speed]) < 0) { M.n = M.fe ? rnd(3, 8) : rnd(7, 20); const k = selfMoment(p, n); if (k && SELFGEST[k] && (n === 'idle' || SELFGEST[k].sit)) M.g = { k, u: 0 }; }
}; }
