/* ============================================================
   How animals move. A pose says where hips, chest, head and the
   four paws should be, in metres above the ground; the joints
   follow from that, so a paw that stands on the ground stays there.
   ============================================================ */
const petNew = J => ({ hip: J.pelvis[1], ch: J.chest[1], x: 0, z: 0, yaw: 0, roll: 0, sp: 0, spY: 0, chY: 0, np: 0, ny: 0, hp: 0, hy: 0, hr: 0, jaw: 0, tong: 0, eL: 0, eR: 0, lid: 0, tp: 0, ty: 0, tc: 0, tcy: 0, hw: 1, sl: 0, L: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]] }); // a leg: x, y, z from where it stands at rest, foot, toes, 1 = hangs on the body instead of standing
const petK = Object.keys(petNew({ pelvis: [0, 0, 0], chest: [0, 0, 0] })).filter(k => k !== 'L');
/** walking: S metres covered in one round, duty share of it on the ground, off when each leg begins (front left, front right, hind left, hind right) */
function petGait(T, r, S, duty, off, up) {
  const J = r.J, s = S * duty; T.gait = 1; T.L.forEach((l, i) => { const u = (r.ph + off[i]) % 1, hind = i > 1; if (u < duty) { const q = u / duty; l[2] += s * (.5 - q); l[3] = .55 * Math.max(0, q - .55) / .45 * (hind ? 1 : .5); l[4] = l[3] * .6; } else { const q = (u - duty) / (1 - duty), e = q * q * (3 - 2 * q); l[2] += s * (e - .5); l[1] += up * J.P.H * Math.sin(q * Math.PI); l[3] = (hind ? .55 : .95) * Math.sin(q * Math.PI) * (1 - q * .6) + (1 - q) * .25; l[4] = 1.1 * Math.sin(q * Math.PI) * (1 - q * .5); } });
}
const petFold = (J, s) => { const [a, b] = [J[s][2], J[s][3]]; return Math.atan2(b[2] - a[2], a[1] - b[1]) - Math.PI / 2 + .1; }, petLen = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
/** sits down: hips on the ground, front legs straight */
function petSit(T, r, up = 0) {
  const J = r.J, P = r.P, cz = J.zs * .55, h = P.R[1] * (P.k === 'cat' ? 1.02 : .98) + P.fu[1] * .3; T.hip = h; T.ch = J.chest[1] * (J.cat ? 1.1 : .985); if (J.cat) T.sp = .16; const dy = T.ch - h, c = Math.sqrt(Math.max(.0004, petLen(J.pelvis, J.chest) ** 2 - dy * dy)); T.z = cz - c - J.zh; const m = petFold(J, 'B'), lm = petLen(J.B[2], J.B[3]);
  for (const i of [0, 1]) T.L[i][2] = cz - J.zs + .01; for (const i of [2, 3]) { const l = T.L[i], s = i === 2 ? 1 : -1; l[0] = s * P.R[0] * .34; l[2] = cz - c + lm * .92 + P.H * .1 - J.B[3][2]; l[3] = m; } T.tp = P.tl[3] > 1 ? 0 : -P.tl[3] - .12; T.tc = P.tl[3] > 1 ? 0 : .05 - P.tl[4]; T.ty = .25; T.tcy = .2;
}
/** lies on the belly, front legs ahead */
function petLie(T, r) {
  const J = r.J, P = r.P, lf = petLen(J.F[1], J.F[2]), m = petFold(J, 'B'), lm = petLen(J.B[2], J.B[3]); T.hip = P.R[1] * .98 + P.fu[1] * .3; T.ch = P.C[1] * .98 + P.fu[1] * .3; T.z = -P.H * .06;
  for (const i of [0, 1]) { const l = T.L[i]; l[0] = (i ? 1 : -1) * -P.C[0] * .12; l[2] = lf * .92 + petLen(J.F[2], J.F[3]) * .7 - J.P.H * .02 + T.z; l[3] = petFold(J, 'F'); } for (const i of [2, 3]) { const l = T.L[i]; l[0] = (i === 2 ? 1 : -1) * P.R[0] * .42; l[2] = lm * .9 + P.H * .1 + T.z; l[3] = m; } T.tp = -P.tl[3] - .08; T.tc = .04 - P.tl[4]; T.ty = .5; T.tcy = .3; if (P.tl[3] > 1) T.tp = T.tc = 0;
}
/** nose to the ground, as far as the shoulders must go down for it */
function petDown(T, r, y = .05) { const J = r.J, P = r.P, reach = P.nk[0] + J.sr * .8 + (P.hd[1] || 0) * .75; T.ch -= Math.max(0, Math.min(J.chest[1] * .5, J.neck[1] - reach * .93 - y)); T.np = 1.45 - (P.nk[2] - .9) * -.6; T.hp = 1.0; for (const i of [0, 1]) T.L[i][2] += P.H * .06 * (i ? 1 : -1); }
const PETPOSE = {
  stand: (T, t, r) => { T.ny = .12 * Math.sin(t * .37) * Math.sin(t * .9); T.hy = T.ny; T.L[2][2] = r.P.H * .03; T.L[3][2] = -r.P.H * .03; },
  walk: (T, t, r) => { const l = r.J.pelvis[1]; petGait(T, r, l * 1.75, .62, [.25, .75, 0, .5], .13); T.hip += .012 * l * Math.cos(r.ph * 12.57); T.ch += .012 * l * Math.cos(r.ph * 12.57 + 2); T.np = .1 + .03 * Math.sin(r.ph * 12.57); T.hp = .05; T.roll = .02 * Math.sin(r.ph * 6.28); T.spY = .05 * Math.sin(r.ph * 6.28); },
  trot: (T, t, r) => { const l = r.J.pelvis[1]; petGait(T, r, l * 2.5, .46, [.5, 0, 0, .5], .2); const b = .035 * l * Math.cos(r.ph * 12.57 + .6); T.hip += b; T.ch += b; T.np = -.05; T.tp = .15; },
  run: (T, t, r) => { const l = r.J.pelvis[1], a = r.ph * 6.283; petGait(T, r, l * 4.6, .27, [.52, .64, .02, .13], .3); T.sp = .2 * Math.sin(a + .5) + .04; T.hip += l * .07 * Math.sin(a - 1.1); T.ch += l * .08 * Math.sin(a + 1.6); T.np = .3 - .12 * Math.sin(a + 1.6); T.hp = .12; T.eL = T.eR = .8; T.tp = .1 - r.P.tl[3] * .6; T.jaw = r.P.k === 'dog' ? .3 : 0; },
  sneak: (T, t, r) => { const l = r.J.pelvis[1]; T.hip *= .82; T.ch *= .74; petGait(T, r, l * 1.4, .72, [.25, .75, 0, .5], .1); T.np = .62; T.hp = .02; T.eL = T.eR = -.2; T.tp = -r.P.tl[3] - .1; T.tcy = .1 * Math.sin(t * 5); },
  sit: (T, t, r) => { petSit(T, r); T.ny = .2 * Math.sin(t * .4) * Math.sin(t * 1.1); T.hy = T.ny * 1.3; },
  lie: (T, t, r) => { petLie(T, r); T.ny = .22 * Math.sin(t * .3); T.hy = T.ny; T.np = .1; },
  doze: (T, t, r) => { petLie(T, r); const P = r.P, J = r.J; T.np = 1.2; T.hp = .12; T.lid = .8; T.eL = T.eR = .3; T.ch *= .96 + .012 * Math.sin(t * 1.7); },
  sleep: (T, t, r) => { const P = r.P, J = r.J, c = P.k === 'cat' ? 1.12 : .86, br = .012 * Math.sin(t * 1.5); T.roll = -.3; T.hip = P.R[1] * .88 + P.fu[1] * .3; T.ch = P.C[1] * (.88 + br) + P.fu[1] * .3; T.spY = .62 * c; T.chY = .72 * c; T.ny = .62 * c; T.hy = .34 * c; T.np = .95; T.hp = .55; T.hr = .25; T.lid = 1; T.x = -P.L * .22; T.yaw = -.7 * c; T.tp = -P.tl[3] - .16; T.tc = -P.tl[4] + .03; T.ty = -.95; T.tcy = -.55; T.eL = T.eR = .25;
    const f = P.H * .34; for (const i of [0, 1]) { const l = T.L[i]; l[5] = 1; l[0] = i ? P.C[0] * .3 : -P.C[0] * .2; l[1] = J.chest[1] - P.C[1] * .72; l[2] = f * .75 + (i ? .02 : 0); l[3] = petFold(J, 'F'); } for (const i of [2, 3]) { const l = T.L[i]; l[5] = 1; l[0] = i === 2 ? P.R[0] * .1 : P.R[0] * .5; l[1] = J.pelvis[1] - P.R[1] * .8; l[2] = P.H * .36; l[3] = petFold(J, 'B'); } },
  side: (T, t, r) => { const P = r.P, J = r.J, tw = Math.max(0, Math.sin(t * .8) - .93) * 6 * Math.sin(t * 22); T.roll = 1.46; T.hw = 0; T.hip = P.R[0] * .98 + P.fu[0] * .6; T.ch = P.C[0] * .98 + P.fu[0] * .6 + .004 * Math.sin(t * 1.6); T.lid = 1; T.np = .12; T.hp = .1; T.hr = .06; T.ny = -.05; T.tp = -P.tl[3]; T.tc = -P.tl[4]; T.L.forEach((l, i) => { l[5] = 1; const h = i > 1; l[0] = (i % 2 ? .5 : -.1) * P.C[0]; l[1] = J.pelvis[1] * (h ? .2 : .16); l[2] = J.pelvis[1] * (h ? .42 : .4) + tw * .02; l[3] = .5; l[4] = .7; }); },
  dead: (T, t, r) => { PETPOSE.side(T, t, r); T.lid = Math.sin(t * .9) > .8 ? .55 : 1; T.jaw = .2; T.tong = .6; },
  belly: (T, t, r) => { const P = r.P, J = r.J; T.roll = 3.0 + .12 * Math.sin(t * 2.2); T.hw = 0; T.hip = P.R[1] * 1.0 + P.fu[0] * .6; T.ch = P.C[1] * 1.0 + P.fu[0] * .6; T.np = P.nk[2] + .08; T.hp = .5; T.hr = .1 * Math.sin(t * 2); T.lid = .5; T.jaw = .15; T.tp = -P.tl[3]; T.tc = -P.tl[4]; T.ty = .3 * Math.sin(t * 8); T.L.forEach((l, i) => { l[5] = 1; const h = i > 1; l[0] = (i % 2 ? -1 : 1) * P.C[0] * .45; l[1] = J.pelvis[1] * .42 + .02 * Math.sin(t * 3 + i * 2); l[2] = J.pelvis[1] * (h ? .3 : .22); l[3] = .3; l[4] = .9; }); },
  roll: (T, t, r) => { const u = (r.pt % 2.6) / 2.6, a = sstep(.12, .85, u); if (a <= 0 || a >= 1) return PETPOSE.lie(T, t, r); PETPOSE.belly(T, 0, r); const P = r.P; T.roll = a * Math.PI * 2; T.wrap = 1; const s = Math.abs(Math.sin(T.roll)); T.hip = lerp(P.R[1], P.R[0], s); T.ch = lerp(P.C[1], P.C[0], s); T.x = Math.sin(a * Math.PI) * -.0; T.lid = .2; },
  bow: (T, t, r) => { const P = r.P, J = r.J; T.ch = P.C[1] * 1.25 + P.fu[1] * .3; T.z = -P.H * .16; for (const i of [0, 1]) { const l = T.L[i]; l[2] = petLen(J.F[1], J.F[2]) * .98 + T.z; l[3] = petFold(J, 'F'); l[0] = (i ? -1 : 1) * P.C[0] * .2; } T.np = -.35; T.hp = -.25; T.tp = .5; },
  stretch: (T, t, r) => { const u = (Math.sin(r.pt * 1.1 - 1.2) + 1) / 2; PETPOSE.bow(T, t, r); T.lid = .7; T.jaw = u > .6 ? (u - .6) * 2.2 : 0; T.tong = T.jaw; T.np = .1 - u * .4; if (r.P.k === 'cat') T.sp = -.12; },
  play: (T, t, r) => { const u = Math.max(0, Math.sin(t * 3.1)); PETPOSE.bow(T, t, r); T.ch += u * r.P.H * .14; T.hip += u * r.P.H * .05; T.hr = .22 * Math.sin(t * 1.55); T.jaw = r.P.k === 'dog' ? .35 : 0; T.eL = T.eR = -.25; },
  scratch: (T, t, r) => { const P = r.P, J = r.J; petSit(T, r); T.roll = .16; T.ny = .42; T.hy = .2; T.hr = .55; T.np = .35; T.hp = .3; T.lid = .6; const l = T.L[2]; l[5] = 1; l[0] = P.R[0] * .15; l[1] = J.pelvis[1] * .62 + .03 * P.H * Math.sin(t * 34); l[2] = P.L * .92 + .04 * P.H * Math.cos(t * 34); l[3] = -.35; l[4] = -.2; },
  shake: (T, t, r) => { const w = Math.sin(t * 27), P = r.P; T.roll = .24 * w; T.hr = -.6 * Math.sin(t * 27 + 1.1); T.chY = .05 * w; T.np = .3; T.eL = .9 + .7 * w; T.eR = .9 - .7 * w; T.ty = .7 * Math.sin(t * 27 - 1); T.lid = 1; T.hip *= .95; T.ch *= .95; for (const i of [0, 1, 2, 3]) T.L[i][0] = (i % 2 ? -1 : 1) * P.C[0] * .3; },
  eat: (T, t, r) => { petDown(T, r, .07); T.hp += .06 * Math.sin(t * 7); T.jaw = .16 + .16 * Math.sin(t * 14); T.tp = .1; },
  drink: (T, t, r) => { petDown(T, r, .07); T.jaw = .2; T.tong = .55 + .45 * Math.sin(t * 20); },
  sniff: (T, t, r) => { petDown(T, r, .04); T.ny = .3 * Math.sin(t * 1.3); T.hp += .04 * Math.sin(t * 17); T.tp = .2; },
  beg: (T, t, r) => { const P = r.P, J = r.J, l0 = petLen(J.pelvis, J.chest), sw = .03 * Math.sin(t * 2.3); petSit(T, r); T.ch = T.hip + l0 * .95; T.z = -J.zh - l0 * .3 + J.zs * .3; const dz = T.z + J.zh - J.B[3][2]; for (const i of [2, 3]) { T.L[i][2] = dz + petLen(J.B[2], J.B[3]) * .92 + P.H * .1; } T.roll = sw; for (const i of [0, 1]) { const l = T.L[i]; l[5] = 1; l[1] = J.chest[1] * .52 + P.H * .06 * Math.sin(t * 6 + i * 1.5); l[2] = P.H * .2; l[3] = .8; l[4] = .9; } T.np = -.12; T.hp = -.18; },
  paw: (T, t, r) => { petSit(T, r); const l = T.L[0], P = r.P; T.roll = -.05; l[1] = P.H * .52 + .03 * P.H * Math.sin(t * 5); l[2] += P.H * .34; l[3] = -.75; l[4] = -.5; T.hr = .15; },
  claw: (T, t, r) => { const P = r.P, J = r.J, l0 = petLen(J.pelvis, J.chest); T.hip *= .84; T.ch = T.hip + l0 * .9; T.z = l0 * .1; for (const i of [0, 1]) { const l = T.L[i], u = (t * 1.6 + i * .5) % 1; l[1] = T.ch + P.H * (.42 - .3 * Math.min(1, u * 1.3)); l[2] = T.z + J.zh + P.H * .62 - J.F[3][2]; l[3] = -1.1; l[4] = -1.2; } T.np = -.35; T.hp = -.2; T.eL = T.eR = .5; T.tp = .4; },
  greet: (T, t, r) => { PETPOSE.claw(T, t * .7, r); T.jaw = r.P.k === 'dog' ? .3 : 0; T.eL = T.eR = .2; T.hr = .2 * Math.sin(t * 3); },
  dig: (T, t, r) => { petDown(T, r, .06); const P = r.P; T.ch *= .92; for (const i of [0, 1]) { const u = (t * 3.4 + i * .5) % 1, l = T.L[i]; l[2] = P.H * (.2 - .42 * u); l[1] = u > .75 ? P.H * .1 : 0; l[3] = .3; l[4] = .4; } T.np -= .15; T.tp = .5; T.hip += P.H * .02 * Math.sin(t * 21); },
  chew: (T, t, r) => { petLie(T, r); T.np = .95; T.hp = .9 + .08 * Math.sin(t * 5); T.hr = .3 * Math.sin(t * 1.3); T.jaw = .14 + .14 * Math.sin(t * 10); },
  bark: (T, t, r) => { const u = Math.max(0, Math.sin(t * 7.5)), P = r.P; T.jaw = u * .85; T.np = -.15 - .12 * u; T.hp = -.25 - .1 * u; T.ch += u * P.H * .035; T.z = u * P.H * .03; T.eL = T.eR = -.2; T.tp = .3; for (const i of [0, 1]) T.L[i][1] = u > .8 ? P.H * .03 : 0; },
  growl: (T, t, r) => { T.np = .4; T.hp = .1; T.jaw = .12; T.eL = T.eR = .7; T.ch *= .95; T.hr = .02 * Math.sin(t * 40); },
  howl: (T, t, r) => { petSit(T, r); T.np = -.5; T.hp = -1.0; T.jaw = .4 + .1 * Math.sin(t * 3); T.lid = .8; T.eL = T.eR = .6; },
  pee: (T, t, r) => { const P = r.P; if (r.fem) { T.hip *= .58; T.tp = .3; T.L[2][3] = T.L[3][3] = -.25; return; } const l = T.L[2]; l[5] = 1; l[0] = P.H * .34; l[1] = P.H * .34; l[2] = P.H * .06; l[3] = -.3; l[4] = .4; T.roll = -.1; T.tp = .3; },
  arch: (T, t, r) => { const P = r.P; T.sp = .55; T.hip += P.H * .1; T.ch += P.H * .04; T.L[0][2] = T.L[1][2] = -P.H * .16; T.L[2][2] = T.L[3][2] = P.H * .16; T.tp = 1.3 - P.tl[3]; T.eL = T.eR = 1.1; T.jaw = .35; T.np = .3; T.hp = -.05; T.puff = 1; },
  groom: (T, t, r) => { petSit(T, r); const P = r.P, l = T.L[0], u = Math.sin(t * 5); T.np = .5; T.hp = .55 + .14 * u; T.ny = .14; T.lid = .7; T.jaw = .1; T.tong = .7; l[1] = P.H * .5; l[2] += P.H * .24; l[0] = -P.C[0] * .55; l[3] = -.9; l[4] = -.4; },
  lickback: (T, t, r) => { petSit(T, r); const u = Math.sin(t * 5); T.spY = .35; T.chY = .4; T.ny = .95; T.hy = .6; T.np = .55; T.hp = .8 + .12 * u; T.lid = .7; T.tong = .7; T.jaw = .1; },
  knead: (T, t, r) => { const P = r.P; T.hip *= .8; T.ch *= .82; for (const i of [0, 1]) { const u = Math.sin(t * 4 + i * Math.PI); T.L[i][1] = Math.max(0, u) * P.H * .12; T.L[i][2] = P.H * .08 * u; } T.lid = .75; T.np = .35; T.hp = .3; T.tp = .6; },
  leap: (T, t, r) => { const P = r.P, J = r.J; T.sp = -.1; T.ch += P.H * .06; T.L.forEach((l, i) => { l[5] = 1; const h = i > 1; l[1] = P.H * .26; l[2] = P.H * (h ? -.5 : .5); l[3] = h ? .9 : -.3; l[4] = .8; }); T.eL = T.eR = .6; T.tp = .2; },
  crouch: (T, t, r) => { T.hip *= .7; T.ch *= .62; T.np = .5; T.L[2][2] = T.L[3][2] = r.P.H * .1; T.eL = T.eR = -.2; T.tcy = .5 * Math.sin(t * 7); T.hip += .01 * Math.sin(t * 9); },
  bat: (T, t, r) => { petSit(T, r); const P = r.P, u = Math.max(0, Math.sin(t * 6)), l = T.L[Math.floor(t * 6 / 6.283) % 2]; l[1] = P.H * (.5 + .4 * u); l[2] += P.H * (.2 + .3 * u); l[3] = -.6; T.np = -.1; T.hy = .2 * Math.sin(t * 2); T.eL = T.eR = -.25; },
  sad: (T, t, r) => { T.hip *= .95; T.ch *= .93; T.np = .75; T.hp = .35; T.eL = T.eR = .7; T.tp = -r.P.tl[3] - .9; T.lid = .3; },
  wash: (T, t, r) => { PETPOSE.sad(T, t, r); T.np = .3; T.roll = .02 * Math.sin(t * 11); T.lid = .4 + .4 * Math.max(0, Math.sin(t * 1.3)); },
  give: (T, t, r) => { petSit(T, r); T.np = -.12; T.hp = -.2; T.jaw = .16; T.eL = T.eR = -.15; },
  nurse: (T, t, r) => { PETPOSE.side(T, t, r); T.lid = .5; T.np = -.1; T.ny = -.35; },
};
const petLeg = new Set(['walk', 'trot', 'run', 'sneak']), petFast = new Set(['shake', 'scratch', 'dig', 'bark', 'roll', 'leap', 'bat']);
const _pq = [0, 1, 2, 3].map(() => new THREE.Quaternion()), _pv = [0, 1, 2, 3, 4].map(() => new THREE.Vector3()), _pe = new THREE.Euler(0, 0, 0, 'YXZ');
/** one step of the picture. dist: metres walked since the last one; m: { wag, pant, low 0-1 (old or sad), slope, wet, grey, dirt } */
function petMove(r, name, dt, dist = 0, m = {}) {
  const J = r.J, P = r.P, b = r.b, t = r.tt += dt; if (r.pn !== name) { r.pn = name; r.pt = 0; } r.pt += dt; const T = petNew(J), S = r.scale || 1; if (dist) { const l = J.pelvis[1] * S; r.ph = (r.ph + dist / (l * ({ trot: 2.5, run: 4.6, sneak: 1.4 }[name] || 1.75))) % 1; }
  (PETPOSE[name] || PETPOSE.stand)(T, t, r); if (m.low && !T.L[0][5] && T.hip > P.R[1] * 1.3) { T.np += .35 * m.low; T.hp += .1 * m.low; T.tp -= .3 * m.low; }
  if (m.pant && !T.lid && T.jaw < .3 && P.k === 'dog') { T.jaw = .34 + .07 * Math.sin(t * 17); T.tong = 1; } if (m.wag) { const w = Math.sin(t * (17 - P.H * 9)) * m.wag; T.ty += .75 * w; T.tcy += .16 * w; T.tp += .25 * m.wag * (P.tl[3] < .5 ? 1 : .2); if (m.wag > .7 && !T.gait && T.hip > P.R[1] * 1.3) { T.yaw += .05 * w; T.spY -= .08 * w; } } else if (P.k === 'cat' && T.hw) { T.tcy += .22 * Math.sin(t * 1.7) + .12 * Math.sin(t * .63); T.ty += .15 * Math.sin(t * .9); }
  r.blink -= dt; if (r.blink < 0) r.blink = rnd(2, 6); if (r.blink < .13) T.lid = 1; T.lid = Math.max(T.lid, P.k === 'cat' ? .2 : .08); r.twitch = (r.twitch || 3) - dt; if (r.twitch < 0) { r.twitch = rnd(1.5, 7); r.tw = pick(['eL', 'eR']); } if (r.twitch < .16 && r.tw) T[r.tw] += .5;
  T.sl = m.slope || 0; if (T.sl) { T.hip += T.sl * J.zh * .9 + .02; T.ch += T.sl * J.zs * .9; T.np += Math.atan(T.sl) * -.4; for (const [i, l] of T.L.entries()) { const z = l[2] + (i < 2 ? J.F[3][2] : J.B[3][2]), st = .28 / S, q = z + (m.off || 0) / S; l[1] += T.sl * (Math.floor(q / st) * st + st * .75 - (m.off || 0) / S); } }
  // ease towards the pose; legs that walk follow exactly
  const c = r.cur, snap1 = !c, k = 1 - Math.exp(-dt * (petFast.has(name) ? 22 : 8.5)), k2 = 1 - Math.exp(-dt * 30); if (snap1) r.cur = T; else { for (const n of petK) { let d = T[n] - c[n]; if (n === 'roll') { if (T.wrap) { c.roll = T.roll; continue; } d = Math.atan2(Math.sin(d), Math.cos(d)); } c[n] += d * (n === 'lid' || n === 'jaw' ? k2 : k); } r.gw = T.gait ? Math.min(1, (r.gw || 0) + dt * 6) : 0; const kl = lerp(k, 1, r.gw * r.gw); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) c.L[i][j] += (T.L[i][j] - c.L[i][j]) * kl; }
  const C = r.cur, o1 = _pv[0].set(0, J.spine[1] - J.pelvis[1], J.spine[2] - J.pelvis[2]), o2 = _pv[1].set(0, J.chest[1] - J.spine[1], J.chest[2] - J.spine[2]), oy = J.chest[1] - J.pelvis[1], oz = J.chest[2] - J.pelvis[2], ol = Math.hypot(oy, oz), pt = Math.atan2(oy, oz) - Math.asin(clamp((C.ch - C.hip) / ol, -1, 1)), rl = C.roll;
  const rot = (n, x, y, z) => b[n].rotation.set(x, y, z); b.pelvis.position.set(C.x, C.hip, J.pelvis[2] + C.z); rot('pelvis', pt - C.sp, C.yaw, rl); rot('spine', C.sp * 2, C.spY, 0); rot('chest', -C.sp, C.chY, 0);
  const cp = pt * C.hw, bend = C.spY + C.chY, ne = -rl * C.hw; rot('neck', C.np - cp * Math.cos(bend), C.ny, ne * .5); rot('head', C.hp - C.np, C.hy, C.hr + ne * .5); rot('jaw', C.jaw * .55, 0, 0); b.tong.scale.set(1, 1, .02 + clamp(C.jaw * 3, 0, 1) * (.75 + C.tong * .5)); b.tong.scale.y = b.tong.scale.x = clamp(C.jaw * 5, .02, 1); rot('tong', C.tong * .22, 0, 0);
  const er = P.ear[0], hang = er === 'drop' || er === 'long', hf = er === 'half'; for (const [n, s, e] of [['earL', 1, C.eL], ['earR', -1, C.eR]]) { const fl = P.flop && s < 0 ? 1 : 0, sw = hang ? (r.es || 0) : 0; rot(n, hang ? sw * .8 - C.hp * .5 : hf ? .5 - e * .5 : -e * .8 + fl * .9, s * (hang ? 0 : e * .55), s * (hang ? Math.max(-.08, e * .8 + Math.abs(sw) * .3) : hf ? -1.15 : -e * .5 - fl * .55)); }
  if (hang) { const v = C.ch * 9 + C.hp * 1.2, d = v - (r.ev ?? v); r.ev = v; r.ea = (r.ea || 0) + (-60 * (r.es || 0) - 7 * (r.ea || 0)) * Math.min(dt, .03) + d * 3; r.es = clamp((r.es || 0) + r.ea * Math.min(dt, .03), -.7, .7); }
  rot('t1', P.tl[3] + C.tp - cp, C.ty, 0); for (let i = 2; i < 5; i++) rot('t' + i, P.tl[4] + C.tc, C.tcy, 0);
  // legs
  const q0 = _pq[0].setFromEuler(b.pelvis.rotation), q1 = _pq[1].setFromEuler(b.spine.rotation).premultiply(q0), p2 = o1.applyQuaternion(q0).add(b.pelvis.position).add(o2.applyQuaternion(q1)), q2 = _pq[2].setFromEuler(b.chest.rotation).premultiply(q1), v = _pv[2];
  for (let i = 0; i < 4; i++) { const l = C.L[i], hind = i > 1, A = hind ? J.B : J.F, s = i % 2 ? -1 : 1, n = hind ? (i === 2 ? 'HL' : 'HR') : i ? 'FR' : 'FL', at = hind ? J.pelvis : J.chest, bd = l[5], th = hind ? pt - C.sp : pt; const wx = A[3][0] * s + l[0], wy = A[3][1] + l[1], wz = A[3][2] + l[2];
    v.set(wx, Math.max(wy, J.pad * .6 - 9 * (T.sl ? 1 : 0)), wz).sub(hind ? b.pelvis.position : p2).applyQuaternion(_pq[3].copy(hind ? q0 : q2).invert()); v.x = lerp(v.x, wx, bd); v.y = lerp(v.y, wy - at[1], bd); v.z = lerp(v.z, wz - at[2], bd); const w = th * (1 - bd);
    // from the hip or the shoulder: how far, in which direction, then the two long bones
    let mt = l[3] - w, tx = v.x - A[0][0] * s, ty = v.y - (A[0][1] - at[1]), tz = v.z - (A[0][2] - at[2]); const m0 = A[2][1] - A[3][1], m1 = A[2][2] - A[3][2], cy = Math.cos(mt), sy = Math.sin(mt), ay = ty + m0 * cy - m1 * sy, az = tz + m0 * sy + m1 * cy;
    const ph = clamp(Math.atan2(tx - (A[3][0] - A[0][0]) * s, Math.max(.02, -ay)), -1.1, 1.1), Y = -Math.hypot(ay, (tx - (A[3][0] - A[0][0]) * s)) * (ay > 0 ? -1 : 1), l1 = petLen(A[0], A[1]), l2 = petLen(A[1], A[2]), a1 = Math.atan2(A[1][2] - A[0][2], A[0][1] - A[1][1]), a2 = Math.atan2(A[2][2] - A[1][2], A[1][1] - A[2][1]), d = clamp(Math.hypot(Y, az), Math.abs(l1 - l2) * 1.02 + .002, (l1 + l2) * .998), psi = Math.atan2(az, -Y), u = psi + (hind ? 1 : -1) * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ex = Math.sin(u) * l1, ey = -Math.cos(u) * l1, tx2 = Math.sin(psi) * d - ex, ty2 = -Math.cos(psi) * d - ey, lo = Math.atan2(tx2, -ty2), ra = a1 - u, rb = a2 - lo;
    rot(n + 'a', ra, 0, ph); rot(n + 'b', rb - ra, 0, 0); rot(n + 'c', mt - rb, 0, 0); rot(n + 'd', (l[4] - w) - mt, 0, 0); b[n + 'a'].rotation.order = 'ZXY'; }
  const U1 = r.u.uPd.value; U1.set(C.lid, m.grey || 0, m.wet || 0, m.dirt || 0); if (r.hair) { r.hair.visible = r.near !== 0; }
}

/* ---------- people with animals ---------- */
SIT.petlap = 1; for (const k of ['petstroke', 'petbrush', 'petwash', 'petpaw', 'petthrow', 'petcall', 'petpoint', 'petscold', 'petreach', 'pettug', 'petwand']) REST[k] = 1;
Object.assign(POSE, {
  petstroke(T, t, r) { POSE.crouch(T, t, r); T.armL[0] = -.75; T.foreL[0] = -.9; T.chest[0] = .3; T.head[0] = .12 + sin(t * .7) * .05; T.head[1] = sin(t * .5) * .1; },
  petbrush(T, t, r) { POSE.petstroke(T, t, r); }, petwash(T, t, r) { POSE.petstroke(T, t, r); T.chest[1] = sin(t * 5) * .06; },
  petpaw(T, t, r) { POSE.crouch(T, t, r); T.chest[0] = .22; T.armL[0] = -.7; T.foreL[0] = -.9; T.head[0] = .05; },
  petreach(T, t, r) { POSE.idle(T, t, r); T.chest[0] = .18; T.head[0] = .3; },
  petlap(T, t, r) { POSE.sit(T, t, r); T.head[0] = .32 + sin(t * .4) * .05; T.chest[0] = .07; },
  petcall(T, t, r) { const s = Math.max(0, sin(t * 9)) * .16; T.chest[0] = .5; T.spine[0] = .15; T.head[0] = -.4; T.legL[0] = T.legR[0] = -.35; T.shinL[0] = T.shinR[0] = .6; r.drop = .05 * r.P.q; T.armL[0] = T.armR[0] = -.75 + s; T.foreL[0] = T.foreR[0] = -.35 - s; T.armL[2] = .1; T.armR[2] = -.1; },
  petpoint(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -1.1; T.foreR[0] = -1.35 + sin(t * 2.4) * .12; T.armR[2] = -.05; T.head[0] = .28; T.chest[0] = .06; T.armL[0] = .15; T.foreL[0] = -1; T.armL[2] = .28; },
  petscold(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -1.15; T.foreR[0] = -.95; T.armR[2] = .12 + sin(t * 8) * .14; T.armL[0] = .25; T.foreL[0] = -1.35; T.armL[2] = .5; T.chest[0] = .16; T.head[0] = .3; T.head[2] = sin(t * 3) * .05; },
  petthrow(T, t, r) { const u = clamp(r.th ?? 0, 0, 1), b = u < .55 ? u / .55 : 1 - Math.min(1, (u - .55) / .14), f = u > .55 ? Math.min(1, (u - .55) / .2) * (1 - Math.max(0, u - .8) * 4) : 0; T.armR[0] = lerp(-.3, 1, b) - f * 2.5; T.foreR[0] = -1.1 * b - .25; T.armR[2] = -.25 * b; T.chest[1] = -.4 * b + .35 * f; T.chest[0] = .2 * f - .06 * b; T.armL[0] = -.7 * b; T.foreL[0] = -.4; T.legL[0] = -.35 * f - .1 * b; T.legR[0] = .3 * f; T.shinR[0] = .25 * f; T.head[0] = -.1; },
  pettug(T, t, r) { const s = sin(t * 5) * .06; T.legL[0] = -.65; T.shinL[0] = .7; T.legR[0] = -.15; T.shinR[0] = .5; r.drop = .1 * r.P.q; T.chest[0] = .15 + s; T.root[0] = -.12 - s; T.armL[0] = T.armR[0] = -.6 + s; T.foreL[0] = T.foreR[0] = -.55; T.head[0] = .2; },
  petwand(T, t, r) { POSE.crouch(T, t, r); T.armR[0] = -1.1 + sin(t * 2.6) * .3; T.foreR[0] = -.6; T.armR[2] = sin(t * 1.9) * .3; T.armL[0] = -.75; T.foreL[0] = -.9; T.head[0] = .1; T.chest[0] = .25; },
});
/** where hands lie on an animal: along its back, u from the head (0) to the tail (1) */
const petBack = (q, u) => { const r = q._r, P = r.P, S = r.scale || 1, a = new THREE.Vector3(), b = new THREE.Vector3(), n = u < .35 ? ['head', 'chest', u / .35] : ['chest', 'pelvis', (u - .35) / .65], h = { head: (P.hd[0] || .05) * 1.05, chest: (r.J.neck[1] - r.J.chest[1]) * .6 + P.C[1] * .55 + P.fu[0] * .4, pelvis: P.B[1] * 1.02 + P.fu[0] * .4 }; for (const [v, k] of [[a, n[0]], [b, n[1]]]) { r.b[k].updateWorldMatrix(true, false); v.setFromMatrixPosition(r.b[k].matrixWorld); v.y += h[k] * S; } return a.lerp(b, n[2]); };
const petHands = {
  petstroke: (q, t) => [0, [petBack(q, .1 + .75 * Math.abs((t * .28) % 2 - 1)), 'down']], petbrush: (q, t) => { const v = petBack(q, .3 + .65 * ((t * .7) % 1)); v.y += .035 + .05 * Math.max(0, sin(t * 4.4)); return [0, [v, 'down']]; },
  petwash: (q, t) => [0, 1].map(i => { const v = petBack(q, .45 + .35 * sin(t * 3.4 + i * 2.6)); v.y += i ? .02 : -.02; return [v, 'down']; }), petreach: (q, t) => [0, [petBack(q, .1 + .6 * Math.abs((t * .28) % 2 - 1)), 'down']],
  petlap: (q, t) => [[petBack(q, .85), 'down'], [petBack(q, .1 + .6 * Math.abs((t * .25) % 2 - 1)), 'down']], petpaw: q => { const b = q._r.b.FRd; b.updateWorldMatrix(true, false); const v = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld); v.y -= .03; return [0, [v, 'up']]; },
};
buildHook('grips', (g, p, t, dt) => {
  const q = p._ph, f = q?._r && petHands[p._show]; if (!f || !q._r.g.visible) return g(p, t, dt); const r = p._r, P = r.P, [l, R] = f(q, t); p._v.pl = null; r.lean = 0;
  if (p._show === 'petreach') { const G1 = r.g.position, h = R[0], S = P.shy - P.hip, X = Math.hypot(h.x - G1.x, h.z - G1.z), Y = h.y - G1.y - r.y - P.hip; for (let e = 0; e < 1.15; e += .06) { r.lean = e; if (Math.hypot(X - S * sin(e), Y - S * cos(e)) < (P.a + P.fo) * .96) break; } }
  r.b.chest.updateWorldMatrix(true, false); armTo(p, 'L', l?.[0], l?.[1], dt, l); armTo(p, 'R', R?.[0], R?.[1], dt, R);
});
/** things people hold */
Object.assign(PROPS, {
  petbrush: () => [G3(R(.055, .025, .12, WOOD, 0, -.02, 0, .01), R(.045, .02, .1, 'plas:#3a3f45', 0, -.038, 0, .008)), 'R', [0, -.1, .02]],
  petball: () => [S(.04, 'plas:#c8d94a'), 'R', [0, -.09, .03]], petstick: () => [rot(C(.013, .3, 'wood:#8a5f3c', 0, 0, 0, .01), 0, 0, 1.57), 'R', [.15, -.08, .03]],
  petrope: () => [G3(rot(C(.016, .34, 'fab:#4aa3d8', 0, 0, .0), 1.57), S(.032, 'fab:#efe6d6', 0, 0, .34), S(.032, 'fab:#efe6d6')), 'R', [0, -.09, .0]],
  petwand: () => [G3(C(.005, .55, WOOD, 0, 0, 0), C(.0015, .3, 'fab:#ffffff', 0, .26, .0), S(.03, 'fab:#e8604c', 0, .25, 0, .5, 1.5, .5), S(.02, 'fab:#f2b84b', .02, .27, 0, .5, 1.6, .5)), 'R', [0, -.09, .02], [1.1, 0, 0]],
  petsponge: () => [R(.11, .05, .07, 'fab:#f2d25a', 0, 0, 0, .015), 'R', [0, -.1, .03]], petbag: () => [G3(R(.2, .32, .1, 'paint:#c9525a', 0, -.3, 0, .03), B(.14, .12, .105, 'paint:#fff6df', 0, -.2, 0)), 'both', [0, .1, .25]],
  petpaper: () => [G3(B(.22, .3, .004, '#fffaf0'), B(.14, .12, .006, '#8a7a6a', 0, .11, 0)), 'both', [0, -.02, .28]],
});
