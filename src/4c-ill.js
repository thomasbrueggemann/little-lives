/* ============================================================
   What illness looks like: pale faces, red noses, fits of coughing and
   sneezing on top of whatever somebody is doing, days in bed, soup, tea,
   the doctor's things, and small beetles. The rules are in 6h-ill.js:
   sev(p) says how bad it is, 0 to 1
   ============================================================ */
Object.assign(POSE, {
  /** in bed and awake, with the arms on top of the duvet */
  abed(T, t, r) { T.chest[0] = .13 + sin(t * 1.5) * .025; T.neck[0] = .34; T.head[0] = .02; T.head[1] = sin(t * .22 + r.seed) * .4; T.armL[0] = -.42; T.armR[0] = -.36; T.armL[2] = .16; T.armR[2] = -.16; T.foreL[0] = -.95; T.foreR[0] = -1.05; T.foreL[2] = -.25; T.foreR[2] = .3; T.legL[2] = .05; T.legR[2] = -.05; T.legL[1] = .42; T.legR[1] = -.42; },
  bedeat(T, t, r) { POSE.abed(T, t, r); const e = Math.max(0, sin(t * 1.7)) ** .7; T.spine[0] = .3; T.chest[0] = .3; T.neck[0] = .3; T.head[0] = .1 + e * .08; T.head[1] = 0; T.armL[0] = -.5; T.foreL[0] = -1.2; T.armR[0] = -.62 - e * .5; T.foreR[0] = -1.15 - e * .95; T.armR[2] = .05 + e * .1; T.foreR[2] = .1; },
  /** a slow walk with a bent back, arms around the body */
  drag(T, t, r) { const p = r.phase, c = cos(p); stride(T, r, p, 1.05, .6, .845 - .012 * cos(p * 2), .24, .035, .45); T.spine[0] = .12; T.chest[0] = .2; T.neck[0] = .08; T.head[0] = .06; T.chest[2] = c * .04; T.root[2] = -c * .03; T.armL[0] = -.3 + c * .06; T.foreL[0] = -1.75; T.armL[2] = -.12; T.armR[0] = -.12 - c * .14; T.foreR[0] = -.45; },
  /** bent over somebody who is ill; the hands are put in place by pairHands */
  care(T, t, r) { const o = r.over || 0; if (r.low) { T.legL[0] = T.legR[0] = -.12; T.shinL[0] = T.shinR[0] = 1.69; T.footL[0] = T.footR[0] = .7; r.drop = .415 * r.P.q; } T.spine[0] = o * .3; T.chest[0] = .12 + o * .28; T.head[0] = .3 - o * .35 + sin(t * .9) * .04; T.armL[0] = -.5; T.foreL[0] = -.5; T.armR[0] = -.7; T.foreR[0] = -.7; T.armL[2] = .1; },
  /** standing about, not well */
  unwell(T, t, r) { const s = sin(t * .7 + r.seed); T.spine[0] = .09; T.chest[0] = .17; T.head[0] = .06 + s * .05; T.head[2] = .07 + s * .06; T.root[2] = s * .02; T.armL[0] = T.armR[0] = -.42; T.foreL[0] = T.foreR[0] = -1.8; T.armL[2] = -.2; T.armR[2] = .2; T.legL[0] = T.legR[0] = -.08; T.shinL[0] = T.shinR[0] = .16; },
  /** on the knees in front of the toilet */
  heave(T, t, r) { const e = Math.max(0, sin(t * 2.6)) ** 3; T.legL[0] = T.legR[0] = -.3; T.shinL[0] = T.shinR[0] = 1.8; T.footL[0] = T.footR[0] = .7; T.spine[0] = .38 + e * .2; T.chest[0] = .34 + e * .14; T.neck[0] = .1; T.head[0] = .2 + e * .22; T.armL[0] = T.armR[0] = -.95 - e * .25; T.foreL[0] = T.foreR[0] = -.55; T.armL[2] = .14; T.armR[2] = -.14; r.drop = .46 * r.P.q; },
  /** one foot at a time, with pleasure */
  stomp(T, t, r) { const a = t * 5.5, l = Math.max(0, sin(a)), m = Math.max(0, -sin(a)); T.legL[0] = -l * 1.15; T.shinL[0] = l * 1.35; T.legR[0] = -m * 1.15; T.shinR[0] = m * 1.35; T.armL[0] = T.armR[0] = -.35; T.foreL[0] = T.foreR[0] = -1.1; T.armL[2] = .55 + m * .2; T.armR[2] = -.55 - l * .2; T.chest[0] = .2; T.head[0] = .36; T.root[2] = (l - m) * .06; r.bob = -.012; },
  spray(T, t, r) { POSE.idle(T, t, r); T.armR[0] = -.85 + sin(t * 1.7) * .1; T.foreR[0] = -.5; T.armR[1] = sin(t * 1.1) * .4; T.armL[0] = -.7; T.foreL[0] = -1.9; T.armL[2] = -.25; T.chest[0] = .24; T.head[0] = .3; },
});
LIE.abed = LIE.bedeat = 1; STEPS.drag = 1; Object.assign(REST, { care: 1, unwell: 1, spray: 1, stomp: 1 });
Object.assign(PROPS, {
  bowl: () => [G3(Lt([[0, 0], [.1, 0], [.112, .008], [.105, .008], [0, .005]], 'cer:#e9d9b8'), Lt([[0, .006], [.035, .006], [.068, .034], [.078, .056], [.072, .056], [.058, .032], [0, .02]], 'cer:#4f8f8a'), C(.071, .004, 'stone:#e9a63f', 0, .045, 0), S(.012, 'plas:#e8743c', .03, .05, .02, 1, .5, 1), S(.01, 'leaf:#6bbf73', -.025, .05, -.02, 1, .4, 1), S(.011, 'plas:#e8743c', -.02, .05, .03, 1, .5, 1), rot(C(.004, .13, STEEL, .05, .045, -.01), .2, 0, -.9)), 'L', [0, -.1, .06]],
  mug: () => [G3(Lt([[0, 0], [.07, 0], [.084, .01], [.078, .01], [0, .005]], 'cer:#fbf6ea'), Lt([[0, .006], [.03, .006], [.041, .03], [.043, .084], [.038, .084], [.034, .014], [0, .014]], 'cer:#e8a0a8'), C(.038, .003, 'stone:#a86a2c', 0, .072, 0), rot(put(geo('mugear', () => new THREE.TorusGeometry(.021, .006, 8, 18)), 'cer:#e8a0a8', .055, .046, 0), 0, 0, 0)), 'L', [0, -.1, .06]],
  med: () => [G3(C(.026, .085, 'cer:#8a4b22', 0, 0, 0), C(.0265, .045, 'fab:#fff6df', 0, .018, 0), C(.014, .022, 'cer:#8a4b22', 0, .085, 0), C(.017, .02, 'plas:#fbfbfb', 0, .104, 0), B(.012, .003, .03, 'plas:#c9402e', 0, .04, .0262), B(.03, .003, .012, 'plas:#c9402e', 0, .04, .0262)), 'R', [.03, -.1, .0], [Math.PI / 2, 0, 0]],
  thermo: () => [G3(C(.0055, .13, 'plas:#fbfbfb', 0, 0, 0), C(.0062, .025, 'plas:#e8604c', 0, .1, 0), C(.0035, .02, STEEL, 0, -.018, 0)), 'R', [.0, -.12, .03], [1.9, 0, 0]],
  steth: () => [G3(C(.03, .012, STEEL, 0, 0, 0), C(.024, .014, 'plas:#e9edf0', 0, -.004, 0), rot(C(.005, .22, INK, 0, .01, 0), .35, 0, .25)), 'R', [0, -.13, .02], [1.5, 0, 0]],
  spray: () => [G3(C(.032, .15, 'metal:#3f9a86', 0, 0, 0), C(.0325, .06, 'fab:#f6e6a8', 0, .045, 0), C(.02, .025, 'plas:#fbfbfb', 0, .15, 0), B(.012, .012, .025, 'plas:#e8604c', 0, .166, .018)), 'R', [.03, -.12, -.03], [Math.PI / 2, 0, 0]],
});

/* ---------- faces: r.pal = red nose, pale, green, hot cheeks ---------- */
{ const f = buildRig; buildRig = function (...a) {
  const r = f(...a), M = r.H.children[0].material, o = M.onBeforeCompile, k = M.customProgramCacheKey; r.pal = { value: new THREE.Vector4() };
  M.onBeforeCompile = function (s, q) { o.call(this, s, q); s.uniforms.uIll = r.pal; s.fragmentShader = 'uniform vec4 uIll;\n' + s.fragmentShader.replace('kLim=.5; diffuseColor.rgb=C; }', `
  if(uIll.x+uIll.y+uIll.z+uIll.w>.001){ float g=dot(C,vec3(.3,.6,.1)); C=mix(C,mix(vec3(g),vec3(.95,.91,.85)*min(1.,g*1.55+.03),.6),uIll.y*.62); C=mix(C,vec3(g*.86,g*1.04,g*.7),uIll.z*.42);
   float nz=smoothstep(.027,.005,distance(q*vec3(1.,.9,.8),vec3(0.,-.0245,.082))); C=mix(C,C*vec3(1.2,.50,.46),nz*uIll.x*.9); float ck=smoothstep(.034,.0,distance(q,vec3(.042,-.028,.068))); C=mix(C,C*vec3(1.1,.62,.56),ck*uIll.w*.6);
   float ey=smoothstep(.0075,.001,abs(length(vec2((ax-uF1.x)/1.5,p.y-uF1.y+.004))-.008))*step(p.y,uF1.y+.001)*fz; C*=1.-ey*.22*uIll.y; }
  kLim=.5; diffuseColor.rgb=C; }`); };
  M.customProgramCacheKey = () => 'ill' + (k ? k.call(M) : ''); return r;
}; }
const PALLOR = { cold: [1, .35, 0, .15], flu: [.55, .75, 0, .75], belly: [0, .5, 1, 0], lungs: [.4, 1, 0, .5], hic: [0, 0, 0, .35] };

/* ---------- fits ---------- */
/** d how long · to: the hand goes to the mouth · s the sound · k(u) how far the body is thrown forward, -1 to 1, u from 0 to 1 */
const FITS = {
  cough: { d: 1.7, to: 1, s: 'cough', k: u => Math.max(0, sin(u * 21)) * (1 - u * .5) }, sneeze: { d: 1.5, to: 1, s: 'sneeze', k: u => u < .52 ? -.75 * Math.pow(u / .52, 1.5) : Math.max(0, 1.5 - (u - .52) * 4) },
  sniff: { d: .9, s: 'sniff', k: u => -.25 * sin(u * 3.14) }, hic: { d: .55, s: 'hiccup', k: u => -.3 * sin(u * 3.14), hop: .13 }, chill: { d: 1.6, k: u => .12, sh: 1 },
};
/** somebody has to cough, sneeze ... now */
function illFit(p, k) { const F = FITS[k]; if (p.away || !p._r || p._fit) return false; p._fit = { k, u: 0 }; if (F.s) Voice.act(p, F.s, k === 'sniff' ? .5 : .85); return true; }
{ const f = bodyTo; bodyTo = function (p, dt) {
  f(p, dt); const F = p._fit, s = p._r.sev = p.ill ? sev(p) : 0; if (!s && !F) return; if (s > .32 && p._show === 'walk' && !p._rush) p._show = 'drag'; else if (s > .32 && p._show === 'idle') p._show = 'unwell';
  if (F && speed) { const D = FITS[F.k]; F.u += dt * PACE[speed] / D.d; if (F.u >= 1) p._fit = null; else if (D.hop && !LIE[p._show]) p._r.hop += D.hop * sin(F.u * 3.14159) * p._r.P.q; }
}; }
{ const f = armTo; armTo = function (p, k, to, how, dt, on) { // a hand in front of the mouth, unless it holds something
  const F = p._fit; const w = p._show;
  if (!on && (w === 'unwell' || w === 'abed' || w === 'drag' && k === 'L') && !p._v?.path.length && p.age !== 'toddler') { const q = p._r.P.q; const l = k === 'L' ? 1 : -1; to = (w === 'abed' ? new THREE.Vector3(l * .085, -.1 - l * .03, .17) : new THREE.Vector3(l * -.08, -.125 + l * .025, .175 - l * .01)).multiplyScalar(.35 + .65 * q); if (w === 'abed') to.z += .072; to.applyMatrix4(p._r.b.chest.matrixWorld); how = w === 'abed' ? 'down' : 'back'; on = 1; } // arms wrapped around the body, or folded on the duvet
  if (F && k === 'R' && FITS[F.k].to && !LIE[p._show] && !['R', 'both'].includes(HELD[p._r.propName]) && !p._busySoc) { to = new THREE.Vector3(-.012, -.095, .135).applyMatrix4(p._r.H.matrixWorld); how = 'face'; on = 1; } return f(p, k, to, how, dt, on);
}; }
const HELD = { book: 'both', guitar: 'both', cup: 'R', pan: 'R', brush: 'R', phone: 'R', broom: 'R', wrench: 'R', bottle: 'R', rose: 'R', toy: 'R', rod: 'R', can: 'R', sack: 'R', glass: 'R', pillow: 'R', sticks: 'R', med: 'R', thermo: 'R', steth: 'R', spray: 'R' }, ONTRAY = { bowl: 1, mug: 1 };
{ const f = grips; grips = function (p, t, dt) {
  const r = p._r, F = p._fit, n = r.propName, V = r.pal?.value, s = p.ill ? sev(p) : 0; let k = 0, sh = 0;
  if (V && (s || r.palOn)) { const P = PALLOR[p.ill?.k] || PALLOR.cold, e = 1 - Math.exp(-(dt || .02) * 1.5); let m = 0; ['x', 'y', 'z', 'w'].forEach((c, i) => { V[c] += (P[i] * Math.min(1, s * 1.25) - V[c]) * (r.palOn ? e : 1); m = Math.max(m, V[c]); }); r.palOn = s > 0 || m > .01; if (!r.palOn) V.set(0, 0, 0, 0); }
  if (F) { const D = FITS[F.k]; k = D.k(F.u); sh = D.sh ? sin(F.u * 3.14) : 0; r.b.head.rotation.x += k * .22; r.b.chest.rotation.x += k * .2; r.b.spine.rotation.x += k * .12; if (F.k === 'sneeze' && F.u > .25) r.ex.w = .06; if (F.k !== 'chill' && F.k !== 'sniff') r.ex.y = k > .1 || (F.k === 'sneeze' && F.u > .3) || F.k === 'hic' ? .6 : r.ex.y; }
  if (sh) { r.b.chest.rotation.z += sin(t * 41) * .022 * sh; r.b.head.rotation.z += sin(t * 37 + 1) * .03 * sh; }
  if (F || sh) r.b.root?.updateMatrixWorld?.(true);
  if (!ONTRAY[n]) return f(p, t, dt); LEVEL[n] = 1; r.propName = 'plate'; f(p, t, dt); r.propName = n;
}; }
/** next to a double bed the table for the lamp is in the way: the nurse leans over the corner of the mattress until the hand reaches. Little ones on the floor: on the knees */
{ const f = closeUp; closeUp = function (p, v, m, k, first, show) {
  const o = m._on?.o, r = p._r; r.over = r.low = 0; if (first && show === 'care' && little(m)) { r.low = f(p, v, m, 'feed', first, show) === 'tend' ? 1 : 0; return show; } if (!first || show !== 'care' || p._on || !LIE[m._pose] || OBJ[o?.type]?.cat !== 'bed') return f(p, v, m, k, first, show);
  const f0 = sin(m.face), f1 = cos(m.face), dx = m.x - f0 * 1.25 - p.x, dz = m.z - f1 * 1.25 - p.z, across = dx * f1 - dz * f0, along = -dx * f0 - dz * f1, g = Math.sign(across) * clamp(Math.abs(across) - .6, 0, .45), h = clamp(along - .3, 0, .2);
  v.px = p.x + f1 * g - f0 * h; v.pz = p.z - f0 * g - f1 * h; r.over = clamp((Math.hypot(across - g, along - h) - .8) * 3, 0, 1); return show;
}; }
/** a thermometer, a spoon of medicine, a cold stethoscope, and a duvet up to the chin */
{ const f = pairHands; pairHands = function (p, r, v, n, t, ...a) {
  if (n !== 'care' || !v.pr[2]) return f(p, r, v, n, t, ...a); const [m, k] = v.pr, M = m._r, q = M.P.q, lie = LIE[m._show], at = (o, x, y, z) => { M.b[o].updateWorldMatrix(true, false); return new THREE.Vector3(x, y, z).applyMatrix4(M.b[o].matrixWorld); }, w = sin(t * 2.2) * .03;
  if (k === 'tuck') return [[at('chest', .12, .02 + w, .2 * q), 'down'], [at('chest', -.12, .02 - w, .2 * q), 'down']];
  return [null, [k === 'look' ? at('chest', .05 + w, (Math.floor(t * .5) % 2 ? .02 : -.09) * q, .19 * q) : at('head', .01, (k === 'med' ? .04 : .11) * q, .2 * q), lie ? 'down' : 'in']];
}; }
/** nobody smiles with a fever */
{ const f = animate; animate = function (r, ...a) { if (r.sev > .15) { const F = r.face; F.s = Math.min(F.s, .1 - .75 * r.sev); F.b = Math.max(F.b, .75); F.tired = Math.max(F.tired || 0, .28 * r.sev); } return f(r, ...a); }; }
/** whoever rests in bed wears pyjamas and lies under the duvet, awake or not. Ghosts do not change: a winter coat would hide that they are pale */
{ const f = dressFor; dressFor = function (p) { if (p.ghost) return; const s = p._pose; if (s !== 'abed' && s !== 'bedeat') return f(p); p._pose = 'sleep'; f(p); p._pose = s; }; }

/* ---------- small beetles ---------- */
OBJ.bugs = { n: 'Beetles', w: 1, d: 1, env: -12, p: 0, cols: ['#2f2430'], layer: 'item', acts: ['stomp', 'spray'], sys: 1, d1: 'They like it here. That is the problem' };
MODEL.bugs = () => [C(.05, .004, 'stone:#7a5a34', .1, 0, .06), C(.03, .004, 'stone:#a9713f', -.12, 0, -.05), S(.013, 'stone:#c49a5a', .04, .006, -.13), S(.01, 'stone:#a9713f', -.05, .006, .12), S(.009, 'stone:#c49a5a', .16, .006, -.03)];
const beetle = () => geoObj('beetle', () => [S(.034, 'metal:#3a2433', 0, .022, -.006, .72, .5, 1), S(.017, 'metal:#1d1822', 0, .019, .034, .95, .75, .8), B(.0025, .003, .05, 'metal:#1d1822', 0, .0385, -.006), ...[-1, 1].flatMap(s => [-.02, .002, .022].map(z => rot(B(.034, .003, .004, INK, s * .03, .01, z), 0, s * z * -12, s * -.35))), ...[-1, 1].map(s => rot(B(.002, .002, .028, INK, s * .009, .026, .055), -.3, s * .5, 0))]);
/** where beetle i of nest o is at time t: short runs, sudden stops and turns */
function crawl(o, i, t) { const a = o.id * 1.7 + i * 2.4, u = t * .55 + i * 3.1, n = Math.floor(u), e = Math.min(1, (u - n) * 2.6), h = k => ((Math.sin((k + a) * 12.9898) * 43758.5453) % 1 + 1) % 1, at = k => { const w = h(k) * 6.283, d = .12 + h(k + 50) * .46; return [Math.cos(w) * d, Math.sin(w) * d]; }, [x0, z0] = at(n), [x1, z1] = at(n + 1); return [x0 + (x1 - x0) * e, z0 + (z1 - z0) * e, Math.atan2(x1 - x0, z1 - z0)]; }
let bugT = 0;
{ const f = updateParticles; updateParticles = function (dt) {
  f(dt); if (!G?.plot || !L.objs.some(o => o.type === 'bugs')) return; bugT += dt * (speed ? Math.min(2, speed) : 0);
  for (const o of L.objs) if (o.type === 'bugs' && o._m) { const n = Math.min(9, Math.ceil(o.q || 3)), l = o._m.userData.bugs || (o._m.userData.bugs = []); while (l.length < n) { const b = beetle(); b.scale.setScalar(.85 + (l.length * 7 % 5) * .1); o._m.add(b); l.push(b); } l.forEach((b, i) => { b.visible = i < n; if (i >= n) return; const [x, z, a] = crawl(o, i, bugT); b.position.set(x, 0, z); b.rotation.y = a; }); }
}; }
