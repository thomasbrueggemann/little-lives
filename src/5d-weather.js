/* ============================================================
   Seasons and weather.

   Four seasons follow each other, WXD days each (G.opts.season 'cycle'); the
   player can also hold one, or take the real calendar ('auto'). What the sky
   does on a day comes out of G.wx.seed, so tomorrow can be asked today: wxOf(day).
   G.wx keeps only what adds up: s seed · o days the year has been shifted ·
   d snow lying (0 to 1.6) · w wet ground (0 to 1) · l leaves on the lawn (0 to 1).
   WX is what one sees right now. Everything is drawn by a few numbers in the
   shaders that all surfaces share, so a dry day costs nothing.
   ============================================================ */
const WXD = 5, SEASONS = ['spring', 'summer', 'autumn', 'winter'], SEASN = { spring: ['Spring', '🌱'], summer: ['Summer', '☀️'], autumn: ['Autumn', '🍂'], winter: ['Winter', '❄️'] };
/* n name · c clouds 0 to 1 · r falls from the sky · f fog · w wind · t warmth, added to the season */
const WXK = {
  sun: { n: 'Sunny', ic: '☀️', c: 0, w: .2 }, cloud: { n: 'Cloudy', ic: '⛅', c: .4, w: .35 }, grey: { n: 'Overcast', ic: '☁️', c: .85, w: .3 }, rain: { n: 'Rain', ic: '🌧️', c: .9, r: .7, w: .4, t: -3 }, shower: { n: 'Showers', ic: '🌦️', c: .35, r: .55, w: .3 },
  storm: { n: 'Thunderstorm', ic: '⛈️', c: 1, r: 1, w: 1 }, fog: { n: 'Fog', ic: '🌫️', c: .55, f: 1, w: .05, t: -2 }, hot: { n: 'Hot', ic: '🥵', c: 0, w: .05, t: 9 }, wind: { n: 'Windy', ic: '🍃', c: .35, w: 1, t: -1 }, snow: { n: 'Snow', ic: '🌨️', c: .75, r: .7, w: .25 }, frost: { n: 'Clear and frosty', ic: '❄️', c: 0, w: .1, t: -5 },
};
const WXS = { spring: 'sun4 cloud3 shower5 rain1 fog1 wind1', summer: 'sun4 hot4 cloud2 storm2 shower1', autumn: 'cloud2 wind4 rain3 fog3 sun3 storm1', winter: 'snow5 frost4 grey2 fog1' }, WXT = { spring: 13, summer: 23, autumn: 11, winter: -2 };
const wxDice = (a, b) => { let t = Math.imul(a ^ b * 0x9E3779B1 | 0, 0x85EBCA6B); t = Math.imul(t ^ t >>> 13, 0xC2B2AE35); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
const wxG = () => G.wx || (G.wx = { s: irnd(1, 1e6), o: 0, d: isWinter() ? .5 : 0, w: 0, l: 0 });
/** how many days the year is old, counted from the first day of spring; only used while the seasons take turns */
const yearDay = (d = day()) => ((d + (G.wx?.o || 0)) % (WXD * 4) + WXD * 4) % (WXD * 4);
function seasonNow(d) {
  const o = G ? G.opts.season : 'auto'; if (o === 'cycle') return SEASONS[Math.floor(yearDay(d) / WXD)]; if (SEASONS.includes(o)) return o;
  return SEASONS[Math.floor((new Date().getMonth() + 10) % 12 / 3)];
}
/** which day of its season it is, 0 to 4; a season that stays the same is always in its middle */
const seasonDay = (d = day()) => G.opts.season === 'cycle' ? yearDay(d) % WXD : 2, seasonPart = () => G && G.opts.season === 'cycle' ? (seasonDay() + hour() / 24) / WXD : .5;
/** the weather of a day: k kind, a and b the hours in which it rains or snows */
function wxOf(d = day()) {
  const S = seasonNow(d), W = wxG(), n = i => wxDice(W.s + i * 77, d + 11); if (W.f && W.f[0] === d) return { k: W.f[1], a: W.f[2], b: W.f[3] };
  let l = WXS[S].split(' ').map(t => [t.replace(/\d/, ''), +t.slice(-1)]), k; const c = G.opts.season === 'cycle', D = yearDay(d) % WXD; if (c && S === 'winter' && !D) k = 'snow'; else if (d < 1 && S !== 'winter') k = 'sun';
  if (!k) { let r = n(1) * l.reduce((a, b) => a + b[1], 0); k = l.find(e => (r -= e[1]) < 0)[0]; if (k === wxOf.was) k = l[Math.floor(n(2) * l.length)][0]; }
  const a = k === 'storm' ? 14 + n(3) * 5 : k === 'snow' && c && !D ? 5 : 7 + n(3) * 9; return { k, a, b: a + (k === 'storm' ? 1.5 + n(4) * 1.5 : k === 'shower' ? 1 + n(4) * 1.5 : k === 'snow' ? 5 + n(4) * 9 : 4 + n(4) * 6) };
}
/** makes the weather of today, for a story or a film: wxForce('storm', 19, 21) */
const wxForce = (k, a = hour(), b = a + 2) => { wxG().f = [day(), k, a, b]; };
const wxTemp = () => { const D = wxOf(), S = seasonNow(); return Math.round(WXT[S] + (WXK[D.k].t || 0) + (S === 'winter' ? 3 : 6) * Math.sin((hour() - 9) / 24 * Math.PI * 2) + (S === 'spring' ? seasonPart() * 6 - 3 : S === 'autumn' ? 4 - seasonPart() * 8 : 0)); };
const WX = { rain: 0, snow: 0, cloud: 0, fog: 0, wind: .2, wet: 0, deep: 0, aut: 0, spr: 0, thin: 0, bow: 0, hot: 0, dry: 0, flash: 0, t: -1, bolt: 0 };
/** is it raining, snowing? Only out of doors that matters: wxOut(p) is true when p stands in it */
const raining = () => WX.rain > .15, snowing = () => WX.snow > .15, wxOut = p => !p.away && !(p._on?.o.type ? roomAt(...center(p._on.o).map(Math.floor)) : roomAt(Math.floor(p.x), Math.floor(p.z)));
/** warm enough to eat and sit outside? */
const mildOut = () => !raining() && !snowing() && wxTemp() > 11 && WX.fog < .5;

Object.assign(U, { uWx: { value: new THREE.Vector4() }, uWy: { value: new THREE.Vector4() }, uWind: { value: .2 }, uGreen: { value: 0 } }); // uWx: wet, autumn, spring, thin crowns · uWy: leaves lying, rain now, deep snow, dry grass

/* ---------- what the surfaces do ---------- */
const WX_LEAF = `if(uFall>.5){ float a=vn(vec3(vWP.xz*.23,3.)),b=vn(vWP*.9),lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));
 if(uGreen>.01) diffuseColor.rgb=mix(diffuseColor.rgb,lm*vec3(.95,1.5,.5),uGreen*smoothstep(0.,.12,diffuseColor.r-diffuseColor.g));
 if(uWx.y>.003){ float k=clamp(uWx.y*2.1-a*1.1-b*.2,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,lm*mix(vec3(2.1,1.22,.14),vec3(2.,.46,.12),smoothstep(.35,.62,a*.6+b*.4)),k); }
 if(uWx.z>.003){ diffuseColor.rgb*=mix(vec3(1.),vec3(1.22,1.2,.72),uWx.z); float t=smoothstep(.5,.6,vn(vec3(floor(vWP.xz*.16+.5)*3.7,1.)))*smoothstep(.42,.56,vn(vWP*5.5)); diffuseColor.rgb=mix(diffuseColor.rgb,(.35+lm*2.2)*mix(vec3(.98,.86,.9),vec3(1.,.6,.72),a),t*uWx.z*.92); } }`;
const WX_LITTER = `if(uWy.x>.01){ vec2 q=vWP.xz*6.2; float px=length(fwidth(q)); vec2 i=floor(q),f=fract(q)-.5; float r=h31(vec3(i,5.)),r2=h31(vec3(i,9.)); vec2 d=f-(vec2(r,r2)-.5)*.5; float an=r*6.28; d=mat2(cos(an),-sin(an),sin(an),cos(an))*d; float where_=vn(vec3(vWP.xz*.35,6.))*.8+.25; float m=smoothstep(.36,.36-max(px,.05),length(d*vec2(1.,2.1))+abs(d.x)*.35)*step(r2,uWy.x*where_*1.35)*step(1.5,abs(vWP.z-26.9)); m=mix(m,uWy.x*where_*.3,smoothstep(.4,1.2,px)); vec3 lc=r<.3?vec3(.62,.3,.05):r<.6?vec3(.7,.44,.07):r<.8?vec3(.52,.14,.05):vec3(.36,.2,.08); diffuseColor.rgb=mix(diffuseColor.rgb,lc*(.7+.5*r2),m*(1.-uSnow)); }`;
const WX_GRASS = `{ float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,1.14,.8),uWx.z); diffuseColor.rgb=mix(diffuseColor.rgb,lm*vec3(1.55,1.2,.42),(uWx.y*.4+uWy.w*.55)*(1.-uSnow)); if(uWy.x>.01){ float r=h31(floor(vG*47.)+.5); if(r<uWy.x*.62*(vn(vec3(vG.xz*.35,6.))*.8+.25)) diffuseColor.rgb=mix(vec3(.62,.27,.04),vec3(.78,.5,.07),fract(r*61.))*(.55+.6*vKR.x)*(1.-uSnow); } if(vKR.x>.72&&uWx.z+uWy.w<1.9){ float r=h31(floor(vG*53.)+.5); if(r<.03*uWx.z) diffuseColor.rgb=r<.018*uWx.z?vec3(.95,.93,.88):vec3(.95,.75,.12); } }`;
const wxWet = (leaf, floor, lawn = '0.') => `if(uWx.x>.004){ float w=uWx.x*(1.-gIn)*${leaf ? '.6' : 'mix(.4,1.,smoothstep(.1,.9,wN.y))'}; diffuseColor.rgb*=1.-${leaf ? '.3' : '.34'}*w; roughnessFactor=mix(roughnessFactor,roughnessFactor*.5,w);${floor ? `
 float pg=inverseTransformDirection(geometryNormal,viewMatrix).y; if(pg>.96&&vWP.y<.2&&uWx.x>.3){ float lawn=${lawn},pn=vn(vec3(vWP.xz*.6,7.))*.68+vn(vec3(vWP.xz*2.1,2.))*.32,pu=smoothstep(.66-.13*uWx.x+lawn,.7-.13*uWx.x+lawn,pn)*smoothstep(.3,.8,uWx.x)*(1.-gIn)*(1.-uSnow)*smoothstep(46.,30.,length(vWP.xz-vec2(13.,14.)));
  if(pu>.01){ roughnessFactor=mix(roughnessFactor,.05,pu); diffuseColor.rgb*=1.-.4*pu; vec3 n=vec3(0.,1.,0.); if(uWy.y>.02){ for(int k=0;k<2;k++){ vec2 c=vWP.xz*(k==0?2.3:3.7)+float(k)*4.3,i=floor(c),f=fract(c)-.5; float r=h31(vec3(i,1.)),t=fract(uTime*(.8+.4*r)+r*7.),d=length(f+(r-.5)*.3); n.xz+=normalize(f+1e-4)*sin((d-t*.5)*46.)*smoothstep(.09,0.,abs(d-t*.5))*(1.-t)*uWy.y*.4; } } normal=normalize(mix(normal,(viewMatrix*vec4(normalize(n),0.)).xyz,pu)); wN=inverseTransformDirection(normal,viewMatrix); } }` : ''} }`;
/** called by fx() when a material is made ready: adds wet ground, autumn, blossom and leaves to its shader */
function wxShade(s, o, kind, m) {
  if (['skin', 'hair', 'face'].includes(kind)) return; const leaf = kind === 'leaf', field = o.color === FIELDS, par = 'uniform vec4 uWx,uWy; uniform float uFall,uWind,uGreen;\n', at = 'if(uSnow*uSn>.003){';
  s.uniforms.uFall = { value: m === LEAFFALL ? 1 : 0 }; s.fragmentShader = par + s.fragmentShader.replace(at, `${leaf ? WX_LEAF : kind === 'grass' ? WX_GRASS : field ? WX_LITTER : ''} ${wxWet(leaf || kind === 'grass', !leaf && !kind || field, field ? '(uSn>.9?.09:0.)' : '0.')} ${at}`);
  if (leaf) s.fragmentShader = s.fragmentShader.replace('if(cA<.04) discard;', 'if(cA<.04||uFall*uWx.w>.01&&vn(vWP*7.)<.16+uWx.w*.55) discard;');
  s.vertexShader = par + s.vertexShader.replace('float sc=aI.w', 'float sc=aI.w*(1.-.8*uWy.z)*(1.+.25*uWx.z)').replace(/sin\(uTime\*1\.3\+w\.x\*\.7/, '(1.+2.2*uWind)*sin(uTime*(1.3)+w.x*.7');
}

/* ---------- the light ---------- */
let wxOut0 = 1; const _wg = new THREE.Color();
/** called by setSky() once the colours of the hour are known */
function wxSky(h, winter) {
  const c = Math.min(1, WX.cloud), f = WX.fog, g = (C, k, l = 1) => { const y = (C.r * .3 + C.g * .59 + C.b * .11) * l; C.lerp(_wg.setRGB(y * .97, y, y * 1.05), k); };
  const S = G ? seasonNow() : 'summer', gold = S === 'autumn' ? 1 - c : 0, fresh = WX.spr * (1 - c);
  g(skyU.uTop.value, c * .82, lerp(1, 1.25 - .5 * WX.rain, daylight)); g(skyU.uHor.value, c * .75, 1 - .22 * WX.rain * daylight); g(skyU.uGnd.value, c * .5); if (f) { skyU.uTop.value.lerp(skyU.uHor.value, f * .8); }
  skyU.uSunC.value.multiplyScalar(1 - c * .8); sun.color.r *= 1 + .05 * gold; sun.color.b *= 1 - .22 * gold - .06 * fresh; sun.intensity *= (1 - .6 * c) * (1 - .5 * f) * (1 + .08 * WX.hot); U.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity * .5);
  U.uOut.value.multiplyScalar(1 + .7 * c * daylight - .12 * WX.rain * c); exposure *= 1 + .16 * c * daylight; U.uIn.value.multiplyScalar(1 - .14 * c); if (gold) U.uOut.value.lerp(_wg.setRGB(1.12, 1, .82).multiplyScalar(U.uOut.value.g), .5 * gold * daylight);
  scene.fog.color.copy(skyU.uHor.value).lerp(skyU.uTop.value, .15); wxOut0 = U.uOut.value.clone();
}
skyU.uOver = { value: 0 }; skyMat.fragmentShader = 'uniform float uOver;\n' + skyMat.fragmentShader.replace('smoothstep(.5,.78,n)', 'smoothstep(.5-.5*uOver,.78-.4*uOver,n)');

/* ---------- what falls: rain as short lines, leaves and petals as little sprites ---------- */
let wxRain, wxDrift, wxBow, wxBolt;
const WX_OVER = `bool in_=p.x>0.&&p.z>0.&&p.x<${LW}.&&p.z<${LD}.; vec2 q=(p.xz+1.)/vec2(${LW + 2}.,${(LD + 2) * NLV}.); float up=1./${NLV}.; float hid=(in_&&texture2D(uRoom,q).r+texture2D(uRoom,q+vec2(0.,up)).r+texture2D(uRoom,q+vec2(0.,up*2.)).r>.001)?0.:1.;`;
function wxThings() {
  if (wxRain) return; const N = 1500, a = new Float32Array(N * 6), b = new Float32Array(N * 2); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const p = [r(), r(), r()]; a.set([...p, ...p], i * 6); b[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(), un = { uTime: U.uTime, uC: { value: new THREE.Vector3() }, uRoom: U.uRoom, uK: { value: 1 }, uB: { value: 900 }, uL: { value: new THREE.Color() }, uWind: U.uWind }; g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('aE', new THREE.BufferAttribute(b, 1));
  wxRain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: un, vertexShader: `uniform float uTime,uK,uWind; uniform vec3 uC; uniform sampler2D uRoom; attribute float aE; varying float vA; void main(){ vec3 b=vec3(38.,14.,38.),p=position*b; float v=13.+position.x*5.; p.y-=uTime*v; p.xz-=uC.xz; p=mod(p,b)-vec3(19.,0.,19.); p.xz+=uC.xz; ${WX_OVER} float l=aE*(.34+.2*uK); p.y+=l; p.x+=l*(.1+.3*uWind); vA=hid*(aE>.5?0.:.75); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: 'varying float vA; uniform vec3 uL; uniform float uK; void main(){ gl_FragColor=vec4(uL,vA*(.25+.4*uK)); }' })); wxRain.frustumCulled = false; wxRain.visible = false; scene.add(wxRain);
  const M = 320, c = new Float32Array(M * 3); for (let i = 0; i < c.length; i++) c[i] = r(); const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(c, 3));
  wxDrift = new THREE.Points(g2, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...un, uA: { value: new THREE.Color() }, uD: { value: new THREE.Color() }, uS: { value: .1 } }, vertexShader: `uniform float uTime,uB,uWind,uS; uniform vec3 uC; uniform sampler2D uRoom; varying float vA; varying vec2 vR; void main(){ vec3 b=vec3(36.,7.,36.),p=position*b; float t=uTime*(.5+position.x*.4); p.y-=t; p.x+=uTime*(.3+2.6*uWind)+sin(uTime*1.1+position.z*30.)*.8; p.z+=cos(uTime*.8+position.x*40.)*.6; p.xz-=uC.xz; p=mod(p,b)-vec3(18.,0.,18.); p.xz+=uC.xz; ${WX_OVER} vA=hid*smoothstep(7.,6.,p.y)*smoothstep(0.,.3,p.y); vR=vec2(uTime*(1.5+position.y*3.)+position.z*9.,position.x); vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(uB*uS/-m.z,1.5,26.); }`, fragmentShader: 'varying float vA; varying vec2 vR; uniform vec3 uA,uD,uL; void main(){ vec2 d=gl_PointCoord-.5; float c=cos(vR.x),s=sin(vR.x); d=mat2(c,-s,s,c)*d; d.y*=1.5+1.2*abs(sin(vR.x*.7)); float l=length(d)+abs(d.x)*.3; if(l>.42||vA<.05) discard; gl_FragColor=vec4(mix(uA,uD,vR.y)*uL*(.75+.5*d.x+.2),vA); }' })); wxDrift.frustumCulled = false; wxDrift.visible = false; scene.add(wxDrift);
}
/** a rainbow and a flash of lightning, made when they are first needed */
function wxArch() { if (wxBow) return; wxBow = new THREE.Mesh(new THREE.RingGeometry(26, 29.5, 72, 1, 0, Math.PI), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 0 } }, vertexShader: 'varying float vR; void main(){ vR=(length(position.xy)-26.)/3.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying float vR; uniform float uK; void main(){ vec3 c=clamp(vec3(abs(fract(1.-vR*.8+vec3(0.,.667,.333))*6.-3.)-1.),0.,1.); gl_FragColor=vec4(c*.9+.15,uK*.4*smoothstep(0.,.18,vR)*smoothstep(1.,.8,vR)); }' })); wxBow.position.set(10, -5, -34); scene.add(wxBow); }
function wxStrike() {
  const p = []; let x = rnd(-12, 36), y = 34, z = rnd(-38, -20); while (y > 0) { const X = x + rnd(-2, 2), Y = y - rnd(1.5, 4); p.push(x, y, z, x + .28, y, z, X, Y, z, X, Y, z, x + .28, y, z, X + .22, Y, z); x = X; y = Y; } if (wxBolt) { scene.remove(wxBolt); wxBolt.geometry.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); wxBolt = new THREE.Mesh(g, wxStrike.m = wxStrike.m || new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6.4, 8), side: THREE.DoubleSide, fog: false })); scene.add(wxBolt); WX.flash = 1; WX.bolt = G.t; G._thunder = performance.now() + rnd(500, 2200);
}

/* ---------- from one frame to the next ---------- */
/** what the weather wants to be right now, and how fast it gets there. n: minutes that have passed */
function wxRun(n) {
  const S = seasonNow(), D = wxOf(), K = WXK[D.k], h = hour(), W = wxG(), P = seasonPart(), c = G.opts.season === 'cycle', on = K.r && h > D.a && h < D.b, k = n > 60 ? 1 : 1 - Math.exp(-n / 9), to = (q, v) => { WX[q] += (v - WX[q]) * k; };
  const near = K.r && h > D.a - 1 && h < D.b + .4; to('cloud', K.r && !near ? (D.k === 'snow' ? .55 : D.k === 'rain' ? .6 : .2) : K.c); to('rain', on && D.k !== 'snow' ? K.r : 0); to('snow', on && D.k === 'snow' ? K.r : 0); to('fog', K.f && (h > 3 && h < 11 || h > 20) ? .9 : K.f ? .35 : on && D.k === 'rain' ? .12 : 0); to('wind', K.w * (near || !K.r ? 1 : .5)); to('hot', D.k === 'hot' && h > 9 && h < 20 ? 1 : 0);
  to('bow', D.k === 'shower' && h > D.b && h < D.b + 1.6 && h > 7 && h < 18.5 ? 1 : 0); WX.k = D.k; WX.S = S;
  const H = n / 60; W.w = clamp(W.w + (WX.rain > .1 ? WX.rain * H * 1.6 : -H * (WX.cloud > .5 ? .12 : .28) * (S === 'winter' ? .5 : 1)), 0, 1); W.d = clamp(W.d + (WX.snow > .1 ? WX.snow * H * .16 : S === 'winter' ? (D.k === 'frost' ? 0 : -H * .012) : -H * .22), 0, 1.6); if (S === 'winter' && !c) W.d = Math.max(W.d, .45);
  W.l = clamp(S === 'autumn' ? Math.min(c ? P * 1.25 : .7, W.l + H * (.02 + WX.wind * .05)) : W.l - H * .09, 0, 1);
  WX.wet = W.w; WX.aut = S === 'autumn' ? (c ? clamp(P * 1.9 + .12, 0, 1) : .85) : S === 'winter' ? 1 : 0; WX.thin = S === 'autumn' ? (c ? clamp((P - .55) * 2, 0, .9) : .15) : S === 'spring' && c ? clamp(.8 - P * 3.2, 0, .8) : 0; WX.spr = S === 'spring' ? (c ? clamp(Math.min(P * 4, (1.15 - P) * 2.5), 0, 1) : .85) : 0; WX.deep = clamp((W.d - .5) / .7, 0, 1); WX.dry = S === 'summer' ? .35 + .45 * WX.hot : 0;
}
/** before the light of a frame is worked out */
function wxFrame(dt) {
  if (!G) { const S = seasonNow(); WX.aut = S === 'autumn' ? .8 : 0; WX.spr = S === 'spring' ? .8 : 0; WX.thin = WX.wet = WX.deep = WX.rain = WX.snow = WX.fog = WX.cloud = WX.bow = 0; }
  else { const n = G.t - WX.t; if (n < 0 || n > 60 || WX.g !== G.wx) { WX.t = G.t; wxRun(999); WX.g = G.wx; lastSky = lastEnv = -99; } else if (n > .4) { WX.t = G.t; const a = WX.cloud + WX.fog + WX.rain; wxRun(n); if (Math.abs(a - WX.cloud - WX.fog - WX.rain) > .004) lastSky = -99; if (Math.abs(WX.cloud + WX.rain - (WX.env ?? 0)) > .22) { WX.env = WX.cloud + WX.rain; lastEnv = -99; } } }
  U.uWx.value.set(WX.wet, WX.aut, WX.spr, WX.thin); U.uWy.value.set(G ? G.wx.l : WX.aut * .4, WX.rain, WX.deep, WX.dry || 0); U.uWind.value = WX.wind; U.uGreen.value = G?.opts.season === 'cycle' ? 1 - clamp(WX.aut * 2, 0, 1) : 0; skyU.uOver.value = WX.cloud * .9;
}
/** after the light: snow on the ground, what falls, fog, thunder */
function wxShow() {
  if (G) U.uSnow.value = clamp(wxG().d * 2.6, 0, 1); const town = !!tmap, q = [.35, .55, .8, 1][gfx.q] ?? 1, cx = cam.x, cz = cam.z; if (snowPts) { snowPts.visible = !!G && !town && WX.snow > .06; snowPts.geometry.setDrawRange(0, Math.round(1400 * Math.min(1, WX.snow * 1.3) * q)); }
  if (WX.rain > .04 || WX.aut > .3 && WX.wind > .1 && WX.S === 'autumn' || WX.spr > .3) wxThings(); if (wxRain) {
    const lt = .16 + .62 * daylight, on = !town && !!G; wxRain.visible = on && WX.rain > .04; if (wxRain.visible) { const u = wxRain.material.uniforms; u.uC.value.set(cx, 0, cz); u.uK.value = WX.rain; u.uL.value.setRGB(lt, lt * 1.03, lt * 1.1); wxRain.geometry.setDrawRange(0, 2 * Math.round(1500 * WX.rain * q)); }
    const a = WX.S === 'autumn' && !WX.rain ? clamp(WX.wind * 1.3, .15, 1) * WX.aut : WX.S === 'spring' ? clamp(WX.spr * (.25 + WX.wind), 0, .7) : 0; wxDrift.visible = on && a > .08; if (wxDrift.visible) { const u = wxDrift.material.uniforms, sp = WX.S === 'spring'; u.uC.value.set(cx, 0, cz); u.uB.value = gfx.h * 1.6; u.uS.value = sp ? .05 : .11; u.uA.value.set(sp ? '#ffd9e4' : '#c96a14'); u.uD.value.set(sp ? '#ffffff' : '#d9a520'); u.uL.value.setScalar(.25 + .95 * daylight); wxDrift.geometry.setDrawRange(0, Math.round(320 * a * q)); }
  }
  const d = cam.dist || 20, f = town ? 0 : WX.fog; scene.fog.near = lerp(60, d * .55, f); scene.fog.far = lerp(250, d * .8 + 34, Math.sqrt(f)); if (WX.bow > .02 || wxBow) { wxArch(); wxBow.visible = !town && WX.bow > .02; wxBow.material.uniforms.uK.value = WX.bow * daylight; }
  if (G && WX.k === 'storm' && WX.rain > .5 && speed && !modal && !town && G.t - WX.bolt > (WX.next ||= rnd(6, 26))) { WX.next = rnd(7, 34); wxStrike(); }
  if (WX.flash > 0) { WX.flash -= .045; const k = calm.matches ? .25 : WX.flash > .75 || WX.flash > .35 && WX.flash < .55 ? 1 : .15; U.uOut.value.copy(wxOut0).multiplyScalar(1 + (WX.flash > 0 ? k * (3.2 - 2.2 * daylight) : 0)); if (wxBolt) wxBolt.visible = WX.flash > .3 && k > .5; }
  if (G?._thunder && performance.now() > G._thunder) { G._thunder = 0; snd('thunder'); if (typeof wxScare === 'function') wxScare(); }
}
{ const f = setSky; setSky = function (h, winter, force) { wxFrame(); f(h, winter, force); wxShow(); }; }
{ const f = snap; snap = function (...a) { const x = U.uWx.value.clone(), y = U.uWy.value.clone(); U.uWx.value.set(0, 0, 0, 0); U.uWy.value.set(0, 0, 0, 0); try { return f(...a); } finally { U.uWx.value.copy(x); U.uWy.value.copy(y); } }; }
