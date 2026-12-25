/* ============================================================
   Extra poses and props, added to POSE, SIT, LIE and PROPS
   ============================================================ */
Object.assign(POSE, {
  strum(T, t, r) { POSE.idle(T, t, r); T.armL[0] = -.75; T.armL[2] = .55; T.foreL[0] = -1.3; T.armR[0] = -.35; T.armR[2] = .1; T.foreR[0] = -1.15 + sin(t * 9) * .22; T.head[0] = .16 + sin(t * 4.5) * .06; T.head[1] = .25; T.chest[2] = sin(t * 2.2) * .05; },
  box(T, t, r) { const s = sin(t * 6), a = Math.max(0, s), b = Math.max(0, -s); T.legL[0] = -.25; T.shinL[0] = .35; T.legR[0] = .15; T.shinR[0] = .25; T.armL[0] = -.9 - a * .6; T.foreL[0] = -2 + a * 1.75; T.armR[0] = -.9 - b * .6; T.foreR[0] = -2 + b * 1.75; T.chest[1] = s * .3; T.chest[0] = .12; T.head[0] = .05; r.bob = abs(sin(t * 6)) * .02; },
  swing(T, t, r) { const s = sin(t * 2.1 + r.blink); T.root[0] = s * .28; T.legL[0] = T.legR[0] = -1.4; T.shinL[0] = T.shinR[0] = 1.1 - s * .8; T.armL[0] = T.armR[0] = -.6; T.foreL[0] = T.foreR[0] = -1.7; T.armL[2] = .2; T.armR[2] = -.2; T.head[0] = -.1 - s * .1; },
  fish(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.95 + sin(t * .7) * .05; T.foreR[0] = -.55; T.armL[0] = -.8; T.foreL[0] = -.9; T.armL[2] = -.25; T.head[0] = .14; T.head[1] = sin(t * .4) * .12; },
  shake(T, t, r) { T.armL[0] = T.armR[0] = -1.2 + sin(t * 13) * .16; T.foreL[0] = T.foreR[0] = -1.3; T.armL[2] = -.2; T.armR[2] = .2; T.chest[2] = sin(t * 6) * .06; T.head[2] = sin(t * 3) * .08; },
  drink(T, t, r) { POSE.idle(T, t, r); const e = Math.max(0, sin(t * .9)); T.armR[0] = -.4 - e * .5; T.foreR[0] = -1.2 - e * .95; T.head[0] = -e * .18; T.armL[0] = -.1; },
  climb(T, t) { const s = sin(t * 3); T.armL[0] = -2.5 - s * .35; T.armR[0] = -2.5 + s * .35; T.foreL[0] = -.5 + s * .3; T.foreR[0] = -.5 - s * .3; T.legL[0] = -.8 + s * .5; T.legR[0] = -.8 - s * .5; T.shinL[0] = 1.1 - s * .4; T.shinR[0] = 1.1 + s * .4; T.head[0] = -.35; T.root[2] = s * .06; },
  chin(T, t, r) { const s = (sin(t * 2.4) + 1) / 2; T.armL[2] = 2.75 - s * .45; T.armR[2] = -2.75 + s * .45; T.foreL[2] = s * 1.1; T.foreR[2] = -s * 1.1; T.shinL[0] = T.shinR[0] = .9; T.legL[0] = T.legR[0] = -.12; r.bob = s * .26; },
  drum(T, t, r) { POSE.sit(T, t, r); const a = sin(t * 11), b = sin(t * 11 + 2); T.armL[0] = -.85 + a * .16; T.armR[0] = -.85 + b * .16; T.foreL[0] = -.95 + a * .35; T.foreR[0] = -.95 + b * .35; T.armL[2] = .22; T.armR[2] = -.22; T.head[0] = .1 + abs(sin(t * 5.5)) * .16; T.chest[2] = sin(t * 2.7) * .05; },
  pour(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.85; T.foreR[0] = -.55 + sin(t * 1.6) * .06; T.chest[0] = .14; T.chest[1] = sin(t * .8) * .3; T.head[0] = .25; },
  sneak(T, t, r) { POSE.walk(T, t, r); T.chest[0] = .38; T.head[0] = -.25; T.armL[0] = T.armR[0] = -.7; T.foreL[0] = T.foreR[0] = -1.4; },
  ghost(T, t, r) { T.armL[0] = T.armR[0] = -1.35 + sin(t * 1.2) * .1; T.foreL[0] = T.foreR[0] = -.2; T.head[2] = sin(t * .9) * .14; T.legL[0] = .15 + sin(t * .8) * .08; T.legR[0] = .3 + sin(t * .8 + 1) * .08; T.shinL[0] = T.shinR[0] = .4; r.bob = .16 + sin(t * 1.5) * .05; },
});
Object.assign(SIT, { swing: 1, drum: 1 });
Object.assign(PROPS, {
  guitar: () => [rot(G3(R(.3, .1, .34, 'wood:#c98f55', 0, -.05, -.16, .05), R(.23, .1, .26, 'wood:#c98f55', 0, -.05, .1, .05), B(.045, .03, .5, 'wood:#5b3a26', 0, .035, .42), B(.08, .025, .13, 'wood:#5b3a26', 0, .035, .72)), 1.35, 1.35, 0), 'both', [0, -.12, .16]],
  rod: () => [G3(C(.009, 1.5, 'wood:#7a5436', 0, 0, 0, .004), C(.016, .16, INK, 0, -.05, 0), S(.03, STEEL, .02, .12, 0)), 'R', [0, -.1, .02], [1.05, 0, 0]],
  can: () => [G3(C(.075, .14, 'metal:#6aa39a', 0, -.1, .1), rot(C(.014, .2, 'metal:#6aa39a', 0, -.04, .17), .9), C(.03, .02, 'metal:#6aa39a', 0, .07, .35), B(.02, .02, .14, 'metal:#6aa39a', 0, .06, .08)), 'R', [0, -.12, .02]],
  sack: () => [G3(S(.17, 'fab:#8a7355', 0, -.16, 0, 1, 1.15, .9), C(.04, .07, 'fab:#8a7355', 0, .02, 0, .06)), 'R', [0, -.1, .02]],
  glass: () => [G3(Lt([[0, 0], [.03, 0], [.038, .1], [.034, .1], [.027, .006], [0, .006]], glass('#f6b0a0', .7)), rot(C(.003, .13, 'plas:#e8604c', .012, .04, 0), 0, 0, -.2), cone(.035, .02, 'fab:#f2b84b', -.02, .11, 0, 8)), 'R', [0, -.12, .02]],
  sticks: () => [rot(C(.006, .32, 'wood:#e2c9a4', 0, 0, 0), 1.3), 'R', [0, -.1, .03]],
});
