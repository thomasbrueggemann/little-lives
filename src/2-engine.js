/* ============================================================
   Renderer: physically based materials, sky light, room-aware
   lighting, ambient occlusion, bloom, adaptive quality
   ============================================================ */
if ('legacyMode' in THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
else THREE.ColorManagement.enabled = true;

const canvas3d = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: false, powerPreference: 'high-performance', stencil: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, .5, 220);

const NLAMPS = 5;
const roomTexData = new Uint8Array((LW + 2) * (LD + 2) * 4);
const roomTex = new THREE.DataTexture(roomTexData, LW + 2, LD + 2, THREE.RGBAFormat);
roomTex.magFilter = roomTex.minFilter = THREE.NearestFilter; roomTex.needsUpdate = true;
const U = {
  uRoom: { value: roomTex }, uTime: { value: 0 }, uSnow: { value: 0 },
  uOut: { value: new THREE.Color(1, 1, 1) }, uIn: { value: new THREE.Color(1, 1, 1) },
  uLR: { value: new Array(NLAMPS).fill(-1) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uLA: { value: new THREE.Color(0, 0, 0) },
};

/* ---------- shader additions shared by every surface ---------- */
const GLSL_NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const FRAG_PARS = GLSL_NOISE + `
uniform sampler2D uRoom; uniform float uTime,uSnow; uniform vec3 uOut,uIn,uSunCol,uLA; uniform float uLR[${NLAMPS}];
varying vec3 vWP; varying vec4 vKR; varying vec3 vG;
vec4 roomAt(vec3 wn){return texture2D(uRoom,(vWP.xz+wn.xz*.13+1.)/vec2(${LW + 2}.,${LD + 2}.));}
vec3 bumpN(vec3 n,float h){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);
 vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n-g+1e-9*n);}
float gRoom,gIn;
float lampMask(float r){return abs(r-gRoom)<.5?1.:(gIn<.5&&r<.5?1.:0.);}
`;
// surface kinds: 0 paint 1 wood 2 fabric 3 metal 4 ceramic 5 foliage 6 plastic 7 stone 8 leather 9 skin 10 hair
const FRAG_KIND = `
{ float k=vKR.x; float px=length(fwidth(vG))+1e-5; float fade=smoothstep(.012,.0015,px), mid=smoothstep(.05,.006,px); vec3 q=vG; vec3 sd=vec3(vKR.w*17.);
  roughnessFactor=vKR.y; metalnessFactor=vKR.z;
  if(k<.5){ float n=vn(q*6.+sd); diffuseColor.rgb*=.96+.07*n; }
  else if(k<1.5){ float g=vn(vec3(q.x*1.4,q.y*24.,q.z*24.)+sd); float f=vn(vec3(q.x*7.,q.y*130.,q.z*130.)+sd);
    float w=mix(.86,1.12,g)*mix(1.,mix(.86,1.08,f),mid); diffuseColor.rgb*=w; diffuseColor.r*=1.+.05*(g-.5); roughnessFactor+=(.5-g)*.16; kH=f*.0011*fade+g*.0008*mid; }
  else if(k<2.5){ float n=vn(q*9.+sd); float weave=(sin(q.x*1500.)*sin(q.y*1500.)+sin(q.z*1500.)*sin((q.x+q.y)*750.))*.5; fade=smoothstep(.0024,.0009,px); diffuseColor.rgb*=.9+.16*n+.09*weave*fade; kH=n*.012*mid+weave*.0002*fade; kSheen=.42; }
  else if(k<3.5){ float n=vn(vec3(q.x*3.,q.y*220.,q.z*3.)+sd); roughnessFactor+=(n-.5)*.14*mid; }
  else if(k<4.5){ }
  else if(k<5.5){ float n=vn(vWP*5.)*.55+vn(vWP*17.)*.45; diffuseColor.rgb*=.68+.62*n; diffuseColor.rg*=vec2(1.+.12*(n-.5),1.03); kLeaf=1.; }
  else if(k<6.5){ }
  else if(k<7.5){ float n=vn(q*14.+sd)*.6+vn(q*60.+sd)*.4; diffuseColor.rgb*=.8+.34*n; kH=n*.012*mid; }
  else if(k<8.5){ float n=vn(q*70.+sd); diffuseColor.rgb*=.95+.08*n; kH=n*.0018*fade; }
}`;
const FRAG_SKIN = `{ float n=vn(vG*30.); diffuseColor.rgb*=.975+.05*n; roughnessFactor=.52+.1*n; kSkin=1.; }`;
const FRAG_HAIR = `{ float a=atan(vG.x,vG.z+.02); float s=vn(vec3(a*34.,vG.y*9.,3.))*.6+vn(vec3(a*95.,vG.y*14.,9.))*.4; diffuseColor.rgb*=.72+.5*s; roughnessFactor=.52+.22*s; kH=s*.0024; kHair=1.; }`;
const FRAG_CLOTH = `{ float px=length(fwidth(vG)); float fade=smoothstep(.006,.001,px); float n=vn(vG*vec3(9.,5.,9.)+vKR.w*9.),m=vn(vG*vec3(26.,13.,26.)+vKR.w*5.);
  float we=sin(vG.x*2600.)*sin(vG.y*2600.); fade=smoothstep(.0014,.0005,px); diffuseColor.rgb*=.9+.14*n+.08*we*fade; roughnessFactor=.88; kH=n*.024+m*.008+we*.00012*fade; kSheen=.35; }`;

/** teach a three.js material about rooms, snow, wind and surface kinds */
function fx(m, o = {}) {
  const kind = o.kind || '';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    const baked = kind === 'baked';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_NOISE}\nuniform float uTime,uSnow; uniform sampler2D uRoom; varying vec3 vWP; varying vec4 vKR; varying vec3 vG;
        ${baked ? 'attribute vec4 aK; attribute vec3 aG;' : ''}${kind === 'grass' ? 'attribute vec4 aI;' : ''}${o.seed ? 'uniform float uSeed;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${baked ? `vKR=aK; vG=aG; if(aK.x>4.5&&aK.x<5.5){ vec3 w=(modelMatrix*vec4(position,1.)).xyz; float a=smoothstep(.15,2.4,position.y)*.05; transformed.x+=sin(uTime*1.3+w.x*.7+w.z*.5)*a+sin(uTime*3.1+w.x*3.+w.y*4.)*a*.22; transformed.z+=cos(uTime*1.1+w.z*.8+w.x*.3)*a*.7; }`
          : `vKR=vec4(0.,0.,0.,${o.seed ? 'uSeed' : '0.'}); vG=position;`}
        ${kind === 'grass' ? `
          vec4 rm=texture2D(uRoom,(aI.xy+1.)/vec2(${LW + 2}.,${LD + 2}.)); float inb=step(-1.,aI.x)*step(aI.x,${LW}.+1.)*step(-1.,aI.y)*step(aI.y,${LD}.+1.);
          float sc=aI.w*(1.-inb*step(.5,rm.b)); float ca=cos(aI.z),sa=sin(aI.z); vec3 t=transformed; t.xz=mat2(ca,-sa,sa,ca)*t.xz; t.y*=mix(1.,.5,uSnow);
          float wv=sin(uTime*1.7+aI.x*.6+aI.y*.45)+.5*sin(uTime*3.3+aI.x*1.7-aI.y); t.xz+=vec2(.022,.014)*wv*(position.y/.14); transformed=t*sc+vec3(aI.x,0.,aI.y);
          vKR.x=position.y/.14; vG=vec3(aI.x,aI.w,aI.y);` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n{ vec4 w=vec4(transformed,1.);
        #ifdef USE_INSTANCING\n w=instanceMatrix*w;\n#endif\n vWP=(modelMatrix*w).xyz; }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_PARS)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat kH=0.,kSheen=0.,kLeaf=0.,kSkin=0.,kHair=0.;`)
      .replace('#include <normal_fragment_begin>', `${{ baked: FRAG_KIND, skin: FRAG_SKIN, hair: FRAG_HAIR, cloth: FRAG_CLOTH }[kind] || ''}
        ${kind === 'grass' ? 'diffuseColor.rgb*=mix(.5,1.35,vKR.x)*(.82+.36*vn(vec3(vG.xz*.55,1.))); diffuseColor.r*=.9+.35*vn(vec3(vG.xz*1.7,4.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.95),uSnow*.72);' : ''}
        ${o.color || ''}\n#include <normal_fragment_begin>\n${kind === 'grass' ? 'normal=normalize((viewMatrix*vec4(normalize(vec3(0.,1.,0.)+.25*inverseTransformDirection(normal,viewMatrix)),0.)).xyz);' : 'if(kH!=0.) normal=bumpN(normal,kH);'}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 wN=inverseTransformDirection(normal,viewMatrix); vec4 rm=vec4(0.);
        if(vWP.x>-1.&&vWP.z>-1.&&vWP.x<${LW}.+1.&&vWP.z<${LD}.+1.) rm=roomAt(wN);
        gRoom=floor(rm.r*255.+.5); gIn=step(.5,gRoom)*step(vWP.y,2.75);
        ${o.snow === false ? '' : `{ float sn=uSnow*smoothstep(.3,.75,wN.y+.22*(vn(vWP*3.)-.5))*(1.-gIn); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.97),sn*${o.snow === undefined ? '1.' : o.snow.toFixed(2)}); roughnessFactor=mix(roughnessFactor,.8,sn); metalnessFactor*=1.-sn; }`}`)
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin
        .replace('getPointLightInfo( pointLight, geometry, directLight );', 'getPointLightInfo( pointLight, geometry, directLight ); directLight.color*=lampMask(uLR[ i ]);'))
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        { float day=rm.g; vec3 amb=(uIn*(.35+.65*day)*(.86+.14*wN.y)+uLA*rm.a*(.85-.1*wN.y))*PI; iblIrradiance=mix(iblIrradiance*uOut,amb,gIn); radiance=mix(radiance*uOut,(radiance*.22+uIn*.5)*(.4+.6*day),gIn); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float nv=saturate(dot(normal,geometry.viewDir)); float rim=pow(1.-nv,3.);
          vec3 li=reflectedLight.indirectDiffuse+reflectedLight.directDiffuse;
          reflectedLight.indirectDiffuse+=li*rim*kSheen;
          reflectedLight.indirectDiffuse+=kLeaf*diffuseColor.rgb*uSunCol*.10;
          reflectedLight.indirectDiffuse+=kSkin*(li*vec3(.05,.0,-.02)+li*rim*vec3(.22,.07,.04));
          if(kHair>.5){ vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float th=dot(normal,normalize(up+geometry.viewDir*.35)); reflectedLight.indirectSpecular+=diffuseColor.rgb*(li*1.2+.04)*smoothstep(.55,.98,th)*1.3*(1.-smoothstep(.98,1.02,th)); } }`)
      .replace('#include <output_fragment>', `#include <output_fragment>\n${o.out || ''}`);
  };
  m.customProgramCacheKey = () => JSON.stringify([kind, o.snow, o.color, o.out, !!o.seed]);
  return m;
}
const stdMat = (p, o) => fx(new THREE.MeshStandardMaterial(p), o);

/* ---------- sky + image based light ---------- */
const skyU = {
  uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uGnd: { value: new THREE.Color() },
  uSunC: { value: new THREE.Color() }, uDir: { value: new THREE.Vector3(0, 1, 0) }, uNight: { value: 0 }, uTime: U.uTime, uCloud: { value: 1 },
};
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: GLSL_NOISE + `varying vec3 vD; uniform vec3 uTop,uHor,uGnd,uSunC,uDir; uniform float uNight,uTime,uCloud;
  void main(){ vec3 d=normalize(vD); float h=d.y; vec3 c=mix(uHor,uTop,pow(clamp(h,0.,1.),.5)); 
    float s=max(dot(d,uDir),0.); c+=uSunC*(pow(s,6.)*.16+pow(s,90.)*.6+smoothstep(.9993,.9997,s)*9.*(1.-uNight));
    if(uCloud>.5&&h>.02){ vec3 p=vec3(d.xz/(h+.12)*1.4+uTime*.004,uTime*.004); float n=vn(p)*.5+vn(p*2.1)*.27+vn(p*4.3)*.15+vn(p*9.)*.08; float cl=smoothstep(.5,.78,n)*smoothstep(.02,.2,h); c=mix(c,uHor*1.05+uSunC*.12,cl*(.85-.5*uNight)); 
      float st=step(.9975,h31(floor(d*190.)))*uNight*(1.-cl); c+=st*.9; }
    c=mix(c,uGnd,smoothstep(.0,-.12,h)); gl_FragColor=vec4(c,1.); }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), skyMat); sky.renderOrder = -10; sky.frustumCulled = false;
scene.add(sky);
const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), skyMat));
const pmrem = new THREE.PMREMGenerator(renderer);
let envRT = null;
const sun = new THREE.DirectionalLight('#fff', 1);
sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2;
Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 21, bottom: -21, near: 10, far: 95 });
scene.add(sun, sun.target);
scene.fog = new THREE.Fog('#cfe3ee', 60, 150);
const lampLights = Array.from({ length: NLAMPS }, () => { const l = new THREE.PointLight('#ffc98a', 0, 8.5, 1.5); scene.add(l); return l; });

const SKYKEYS = [ // hour, top, horizon, ground, sun colour, sun power, outdoor, indoor, exposure
  [0, '#0a1430', '#1c2c52', '#10151f', '#8fb0ff', .32, 1.25, '#2e3a5e', 1.25],
  [5, '#14234a', '#41507c', '#161c26', '#9fb8ff', .3, 1.2, '#3a4668', 1.2],
  [6.3, '#4a6fae', '#f3b38c', '#4c4a44', '#ffb27a', 1.0, 1, '#b9a99c', 1.1],
  [8, '#4d8fd6', '#cfe2ee', '#6f7a5c', '#ffe3bd', 2.3, .95, '#e6dccf', 1],
  [12.5, '#3f86d6', '#c6def0', '#76805f', '#fff3df', 2.75, .95, '#efe7dc', .95],
  [17, '#4a8bd2', '#e2dfd2', '#74795a', '#ffe0b0', 2.4, .95, '#ecdfce', 1],
  [19.2, '#4a62a0', '#ffab74', '#524a44', '#ff9d5c', 1.35, 1, '#bda392', 1.12],
  [20.6, '#1f2f62', '#8b6488', '#252733', '#a7a0ff', .3, 1.15, '#4f506e', 1.22],
  [22, '#0c1735', '#22335c', '#121823', '#8fb0ff', .32, 1.25, '#323d61', 1.25],
  [24, '#0a1430', '#1c2c52', '#10151f', '#8fb0ff', .32, 1.25, '#2e3a5e', 1.25],
];
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
let lastSky = -99, lastEnv = -99, daylight = 1, exposure = 1;
function setSky(h, winter, force) {
  if (!force && Math.abs(h - lastSky) < .03) return;
  lastSky = h;
  let i = 0; while (i < SKYKEYS.length - 2 && SKYKEYS[i + 1][0] <= h) i++;
  const a = SKYKEYS[i], b = SKYKEYS[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
  const col = (k, out) => out.copy(_c1.set(a[k])).lerp(_c2.set(b[k]), t);
  col(1, skyU.uTop.value); col(2, skyU.uHor.value); col(3, skyU.uGnd.value); col(4, skyU.uSunC.value); col(7, U.uIn.value);
  if (winter) skyU.uGnd.value.lerp(skyU.uHor.value, .5);
  const pw = lerp(a[5], b[5], t); exposure = lerp(a[8], b[8], t);
  U.uOut.value.setScalar(lerp(a[6], b[6], t));
  const grey = (c, k) => { const l = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(_c1.setRGB(l * .9, l, l * 1.25), k * (1 - daylight)); };
  const isDay = h > 5.7 && h < 20.2; daylight = clamp((pw - .3) / 1.6, 0, 1);
  const ang = isDay ? (h - 5.7) / 14.5 * Math.PI : 2.1;
  skyU.uDir.value.set(Math.cos(ang) * .85, Math.sin(ang) * .95 + .16, .55).normalize();
  skyU.uNight.value = 1 - clamp(daylight * 3, 0, 1);
  for (const c of [skyU.uTop.value, skyU.uHor.value, skyU.uGnd.value]) grey(c, winter ? .7 : .3);
  sun.color.copy(skyU.uSunC.value); sun.intensity = pw * (winter ? .82 : 1);
  U.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity * .5);
  sun.target.position.set(LW / 2, 0, LD / 2); sun.position.copy(sun.target.position).addScaledVector(skyU.uDir.value, 48);
  scene.fog.color.copy(skyU.uHor.value).lerp(skyU.uTop.value, .15);
  if (force || Math.abs(h - lastEnv) > .3) {
    lastEnv = h; skyU.uCloud.value = 0;
    const rt = pmrem.fromScene(envScene, .02, .1, 100); if (envRT) envRT.dispose(); envRT = rt; scene.environment = rt.texture; skyU.uCloud.value = 1;
  }
}

/* ---------- post processing ---------- */
const fsTri = new THREE.BufferGeometry();
fsTri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
fsTri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new THREE.Scene(), fsMesh = new THREE.Mesh(fsTri); fsMesh.frustumCulled = false; fsScene.add(fsMesh);
const pass = (frag, uniforms, ext) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 vUv;\n' + frag, ...ext });
const tU = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
const P_AO = pass(`uniform sampler2D tD; uniform mat4 uPI; uniform mat4 uP; uniform vec2 uR;
  vec3 vp(vec2 u){float d=texture2D(tD,u).x;vec4 p=uPI*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}
  void main(){ float d0=texture2D(tD,vUv).x; if(d0>.99995){gl_FragColor=vec4(1.);return;}
    vec3 p=vp(vUv); vec3 l=vp(vUv-vec2(uR.x,0.)),r=vp(vUv+vec2(uR.x,0.)),b=vp(vUv-vec2(0.,uR.y)),t=vp(vUv+vec2(0.,uR.y));
    vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p; vec3 n=normalize(cross(dx,dy));
    float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float rad=.55, pr=rad*uP[1][1]*.5/-p.z; float ao=0.;
    for(int i=0;i<12;i++){ float a=(float(i)+ign)*2.39996, q=sqrt((float(i)+.5)/12.); vec2 o=vec2(cos(a),sin(a))*q*pr; o.x*=uR.x/uR.y; vec3 s=vp(vUv+o)-p; float L=length(s); ao+=max(dot(s,n)/(L+1e-4)-.09,0.)*smoothstep(rad*1.6,rad*.3,L); }
    gl_FragColor=vec4(pow(clamp(1.-ao/12.*2.3,0.,1.),1.25),p.z/-220.,0.,1.); }`, { tD: tU(), uPI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uR: v2() });
const P_BLUR = pass(`uniform sampler2D tA; uniform vec2 uR; void main(){ vec2 c=texture2D(tA,vUv).xy; float s=0.,w=0.; for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){ vec2 q=texture2D(tA,vUv+(vec2(x,y)+.5)*uR).xy; float k=exp(-abs(q.y-c.y)*900.)+1e-4; s+=q.x*k; w+=k; } gl_FragColor=vec4(s/w,c.y,0.,1.); }`, { tA: tU(), uR: v2() });
const P_DOWN = pass(`uniform sampler2D tA; uniform vec2 uR; uniform float uT; void main(){ vec3 c=texture2D(tA,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=texture2D(tA,vUv+o*uR).rgb; } c/=8.; if(uT>0.){ c=min(c,vec3(12.)); float b=max(c.r,max(c.g,c.b)); c*=max(b-uT,0.)/max(b,1e-4); } gl_FragColor=vec4(c,1.); }`, { tA: tU(), uR: v2(), uT: { value: 0 } });
const P_UP = pass(`uniform sampler2D tA; uniform vec2 uR; void main(){ vec3 c=vec3(0.); c+=texture2D(tA,vUv+uR*vec2(-1,-1)).rgb+texture2D(tA,vUv+uR*vec2(1,-1)).rgb+texture2D(tA,vUv+uR*vec2(-1,1)).rgb+texture2D(tA,vUv+uR*vec2(1,1)).rgb; c+=2.*(texture2D(tA,vUv+uR*vec2(-1,0)).rgb+texture2D(tA,vUv+uR*vec2(1,0)).rgb+texture2D(tA,vUv+uR*vec2(0,-1)).rgb+texture2D(tA,vUv+uR*vec2(0,1)).rgb); c+=4.*texture2D(tA,vUv).rgb; gl_FragColor=vec4(c/16.*.85,1.); }`, { tA: tU(), uR: v2() }, { blending: THREE.AdditiveBlending, transparent: true });
const P_OUT = pass(`uniform sampler2D tC,tA,tB; uniform float uE,uAO,uBl,uSat; uniform vec2 uR;
  vec3 aces(vec3 x){ const mat3 i=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=i*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(o*x,0.,1.); }
  void main(){ vec3 c=texture2D(tC,vUv).rgb; c*=mix(1.,texture2D(tA,vUv).x,uAO); c+=texture2D(tB,vUv).rgb*uBl; c*=uE*1.12; c=aces(c);
    float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); c=clamp(c,0.,1.); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
    vec2 q=vUv-.5; c*=1.-dot(q,q)*.34; float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)/255.,1.); }`,
  { tC: tU(), tA: tU(), tB: tU(), uE: { value: 1 }, uAO: { value: 1 }, uBl: { value: .32 }, uSat: { value: 1.12 }, uR: v2() });

const QUALITY = [
  { n: 'Lowest', pr: .6, ms: 0, ao: 0, sh: 1024, every: 8, grass: .1, bloom: 2 },
  { n: 'Light', pr: .8, ms: 0, ao: 0, sh: 1536, every: 4, grass: .25, bloom: 3 },
  { n: 'Medium', pr: 1, ms: 2, ao: 1, sh: 2048, every: 2, grass: .55, bloom: 4 },
  { n: 'High', pr: 1.5, ms: 4, ao: 1, sh: 3072, every: 1, grass: 1, bloom: 5 },
  { n: 'Ultra', pr: 2, ms: 4, ao: 1, sh: 4096, every: 1, grass: 1, bloom: 5 },
];
const gfx = { q: 3, auto: true, w: 0, h: 0, rt: null, ao: [], bl: [], ms: 16, n: 0, acc: 0, cool: 0, white: null };
gfx.white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); gfx.white.needsUpdate = true;
const mkRT = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
function setupTargets() {
  const Q = QUALITY[gfx.q], W = innerWidth, H = innerHeight;
  const pr = Math.min(Q.pr, Math.max(1, window.devicePixelRatio || 1) * (Q.pr < 1 ? Q.pr : 1));
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  const cap = Math.min(1, Math.sqrt(5.2e6 / (W * pr * H * pr)));
  gfx.w = Math.round(W * pr * cap); gfx.h = Math.round(H * pr * cap);
  renderer.setSize(gfx.w, gfx.h, false); canvas3d.style.width = W + 'px'; canvas3d.style.height = H + 'px';
  if (gfx.rt) { gfx.rt.depthTexture.dispose(); gfx.rt.dispose(); }[...gfx.ao, ...gfx.bl].forEach(r => r.dispose());
  gfx.rt = mkRT(gfx.w, gfx.h, { depthBuffer: true, samples: Q.ms });
  gfx.rt.depthTexture = new THREE.DepthTexture(gfx.w, gfx.h, THREE.UnsignedIntType);
  gfx.ao = Q.ao ? [0, 1].map(() => mkRT(gfx.w / 2, gfx.h / 2)) : [];
  gfx.bl = Array.from({ length: Q.bloom }, (_, i) => mkRT(gfx.w >> (i + 1), gfx.h >> (i + 1)));
  camera.aspect = W / H; camera.updateProjectionMatrix();
  if (sun.shadow.mapSize.x !== Q.sh) { sun.shadow.mapSize.set(Q.sh, Q.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } gfx.fr = -1;
  if (window.onQuality) window.onQuality(Q);
}
function blit(m, rt) { fsMesh.material = m; renderer.setRenderTarget(rt); renderer.render(fsScene, fsCam); }
function renderFrame(sc = scene, cam = camera, exp = exposure) {
  const Q = QUALITY[gfx.q];
  renderer.info.reset();
  renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = sc !== scene || (gfx.fr = (gfx.fr || 0) + 1) % Q.every === 0;
  renderer.setRenderTarget(gfx.rt); renderer.clear(); renderer.render(sc, cam);
  if (Q.ao) {
    P_AO.uniforms.tD.value = gfx.rt.depthTexture; P_AO.uniforms.uPI.value.copy(cam.projectionMatrixInverse); P_AO.uniforms.uP.value.copy(cam.projectionMatrix); P_AO.uniforms.uR.value.set(2 / gfx.w, 2 / gfx.h);
    blit(P_AO, gfx.ao[0]);
    P_BLUR.uniforms.tA.value = gfx.ao[0].texture; P_BLUR.uniforms.uR.value.set(2 / gfx.w, 2 / gfx.h); blit(P_BLUR, gfx.ao[1]);
  }
  let src = gfx.rt; const ac = renderer.autoClear;
  gfx.bl.forEach((r, i) => { P_DOWN.uniforms.tA.value = src.texture; P_DOWN.uniforms.uR.value.set(1 / src.width, 1 / src.height); P_DOWN.uniforms.uT.value = i ? 0 : 1.4; blit(P_DOWN, r); src = r; });
  renderer.autoClear = false;
  for (let i = gfx.bl.length - 1; i > 0; i--) { P_UP.uniforms.tA.value = gfx.bl[i].texture; P_UP.uniforms.uR.value.set(1 / gfx.bl[i].width, 1 / gfx.bl[i].height); blit(P_UP, gfx.bl[i - 1]); }
  renderer.autoClear = ac;
  const u = P_OUT.uniforms; u.tC.value = gfx.rt.texture; u.tA.value = Q.ao ? gfx.ao[1].texture : gfx.white; u.tB.value = gfx.bl[0].texture; u.uE.value = exp;
  blit(P_OUT, null);
}
/** Watches the real frame time and moves the quality level up or down.
    If dropping all the way does not help (battery saver, a throttled tab), it goes back and stays. */
function autoQuality(ms) {
  if (!gfx.auto || document.hidden || ms > 400) { gfx.acc = gfx.n = 0; return; }
  gfx.acc += ms; gfx.n++;
  if (gfx.n < 60) return;
  gfx.ms = gfx.acc / gfx.n; gfx.acc = gfx.n = 0;
  if (gfx.cool > 0) { gfx.cool--; return; }
  if (gfx.from && gfx.ms <= 25) gfx.from = null;
  if (gfx.ms > 25) {
    if (gfx.q > 0) { if (!gfx.from) gfx.from = { q: gfx.q, ms: gfx.ms }; gfx.q--; gfx.maxQ = gfx.q; setupTargets(); }
    else if (gfx.from && gfx.ms > gfx.from.ms * .85) { gfx.q = gfx.maxQ = gfx.from.q; gfx.from = null; gfx.cool = 60; setupTargets(); }
  } else if (gfx.ms < 17.8 && gfx.q < (gfx.maxQ ?? 3)) { gfx.q++; gfx.cool = 2; setupTargets(); }
}
/** small picture of a 3D thing for the catalogue and portraits */
const thumbRT = new THREE.WebGLRenderTarget(192, 192, { type: THREE.FloatType, samples: 4 });
const thumbScene = new THREE.Scene(), thumbCam = new THREE.PerspectiveCamera(26, 1, .05, 60), thumbKey = new THREE.DirectionalLight('#fff3df', 2.1);
thumbKey.position.set(2, 4, 4); thumbScene.add(thumbKey);
let dayEnv = null;
function snap(obj, from, look, bg, gain = 1) {
  if (!dayEnv) { const h = lastSky; setSky(11, false, true); skyU.uCloud.value = 0; dayEnv = pmrem.fromScene(envScene, .02, .1, 100); setSky(h < 0 ? 11 : h, U.uSnow.value > .5, true); }
  thumbScene.environment = dayEnv.texture;
  const sn = U.uSnow.value, uo = U.uOut.value.clone(); U.uSnow.value = 0; U.uOut.value.setScalar(1.15);
  const holder = new THREE.Group(); holder.position.set(500, 0, 500); holder.add(obj); thumbScene.add(holder);
  thumbKey.position.set(502.4, 4, 504); thumbKey.target.position.set(500, .5, 500); thumbKey.target.updateMatrixWorld();
  thumbCam.position.set(500 + from[0], from[1], 500 + from[2]); thumbCam.lookAt(500 + look[0], look[1], 500 + look[2]);
  const cc = new THREE.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha();
  renderer.setClearColor('#000', 0); renderer.setRenderTarget(thumbRT); renderer.clear(); renderer.render(thumbScene, thumbCam);
  const N = 192, buf = new Float32Array(N * N * 4); renderer.readRenderTargetPixels(thumbRT, 0, 0, N, N, buf);
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); thumbScene.remove(holder); U.uSnow.value = sn; U.uOut.value.copy(uo);
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  const f = v => { v = Math.max(0, v) * .95 * gain; v = v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14); return 255 * Math.pow(Math.min(1, v), 1 / 2.2); };
  for (let i = 0; i < N * N; i++) { const s = i * 4, d = ((N - 1 - Math.floor(i / N)) * N + i % N) * 4, a = Math.min(1, buf[s + 3]), k = a > .01 ? 1 / a : 0; im.data[d] = f(buf[s] * k); im.data[d + 1] = f(buf[s + 1] * k); im.data[d + 2] = f(buf[s + 2] * k); im.data[d + 3] = a * 255; }
  x.putImageData(im, 0, 0); if (bg) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = bg; x.fillRect(0, 0, N, N); }
  return c.toDataURL('image/png');
}
