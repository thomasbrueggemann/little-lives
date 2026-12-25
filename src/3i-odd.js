/* ============================================================
   What the strange looks like: bodies that float, pale, glow, grow or
   take their time, the small things that follow them, fog in the morning,
   the odd things themselves, the visitors' luggage and the rewards for a
   life well spent. The rules are in 6x-odd.js. Nothing here changes a
   saved body: all of it is worked out anew in every picture
   ============================================================ */
/** poses and things in the hand; 6x-odd.js calls this once their tables exist */
function oddPoses() {
Object.assign(POSE, {
  /** nothing under the feet */
  oddfloat(T, t, r) { const s = sin(t * 1.3 + r.seed); T.chest[0] = -.06; T.armL[2] = .8 + s * .16; T.armR[2] = -.8 + s * .16; T.armL[0] = T.armR[0] = -.12; T.foreL[0] = T.foreR[0] = -.3; T.legL[0] = .12 + s * .16; T.legR[0] = .2 - s * .16; T.shinL[0] = .42 + s * .12; T.shinR[0] = .5 - s * .12; T.footL[0] = T.footR[0] = .5; T.head[0] = .14; T.head[2] = s * .06; T.root[2] = s * .05; },
  /** arms out, eyes shut */
  oddsleep(T, t, r) { POSE.walk(T, t, r); T.armL[0] = T.armR[0] = -1.42; T.foreL[0] = T.foreR[0] = -.16; T.armL[2] = -.06; T.armR[2] = .06; T.head[0] = .16; T.chest[0] = .05; r.blink = .09; },
  /** one, two, three */
  oddwaltz(T, t, r) { POSE.walk(T, t, r); const a = sin(r.phase / 1.5); T.armL[0] = -1.25; T.armL[2] = .72; T.foreL[0] = -.75; T.armR[0] = -1.05; T.armR[2] = -.25; T.foreR[0] = -1.35; T.chest[1] = a * .34; T.root[2] = a * .09; T.head[2] = -a * .12; r.bob = abs(sin(r.phase * .75)) * .035; },
  oddgrind(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.95 + sin(t * 5) * .2; T.foreR[0] = -.85 + cos(t * 5) * .28; T.armR[2] = -.12; T.armL[0] = -.75; T.foreL[0] = -.7; T.chest[0] = .1; T.chest[2] = sin(t * 2.5) * .05; T.head[2] = sin(t * 1.25) * .1; },
  /** something overhead that has to be wrung out */
  oddwring(T, t, r) { const s = sin(t * 6); T.armL[0] = T.armR[0] = -2.55; T.armL[2] = -.12 + s * .1; T.armR[2] = .12 + s * .1; T.foreL[0] = -.75 + s * .25; T.foreR[0] = -.75 - s * .25; T.chest[1] = s * .12; T.head[0] = -.34; T.legL[0] = -.12; T.shinL[0] = .2; },
  oddbow(T, t, r) { const e = (1 - cos(Math.min(6.28, (t % 5) * 1.6))) / 2; POSE.idle(T, t, r); T.spine[0] = e * .5; T.chest[0] = e * .3; T.head[0] = e * .2; T.armR[0] = -e * .9; T.foreR[0] = -e * 1.5; T.armR[2] = e * .35; },
  /** as if there were nobody */
  oddwall(T, t, r) { T.armL[2] = .5; T.armR[2] = -.5; T.armL[0] = T.armR[0] = .12; T.head[1] = sin(t * .5) * .5; T.head[0] = -.05; r.bob = sin(t * 1.2) * .004; },
  oddlift(T, t, r) { const s = sin(t * 2.2); T.armL[0] = T.armR[0] = -2.7 + s * .18; T.foreL[0] = T.foreR[0] = -.25; T.armL[2] = .1; T.armR[2] = -.1; T.head[0] = -.4; T.chest[0] = -.1; T.legL[2] = .12; T.legR[2] = -.12; },
});
STEPS.oddsleep = STEPS.oddwaltz = 1; Object.assign(REST, { oddgrind: 1, oddwring: 1, oddbow: 1, oddwall: 1, oddlift: 1, oddfloat: 1 });
{
  const bag = (c, k) => G3(R(.4, .28, .13, 'lea:' + c, 0, -.36, 0, .03), B(.41, .02, .135, 'lea:' + k, 0, -.25, 0), B(.03, .285, .137, 'lea:' + k, -.11, -.362, 0), B(.03, .285, .137, 'lea:' + k, .11, -.362, 0), C(.012, .12, 'lea:' + k, -.055, -.08, 0), S(.012, 'metal:#d9b25e', 0, -.22, .07), R(.1, .02, .025, 'lea:' + k, 0, -.05, 0, .01), B(.07, .05, .002, 'paint:#4f8f8a', -.03, -.32, .066), B(.05, .04, .002, 'paint:#e0a94a', .15, -.2, .066));
  Object.assign(PROPS, {
    oddcase: () => [bag('#8a5a34', '#4a2f1f'), 'R', [0, -.06, .02], [0, Math.PI / 2, 0]],
    oddbook: () => [G3(R(.2, .28, .03, 'lea:#3c4a5a', 0, 0, 0, .008), B(.19, .27, .034, '#f3ead6', .006, .005, .001), C(.004, .16, 'wood:#d9b25e', .12, .1, .03)), 'L', [.02, -.16, .06], [-.6, .2, 0]],
    oddlamp: () => [G3(C(.05, .012, 'metal:#4a4f56', 0, -.3, 0), C(.042, .11, glass('#ffe9b0', .5), 0, -.288, 0), S(.028, glow('#ffc65c', 1.7), 0, -.235, 0, .8, 1.3, .8), C(.05, .02, 'metal:#4a4f56', 0, -.18, 0, .02), C(.003, .1, 'metal:#4a4f56', 0, -.16, 0)), 'R', [0, -.05, .03]],
    oddpot: () => [G3(Lt([[0, 0], [.1, 0], [.12, .03], [.12, .12], [.11, .12], [.105, .03], [0, .012]], 'cer:#5a6a58'), C(.112, .012, 'cer:#5a6a58', 0, .12, 0, .1), S(.016, 'cer:#cfd8c4', 0, .142, 0), S(.018, 'cer:#5a6a58', .13, .09, 0), S(.018, 'cer:#5a6a58', -.13, .09, 0)), 'both', [0, -.14, .27]],
    oddcandle: () => [G3(C(.035, .01, 'metal:#d9b25e', 0, 0, 0), C(.011, .1, '#fff6df', 0, .01, 0), S(.009, glow('#ffb04a', 2.2), 0, .125, 0, .8, 1.6, .8)), 'R', [.03, -.1, .0], [Math.PI / 2, 0, 0]],
    oddpen: () => [G3(C(.004, .17, 'plas:#2c2e35', 0, 0, 0, .009), S(.012, 'metal:#d9b25e', 0, .17, 0)), 'R', [0, -.1, .02], [.6, 0, 0]],
  });
}
}
OBJKIND.oddchair = 'fab'; Object.assign(OBJKIND, { odddoor: 'paint', oddclock: 'wood', odddraw: 'wood', doorpost: 'wood', readshelf: 'wood', applause: 'plas', mendbasket: 'fab' });

/* ---------- the odd things, and rewards for a life well spent ---------- */
{
  const leg = (x, z, h, c) => C(.022, h, c, x, 0, z, .03), G0 = '#d9b25e';
  Object.assign(MODEL, {
    odddoor: c => [B(.92, .06, .3, 'wood:#6b4a30', 0, 0, 0), B(.09, 2.06, .13, c, -.4, .05, 0), B(.09, 2.06, .13, c, .4, .05, 0), B(.96, .1, .17, c, 0, 2.08, 0), B(1.02, .035, .2, c, 0, 2.18, 0), B(.7, 1.98, .045, c, 0, .07, -.01), [[-.17, 1.2], [.17, 1.2], [-.17, .3], [.17, .3]].map(([x, y]) => B(.23, .68, .062, shade(bare(c), .84), x, y, -.01)), S(.035, 'metal:' + G0, .27, 1.02, .045), B(.04, .1, .055, 'metal:' + G0, .27, .97, -.01), B(.66, .012, .02, glow('#ffe2a0', 1), 0, .062, .03), rot(B(.13, .19, .012, 'paint:#fff6df', -.02, 1.45, .03), 0, 0, -.06)],
    oddclock: c => [R(.5, .1, .34, c, 0, 0, 0, .02), B(.36, 1.12, .24, c, 0, .1, 0), B(.24, .86, .02, glass('#e8f1ea', .35), 0, .22, .125), R(.52, .5, .32, c, 0, 1.2, 0, .06), rot(C(.19, .02, 'cer:#fbf3dd', 0, 1.45, .165), Math.PI / 2), rot(cone(.2, .2, c, 0, 1.68, 0, 4), 0, Math.PI / 4), Array.from({ length: 13 }, (_, i) => B(i % 3 ? .008 : .014, .03, .006, i === 12 ? '#c9402e' : INK, Math.sin(i / 13 * 6.283) * .155, 1.435 + Math.cos(i / 13 * 6.283) * .155, .18)), rot(B(.014, .12, .006, INK, .035, 1.46, .185), 0, 0, -.7), rot(B(.01, .15, .006, INK, -.04, 1.45, .188), 0, 0, .5), S(.014, 'metal:' + G0, 0, 1.45, .19), C(.006, .5, 'metal:' + G0, .05, .56, .06), rot(C(.075, .016, 'metal:' + G0, .05, .5, .06), Math.PI / 2)].map(m => m),
    oddpic: c => [B(1.02, .78, .04, 'wood:#5b3a26', 0, 1.15, -.44), B(.96, .72, .045, 'metal:#c9a24e', 0, 1.18, -.44), B(.84, .6, .05, 'paint:#8fa8b4', 0, 1.24, -.44), B(.84, .22, .052, 'paint:#6f8f74', 0, 1.24, -.44), B(.16, .2, .054, 'paint:#e9dcc0', -.18, 1.36, -.44), rot(cone(.13, .11, 'paint:#b0583e', -.18, 1.56, -.428, 4), 0, Math.PI / 4), B(.05, .07, .058, glow('#ffd98a', .8), -.18, 1.4, -.44), C(.012, .14, 'paint:#5a4534', .2, 1.4, -.412), S(.075, 'paint:#4d7a55', .2, 1.58, -.414, 1, 1.1, .1), B(.3, .05, .004, 'metal:' + G0, 0, 1.1, -.415)],
    odddraw: c => [leg(-.36, -.2, .3, c), leg(.36, -.2, .3, c), leg(-.36, .2, .3, c), leg(.36, .2, .3, c), R(.86, .5, .5, c, 0, .28, 0, .03), B(.9, .035, .54, c, 0, .77, 0), B(.74, .15, .02, shade(bare(c), 1.12), 0, .58, .25), B(.74, .15, .02, shade(bare(c), 1.12), 0, .33, .25), B(.7, .13, .24, shade(bare(c), 1.16), 0, .585, .32), B(.64, .02, .2, '#2a211c', 0, .7, .32), S(.025, 'metal:' + G0, 0, .65, .455), S(.02, 'metal:' + G0, 0, .41, .27), S(.03, glow('#ffe2a0', 1), -.18, .72, .33), rot(B(.12, .08, .004, '#f7ecd2', .16, .72, .33), -.3, .3, .1), C(.05, .05, 'cer:#e9d9b8', -.25, .8, 0), S(.05, 'fab:#d9486b', -.25, .89, 0)],
    oddchair: c => [leg(-.3, -.28, .16, '#5b3a26'), leg(.3, -.28, .16, '#5b3a26'), leg(-.3, .28, .16, '#5b3a26'), leg(.3, .28, .16, '#5b3a26'), Q(.74, .28, .7, c, 0, .16, .02), Q(.7, .8, .2, c, 0, .4, -.27), rot(Q(.17, .3, .62, c, -.38, .38, .06), 0, .12, 0), rot(Q(.17, .3, .62, c, .38, .38, .06), 0, -.12, 0), S(.1, c, -.36, .7, .36), S(.1, c, .36, .7, .36), S(.022, 'metal:' + G0, -.16, .95, -.16), S(.022, 'metal:' + G0, .16, .95, -.16), rot(B(.2, .012, .012, 'fab:#4a2f2a', 0, .8, -.158), 0, 0, 0), B(.5, .02, .012, 'fab:' + G0, 0, .3, .375)],
    oddsun: c => [C(.24, .52, 'wood:#c98f55', 0, 0, 0, .22), C(.26, .03, 'wood:#a8713f', 0, .52, 0), Lt([[0, 0], [.13, 0], [.15, .03], [.15, .24], [.11, .3], [.11, .33], [.1, .33], [.1, .3], [.14, .235], [.14, .035], [0, .012]], glass('#e8f6ff', .32), 0, .55, 0), C(.115, .04, 'fab:#e8604c', 0, .875, 0), S(.065, glow('#ffd35c', 1.5), 0, .73, 0), Array.from({ length: 8 }, (_, i) => rot(B(.012, .035, .012, glow('#ffd35c', 1.2), Math.sin(i * .785) * .1, .715 + Math.cos(i * .785) * .1, 0), 0, 0, -i * .785)), S(.05, 'cer:#ffffff', -.05, .6, .04, 1.4, .7, 1), S(.04, 'cer:#ffffff', .05, .59, -.03, 1.4, .7, 1), B(.12, .07, .004, '#fff6df', 0, .62, .15)],
    oddbell: c => [R(.44, .06, .3, 'wood:#5b3a26', 0, 0, 0, .02), B(.05, 1.16, .05, 'wood:#7a5436', -.19, .05, 0), B(.05, 1.16, .05, 'wood:#7a5436', .19, .05, 0), B(.5, .06, .07, 'wood:#7a5436', 0, 1.2, 0), Lt([[.17, 0], [.15, .04], [.11, .1], [.095, .2], [.05, .25], [0, .26], [0, .24], [.04, .235], [.085, .19], [.1, .1], [.14, .03], [.16, 0]], 'metal:' + c, 0, .86, 0), S(.035, 'metal:#5a4a36', 0, .86, 0), C(.012, .08, 'metal:#5a4a36', 0, 1.12, 0), C(.005, .4, 'fab:#c9402e', 0, .46, 0), S(.03, 'fab:#c9402e', 0, .46, 0)],
    oddjar: c => [Lt([[0, 0], [.09, 0], [.1, .02], [.1, .18], [.075, .22], [.07, .22], [.09, .175], [.09, .025], [0, .01]], glass('#fff3d2', .35)), C(.078, .03, 'metal:#8a8f96', 0, .22, 0), S(.045, 'LAMP#ffc65c', 0, .1, 0, 1, 1.25, 1), S(.02, glow('#ffd98a', 1.2), .03, .15, .02), rot(C(.004, .1, 'fab:#c9402e', .09, .17, 0), 0, 0, 1.2)],

    mendbasket: c => [Lt([[0, 0], [.24, 0], [.3, .06], [.32, .26], [.3, .27], [.27, .07], [0, .03]], 'wood:#c99a5f'), Array.from({ length: 12 }, (_, i) => S(.03, 'wood:#b38249', Math.cos(i * .524) * .315, .265, Math.sin(i * .524) * .315)), S(.11, c, -.1, .27, .05), S(.1, 'fab:#4aa3d8', .1, .27, -.05), S(.085, 'fab:#f2b84b', .06, .3, .1), S(.08, 'fab:#6bbf73', -.05, .3, -.13), rot(C(.006, .42, 'metal:#cfd3d6', -.06, .3, .03), .5, 0, .5), rot(C(.006, .42, 'metal:#cfd3d6', -.08, .3, .05), -.5, 0, -.35), S(.014, '#e8604c', -.27, .7, .2), rot(C(.004, .5, c, .24, .02, .2), .4, 0, -1.3)],
    doorpost: c => [B(.34, .05, .24, c, 0, 0, 0), B(.15, 2, .09, c, 0, .05, 0), B(.19, .05, .12, c, 0, 2.02, 0), Array.from({ length: 17 }, (_, i) => B(i % 5 ? .04 : .075, .006, .006, INK, -.03, .35 + i * .1, .046)), S(.03, 'metal:' + G0, 0, 2.1, 0)],
    papermoon: c => [R(1.7, .05, .7, 'wood:#5b4634', 0, 0, 0, .02), C(.02, 2.05, 'metal:#5a6470', -.72, .05, -.22), C(.02, 2.05, 'metal:#5a6470', .72, .05, -.22), Array.from({ length: 22 }, (_, i) => { const a = -2.35 + i / 21 * 4.1, k = Math.sin((i + .5) / 22 * Math.PI); return rot(R(.12 + k * .1, .06 + k * .3, .1, 'LAMP' + bare(c), Math.sin(a) * .66 - .05, 1.12 - Math.cos(a) * .62 - .1, -.24, .03), 0, 0, a); }), R(1.2, .05, .42, 'wood:#8a5a34', 0, .42, .08, .02), B(.05, .4, .32, 'wood:#8a5a34', -.5, .04, .08), B(.05, .4, .32, 'wood:#8a5a34', .5, .04, .08), Q(.52, .07, .38, 'fab:#3d5a98', -.29, .46, .08), Q(.52, .07, .38, 'fab:#3d5a98', .29, .46, .08), [[-.62, 1.9], [.5, 1.75], [.66, 1.25]].map(([x, y]) => [C(.003, 2.1 - y, 'metal:#9aa3ad', x, y + .04, -.2), S(.035, 'LAMP#ffe9a8', x, y, -.2)]), B(1.5, .03, .03, 'metal:#5a6470', 0, 2.1, -.22)],
    flatmirror: c => [B(.5, .04, .34, 'metal:' + bare(c), 0, 0, 0), C(.025, .32, 'metal:' + bare(c), 0, .03, 0), S(1, 'metal:' + bare(c), 0, 1.12, -.01, .42, .84, .035), S(1, mat('#dfeaf0', { metalness: .95, roughness: .05 }), 0, 1.12, .012, .36, .76, .03), Array.from({ length: 12 }, (_, i) => S(.03, 'fab:#e58bb0', Math.sin(i / 12 * 6.283) * .41, 1.12 + Math.cos(i / 12 * 6.283) * .83, .015)), S(.022, INK, -.1, 1.35, .045), S(.022, INK, .1, 1.35, .045), Array.from({ length: 7 }, (_, i) => S(.012, '#b0524e', (i - 3) * .03, 1.2 + Math.abs(i - 3) ** 2 * .005, .045))],
    persuader: c => [C(.26, .06, 'wood:#5b3a26', 0, 0, 0), C(.05, .66, 'wood:#5b3a26', 0, .05, 0), R(.56, .04, .42, 'wood:#7a5436', 0, .7, 0, .015), rot(B(.24, .004, .32, '#fff6df', -.08, .742, .02), 0, .2, 0), rot(B(.24, .004, .32, '#fffaf0', -.06, .747, .02), 0, .1, 0), Array.from({ length: 5 }, (_, i) => rot(B(.15, .002, .008, '#3d5a98', -.06, .753, -.07 + i * .045), 0, .1, 0)), Lt([[0, 0], [.05, 0], [.055, .03], [.03, .06], [.025, .06], [0, .05]], glass('#3d5a98', .7), .18, .74, -.08), rot(G3(cone(.012, .05, 'metal:' + G0, 0, 0, 0), C(.014, .22, 'plas:' + bare(c), 0, .05, 0, .02), S(.022, 'metal:' + G0, 0, .28, 0), B(.006, .12, .012, 'metal:' + G0, .02, .16, 0)), Math.PI * .92, 0, .3)].map((m, i, a) => (i === a.length - 1 && m.position.set(.03, 1.05, .05), m)),
    selfstatue: c => [R(.6, .1, .6, 'stone:#d6d0c2', 0, 0, 0, .02), R(.46, .74, .46, 'stone:#e4dfd2', 0, .1, 0, .02), R(.56, .07, .56, 'stone:#d6d0c2', 0, .84, 0, .02), B(.3, .09, .01, 'metal:' + G0, 0, .5, .235)],
    readshelf: c => [B(.9, 1.7, .04, c, 0, 0, -.17), B(.04, 1.7, .36, c, -.44, 0, 0), B(.04, 1.7, .36, c, .44, 0, 0), B(.96, .05, .4, c, 0, 1.7, 0), [0, .42, .84, 1.26].map((y, k) => [B(.88, .035, .34, c, 0, y + .02, 0), Array.from({ length: 9 }, (_, i) => rot(B(.07, .24 + ((i * 7 + k * 3) % 5) * .018, .2, ['paint:#e8604c', 'paint:#2f8f83', 'paint:#e0a94a', 'paint:#3d5a98', 'paint:#8661b0'][(i + k * 2) % 5], -.36 + i * .083, y + .055, .02), 0, 0, i === 8 ? -.16 : 0))]), Lt([[.02, 0], [.05, .1], [.13, .2], [.12, .2], [.04, .1], [0, 0]], 'metal:' + G0, .2, 1.78, .02), C(.02, .06, 'metal:' + G0, .2, 1.75, .02), S(.025, INK, -.1, 1.8, .12), S(.025, INK, -.24, 1.8, .12), rot(C(.035, .006, 'metal:' + G0, -.1, 1.8, .13), Math.PI / 2), rot(C(.035, .006, 'metal:' + G0, -.24, 1.8, .13), Math.PI / 2)],
    applause: c => [R(.6, .5, .42, c, 0, .0, 0, .05), B(.5, .3, .01, INK, 0, .1, .21), Array.from({ length: 6 }, (_, i) => B(.46, .012, .012, 'metal:#8a8f96', 0, .13 + i * .045, .215)), B(.3, .06, .015, 'LAMP#ff6d5a', 0, .42, .21), C(.02, .3, 'metal:#8a8f96', -.2, .5, 0), C(.02, .3, 'metal:#8a8f96', .2, .5, 0)],
    foldbeach: c => [R(1.94, .05, 1.94, 'stone:#ecd7a4', 0, 0, 0, .04), Array.from({ length: 14 }, (_, i) => S(.09, 'stone:#e6cd94', Math.sin(i * 2.4) * .85, .03, Math.cos(i * 3.7) * .85, 1.5, .3, 1)), rot(R(.62, .02, 1.6, 'fab:#4aa3d8', -.5, .055, 0, .01), 0, 0, 0), rot(R(.62, .02, 1.6, c, .5, .055, 0, .01), 0, 0, 0), [-.5, .5].map(x => [-.5, -.2, .1, .4].map(z => B(.62, .003, .08, 'fab:#fff6df', x, .076, z))), C(.02, 2, 'wood:#d9b88a', 0, .04, -.8), cone(.86, .3, 'fab:#e8604c', 0, 1.9, -.8, 10), cone(.6, .24, 'fab:#fff6df', 0, 2.0, -.8, 10), S(.03, 'wood:#d9b88a', 0, 2.25, -.8), Lt([[0, 0], [.09, 0], [.12, .15], [.11, .15], [.08, .01], [0, .01]], 'plas:#f2b84b', 0, .06, .72), S(.1, 'stone:#e6cd94', 0, .16, .72, 1, .35, 1), S(.045, 'plas:#e8604c', .1, .09, .9, 1.4, .6, 1)],
    paperwhale: c => [C(.2, .03, 'wood:#c98f55', 0, 0, 0), C(.016, .5, 'wood:#c98f55', 0, .03, 0), R(.32, .22, .2, 'paint:#dfe9ef', 0, .52, 0, .03), Array.from({ length: 5 }, (_, i) => rot(B(.3, .012, .012, 'paint:#8fb4cc', 0, .56 + i * .035, .102), 0, 0, 0)), B(.16, .1, .003, '#fff6df', 0, .57, .106)],
  });
}

/* ---------- small things that move by themselves; made once, copied afterwards ---------- */
const ODDG = {
  cloud: () => [S(.17, '#aeb6c0', 0, 0, 0, 1, .75, .9), S(.14, '#a2abb6', .17, -.02, .02, 1, .75, .9), S(.13, '#b7bec7', -.17, -.02, .01, 1, .72, .9), S(.12, '#c1c7cf', .06, .07, -.02), S(.1, '#98a1ad', -.08, .05, .06), S(.09, '#a2abb6', .28, -.04, 0, 1, .7, .9), S(.09, '#aeb6c0', -.28, -.04, 0, 1, .7, .9)],
  spoon: () => [S(.035, 'metal:#cfd3d6', 0, .13, 0, .8, 1, .3), C(.006, .1, 'metal:#cfd3d6', 0, 0, 0)],
  cup: () => [Lt([[0, 0], [.03, 0], [.042, .075], [.038, .075], [.027, .008], [0, .008]], 'cer:#e8a0a8'), rot(put(geo('oddear', () => new THREE.TorusGeometry(.02, .006, 8, 14)), 'cer:#e8a0a8', .05, .042, 0), 0)],
  tome: () => [B(.1, .14, .035, 'paint:#2f8f83', 0, 0, 0), B(.095, .13, .037, '#fff6df', .004, .005, 0)],
  key: () => [put(geo('oddkey', () => new THREE.TorusGeometry(.026, .007, 8, 16)), 'metal:#d9b25e', 0, .115, 0), B(.012, .085, .008, 'metal:#d9b25e', 0, .01, 0), B(.03, .012, .008, 'metal:#d9b25e', .015, .015, 0)],
  sock: () => [Q(.055, .12, .05, 'fab:#4aa3d8', 0, .02, 0), Q(.055, .045, .11, 'fab:#4aa3d8', 0, 0, .03), B(.058, .02, .052, 'fab:#fff6df', 0, .11, 0)],
  note: () => { const c = glow('#e8a33c', .5); return [S(.05, c, 0, 0, 0, 1.25, .85, .6), C(.009, .22, c, .053, .01, 0), rot(B(.08, .026, .012, c, .088, .19, 0), 0, 0, -.5)]; },
  moth: () => [rot(B(.036, .002, .028, '#f0e2c4', .018, 0, 0), 0, 0, .5), rot(B(.036, .002, .028, '#f0e2c4', -.018, 0, 0), 0, 0, -.5), S(.007, '#6b5a44', 0, 0, 0, 1, 1, 2)],
  hour: () => [B(.034, .12, .014, glow('#e0a94a', .35), 0, -.06, 0)],
  hand: () => [B(.022, .36, .012, glow('#e0a94a', .35), 0, 0, 0)],
  nightcap: () => [Lt([[.052, 0], [.054, .02], [.046, .06], [.02, .12], [0, .135]], 'fab:#5a7fb8', 0, 0, 0, 14), put(geo('oddcuff', () => new THREE.TorusGeometry(.05, .012, 8, 18).rotateX(Math.PI / 2)), 'fab:#fff6df', 0, .008, 0), S(.018, 'fab:#fff6df', 0, .145, 0), B(.1, .008, .012, 'fab:#fff6df', 0, .05, .035)],
  pebble: () => [C(.004, .5, 'fab:#c9402e', 0, -.5, 0), S(.05, 'stone:#8f8a80', 0, -.52, 0, 1.2, .8, 1)],
  organ: () => [R(.62, .4, .36, 'wood:#8a3f34', 0, .62, 0, .03), B(.66, .03, .4, 'metal:#d9b25e', 0, 1.0, 0), B(.66, .03, .4, 'metal:#d9b25e', 0, .61, 0), Array.from({ length: 9 }, (_, i) => C(.022, .16 + Math.abs(i - 4) * .03, 'metal:#e8c878', -.24 + i * .06, .72, .185)), B(.6, .3, .02, 'paint:#f3e2b8', 0, .66, .17), [[-.24, .2], [.24, .2]].map(([x, z]) => rot(C(.2, .035, 'wood:#5b3a26', x * 1.35, .22, 0), 0, 0, Math.PI / 2)), C(.018, .36, 'wood:#5b3a26', -.2, .25, .1), C(.018, .36, 'wood:#5b3a26', .2, .25, .1), rot(C(.014, .16, 'metal:#5a4a36', .33, .8, -.05), 0, 0, -Math.PI / 2), S(.03, 'wood:#5b3a26', .48, .86, -.05), S(.05, 'fab:#6b4a30', -.12, 1.06, 0, 1, 1.1, 1), S(.035, 'fab:#6b4a30', -.12, 1.15, .02), B(.05, .02, .05, 'fab:#c9402e', -.12, 1.175, .02)],
  watches: () => Array.from({ length: 6 }, (_, i) => { const a = -.9 + i * .36; return [C(.03, .01, 'metal:#d9b25e', Math.sin(a) * .15, -.1 - (i % 2) * .07, Math.cos(a) * .15), S(.022, 'cer:#fbf3dd', Math.sin(a) * .162, -.095 - (i % 2) * .07, Math.cos(a) * .162, 1, 1, .4)]; }),
  whale: () => { const c = '#8fb6cc', k = '#eef3f2'; return [S(.24, c, 0, 0, .06, .85, .8, 1.45), S(.2, k, 0, -.05, .1, .82, .72, 1.4), rot(cone(.13, .36, c, 0, -.18, -.42, 10), 0), S(.012, INK, .17, .03, .27), S(.012, INK, -.17, .03, .27), B(.2, .004, .02, '#5d8299', 0, -.07, .4)].map((m, i) => (i === 2 && (m.rotation.x = -Math.PI / 2, m.position.set(0, .02, -.36)), m)); },
  whaletail: () => [rot(B(.18, .012, .1, '#8fb6cc', .08, 0, -.02), 0, .5, .12), rot(B(.18, .012, .1, '#8fb6cc', -.08, 0, -.02), 0, -.5, -.12)],
  whalefin: () => [rot(B(.2, .01, .09, '#7ea7be', .1, 0, 0), 0, .4, 0)],
  glove: () => [Q(.1, .13, .045, '#fffaf0', 0, 0, 0), Array.from({ length: 4 }, (_, i) => Q(.023, .08, .028, '#fffaf0', -.037 + i * .025, .11, 0)), rot(Q(.025, .07, .028, '#fffaf0', .06, .05, 0), 0, 0, -.7), B(.11, .03, .05, '#e8604c', 0, -.02, 0)],
};
const oddGeo = k => geoObj('odd' + k, ODDG[k]);

/* ---------- colour, glow and thin air on somebody's body ---------- */
/** r.odu = (colour lost 0-1, glow 0-1, how far gone 0-1, height of the heart). Materials are shared between people, so whoever is odd gets copies */
function oddSkin(r) {
  if (r._odT > frameNo) return; r._odT = frameNo + 40; const u = r.odu || (r.odu = { value: new THREE.Vector4() });
  const own = m => { if (m.userData.odd || !m.isMeshStandardMaterial) return m; const n = m.clone(), f = m.onBeforeCompile, k = m.customProgramCacheKey; n.userData = { ...m.userData, odd: 1 };
    n.onBeforeCompile = function (s, q) { f.call(m, s, q); s.uniforms.uOdd = u; s.fragmentShader = 'uniform vec4 uOdd;\n' + s.fragmentShader.replace('#include <output_fragment>', `#include <output_fragment>
      { if(uOdd.z>.01){ vec2 q=mod(floor(gl_FragCoord.xy),4.); float d=mod(q.x*2.+q.y*3.+floor(q.y*.5)*q.x,4.)*.25+mod(q.x+q.y*2.,4.)*.0625; if(d<uOdd.z) discard; }
        float g=dot(gl_FragColor.rgb,vec3(.3,.59,.11)); gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(g)*vec3(.97,1.,1.05),uOdd.x);
        float nv=saturate(dot(normal,normalize(vViewPosition))); float h=exp(-2.6*abs(vWP.y-uOdd.w)); gl_FragColor.rgb+=(vec3(1.,.5,.13)*(.05+1.15*h*nv*nv)+diffuseColor.rgb*(.25+.6*h))*uOdd.y; }`); };
    n.customProgramCacheKey = () => 'odd' + k.call(m); return n; };
  r.g.traverse(o => { if (o.isMesh && !o.userData.oddx) o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material); });
}
/** light, colour and size as they are right now, moved a little towards where they should be */
const oddEase = (o, k, to, dt, s = 1.6) => o[k] = (o[k] ?? to) + (to - (o[k] ?? to)) * (1 - Math.exp(-dt * s * Math.max(1, speed)));

/* ---------- what surrounds somebody odd ---------- */
const oddLive = new Map(); // person: { k, the small things }
const oddRain = (x, y, z, n) => burst(x + rnd(-.24, .24), y, z + rnd(-.18, .18), n, ['#8fb8d8', '#b8d4ea'], { v: .02, up: -1.6, g: 5, size: .035, glow: .9, life: .42, w: 2 });
/** each: make the things once · move them with every picture (p, o the things, dt, t, c the state) */
const ODDV = {
  light: { make: () => ({ s: oddGeo('pebble') }), move(p, o, dt, t) { const h = p._r.g.position.y; o.s.position.set(p._v.x + sin(t * .9) * .03, Math.max(.56, h + .1), p._v.z + cos(t * .8) * .03); o.s.visible = !LIE[p._show]; } },
  cloud: { make: () => ({ s: oddGeo('cloud') }), move(p, o, dt, t, c) {
    const lie = LIE[p._show], q = p._r.P.q, y = lie ? 1.5 : 1.62 * q + .52 + (p._on ? -.3 : 0), wet = !(c.dry > G.t), near = c._near; o.x = o.x === undefined ? p._v.x : o.x + (p._v.x - o.x) * Math.min(1, dt * 3 * Math.max(1, speed)); o.z = o.z === undefined || Math.abs(o.z - p._v.z) > 3 ? p._v.z : o.z + (p._v.z - o.z) * Math.min(1, dt * 3 * Math.max(1, speed));
    o.s.position.set(o.x, y + sin(t * 1.4) * .025, o.z); o.s.scale.setScalar((near ? 1.35 : 1) * (wet ? 1 : .72) * (p.oddc.kept ? .75 : 1)); if (speed && wet && chance(dt * (near ? 60 : 24) * oddMild(p))) oddRain(o.x, y - .1, o.z, 1);
    if (o.f > 0) { o.f -= dt; o.s.traverse(m => { if (m.isMesh) m.material = o.f > .1 ? o.hot : m.userData.m; }); } } },
  grey: { make: () => ({}), move() { } },
  fond: { make: () => { const o = { l: ['spoon', 'cup', 'tome', 'key', 'sock'].map(oddGeo), tr: [] }; o.l.forEach((s, i) => o['s' + i] = s); return o; }, move(p, o, dt, t, c) {
    const v = p._v, a = o.tr[0]; if (!a || Math.hypot(a[0] - v.x, a[1] - v.z) > 3) { o.tr = Array.from({ length: 60 }, (_, i) => [v.x - sin(p._f) * i * .06, v.z - cos(p._f) * i * .06]); } else if (Math.hypot(a[0] - v.x, a[1] - v.z) > .05) { o.tr.unshift([v.x, v.z]); o.tr.length = Math.min(60, o.tr.length); }
    const quiet = c.kept || c.hush > G.t; o.l.forEach((s, i) => { const w = o.tr[Math.min(o.tr.length - 1, 9 + i * 7)]; s.visible = !!w && (!quiet || i < 2); if (!w) return; const dx = w[0] - s.position.x, dz = w[1] - s.position.z, d = Math.hypot(dx, dz), k = Math.min(1, dt * 6 * Math.max(1, speed)); if (d > 3) s.position.set(w[0], 0, w[1]); else { s.position.x += dx * k; s.position.z += dz * k; } if (d > .02) s.rotation.y = Math.atan2(dx, dz); const go = d > .03 ? 1 : .18; s.position.y = speed ? Math.abs(sin(t * 7 + i * 1.3)) * .11 * go : 0; s.rotation.z = sin(t * 7 + i) * .16 * go; }); } },
  tune: { make: () => ({ l: [0, 1, 2], a: oddGeo('note'), b: oddGeo('note'), c: oddGeo('note') }), move(p, o, dt, t) { [o.a, o.b, o.c].forEach((s, i) => { const a = t * 1.1 + i * 2.1, y = (LIE[p._show] ? .8 : 1.2 * p._r.P.q) + ((t * .14 + i / 3) % 1) * .75; s.position.set(p._v.x + sin(a) * (.42 + i * .05), y, p._v.z + cos(a) * (.42 + i * .05)); s.rotation.set(0, a, sin(t * 2 + i) * .3); s.scale.setScalar(.75 + sin(((t * .14 + i / 3) % 1) * 3.14) * .4); }); } },
  night: { make: () => ({}), move(p, o, dt, t) { const h = p._r.b.handR, on = p._cur?.a.key !== 'oddnight'; if (o.r !== p._r) { o.r = p._r; o.cap = oddGeo('nightcap'); o.cap.traverse(m => m.userData.oddx = 1); h.add(o.cap); } o.cap.visible = on; o.cap.scale.setScalar(.55 + .5 * p._r.P.q); o.cap.position.set(0, -.12 * p._r.P.q - .06, .0); o.cap.rotation.set(Math.PI - .12 + sin(t * 1.1) * .06, 0, 0); } },
  lamp: { make: () => ({ a: oddGeo('moth'), b: oddGeo('moth'), c: oddGeo('moth') }), move(p, o, dt, t) { const on = dark > .25 && !p._blend; [o.a, o.b, o.c].forEach((s, i) => { s.visible = on; const a = t * (1.6 + i * .5) + i * 2, r = .42 + .16 * sin(t * 2.3 + i * 4); s.position.set(p._v.x + sin(a) * r, (LIE[p._show] ? .9 : 1.25 * p._r.P.q) + sin(t * 3.1 + i * 2) * .25, p._v.z + cos(a) * r); s.rotation.set(.3, a + 1.57, sin(t * 26 + i) * .5); }); } },
  size: { make: () => ({}), move() { } },
  slow: { make: () => { const g = new THREE.Group(); for (let i = 0; i < 12; i++) { const s = oddGeo('hour'); s.position.set(sin(i / 12 * 6.283) * .52, 0, cos(i / 12 * 6.283) * .52); s.rotation.set(Math.PI / 2, 0, 0); s.rotation.order = 'YXZ'; s.rotation.y = i / 12 * 6.283; g.add(s); } const h = oddGeo('hand'); h.rotation.set(Math.PI / 2, 0, 0); h.rotation.order = 'YXZ'; g.add(h); g.userData.h = h; return { s: g }; }, move(p, o, dt, t) { const h = o.s.userData.h, low = LIE[p._show]; o.s.position.set(p._v.x, low ? 1.05 : .62 * p._r.P.q + p._sy * .5, p._v.z); o.s.rotation.y = -t * .12; h.rotation.y = Math.floor(t * .7) * .5236; h.position.set(sin(h.rotation.y) * .32, 0, cos(h.rotation.y) * .32); } },
};
/** the visitors' things */
const ODDS = {
  oddorg: { make: () => ({ s: oddGeo('organ') }), move(p, o) { const a = p._f, v = p._v; o.s.position.set(v.x + sin(a) * .52, 0, v.z + cos(a) * .52); o.s.rotation.y = a; } },
  oddmin: { make: () => ({ s: oddGeo('watches') }), move(p, o) { const v = p._v; o.s.position.set(v.x, 1.12, v.z); o.s.rotation.y = p._f; } },
};
function oddDrop(p) { const o = oddLive.get(p); if (!o) return; for (const k in o) if (o[k]?.isObject3D) o[k].removeFromParent(); oddLive.delete(p); }
/** runs after the bodies are in place */
function oddView(dt, t) {
  if (!G) { oddLive.clear(); return; }
  for (const p of G.people) {
    const c = oddOf(p), k = c ? c.k : p.svc, V = c ? ODDV[k] : ODDS[k], o = oddLive.get(p); if (!V || p.away || !p._r || !p._v || lvl(p.z) > topSeen() && !film) { if (o) oddDrop(p); continue; }
    if (o && o.k !== k) { oddDrop(p); continue; } let e = o; if (!e) { e = V.make(p); e.k = k; e.hot = glow('#eaf4ff', 1.4); for (const i in e) if (e[i]?.isObject3D) { e[i].position.set(p._v.x, 0, p._v.z); e[i].traverse(m => { if (m.isMesh) { m.castShadow = false; m.userData.m = m.material; } }); } oddLive.set(p, e); }
    if (k !== 'night') for (const i in e) if (e[i]?.isObject3D && (!e[i].parent || lvl(e[i].position.z) !== lvl(p._v.z))) { e[i].position.z = p._v.z; peopleG.add(e[i]); } V.move(p, e, dt, t, c);
  }
  for (const p of oddLive.keys()) if (!G.people.includes(p)) oddDrop(p);
  oddThings(dt, t);
}
buildHook('syncView', (g, dt, t) => { g(dt, t); oddView(dt, t); });
/** the sign above the selected person rises and shrinks with them */
buildHook('showMarker', (g, p, t) => { g(p, t); if (marker.visible && p._od && p._r) marker.position.y += p._r.g.position.y + (p._r.g.scale.y - 1) * 1.62 * p._r.P.q; });

/** height, size, colour and glow; after bodyTo and before the bones */
buildHook('bodyTo', (g, p, dt) => {
  g(p, dt); const r = p._r, c = oddOf(p), k = c?.k; if (!c && !p._blend && !p._up && !p._od) { if (r.odd) { r.odd = 0; r.g.scale.setScalar(1); if (r.odu) r.odu.value.set(0, 0, 0, 0); } return; }
  r.odd = 1; const m = oddMild(p), o = p._od || (p._od = {}), film1 = p._busySoc || p._hold;
  if (k === 'light') { const h = p._on || LIE[p._show] ? LIE[p._show] ? .16 * m : 0 : c.st > G.t ? 0 : p._up ? 1.05 : (.1 + .34 * clamp((p._mood + 40) / 130, 0, 1)) * m * (film1 ? .5 : 1), y = oddEase(o, 'h', h, dt); r.g.position.y += y + (y > .05 ? sin(r.tt * 1.7) * .035 : 0); if (y > .07 && (p._show === 'walk' || p._show === 'idle' || p._show === 'run')) { p._show = 'oddfloat'; r.lean = r.lean || 0; } }
  if (k === 'size') { const z = oddEase(o, 'z', LIE[p._show] ? Math.min(1.04, oddSize(p)) : oddSize(p), dt, .8); r.g.scale.setScalar(z); r.g.position.y += (1 - z) * (p._sy || 0); }
  if (k === 'tune' && p._show === 'walk' && !p._rush && !(c.hush > G.t)) p._show = 'oddwaltz';
  if (k === 'night' && p._cur?.a.key === 'oddnight' && p._show === 'walk') p._show = 'oddsleep';
  if (k !== 'light' && (p._up || o.up > .01)) { const y = oddEase(o, 'up', p._up || 0, dt, 3), b = p._by?._r?.g.position, w = Math.min(.68, y * .75); r.g.position.y += y; if (b) { r.g.position.x = lerp(r.g.position.x, b.x, w); r.g.position.z = lerp(r.g.position.z, b.z, w); } }
  if (k === 'grey' || k === 'lamp' || p._blend || o.b > .01 || r.odu && r.odu.value.x + r.odu.value.y > .01) { oddSkin(r); const u = r.odu.value; u.w = wyOf(p.z) + r.g.position.y + (LIE[p._show] ? .6 : 1.12 * r.P.q); u.x = k === 'grey' ? oddEase(o, 'g', (1 - (c.got?.length || 0) / 3) * (c.kept ? .55 : .94), dt) : 0; u.y = k === 'lamp' ? oddEase(o, 'l', dark * .62 * m * (asleep(p) ? .45 : 1) * (p._blink ? .5 + .5 * Math.sign(sin(performance.now() / 160)) : 1), dt, 5) : 0; u.z = oddEase(o, 'b', p._blend ? .72 * p._blend : 0, dt, 2); }
  if (!c && !p._blend && !p._up && !(o.b > .01) && !(o.up > .01)) { p._od = null; if (r.odu) r.odu.value.set(0, 0, 0, 0); }
});
/** somebody who glows takes the last of the lamp lights; a new light would mean new shaders for everything */
buildHook('updateLamps', (g, h, dt, ...a) => { g(h, dt, ...a); if (!G || mode === 'cas' || dark < .15) return; let p = null; for (const q of G.people) if (oddIs(q, 'lamp') && !q.away && q._v && q._od && lvl(q.z) <= topSeen()) { p = q; break; } if (!p) return; const i = lampLights.length - 1, l = lampLights[i], v = p._v; l.userData.k = -1; l.position.set(v.x, wyOf(p.z) + 1.15, wzOf(v.z)); U.uLR.value[i] = roomAt(v.x, v.z) || 0; l.color.set('#ffb765'); l.intensity = dark * (p._od.l || 0) * 1.7; });

/* ---------- fog in the morning ---------- */
let oddFogK = 0;
buildHook('setSky', (g, h, W) => { g(h, W); const k = G && mode !== 'cas' && !tmap ? oddFogAt(day(), h) : 0; if (!k && !oddFogK) return; oddFogK = k; const s = k * k * (3 - 2 * k), d = cam.dist; scene.fog.near = lerp(60, Math.max(3, d * .55), s); scene.fog.far = lerp(250, d * 1.25 + 20, s); });

/* ---------- things that move by themselves ---------- */
/** bits hang on the model of the thing, o._m, and are made when it is first seen */
const oddBit = (o, k, f) => { const m = o._m, b = m.userData.odb || (m.userData.odb = {}); if (!b[k]) { b[k] = f(); b[k].traverse(q => { if (q.isMesh) q.castShadow = false; }); m.add(b[k]); } return b[k]; };
const ODDT = {
  applause(o, dt, t) { const on = o.on > G.t; for (const s of [-1, 1]) { const e = oddBit(o, 'g' + s, () => oddGeo('glove')), a = on ? Math.abs(sin(t * 13)) : .8 + sin(t * .9) * .1; e.position.set(s * (.06 + a * .15), .92 + (on ? sin(t * 6.5) * .03 : 0), 0); e.rotation.set(0, s * (1.35 - a * .3), s * -(.1 + a * .3)); } },
  paperwhale(o, dt, t) {
    const night = (hour() > 20 || hour() < 6.5) && !(o.bad > G.t), e = oddBit(o, 'w', () => { const g = oddGeo('whale'), tl = oddGeo('whaletail'), a = oddGeo('whalefin'), b = oddGeo('whalefin'); tl.position.set(0, .02, -.55); a.position.set(.16, -.06, .16); b.position.set(-.16, -.06, .16); g.add(tl, a, b); g.userData.f = [tl, a, b]; return g; }), [tl, a, b] = e.userData.f, w = o._w || (o._w = { a: 0, k: 0 });
    w.k += ((night ? 1 : 0) - w.k) * Math.min(1, dt * .8); w.a += dt * .35 * w.k; const s = lerp(.34, 1.15, w.k), r = w.k * .95, A = w.a - o.r * Math.PI / 2, x = sin(A) * r, z = cos(A) * r; e.position.set(x, lerp(.63, 1.75 + sin(t * .7) * .14, w.k), z); e.rotation.set(sin(t * .7 + 1) * .12 * w.k, A + Math.PI / 2 * w.k, -.16 * w.k); e.scale.setScalar(s); tl.rotation.x = sin(t * 2.1) * .5 * w.k; a.rotation.z = -.4 + sin(t * 1.7) * .35 * w.k; b.rotation.set(0, Math.PI, .4 - sin(t * 1.7) * .35 * w.k);
  },
  selfstatue(o, dt, t) {
    const p = o.who && byId(o.who), a = !p ? 0 : p.aspS > 40 ? 1 : p.aspS < -20 ? -1 : 0, k = [p?.id, a, p?.age].join(), m = o._m.userData; if (m.odk !== k) { m.odk = k; if (m.odb?.b) { m.odb.b.removeFromParent(); m.odb.b = null; } if (p) oddBit(o, 'b', () => oddBust(p, a)); }
    const b = m.odb?.b; if (b) { b.rotation.z = (a < 0 ? .1 : 0) + (a > 0 ? sin(t * 1.4) * .05 : 0); b.rotation.x = a < 0 ? .22 : a > 0 ? -.08 : 0; }
  },
  doorpost(o) { const l = fam().filter(p => !little(p) && p.id !== o.no).slice(0, 8), k = l.map(p => p.id + p.age).join(), m = o._m.userData; if (m.odk === k) return; m.odk = k; if (m.odb?.m) { m.odb.m.removeFromParent(); m.odb.m = null; } if (l.length) oddBit(o, 'm', () => { const g = new THREE.Group(); l.forEach((p, i) => { const y = { child: 1.18, teen: 1.56, adult: 1.68, elder: 1.62 }[p.age] + ((p.id * 37) % 9 - 4) * .012; g.add(...G3(B(.13, .014, .012, CLOTH[p.look.topc], .03, y, .048), S(.02, CLOTH[p.look.topc], .075, y + .006, .055)).children); }); return g; }); },
  oddclock(o, dt, t) { if (o.owe && speed && chance(dt * .5)) { const [x, z] = center(o); burst(x, 1.5, z, 1, ['#ffd98a'], { v: .3, up: .3, g: -.1, glow: 1.6, size: .035 }); } },
  oddsun(o, dt, t) { if (day() - (o.used ?? -99) >= 7 && speed && chance(dt * 1.1)) { const [x, z] = center(o); burst(x, .8, z, 1, ['#ffe28a'], { v: .25, up: .4, g: -.1, glow: 1.8, size: .03, life: 1.5 }); } },
  odddraw(o, dt, t) { if (o.gift && speed && chance(dt * .9)) { const [x, z] = center(o); burst(x, .75, z, 1, ['#ffe9b0'], { v: .2, up: .5, g: -.1, glow: 1.6, size: .03 }); } },
};
/** the head of somebody in stone; a: 1 proud, 0 so-so, -1 it has heard everything */
function oddBust(p, a) {
  const c = 'cer:#ece5d6', h = p.look.hair, g = [R(.24, .06, .2, c, 0, .91, 0, .02), C(.06, .1, c, 0, .96, 0), S(.15, c, 0, 1.2, 0, .82, 1.06, .9), S(.03, c, 0, 1.18, .135, .7, 1.2, .8), S(.04, c, .125, 1.2, 0, .4, 1, .7), S(.04, c, -.125, 1.2, 0, .4, 1, .7)];
  for (const s of [-1, 1]) g.push(S(.022, 'cer:#8f8571', s * .052, 1.225, .117, 1, .7, .5), rot(B(.055, .012, .014, 'cer:#a2967e', s * .052, 1.262 + a * .004, .118), 0, 0, s * (a < 0 ? .32 : -.08)));
  for (let i = -3; i < 4; i++) g.push(S(.0085, 'cer:#8f8571', i * .013, 1.12 + a * i * i * .0026 - a * .01, .121 - Math.abs(i) * .003)); if (h !== 'bald') { g.push(S(.155, 'cer:#b9ad95', 0, 1.255, -.025, .88, .86, .92)); if (/long|waves|bob|braids|fringe|pigtails|ponytail/.test(h)) g.push(S(.12, 'cer:#b9ad95', 0, 1.1, -.08, 1.05, 1.3, .6)); if (h === 'bun') g.push(S(.06, 'cer:#b9ad95', 0, 1.4, -.04)); if (h === 'afro') g.push(S(.2, 'cer:#b9ad95', 0, 1.27, -.04, 1, .95, .95)); }
  if (p.look.glasses) for (const s of [-1, 1]) g.push(put(geo('oddrim', () => new THREE.TorusGeometry(.035, .005, 8, 20)), 'metal:#8a8f96', s * .052, 1.225, .128)); if (p.look.beard > 1) g.push(S(.09, 'cer:#b9ad95', 0, 1.09, .055, 1, .7, .8));
  if (a > 0) for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const w = .22 + i * .23; g.push(rot(B(.05, .02, .012, 'metal:#d9b25e', s * sin(w) * .142, 1.315 - i * .004 + (i % 2) * .014, cos(w) * .15 - .012), 0, s * w, s * (i % 2 ? .5 : -.35))); } if (a < 0) g.push(S(.045, 'fab:#8a94a2', .02, 1.42, -.02, 1, .8, 1.3), S(.027, 'fab:#75808f', .02, 1.465, .04), cone(.008, .025, '#e0a94a', .02, 1.455, .066, 6), B(.03, .012, .03, 'cer:#ffffff', -.04, 1.395, .03));
  return bake(G3(g));
}
let oddThingT = 0, oddThingV = -1, oddThingL = [];
function oddThings(dt, t) { const n = performance.now(); if (n > oddThingT || oddThingV !== L) { oddThingT = n + 700; oddThingV = L; oddThingL = L.objs.filter(o => ODDT[o.type]); } for (const o of oddThingL) if (o._m && lvl(o.z) <= topSeen()) ODDT[o.type](o, dt * (speed ? 1 : 0), t); }
