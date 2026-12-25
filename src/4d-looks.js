/* ============================================================
   Looks: many more clothes, hair styles, hats, faces and
   expressions, and people who cost less the further away they are
   ============================================================ */
const MX = Math.max, MN = Math.min, AB = Math.abs, HY = Math.hypot, SN = Math.sin, CS = Math.cos; // used some five hundred times below

/* ---------- distance ----------
   A person is 90,000 triangles close up. Seen from across the garden, and in every shadow, a thinner copy
   of the same shapes does: vertices that fall into the same small cell become one. */
/** joins the vertices of a shape that share a cell of this size (metres) */
function thinShape(g, cell) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = P.length / 3, at = new Int32Array(n), map = new Map(), S = [], other = Object.entries(g.attributes).filter(([k]) => k !== 'position' && k !== 'normal' && k !== 'uv'), first = [];
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], k = (Math.floor(x / cell) + 512) + (Math.floor(y / cell) + 512) * 1024 + (Math.floor(z / cell) + 512) * 1048576; let c = map.get(k); if (c === undefined) { map.set(k, c = first.length); first.push(i); S.push(0,0,0,0,0,0,0); }
    at[i] = c; c *= 7; S[c] += x; S[c + 1] += y; S[c + 2] += z; S[c + 3] += N[i * 3]; S[c + 4] += N[i * 3 + 1]; S[c + 5] += N[i * 3 + 2]; S[c + 6]++;
  }
  const m = first.length, p = new Float32Array(m * 3), q = new Float32Array(m * 3), ix = [], seen = new Set();
  for (let i = 0; i < m; i++) { const o = i * 7, k = S[o + 6], l = HY(S[o + 3], S[o + 4], S[o + 5]) || 1; for (let j = 0; j < 3; j++) { p[i * 3 + j] = S[o + j] / k; q[i * 3 + j] = S[o + 3 + j] / l; } }
  for (let i = 0; i < I.length; i += 3) { const a = at[I[i]], b = at[I[i + 1]], c = at[I[i + 2]]; if (a === b || b === c || a === c) continue; const lo = MN(a, b, c), k = lo === a ? a * 4e9 + b * 6e4 + c : lo === b ? b * 4e9 + c * 6e4 + a : c * 4e9 + a * 6e4 + b; if (seen.has(k)) continue; seen.add(k); ix.push(a, b, c); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(p,3)); r.setAttribute('normal', new THREE.BufferAttribute(q,3));
  for (const [k, a] of other) { const w = a.itemSize, A = new a.array.constructor(m * w); for (let i = 0; i < m; i++) for (let j = 0; j < w; j++) A[i * w + j] = a.array[first[i] * w + j]; r.setAttribute(k, new THREE.BufferAttribute(A, w)); }
  r.setIndex(ix); return r;
}
/** the cell sizes of the two thinner copies: cloth and skin, head and hair */
const THIN = { s: [.021,.036], h: [.0105,.021] };
let thinLeft = 0;
/** copy n (1 or 2) of a shape; made when it is first needed, a few per frame, until then the full one */
function thinned(m, g, n) {
  if (!n || g.index.count < 2400) return g; const l = g._thin || (g._thin = []); if (l[n]) return l[n]; if (thinLeft <= 0) return l[3 - n] || g; thinLeft -= g.index.count;
  l[n] = thinShape(g, THIN[m.isSkinnedMesh ? 's' : 'h'][n - 1]); if (!g._th) { g._th = 1; g.addEventListener('dispose', () => { g._thin?.forEach(q => q.dispose()); g._thin = null; g._th = 0; }); } return l[n];
}
{
  const rigs = [], v = new THREE.Vector3(), eachMesh = (r, f) => r.traverse(m => { if (m.isMesh && m._full !== undefined) f(m); });
  const show = (r, n) => eachMesh(r, m => { m.geometry = thinned(m, m._full, n); });
  /** small things nobody can see from there are left out */
  scene.onBeforeRender = (_, s, c) => {
    if (c !== camera) return; rigs.length = 0; thinLeft = 60000; c.getWorldPosition(v); const ppm = gfx.h / 2 / Math.tan(c.fov * Math.PI / 360);
    for (const t of peopleG.tier) if (t.visible) for (const g of t.children) if (g.visible && g.userData.rig) {
      const d = MX(.1, HY(g.position.x - v.x, g.position.z + t.position.z - v.z,1 + t.position.y - v.y)), k = ppm / d, n = k > 150 ? 0 : k > 78 ? 1 : 2; rigs.push(g); g.userData.far = n;
      g.traverse(m => { if (m.isMesh) { if (m._full === undefined) m._full = m.geometry; if (m._tiny) m.visible = n < 2; } }); show(g, n);
    }
  };
  const um = sun.shadow.updateMatrices; sun.shadow.updateMatrices = function (l) { for (const g of rigs) show(g, g.userData.far ? 2 : 1); return um.call(this, l); };
  scene.onAfterRender = (_, s, c) => { if (c === camera) for (const g of rigs) eachMesh(g, m => { m.geometry = m._full; if (m._tiny) m.visible = true; }); };
}

/* ---------- patterns ----------
   Everything on the cloth is painted by the shader, in metres of an adult, so it fits every size. u.x goes round, u.y up. */
DESIGNS.push('dots', 'pinstripes', 'gingham', 'argyle', 'zigzag', 'snowflakes', 'leaves', 'stars', 'hearts', 'camouflage', 'tie-dye', 'chequers', 'big flowers', 'rainbow', 'tartan', 'leopard', 'colour blocks', 'fade', 'waves', 'cherries', 'planets', 'ducks');
const WEAR_PRN = `
vec2 cell2(vec2 u,out vec2 i){ i=floor(u); return fract(u)-.5; }
vec3 hue3(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
/* how much of the second colour lies at this place; may change both colours */
float prn(float n,vec2 u,inout vec3 C,inout vec3 P,float px){
  vec2 i; float e,r,m=0.;
  if(n<1.5) return smoothstep(-px,px,sin(u.y*82.)*.018-.004)*.95;
  if(n<2.5){ vec2 q=abs(fract(u*26.)-.5); return (smoothstep(.3,.36,q.x)+smoothstep(.3,.36,q.y))*.38; }
  if(n<3.5) return ln(u.x,.012,px);
  if(n<4.5||n>17.5&&n<18.5){ float big=n>5.?1.:0.; vec2 q=u*mix(24.,8.5,big),d; vec2 ce=floor(q); if(big>.5) ce.x+=0.; vec2 o=vec2(h31(vec3(ce,1.)),h31(vec3(ce,2.)))*.5-.25; if(big>.5) o*=.35; d=fract(q)-.5-o; r=length(d); float a=atan(d.y,d.x)+h31(vec3(ce,4.))*6.; float pt=mix(.17,.30,big)+mix(.07,.075,big)*cos(a*5.); e=px*mix(24.,8.5,big); m=smoothstep(pt+e,pt-e,r); if(big>.5){ C=mix(C,vec3(.16,.34,.15),smoothstep(e,-e,abs(length(d-vec2(.30,-.28))-.12)-.05)*step(pt,r)*.85); P*=.72+.5*smoothstep(.05,.3,r); } if(r<mix(.065,.09,big)){ m=1.; P=vec3(.92,.62,.12); } return m; }
  if(n<6.5){ vec2 q=u*30.; q.x+=.5*mod(floor(q.y),2.); e=px*30.; return smoothstep(.25+e,.25-e,length(fract(q)-.5))*(1.-smoothstep(.5,1.4,e)*.6); }
  if(n<7.5) return ln(fract(u.x*44.)-.5,.045,px*44.)*.8;
  if(n<8.5){ vec2 q=step(.5,fract(u*34.)); return (q.x+q.y)*.5; }
  if(n<9.5){ vec2 q=u*vec2(13.,9.); vec2 a=abs(fract(q)-.5); e=px*13.; m=smoothstep(.5+e,.5-e,a.x+a.y+.5-.5); m=smoothstep(.36+e,.36-e,a.x+a.y); float l1=abs(fract(q.x+q.y)-.5); float l2=abs(fract(q.x-q.y)-.5); C=mix(C,mix(C,vec3(1.),.6),max(ln(l1,.018,e),ln(l2,.018,e))); return m*.92; }
  if(n<10.5){ float z=u.y*22.+abs(fract(u.x*11.)-.5)*1.5; e=px*26.; float f=abs(fract(z)-.5); return smoothstep(.25-e,.25+e,f); }
  if(n<11.5){ vec2 q=floor(u*vec2(150.,150.)); float y=mod(q.y,24.),a=abs(mod(q.x,16.)-8.),b=abs(y-8.); m=(y<17.&&(a==b&&a<7.||a==0.&&b<7.||b==0.&&a<7.||a+b==4.))?1.:0.; if(y==18.||y==22.) m=1.; if(y>18.5&&y<21.5) m=mod(q.x+(y==20.?0.:1.),2.); return m*.95; }
  if(n<12.5){ vec2 q=u*15.; q.x+=.5*mod(floor(q.y),2.); vec2 d=cell2(q,i); float a=h31(vec3(i,3.))*6.28; d=mat2(cos(a),-sin(a),sin(a),cos(a))*d; e=px*15.; float w=.14*(1.-sq(d.x/.36)); m=smoothstep(e,-e,abs(d.y)-w)*step(abs(d.x),.36); return m*(1.-.6*ln(d.y,.012,e)); }
  if(n<13.5){ vec2 d=cell2(u*17.+vec2(.5*mod(floor(u.y*17.),2.),0.),i); r=length(d); float a=mod(atan(d.x,d.y)+.2*h31(vec3(i,1.)),1.2566)-.6283; e=px*17.; return smoothstep(e,-e,r*cos(a)+r*abs(sin(a))*.72*1.0-.155-.0*r); }
  if(n<14.5){ vec2 d=cell2(u*18.+vec2(.5*mod(floor(u.y*18.),2.),0.),i)*3.3; d.y+=.12; float a=abs(d.x),h=d.y-sqrt(a)*.72; e=px*60.; return smoothstep(.62+e,.62-e,length(vec2(d.x,h))); }
  if(n<15.5){ float a=vn(vec3(u*16.,1.)),b=vn(vec3(u*19.+7.,4.)); C=mix(C,C*.55,smoothstep(.50,.53,a)); C=mix(C,C*.28+.004,smoothstep(.60,.63,b)); P=mix(C,P,.55); return smoothstep(.64,.67,vn(vec3(u*13.+3.,9.)))*.8; }
  if(n<16.5){ vec2 d=u-vec2(.03,1.2); r=length(d); float a=atan(d.y,d.x); float s=sin(r*62.+a*2.+4.*vn(vec3(u*11.,2.))); C=mix(C,mix(C,vec3(1.),.55),smoothstep(-.6,.3,sin(r*31.+a*2.+1.))); return smoothstep(-.35,.45,s)*.85; }
  if(n<17.5){ vec2 q=floor(u*20.); return mod(q.x+q.y,2.); }
  if(n<19.5){ float k=floor((u.y-1.02)*26.); if(k<0.||k>6.) return 0.; P=hue3(1.-k/8.)*.72+.05; return .95; }
  if(n<20.5){ vec2 q=fract(u*11.); float a=smoothstep(.0,.02,q.x)*step(q.x,.34),b=smoothstep(.0,.02,q.y)*step(q.y,.34); C=mix(C,vec3(.9,.78,.3),max(ln(q.x-.67,.012,px*11.),ln(q.y-.67,.012,px*11.))*.7); float tw=step(.5,fract((u.x+u.y)*210.)); return clamp(a*b+(a+b)*.42*mix(.7,1.,tw),0.,1.); }
  if(n<21.5){ vec2 q=u*24.; float d1=9.; vec2 ic=floor(q); for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){ vec2 c=ic+vec2(float(a),float(b)); vec2 o=c+.2+.6*vec2(h31(vec3(c,1.)),h31(vec3(c,2.))); d1=min(d1,length(q-o)); } float w=.34+.12*(vn(vec3(q*2.,1.))-.5); m=smoothstep(.07,.03,abs(d1-w))*smoothstep(.35,.45,vn(vec3(q*1.4,3.))); C=mix(C,C*.66,step(d1,w)*.8); P=mix(vec3(.03,.018,.012),P,.12); return m; }
  if(n<22.5){ m=step(0.,u.x)*step(1.13,u.y)+step(u.x,0.)*step(u.y,1.02)*step(.8,u.y); if(u.y<.8) m=step(.34,mod(u.x*3.+floor(u.y*4.)*.5,1.)*.5); return m; }
  if(n<23.5) return smoothstep(1.32,u.y>.98?.98:.5,u.y);
  if(n<24.5){ vec2 q=u*vec2(17.,30.); float k=floor(q.y); q.x+=.5*mod(k,2.); vec2 d=vec2(fract(q.x)-.5,fract(q.y)); e=px*20.; r=length(d*vec2(1.,.75)); return ln(r-.46,.045,e)+ln(r-.30,.04,e)+ln(r-.15,.04,e); }
  if(n<25.5){ vec2 d=cell2(u*13.+vec2(.5*mod(floor(u.y*13.),2.),0.),i); e=px*13.; vec2 a=vec2(abs(d.x)-.13,d.y+.13); m=smoothstep(.105+e,.105-e,length(a)); P=mix(vec3(.62,.03,.05),vec3(.95,.6,.55),smoothstep(.03,.01,length(a-vec2(-.03,.035)))); float st=ln(length(vec2(abs(d.x)-.30,d.y+.06))-.29,.013,e)*step(-.05,d.y)*step(abs(d.x),.13)*step(d.y,.2); float lf=smoothstep(e,-e,length((d-vec2(.09,.21))*vec2(1.,2.1))-.10); C=mix(C,vec3(.11,.30,.09),max(st,lf)); return m; }
  if(n<26.5){ vec2 d=cell2(u*12.+vec2(.5*mod(floor(u.y*12.),2.),0.),i); e=px*12.; float h=h31(vec3(i,5.)); r=.13+.09*h; P=mix(P,hue3(h31(vec3(i,8.)))*.55+.25,.7); m=smoothstep(r+e,r-e,length(d)); if(h>.45){ vec2 k=vec2(d.x+d.y*.45,d.y*1.0-d.x*.45); float ri=ln(length(k*vec2(1.,3.4))-r*1.55,.035,e); ri*=1.-m*step(0.,k.y); P=mix(P,vec3(.95,.86,.6),ri); m=max(m,ri); } m=max(m,step(.985,h31(vec3(floor(u*150.),2.)))*.8); return m; }
  { vec2 d=cell2(u*11.+vec2(.5*mod(floor(u.y*11.),2.),0.),i); e=px*11.; if(mod(i.y,2.)>.5) d.x=-d.x; m=smoothstep(e,-e,length((d-vec2(-.04,-.08))*vec2(1.,1.55))-.23); m=max(m,smoothstep(e,-e,length(d-vec2(.13,.13))-.12)); m=max(m,smoothstep(e,-e,abs(d.y+.0-(-d.x-.26)*.8)-.05)*step(d.x,-.18)*step(-.34,d.x)); P=vec3(.95,.72,.13); float bk=smoothstep(e,-e,length((d-vec2(.27,.11))*vec2(1.,2.2))-.085); if(bk>.5){ P=vec3(.92,.35,.05); m=1.; } if(length(d-vec2(.16,.16))<.022){ P=vec3(.02); m=1.; } return m; }
}`;
/** patterns on trousers and skirts; tops are done where they always were */
const WEAR_PRINT = `if(ds>.5&&(g>20.&&g<30.||g>59.)){ float bw=g==23.||g==27.||g>59.?1.:0.; vec2 uv=vec2(bw>.5?an*.19:atan(ax-.092*t,p.z)*.085/t*sx+sx*.3,p.y/t); vec3 P=uC2; float mk=0.; if(ds<1.5&&bw<.5&&g<59.) mk=ln(uv.x*sx-.3-.1335,.016,px)+ln(uv.x*sx-.3-.098,.005,px); else if(ds>2.5&&ds<3.5) mk=bw>.5?smoothstep(px,-px,abs(y-(g==23.?.66:.62))-.018):ln(uv.x*sx-.3-.1335,.020,px); else if(ds>4.5&&ds<5.5) mk=step(0.,p.x); else mk=prn(ds,uv,C,P,px/t); C=mix(C,P,clamp(mk,0.,1.)); }`;

/* ---------- clothes ----------
   One line per garment. o = how far it stands off, loose = how straight it falls, sl = sleeve (1 = to the wrist), so = width of the sleeve,
   hem, nk/nd = neckline, id = kind of cloth in the shader, n = which cut it paints; cone = [from, to, radius there, radius here, waves, their number, depth];
   p = price, s = styles it belongs to, a = ages it is made for (b little ones, c children, t teens, g grown-ups), f = 1 she,2 he,0 both */
const TOPS2 = {
  sweater: { id: 2, n: 1, o: .017, loose: .65, sl: 1, so: .011, hem: .9, nk: .07, p: 60, s: 'cosy', a: 'bctg' },
  'cable knit': { id: 2, n: 1, x: 1, o: .019, loose: .6, sl: 1, so: .012, hem: .9, nk: .068, p: 120, s: 'cosy', a: 'ctg' },
  cardigan: { id: 13, n: 2, o: .017, loose: .6, sl: 1, so: .009, hem: .885, nk: .07, open: [1.2,.34,.012,.1], under: 1, p: 90, s: 'cosy plain', a: 'bctg' },
  blazer: { id: 4, o: .015, loose: .45, sl: 1, so: .006, hem: .83, nk: .074, open: [1.13,.3], under: 1, uy: 1.05, p: 180, s: 'smart', a: 'ctg' },
  tuxedo: { id: 4, n: 4, o: .015, loose: .45, sl: 1, so: .006, hem: .83, nk: .074, open: [1.09,.27], under: 31, uy: 1.03, col: 'suit', p: 420, s: 'smart', a: 'ctg', occ: 'formal' },
  waistcoat: { id: 6, n: 32, o: .0145, loose: .4, sl: 1, so: .009, hem: .86, nk: .06, nd: .012, col: 'shirt', colc: 'topc2', p: 110, s: 'smart', a: 'ctg' },
  bomber: { id: 12, n: 5, x: 1, o: .021, loose: .8, sl: 1, so: .014, hem: .925, nk: .066, nd: .008, col: 'stand', p: 140, s: 'sporty', a: 'bctg', coat: 1 },
  'leather jacket': { id: 14, n: 6, o: .018, loose: .5, sl: 1, so: .008, hem: .92, nk: .066, nd: .008, open: [1.18,.42], under: 1, uy: 1.1, col: 'lapel', p: 320, s: 'dark', a: 'tg', coat: 1 },
  raincoat: { id: 14, n: 7, o: .024, loose: .8, sl: 1, so: .016, hem: .64, nk: .068, hood: 1, cone: [1.0,.62,.128,.2,.004,5,.82,1.0], p: 95, s: 'cosy colourful', a: 'bctg', coat: 1 },
  'trench coat': { id: 12, n: 8, o: .021, loose: .5, sl: 1, so: .011, hem: .56, nk: .066, nd: .008, cone: [1.02,.55,.116,.205,.006,7,.82,1.02], col: 'lapel', p: 280, s: 'smart', a: 'tg', coat: 1 },
  'duffle coat': { id: 12, n: 8, x: 1, o: .024, loose: .9, sl: 1, so: .015, hem: .62, nk: .068, hood: 1, cone: [1.0,.6,.135,.19,0,5,.84,1.0], p: 210, s: 'cosy', a: 'bctg', coat: 1 },
  'puffer jacket': { id: 14, n: 9, o: .024, loose: .8, sl: 1, so: .018, hem: .885, nk: .062, nd: .006, quilt: [.0065,62], col: 'puff', p: 190, s: 'sporty', a: 'bctg', coat: 1 },
  'long coat': { id: 12, n: 8, x: 2, o: .022, loose: .5, sl: 1, so: .010, hem: .46, nk: .066, nd: .008, open: [1.16,.36], under: 10, uy: 1.1, cone: [1.02,.45,.115,.2,.004,5,.84,1.02], col: 'lapel', p: 360, s: 'smart dark', a: 'tg', coat: 1 },
  'lab coat': { id: 12, n: 10, o: .02, loose: .6, sl: 1, so: .010, hem: .56, nk: .068, open: [1.12,.3,.012,.22], under: 6, uy: .88, cone: [1.02,.55,.116,.185,.004,5,.84,1.02], col: 'lapel', p: 130, s: 'odd', a: 'ctg' },
  'chef jacket': { id: 12, n: 11, o: .016, loose: .55, sl: 1, so: .009, hem: .85, nk: .062, nd: .01, col: 'stand', p: 120, s: 'plain', a: 'ctg' },
  scrubs: { id: 12, n: 12, o: .014, loose: .7, sl: .4, so: .016, hem: .86, nk: .07, open: [1.33,.55], p: 60, s: 'plain', a: 'ctg' },
  'uniform shirt': { id: 6, n: 13, o: .0125, loose: .45, sl: 1, so: .008, hem: .845, nk: .06, nd: .012, col: 'shirt', p: 110, s: 'plain', a: 'tg' },
  'safety top': { id: 12, n: 14, o: .017, loose: .7, sl: 1, so: .010, hem: .88, nk: .07, p: 70, s: 'odd', a: 'tg' },
  'football shirt': { id: 1, n: 15, o: .0135, loose: .75, sl: .4, so: .016, hem: .88, nk: .072, p: 55, s: 'sporty', a: 'bctg' },
  'track top': { id: 12, n: 5, x: 2, o: .016, loose: .6, sl: 1, so: .010, hem: .905, nk: .064, nd: .008, col: 'stand', p: 75, s: 'sporty', a: 'bctg' },
  'sports top': { id: 7, n: 16, o: .0075, loose: .1, hem: 1.04, nk: .088, nd: -.018, hole: .066, p: 40, s: 'sporty', a: 'tg', f: 1 },
  'rash vest': { id: 12, n: 25, o: .0055, loose: .1, sl: .5, so: .002, hem: .905, nk: .064, p: 50, s: 'sporty', a: 'bctg' },
  blouse: { id: 12, n: 17, o: .0135, loose: .6, sl: 1, so: .006, puff: .016, hem: .9, nk: .062, nd: .008, col: 'round', colc: 'topc2', p: 85, s: 'romantic', a: 'ctg', f: 1 },
  'off-shoulder top': { id: 12, n: 18, o: .011, loose: .35, sl: .42, so: .016, hem: .92, nk: .142, nd: -.045, p: 70, s: 'romantic', a: 'tg', f: 1 },
  'crop top': { id: 12, n: 0, o: .0125, loose: .35, sl: .3, so: .012, hem: 1.02, nk: .086, nd: -.008, p: 45, s: 'colourful', a: 'tg', f: 1 },
  camisole: { id: 14, n: 19, o: .010, loose: .35, hem: .92, nk: .106, nd: -.036, hole: .076, p: 55, s: 'romantic', a: 'tg', f: 1 },
  tunic: { id: 12, n: 20, o: .0135, loose: .8, sl: 1, so: .010, hem: .66, nk: .07, open: [1.3,.3], cone: [1.0,.64,.118,.185,.006,7,.82,1.0], p: 95, s: 'plain colourful', a: 'bctg' },
  smock: { id: 12, n: 21, o: .019, loose: 1, sl: 1, so: .018, hem: .74, nk: .07, cone: [1.12,.72,.118,.19,.010,9,.84,1.12], p: 65, s: 'odd', a: 'bctg' },
  bathrobe: { id: 12, n: 22, o: .021, loose: .5, sl: .94, so: .017, hem: .36, nk: .062, open: [1.14,.30], cone: [1.02,.35,.112,.2,.006,5,.84,1.02], col: 'shawl', p: 70, s: 'cosy', a: 'bctg', bare: 1 },
  'pyjama top': { id: 6, n: 23, o: .0145, loose: .8, sl: 1, so: .012, hem: .86, nk: .066, nd: .004, open: [1.3,.4], col: 'shirt', colc: 'topc', p: 45, s: 'cosy', a: 'bctg' },
  'tie-front shirt': { id: 6, n: 24, o: .0125, loose: .45, sl: .36, so: .010, hem: .985, nk: .06, nd: .012, col: 'shirt', p: 60, s: 'colourful', a: 'tg', f: 1 },
  // one piece with legs
  dungarees: { id: 24, n: 30, o: .015, loose: .5, sl: .31, so: .011, nk: .078, hem: .9, legs: [.018,.095,.008,.012], p: 95, s: 'colourful cosy', a: 'bctg', one: 1 },
  overall: { id: 12, n: 31, o: .017, loose: .7, sl: 1, so: .011, nk: .062, nd: .01, hem: .9, legs: [.02,.095,.008,.014], col: 'shirt', p: 90, s: 'odd', a: 'bctg', one: 1 },
  jumpsuit: { id: 14, n: 33, o: .010, loose: .2, nk: .092, nd: -.02, hole: .062, hem: .9, legs: [.016,.10,.034,.007], p: 160, s: 'smart', a: 'tg', f: 1, one: 1 },
  'sleep suit': { id: 13, n: 34, o: .018, loose: .8, sl: 1, so: .013, hem: .9, hood: 1, nk: .064, legs: [.023,.075,.004,.016], p: 65, s: 'cosy odd', a: 'bctg', one: 1 },
  wetsuit: { id: 14, n: 25, x: 1, o: .0055, loose: 0, sl: 1, so: .001, nk: .058, nd: .01, hem: .9, legs: [.0055,.11,0,.005], p: 150, s: 'sporty', a: 'ctg', one: 1 },
  // dresses
  'shift dress': { id: 15, n: 40, o: .011, loose: .5, hem: .54, nk: .078, hole: .058, cone: [.98,.54,.118,.165,.002,5,.8,.98], p: 90, s: 'plain colourful', a: 'ctg', f: 1, one: 1 },
  'shirt dress': { id: 15, n: 41, o: .012, loose: .3, sl: .36, so: .010, hem: .5, nk: .06, nd: .012, cone: [1.05,.5,.1,.215,.010,9,.84,1.055], col: 'shirt', p: 110, s: 'plain smart', a: 'ctg', f: 1, one: 1 },
  'wrap dress': { id: 15, n: 42, o: .009, loose: .1, sl: .62, so: .006, hem: .47, nk: .07, open: [1.235,.40], cone: [1.05,.47,.1,.23,.014,7,.84,1.055], p: 130, s: 'smart romantic', a: 'tg', f: 1, one: 1 },
  'knit dress': { id: 13, n: 43, o: .014, loose: .35, sl: 1, so: .006, roll: 1, hem: .56, cone: [.98,.56,.112,.152,0,5,.84,.98], p: 120, s: 'cosy', a: 'ctg', f: 1, one: 1 },
  pinafore: { id: 15, n: 44, o: .0135, loose: .3, sl: 1, so: .006, hem: .56, nk: .07, cone: [1.04,.56,.104,.23,.012,8,.86,1.045], p: 80, s: 'colourful', a: 'bctg', f: 1, one: 1 },
  'party dress': { id: 15, n: 45, o: .008, loose: 0, sl: .2, so: .02, hem: .5, nk: .084, nd: -.004, cone: [1.05,.66,.1,.285,.02,13,.9,1.055], p: 140, s: 'romantic colourful', a: 'bc', f: 1, one: 1, occ: 'formal' },
  'cocktail dress': { id: 14, n: 46, o: .0075, loose: 0, hem: .56, nk: .112, nd: -.042, hole: .074, cone: [.95,.6,.11,.2,.014,8,.84,.96], p: 210, s: 'smart dark', a: 'tg', f: 1, one: 1 },
  'long dress': { id: 15, n: 47, o: .009, loose: 0, sl: .2, so: .010, hem: .13, nk: .088, nd: -.01, cone: [1.05,.2,.1,.25,.012,8,.86,1.055], gown: 1, p: 150, s: 'romantic', a: 'bctg', f: 1, one: 1 },
  'evening gown': { id: 14, n: 48, o: .007, loose: 0, hem: .085, nk: .12, nd: -.05, hole: .08, cone: [.92,.12,.124,.27,.012,8,.86,.94], gown: 1, p: 480, s: 'smart romantic', a: 'tg', f: 1, one: 1, occ: 'formal' },
  'wedding dress': { id: 14, n: 49, o: .0075, loose: 0, sl: 1, so: .002, hem: .075, nk: .1, nd: -.03, cone: [1.02,.2,.108,.335,.016,11,.92,1.03], gown: 1, p: 900, s: 'romantic', a: 'g', f: 1, one: 1, occ: 'formal' },
  nightdress: { id: 15, n: 50, o: .012, loose: .6, sl: .3, so: .018, hem: .36, nk: .088, nd: -.008, cone: [1.22,.36,.128,.205,.010,9,.84,1.2], p: 50, s: 'cosy romantic', a: 'bctg', f: 1, one: 1 },
  'ballet dress': { id: 14, n: 51, o: .005, loose: 0, hem: .8, nk: .1, nd: -.034, hole: .072, cone: [1.0,.9,.10,.3,.016,15,.95,1.0], thin: 1, p: 75, s: 'odd romantic', a: 'bctg', f: 1, one: 1 },
  towel: { id: 13, n: 52, o: .018, loose: .7, hem: .62, cutTop: 1.255, cone: [1.0,.62,.13,.165,0,3,.84,1.0], p: 0, a: 'bctg', one: 1, bare: 1, hid: 1 },
  none: { hid: 1, a: 'bctg', p: 0 },
};
const BOTTOMS2 = {
  chinos: { id: 21, n: 60, legs: [.0125,.095,.007], p: 60, s: 'plain smart', a: 'bctg' },
  'suit trousers': { id: 21, n: 61, legs: [.014,.09,.013], p: 110, s: 'smart', a: 'ctg' },
  'wide trousers': { id: 21, n: 62, legs: [.026,.09,.034,.008], p: 80, s: 'romantic plain', a: 'ctg' },
  'flared jeans': { id: 24, n: 0, legs: [.008,.09,.042], p: 75, s: 'odd colourful', a: 'ctg' },
  'slim jeans': { id: 24, n: 0, legs: [.006,.105,.002], p: 65, s: 'dark plain', a: 'ctg' },
  'cargo trousers': { id: 22, n: 63, legs: [.022,.095,.010,.009], p: 85, s: 'sporty odd', a: 'bctg' },
  'three-quarter trousers': { id: 22, n: 64, legs: [.014,.27,.003], p: 50, s: 'plain sporty', a: 'bctg' },
  corduroys: { id: 21, n: 65, legs: [.015,.095,.010], p: 70, s: 'cosy', a: 'bctg' },
  'leather trousers': { id: 26, n: 66, legs: [.006,.1,0], p: 240, s: 'dark', a: 'tg' },
  'cycling shorts': { id: 26, n: 67, legs: [.0045,.565,0,.0045], p: 35, s: 'sporty', a: 'ctg' },
  'football shorts': { id: 22, n: 68, legs: [.027,.6,.006,.011], p: 35, s: 'sporty', a: 'bctg' },
  boxers: { id: 22, n: 69, legs: [.016,.7,0,.006], p: 20, s: 'odd', a: 'bctg', hid: 1 },
  'pyjama trousers': { id: 25, n: 70, legs: [.021,.09,.010,.011], p: 40, s: 'cosy', a: 'bctg' },
  'mini skirt': { id: 27, n: 71, skirt: [.93,.7,.128,.172,.002,5,.84], hem: .69, p: 45, s: 'colourful', a: 'tg', f: 1 },
  'pleated skirt': { id: 23, n: 72, skirt: [.92,.6,.124,.215,.0085,26,.87], hem: .59, p: 70, s: 'smart', a: 'bctg', f: 1 },
  kilt: { id: 23, n: 73, skirt: [.92,.56,.128,.2,.007,30,.87], hem: .54, p: 130, s: 'odd', a: 'ctg' },
  'long skirt': { id: 23, n: 74, skirt: [.92,.18,.122,.24,.012,9,.87], hem: .15, gown: 1, p: 75, s: 'romantic', a: 'bctg', f: 1 },
  'tulle skirt': { id: 23, n: 75, skirt: [.94,.74,.12,.285,.018,17,.94], hem: .64, p: 90, s: 'romantic odd', a: 'bct', f: 1 },
  'button skirt': { id: 24, n: 76, skirt: [.93,.58,.126,.195,.003,5,.85], hem: .56, p: 60, s: 'plain', a: 'ctg', f: 1 },
};
/** what everybody has always had in the wardrobe; costs nothing */
const BASIC = { top: TOPS.slice(), bottom: BOTTOMS.slice() }, STYLED = { tee: 'plain', 'long sleeve': 'plain', hoodie: 'sporty cosy', suit: 'smart', dress: 'romantic', shirt: 'plain smart', polo: 'sporty plain', tank: 'sporty', jacket: 'dark plain', turtleneck: 'dark smart', sundress: 'colourful romantic', trousers: 'plain', shorts: 'sporty', skirt: 'romantic', jeans: 'plain', joggers: 'sporty cosy', leggings: 'sporty', 'pencil skirt': 'smart' };
for (const k in TOPS2) { const c = TOPS2[k]; if (k !== 'none') TOPS.push(k); if (c.one) ONEPIECE[k] = 1; if (c.id === undefined) continue; GID[k] = c.id; } for (const k in BOTTOMS2) { BOTTOMS.push(k); GID[k] = BOTTOMS2[k].id; }
SHOES.push('barefoot', 'ballerinas', 'heels', 'sandals', 'flip-flops', 'slippers', 'wellies', 'high-tops', 'brogues');
CLOTH.push('#1f2f4f', '#7a2234', '#6f7440', '#d8c3a0', '#a8d8c4', '#b9a6d8', '#d39a2d', '#b8613c', '#b9d9ec', '#efe2bd', '#565d66', '#27523f', '#7a4a2c', '#f08fa0', '#101113');
/** a folded or standing collar: a thin band round the neck, open at the front */
const collarBand = (P, r0, r1, yT, yB, gap, th, tilt = .2, vee = 1) => { const { q, t } = P; return (x, y, z) => { const zz = z + .008 * t, u = clamp((y + zz * tilt - yB * q) / ((yT - yB) * q),0,1), R1 = lerp(r1, r0, u) * t, r = HY(x, zz / 1.04); let d = AB(r - R1) * .82 - th * t; d = smax(d, y + zz * tilt - yT * q,.003); d = smax(d, yB * q - y - zz * tilt - .175 * vee * MX(0, zz) * Math.exp(-(((AB(x) - .035 * t) / (.022 * t)) ** 2)),.003); return smax(d,-MX(AB(x) - gap * t - (1 - u) * .022 * t * (vee ? 1 : .2),-zz),.003); }; };
const COLLARS = {
  shirt: P => collarBand(P, P.nr + .0095, P.nr + .0295,1.464,1.411,.006,.0042), suit: P => collarBand(P, P.nr + .0095, P.nr + .0255,1.467,1.418,.003,.0042), stand: P => collarBand(P, P.nr + .013, P.nr + .019,1.462,1.398,.008,.0046,.24,0),
  round: P => collarBand(P, P.nr + .010, P.nr + .037,1.455,1.412,.004,.0042,.22,-1.2), lapel: P => collarBand(P, P.nr + .016, P.nr + .046,1.466,1.396,.016,.0055), shawl: P => collarBand(P, P.nr + .02, P.nr + .044,1.458,1.386,.03,.009,.28,0), puff: P => collarBand(P, P.nr + .02, P.nr + .027,1.468,1.392,.012,.011,.26,0),
};
/** how wide a skirt has to be at this height to clear both thighs */
const thighR = (P, y) => { const { q, t, w } = P, u = clamp((P.hip - y) / (P.hip - P.knee),0,1), k = sstep(1.0,.9, y / q) * sstep(.42,.5, y / q); return .92 * k * (.088 * w / t + (.0505 + (P.f ? .0385 : .034) * (1 - u) ** .85) * (1 + .1 * P.bu) + .012); };
/** a garment of the list as a distance function */
function sewTop(P, F, c, k) {
  const { q, t, f } = P, full = P.a + P.fo, sA = SN(APOSE), cA = CS(APOSE), along = (x, y) => (AB(x) - P.shx) * sA + (P.shy - y) * cA, L1 = c.loose ?? .5, T1 = F.torsoOf(f && !c.cone ? L1 * .6 : L1), o = c.o, so = c.so || 0, sl = c.sl ? c.sl * full - (c.sl > .9 ? .011 : 0) : 0, hr = c.k || .03, dress = c.one && c.cone, hem = c.hem, nk = c.nk, nd = c.nd || 0;
  const [sy0, sy1, r0, r1, wav, wn, dep, ytop] = c.cone || [], old = MX(0, P.bu) * .010 + P.pr * .03, lg = c.legs, legO = lg && ((x, y, z) => F.leg(x, y, z) - (.006 + (lg[0] - .006) * sstep(.88 * q,.72 * q, y) + lg[2] * sstep(.5 * q,.12 * q, y)) * t);
  return (x, y, z) => {
    let d = T1(x, y, z) - (o + (dress ? .006 : 0) * sstep(1.3 * q,1.37 * q, y)) * t; if (c.quilt) d -= c.quilt[0] * t * (AB(SN(y / q * c.quilt[1])) - .3) * sstep(1.4 * q,1.34 * q, y);
    if (y < 1.0 * q && !lg) d = smin(d, F.leg(x, y, z) + (c.cone ? .11 * sstep(.8 * q,.62 * q, y) : 0) * t - (o + .002) * t,.05 * t);
    if (lg && y < 1.1 * q) { d = smin(d, legO(x, y, z),.03 * t); d = smax(d, lg[1] * q - y,.006); }
    if (c.cone && y < ytop * q + .06) { const s = sstep(sy0 * q, sy1 * q, y), r = r0 + (r1 - r0) * s + old * (1 - s * .6), R1 = (c.thin ? r : smax(r, thighR(P, y),.04)) * t + wav * t * s * SN(Math.atan2(x, z) * wn + Math.PI / 2); const cn = (HY(x * .92, z / dep) - R1) * .75; d = smin(d, MX(cn, y - ytop * q),.03 * t); }
    if (sl) { const al = along(x, y), e = c.quilt ? c.quilt[0] * t * (AB(SN(al / q * c.quilt[1])) - .3) : 0, pf = c.puff ? c.puff * sstep(.3,.82, al / full) * sstep(1.0,.93, al / full) : 0; d = smin(d, smax(F.arm(x, y, z) - (o * .8 + (so + pf) * sstep(.02 * q,.12 * q, al)) * t - e, al - sl,.006), hr * t); }
    if (c.roll) d = smin(d, smax(F.neck(x, y, z) - .010 * t, y - 1.474 * q,.008),.02 * t);
    if (!lg) d = smax(d, hem * q - y,.006); if (c.cutTop) d = smax(d, y - (c.cutTop - .012 * CS(MN(1, AB(x) / (.09 * t)) * 3.1)) * q,.006);
    if (c.hood) { d = smin(d, sdE(x, y - 1.425 * q, z + .085 * t,.1 * t,.05 * t,.055 * t),.035 * t); d = smin(d, HY(HY(x, z + .006) - .082 * t, y - 1.42 * q + z * .35) - .02 * t,.025 * t); d = smax(d,-sdE(x, y - 1.49 * q, z - .012, (nk || .066) * t,.085 * t,.068 * t),.01); }
    else if (nk) d = smax(d,-sdE(x, y - (1.47 + nd) * q, z - .02, nk * t,.075 * t, nk * 1.05 * t),.008);
    if (c.hole) d = smax(d,-sdE(AB(x) - P.shx - .012 * t, y - P.shy + .02 * q, z, c.hole * t,.085 * t,.12 * t),.008);
    if (c.open) { const [v0, sp, g, sp2 = 0] = c.open, ax = AB(x); const v = g === undefined ? MX(ax - MX(0, y - v0 * q) * sp, v0 * q - y) : ax - g * t - MX(0, y - v0 * q) * sp - MX(0,.98 * q - y) * sp2; d = smax(d,-MX(v,.02 - z),.005); }
    return d;
  };
}
{
  const was = clothFns, ct = (c, P) => { const full = P.a + P.fo; return [c.n || 0, c.hem || 0, c.sl ? c.sl * full : 0, c.x || 0, c.nk || 0]; };
  clothFns = (P, F, top, bottom) => {
    const c = TOPS2[top], b = BOTTOMS2[bottom], K = was(P, F, c ? null : top, b ? null : bottom), { q, t } = P;
    if (c && top !== 'none') {
      const T1 = F.torsoOf(.3); Object.assign(K, { top: sewTop(P, F, c, top), dress: !!(c.one && c.cone), id: c.id, ct: ct(c, P), nk: c.nk || .07, nd: (c.nd || 0) * q, y0: c.legs ? .05 : c.hem - .06, wd: c.cone ? c.gown ? .1 : .05 : c.quilt ? .02 : 0, skin: c.legs ? '' : c.cone ? c.gown || c.hem < .5 ? 'gown' : 'flap' : '', over: c.hood ? 1 : c.coat ? 2 : 0, colc: c.colc, cut: c, fine: c.coat || c.bare ? 1.14 : c.cone ? 1.0 : .88 });
      K.collar = c.col ? COLLARS[c.col](P) : null; if (c.one) K.bottom = null; if (c.under) { K.under = c.under; K.sy = (c.uy || c.hem) - .02; const uy = c.uy ?? c.hem + .015; K.shirt = (x, y, z) => { const d = MX(T1(x, y, z) - .008 * t, uy * q - y,.008 - z, AB(x) - .1 * t); return smax(d,-sdE(x, y - 1.485 * q, z - .012, (P.nr + (c.under === 1 ? .012 : .004)) * t,.06 * t, (P.nr + (c.under === 1 ? .018 : .008)) * t),.005); }; }
    }
    if (b && !(c && c.one)) {
      const T1 = F.torsoOf(0); K.bid = b.id; K.bct = ct(b, P);
      if (b.legs) { const [o, cut, fl, st = .0065] = b.legs; K.skirt = false; K.bottom = (x, y, z) => { let d = F.leg(x, y, z) - (.006 + (o - .006) * sstep(.88 * q,.72 * q, y) + fl * sstep(.5 * q,.12 * q, y)) * t; if (y > .7 * q) d = smin(d, T1(x, y, z) - st * t,.03 * t); d = smax(d, y - 1.0 * q,.006); return smax(d, cut * q - y,.006); }; }
      else { const [y0, y1, r0, r1, wav, n, dep] = b.skirt, big = MX(0, P.bu) * .01; K.skirt = true; K.bskin = b.gown ? 'gown' : 'skirt'; K.bw = MX(.27, r1 + wav + .03); K.bz = r1 > .25 ? .06 : 0; K.bottom = (x, y, z) => { const s = sstep(y0 * q, y1 * q, y), a = Math.atan2(x, z) * n + Math.PI / 2, wv = n > 20 ? AB((a / Math.PI % 2 + 2) % 2 - 1) * 2 - 1 : SN(a), r = r0 + (r1 - r0) * s + big * (1 - s * .6), R1 = smax(r, thighR(P, y),.03) * t + wav * t * MX(.25, s) * wv; let d = MX((HY(x * .92, z / dep) - R1) * .75, y - y0 * q); if (y > .7 * q) d = smin(d, smin(T1(x, y, z), F.leg(x, y, z) + .11 * t * sstep(.78 * q,.6 * q, y),.03 * t) - .0065 * t,.045 * t); return smax(smax(d, y - 1.0 * q,.006), b.hem * q - y,.006); }; }
    }
    if (bottom === 'none') K.bottom = null;
    if (top === 'none') { K.top = null; K.cut = c; } return K;
  };
  // long skirts follow the knee as well, and a sleeve that hangs beside a skirt stays with the arm
  const sk = skin; skin = (g, P, mode) => {
    if (mode !== 'gown' && mode !== 'flap') return sk(g, P, mode); sk(g, P, ''); const A = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, { q, t } = P;
    for (let i = 0, n = A.length / 3; i < n; i++) {
      const x = A[i * 3], y = A[i * 3 + 1]; if (y >= 1.0 * q || y > .82 * q && AB(x) > (P.shx + (P.shy - y) * Math.tan(APOSE) + .08 * t) / 2 + .012 * t) continue;
      const o = i * 4, s = sstep(1.0 * q,.8 * q, y), w = mode === 'gown' ? .09 + .05 * sstep(.6 * q,.2 * q, y) : .09, l = sstep(-w * P.w, w * P.w, x), k = mode === 'gown' ? sstep(.56 * q,.42 * q, y) * .9 : 0;
      if (y > .8 * q || !k) { si[o] = BI.root; sw[o] = 1 - s; si[o + 1] = BI.legL; sw[o + 1] = s * l; si[o + 2] = BI.legR; sw[o + 2] = s * (1 - l); si[o + 3] = 0; sw[o + 3] = 0; } else { si[o] = BI.legL; sw[o] = l * (1 - k); si[o + 1] = BI.shinL; sw[o + 1] = l * k; si[o + 2] = BI.legR; sw[o + 2] = (1 - l) * (1 - k); si[o + 3] = BI.shinR; sw[o + 3] = (1 - l) * k; }
    }
    return g;
  };
}
/** do the trousers cover the ankles? */
const longLegs = (T, one) => one ? !!TOPS2[T.top]?.legs : !/skirt|shorts|kilt|quarter|boxers|none/.test(T.bottom);

/* ---------- shoes ---------- */
const SHOE2 = {}, shoeMat = (P, c, k, c2 = '#efe9dc') => wearMat(P, c,41, k, c2,0,0, [.094 * P.w, P.ank]);
{
  const F3 = shoeF(3), mesh = (k, f, top = .06, h = .0066) => geo('footwear' + k, () => meshSDF(f, [-.075,-.1,-.105], [.075, top,.175], h));
  /** a flat sole under a bare foot */
  const sole = (x, y, z, o, up, dn = .086) => smax(smax(F3(x, y, z) - o,-dn - y,.003), y + up,.003);
  const heelY = z => -.086 + .027 * sstep(.05,-.045, z);
  const open = (k, f, top) => ({ feet, add, P, smk, shc }) => { add(feet('bare', shoeGeo(3,0)), smk); add(feet('open', mesh(k, f, top)), shoeMat(P, shc, k)); };
  SHOE2[4] = open(4, (x, y, z) => smax(smax(F3(x, y, z) - .0042,-.086 - y,.003), y + .050 - .016 * sstep(.0,-.05, z) - .010 * sstep(.075,.115, z),.004));
  SHOE2[5] = ({ feet, add, P, smk, shc }) => {
    add(feet('bare', geo('heelfoot', () => meshSDF((x, y, z) => smax(smax(F3(x, y, z), heelY(z) + .003 - y,.005), y - .04,.005), [-.07,-.1,-.1], [.07,.07,.17],.0068))), smk);
    add(feet('open', mesh(5, (x, y, z) => { let d = smax(smax(F3(x, y, z) - .0042, heelY(z) - y,.003), y + .046 - .016 * sstep(.0,-.05, z) - .004 * sstep(.075,.115, z),.004); return smin(d, sdC(x, y, z,0,-.066,-.052,0,-.08,-.054,.013,.0085),.006); })), shoeMat(P, shc,5));
  };
  SHOE2[6] = open(6, (x, y, z) => { const s = F3(x, y, z); let d = sole(x, y, z,.005,.070); const st = MN(AB(z - .072) - .010, AB(z - .028) - .007, MX(AB(y + .008 + z * .15) - .006, z - .03)); return smin(d, MX(s - .0045,-s - .004, st,-.075 - y),.003); });
  SHOE2[7] = open(7, (x, y, z) => { const s = F3(x, y, z), d = sole(x, y, z,.006,.071), v = AB(AB(x) - .034 * sstep(.085,.02, z)) - .0045; return smin(d, MX(s - .005,-s - .004, v,-.02 - z + .0, z - .09,-.078 - y),.003); });
  SHOE2[8] = ({ feet, add, P, smk, shc }) => { add(feet('bare', shoeGeo(3,0)), smk); const f = shoeF(0); add(feet('open', mesh(8, (x, y, z) => { let d = smax(smax(f(x, y, z) - .009,-.086 - y,.005), y + .035 - .05 * sstep(.0,.05, z),.008); d = smax(d, MN(-.012 - z,-.066 - y + .0) , .004); d = smin(sole(x, y, z,.010,.068), MX(d, z < -.012 ? y + .068 : -1),.004); const ax = AB(x); return smin(d, sdC(ax, y, z,.016,-.02,.085,.026,.038,.072,.0095,.0075),.006); }, .06)), shoeMat(P, shc,8, '#f7f3ea')); const e = geo('slipface', () => joinRigid([[.013,-.034,.134,.0048], [-.013,-.034,.134,.0048], [0,-.047,.142,.0058]].map(([x, y, z, r]) => [new THREE.SphereGeometry(r,8,6), new THREE.Matrix4().makeTranslation(x, y, z),0]))); add(feet('face', e), softMat('#2a2126',.4))._tiny = 1; };
  const welly = low => (x, y, z) => { const f = shoeF(2)(x, y, z); return smax(smin(f - .003, low ? 9 : sdC(x, y, z,0,.19,-.02,0,-.03,-.012,.062,.05),.02), MX(y - (low ? .03 : .175),-.086 - y),.006); };
  SHOE2[9] = ({ feet, add, P, shc, l }) => { const low = longLegs(l, isDress(l)) ? 1 : 0; add(feet('shoe', geo('welly' + low, () => { const g = low ? null : (x, y, z) => -sdC(x, y, z,0,.3,-.02,0,.08,-.018,.057,.05); const w = welly(low); return meshSDF((x, y, z) => g ? smax(w(x, y, z), g(x, y, z),.003) : w(x, y, z), [-.08,-.1,-.1], [.08, low ? .06 : .21,.17],.0072); })), shoeMat(P, shc,9)); };
  SHOE2[10] = ({ feet, add, P, shc }) => { const f = shoeF(0); add(feet('shoe', mesh(10, (x, y, z) => { let d = smin(f(x, y, z), sdC(x, y, z,0,.07,-.014,0,-.03,-.012,.045,.042),.015); d = smax(smax(d,-.07 - y,.005), y - .052 + z * .2,.005); return smax(d,-sdC(x, y, z,0,.1,-.016,0,.02,-.012,.039,.034),.004); }, .09)), wearMat(P, shc,40,0, '#efe9dc',0,0, [.094 * P.w, P.ank])); add(feet('sole', soleGeo(0)), softMat('#efe9dc',.75)); };
  SHOE2[11] = ({ feet, add, P, shc }) => { add(feet('shoe', shoeGeo(1,0)), shoeMat(P, shc,11)); add(feet('sole', soleGeo(1)), softMat('#2a211c',.5)); };
}

/* ---------- what the cuts paint ----------
   x = number of the cut (n in the lists above), uCt = hem, sleeve, extra, width of the neckline. */
const WEAR_CUT = `if(uNk.z>.5||g>40.5){ float x=uNk.z,hy=uCt.x,sl=uCt.y,ex=uCt.z; bool top=g<20.||g==24.&&x>29.; float zp=0.;
  float arm2=top?arm:0.; vec3 W=vec3(.93,.91,.86);
  if(g>10.5&&g<16.&&sl>.0&&x!=22.) cuff=ln(al-sl+.026*q,.0010,px)*arm;
  if(g>10.5&&g<16.&&hy>0.&&x<30.) hem=ln((y-hy-.022)*q,.0010,px)*(1.-arm);
  if(x<2.5&&x>.5){ float kx=mix(an*.13,p.z*.9,arm),ky=mix(p.y,al,arm);
    if(x>1.5||ex<.5){ float k2=abs(sin(kx*300.+sin(ky*205.)*.9)); C*=.93+.12*k2*near; H+=k2*.0013*near; }
    else { float c1=fract(kx*13.+.5)-.5,on=smoothstep(.27,.23,abs(c1)); float w1=sin(ky*150.),tw1=smoothstep(.10,.02,abs(c1-.10*w1)),tw2=smoothstep(.10,.02,abs(c1+.10*w1)); float cb=max(tw1,tw2)*on; H+=cb*.0042-ln(abs(c1)-.25,.012,px*13.)*.002; C*=.86+.17*cb*on+.08*(1.-on)*abs(sin(kx*640.)); }
    if(x>1.5){ rib=max(step(y,hy+.045),step(full-.05*q,al)*arm); if(fr){ float eg=ax-.012*t-max(0.,y-1.2)*q*.34; rib=max(rib,smoothstep(.022*t,.020*t,eg)*(1.-arm)); float by=mod((y-.93)*q,.062*q)-.031*q; float bt=length(vec2(p.x-.022*t,by)); C=mix(C,vec3(.40,.25,.14),smoothstep(.0062*t+px,.0062*t-px,bt)*step(y,1.2)); H+=smoothstep(.0075*t,.004*t,bt)*.002*step(y,1.2); } } }
  else if(x<4.5&&x>3.5){ if(fr){ float lp=ax-(.012+(y-1.13)*.44)*t-.012*t; float on=smoothstep(px,-px,lp-.012*t)*step(1.09,y)*step(y,1.41)*(1.-arm); C=mix(C,C*.55+.004,on); rg=mix(rg,.22,on); } }
  else if(x<9.5&&x>4.5){
    if(x<5.5||x>8.5){ zp=ln(p.x,.0026*t,px)*step(hy,y)*step(y,1.45)*(fr?1.:0.)*(1.-arm); if(x<5.5){ rib=max(max(step(y,hy+.036),step(full-.045*q,al)*arm),ex<1.5?0.:0.); if(ex>1.5){ rib=0.; float st=min(abs(abs(p.z+.002)-.011*t),9.); C=mix(C,uC2,arm*smoothstep(.0055*t+px,.0055*t-px,st)*step(.05*q,al)); C=mix(C,uC2,step(1.33,y)*(1.-arm)*.0); } if(fr){ vec2 pk=vec2(ax-.085*t-(y-1.0)*.12*t,(y-1.02)*q); seam=max(seam,ln(pk.x,.0014,px)*step(abs(pk.y),.055*q)); } }
      else { rg=.42; float sv=mix(p.y/q,al/q,arm),qv=abs(sin(sv*62.)); C*=.80+.24*qv; seam=max(seam,smoothstep(.06,.0,qv)*.9); H+=qv*.002; } }
    else if(x<6.5){ rg=.33+.1*ff; C*=.86+.2*ff; if(fr){ float zx=p.x-.012*t-(y-.92)*.16*t; zp=0.; float lp=abs(ax-(.028+(y-1.18)*.60)*t); seam=max(seam,ln(lp,.0013,px)*step(1.18,y)*step(y,1.39)*(1.-arm)); vec2 pk=vec2(ax-.09*t-(y-1.0)*.25*t,(y-1.02)*q); zp=ln(pk.x,.0020*t,px)*step(abs(pk.y),.036*q)*step(.02*t,ax)*(1.-arm); } hem=ln((y-hy-.03)*q,.0012,px)*(1.-arm); zp=max(zp,ln(p.z+.02*t,.0018*t,px)*arm*step(full-.08*q,al)*step(0.,-p.z)); }
    else { if(x<7.5) rg=.30; else { float wn=vn(p*vec3(90.)); C*=.90+.16*wn; H+=wn*.0008; }
      if(fr){ float db=x>7.5&&ex<.5?.034*t:ex>1.5?.0:.0; seam=max(seam,ln(p.x+(db>0.?.04*t:.010*t),.0012,px)*step(hy,y)*step(y,1.40)*(1.-arm)); float by=(y-1.36)*q; float st=.088*q; float bt=length(vec2((db>0.?ax-db:p.x),mod(by,st)-.5*st)); float bon=step(.80,y)*step(y,1.36)*(1.-arm); vec3 bc=x<7.5?W:vec3(.16,.09,.05);
        if(x>7.5&&ex>.5&&ex<1.5){ float tg=max(abs(mod(by,st)-.5*st)-.0045*t,ax-.030*t); C=mix(C,vec3(.55,.36,.18),smoothstep(px,-px,tg)*bon); H+=smoothstep(.002,-.002,tg)*bon*.004; } else if(!(ex>1.5)||x<7.5||y<1.16){ C=mix(C,bc,smoothstep(.0085*t+px,.0085*t-px,bt)*bon); H+=smoothstep(.010*t,.006*t,bt)*bon*.002; }
        vec2 pk=vec2(ax-.095*t,(y-.86)*q); float pd=max(abs(pk.x)-.040*t,abs(pk.y)-.012*t); seam=max(seam,ln(pd,.0012,px)); H+=smoothstep(.001,-.001,pd)*.002; }
      if(x>7.5&&ex<.5){ float bl=smoothstep(.017*t+px,.017*t-px,abs((y-1.03)*q))*(1.-arm); C=mix(C,C*.72,bl); H+=bl*.004; if(fr){ float bk=max(abs(p.x+.01*t)-.020*t,abs((y-1.03)*q)-.019*t); C=mix(C,vec3(.22,.13,.07),ln(bk,.0028*t,px)); } } } }
  else if(x<10.5&&x>9.5){ if(fr){ vec2 pk=vec2(p.x-.085*t,(y-1.27)*q); float pd=max(abs(pk.x)-.030*t,abs(pk.y)-.034*t); seam=max(seam,ln(pd,.0010,px)); for(int i=0;i<3;i++){ float px2=pk.x+.014*t-float(i)*.013*t; float pn=max(abs(px2)-.0032*t,abs(pk.y-.034*t)-.014*t); C=mix(C,i==0?vec3(.75,.08,.06):i==1?vec3(.05,.12,.5):vec3(.03),smoothstep(px,-px,pn)); } vec2 p2=vec2(ax-.10*t,(y-.84)*q); seam=max(seam,ln(max(abs(p2.x)-.042*t,abs(p2.y)-.05*t),.0011,px)); } }
  else if(x<11.5&&x>10.5){ if(fr){ float bx=length(vec2(ax-.040*t,mod((y-1.36)*q,.062*q)-.031*q)); float on=step(1.0,y)*step(y,1.37)*(1.-arm); C=mix(C,uC2,smoothstep(.0072*t+px,.0072*t-px,bx)*on); H+=smoothstep(.009*t,.005*t,bx)*.002*on; seam=max(seam,ln(p.x+.066*t-(y-1.2)*.05*t,.0011,px)*step(y,1.41)*(1.-arm)); } C=mix(C,uC2,arm*step(sl-.012*q,al)); }
  else if(x<12.5&&x>11.5){ float vb=ax-max(0.,(y-1.33)*q)*.55; if(fr) seam=max(seam,ln(vb-.014*t,.0010,px)*step(1.315,y)*(1.-arm)); if(fr){ vec2 pk=vec2(p.x-.075*t,(y-1.24)*q); seam=max(seam,ln(max(abs(pk.x)-.033*t,abs(pk.y)-.036*t),.0011,px)); vec2 p2=vec2(ax-.09*t,(y-.95)*q); seam=max(seam,ln(max(abs(p2.x)-.040*t,abs(p2.y)-.04*t),.0011,px)); } }
  else if(x<13.5&&x>12.5){ if(fr){ vec2 pk=vec2(ax-.075*t,(y-1.265)*q); float fl=max(abs(pk.x)-.033*t,abs(pk.y-.024*t)-.010*t+abs(pk.x)*.22); C=mix(C,C*.72,smoothstep(px,-px,fl)); H+=smoothstep(.001,-.001,fl)*.002; vec2 bg=vec2(p.x-.078*t,(y-1.335)*q); float a=atan(bg.x,bg.y),st=length(bg)*(1.-.22*cos(a*7.)); float b2=smoothstep(.017*t+px,.017*t-px,st); C=mix(C,vec3(.80,.60,.20),b2); rg=mix(rg,.25,b2); float ti=ax-(.012+.010*smoothstep(1.38,1.1,y))*t; float tb=smoothstep(px,-px,ti)*step(y,1.415)*step(1.0,y)*(1.-arm); C=mix(C,uC2*.5,tb); H+=tb*.003; } float ep=max(abs(p.z)-.017*t,abs((ax-uS.x*.80))-.035*t); float eo=smoothstep(px,-px,ep)*step(1.37,y); C=mix(C,uC2*.55,eo); H+=eo*.003; }
  else if(x<14.5&&x>13.5){ float sv=mix(p.y/q,.0,arm); float b=max(step(abs(sv-1.0),.022),step(abs(sv-1.14),.022))*(1.-arm); b=max(b,step(abs(al-.27*q),.020*q)*arm); b=max(b,step(abs(al-.40*q),.020*q)*arm); float vs=step(abs(ax-.082*t),.018*t)*step(1.14,y)*(1.-arm); b=max(b,vs); C=mix(C,vec3(.82,.84,.86),b); rg=mix(rg,.35,b); C=mix(C,uC2*.4,step(sl-.04*q,al)*arm); }
  else if(x<15.5&&x>14.5){ float sd=step(.105*t,ax)*step(abs(p.z+.004),.022*t)*(1.-arm); C=mix(C,uC2,sd); C=mix(C,uC2,arm*step(sl-.026*q,al)); C=mix(C,uC2,smoothstep(.016*t+px,.016*t-px,nd)); if(!fr){ vec2 d=vec2(-p.x,(y-1.17)*q)/(.052*t); float b=9.; d.x-=0.; float s9=length((d-vec2(0.,.62))*vec2(1.,1.))-.42; b=min(b,abs(s9)-.16); float tl=max(abs(d.x-.42)-.16,abs(d.y+.1)-.75); b=min(b,tl); float bt=abs(length((d-vec2(0.,-.55))*vec2(1.,1.))-.42)-.16; b=min(b,max(bt,d.y+.45)); C=mix(C,uC2,smoothstep(px*18.,-px*18.,b)*(1.-arm)); } else { vec2 bg=vec2(p.x-.062*t,(y-1.30)*q); C=mix(C,uC2,smoothstep(.013*t+px,.013*t-px,length(bg)+max(0.,-bg.y)*.4)); } }
  else if(x<16.5&&x>15.5){ rg=.6; C=mix(C,uC2,step(y,hy+.03)); }
  else if(x<17.5&&x>16.5){ rib=max(rib,step(sl-.03*q,al)*arm*.6); if(fr){ float pl=ax-.02*t; seam=max(seam,ln(pl,.0009,px)*step(y,1.42)*(1.-arm)); float rf=smoothstep(.030*t,.020*t,ax)*(1.-arm); H+=rf*sin((y)*170.)*.0018; float bt=length(vec2(p.x,mod((y-1.40)*q,.055*q)-.0275*q)); C=mix(C,uC2,smoothstep(.0052*t+px,.0052*t-px,bt)*step(y,1.42)); } }
  else if(x<18.5&&x>17.5){ float rf=smoothstep(.05*t+px,.048*t,nd); C*=1.-.10*rf; H+=rf*sin(an*60.)*.0025; seam=max(seam,ln(nd-.05*t,.0012,px)); }
  else if(x<19.5&&x>18.5){ rg=.5; float ed=smoothstep(.014*t+px,.014*t-px,nd+.004*t*abs(sin(an*42.))); C=mix(C,uC2*.9,ed*.8); }
  else if(x<21.5&&x>19.5){ if(x<20.5){ if(fr){ float pl=max(ax-.020*t,1.14-y); float on=smoothstep(px,-px,pl)*(1.-arm); float dg=abs(fract(y*q*46.)-.5)+abs(p.x)/t*13.; C=mix(C,mix(uC2,C,step(.30,abs(dg-.5))),on); } float hb=step(y,hy+.045); C=mix(C,uC2,hb*step(.35,abs(fract(an*7.)-.5)+abs(fract(y*22.)-.5))); C=mix(C,uC2,step(sl-.03*q,al)*arm); }
    else { float sp=vn(p*vec3(34.)); float n2=vn(p*21.+9.); if(sp>.76) C=mix(C,n2<.4?vec3(.75,.10,.08):n2<.55?vec3(.08,.25,.62):n2<.7?vec3(.85,.62,.08):vec3(.10,.42,.20),smoothstep(.76,.775,sp)); if(fr){ vec2 pk=vec2(ax-.075*t,(y-.92)*q); seam=max(seam,ln(max(abs(pk.x)-.045*t,abs(pk.y)-.045*t),.0011,px)); } } }
  else if(x<22.5&&x>21.5){ float n2=vn(p*420.); C*=.86+.2*n2; H+=n2*.0010*near; rg=.97; float bl=smoothstep(.020*t+px,.020*t-px,abs((y-1.045)*q)); C=mix(C,C*.80,bl*(1.-arm)); H+=bl*.004*(1.-arm); C=mix(C,uC2,step(sl-.045*q,al)*arm*.85); if(fr) seam=max(seam,ln(p.x+.02*t,.0016,px)*step(y,1.03)); if(fr){ vec2 pk=vec2(ax-.10*t,(y-.90)*q); seam=max(seam,ln(max(abs(pk.x)-.045*t,abs(pk.y)-.045*t),.0011,px)); float en=max(abs(p.x-.03*t-(1.04-y)*.06*q)-.007*t,abs(y-.95)-.085); C=mix(C,C*.74,smoothstep(px,-px,en)); float lv=ax-(y-1.14)*.36*q; C=mix(C,C*.78,smoothstep(.030*t+px,.030*t-px,lv)*step(1.13,y)*(1.-arm)); } }
  else if(x<23.5&&x>22.5){ float pe=0.; if(fr) pe=ln(ax-.013*t,.0022*t,px)*step(.84,y)*step(y,1.31)*(1.-arm); pe=max(pe,ln(al-full+.052*q,.0024*t,px)*arm); if(fr){ vec2 pk=vec2(p.x-.075*t,(y-1.265+.032)*q); pe=max(pe,ln(pk.y-.032*t,.0026*t,px)*step(abs(pk.x),.030*t)); } C=mix(C,uC2,pe); }
  else if(x<24.5&&x>23.5){ if(fr){ vec2 k=vec2(ax,(y-.997)*q); float kn=smoothstep(.016*t+px,.016*t-px,length(k*vec2(1.,1.2))); kn=max(kn,smoothstep(px,-px,abs(k.y+k.x*.55)-.010*t)*step(k.x,.07*t)); H+=kn*.005; C*=1.-.12*kn; } }
  else if(x<25.5&&x>24.5){ rg=.45; float sd=smoothstep(px,-px,abs(p.z+.01*t)-.024*t)*step(.085*t,ax)*(1.-arm)*step(.62,y); sd=max(sd,arm*smoothstep(px,-px,abs(p.z)-.013*t)); C=mix(C,uC2,sd); seam=max(seam,ln(1.-sd-.5,.2,.1)*.0); if(ex>.5) zp=ln(p.x,.0022*t,px)*step(.95,y)*step(y,1.42)*(fr?0.:1.); if(ex>.5&&y<.95){ float s2=smoothstep(px,-px,abs(p.z)-.016*t)*step(.10*t,ax); C=mix(C,uC2,s2); } }
  else if(x<30.5&&x>29.5){ float bib=fr?max(max((y-1.27)*q,ax-(.075+max(0.,1.10-y)*.55)*t),0.-9.):max((y-1.10)*q,-9.); float sp=ax-.055*t; float str=max(abs(sp-(fr?0.:(y-1.25)*.12))-.013*t,1.08-y); float dn=1.-smoothstep(-px,px,min(bib,y>1.07?str:9.)); if(y<1.02) dn=1.; dn*=1.-arm; vec3 sh=K/max(diffuse,vec3(.02))*uC2; if(dn<.5){ C=uC2*(.94+.08*ff); if(mod(y*q*26.,2.)<1.) C*=.0+.86; } H+=dn*.003; seam=max(seam*dn,ln(min(bib,y>1.07?str:9.),.0014,px)*(1.-arm)*step(1.02,y)); if(fr){ vec2 pk=vec2(p.x,(y-1.18)*q); float pd=max(abs(pk.x)-.040*t,abs(pk.y)-.036*t); seam=max(seam,ln(pd,.0011,px)); float bt=length(vec2(ax-.055*t,(y-1.245)*q)); C=mix(C,vec3(.80,.66,.34),smoothstep(.0085*t+px,.0085*t-px,bt)); } }
  else if(x<31.5&&x>30.5){ if(fr){ zp=ln(p.x,.0024*t,px)*step(.90,y)*step(y,1.43)*(1.-arm); vec2 pk=vec2(ax-.075*t,(y-1.26)*q); float pd=max(abs(pk.x)-.034*t,abs(pk.y)-.034*t); seam=max(seam,ln(pd,.0011,px)); H+=smoothstep(.001,-.001,pd)*.0015; } float bl=ln((y-1.035)*q,.014*t,px)*(1.-arm); C*=1.-.18*bl; H+=bl*.002; C=mix(C,uC2,step(sl-.035*q,al)*arm); float kn=max(abs(y-.49)-.045,-p.z*9.); seam=max(seam,ln(max(abs(y-.49)*q-.05*q,.0),.0012,px)*step(0.,p.z)); }
  else if(x<32.5&&x>31.5){ float v=ax-(y-1.12)*.42*q-.008*t; float ves=fr?step(0.,v):1.; ves*=(1.-arm)*step(ax,uS.x+.004*t+(1.385-y)*.10*q)*step(y,1.40); float e=fr?abs(v):9.; vec3 sh=uC2*(.95+.06*ff); C=mix(sh,C,ves); H+=ves*.0035; seam=max(seam*(1.-ves*.6),ln(e,.0013,px)*step(1.12,y)*(1.-arm)); if(ves<.5&&fr){ float cb=length(vec2(p.x,mod((y-1.40)*q,.05*q)-.025*q)); C=mix(C,C*.62,smoothstep(.0045*t+px,.0045*t-px,cb)*(1.-arm)); } if(fr&&ves>.5){ float bt=length(vec2(p.x-.0*t,mod((y-1.12)*q,.045*q)-.0225*q)); C=mix(C,C*.35+.02,smoothstep(.0058*t+px,.0058*t-px,bt)*step(y,1.12)); seam=max(seam,ln(p.x+.012*t,.0011,px)*step(y,1.12)); vec2 pk=vec2(ax-.075*t,(y-1.0)*q); seam=max(seam,ln(max(abs(pk.x)-.03*t,abs(pk.y)-.004*t),.0010,px)); } }
  else if(x<33.5&&x>32.5){ rg=.6; float bl=smoothstep(.014*t+px,.014*t-px,abs((y-1.05)*q)); C=mix(C,uC2,bl); H+=bl*.003; }
  else if(x<34.5&&x>33.5){ float n2=vn(p*300.); C*=.88+.2*n2; H+=n2*.001*near; if(fr){ float tm=length(vec2(p.x/(.085*t),(y-1.10)/.135)); C=mix(C,uC2,smoothstep(1.02,.98,tm)); zp=ln(p.x,.002*t,px)*step(1.22,y)*step(y,1.38); } rib=max(rib,max(step(sl-.035*q,al)*arm,step(y,.115))); }
  else if(x<52.5&&x>39.5){ float bw=0.;
    H+=smoothstep(1.02,.8,y)*vn(vec3(an*7.,p.y*3.,2.))*.010; hem=ln((y-hy-.022)*q,.0011,px);
    if(x<40.5){ float ed=smoothstep(.012*t+px,.012*t-px,nd); C=mix(C,uC2,ed); C=mix(C,uC2,step(y,hy+.045)); }
    else if(x<41.5){ if(fr){ float pl=ax-.013*t; seam=max(seam,ln(pl,.0009,px)*step(y,1.43)); float cb=length(vec2(p.x,mod((y-1.40)*q,.07*q)-.035*q)); C=mix(C,uC2,smoothstep(.0058*t+px,.0058*t-px,cb)*step(y,1.42)); vec2 pk=vec2(ax-.075*t,(y-1.265)*q); seam=max(seam,ln(max(abs(pk.x)-.030*t,abs(pk.y)-.033*t),.0010,px)); } bw=1.; }
    else if(x<42.5){ if(fr){ float dl=p.x-.075*t+(1.055-y)*.10*q; seam=max(seam,ln(dl-.02*sin(y*9.)*t,.0014,px)*step(y,1.05)); float e2=ln((p.x+(y-1.10)*.46*q),.0014,px)*step(1.05,y)*step(y,1.18); seam=max(seam,e2); } bw=1.; }
    else if(x<43.5){ float k2=abs(sin(mix(an*.13,p.z*.9,arm)*300.+sin(mix(p.y,al,arm)*205.)*.9)); C*=.92+.12*k2*near; H+=k2*.0012*near; rib=max(max(step(1.415,y)*(1.-arm),step(y,hy+.045)),step(full-.05*q,al)*arm); }
    else if(x<44.5){ float pn=ax-.078*t-max(0.,1.12-y)*q*.9; float bib=max((y-(fr?1.27:1.24))*q,y>1.09?pn:-1.); float str=max(abs(ax-.056*t)-.012*t,1.1-y); float dr=1.-smoothstep(-px,px,min(bib,str)); if(y<1.06) dr=1.; dr*=1.-arm; vec3 sh=uC2*(.95+.07*ff); C=mix(sh,C,dr); H+=dr*.003; seam=max(seam*dr,ln(min(bib,str),.0013,px)*step(1.06,y)*(1.-arm)); rib=max(rib,(1.-dr)*step(sl-.035*q,al)*arm); if(fr){ float bt=length(vec2(ax-.056*t,(y-1.25)*q)); C=mix(C,vec3(.93,.90,.82),smoothstep(.0085*t+px,.0085*t-px,bt)); vec2 pk=vec2(ax-.11*t,(y-.86)*q); seam=max(seam,ln(max(abs(pk.x)-.036*t,abs(pk.y)-.036*t),.0011,px)); } }
    else if(x<45.5){ bw=2.; rib=max(rib,step(sl-.022*q,al)*arm); float nt=vn(vec3(an*34.,p.y*3.,1.)); C=mix(C,mix(C,vec3(1.),.35),smoothstep(1.04,.9,y)*(.35+.3*nt)); C=mix(C,uC2,step(y,hy+.03)*.9); }
    else if(x<46.5){ rg=.5; float gl=step(.93,vn(p*520.)); C+=gl*near*.35*(uC2*.5+.3); H+=vn(p*260.)*.0006; }
    else if(x<47.5){ bw=1.; C=mix(C,uC2,max(0.,ln((y-hy-.10)*q,.006*t,px))); C=mix(C,uC2,max(0.,ln((y-hy-.14)*q,.0025*t,px))); }
    else if(x<48.5){ rg=.5; float gl=step(.90,vn(p*480.)); C+=gl*near*.30*(uC2*.4+.35)*smoothstep(.55,1.2,y); H+=smoothstep(1.02,.6,y)*vn(vec3(an*9.,p.y*2.,6.))*.012; float bl=smoothstep(.012*t+px,.012*t-px,abs((y-1.06)*q)); C=mix(C,uC2,bl*.85); rg=mix(rg,.25,bl); }
    else if(x<49.5){ rg=.55; vec2 lc=vec2(mix(an*.16,p.z,arm),mix(p.y,al,arm))/t; vec2 c1=fract(lc*26.)-.5; float l1=max(ln(length(c1)-.30,.06,px*26.),ln(length(abs(c1)-.5)-.22,.06,px*26.)); float lz=max(arm,step(1.30,y)); C*=1.-.16*lz*(1.-l1)*near; H+=lz*l1*.0012; lz=step(y,hy+.09); C*=1.-.13*lz*(1.-l1)*near; float bl=smoothstep(.016*t+px,.016*t-px,abs((y-1.04)*q)); C=mix(C,uC2,bl*.9); H+=bl*.003; hem=0.; }
    else if(x<50.5){ float ed=smoothstep(.016*t+px,.016*t-px,nd+.004*t*abs(sin(an*46.))); C=mix(C,uC2,ed); C=mix(C,uC2,step(y,hy+.022)); seam=max(seam,ln((y-1.22)*q,.0014,px)*(1.-arm)); H+=smoothstep(1.24,1.1,y)*vn(vec3(an*16.,p.y*2.,3.))*.006; }
    else if(x<51.5){ rg=.35; if(y<1.0){ float nt=vn(vec3(an*44.,length(p.xz)*30.,1.)); C=mix(C,mix(C,vec3(1.),.45),.6+.3*nt); rg=.9; } bw=1.; hem=0.; }
    else { float n2=vn(p*420.); C*=.86+.2*n2; H+=n2*.0012*near; rg=.97; C=mix(C,uC2,max(step(abs(y-hy-.06),.012),step(abs(y-hy-.09),.004))); seam=max(seam,ln((y-1.20)*q,.0014,px)); hem=0.; }
    if(bw>.5){ float w2=bw>1.5?.024:.013; float bl=smoothstep(w2*t+px,w2*t-px,abs((y-1.055)*q))*(1.-arm); C=mix(C,uC2,bl); H+=bl*.0028; if(bw>1.5&&!fr){ vec2 k=vec2(ax,(y-1.05)*q); float kn=smoothstep(px,-px,length(k-vec2(.036*t,.004))-.030*t+abs(k.y)*.2); kn=max(kn,smoothstep(px,-px,abs(ax-.018*t-(1.05-y)*.12)-.012*t)*step(.80,y)*step(y,1.05)); C=mix(C,uC2*.94,kn); H+=kn*.004; } } }
  else if(x<76.5&&x>59.5){
    if(x<61.5){ if(x>60.5) rg=.78; float bl=smoothstep(.0125*t+px,.0125*t-px,abs((y-.972)*q)); C=mix(C,K*(x>60.5?.8:.92),bl); }
    else if(x<62.5){ float bl=smoothstep(.0125*t+px,.0125*t-px,abs((y-.972)*q)); C=mix(C,K*.9,bl); H+=vn(vec3(ax*46.,p.y*2.,p.z*30.))*.006*smoothstep(.9,.5,y); }
    else if(x<63.5){ vec2 pk=vec2(p.z,(y-.60)*q); float pd=max(abs(pk.x)-.040*t,abs(pk.y)-.055*t); float on=step(.115*t,ax); seam=max(seam,ln(pd,.0013,px)*on); float fl=max(abs(pk.x)-.042*t,abs(pk.y-.043*t)-.013*t); seam=max(seam,ln(fl,.0013,px)*on); H+=smoothstep(.001,-.002,min(pd,fl))*.005*on; hem=ln((y-.118)*q,.0010,px); }
    else if(x<64.5) hem=ln((y-hy-.292)*q,.0010,px);
    else if(x<65.5){ float cr=sin(atan(ax-.092*t,p.z)*46.); C*=.86+.16*cr*near; H+=cr*.0010*near; float bl=smoothstep(.0125*t+px,.0125*t-px,abs((y-.972)*q)); C=mix(C,K*.9,bl); }
    else if(x<66.5){ rg=.30; C*=.85+.25*ff; }
    else if(x<67.5){ rg=.55; hem=ln((y-.585)*q,.0012,px); float s2=smoothstep(px,-px,abs(p.z+.004*t)-.020*t)*step(.10*t,ax); C=mix(C,uC2,s2); }
    else if(x<68.5){ float s2=smoothstep(px,-px,abs(p.z+.004*t)-.012*t)*step(.12*t,ax); C=mix(C,uC2,s2); C=mix(C,uC2,step(.955,y)); hem=ln((y-.62)*q,.0010,px); }
    else if(x<69.5){ C=mix(C,uC2,step(.950,y)); hem=ln((y-.72)*q,.0010,px); }
    else if(x<70.5){ rib=step(.955,y); if(fr) C=mix(C,uC2,ln(ax-.010*t-(.955-y)*.12,.0020*t,px)*step(.86,y)*step(y,.955)); C=mix(C,uC2,step(y,.128)); }
    else if(x<71.5){ hem=ln((y-.712)*q,.0011,px); seam=max(seam,ln((y-.945)*q,.0011,px)); }
    else if(x<73.5){ float w=fract(an*(x<72.5?26.:30.)/6.2832+.25); C*=.80+.26*w; H+=w*.004; if(x>72.5&&fr){ float ap=ax-.075*t; C*=mix(1.,1.12,smoothstep(px,-px,ap)); seam=max(seam,ln(p.x-.075*t,.0016,px)); float pn=length(vec2(p.x-.058*t,(y-.68)*q)); C=mix(C,vec3(.82,.68,.36),ln(pn-.012*t,.0022*t,px)); } hem=ln((y-hy-.02)*q,.0010,px); }
    else if(x<74.5){ hem=ln((y-hy-.02)*q,.0012,px); seam=max(seam,ln((y-.52)*q,.0012,px)); C=mix(C,uC2,ln((y-hy-.05)*q,.004*t,px)); }
    else if(x<75.5){ float nt=vn(vec3(an*40.,p.y*3.,1.)); C=mix(C,mix(C,vec3(1.),.45),.35+.4*nt); H+=nt*.004; rg=.95; C=mix(C,uC2,step(.955,y)); hem=0.; }
    else { if(fr){ seam=max(seam,ln(p.x+.016*t,.0012,px)); float bt=length(vec2(p.x,mod((y-.95)*q,.066*q)-.033*q)); C=mix(C,vec3(.72,.55,.30),smoothstep(.0072*t+px,.0072*t-px,bt)); } hem=ln((y-hy-.02)*q,.0010,px); } }
  if(zp>0.){ float tt=.55+.45*step(.5,fract(p.y*260.)); C=mix(C,vec3(.60,.61,.63)*mix(.8,tt,near),zp); rg=mix(rg,.35,zp); H-=zp*.001; }
  if(g>40.5&&g<41.5){ float lx=(ax-uS.x)/t,lz=p.z/t,ly=(p.y-uS.y)/(uS.y/.086); C=K; H=ff*.004; rg=.55;
    if(ds<5.5){ rg=.34; } else if(ds<7.5){ C=mix(C,vec3(.32,.20,.12),step(ly,-.071)); } else if(ds<8.5){ float n2=vn(p*300.); C*=.84+.24*n2; H+=n2*.0016*near; rg=.97; C=mix(C,uC2,step(ly,-.071)); C=mix(C,vec3(.92,.62,.64),step(.012,ly)*step(.012,abs(lx))*step(abs(abs(lx)-.024),.004)*step(.07,lz)); }
    else if(ds<9.5){ rg=.24; C=mix(C,C*.35,step(ly,-.066)); C=mix(C,uC2,step(.158,p.y-uS.y)); } else { rg=.30; C=mix(C,C*.62,smoothstep(.074,.078,lz+abs(lx)*.35)); float ho=length(vec2(mod(lx+.004,.008)-.004,lz+abs(lx)*.35-.072)); C=mix(C,C*.25,smoothstep(.0022,.0014,ho)*near); float ln1=step(abs(lx),.012)*step(.022,lz)*step(lz,.062); C=mix(C,C*.45,ln1*smoothstep(.0030,.0018,abs(mod(lz,.0110)-.0055))); } }
  if(g>59.5){ C=K; H=ff*.002; rg=.86; seam=rib=0.; float yy=p.y-uCt.z*p.z,bnd=uCt.y>uCt.x?smoothstep(-px,px,yy-uCt.x)*smoothstep(px,-px,yy-uCt.y):0.;
    if(ds>.5){ vec2 uv=vec2(an*.085,p.y); vec3 P=uC2; float mk=prn(ds,uv*2.2,C,P,px*2.2); C=mix(C,P,clamp(mk,0.,1.)); }
    if(g<61.5){ float rb=step(yy,uCt.w); float k2=mix(abs(sin(an*58.+sin(p.y*520.)*.8)),.5+.5*sin(an*92.),rb); C*=.84+.22*k2*near; H+=k2*mix(.0009,.0018,rb); rg=.95; if(uCt.y>uCt.x){ float fz=vn(p*430.); C=mix(C,uC2*(.8+.3*fz),bnd); H+=bnd*fz*.004; } }
    else if(g<62.5){ float sg=abs(fract(an/1.0472+.5)-.5)*1.0472*length(p.xz+vec2(0.,.02)); if(p.z<.088&&p.y>uCt.w) seam=max(seam,ln(sg,.0009,px)); C=mix(C,uC2,bnd); if(p.z>.092){ float st=length(vec2(p.x*.95,p.z-.075)); seam=max(seam,ln(abs(fract(st*95.)-.5),.06,px*95.)*.35); C=mix(C,uC2,step(.5,uC2.r*0.)); } }
    else if(g<63.5){ float r1=length(p.xz)*1.0+p.y; float w1=sin(r1*560.),w2=sin(an*120.+floor(r1*89.)*3.14); C*=.82+.20*(.5+.5*w1)*mix(1.,.8+.2*w2,near); H+=w1*.0007+w2*.0003; C=mix(C,uC2,bnd); H+=bnd*.002; }
    else if(g<64.5){ float n2=vn(p*260.); C*=.93+.1*n2; H+=n2*.0003; C=mix(C,uC2,bnd); H+=bnd*.0012; if(bnd>.5) rg=.5; }
    else if(g<65.5){ rg=.26; C=mix(C,uC2,bnd); }
    else if(g<66.5){ rg=.24; C*=.75+.6*ff; C=mix(C,uC2,bnd); }
    else if(g<67.5){ float w1=.5+.5*sin(an*34.+vn(p*18.)*3.); float up=smoothstep(uCt.w,uCt.w+.02,yy); C*=mix(1.,.86+.16*w1,up); H+=w1*.0035*up; C=mix(C,uC2,bnd); }
    else if(g<68.5){ rg=.8; C=mix(C,uC2,bnd); H+=ff*.008; }
    else { float n2=vn(p*430.); C*=.82+.28*n2; H+=n2*.0014; rg=.97; C=mix(C,uC2,bnd); } }
}`;

/* ---------- hair ----------
   The tools are those of hairOf: cap = short hair on the skull, hang = hair that falls, slick = pulled back, sweep = locks laid over it. */
const LONGHAIR = ['long', 'waves', 'fringe', 'lob', 'long curls', 'middle part', 'half up', 'layers', 'mullet'];
const HAIR2 = {}; {
  const ball = (cx, cy, cz, r, sw = 0) => (x, y, z) => { const a = x - cx, b = y - cy, c = z - cz, an = Math.atan2(a, b), q = HY(a, b); return sdE(a, b, c, r * 1.06, r, r * .96) - .003 * SN(an * 2 + q * 260 + c * 90 + sw); };
  /** a plait along a line of points: two strands that cross */
  const plait = (pts, r, n) => { const at = u => { const k = MN(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - k; return [0,1,2].map(i => lerp(pts[k][i], pts[k + 1][i], f)); }, B2 = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), p = at(u), s = i % 2 ? 1 : -1; return [p[0] + s * r * .34, p[1], p[2], r * (1 - .42 * u * u)]; }), m = [0,1,2].map(i => B2.reduce((s, b) => s + b[i],0) / n), R0 = MX(...B2.map(b => HY(b[0] - m[0], b[1] - m[1], b[2] - m[2]))) + r * 1.3; return (x, y, z) => { const o = HY(x - m[0], y - m[1], z - m[2]) - R0; if (o > .03) return o; let d = 9; for (const b of B2) d = smin(d, sdE(x - b[0], y - b[1], z - b[2], b[3], b[3] * 1.12, b[3]),.004); return d; }; };
  const curls = (x, y, z, f) => SN(x * f + 1 + 1.5 * SN(y * 31)) * SN(y * f + 1.3 * SN(z * 37)) * SN(z * f + 2 + 1.4 * SN(x * 29));
  const mix2 = (c, extra, k = .008) => (x, y, z) => smin(c.f(x, y, z), extra(x, y, z), k), edge2 = (c, extra, lim = .007) => (x, y, z) => { const e = c.hem ? c.hem(x, y, z) : -c.cut(x, y, z); return e < .03 && extra(x, y, z) < lim ? .03 : e; };
  const cap2 = { tip: [.4,0], e0: .001 };
  Object.assign(HAIR2, {
    undercut: t => { const fl = [.034,-.02,.02,0], c = t.cap({ side: .0022, top: .012, y0: .045, fl, amp: .001, rag: .004 }); return t.out(c, fl, { add: t.sweep([[[30,64,.004], [-10,56,.019], [-62,42,.006]], [[32,80,.004], [-40,74,.021], [-86,46,.006]], [[28,52,.004], [0,44,.015], [-38,34,.005]], [[120,84,.004], [-120,78,.018], [-112,48,.006]]],.0175,.005), k: .014, tip: [.4,0] }); },
    'slicked back': t => { const c = t.cap({ side: .0095, top: .017, lift: .003, fl: t.back, amp: .0022, nape: -.086, er: .027, rag: .004, front: .002 }); return t.out(c, t.back, cap2); },
    mohawk: t => { const c = t.cap({ side: .0012, top: .0026, fl: t.A2, amp: .0005, rag: .003 }), L2 = []; for (let i = 0; i < 9; i++) { const e = (22 + i * 19) * Math.PI / 180, a = t.O(e > Math.PI / 2 ? 180 : 0, (e > Math.PI / 2 ? Math.PI - e : e) * 57.3,-.004), k = .042 + .02 * SN(i * .42), n = [0, a[1] - .03, a[2] + .016], l = HY(n[1], n[2]); for (const s of [-1,1]) L2.push(lock([s * .008, a[1], a[2]], [s * .009, a[1] + n[1] / l * k * .5, a[2] + n[2] / l * k * .5], [s * .002, a[1] + n[1] / l * k, a[2] + n[2] / l * k - .006],.0165,.002,3)); } const band = (x, y, z) => .031 + .008 * nz2(z * 120,4) - AB(x), c2 = { ...c, f: (x, y, z) => smax(c.f(x, y, z),-band(x, y, z),.006), hem: (x, y, z) => MN(c.hem(x, y, z), band(x, y, z)) }; return t.out(c2, t.A2, { add: L2, k: .010, hi: [.13,.21,.13], lo: [-.13,-.1,-.18], paint: .55 }); },
    cornrows: t => { const fl = t.back, c = t.cap({ side: .006, top: .008, fl, amp: 0, lift: .001, rag: .002, nape: -.07 }); return t.out(c, fl, { f: (x, y, z) => { const a = Math.atan2(x, y - .02) * 6.5, r = AB(SN(a)); return c.f(x, y, z) - .0042 * Math.sqrt(r) + .0012 * SN(z * 380 + (Math.floor(a / Math.PI) & 1) * 3.1) + .0022; }, tip: [.25,0], paint: .8, h: .0052 }); },
    locs: t => { const c = t.cap({ side: .012, top: .020, fl: t.mess, amp: 0, er: 0, nape: -.05, rag: 0 }), L2 = []; for (let i = 0; i < 26; i++) { const az = 48 + i * (264 / 25), el = 34 + 26 * (i % 3) / 2, a = t.O(az, el,.004), b = t.O(az,-4,.017), l = -.10 - .035 * hash1(i + 3) - (AB(az - 180) < 90 ? .035 : 0); L2.push(lock(a, [b[0] * 1.02,.0, b[2] * 1.02], [b[0] * 1.0, l, b[2] * 1.0 - .006],.0105,.0062,5)); }
      const all = (x, y, z) => { if (y > .11) return 9; const k = ((Math.atan2(x, z + .016) * 57.3 + 360) % 360 - 48) / 10.56, n = Math.round(k); let d = 9; for (let i = MX(0, n - 2); i <= MN(25, n + 2); i++) d = smin(d, L2[i](x, y, z),.003); return d; }; return t.out(c, t.mess, { add: [all], k: .003, lo: [-.14,-.19,-.17], hi: [.14,.17,.13], edge: () => .03, tip: [.3,0], h: .0062, paint: .9 }); },
    'top knot': t => { const c = t.cap({ side: .003, top: .014, y0: .03, fl: t.back, amp: .0015, rag: .004, lift: -.001 }), b = ball(0,.152,-.040,.030); return t.out(c, t.back, { f: mix2(c, b,.006), edge: edge2(c, b), hi: [.13,.2,.13] }); },
    'single plait': t => { const c = t.slick(), p = plait([[0,.012,-.122], [0,-.06,-.118], [.004,-.14,-.128], [.008,-.225,-.132]],.0215,13); return t.out(c, t.back, { f: mix2(c, p,.008), edge: (x, y, z) => p(x, y, z) < .006 ? y + .238 : c.hem(x, y, z), lo: [-.13,-.255,-.175] }); },
    'side plait': t => { const c = t.slick({ side: .015, top: .023 }), p = plait([[.05,-.02,-.085], [.092,-.07,-.035], [.082,-.135,.032], [.074,-.205,.058]],.0195,13); return t.out(c, t.back, { f: mix2(c, p,.01), edge: (x, y, z) => p(x, y, z) < .006 ? y + .22 : c.hem(x, y, z), lo: [-.13,-.235,-.14], hi: [.15,.17,.13] }); },
    'plaited crown': t => { const c = t.slick({ side: .010, top: .015 }), pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 360 - 180, p = t.O(a,44 - 13 * CS(a * Math.PI / 180) * -1,.012); pts.push(p); } const n = 30, B2 = Array.from({ length: n }, (_, i) => { const u = i / n * 14, k = Math.floor(u), f = u - k; return [...[0,1,2].map(j => lerp(pts[k][j], pts[k + 1][j], f)), i % 2 ? .0045 : -.0045]; }), cr = (x, y, z) => { let d = 9; for (const b of B2) d = MN(d, HY(x - b[0], y - b[1] - b[3], z - b[2]) - .0135); return d; }; return t.out(c, t.back, { f: mix2(c, cr,.005), edge: edge2(c, cr), hi: [.14,.18,.14], lo: [-.14,-.1,-.15] }); },
    'space buns': t => { const c = t.slick(), b = ball(.058,.128,-.008,.0305); return t.out(c, t.back, { f: (x, y, z) => smin(c.f(x, y, z), b(AB(x), y, z),.006), edge: (x, y, z) => b(AB(x), y, z) < .006 ? .03 : c.hem(x, y, z), hi: [.13,.19,.13], sym: 1 }); },
    'low bun': t => { const c = t.slick({ side: .015, top: .020 }), b = ball(0,-.028,-.122,.0335); return t.out(c, t.back, { f: mix2(c, b,.007), edge: edge2(c, b), lo: [-.13,-.1,-.18] }); },
    beehive: t => { const c = t.slick({ side: .015, top: .024 }), u = (x, y, z) => sdE(x, y - .105, z + .034,.075,.083,.073) - .0028 * SN(y * 120 + Math.atan2(x, z) * 1.5); return t.out(c, t.back, { f: mix2(c, u,.03), edge: edge2(c, u,.012), hi: [.13,.22,.13] }); },
    'high ponytail': t => { const c = t.slick(), tl = t.tail(0,.128,-.110,.004,.055,-.178,.008,-.13,-.166,.036), g = (x, y, z) => HY(HY(x, z + .098) - .016, y - .134) - .0068; return t.out(c, t.back, { f: (x, y, z) => smin(smin(c.f(x, y, z), smin(tl(x, y, z), sdC(x, y, z,0,.1,-.08,0,.15,-.112,.02,.024),.02),.008), g(x, y, z),.003), edge: (x, y, z) => tl(x, y, z) < .008 ? y + .142 : g(x, y, z) < .01 || z < -.1 && y > .11 ? .03 : c.hem(x, y, z), lo: [-.13,-.17,-.24], hi: [.13,.2,.13] }); },
    'side ponytail': t => { const c = t.slick({ side: .015 }), tl = t.tail(.082,-.005,-.055,.108,-.075,-.012,.094,-.17,.026,.026); return t.out(c, t.back, { f: mix2(c, tl,.012), edge: (x, y, z) => tl(x, y, z) < .008 ? y + .165 : c.hem(x, y, z), lo: [-.13,-.2,-.14], hi: [.165,.17,.13] }); },
    lob: t => { const fl = [.016,-.02,.02,.05], c = t.hang({ o: .0165, len: -.150, wide: .013, back: .006, open: .045, fall: -.005, curl: .008, fl, rag: .007 }); return t.out(c, fl, { lo: [-.13,-.19,-.15] }); },
    'wavy bob': t => { const fl = [.026,-.02,.02,.04], c = t.hang({ o: .019, len: -.092, wide: .024, back: .012, open: .046, fall: .012, fl, wave: .0055, curl: .006, rag: .010, amp: .006 }); return t.out(c, fl, { tip: [.42,.02], lo: [-.15,-.14,-.16], hi: [.15,.17,.14] }); },
    'long curls': t => { const fl = t.mess, c = t.hang({ o: .024, len: -.20, wide: .032, back: .016, open: .046, fall: -.045, fl: [.014,-.02,.02,.09], curl: .008, rag: .004, amp: 0 }); return t.out(c, fl, { f: (x, y, z) => smax(c.raw(x, y, z) - .0075 * curls(x, y, z,118) * sstep(.13,.05, y) - .005 * (nz2(x * 38 + 9 * y, z * 38 + 20 * y) - .5), c.cut(x, y, z),.010), edge: (x, y) => .012 + .3 * MX(0, y + .2), tip: [.45,0], lo: [-.16,-.25,-.17], hi: [.16,.18,.14], h: .0064 }); },
    'middle part': t => { const fl = [0,-.02,.02,.074], c = t.hang({ o: .015, len: -.235, wide: .009, back: .002, open: .043, curl: .010, fl, rag: .006 }); return t.out(c, fl, { lo: [-.13,-.28,-.15] }); },
    'half up': t => { const fl = [.006,-.02,.02,.074], c = t.hang({ o: .016, len: -.20, wide: .013, back: .004, open: .040, curl: .012, fl, rag: .007, lift: .002 }), b = ball(0,.128,-.062,.0245); return t.out(c, fl, { f: mix2(c, b,.008), edge: edge2(c, b), lo: [-.13,-.25,-.15], hi: [.13,.18,.13] }); },
    layers: t => { const fl = [.03,-.02,.02,.06], c = t.hang({ o: .019, len: -.168, wide: .02, back: .010, open: .046, fall: -.02, curl: -.008, fl, rag: .034, amp: .005 }); return t.out(c, fl, { add: t.sweep([[[60,20,.012], [74,-8,.026], [66,-34,.022]], [[-60,20,.012], [-74,-8,.026], [-66,-34,.022]]],.0125,.003), k: .01, lo: [-.15,-.22,-.16], hi: [.15,.17,.14], tip: [.6,0] }); },
    'bowl cut': t => { const fl = [0,-.02,.012,0], c = t.cap({ side: .017, top: .021, fl, amp: .0025, lift: -.034, er: 0, nape: -.03, rag: .003, ramp: .008, front: .002 }); return t.out(c, fl, { f: (x, y, z) => smax(c.raw(x, y, z), MX(.0335 - y - .32 * MX(0,-z - .02) * -1 - (z < -.02 ? .06 * sstep(-.02,-.08, z) : 0),-.045 - y),.008), edge: (x, y, z) => (y - .0335 + (z < -.02 ? .06 * sstep(-.02,-.08, z) : 0) + .004) * 1.6, sym: 1 }); },
    mullet: t => { const fl = [0,-.02,.02,0], c = t.cap({ side: .009, top: .021, fl, amp: .0035, nape: -.05, rag: .007 }), h = t.hang({ o: .012, len: -.135, wide: -.006, back: .004, open: -.055, fall: -.06, curl: .006, fl: [0,-.02,.02,.06], rag: .012 }); return t.out(c, fl, { f: (x, y, z) => smin(c.f(x, y, z), smax(h.f(x, y, z), y - .02,.01),.01), edge: (x, y, z) => { const a = c.hem(x, y, z); return y < -.03 && z < -.03 ? MX(a, y + .148) : a; }, lo: [-.13,-.17,-.15], add: null }); },
    'mop top': t => { const fl = [.01,-.02,.02,0], c = t.cap({ side: .021, top: .026, fl, amp: .006, er: .012, nape: -.082, rag: .012, lift: -.010 }); return t.out(c, fl, { add: t.sweep([[[14,60,.008], [-8,36,.018], [-26,10,.010]], [[10,60,.008], [16,34,.018], [8,9,.010]], [[20,60,.008], [38,32,.018], [40,8,.009]], [[-10,66,.008], [-46,34,.020], [-60,4,.012]], [[40,66,.008], [62,32,.020], [66,2,.012]], [[-86,28,.014], [-94,-2,.016], [-92,-30,.010]], [[86,28,.014], [94,-2,.016], [92,-30,.010]]],.0145,.003), k: .010, tip: [.7,0], lo: [-.13,-.11,-.155] }); },
    'flat top': t => { const fl = t.frizz, c = t.cap({ side: .003, top: .03, y0: .03, fl, amp: 0, rag: .003, lift: .002 }); return t.out(c, fl, { f: (x, y, z) => { const tp = sdE(x, y - .06, z + .010,.088,.12,.092); return smax(smin(c.f(x, y, z), smax(tp, t.line(x, y, z,.002),.006),.01), y - .150 - .05 * z,.010) - .0016 * curls(x, y, z,225); }, edge: (x, y, z) => y > .07 ? .03 : c.hem(x, y, z), hi: [.13,.18,.13], paint: .7, h: .0058 }); },
    'crew cut': t => { const c = t.cap({ side: .0025, top: .0085, y0: .035, fl: t.A2, amp: .0012, rag: .004, lift: .002 }); return t.out(c, t.A2, { ...cap2, sym: 1 }); },
    curtains: t => { const fl = [0,-.02,.02,0], c = t.cap({ side: .010, top: .018, fl, amp: .003, nape: -.068, rag: .006 }); return t.out(c, fl, { add: t.sweep([1,-1].flatMap(s => [[[s * 3,66,.005], [s * 24,44,.017], [s * 46,12,.008]], [[s * 4,76,.005], [s * 48,46,.018], [s * 68,10,.008]], [[s * 8,84,.005], [s * 74,48,.016], [s * 88,14,.006]]]),.0145,.0035), k: .012, tip: [.5,0] }); },
    'side sweep': t => { const fl = [.046,-.02,.02,0], c = t.cap({ side: .013, top: .020, fl, amp: .003, er: .02, nape: -.084, rag: .009 }); return t.out(c, fl, { add: t.sweep([[[34,60,.005], [2,38,.016], [-34,6,.010]], [[36,66,.005], [-14,44,.018], [-50,-2,.013]], [[38,74,.005], [-34,52,.019], [-70,-4,.014]], [[42,82,.005], [-60,54,.018], [-88,-10,.012]], [[46,62,.004], [62,38,.012], [74,6,.005]]],.0155,.003), k: .012, tip: [.6,0] }); },
    'short curls': t => { const c = t.cap({ side: .006, top: .032, y0: .035, fl: t.mess, amp: 0, er: .029, nape: -.066, rag: 0 }); return t.out(c, t.mess, { f: (x, y, z) => smax(c.raw(x, y, z) - (.002 + .0055 * sstep(.02,.06, y)) * curls(x, y, z,172) - .004 * (nz2(x * 38 + 9 * y, z * 38 + 20 * y) - .5), c.cut(x, y, z),.010), edge: (x, y, z) => .0035 - c.cut(x, y, z), tip: [.4,0], hi: [.14,.19,.13] }); },
    'afro puffs': t => { const c = t.slick({ side: .008, top: .010, amp: .001 }), b = (x, y, z) => sdS(AB(x) - .078, y - .112, z + .022,.046) - .0032 * curls(x, y, z,225); return t.out(c, t.frizz, { f: (x, y, z) => smin(c.f(x, y, z), b(x, y, z),.008), edge: (x, y, z) => b(x, y, z) < .008 ? .03 : c.hem(x, y, z), lo: [-.15,-.1,-.14], hi: [.15,.2,.13], h: .006 }); },
    'high puff': t => { const c = t.slick({ side: .008, top: .010, amp: .001 }), b = (x, y, z) => sdE(x, y - .142, z + .046,.064,.052,.058) - .0032 * curls(x, y, z,225); return t.out(c, t.frizz, { f: mix2(c, b,.008), edge: edge2(c, b,.008), hi: [.13,.22,.13], h: .006 }); },
    // the old
    'set curls': t => { const c = t.cap({ side: .021, top: .027, fl: t.mess, amp: 0, er: .025, nape: -.07, rag: 0, lift: .003 }); return t.out(c, t.mess, { f: (x, y, z) => { const a = Math.atan2(x, z + .016), e = Math.asin(clamp((y - .03) / MX(.05, HY(x, y - .03, z + .016)),-1,1)); return smax(c.raw(x, y, z) - .0065 * AB(SN(a * 7 + (Math.floor(e * 4.6) & 1) * 1.57)) * AB(SN(e * 4.6 * Math.PI)) - .0016 * curls(x, y, z,210), c.cut(x, y, z),.010); }, edge: (x, y, z) => .006 - c.cut(x, y, z) * 2.5, lo: [-.14,-.1,-.15], hi: [.14,.18,.13] }); },
    wispy: t => { const fl = [.03,-.02,.02,0], c = t.cap({ side: .0055, top: .005, fl, amp: .003, lift: .012, nape: -.066, rag: .014 }); return t.out(c, fl, { tip: [1.15,0], line: .010, paint: .28 }); },
    'comb-over': t => { const cu = (x, y, z) => MX(y - .058 + .3 * MX(0, z), t.line(x, y, z,0), z + .012 - .5 * MX(0,-y),-.066 - y,.031 - t.ear(x, y, z)), f = (x, y, z) => t.S0(x, y, z) - .0075 - .003 * (nz2(z * 88, y * 9) - .5), L2 = t.sweep([0,1,2,3,4,5].map(i => [[96 - i * 6,26 + i * 4,.004], [20 - i * 34,86 - i * 3,.005], [-88 - i * 7,38 + i * 2,.003]]),.0062,.0026); return t.out({ cut: cu, f: (x, y, z) => smax(f(x, y, z), cu(x, y, z),.006) }, t.A2, { add: L2, k: .003, line: .014, paint: .22, tip: [.5,0], h: .0052 }); },
    // the small
    tufts: t => { const c = t.cap({ side: .0025, top: .0035, fl: t.A2, amp: .0015, lift: .002, rag: .006, nape: -.05 }), L2 = t.sweep([[[0,70,.002], [6,66,.022], [20,52,.026]], [[-10,80,.002], [-30,72,.020], [-44,58,.024]], [[10,82,.002], [40,76,.020], [60,62,.022]], [[180,78,.002], [178,70,.018], [170,58,.022]]],.009,.0015); return t.out(c, t.A2, { add: L2, k: .006, tip: [1.0,0], paint: .5 }); },
    sprout: t => { const c = t.cap({ side: .004, top: .0065, fl: t.back, amp: .001, rag: .004, nape: -.055 }), a = t.O(0,84,0), L2 = []; for (let i = 0; i < 7; i++) { const w = i * .898, k = i ? .030 : 0; L2.push(lock([a[0], a[1], a[2]], [a[0] + SN(w) * k * .4, a[1] + .040, a[2] + CS(w) * k * .4], [a[0] + SN(w) * k, a[1] + .052 - (i ? .012 : 0), a[2] + CS(w) * k],.0085,.0015,4)); } return t.out(c, t.back, { add: L2, k: .004, hi: [.13,.2,.13], h: .0052 }); },
    bunches: t => { const c = t.cap({ side: .011, top: .017, fl: t.A2, amp: .002, er: .027, nape: -.066, rag: .005 }), tl = t.tail(.080,.066,-.026,.110,.058,-.024,.124,.012,-.018,.0175); return t.out(c, t.A2, { f: (x, y, z) => smin(smin(c.f(x, y, z), tl(AB(x), y, z),.008), sdE(AB(x) - .090, y - .067, z + .026,.0075,.0125,.0125),.003), edge: (x, y, z) => tl(AB(x), y, z) < .008 ? y - .004 + .012 : c.hem(x, y, z), lo: [-.16,-.1,-.14], hi: [.16,.17,.13], sym: 1 }); },
    'finger waves': t => { const fl = [.042,-.02,.02,0], c = t.cap({ side: .0145, top: .0165, fl, amp: .001, er: .020, nape: -.082, rag: .004 }); return t.out(c, fl, { f: (x, y, z) => c.f(x, y, z) - .0042 * SN((y - AB(x - .042) * .35) * 135 + z * 22) * sstep(.10,.07, y), tip: [.4,0] }); },
  });
}
HAIRS.push(...Object.keys(HAIR2)); HAIRC.push('#e9e5dc', '#c3c4c8', '#6d6259', '#c8622e', '#2f8f83', '#7b4fa3', '#6a9a3f', '#5f1f2a'); HAIRN.push('white', 'silver', 'pepper and salt', 'copper', 'teal', 'purple', 'green', 'burgundy');
/** who wears what: b little ones, c children, t teens, a adults, e elders; f and m */
const HAIRFOR = { undercut: 'tafm', 'slicked back': 'taem', mohawk: 'tafm', cornrows: 'ctafm', locs: 'tafm', 'top knot': 'tam', 'single plait': 'ctaef', 'side plait': 'ctaf', 'plaited crown': 'ctaef', 'space buns': 'bctf', 'low bun': 'taef', beehive: 'aef', 'high ponytail': 'ctaf', 'side ponytail': 'ctaf', lob: 'ctaf', 'wavy bob': 'taef', 'long curls': 'ctaf', 'middle part': 'ctafm', 'half up': 'ctaf', layers: 'taf', 'bowl cut': 'bcm', mullet: 'tam', 'mop top': 'bctfm', 'flat top': 'ctam', 'crew cut': 'ctaem', curtains: 'ctam', 'side sweep': 'tafm', 'short curls': 'bctafm', 'afro puffs': 'bcf', 'high puff': 'ctaf', 'set curls': 'ef', wispy: 'bem', 'comb-over': 'em', tufts: 'bfm', sprout: 'bf', bunches: 'bcf', 'finger waves': 'aef' };

/* ---------- faces ----------
   More sliders, all neutral at .5, so whoever lacks them looks as before. A gentle warp of the sculpted head does the shapes,
   the shader paints marks and age, and five more muscles move brows, lips, nose and cheeks. */
const FEATS = { fore: 'Forehead', browH: 'Brow height', browA: 'Brow slant', eyeX: 'Eye distance', eyeY: 'Eye height', lid: 'Eyelids', bridge: 'Nose bridge', tip: 'Nose tip', mouthW: 'Mouth width', mouthY: 'Mouth height', lipU: 'Upper lip', chinW: 'Chin width', full: 'Cheek fullness', earS: 'Ear size', earO: 'Ears stick out' };
const SKINMARKS = ['none', 'beauty spot', 'mole by the nose', 'birthmark', 'dimples', 'scar on the brow', 'chin cleft'], FRECKS = ['none', 'freckles', 'very freckled'];
EYEC.push('#2b1a12', '#7f8a35', '#2f8580', '#8fb2d2', '#b1782a');
MAKEUP.push('coral', 'plum', 'blue shadow', 'golden', 'dark and dramatic'); LIPS.push('#e0694f', '#6e2743', '#c86a72', '#b45238', '#3b1420'); SHADOW.push('#c98a6a', '#6d4460', '#4f7fb0', '#c8993f', '#1b1417');
const MAKE2 = { 5: [.7,.35],6: [.85,.6],7: [.45,.75],8: [.6,.75],9: [.92,.9] };
{
  const f0 = faceOf, h0 = headF, k0 = headKey, k2 = v => ((v ?? .5) - .5) * 2;
  faceOf = (l, age, g) => {
    const m = f0(l, age, g); const kd = 1 - .5 * m.b; const ht = age === 'baby' ? null : hatOf(l); if (ht?.clip) m.hat = ht.clip.join('/');
    if (l.wr) m.old = MX(m.old, l.wr); m.X = null; let any = 0; for (const k in FEATS) if (AB((l[k] ?? .5) - .5) > .01) any = 1; if (!any) return m;
    m.ex += .0030 * k2(l.eyeX) * kd; m.ey += .0030 * k2(l.eyeY); m.by += .0030 * k2(l.eyeY) + .0032 * k2(l.browH) * kd; m.arch += .0022 * k2(l.browA); m.eu *= 1 + .16 * k2(l.lid); m.my += .0032 * k2(l.mouthY); m.mw *= 1 + .13 * k2(l.mouthW); const u = 1 + .42 * k2(l.lipU); m.lu *= u; m.ll *= 1 + (1 - u) * .35;
    m.X = { bridge: k2(l.bridge) * kd, tip: k2(l.tip) * kd, chinW: k2(l.chinW), full: k2(l.full), earS: k2(l.earS), earO: k2(l.earO), fore: k2(l.fore) }; return m;
  };
  headF = (m, nr) => {
    const f = h0(m, nr), X = m.X; if (!X) return f; const W = m.W, cy = -.0925 - .0045 * m.chin + .0085 * m.b, bump = (u, s) => Math.exp(-u * u / (s * s));
    return (x, y, z) => {
      let ax = AB(x), k = 0; if (z > .02) {
        if (ax < .03 && y > -.045 && y < .035) { const n = bump(ax,.014) * sstep(.05,.08, z); z -= (.0050 * X.bridge * bump(y + .004,.012) + .0016 * X.tip * bump(y + .026,.010)) * n; y -= .0042 * X.tip * bump(y + .026,.013) * n * sstep(.075,.092, z); }
        if (y < -.058) { const c = bump(y - cy,.024) * sstep(-.058,-.082, y); x /= 1 + .32 * X.chinW * c; ax = AB(x); }
        if (y > .035) z -= .0048 * X.fore * bump(y - .062,.026) * bump(ax,.05) * sstep(.02,.06, z);
      }
      if (y < 0 && y > -.09 && z > -.02 && z < .08) k = .0056 * X.full * bump(y + .046,.024) * bump(ax - .044,.022) * bump(z - .035,.035);
      if (ax > .066 * W && z < .03 && z > -.045 && y > -.05 && y < .045) { const s = 1 - .25 * X.earS * sstep(.066 * W,.080 * W, ax); y = -.002 + (y + .002) * s; z = -.010 + (z + .010) * s; const o = sstep(.070 * W,.092 * W, ax) * sstep(.02,-.03, z); x -= Math.sign(x) * .0110 * X.earO * o; }
      return f(x, y, z) - k;
    };
  };
  headKey = (l, age, g) => { let s = k0(l, age, g); for (const k of ['bridge', 'tip', 'chinW', 'full', 'earS', 'earO', 'fore']) s += ',' + Math.round(k2(l[k]) * 10); for (const k of ['eyeX', 'eyeY', 'lid', 'mouthY', 'mouthW', 'lipU']) s += ',' + Math.round(k2(l[k]) * 10); return l.wr ? s + 'w' + l.wr : s; };
}
/** more uniforms of a face: the muscles of the moment, and its marks */
const faceExtra = (l, m) => ({ uM1: V4(0,0,0,0), uM2: V4(l.mark || 0, m.X ? ((l.browA ?? .5) - .5) * 2 : 0,0, l.freck > 1 ? 1 : 0) });
PARS_FACE += ` uniform vec4 uM1,uM2;`;
// uM1 = inner brows up, one side more than the other, nose and cheeks screwed up, lips pursed; uM2 = mark, slant of the brows, blush, many freckles
VERT_FACE = VERT_FACE.replace(/\}\s*$/, ` float mo=exp(-sq((p.y-uF3.x)/.013)-sq(ax/.030))*smoothstep(.05,.075,p.z); transformed.x-=p.x*.30*mo*uM1.w; transformed.z+=.0050*mo*uM1.w*exp(-sq(ax/.013)); transformed.y+=sx*uM1.y*.0048*c;
  float nw=exp(-sq((ax-.012)/.010)-sq((p.y+.026)/.012))*smoothstep(.06,.085,p.z)*uM1.z; transformed.y+=.0022*nw; transformed.x+=sx*.0008*nw; float ck=exp(-sq((ax-.034)/.016)-sq((p.y+.018)/.013))*fz*uM1.z; transformed+=vec3(0.,.0022,.0018)*ck; }`);
{
  const rep = (a, b) => { if (!FRAG_FACE.includes(a)) console.error('face shader: ' + a); FRAG_FACE = FRAG_FACE.replace(a, () => b); };
  rep('float warm=', `if(uM2.x>.5&&uM2.x<1.5) C=mix(C,vec3(.10,.05,.035),smoothstep(.0013+px,.0010,length(p.xy-vec2(.0272,-.0465)))*fz); if(uM2.x>1.5&&uM2.x<2.5){ float ml=length(p.xy-vec2(-.0185,-.0345)); C=mix(C,C*vec3(.42,.30,.26),smoothstep(.0021+px,.0015,ml)*fz); kH+=.0007*smoothstep(.0025,.0,ml)*fz; }
  if(uM2.x>2.5&&uM2.x<3.5){ vec2 bq=p.xy-vec2(-.043,-.012); float bm2=length(bq*vec2(1.,.8))+(vn(p*170.)-.5)*.007; C=mix(C,C*vec3(.80,.52,.50),smoothstep(.0088,.0068,bm2)*fz*.8); } if(uM2.x>5.5) { kH-=.0016*exp(-sq(ax/.0022))*smoothstep(-.082,-.088,p.y)*smoothstep(-.106,-.098,p.y)*fz; C*=1.-.16*exp(-sq(ax/.0018))*smoothstep(-.082,-.088,p.y)*smoothstep(-.106,-.098,p.y)*fz; }
  float warm=`);
  rep('+.5*smoothstep(.03,.008,distance(q,vec3(.082,0.,-.01)))', `+uM2.z*1.3*smoothstep(.040,.004,distance(q,vec3(.040,-.026,.068)))+.5*smoothstep(.03,.008,distance(q,vec3(.082,0.,-.01)))+uM2.z*.5*smoothstep(.034,.004,distance(q,vec3(.082,0.,-.01)))`);
  rep('float old=uF5.z, fr=', `if(uM2.w>.5){ float f2=.75*smoothstep(.68,.76,vn(p*330.+7.))*smoothstep(.0014,.0004,px); C*=mix(vec3(1.),vec3(.76,.58,.46),f2*fz*smoothstep(.060,.03,abs(p.y+.008))); } float old=uF5.z, fr=`);
  rep('+max(uEx.x,0.)*.0012*uu;', '+max(uEx.x,0.)*.0012*uu+max(uM1.z,0.)*.0022*uu;');
  rep('+uEx.z*(.0035-.0052*bu);', '+uEx.z*(.0035-.0052*bu)+uM1.x*(.0062*pow(1.-bu,1.4)-.0012*bu)+uM1.y*(p.x<0.?-1.:1.)*.0040+uM2.y*.0024*(bu-.4)-max(uM1.z,0.)*.0016;');
  rep('// nose', `if(uM1.x>.05) { float fw=smoothstep(.5,1.,sin((p.y+.35*ax)*430.))*smoothstep(.038,.043,p.y)*smoothstep(.062,.054,p.y)*smoothstep(.026,.012,ax); kH-=.0007*fw*uM1.x; C*=1.-.10*fw*uM1.x; } if(uM1.z>.05){ float nl2=smoothstep(.45,1.,sin(p.y*560.+ax*200.))*smoothstep(-.012,-.004,p.y)*smoothstep(.016,.008,p.y)*smoothstep(.013,.006,ax); kH-=.0008*nl2*uM1.z; C*=1.-.13*nl2*uM1.z; }
   if(uM2.x>4.5&&uM2.x<5.5&&p.x>0.){ float sc2=smoothstep(.0011+px,.0004,abs(p.x-.036-(p.y-uF4.x)*.35))*smoothstep(.009,.007,abs(p.y-uF4.x)); C=mix(C,diffuseColor.rgb*vec3(1.1,.95,.9),sc2); }
   // nose`);
  rep('// lines of age', `if(uM2.x>3.5&&uM2.x<4.5){ float dm=length(vec2(ax-uF3.y-.0135,p.y-uF3.x-.0045)*vec2(1.,.7)); float dk=(.35+.65*max(uEx.x,0.))*smoothstep(.0042,.0008,dm); kH-=.0016*dk; C*=1.-.22*dk; }
   // lines of age`);
}
/* ---------- expressions ----------
   Each: smile, brows, lips open, [inner brows, one side, nose, pursed], blush, tired. They fade by themselves. */
const LOOKS = {
  joy: [1,.15,.35, [0,0,.35,0],.15], worry: [-.35,.55,0, [1,0,0,.15],0], disgust: [-.75,-.55,.1, [0,.55,1,.1],0], pride: [.55,.5,0, [-.2,.1,0,0],0,.22], shyness: [.45,.35,0, [.6,.2,0,.25],1], weary: [-.2,.1,0, [.45,0,0,0],0,.5],
  surprise: [.05,1,.75, [.35,0,0,.55],0], anger: [-.8,-1,.05, [-.6,0,.5,.1],.1], sorrow: [-.95,.35,.05, [1.2,0,.1,0],.1,.2], love: [.8,.3,0, [.45,0,.1,0],.7,.15], smirk: [.45,.1,0, [0,1.1,.1,0],0], doubt: [-.1,.1,0, [0,1.3,0,.45],0], kiss: [.1,.2,0, [.2,0,0,1.3],.6,.35], pain: [-.7,-.4,.3, [.7,0,1,0],0,.4],
};
const FACE_OF = { '😄': 'joy', '😂': 'joy', '🎉': 'joy', '😊': 'joy', '🤗': 'joy', '😍': 'love', '❤️': 'love', '💞': 'love', '💋': 'kiss', '😉': 'smirk', '😏': 'smirk', '😳': 'shyness', '🙈': 'shyness', '😟': 'worry', '😰': 'worry', '😨': 'worry', '👻': 'surprise', '😱': 'surprise', '❗': 'surprise', '❕': 'surprise', '💡': 'surprise', '🤢': 'disgust', '🤮': 'disgust', '🦨': 'disgust', '💩': 'disgust', '🗑️': 'disgust', '😤': 'anger', '😠': 'anger', '😡': 'anger', '💢': 'anger', '😢': 'sorrow', '😭': 'sorrow', '💔': 'sorrow', '🥀': 'sorrow', '😴': 'weary', '🥱': 'weary', '🤔': 'doubt', '❓': 'doubt', '🙄': 'doubt', '💪': 'pride', '🏆': 'pride', '⭐': 'pride', '👑': 'pride', '🤕': 'pain', '🤒': 'pain' };
/** p makes this face for some seconds of real time */
function grimace(p, k, s = 2.6) { if (p && LOOKS[k]) { p._fc = k; p._fcT = performance.now() + s * 1000; } }
{
  const a0 = animate, z = [0,0,0,0];
  animate = (r, name, t, dt, y) => {
    const L2 = r.look2 && LOOKS[r.look2]; if (L2) { const f = r.face; f.s = L2[0]; f.b = L2[1]; if (L2[2] > f.o) f.o = L2[2]; if (L2[5]) f.tired = MX(f.tired || 0, L2[5]); }
    a0(r, name, t, dt, y); const u = r.m1; if (!u) return; const T1 = L2 ? L2[3] : r.rest || z, k = 1 - Math.exp(-dt * 9), v = u.value; v.x += (T1[0] - v.x) * k; v.y += (T1[1] - v.y) * k; v.z += (T1[2] - v.z) * k; v.w += (T1[3] - v.w) * k; r.m2.value.z += ((L2 ? L2[4] : r.rest?.[4] || 0) - r.m2.value.z) * k * .5;
  };
}

/* ---------- hats and things in the hair ----------
   f(c) = shape in head space, c = {S: distance to the scalp, W, hair: distance to the hair, d: hair style}; clip = [height of the rim, its slope]:
   above it the hair lies flat under the hat. id = cloth in the shader, band = [from, to, slope], a = ages, g = 1 she 2 he, k = kind (w winter, s sun, p party, u work, h in the hair, x silly) */
/** a thin plate with a round edge: o = distance to its outline, v = height above it */
const plate = (o, v, cut) => MX(HY(MX(o,0), v) - .0046, o - .0046, cut);
const HATS = {
  none: 0,
  beanie: { id: 61, clip: [.036,.16], rib: .068, f: c => (x, y, z) => { const r = .036 + .16 * z, u = y - r; return smin(smax(sdE(x, y - .052, z + .020,.092 * c.W,.096,.105),-u,.004), smax(c.S(x, y, z) - .0205, MX(-u, u - .032),.006),.004); }, a: 'bctge', k: 'w', p: 25 },
  'bobble hat': { id: 61, clip: [.036,.16], rib: .066, band: [.142,.3,0], f: c => (x, y, z) => { const r = .036 + .16 * z, u = y - r; return MN(smin(smax(sdE(x, y - .050, z + .018,.092 * c.W,.094,.104),-u,.004), smax(c.S(x, y, z) - .0205, MX(-u, u - .030),.006),.004), sdS(x, y - .165, z + .030,.029) - .003 * nz2(x * 400 + z * 300, y * 400)); }, a: 'bctge', k: 'w', p: 30 },
  cap: { id: 62, clip: [.050,.05], seam: .050, f: c => { const vis = (x, y, z) => plate((HY(x / .070, (z - .070) / .084) - 1) * .068, (y - .056 + 7 * x * x + .22 * (z - .09)) * .72,.058 - z); return (x, y, z) => { const u = y - .050 - .05 * z; let d = smax(sdE(x, y - .055, z + .010,.090 * c.W,.088,.108),-u,.004); d = smin(d, smax(c.S(x, y, z) - .0125, MX(-u, u - .05),.006),.02); return MN(smin(d, vis(x, y, z),.008), sdE(x, y - .143, z + .010,.008,.004,.008)); }; }, a: 'bctge', k: 's', p: 20 },
  'flat cap': { id: 64, clip: [.050,.07], f: c => (x, y, z) => { const u = y - .050 - .07 * z; let d = smax(c.S(x, y, z) - .013, MX(-u, u - .05),.006); d = smin(d, smax(sdE(x, y - .082 + .28 * (z - .01), z - .004,.100 * c.W,.042,.122),-u,.006),.03); return smin(d, plate((HY(x / .062, (z - .078) / .060) - 1) * .06, (y - .057 + 7 * x * x + .32 * (z - .09)) * .72,.055 - z),.01); }, a: 'ctge', k: 's', p: 35 },
  beret: { id: 64, clip: [.052,.05], f: c => (x, y, z) => { const u = y - .052 - .05 * z, ca = CS(.34), sa = SN(.34), X = (x - .018) * ca + (y - .108) * sa, Y = -(x - .018) * sa + (y - .108) * ca; let d = smax(c.S(x, y, z) - .010, MX(-u, u - .035),.005); d = smin(d, sdE(X, Y, z + .012,.122,.033,.118),.022); return MN(d, sdC(x, y, z,.030,.138,-.012,.036,.152,-.014,.0035,.002)); }, a: 'bctge', k: 's', p: 30 },
  'straw hat': { id: 63, clip: [.052,.05], band: [.054,.076,.05], f: c => (x, y, z) => { const Z = z + .010, u = y - .052 - .05 * z, r = HY(x, Z / 1.12); const cr = smax(sdE(x, y - .055, Z,.089 * c.W,.5,.103), y - .124 - .02 * z,.016), br = MX(AB(u - .001 - 1.1 * MX(0, r - .12) ** 2) - .0046, r - .168); return MN(smax(cr,-u,.003), br); }, a: 'bctge', k: 's', p: 28 },
  'sun hat': { id: 63, clip: [.050,.06], band: [.052,.082,.06], f: c => (x, y, z) => { const Z = z + .010, u = y - .050 - .06 * z, r = HY(x, Z / 1.08), an = Math.atan2(x, Z), wv = .010 * SN(an * 3 + 1) * sstep(.12,.22, r); const cr = smax(sdE(x, y - .055, Z,.092 * c.W,.085,.106),-u,.003), br = MX(AB(u + .30 * MX(0, r - .115) - wv) - .0050, r - .222) * .85; return MN(cr, br); }, a: 'ctge', k: 's', g: 1, p: 45, lo: -.26, hi: .26, h: .0078 },
  fedora: { id: 64, clip: [.054,.05], band: [.055,.079,.05], f: c => (x, y, z) => { const Z = z + .010, u = y - .054 - .05 * z, r = HY(x, Z / 1.16), pin = .020 * Math.exp(-((x / .020) ** 2)) * sstep(-.06,.02, Z) + .013 * sstep(.05,.085, Z) * sstep(.018,.045, AB(x)); const cr = smax(sdE(x, y - .055, Z,.088 * c.W - pin * sstep(.09,.13, y) * .5,.4,.104), y - .152 + pin + .10 * MX(0,-Z),.013), br = MX(AB(u - .75 * MX(0, r - .115) * (Z > 0 ? -.35 * sstep(0,.09, Z) + .4 * (1 - sstep(0,.09, Z)) : .55)) - .0046, r - .152); return MN(smax(cr,-u,.003), br); }, a: 'tge', k: 's', p: 85 },
  'top hat': { id: 64, clip: [.058,.03], band: [.060,.092,.03], f: c => (x, y, z) => { const Z = z + .010, u = y - .058 - .03 * z, r = HY(x, Z / 1.13), h = (y - .06) / .16, cr = smax((r - (.086 + .010 * (h - .4) ** 2 * 3) * c.W) * .9, y - .218,.006), br = MX(AB(u - .30 * MX(0, AB(x) - .095)) - .0046, r - .136); return MN(smax(cr,-u,.003), br); }, a: 'bctge', k: 'p', p: 140, top: .24 },
  bowler: { id: 64, clip: [.056,.03], band: [.058,.080,.03], f: c => (x, y, z) => { const Z = z + .010, u = y - .056 - .03 * z, r = HY(x, Z / 1.12); return MN(smax(sdE(x, y - .062, Z,.091 * c.W,.096,.104),-u,.003), MX(AB(u - .55 * MX(0, r - .118)) - .0046, r - .134)); }, a: 'tge', k: 'p', g: 2, p: 90 },
  'cowboy hat': { id: 64, h: .0068, clip: [.054,.04], band: [.055,.070,.04], f: c => (x, y, z) => { const Z = z + .010, u = y - .054 - .04 * z, r = HY(x, Z / 1.18), ax = AB(x), pin = .022 * Math.exp(-((x / .022) ** 2)); const cr = smax(sdE(x, y - .055, Z, (.090 - .012 * sstep(.09,.15, y)) * c.W,.4,.106), y - .164 + pin + .30 * MX(0, Z - .02),.012), br = plate((r - .158) * .8, (u - .62 * MX(0, ax - .096) + .16 * MX(0, AB(Z) - .10)) * .75,-9); return MN(smax(cr,-u,.003), br); }, a: 'bctge', k: 'x', p: 95, lo: -.23, hi: .23, top: .22 },
  'bucket hat': { id: 62, clip: [.052,.05], seam: .052, f: c => (x, y, z) => { const Z = z + .010, u = y - .052 - .05 * z, r = HY(x, Z / 1.12); return MN(smax(smax(sdE(x, y - .055, Z,.091 * c.W,.4,.105), y - .128,.010),-u,.003), MX(AB(r - .092 - .62 * MX(0,.006 - u)) * .8 - .0046, u - .006,-.038 - u)); }, a: 'bctge', k: 's', p: 24 },
  'paper crown': { id: 66, open: 1, f: c => (x, y, z) => { const Z = z + .012, r = HY(x, Z / 1.10), an = Math.atan2(x, Z), tp = .138 + .022 * (AB(((an / .5236) % 1 + 1) % 1 - .5) * 2 - .5) * 2; return MX(AB(r - .100 * c.W) - .0022, y - tp,.080 - y); }, a: 'bctge', k: 'p', p: 5, h: .0052 },
  'chef hat': { id: 67, clip: [.054,.05], gather: .112, f: c => (x, y, z) => { const Z = z + .010, u = y - .054 - .05 * z, an = Math.atan2(x, Z); const b2 = smax(sdE(x, y - .055, Z,.090 * c.W,.5,.105), y - .118,.004); return MN(smax(b2,-u,.003), smin(sdE(x, y - .150, Z,.108,.046,.116) - .0035 * SN(an * 13), sdS(x - .02, y - .178, Z + .01,.06),.03)); }, a: 'ctge', k: 'u', p: 20, top: .26 },
  'peaked cap': { id: 65, clip: [.054,.05], band: [.055,.080,.05], f: c => (x, y, z) => { const Z = z + .010, u = y - .054 - .05 * z; const b2 = smax(sdE(x, y - .055, Z,.090 * c.W,.5,.105), y - .092,.004), tp = sdE(x, y - .104 - .10 * z, Z - .004,.112,.021,.120), vis = plate((HY(x / .062, (z - .074) / .062) - 1) * .06, (y - .054 + 7 * x * x + .55 * (z - .09)) * .72,.058 - z); return MN(smin(smax(b2,-u,.003), tp,.012), vis, sdE(x, y - .092, Z - .108,.013,.014,.006)); }, a: 'ctge', k: 'u', p: 40 },
  'hard hat': { id: 65, clip: [.054,.03], f: c => (x, y, z) => { const Z = z + .010, u = y - .054 - .03 * z, r = HY(x, Z / 1.12); return MN(smin(smax(sdE(x, y - .054, Z,.099,.096,.116),-u,.003), MX(AB(x) - .013, sdE(x, y - .054, Z,.104,.103,.122),-u),.005), MX(AB(u - .002 + .25 * MX(0, Z - .09)) - .0036, r - .118 - .022 * sstep(.02,.09, Z))); }, a: 'bctge', k: 'u', p: 25 },
  'party hat': { id: 62, clip: [.088,.0], seam: 9, band: [.205,.4,0], f: c => (x, y, z) => { const Z = z + .012, h = clamp((y - .090) / .125,0,1), r = HY(x, Z); return MN(MX((r - .066 * (1 - h) - .001) * .85,.090 - y, y - .216), sdS(x, y - .218, Z,.0135) - .003 * nz2(x * 500, y * 500 + z * 400)); }, a: 'bctge', k: 'p', p: 3, top: .25, h: .0052 },
  'night cap': { id: 67, clip: [.046,.12], gather: 9, band: [.046,.068,.12], f: c => { const tl = lock([.0,.125,-.03], [.085,.185,-.045], [.135,.070,-.035],.050,.010,6); return (x, y, z) => { const u = y - .046 - .12 * z; let d = smax(sdE(x, y - .055, z + .014,.090 * c.W,.092,.105),-u,.004); d = smin(d, smax(c.S(x, y, z) - .018, MX(-u, u - .022),.008),.004); d = smin(d, tl(x, y, z),.02); return MN(d, sdS(x - .137, y - .056, z + .034,.019) - .003 * nz2(x * 420, y * 420)); }; }, a: 'bctge', k: 'x', p: 12, hi: .18, top: .21 },
  'shower cap': { id: 65, clip: [.046,.16], gather: .06, f: c => (x, y, z) => { const u = y - .046 - .16 * z, an = Math.atan2(x, z + .02); let d = smax(sdE(x, y - .060, z + .026,.104 * c.W,.098,.118) - .0026 * SN(an * 17) * sstep(.14,.07, y),-u,.004); return smin(d, smax(c.S(x, y, z) - .013 - .0016 * SN(an * 40), MX(-u, u - .010),.004),.006); }, a: 'ctge', k: 'x', p: 4 },
  'swimming cap': { id: 65, clip: [.030,.30], band: [.085,.094,.3], f: c => (x, y, z) => smax(c.S(x, y, z) - .0085,.030 + .30 * z - y,.003), a: 'ctge', k: 's', p: 9 },
  headscarf: { id: 68, clip: [-9,0], f: c => (x, y, z) => { const S = c.S(x, y, z); let d = S - .017; d = smin(d, sdC(x, y, z,0,-.04,-.018,0,-.125,-.030,.078,.086),.04); d = smin(d, sdE(x, y + .135, z - .012,.098,.040,.092),.05); d = smax(d,-sdE(x, y + .012, z - .115,.0625 * c.W,.079,.078),.010); d = smax(d,-.158 - y,.008); return d - .0022 * SN((y * 1.0 - AB(x) * .7) * 160) * sstep(-.05,-.1, y); }, a: 'ctge', k: 'h', g: 1, p: 15, lo2: -.18 },
  'tied headscarf': { id: 68, clip: [.052,.20], f: c => { const kn = lock([.012,.005,-.118], [.030,-.03,-.150], [.026,-.075,-.142],.012,.006,4), k3 = lock([-.008,.005,-.118], [-.026,-.03,-.146], [-.034,-.068,-.138],.012,.006,4); return (x, y, z) => { const u = y - .056 - .20 * z; let d = smax(c.S(x, y, z) - .0125,-u,.004); return smin(d, MN(sdE(x, y - .010, z + .118,.015,.012,.012), kn(x, y, z), k3(x, y, z)),.008); }; }, a: 'bctge', k: 'h', g: 1, p: 12, lo3: -.17 },
  headband: { id: 61, open: 1, rib: 9, f: c => (x, y, z) => smax(MN(c.S(x, y, z) - .010, c.hair(x, y, z) - .0045), AB(y - .050 - .20 * z) - .0145,.006), a: 'bctge', k: 'w', p: 12 },
  sweatband: { id: 69, open: 1, band: [.046,.056,.02], f: c => (x, y, z) => smax(MN(c.S(x, y, z) - .0085, c.hair(x, y, z) - .0035), AB(y - .051 - .02 * z) - .0125,.005), a: 'ctge', k: 'u', p: 6 },
  'hair band': { id: 65, open: 1, f: c => (x, y, z) => smax(MN(c.S(x, y, z) - .008, c.hair(x, y, z) - .0035), MX(AB(z - .012 + .10 * (y - .1)) - .0065,-.004 - y),.004), a: 'bctge', k: 'h', g: 1, p: 5 },
  bow: { id: 65, open: 1, f: c => { const o = c.at(38,52,0), b = [o[0], o[1], o[2]]; return (x, y, z) => { const X = x - b[0], Y = y - b[1], Z = z - b[2], ca = CS(.5), sa = SN(.5), u = X * ca - Y * sa, v = X * sa + Y * ca, au = AB(u); return MN(sdE(au - .024, v, Z,.020,.017 - .006 * sstep(.03,.006, au),.0095) + .0012 * SN(v * 500), sdS(u, v, Z,.0085)); }; }, a: 'bctg', k: 'h', g: 1, p: 6, h: .0044 },
  'flower in the hair': { id: 68, open: 1, core: 1, f: c => { const o = c.at(74,24,.003); return (x, y, z) => { const X = z - o[2], Y = y - o[1], Z = x - o[0], a = Math.atan2(X, Y), r = HY(X, Y), pr = .021 + .0065 * CS(a * 5); return MN(smax(r - pr, AB(Z - .004 - r * .25) - .0035,.003), sdS(X, Y, Z - .007,.0068)); }; }, a: 'bctge', k: 'h', g: 1, p: 4, h: .0042 },
  'flower crown': { id: 68, open: 1, f: c => { const L2 = Array.from({ length: 13 }, (_, i) => { const a = i * 27.7, o = c.at(a,44 + 13 * CS(a * Math.PI / 180),.002); return [...o, i % 3 ? .0125 : .0165]; }); return (x, y, z) => { let d = 9; for (const [a, b, e, r] of L2) { const q = HY(x - a, y - b, z - e); if (q - r < d) d = q - r * (.90 + .16 * SN((x - a) * 520 + 1) * SN((y - b) * 520) * SN((z - e) * 520 + 2)); } return MN(d, smax(MN(c.S(x, y, z) - .007, c.hair(x, y, z) - .003), AB(y - .068 - .20 * z) - .0035,.003)); }; }, a: 'bctge', k: 'h', g: 1, p: 18, h: .0052 },
  tiara: { id: 66, open: 1, f: c => (x, y, z) => { const a = Math.atan2(x, z), sc = .011 + .017 * Math.exp(-((x / .022) ** 2)) + .005 * AB(SN(a * 9)); return smax(MX(AB(MN(c.S(x, y, z) - .010, c.hair(x, y, z) - .004)) - .0034, y - .078 - .10 * MX(0,.09 - z) - sc), MX(.072 + .10 * MX(0,.09 - z) - y,.012 - z),.002); }, a: 'bctg', k: 'p', g: 1, p: 60, h: .0042 },
  headphones: { id: 65, open: 1, band: [-.05,.035,0], f: c => (x, y, z) => { const ax = AB(x); return MN(smax(AB(MN(c.S(x, y, z) - .012, c.hair(x, y, z) - .006)) - .0035, MX(AB(z + .012) - .0095,.03 - y),.003), smax(sdE(ax - .094 * c.W, y + .002, z + .010,.017,.034,.031),.080 * c.W - ax,.004)); }, a: 'ctge', k: 'x', p: 45, h: .0056 },
  'cat ears': { id: 64, open: 1, band: [.150,.3,0], f: c => (x, y, z) => { const ax = AB(x), u = clamp((y - .100) / .060,0,1), e = MX(AB(ax - .046 - .010 * u) - .024 * (1 - u), AB(z + .002) - .0045 - .003 * (1 - u),.100 - y) * .8; return MN(smax(MN(c.S(x, y, z) - .008, c.hair(x, y, z) - .0035), MX(AB(z - .002) - .005,.01 - y),.003), e); }, a: 'bctg', k: 'x', p: 8, h: .005 },
  antlers: { id: 64, open: 1, f: c => { const L2 = []; for (const s of [1,-1]) { L2.push(lock([s * .038,.105,0], [s * .070,.150,-.01], [s * .078,.215,0],.0085,.004,4), lock([s * .062,.145,-.006], [s * .090,.160,0], [s * .112,.185,.004],.0068,.0035,3), lock([s * .073,.178,-.004], [s * .060,.195,.008], [s * .050,.212,.014],.006,.003,3)); } return (x, y, z) => { let d = smax(MN(c.S(x, y, z) - .008, c.hair(x, y, z) - .0035), MX(AB(z - .002) - .005,.01 - y),.003); for (const l of L2) d = MN(d, l(x, y, z)); return d; }; }, a: 'bctge', k: 'x', p: 9, top: .24, h: .0052 },
  veil: { id: 0, open: 1, a: 'g', k: 'p', g: 1, p: 120 },
};
const HATK = Object.keys(HATS), hatOf = l => HATS[typeof l.hat === 'number' ? HATK[l.hat] : l.hat] || null;
{ // hair under a hat lies flat; long hair still falls out below
  const o0 = hairOf; hairOf = (style, m, over) => {
    const d = o0(style, m, over); if (!d || !m.hat) return d; const [a, b] = m.hat.split('/').map(Number), S0 = skullF(m), f = d.f, e = d.edge; if (a < -1) { d.f = (x, y, z) => smax(f(x, y, z), MX(S0(x, y, z) - .009,-.075 - y),.004); d.edge = () => .03; d.lo = [-.12,-.1,-.14]; d.hi = [.12,.15,.12]; return d; }
    d.f = (x, y, z) => smax(f(x, y, z), MN(y - a - b * z + .004, S0(x, y, z) - .0075),.004); d.edge = (x, y, z) => y > a + b * z - .012 ? .03 : e(x, y, z); d.hi = [d.hi[0],.145,.13]; return d;
  };
}
/* ---------- things worn round the neck, on the ears and over the clothes ---------- */
const NECKS = ['none', 'scarf', 'neckerchief', 'pearls', 'pendant', 'choker', 'bow tie', 'necktie', 'stethoscope', 'medal', 'badge', 'garland', 'shawl'], EARS = ['none', 'studs', 'hoops', 'drops', 'pearls'], OVERS = ['none', 'apron', 'sash', 'safety vest', 'cape'], METAL = ['#d9b04c', '#c9ccd1'];
const metalMat = i => charMats['m' + i] || (charMats['m' + i] = stdMat({ color: METAL[i], roughness: .22, metalness: .75 }, { snow: false }));
GLASSES.push('half-moon', 'big and round', 'hearts', 'pilot', 'monocle', 'rimless'); BEARDS.push('long beard', 'walrus', 'handlebar', 'chin curtain', 'soul patch', 'mutton chops', 'braided');
const PRICES = { neck: [0,18,8,60,45,12,25,25,0,0,0,10,40], over: [0,15,30,20,25] };
{ // spectacles 5 and up: outline as a function of the angle
  const SPEC = { 5: { a: .0225, b: .0125, pw: 3, dy: -.011, cut: 1, r: .0011 }, 6: { a: .0285, b: .0268, pw: 2, dy: -.001, r: .0024 }, 7: { a: .0255, b: .0235, heart: 1, dy: -.001, r: .0020 }, 8: { a: .0278, b: .0238, pw: 2.4, drop: .20, dy: -.003, r: .0010 }, 9: { a: .0205, b: .0205, pw: 2, one: 1, dy: -.001, r: .0013 }, 10: { a: .0230, b: .0150, pw: 3.4, dy: -.001, r: .0006 } };
  const g0 = glassesGeo; glassesGeo = (k, m) => {
    const o = SPEC[k]; if (!o) return g0(k, m); const I0 = new THREE.Matrix4(), fr = [], zf = x => .0965 - .0026 * (x / .05) ** 2 * 2.75, tube = (pts, r, cl) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, cl), cl ? 44 : 12, r,6, cl);
    const at = (s, a) => { let c = CS(a), n = SN(a), r = 1 / Math.pow(AB(c) ** (o.pw || 2) + AB(n) ** (o.pw || 2),1 / (o.pw || 2)), x = c * r * o.a, y = n * r * o.b; if (o.heart) { const h = a - Math.PI / 2; x = -.0165 * SN(h) ** 3 * 1.55; y = .0165 * (.8125 * CS(h) - .3125 * CS(2 * h) - .125 * CS(3 * h) - .0625 * CS(4 * h)) * 1.5 + .002; } if (o.drop && y < 0) { x += o.drop * y * (c > 0 ? -.1 : .5) * -1 * (c < 0 ? 1 : 0); y *= 1.12; } if (o.cut) y = MN(y,.0035); return new THREE.Vector3(s * (m.ex + .0018 + x), m.ey + o.dy + y, zf(m.ex + x)); };
    const sides = o.one ? [1] : [1,-1]; for (const s of sides) { fr.push([tube(Array.from({ length: 30 }, (_, i) => at(s, i / 30 * 6.2832)), o.r, true), I0,0]); if (o.one) { fr.push([tube([at(1,-.4), new THREE.Vector3(.056,-.035,.068), new THREE.Vector3(.062,-.075,.045), new THREE.Vector3(.055,-.125,.040)],.0008, false), I0,0]); continue; } const h = at(s,.3); fr.push([tube([h, new THREE.Vector3(s * .074, h.y + .003,.066), new THREE.Vector3(s * .0805 * m.W,.008,.02), new THREE.Vector3(s * .083 * m.W,.006,-.012), new THREE.Vector3(s * .0815 * m.W,-.012,-.026)], MX(.0010, o.r * .85), false), I0,0]); }
    if (!o.one) { const a = at(1,2.8), b = at(-1,2.8); fr.push([tube([a, new THREE.Vector3(0, a.y + .003, a.z + .0024), b], MX(.0010, o.r), false), I0,0]); if (o.drop) { const c = at(1,2.2), d = at(-1,2.2); fr.push([tube([c, new THREE.Vector3(0, c.y + .001, c.z + .002), d],.0010, false), I0,0]); } }
    const p = [], n = [], ix = []; for (const s of sides) { const q = p.length / 3; let cx = 0, cy = 0; for (let i = 0; i < 28; i++) { const v = at(s, i / 28 * 6.2832); cx += v.x / 28; cy += v.y / 28; } p.push(cx, cy, zf(AB(cx)) + .0015); n.push(0,.1,1); for (let i = 0; i <= 28; i++) { const v = at(s, i / 28 * 6.2832); p.push(v.x, v.y, v.z); n.push((v.x - cx) * 9,.1 + (v.y - cy) * 9,1); if (i) s > 0 ? ix.push(q, q + i, q + i + 1) : ix.push(q, q + i + 1, q + i); } }
    const lens = new THREE.BufferGeometry(); lens.setAttribute('position', new THREE.Float32BufferAttribute(p,3)); lens.setAttribute('normal', new THREE.Float32BufferAttribute(n,3)); lens.setIndex(ix); return [joinRigid(fr), lens];
  };
}
{ // beards 5 and up
  const b0 = beardOf; beardOf = (k, m, nr) => {
    if (k < 5) return b0(k, m, nr); const H1 = headF(m, nr), my = m.my, cy = -.0925 - .0045 * m.chin + .0085 * m.b, lip = (x, y) => 1 - HY(x / (m.mw * .96), (y - my + .002) / .0068);
    const mo = (x, y, w = 1.12, d = 0) => { const ax = AB(x); return MX(ax - m.mw * w + (y - my) * .25, y + .0415 + ax * .22, my + .005 - d - MX(0, ax - .008) * .3 - y); }, full = (x, y, z) => MX(y + .044 - (AB(x) - .026) * .95,-.002 - z + MX(0, y + .05) * .2, y), chops = (x, y, z) => MX(y + .040 - (AB(x) - .026) * 1.3,-.002 - z, y,.036 - AB(x) - (y < -.07 ? 0 : 0),-.098 - y);
    const cut = (x, y, z) => { const a = k === 5 || k === 11 ? MN(mo(x, y), full(x, y, z)) : k === 6 ? mo(x, y,1.42,.012) : k === 7 ? mo(x, y,1.05) : k === 8 ? MX(full(x, y, z), k === 8 ? MN(.0,-1) : -1,.030 - HY(x * .8, MN(0, y - my) * 1.05 + (y > my ? 9 : 0))) : k === 9 ? MX(AB(x) - .0085 - (my - y) * .1, y - my + .0125, cy - .006 - y) : chops(x, y, z); return MX(a, z > .04 && k !== 6 ? lip(x, y) * .009 : -1,-.118 - y); };
    const thick = k === 5 || k === 11 ? .0062 : k === 6 ? .0088 : k === 10 ? .0064 : .0040, hb = k === 7 ? [1,-1].map(s => lock([s * m.mw * .75, my + .009,.086], [s * m.mw * 1.35, my + .002,.078], [s * m.mw * 1.75, my + .016,.070],.0042,.0012,4)) : 0, lg = k === 5 ? (x, y, z) => smin(sdE(x, y - cy + .034, z - .060 + .22 * (y - cy),.046 - .10 * MX(0, cy - y),.072,.032), sdE(x, y - cy + .010, z - .052,.055,.040,.040),.02) - .0030 * (nz2(x * 190, y * 26) - .5) * 2 : 0;
    const br = k === 11 ? (x, y, z) => { let d = 9; for (let i = 0; i < 7; i++) d = smin(d, sdE(x - (i % 2 ? .0045 : -.0045), y - cy + .012 + i * .0145, z - .072 + i * .002,.0125 - i * .0009,.0115,.0115 - i * .0008),.003); return d; } : 0;
    return { lo: k === 5 || k === 11 ? -.225 : 0, f: (x, y, z) => { let d = smax(H1(x, y, z) - thick - .0022 * (nz2(AB(x) * 190, y * 60) - .5) * 2, cut(x, y, z),.004); if (hb) for (const h of hb) d = smin(d, h(x, y, z),.003); if (lg) d = smin(d, smax(lg(x, y, z), y - cy - .012,.012),.014); if (br) d = smin(d, br(x, y, z),.006); return d; }, cut: (x, y, z) => { const c = cut(x, y, z); if (hb && MN(hb[0](x, y, z), hb[1](x, y, z)) < .004 || br && br(x, y, z) < .006) return -.03; return lg && y < cy ? MN(c,-(y - cy + .098) * .5) : c; } };
  };
}
/** everything a figure wears beyond hair, clothes and shoes; called at the end of buildRig */
function trimmings(c) {
  const { l, age, P, K, T, q, m, H, tiny, nr, fu, hc, sc, d, add, put, key } = c, t = P.t, more = { m1: fu.uM1, m2: fu.uM2 };
  if (P.big && MAKE2[l.make]) { fu.uMk.value.x = MAKE2[l.make][0]; fu.uMk.value.y = MAKE2[l.make][1]; }
  if (P.big && age !== 'teen' && l.beard > 4) fu.uF5.value.w = [.8,.34,.3,.7,.34,.6,.8][l.beard - 5]; if (l.hairc > 9) { const dark = { 10: '#d8d2c6',11: '#8f9095',12: '#4d443d',13: '#7a3a1c',17: '#3a1a1f' }[l.hairc] || '#3a2a22'; fu.uBC.value.set(dark).multiplyScalar(l.hairc === 10 ? .75 : .7); }
  if (l.grey) { const gr = new THREE.Color('#a9a7a4'); fu.uBC.value.lerp(gr.clone().multiplyScalar(.7), l.grey * .7); fu.uHC.value.lerp(gr, l.grey * .8); }
  if (l.glasses > 4 && !tiny) { const gg = shape('specs' + l.glasses + m.ex.toFixed(4) + m.ey.toFixed(4) + m.W.toFixed(2), () => glassesGeo(l.glasses, m)); put(gg[0], l.glasses === 7 ? softMat('#c8324a',.25) : l.glasses === 6 ? softMat('#5a3421',.28) : metalMat(l.glasses === 10 ? 1 : 0)); const ln2 = put(gg[1], l.glasses === 7 || l.glasses === 8 ? softMat(l.glasses === 7 ? '#5e0f1f' : '#23291c',.07) : charMats.lens || (charMats.lens = stdMat({ color: '#cfdbe2', roughness: .05, transparent: true, opacity: .055, depthWrite: false }, { snow: false })), false); ln2.receiveShadow = false; }
  // hats sit on the scalp or on the hair
  const ht = age === 'baby' ? null : hatOf(l), S0 = skullF(m);
  if (ht) {
    const hk = typeof l.hat === 'number' ? HATK[l.hat] : l.hat, PH = { q: 1, t: 1, shx: 0 }, col = CLOTH[l.hatc ?? 0], c2 = CLOTH[l.hatc2 ?? 9], open = ht.open, ok = open && d ? l.hair + (d.over || '') : '';
    if (hk === 'veil') { const g = shape('veil' + m.W.toFixed(2) + ok, () => meshSDF((x, y, z) => { const back = sstep(.12,-.42, y), r = .100 + .085 * back, Z = z + .030 + .055 * back + .010 * SN(x * 70) * back; let e = (HY(x, Z * 1.0) - r) * .8; e = y > .06 ? MN((d ? d.f(x, y, z) : S0(x, y, z)) - .010, sdE(x, y - .06, z + .03,.100,.085,.100)) : e; return MX(AB(e) - .0085, z - .015 + .12 * back,-.42 - y + .1 * AB(x)); }, [-.22,-.44,-.26], [.22,.19,.06],.0125)); const v = put(g, charMats.veil || (charMats.veil = stdMat({ color: '#ffffff', roughness: .9, transparent: true, opacity: .62, side: THREE.DoubleSide, depthWrite: false }, { snow: false })), false); v.receiveShadow = false; }
    else {
      const g = shape('hat' + hk + ok + m.W.toFixed(2) + m.b, () => { const O2 = (az, el, o) => { az *= Math.PI / 180; el *= Math.PI / 180; const F2 = d ? d.f : S0, X = SN(az) * CS(el), Y = SN(el), Z = CS(az) * CS(el); let r = .21; for (let i = 0; i < 40; i++) { const v = MN(F2(X * r,.03 + Y * r,-.016 + Z * r), S0(X * r,.03 + Y * r,-.016 + Z * r)); if (v < .0004) break; r -= MX(.0006, v * .7); } r += o; return [X * r,.03 + Y * r,-.016 + Z * r]; }; const w = ht.lo ? -ht.lo : .175; const base = ht.clip && hk !== 'party hat' && ht.clip[0] > -1 ? ht.clip : 0, hf0 = ht.f({ S: S0, W: m.W, hair: d ? d.f : (() => 9), at: O2 }), fh = base ? (x, y, z) => { const u = base[0] + base[1] * z - y; return u > .006 ? hf0(x, y, z) : MN(hf0(x, y, z), smax(S0(x, y, z) - .0108, u + .0015,.003)); } : hf0; return meshSDF(fh, [-w, ht.lo2 || ht.lo3 || -.05,-w - .015], [ht.hi || w, ht.top || .2, w + .015], ht.h || .0062); });
      const b2 = ht.band || [0,0,0]; put(g, wearMat(PH, col, ht.id, l.hatd || 0, c2,.08,0, [0,0,0,0], [0, b2[0], b2[1], b2[2], ht.rib ?? ht.seam ?? ht.gather ?? 9]));
    }
  }
  // earrings
  if (l.ear && !tiny && !(ht && /headscarf/.test(HATK[l.hat] || l.hat))) {
    const g = shape('ear' + l.ear + headKey(l, age, c.g), () => { const hf = headF(m, nr), L2 = [], M4 = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z); let b = [0,0,0]; for (let zz = -.022; zz < .010; zz += .004) { let x = .13; for (let i = 0; i < 40; i++) { const v = hf(x,-.0225 - .004 * m.b, zz); if (v < .0004) break; x -= MX(.0005, v * .8); } if (x > b[0]) b = [x,-.0225 - .004 * m.b, zz]; } for (const s of [1,-1]) { const X = s * (b[0] + .0012); if (l.ear === 1) L2.push([new THREE.SphereGeometry(.0036,10,8), M4(X, b[1], b[2]),0]); if (l.ear === 2) L2.push([new THREE.TorusGeometry(.0125,.0012,7,26).rotateY(Math.PI / 2), M4(X + s * .001, b[1] - .0125, b[2]),0]); if (l.ear === 3) L2.push([new THREE.SphereGeometry(.0024,8,6), M4(X, b[1], b[2]),0], [new THREE.CylinderGeometry(.0006,.0006,.014,5), M4(X + s * .002, b[1] - .008, b[2]),0], [new THREE.SphereGeometry(.0052,10,8).scale(1,1.5,1), M4(X + s * .003, b[1] - .020, b[2]),0]); if (l.ear === 4) L2.push([new THREE.SphereGeometry(.0056,12,10), M4(X + s * .001, b[1] - .001, b[2]),0]); } return joinRigid(L2); });
    put(g, l.ear === 4 ? softMat('#f3ece0',.2) : metalMat(l.metal ? 1 : 0), false)._tiny = 1;
  }
  // round the neck: everything lies on the surface of the clothes
  const Kt = K.top, TF = c.F.torso, NF = c.F.neck, cf = K.collar, Sf = (x, y, z) => MN(Kt ? Kt(x, y, z) : 9, smin(TF(x, y, z), NF(x, y, z),.04 * t), cf ? cf(x, y, z) : 9), nk = age === 'baby' ? 0 : l.neck || 0, lay = (a, y, z0 = 1) => { const X = SN(a), Z = CS(a); let r = .30 * t; for (let i = 0; i < 60; i++) { const v = Sf(X * r, y,-.012 * t + Z * r); if (v < .0006) break; r -= MX(.0007, v * .7); } return [X * r, y,-.012 * t + Z * r, X, Z]; };
  const chest = g => c.rigidTo(g, BI.chest), tubeOn = (pts, r, n) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false), n, r,6, false), bnd = pts => pts.map(([x, y, z, X, Z]) => [x + X * .0022, y, z + Z * .0022]), drape = (x, z) => { let y = 1.53 * q; for (let i = 0; i < 60; i++) { const v = Sf(x, y, z); if (v < .0006) break; y -= MX(.0008, v * .7); } return y; }, front = (x, y) => { let z = .32 * t; for (let i = 0; i < 60; i++) { const v = Sf(x, y, z); if (v < .0006) break; z -= MX(.0008, v * .7); } return z; },
    /** a chain round the neck that hangs down to this height in front */
    loop = (yf, n = 40) => { const r0 = (P.nr + .024) * t, A1 = 1.0, xb = SN(A1) * r0, zb = CS(A1) * r0 - .012 * t, yb = drape(xb, zb); return Array.from({ length: n + 1 }, (_, i) => { const u = (i / n - .5) * 2, a = u * Math.PI, w = AB(a) / A1; if (w >= 1) { const x = SN(a) * r0, z = CS(a) * r0 - .012 * t; return [x, drape(x, z), z, SN(a) * .6, CS(a) * .6]; } const x = Math.sign(a) * xb * w ** .8, y = lerp(yf * q, yb, w ** 1.7); return [x, y, front(x, y), x * 3,1]; }); }, I4 = new THREE.Matrix4(), M4 = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
  if (nk) {
    const nkc = CLOTH[l.neckc ?? 1], nk2 = CLOTH[l.neckc2 ?? 9], mt = metalMat(l.metal ? 1 : 0), G = (n, f) => shape('neck' + n + key, f);
    if (nk === 1) add(G(nk, () => { const R0 = MX(P.nr + .030,.082) * t, fw = (x, y, z) => { const a = Math.atan2(x, z); let e = 1; for (const [Y, r, k] of [[1.418,.026,0], [1.452,.023,1.4]]) e = smin(e, HY(HY(x, (z + .010 * t) / 1.05) - R0 + k * .002, y - Y * q + z * .22) - r * t - .0022 * SN(a * 11 + y * 160),.012 * t); const s = Sf(x, y, z), en = (X, w, y0) => smax(AB(s - .010 * t) - .0088 * t, MX(AB(x - X * t) - w * t, y - 1.41 * q, y0 * q - y,.02 - z),.008); return smin(e, MN(en(.034,.030,1.10), en(-.030,.027,1.17)),.012 * t); }; return chest(meshSDF(fw, [-.17 * t,1.08 * q,-.17 * t], [.17 * t,1.53 * q,.24 * t],.0088 * MX(.7, t))); }), wearMat({ q: 1, t: 1, shx: 0 }, nkc,61, l.neckd || 0, nk2,.08,0, [0,0,0,0], [0,0,0,0,9]));
    if (nk === 2) add(G(nk, () => chest(meshSDF((x, y, z) => { const s = Sf(x, y, z), ya = y / q + z * .25 / q; return MN(smax(AB(s - .004 * t) - .0045 * t, MX(ya - 1.452,1.405 - ya - .42 * MX(0,.075 * t - AB(x)) / q * sstep(0,.05, z)),.004), sdE(x, y - 1.418 * q, z + .078 * t,.016 * t,.012 * t,.012 * t)); }, [-.14 * t,1.33 * q,-.14 * t], [.14 * t,1.5 * q,.16 * t],.0062 * MX(.7, t)))), wearMat({ q: 1, t: 1, shx: 0 }, nkc,68, l.neckd || 0, nk2,.08,0, [0,0,0,0], [0,0,0,0,9]));
    if (nk === 3) { const o = add(G(nk, () => { const L2 = []; loop(1.375,38).forEach(p => L2.push([new THREE.SphereGeometry(.0068 * t,8,6), M4(p[0] + p[3] * .005 * t, p[1], p[2] + p[4] * .005 * t), BI.chest])); return joinRigid(L2); }), softMat('#f3ece0',.2)); o._tiny = 1; }
    if (nk === 4 || nk === 5 || nk === 9 || nk === 10 || nk === 8) {
      const o = add(G(nk, () => { const L2 = [], ribbon = nk > 8; if (nk === 5) { L2.push([tubeOn(bnd(Array.from({ length: 41 }, (_, i) => lay((i / 40 - .5) * 6.2832,1.468 * q - .010 * q * CS((i / 40 - .5) * 6.2832)))),.0044 * t,60), I4, BI.chest]); } else if (nk === 8) L2.push([tubeOn(bnd(loop(1.30)),.0045 * t,80), I4, BI.chest]); else L2.push([tubeOn(bnd(loop(nk === 4 ? 1.345 : 1.25)), (ribbon ? .0052 : .0013) * MX(.7, t),70), I4, BI.chest]); return joinRigid(L2); }), nk === 5 ? softMat(nkc,.6) : nk > 7 ? softMat(nk === 8 ? '#39424c' : nkc,.6) : mt); o._tiny = 1;
      if (nk !== 5) { const y0 = nk === 4 ? 1.340 : nk === 8 ? 1.295 : 1.235, e = [0,0, front(0, y0 * q)], g = G(nk + 'p', () => joinRigid([[nk === 10 ? new THREE.BoxGeometry(.052 * t,.066 * t,.003) : new THREE.CylinderGeometry((nk === 9 ? .024 : nk === 8 ? .015 : .0085) * t, (nk === 9 ? .024 : nk === 8 ? .017 : .0085) * t, nk === 8 ? .010 : .005,24).rotateX(Math.PI / 2), M4(0, y0 * q - (nk === 10 ? .025 * t : 0), e[2] + .006), BI.chest]])), o2 = add(g, nk === 10 ? softMat('#f4f1ea',.4) : nk === 4 ? softMat(nkc,.15) : metalMat(nk === 9 ? 0 : 1)); o2._tiny = 1; }
    }
    if (nk === 6) add(G(nk, () => { const e = lay(0,1.405 * q); return chest(meshSDF((x, y, z) => { const ax = AB(x) / t, Y = (y - 1.405 * q) / t, Z = (z - e[2] - .006 * t) / t; return MN(sdE(ax - .026, Y, Z,.023,.017 - .008 * sstep(.026,.004, ax),.0085), sdE(ax, Y, Z - .002,.0085,.0095,.0085)) * t; }, [-.06 * t,1.37 * q, e[2] - .02 * t], [.06 * t,1.44 * q, e[2] + .03 * t],.0046 * MX(.7, t))); }), softMat(nkc,.4));
    if (nk === 7) add(G(nk, () => { const e7 = lay(0,1.412 * q)[2]; return chest(meshSDF((x, y, z) => { const Y = y / q, w = (.0115 + .017 * sstep(1.38,1.13, Y)) * t, s = Kt ? Kt(x, y, z) : Sf(x, y, z); return MN(smax(AB(s - .0035 * t) - .0038 * t, MX(AB(x) - w, y - 1.405 * q,1.115 * q + AB(x) * .8 - y,.02 - z),.003), sdE(x, y - 1.412 * q, z - e7 + .001,.0135 * t,.014 * t,.010 * t)); }, [-.05 * t,1.09 * q,.02], [.05 * t,1.45 * q,.24 * t],.0062 * MX(.7, t))); }), wearMat({ q: 1, t: 1, shx: 0 }, nkc,68, l.neckd || 0, nk2,.08,0, [0,0,0,0], [0,0,0,0,9]));
    if (nk === 11) add(G(nk, () => { const L2 = loop(1.27,34).map((p, i) => [p[0] + p[3] * .012 * t, p[1], p[2] + p[4] * .012 * t, i]); return chest(meshSDF((x, y, z) => { let e = 9; for (const [a, b, g] of L2) { const D = HY(x - a, y - b, z - g); if (D < e) e = D; } return e - .0205 * t - .004 * t * SN(x * 260 / t) * SN(y * 260 / t + 1) * SN(z * 260 / t + 2); }, [-.19 * t,1.24 * q,-.2 * t], [.19 * t,1.49 * q,.24 * t],.0074 * MX(.7, t))); }), wearMat({ q: 1, t: 1, shx: 0 }, nkc,68,18, nk2,.08,0, [0,0,0,0], [0,0,0,0,9]));
    if (nk === 12) add(G(nk, () => skin(meshSDF((x, y, z) => { const s = MN(Sf(x, y, z), c.F.arm(x, y, z) - .012 * t), ax = AB(x), hemY = (1.20 - .10 * sstep(.05,0, ax) * (z > 0 ? 1 : 1.6)) * q; return smax(smax(AB(s - .013 * t) - .0090 * t, MX(hemY - y, y - 1.425 * q + z * .1),.006), z > 0 ? .012 * t + (y - 1.12 * q) * .16 - ax : -1,.006) + .0016 * SN(y * 210 + ax * 60) * .4; }, [-.40 * t,1.02 * q,-.22 * t], [.40 * t,1.5 * q,.24 * t],.0112 * MX(.75, t)), P)), wearMat({ q: 1, t: 1, shx: 0 }, nkc,61, l.neckd || 0, nk2,.08,0, [0,0,0,0], [0,0,0,0,9]));
  }
  if (l.over && age !== 'baby') {
    const oc = CLOTH[l.overc ?? 9], oc2 = CLOTH[l.overc2 ?? 0], Lf = c.F.leg, bt = K.bottom, all = (x, y, z) => MN(Sf(x, y, z), y < 1.02 * q ? MN(bt ? bt(x, y, z) : 9, Lf(x, y, z)) : 9), ov = l.over, G = f => shape('over' + ov + key, f), pm = { q: 1, t: 1, shx: 0 };
    if (ov === 1) add(G(() => skin(meshSDF((x, y, z) => { const Y = y / q, ax = AB(x) / t, cl = (HY(x / 1.18, z + .004) - (.150 + .05 * sstep(.95,.6, Y) + MX(0, P.bu) * .02) * t) * .8, s = Y < .98 ? smin(all(x, y, z), cl,.05 * t) : Sf(x, y, z), w = Y > 1.09 ? .082 + .10 * sstep(1.17,1.05, Y) : .15 + .03 * sstep(1.1,.9, Y); const bib = MX(ax - w, Y - 1.27,.60 + .5 * MX(0, ax - .11) - Y, z < 0 ? 9 : -9, (.02 - z)); const strap = MX(AB(ax - .066 + (Y - 1.27) * .04) - .0095,1.25 - Y, (z < .0 ? 1.30 : 0) - Y, Y - 1.5), belt = MX(AB(Y - 1.055) - .013,0 - 1); return smax(AB(s - .0085 * t) - .0062 * t, MN(bib, strap * t, belt * q),.004); }, [-.24 * t,.56 * q,-.26 * t], [.24 * t,1.5 * q,.30 * t],.0088 * MX(.7, t), null,1), P, 'skirt')), wearMat(pm, oc,62, l.overd || 0, oc2,.08,0, [0,0,0,0], [0,0,0,0,9]));
    if (ov === 2) add(G(() => skin(meshSDF((x, y, z) => { const s = Kt ? MN(Kt(x, y, z), TF(x, y, z)) : Sf(x, y, z), u = (x - .10 * t) * .80 - (y - 1.385 * q) * .60 * .78, v = AB(u + .0 * t) - .030 * t; return smax(AB(s - .0075 * t) - .0060 * t, MX(v, y - 1.46 * q,.93 * q - y, AB(x) - P.shx + .01 * t),.004); }, [-.24 * t,.9 * q,-.24 * t], [.24 * t,1.5 * q,.28 * t],.0082 * MX(.7, t)), P)), wearMat(pm, oc,65,0, oc2,.08,0, [0,0,0,0], [0,0,0,0,9]));
    if (ov === 3) add(G(() => skin(meshSDF((x, y, z) => { const s = Kt ? MN(Kt(x, y, z), TF(x, y, z)) : TF(x, y, z), ax = AB(x); let e = smax(AB(s - .0090 * t) - .0066 * t, MX(.90 * q - y, ax - P.shx - .012 * t),.004); e = smax(e,-sdE(ax - P.shx - .022 * t, y - P.shy + .03 * q, z,.052 * t,.105 * t,.13 * t),.006); return smax(e,-MX(ax - .006 * t - MX(0, y - 1.24 * q) * .42,-z),.004); }, [-.26 * t,.87 * q,-.25 * t], [.26 * t,1.46 * q,.30 * t],.0086 * MX(.7, t), null,1), P)), wearMat({ q: P.q, t: P.t, shx: 0 }, oc,65,0, oc2,.08,0, [0,0,0,0], [0,1.02 * q,1.055 * q,0,9]));
    if (ov === 4) add(G(() => skin(meshSDF((x, y, z) => { const u = clamp((1.42 * q - y) / (1.05 * q),0,1), Z = -(.10 + .13 * u) * t + .30 * x * x / t + .012 * t * SN(x * 46 / t) * u, s = Sf(x, y, z); const back = MX(AB(z - Z) * .8 - .0078 * t, AB(x) - (.125 + .13 * u) * t,.42 * q - y, y - 1.40 * q,.004 * t - s); return MN(back, smax(AB(s - .007 * t) - .0055 * t, MX(AB(y - 1.418 * q + z * .2) - .020 * q),.004)); }, [-.30 * t,.4 * q,-.32 * t], [.30 * t,1.5 * q,.2 * t],.0105 * MX(.7, t), null,1), P)), wearMat(pm, oc,65, l.overd || 0, oc2,.08,0, [0,0,0,0], [0,0,0,0,9]));
  }
  return more;
}
