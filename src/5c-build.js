/* ============================================================
   Building, second part: swimming pools, fences and gates, roofs,
   garden ground, garage doors, and the tools that go with them.
   What is saved: a pool is a kind of floor on the ground (L.floor),
   L.fence = { edge: { k: kind, c: colour, g: 1 for a gate } },
   L.roof = { s: shape, c: covering, ... }.
   ============================================================ */
function buildHook(n, f) { const g = window[n]; window[n] = function (...a) { return f(g, ...a); }; }
/** entries that the lists of the catalogue do not show by themselves: they have their own tool */
const buildHide = (T, o) => { for (const k in o) Object.defineProperty(T, k, { value: o[k], enumerable: false, configurable: true }); };

/* ---------- pools: what there is ---------- */
const POOLS = { pool: ['Sky blue tiles', 95, 'tile', '#79c4e2', '#e6f2f4'], poolsea: ['Sea green mosaic', 105, 'tile', '#5fbfa8', '#d8eee4'], poolwhite: ['White plaster', 85, 'tile', '#dfeeee', '#ffffff'], poolslate: ['Dark slate', 120, 'tile', '#4c6d7c', '#8fa3ab'] };
buildHide(FLOORS, POOLS);
const POOLY = -.12, POOLD = -1.62, WETCOST = 99; // height of the water, of the bottom, and what a tile of water costs in the path grid
/** the pools of this lot: { cells: [[x, z]], set, o: the thing people use, ice, room } */
let pools = [], poolSig = '';
const poolAt = (x, z) => x >= 0 && z >= 0 && x < LW && z < LD && !!POOLS[L.floor[z * LW + x]], poolOf = (x, z) => pools.find(P => P.set.has(z * LW + x));
/** water one can swim in */
const waterAt = (x, z) => x >= 0 && z >= 0 && x < LW && z < LD && cost[pi(x, z)] === WETCOST;
const PSIDES = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // in the order of dirOf
/** finds the pools again after something has changed. Each has one hidden thing in L.objs, which is what people use and what is saved */
function poolSync() {
  const no = new Set(), l = []; for (let i = 0; i < LW * LD; i++) if (POOLS[L.floor[i]] && !no.has(i)) {
    const st = [i], P = { cells: [], set: new Set([i]) }; no.add(i); while (st.length) { const c = st.pop(), x = c % LW, z = (c - x) / LW; P.cells.push([x, z]); for (const [a, b] of PSIDES) if (poolAt(x + a, z + b)) { const j = (z + b) * LW + x + a; if (!no.has(j)) { no.add(j); P.set.add(j); st.push(j); } } } l.push(P); }
  const own = L.objs.filter(o => o.type === 'pool'); if (!l.length && !own.length) { pools = l; return; }
  for (const P of l) {
    P.o = own.find(o => P.set.has(o.z * LW + o.x)); if (P.o) own.splice(own.indexOf(P.o), 1); else { const mx = P.cells.reduce((s, c) => s + c[0], 0) / P.cells.length, mz = P.cells.reduce((s, c) => s + c[1], 0) / P.cells.length, c = [...P.cells].sort((a, b) => Math.hypot(a[0] - mx, a[1] - mz) - Math.hypot(b[0] - mx, b[1] - mz))[0]; P.o = addObj('pool', c[0], c[1]); }
    if (P.o._m) P.o._m.visible = false; P.room = P.cells.filter(c => roomAt(...c)).length * 2 > P.cells.length; P.ice = !P.room && isWinter();
  }
  for (const o of own) removeObj(o); pools = l; const lost = L.objs.filter(o => OBJ[o.type].pool && poolStop(o.type, o.x, o.z, o.r)); for (const o of lost) { pay(Math.round(OBJ[o.type].p * .8)); removeObj(o); }
}
/** the edges between a pool and its surroundings: [land x, z, water x, z, side seen from the water] */
const poolRim = P => P._rim || (P._rim = P.cells.flatMap(([x, z]) => PSIDES.map(([a, b], r) => [x + a, z + b, x, z, r]).filter(e => !P.set.has(e[1] * LW + e[0]) || e[0] < 0 || e[0] >= LW)));

/* ---------- pools: water, tiles and light ---------- */
const poolG = new THREE.Group(); scene.add(poolG);
const poolU = { uPR: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) }, uPL: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uPN: { value: 0 } };
let poolM = null, poolGround = null, poolRing = 0;
/** a ring on the water at x, z */
function poolRipple(x, z, s = 1) { poolU.uPR.value[poolRing = (poolRing + 1) % 8].set(x, z, U.uTime.value, s); }
const poolMats = () => poolM || (poolM = (() => {
  const own = m => { const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec4 uPR[8],uPL[8]; uniform float uPN; float pwv(vec2 p){ return vn(vec3(p*1.5+uTime*.11,uTime*.4))*.05+vn(vec3(p*4.3-uTime*.17,uTime*.7+3.))*.014; }\nvoid main() {'); }; const k = m.customProgramCacheKey; m.customProgramCacheKey = () => 'pool' + k(); return m; }, web = `vec3 cq=vec3(vWP.xz*1.5+vWP.y*.35,uTime*.42); cq.xy+=.55*vec2(vn(cq*.8+7.),vn(cq*.8+19.)); float c1=1.-abs(2.*vn(cq)-1.),c2=1.-abs(2.*vn(cq*vec3(2.1,2.1,1.3)+11.)-1.); float web=pow(c1,7.)*.9+pow(c2,6.)*.45;`;
  const glow = `float pl=0.; for(int i=0;i<8;i++) if(uPL[i].w>0.){ vec3 d=vWP-uPL[i].xyz; pl+=uPL[i].w/(1.+1.9*dot(d,d)); }`;
  return {
    /* tiles under water: the colour of a tile comes with the corners; light falls through the waves as a moving net */
    tile: own(stdMat({ color: '#ffffff', roughness: .3, vertexColors: true }, { snow: false, uniforms: poolU, color: `vec3 pa=abs(cross(dFdx(vWP),dFdy(vWP))); vec2 pb=pa.y>max(pa.x,pa.z)?vWP.xz:vec2(pa.x>pa.z?vWP.z:vWP.x,vWP.y); float px=length(fwidth(pb))+1e-5,q=.125,dw=max(0.,${POOLY}-vWP.y);
      if(dw>0.&&cameraPosition.y>${POOLY}){ vec3 sv=cameraPosition-vWP; vec2 sp=vWP.xz+sv.xz*dw/sv.y; float g0=pwv(sp); pb+=vec2(pwv(sp+vec2(.05,0.))-g0,pwv(sp+vec2(0.,.05))-g0)*20.*min(dw,1.)*.09; } // seen through the waves the tiles swim
      vec2 pe=(.5-abs(fract(pb/q)-.5))*q; float gr=mix(.94,smoothstep(.002,.003+px*1.3,min(pe.x,pe.y)),smoothstep(.07,.012,px)),ph=h31(vec3(floor(pb/q),3.));
      diffuseColor.rgb=mix(vec3(.72,.84,.85),diffuseColor.rgb*mix(.86,1.1,ph),gr); if(dw>0.) diffuseColor.rgb*=exp(-dw*vec3(1.05,.3,.2)); kH=gr*.002; ${web} ${glow} diffuseColor.rgb*=1.+step(.001,dw)*web*1.5*(1.-.45*uPN);`, out: 'gl_FragColor.rgb+=diffuseColor.rgb*vec3(.55,.95,1.)*pl*uPN*(1.5+1.6*web);' })),
    /* the surface: small waves, rings where somebody moves, a mirror at a flat angle */
    water: own(stdMat({ color: '#2f9fb4', roughness: .07, transparent: true, depthWrite: false }, { snow: false, uniforms: poolU, color: `{ float h=pwv(vWP.xz)*1.35; for(int i=0;i<8;i++){ float a=uTime-uPR[i].z; if(a>=0.&&a<2.4&&uPR[i].w>0.){ float d=distance(vWP.xz,uPR[i].xy)-a*.8; h+=uPR[i].w*.012*sin(d*15.)*exp(-d*d*7.)*exp(-a*1.5); } } kH=h; kLim=.7; }
      float pf=pow(1.-clamp(normalize(cameraPosition-vWP).y,0.,1.),3.); diffuseColor.rgb=mix(vec3(.05,.33,.40),vec3(.16,.42,.50),pf); diffuseColor.a=mix(.3,.85,pf); vec3 sq=vec3(vWP.xz*2.7+3.,uTime*.45); sq.xy+=.5*vec2(vn(sq*1.7),vn(sq*1.7+9.)); float s1=pow(1.-abs(2.*vn(sq)-1.),12.)*smoothstep(.3,.7,vn(vec3(vWP.xz*.8,uTime*.2+4.))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.92,.97),s1*.45); diffuseColor.a+=s1*.06;`, out: 'gl_FragColor.a=clamp(diffuseColor.a+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.4)),0.,1.);' })),
    ice: stdMat({ color: '#cfe2ec', roughness: .13 }, { snow: false, color: `{ vec2 p=vWP.xz; float n=vn(vec3(p*1.1,2.)),w=vn(vec3(p*3.,5.)); vec2 q=p*1.6+1.3*vec2(vn(vec3(p*.9,8.)),vn(vec3(p*.9,17.))); float c=min(abs(fract(q.x+.37*q.y)-.5),abs(fract(q.y*.71-.3*q.x)-.5)); float cr=smoothstep(.018,.0,c)*smoothstep(.35,.6,vn(vec3(p*.7,21.))); float s=0.; for(int i=0;i<3;i++){ float a=float(i)*1.1+.4; vec2 d=vec2(cos(a),sin(a)); float t=dot(p,vec2(-d.y,d.x))+.35*sin(dot(p,d)*.9+a*3.); s+=smoothstep(.012,.0,abs(fract(t*1.7)-.5)/1.7)*smoothstep(.45,.65,vn(vec3(p*1.3,30.+a))); } diffuseColor.rgb=mix(vec3(.24,.40,.49),vec3(.50,.66,.74),n*.6+w*.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.93,.96),clamp(cr*.7+s*.45,0.,1.)); roughnessFactor=.12+.25*w; }` }),
    rim: stdMat({ color: '#e4dccb', roughness: .75 }, { color: `{ float n=vn(vWP*24.)*.6+vn(vWP*70.)*.4; diffuseColor.rgb*=.86+.2*n; vec2 b=vWP.xz*2.; float px=length(fwidth(b))+1e-5; vec2 e=.5-abs(fract(b)-.5); float g=mix(.96,smoothstep(.012,.02+px,min(e.x,e.y)),smoothstep(.35,.06,px)); diffuseColor.rgb*=.72+.28*g; kH=n*.003+g*.004; }` }),
    none: new THREE.MeshBasicMaterial({ visible: false }),
  };
})());
buildHook('floorMat', (g, id) => POOLS[id] ? poolMats().none : g(id));
/** the lawn is one large sheet; where there are pools it gets the same sheet once more, in tiles, without those */
function poolLawn() {
  if (!poolGround) { scene.traverse(m => { if (m.isMesh && m.geometry.parameters?.width === 300 && m.geometry.type === 'PlaneGeometry') poolGround = { m, whole: m.geometry }; }); if (!poolGround) return; }
  const { m, whole } = poolGround; if (m.geometry !== whole) m.geometry.dispose(); if (!pools.length) { m.geometry = whole; return; }
  const X = [-150], Z = [-150], ox = m.position.x, oz = m.position.z, p = [], n = [], ix = []; for (let i = 0; i <= LW; i++) X.push(i - ox); X.push(150); for (let i = 0; i <= LD; i++) Z.push(i - oz); Z.push(150);
  for (const z of Z) for (const x of X) { p.push(x, 0, z); n.push(0, 1, 0); } const w = X.length; for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < w - 1; i++) { if (poolAt(i - 1, j - 1)) continue; const a = j * w + i; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); q.setIndex(ix); m.geometry = q;
}
const POOLRIM = .27;
/** is there an edge that keeps the stones around the pool away? */
const poolWall = (x, z, a, b) => !!L.walls[edgeTo(x, z, a, b)];
function poolDraw() {
  const sig = pools.length ? JSON.stringify([pools.map(P => [P.cells.map(([x, z]) => [x, z, L.floor[idx(x, z)], PSIDES.map(([a, b]) => +poolWall(x, z, a, b)).join('')]), P.ice]), L.objs.filter(o => o.type === 'poollamp').map(o => [o.x, o.z, o.r])]) : ''; if (sig === poolSig) return; const digs = poolSig.replace(/"poolwhite.*/, '') !== sig; poolSig = sig;
  for (const c of [...poolG.children]) { poolG.remove(c); c.geometry.dispose(); } if (digs) poolLawn(); if (!pools.length) return; const M = poolMats(), T = { p: [], n: [], c: [], i: [] }, W = new Quads(), R2 = new Quads(), I = new Quads(), col = new THREE.Color(), o0 = [0, 0, 0, 0, 0, 0, 0, 0];
  const tq = (a, b, c, d, n) => { const s = T.p.length / 3; T.p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) { T.n.push(...n); T.c.push(col.r, col.g, col.b); } T.i.push(s, s + 1, s + 2, s, s + 2, s + 3); };
  for (const P of pools) { for (const [x, z] of P.cells) {
    const F = POOLS[L.floor[idx(x, z)]]; col.set(F[3]).convertSRGBToLinear?.(); col.set(F[3]); const top = -.02; tq([x, POOLD, z + 1], [x + 1, POOLD, z + 1], [x + 1, POOLD, z], [x, POOLD, z], [0, 1, 0]); (P.ice ? I : W).quad(P.ice ? M.ice : M.water, [x, POOLY, z + 1], [x + 1, POOLY, z + 1], [x + 1, POOLY, z], [x, POOLY, z], [0, 1, 0], o0);
    const has = (a, b) => P.set.has((z + b) * LW + x + a) && x + a >= 0 && x + a < LW;
    if (!has(0, -1)) tq([x, POOLD, z], [x + 1, POOLD, z], [x + 1, top, z], [x, top, z], [0, 0, 1]); if (!has(0, 1)) tq([x + 1, POOLD, z + 1], [x, POOLD, z + 1], [x, top, z + 1], [x + 1, top, z + 1], [0, 0, -1]);
    if (!has(-1, 0)) tq([x, POOLD, z + 1], [x, POOLD, z], [x, top, z], [x, top, z + 1], [1, 0, 0]); if (!has(1, 0)) tq([x + 1, POOLD, z], [x + 1, POOLD, z + 1], [x + 1, top, z + 1], [x + 1, top, z], [-1, 0, 0]);
    // stones around it: a strip outside each edge, and a corner piece where two of them meet
    const h = .05, lip = .03, w = POOLRIM, free = (a, b) => !has(a, b) && !poolWall(x, z, a, b);
    if (free(0, -1)) boxQ(R2, M.rim, x, -.09, z - w, x + 1, h, z + lip); if (free(0, 1)) boxQ(R2, M.rim, x, -.09, z + 1 - lip, x + 1, h, z + 1 + w); if (free(-1, 0)) boxQ(R2, M.rim, x - w, -.09, z, x + lip, h, z + 1); if (free(1, 0)) boxQ(R2, M.rim, x + 1 - lip, -.09, z, x + 1 + w, h, z + 1);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (free(a, 0) && free(0, b) && !has(a, b)) { const X = a < 0 ? x : x + 1, Z = b < 0 ? z : z + 1; boxQ(R2, M.rim, a < 0 ? X - w : X, -.09, b < 0 ? Z - w : Z, a < 0 ? X : X + w, h, b < 0 ? Z : Z + w); }
  } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(T.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(T.n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(T.c, 3)); q.setIndex(T.i); const m = new THREE.Mesh(q, M.tile); m.receiveShadow = true; poolG.add(m); R2.build(poolG, false); I.build(poolG, false); W.build(poolG, false);
  for (const c of poolG.children) c.receiveShadow = true; const l = L.objs.filter(o => o.type === 'poollamp').slice(0, 8); poolU.uPL.value.forEach((v, i) => { const o = l[i]; if (!o) return v.set(0, 0, 0, 0); const [x, z] = toWorld(o, 0, -.3); v.set(x, -.75, z, 1); });
}
/** blades of grass keep off the stones, and grow high in a meadow */
let poolMown = null, poolMow = '';
function buildMow() {
  if (!grass) return; const A = grass.geometry.attributes.aI, a = A.array, tall = []; for (let i = 0; i < LW * LD; i++) if (L.floor[i] === 'meadow') tall.push(i); const sig = poolSig + tall.join(); if (sig === poolMow) return; poolMow = sig; if (!poolMown) { if (!sig) return; poolMown = new Float32Array(a.length / 4); for (let i = 0; i < poolMown.length; i++) poolMown[i] = a[i * 4 + 3]; }
  const near = new Map(), high = new Set(tall); for (const P of pools) for (const [lx, lz, wx, wz] of poolRim(P)) { const k = lz * LW + lx; (near.get(k) || near.set(k, []).get(k)).push([wx, wz]); }
  for (let i = 0; i < poolMown.length; i++) { const x = a[i * 4], z = a[i * 4 + 1], X = Math.floor(x), Z = Math.floor(z); let w = poolMown[i]; if (X >= -1 && Z >= -1 && X <= LW && Z <= LD) { const k = Z * LW + X; if (X >= 0 && X < LW && high.has(k)) w *= 1.75; const l = near.get(k); if (l && l.some(([c, d]) => x > c - POOLRIM - .05 && x < c + 1.05 + POOLRIM && z > d - POOLRIM - .05 && z < d + 1.05 + POOLRIM)) w = 0; } a[i * 4 + 3] = w; }
  A.needsUpdate = true;
}
buildHook('rebuildFloors', g => { poolSync(); g(); poolDraw(); buildMow(); });
buildHook('refreshBlock', g => { g(); for (const P of pools) { const c = P.ice ? 1.6 : WETCOST; for (const [x, z] of P.cells) if (cost[pi(x, z)] > 0) cost[pi(x, z)] = c; } });
/** water freezes and thaws with the season; once a frame the lamps under water come on at dusk */
function poolFrame() { if (!pools.length) return; poolU.uPN.value = dark; for (const o of L.objs) if (OBJ[o.type].layer === 'float' && o._m && !o._ride) { o._m.position.y = poolFloat(o); o._m.rotation.y = o.r * Math.PI / 2 + Math.sin(U.uTime.value * .23 + o.id * 2) * .22; } if (pools.some(P => !P.room && P.ice !== isWinter())) { for (const P of pools) P.ice = !P.room && isWinter(); blockDirty = true; lotVer++; poolDraw(); window.onPoolIce?.(); } }

/* ---------- pools: ladder, board, lamp and things that float ---------- */
/** the thing somebody uses when he uses the pool; nobody sees it */
OBJ.pool = { n: 'Swimming pool', cat: 'build', p: 0, w: 1, d: 1, env: 6, layer: 'pool', sys: 1, ground: 1, cols: ['#79c4e2'], slots: [], acts: [], d1: 'Wet all the way down.' }; MODEL.pool = () => [];
Object.assign(OBJ, {
  poolladder: { n: 'Pool ladder', cat: 'build', p: 140, w: 1, d: 1, env: 1, layer: 'poolside', pool: 'edge', ground: 1, cols: ['#c9ced3', '#d9b45a'], acts: [], d1: 'The difference between a swim and a very long swim.' },
  poolstair: { n: 'Pool steps', cat: 'build', p: 260, w: 1, d: 1, env: 2, layer: 'poolside', pool: 'edge', ground: 1, cols: ['#e6f2f4', '#5fbfa8', '#8fa3ab'], acts: [], d1: 'For people who like to get used to the cold one shin at a time.' },
  poollamp: { n: 'Pool lamp', cat: 'build', p: 90, w: 1, d: 1, env: 3, layer: 'poolside', pool: 'edge', ground: 1, cols: ['#f3f7f8'], light: [0, -.4, -.2], acts: [], d1: 'At night the whole garden glows. So do the moths.' },
  divingboard: { n: 'Diving board', cat: 'build', p: 780, w: 1, d: 2, env: 3, layer: 'poolside', pool: 'board', ground: 1, cols: ['#4aa3d8', '#e8604c', '#f2b84b'], acts: ['pooldive', 'poolbomb'], d1: 'It is never as high from down here.' },
  ring: { n: 'Rubber ring', cat: 'build', p: 35, w: 1, d: 1, env: 2, layer: 'float', pool: 'float', ground: 1, cols: ['#ff8fa8', '#f5d35e', '#6bbf73', '#f7f3ea'], slots: [{ on: [0, -.12, 0, 0, 'ringsit'] }], acts: ['poolring'], d1: 'Holds one adult, or three children who are not speaking to each other.' },
  airbed: { n: 'Air mattress', cat: 'build', p: 60, w: 2, d: 1, env: 2, layer: 'float', pool: 'float', ground: 1, cols: ['#4aa3d8', '#e8604c', '#f2b84b', '#8661b0'], slots: [{ on: [0, -.02, 0, 1, 'airlie'] }], acts: ['poolair'], d1: 'Two hours of blowing, four hours of floating.' },
});
Object.assign(OBJKIND, { poolladder: 'metal', poolstair: 'cer', poollamp: 'cer', divingboard: 'plas', ring: 'plas', airbed: 'plas' });
const POOLRAIL = (x, c) => put(geo('plrail', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -1.25, -.4], [0, -.3, -.4], [0, .45, -.42], [0, .74, -.56], [0, .7, -.74], [0, .3, -.8], [0, .05, -.8]].map(p => new THREE.Vector3(...p))), 40, .022, 9)), c, x, 0, 0);
Object.assign(MODEL, {
  poolladder: c => [POOLRAIL(-.24, c), POOLRAIL(.24, c), ...[-.35, -.62, -.89, -1.16].map(y => R(.46, .025, .09, c, 0, y, -.4, .008))],
  poolstair: c => [...[0, 1, 2, 3].map(i => B(.92, 1.62 - .3 - i * .28, .22, c, 0, POOLD, -.39 + i * .22)), C(.021, 1, STEEL, .4, -1.1, .05), put(geo('plbar', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, .05, -.72], [0, .7, -.7], [0, .74, -.6], [0, .1, .02], [0, -.1, .05]].map(p => new THREE.Vector3(...p))), 30, .021, 8)), STEEL, .4, 0, 0)],
  poollamp: c => [rot(C(.13, .05, STEEL, 0, -.62, -.5), Math.PI / 2), rot(C(.1, .06, 'LAMP#cfefff', 0, -.62, -.49), Math.PI / 2)],
  divingboard: c => [R(.5, .05, 2.1, c, 0, .52, .27, .02), R(.46, .012, 1, 'fab:#f3efe6', 0, .572, .78, .004), ...[-.17, .17].flatMap(x => [B(.05, .52, .05, STEEL, x, 0, -.62), B(.05, .5, .05, STEEL, x, 0, -.2)]), rot(C(.04, .5, 'plas:#2c2e35', 0, .23, -.2), 0, 0, Math.PI / 2), ...[-.27, .27].flatMap(x => [B(.03, .95, .03, STEEL, x, .1, -.78), B(.03, .95, .03, STEEL, x, .1, -.08), B(.03, .03, .73, STEEL, x, 1.04, -.43)]), ...[0, 1].map(i => B(.46, .03, .16, STEEL, 0, .17 + i * .17, -.9 + i * .06))],
  ring: c => { const n = c.replace(/^plas:/, ''), o = [put(geo('plring', () => new THREE.TorusGeometry(.36, .13, 16, 40).rotateX(Math.PI / 2)), c, 0, .07, 0)]; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; o.push(put(geo('plstr' + i, () => { const g = new THREE.TorusGeometry(.36, .133, 12, 6, .42); g.rotateX(Math.PI / 2); g.rotateY(a); return g; }), n === '#f7f3ea' ? 'plas:#e8604c' : 'plas:#fffaf0', 0, .07, 0)); } return o; },
  airbed: c => [...[-2, -1, 0, 1, 2].map(i => rot(C(.075, 1.56, i % 2 ? 'plas:#fffaf0' : c, .03, -.71, i * .13), 0, 0, Math.PI / 2)), R(.3, .15, .66, c, -.7, .05, 0, .07)],
});
/** why a thing for the pool cannot be there: '' or a reason */
function poolStop(t, x, z, r) {
  const K = OBJ[t].pool, [w, d] = foot({ type: t, r }), f = PSIDES[r & 3]; if (z >= LD) return 'That has to stand on the ground';
  if (K === 'float') { for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (!poolAt(x + a, z + b)) return 'That belongs in the water'; return ''; }
  if (K === 'edge') { const lx = x - f[0], lz = z - f[1]; if (!poolAt(x, z) || poolAt(lx, lz)) return 'That goes to the edge of a pool, on the water side'; if (!inLot(lx, lz) || L.walls[edgeTo(x, z, -f[0], -f[1])]) return 'A wall is in the way'; return t !== 'poollamp' && L.objs.some(o => !OBJ[o.type].layer && cellsOf(o).some(c => c[0] === lx && c[1] === lz)) ? 'Something is in the way' : ''; }
  // a board: its first tile on land, the second over the water, and one more to fall into
  const c = [...Array(3)].map((_, i) => r & 1 ? [r === 1 ? x + i : x + 1 - i, z] : [x, r === 0 ? z + i : z + 1 - i]); if (poolAt(...c[0]) || !poolAt(...c[1]) || !poolAt(...c[2])) return 'A diving board stands on land and looks over at least two tiles of water'; return L.walls[edgeTo(...c[0], ...f)] || L.objs.some(o => !OBJ[o.type].layer && cellsOf(o).some(q => q[0] === c[0][0] && q[1] === c[0][1])) || !inLot(...c[0]) ? 'Something is in the way' : '';
}
buildHook('canPlace', (g, t, x, z, r, me) => { const D = OBJ[t]; if (!pools.length && !D.pool) return g(t, x, z, r, me); const [w, d] = foot({ type: t, r }); if (D.pool) return !poolStop(t, x, z, r) && !(D.pool === 'edge' && L.objs.some(o => o !== me && OBJ[o.type].pool === 'edge' && o.x === x && o.z === z && o.r === r)) && (D.pool === 'edge' ? !L.objs.some(o => o !== me && o.type === 'divingboard' && cellsOf(o).some(c => c[0] === x && c[1] === z)) : g(t, x, z, r, me));
  if (z < LD && D.layer !== 'pool' && D.layer !== 'roof') for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (poolAt(x + a, z + b)) return false; if (!D.layer && z < LD) for (const o of L.objs) if (o !== me && o.type === 'divingboard') { const [a, b] = poolDeck(o); if (a >= x && a < x + w && b >= z && b < z + d) return false; } return g(t, x, z, r, me); });
buildHook('meshObj', (g, o) => { const m = g(o); if (OBJ[o.type].layer === 'float') { m.position.y = poolFloat(o); } return m; });
/** how high something floats */
const poolFloat = o => { const P = poolOf(o.x, o.z), y = o.type === 'ring' ? -.1 : -.13; return P?.ice ? POOLY : y + Math.sin(U.uTime.value * 1.3 + o.id) * .014; };
/** the tile of land a diving board stands on */
const poolDeck = o => { const f = PSIDES[o.r & 3], [cx, cz] = center(o); return [Math.floor(cx - f[0] * .5), Math.floor(cz - f[1] * .5)]; };
buildHook('refreshBlock', g => { g(); for (const o of L.objs) if (o.type === 'divingboard') cost[pi(...poolDeck(o))] = -1; });
buildHook('noRoom', (g, t, x, z, r) => { if (OBJ[t].pool) return poolStop(t, x, z, r) || 'Something is in the way'; const [w, d] = foot({ type: t, r }); if (pools.length && z < LD) for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) if (poolAt(x + a, z + b)) return 'It would sink'; return g(t, x, z, r); });
/** what belongs to an edge of the pool turns towards the water by itself */
buildHook('autoFace', (g, x, z) => { const K = OBJ[tool.t].pool; if (!K || K === 'float') return g(x, z); for (const r of [tool.r, 0, 1, 2, 3]) if (!poolStop(tool.t, x, z, r)) { tool.r = r; return; } });
buildHook('placeCell', (g, at) => { const K = OBJ[tool.t]?.pool; if (K === 'edge') return [Math.floor(at[0]), Math.floor(at[1])]; if (K !== 'board') return g(at); const x = Math.floor(at[0]), z = Math.floor(at[1]); for (const r of [tool.r, 0, 1, 2, 3]) for (let i = 0; i < 2; i++) { const c = r & 1 ? [x - i, z] : [x, z - i]; if (!poolStop(tool.t, ...c, r)) { tool.r = r; return c; } } return g(at); });
/** pointing at the water means the pool */
buildHook('pickAt', (g, px, py, own) => { const h = g(px, py, own); if (h || own || !pools.length) return h; const at = floorAt(px, py); if (!at || at[1] >= STOREY) return h; const P = poolOf(Math.floor(at[0]), Math.floor(at[1])); return P ? { o: P.o } : h; });
/** nobody is lifted out of the water because the player had a look at the catalogue */
buildHook('setMode', (g, m) => { const l = G && m === 'live' ? present().filter(p => !p._on && waterAt(Math.floor(p.x), Math.floor(p.z))).map(p => [p, p.x, p.z]) : []; g(m); for (const [p, x, z] of l) if (waterAt(Math.floor(x), Math.floor(z))) { p.x = x; p.z = z; } });

/* ---------- fences ---------- */
const fenceShut = k => { const f = L.fence[k]; return !!f && !f.g; };
buildHook('syncView', (g, dt, t) => { if (G && L) poolFrame(); g(dt, t); });
