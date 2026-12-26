/* ============================================================
   Renderer: physically based materials, sky light, room-aware
   lighting, ambient occlusion, bloom, adaptive quality
   ============================================================ */
if ('legacyMode' in THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
else THREE.ColorManagement.enabled = true;

const canvas3d = document.getElementById('view');
const renderer = (() => {
  try { const r = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: false, powerPreference: 'high-performance', stencil: false }); if (r.capabilities.isWebGL2 && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'))) return r; } catch (e) { }
  const de = document.documentElement.lang === 'de', b = document.getElementById('busy'); b.style.cssText = 'font-size:18px;font-weight:400;text-align:center;padding:24px'; // nothing else of the game runs after this
  b.innerHTML = '<div style="max-width:32em;line-height:1.5"><b style="font-size:26px">Little Lives</b><br>' + (de ? 'Das Spiel ist in 3D, und dieser Browser kann es gerade nicht zeichnen (WebGL 2 fehlt). Schalte in den Einstellungen des Browsers die Grafikbeschleunigung ein, oder nimm eine neue Version von Chrome, Edge, Firefox oder Safari. Deine Familien sind noch da.' : 'The game is in 3D, and this browser cannot draw it at the moment (WebGL 2 is missing). Switch on graphics acceleration in the settings of the browser, or use a recent Chrome, Edge, Firefox or Safari. Your families are still there.') + '</div>';
  throw new Error('no WebGL 2');
})();
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.info.autoReset = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, .5, 460);

const NLAMPS = 5;
const ROOMV = `vec2(${LW + 2}.,${(LD + 2) * 3}.)`; // the plan of the rooms, one storey above the other; a storey is 2.8 high
const roomTexData = new Uint8Array((LW + 2) * (LD + 2) * 3 * 4);
const roomTex = new THREE.DataTexture(roomTexData, LW + 2, (LD + 2) * 3, THREE.RGBAFormat);
roomTex.magFilter = roomTex.minFilter = THREE.NearestFilter; roomTex.needsUpdate = true;
const U = {
  uRoom: { value: roomTex }, uTime: { value: 0 }, uSnow: { value: 0 }, uShel: { value: new THREE.Matrix4().multiplyScalar(0) }, // uShel, three columns: x, z, width, depth of what stands dry under glass in the garden, width < 0 = open sides
  uStep: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, -1)) }, // people on the stairs: x, z, height of the feet, storey (1.4: more than a third of the way into the light of the next one), < 0 = nobody
  uOut: { value: new THREE.Color(1, 1, 1) }, uIn: { value: new THREE.Color(1, 1, 1) },
  uLR: { value: new Array(NLAMPS).fill(-1) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uLA: { value: new THREE.Color(0, 0, 0) },
  uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() }, uDir: { value: new THREE.Vector3(0, 1, 0) },
};

/* ---------- shader additions shared by every surface ---------- */
const GLSL_NOISE = `
float sq(float x){return x*x;}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// the open sky in one direction; distant things fade into exactly this, so the horizon has no seam
const GLSL_SKY = `uniform vec3 uTop,uHor,uSunC,uDir;
vec3 skyCol(vec3 d){ return (mix(uHor,uTop,pow(max(d.y,0.),.5))+uSunC*pow(max(dot(d,uDir),0.),6.)*.16)*1.3; }
`;
const FRAG_PARS = GLSL_NOISE + GLSL_SKY + `
uniform sampler2D uRoom; uniform mat4 uShel; uniform vec4 uStep[3]; uniform float uTime,uSnow,uSn; uniform vec3 uOut,uIn,uSunCol,uLA; uniform float uLR[${NLAMPS}];
varying vec3 vWP; varying vec4 vKR; varying vec3 vG;
float bareUnder(){float a=1.;if(vWP.y<1.66)for(int i=0;i<3;i++){vec4 e=uShel[i];vec2 d=min(vWP.xz-e.xy,e.xy+abs(e.zw)-vWP.xz);float k=min(d.x,d.y);if(k>0.)a*=1.-(e.z<0.&&vWP.y<.07?smoothstep(.1,.85,k+.5*vn(vWP*2.6)-.25)*.9:smoothstep(0.,.05,k));}return a;}
// the room a surface belongs to; right on the line of a wall the indoor side wins, so wall ends stay clean
float lvAt(){return clamp(floor((vWP.y+.19)/2.8),0.,2.);} // the slab belongs to the storey above it
vec4 roomAt(vec3 wn,float lv){vec2 p=vWP.xz+wn.xz*.13+1.+vec2(0.,lv*${LD + 2}.),f=fract(p)-.5,e=sign(f)*step(.42,abs(f))*.15,r=1./${ROOMV}; vec4 a=texture2D(uRoom,p*r); if(e!=vec2(0.)){ vec4 b=texture2D(uRoom,(p+e)*r); if(b.r>a.r)a=b; b=texture2D(uRoom,(p+vec2(e.x,0.))*r); if(b.r>a.r)a=b; b=texture2D(uRoom,(p+vec2(0.,e.y))*r); if(b.r>a.r)a=b; } return a;}
vec3 bumpN(vec3 n,float h,float lim){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);
 vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);g*=min(1.,lim*abs(d)/max(length(g),1e-12));return normalize(abs(d)*n-g+1e-9*n);}
float gRoom,gIn,gRo2=-9.,gStep=0.;
float lampMask(float r){float a=abs(r-gRoom)<.5?1.:(gIn<.5&&r<.5?1.:0.);return gStep>0.?mix(a,abs(r-gRo2)<.5?1.:0.,gStep):a;}
`;
// surface kinds: 0 paint 1 wood 2 fabric 3 metal 4 ceramic 5 foliage 6 plastic 7 stone 8 leather 9 water 10 brick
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
  else if(k>9.5){ vec3 a=abs(cross(dFdx(vWP),dFdy(vWP))); vec2 b=(a.y>max(a.x,a.z)?vWP.xz:vec2(a.x>a.z?vWP.z:vWP.x,vWP.y))/vec2(.21,.075); b.x+=.5*mod(floor(b.y),2.); vec2 e=(.5-abs(fract(b)-.5))*vec2(.21,.075); float m=mix(.85,smoothstep(.003,.007,min(e.x,e.y)),mid),n=h31(vec3(floor(b),3.)); diffuseColor.rgb=mix(mix(vec3(.42,.38,.33),diffuseColor.rgb,.4),diffuseColor.rgb*(.7+.5*n+.12*vn(q*40.)),m); kH=m*.005*mid; }
  else { float n=vn(vec3(vWP.xz*4.+uTime*.15,uTime*.6))+.45*vn(vec3(vWP.xz*10.-uTime*.3,uTime*1.1)); diffuseColor.rgb*=.78+.3*n; kH=n*.011*mid; kSnow=0.; }
}`;
/* a card cut into leaves by a painted twig: red is light and shade, green is the outline */
const FRAG_LEAF = `{ diffuseColor.rgb*=mix(.42,1.32,cT.r)*(.9+.2*vn(vWP*1.3)); diffuseColor.r*=.94+.16*vn(vWP*2.3+7.); kLeaf=1.; kSnow=.2+.8*smoothstep(.42,.62,cT.r+.3*(vn(vWP*2.7)-.5)); }`;
const FRAG_SKIN = `{ float n=vn(vG*30.); diffuseColor.rgb*=.985+.03*n; roughnessFactor=.7+.06*n; kSkin=1.; }`;
/* faces: brows, lashes, lips, blush and hairline are painted by the shader in rest-pose head space,
   the eye and mouth openings are cut out per pixel, and expressions push the vertices */
let PARS_FACE = `uniform vec4 uF1,uF2,uF3,uF4,uF5,uF6,uEx; uniform vec3 uHC,uBC,uLC,uSC; uniform vec4 uMk; varying vec3 vLid;`;
let VERT_FACE = `{ vec3 p=position; float ax=abs(p.x),sx=p.x<0.?-1.:1.,fz=smoothstep(.03,.06,p.z);
  float j=uEx.y*smoothstep(uF3.x+.004,uF3.x-.010,p.y)*smoothstep(-.03,.045,p.z)*smoothstep(-.135,-.105,p.y); transformed.y-=j*.0105; transformed.z-=j*.004;
  float c=exp(-sq((ax-uF3.y)/.0155)-sq((p.y-uF3.x)/.014))*fz; transformed+=vec3(sx*.0042,.0058,-.0018)*c*(uEx.x-.26)*(uEx.x<0.?1.35:1.)+vec3(sx*.0009,.0012,-.0004)*c;
  float k=exp(-sq((ax-.037)/.017)-sq((p.y+.028)/.016))*fz*max(uEx.x,0.); transformed+=vec3(sx*.0014,.0024,.0026)*k;
  vLid=aLid; if(aLid.y>.5){ float cl=1.-clamp(uEx.w,0.,1.); transformed.y-=aLid.x*cl; transformed.z+=aLid.z*cl; } else if(aLid.y<-.5) transformed.y+=.0012*aLid.z*max(uEx.x,0.); }`;
let FRAG_FACE = `{ vec3 p=vG; float ax=abs(p.x),px=length(fwidth(p))*.6+1e-6,fz=smoothstep(.02,.05,p.z); vec3 q=vec3(ax,p.yz); vec3 C=diffuseColor.rgb;
  float n1=vn(p*38.); roughnessFactor=.7+.06*n1-.13*max(exp(-dot(vec2(ax/.014,(p.y+.022)/.022),vec2(ax/.014,(p.y+.022)/.022))),exp(-dot(vec2(ax/.03,(p.y-.052)/.018),vec2(ax/.03,(p.y-.052)/.018))))*fz; kSkin=1.; C*=.985+.03*n1;
  float lum=dot(C,vec3(.3,.6,.1)),pale=smoothstep(.08,.45,lum);
  float warm=smoothstep(.036,.0,distance(q,vec3(.042,-.030,.068)))*(.3+uF5.x)+.45*smoothstep(.02,.002,distance(q,vec3(0.,-.026,.108)))+.5*smoothstep(.03,.008,distance(q,vec3(.082,0.,-.01)))+.22*smoothstep(.02,.0,distance(q,vec3(0.,-.1,.082)));
  C*=mix(vec3(1.),mix(vec3(1.12,.86,.8),vec3(1.05,.76,.70),pale),clamp(warm,0.,1.1)*.62);
  float old=uF5.z, fzone=fz*smoothstep(.034,.012,abs(p.y+.016))*smoothstep(.06,.045,ax);
  if(uF5.y>.01&&fzone>.01){ vec2 g=vec2(p.x-p.z*.4*sign(p.x),p.y)*360.,id=floor(g),f=fract(g)-.5; float h=vn(vec3(id,3.)),h2=vn(vec3(id,11.)),h3=vn(vec3(id,23.)); float d=length(f-(vec2(h,h2)-.5)*.5); float fr=smoothstep(.34,.08,d+(.5-h3)*.2)*step(.46-.22*step(1.5,uF5.y),vn(vec3(id*.21,7.))*.6+h3*.4);
    C*=mix(vec3(1.),vec3(.80,.63,.50),fr*min(uF5.y,1.)*fzone*smoothstep(.0016,.0006,px)); C*=mix(vec3(1.),vec3(.96,.92,.89),min(uF5.y,1.)*fzone*.6); }
  if(p.z>.03){
   // eyes. The two rims of the lids are real strips of skin (vLid), everything else of an eye's surroundings is painted
   vec2 e=vec2(ax-uF1.x,p.y-uF1.y); e.y-=e.x*uF2.y; float u=e.x/uF1.z,uu=clamp(1.-u*u,0.,1.);
   float top=uF1.w*pow(uu,.6)*(1.-.13*u),lo=-uF2.x*pow(uu,.72)*(1.+.2*u)+max(uEx.x,0.)*.0012*uu; float up=mix(lo,top,uEx.w); float in1=step(abs(u),1.);
   if(abs(vLid.y)<.5&&in1>.5&&e.y<up&&e.y>lo){ float cu=-.8+.1*sq((e.y-(up+lo)*.5)/.003); if(u>cu) discard; C=mix(C*vec3(1.05,.62,.6),mix(C,vec3(.42,.27,.25),.6),smoothstep(cu-.16,cu,u)); roughnessFactor=.3; }
   float dU=e.y-up,dL=lo-e.y,ed=smoothstep(1.16,.9,abs(u));
   float cy=top*(.96+.04*uEx.w)+.0031+.0014*uu,dc=(e.y-cy)/(1.+.9*u*u),cf0=smoothstep(1.25,.65,abs(u-.04));
   float cr=exp(-sq(dc/(dc>0.?.0015:.00075)))*cf0*(.6+.4*uEx.w); C*=mix(vec3(1.),vec3(.70,.59,.57),cr*(.5+.6*uF2.w));
   C*=1.+.07*smoothstep(.0012,.0,abs(e.y-(up+cy)*.5))*cf0; kH+=(-.00045*exp(-sq(dc/.0011))*cf0+.0006*smoothstep(.0034,.0,abs(dU-.0015)))*ed;
   C=mix(C,uSC,uMk.y*smoothstep(-.001,.001,dU)*smoothstep(cy-up+.006,cy-up-.002,dU)*smoothstep(1.35,.8,abs(u))*step(-1.2,u));
   float lw=(.00045+uF2.z*.00085*(.3+.6*uu+.6*max(u,0.)))*(.7+.6*vn(vec3(p.x*1500.,p.y*300.,3.)));
   float la=smoothstep(lw+px+.00035,lw*.35-px,dU)*step(-.0009,dU)*ed*smoothstep(-1.15,-.1,u); C=mix(C,vec3(.026,.016,.012),la*(.6+.4*min(uF2.z,1.)));
   if(uF2.z>.9){ vec2 w=vec2(e.x-uF1.z*.93,e.y-.0004); float wg=smoothstep(.0009+px,.0,abs(w.y-w.x*.42))*step(0.,w.x)*smoothstep(.0052,.003,w.x); C=mix(C,vec3(.026,.016,.012),wg*.8); }
   C*=1.-.2*smoothstep(.0009+px,.0,abs(dL-.0009))*ed*smoothstep(-.7,.3,u)*(.4+.6*min(uF2.z,1.));
   float bag=smoothstep(.0032,.0,abs(dL-.0052-.002*uu))*smoothstep(1.2,.5,abs(u)); C*=1.-bag*(.025+.08*old); kH-=bag*(.00015+.00045*old);
   if(abs(vLid.y)>.5){ float r=abs(vLid.y); if(vLid.y>0.){ float dk=smoothstep(1.5,2.7,r)*(.5+.5*smoothstep(-1.,.1,u)); C=mix(C,vec3(.034,.02,.016),dk*.92); roughnessFactor=.7; }
     else { float wet=smoothstep(1.7,3.,r); C=mix(C,C*vec3(1.1,.8,.78)+vec3(.025,.01,.01),wet); roughnessFactor=mix(roughnessFactor,.34,wet); } kH=0.; }
   // brows: soft hair, denser at the inner end, feathered at the edges
   float bu=clamp((ax-uF4.w)/.041,0.,1.),by=uF4.x+.0014*sq(1.-bu)+uF4.z*(bu*(1.24-bu)*2.6)+(uEx.z-.3)*(.0016-.004*bu)+uEx.z*(.0035-.0052*bu); float bh=uF4.y*1.14*mix(1.,.36,smoothstep(.3,1.,bu))*smoothstep(-.06,.16,bu);
   float bd=(p.y-by),bs=vn(vec3((ax*(.55+.4*bu)-bd*(.83-1.2*bu))*1900.,(bd*(.55+.4*bu)+ax*(.83-1.2*bu))*240.,2.)),bn=vn(p*260.);
   float bm=smoothstep(bh*1.5+px,bh*.1,abs(bd)+(bn-.5)*.0012+(bs-.5)*.0007)*smoothstep(uF4.w-.005,uF4.w+.007,ax+(bs-.5)*.0015)*smoothstep(uF4.w+.045,uF4.w+.032,ax);
   float fine=smoothstep(.0009,.0003,px); bm*=mix(.84,smoothstep(.2,.8,bs)*.36+.68,fine)*(.86+.14*smoothstep(0.,.2,bu)); vec3 bc=dot(uBC,vec3(.33))<dot(C,vec3(.33))*1.2?min(uBC,C*.42):uBC; C=mix(C,bc,clamp(bm,0.,1.)*(.93-.14*bu));
   // nose
   C*=mix(vec3(1.),vec3(1.2,1.14,1.11),exp(-sq((ax-.0115)/.007)-sq((p.y+.012)/.016))*fz);   // the side of the nose takes light from the cheek
   float un=smoothstep(.019,.004,length((q-vec3(0.,-.036+uMk.w,.089+uF6.w))*vec3(.7,1.5,.8))); C*=mix(vec3(1.),vec3(1.34,1.2,1.13),un);   // light from below through the skin
   C*=mix(vec3(1.),vec3(.78,.66,.63),smoothstep(.0042+px,.001,length((q-vec3(.0056*uMk.z,-.0366+uMk.w,.0915+uF6.w))*vec3(1.,1.2,.55)))); 
   float wg=abs(length(q.xy-vec2(.0102*uMk.z,-.0292+uMk.w))-.0074); float al=smoothstep(.0017,.0,wg)*smoothstep(.013,.0165,ax/uMk.z+.35*(p.y+.03))*smoothstep(-.036,-.030,p.y)*smoothstep(-.018,-.023,p.y); C*=1.-.035*al; kH-=.0002*al;
   // mouth
   float my=p.y-uF3.x,um=ax/uF3.y,k=clamp(1.-um*um,0.,1.),ys=-.0003+.0009*smoothstep(0.,.36,um)-.0009*um*um; float ou=uEx.y*.0032*sqrt(k),od=uEx.y*.0056*sqrt(k); float m=my-ys;
   if(uEx.y>.03&&um<1.&&m<ou&&m>-od) discard;
   float hU=uF3.z*pow(k,.62)*(1.-.34*exp(-um*um*55.)+.2*exp(-sq((um-.27)*5.5))),hL=uF3.w*pow(k,.55);
   float vU=(m-ou)/max(hU,1e-5),vL=(-od-m)/max(hL,1e-5); float lu=m>=ou?smoothstep(hU+px+.0004,hU-px-.0004,m-ou):0.,ll=m<=-od?smoothstep(hL+px+.0005,hL-px-.0005,-od-m):0.; float lp=max(lu,ll)*smoothstep(1.03,.96,um);
   float vv=m>=ou?vU:vL,str=vn(vec3(p.x*900.,p.y*90.,1.)); vec3 lc=mix(C*mix(vec3(1.02,.66,.62),vec3(1.,.70,.68),pale),uLC,uMk.x); lc*=m>=ou?.80+.12*vU:1.05-.12*vL; lc*=.94+.1*str;
   C=mix(C,lc,lp); roughnessFactor=mix(roughnessFactor,.52-.14*uMk.x,lp); kH+=lp*(.0013*clamp(1.-sq(vv*1.35-.35),0.,1.)+.00006*str*smoothstep(.0008,.0003,px));
   float seam=smoothstep(.00085+px,.0,uEx.y>.03?min(abs(m-ou),abs(m+od)):abs(m))*smoothstep(1.06,.9,um); C*=1.-.58*seam; C*=1.-.05*smoothstep(.0038,.0006,length(vec2(ax-uF3.y,my-ys)));
   C*=1.-.15*smoothstep(.0045,.0,abs(-od-m-hL-.0035))*smoothstep(1.,.4,um); kH-=.0011*smoothstep(.0038,.0,ax)*smoothstep(uF3.x+uF3.z,uF3.x+uF3.z+.005,p.y)*smoothstep(-.034,-.040,p.y);
   vec2 a0=vec2(.0180,-.0300),b0=vec2(uF3.y+.0085,uF3.x-.004)-a0,g0=vec2(ax,p.y)-a0; float h0=clamp(dot(g0,b0)/dot(b0,b0),0.,1.),nl=smoothstep(.0060,.0,length(g0-b0*h0-vec2(.0028,.0006)*sin(h0*3.1416)))*sin(h0*3.1416); float ns=.75*old+.22*max(uEx.x,0.); C*=1.-.08*nl*ns; kH-=.0007*nl*ns;
   // lines of age
   if(old>.01){ float fl=smoothstep(.45,1.,sin((p.y+.0035*sin(p.x*55.+p.y*90.)+.006*vn(vec3(p.x*45.,p.y*30.,1.)))*520.))*smoothstep(.25,.6,vn(vec3(p.x*70.,p.y*260.,7.)))*smoothstep(.034,.042,p.y)*smoothstep(.066,.056,p.y)*smoothstep(.045,.03,ax); float cf=.32*smoothstep(.3,1.,sin(atan(e.y,e.x-.008)*13.+.6))*smoothstep(.0165,.0205,e.x)*smoothstep(.0305,.0225,e.x)*smoothstep(.014,.007,abs(e.y)); float ol=max(fl*.8,cf); C*=1.-.085*ol*old; kH-=.0005*ol*old; }
  }
  // stubble and the painted base of a beard: a soft, grainy shadow along jaw and upper lip
  if(uF5.w>.01){ float w0=uF5.w<.4?1.6:1.,nz=(vn(p*240.)-.5)*.007+(vn(p*90.)-.5)*.005,y=p.y+nz,x=ax+nz*.6;
    float lo2=smoothstep(.006*w0,-.012*w0,y+.048-(x-.028)*.95)*smoothstep(-.014,.014,p.z+nz)*smoothstep(-.074,-.062,y+max(p.z-.022,0.)*.8); float mo=smoothstep(.034,.018,x-(p.y+.05)*.5)*smoothstep(-.036,-.046,y)*smoothstep(.045,.062,p.z);
    float lipz=smoothstep(.9,1.5,length(vec2(ax/(uF3.y*1.02),(p.y-uF3.x+.0008)/.0086))); float sb=max(lo2,mo)*(p.z>.05?lipz:1.); float grain=smoothstep(.0011,.0003,px);
    float dots=mix(.78,.78+.13*(smoothstep(.3,.7,vn(p*900.))-.5)+.08*(vn(p*420.)-.5),grain); vec3 sc=mix(C*vec3(.5,.49,.53),uBC,.3); C=mix(C,sc,clamp(sb*min(uF5.w*1.5,.95)*dots,0.,1.)); }
  // scalp under the hair, with a soft hairline
  if(uF6.y>.01){ float f1=.0735+uF6.x+.0025*smoothstep(.012,.04,ax)-22.*sq(max(0.,ax-.042))-p.y,f2=p.z-.031+.011*exp(-sq((p.y-.018)/.02)),fd=min(f1,f2); float ear=distance(q,vec3(.079*uF6.z,-.002,-.010))-.035; float nape=smoothstep(-.058,-.034,p.y+(vn(vec3(atan(p.x,p.z)*55.,p.y*650.,1.))-.5)*.004); float s1=vn(vec3(atan(p.x,p.z+.03)*70.,p.y*600.,4.));
   float hm=smoothstep(.0045,-.0045,fd+(s1-.5)*.0025)*nape*smoothstep(-.002,.007,ear+(s1-.5)*.002)*(uF6.y<.35?1.+2.*smoothstep(.066,.04,p.y+.3*max(p.z,0.)):1.); hm*=max(smoothstep(.002,.012,p.y),smoothstep(-.006,-.014,p.z)); C=mix(C,uHC*(.76+.1*s1),hm*uF6.y); roughnessFactor=mix(roughnessFactor,.8,hm*uF6.y); }
  kH*=smoothstep(.0015,.0005,px); kLim=.5; diffuseColor.rgb=C; }`;
const PARS_HAIR = `uniform vec4 uFl; uniform vec2 uTip;`;
const FRAG_HAIR = `if(uTip.y<0.){ // beard: single hairs that thin out at the edge, away from the middle and down; uFl = mouth height, mouth width, share of grey
  vec3 p=vG; float px=length(fwidth(p))+1e-6,ax=abs(p.x),e=vKR.x,f1=smoothstep(.0021,.0005,px),mu=smoothstep(uFl.x-.006,uFl.x+.001,p.y)*smoothstep(uFl.y*1.7,uFl.y,ax);
  vec2 q=vec2(ax-p.z*.55,p.y),d=normalize(mix(vec2(.2,-1.),vec2(1.,-.55),mu)); float u=dot(q,vec2(-d.y,d.x))+(vn(vec3(p.x*190.,p.y*190.,p.z*190.))-.5)*.0021,v=dot(q,d);
  float h=vn(vec3(u*1100.,v*170.,3.))+.5*(vn(vec3(u*420.,v*120.,7.))-.5),g=vn(vec3(u*800.,v*95.,11.)),c=vn(vec3(u*230.,v*60.,5.));
  float ck=smoothstep(uFl.x-.004,uFl.x+.018,p.y)*(1.-mu),dn=smoothstep(.06,.62+.36*ck,e),cov=smoothstep(-.1,.1,dn*1.4-h-.02),al=max(cov*(1.-.3*ck*(1.-e)),.5*smoothstep(.02,.4+.4*ck,e)); al=mix(smoothstep(.04,.62+.36*ck,e)*.93,al,f1); if(al<.035) discard;
  diffuseColor.rgb*=mix(1.,.55+.75*g+.5*(c-.5),f1)*mix(.62,1.,mix(1.,cov,f1));
  float wh=clamp(uFl.z*(.6+.8*smoothstep(uFl.x-.012,uFl.x-.04,p.y)),0.,.95); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.29,.28)*(.75+.5*c),mix(wh,smoothstep(.14,-.14,g*.5+c*.5-.22-wh*.55),f1*.7));
  diffuseColor.rgb*=1.+(.2+.9*uFl.z)*mu*(1.-smoothstep(.15,.75,e)); diffuseColor.a=al; roughnessFactor=.62; kH=(g*.0006+c*.0009)*f1; kHair=.05; kLim=.8;
  vec3 A=dFdx(-vViewPosition),B=dFdy(-vViewPosition); kT=normalize(A*dFdy(u)-B*dFdx(u)+1e-9); } else {
  { vec3 p=vG; float px=length(fwidth(p))+1e-6,dx=abs(p.x-uFl.x),s,lng=p.y;
  if(uFl.w>.5&&uFl.w<1.5&&(p.z<-.121||abs(p.x)>.1)){ float tl=clamp((.06-p.y)/.21,0.,1.); vec2 tc=p.z<-.121?vec2(.003+.009*tl,-.184+.026*tl):vec2(sign(p.x)*.108,-.02); s=.026*atan(p.x-tc.x,p.z-tc.y)+.004*sin(p.y*40.); } else if(uFl.w<.5){ float z=p.z+uFl.w*smoothstep(.03,.135,-p.y)*smoothstep(-.11,-.03,p.z); s=z>uFl.z?uFl.z+.08*atan(z-uFl.z,dx):(z<uFl.y?uFl.y-.08*atan(uFl.y-z,dx):z); if(uFl.w>0.) s+=.8*dx*(1.-smoothstep(-.01,.045,p.y))*smoothstep(-.02,.045,z); if(p.x<uFl.x) s=2.*uFl.y-.2513-s; } else if(uFl.w<1.5){ s=.085*atan(p.x,p.y-.042+.11*step(.5,uFl.x)); lng=p.z; } else { s=p.x*.6+p.z*.6+p.y*.5+.010*sin(p.y*110.+p.x*60.); }
  s+=max(uTip.y,0.)*step(uTip.y,1.5)*sin(lng*62.)*.6; float plt=1.; if(uTip.y>1.5){ float xc=uTip.y<2.5?sign(p.x)*.089:uTip.y<3.5?.003:.082; if(uTip.y<2.5?(abs(p.x)>.055&&p.y<-.03):uTip.y<3.5?(p.z<-.096&&p.y<-.012):(p.x>.055&&p.y<-.055)){ float o=abs(p.x-xc); s=(p.y+o*1.15)*.75; lng=(p.y-o)*.4; plt=.72+.28*smoothstep(.0008,.0055,o); } } if(uFl.w<1.5) s+=(vn(vec3(s*24.,lng*15.,1.))-.5)*.007;
  float a=vn(vec3(s*85.,lng*4.,2.)),b=vn(vec3(s*300.,lng*7.,5.)),c=vn(vec3(s*1150.,lng*12.,9.)),k=vn(vec3(s*47.,lng*6.5,4.)); float f1=smoothstep(.0034,.0013,px),f2=smoothstep(.0012,.0004,px);
  if(uFl.w>1.5){ vec3 q=p+(vec3(vn(p*75.),vn(p*75.+7.),vn(p*75.+13.))-.5)*.016; k=vn(q*105.); float g=vn(q*235.),far=smoothstep(.0045,.0015,px); a=clamp((k-.5)*(.8+.7*far)+.5+(g-.5)*.8*far,0.,1.); k=mix(.5,k,.4+.6*far); b=mix(.5,vn(q*520.),f2); c=mix(.5,vn(p*900.),f2); }
  if(uFl.w>.5&&uFl.w<1.5){ float m=smoothstep(.012,.075,length(p.xy-vec2(0.,.042))); k=mix(.55,k,m); b=mix(.5,b,m); c=mix(.5,c,m); }
  float nv=abs(dot(normalize(vNormal),normalize(vViewPosition)));
  float thr=uTip.x*(.05+.5*b*b+.2*a), ed=smoothstep(thr,thr+.8,vKR.x), hr=vn(vec3(s*820.,lng*38.,3.))+.45*(vn(vec3(s*330.,lng*90.,8.))-.5), cov=smoothstep(-.16,.16,ed*1.3-hr-.04), al=mix(smoothstep(0.,.75,ed),max(cov*(.45+.55*ed),smoothstep(.45,1.,ed)),smoothstep(.003,.001,px));
  if(al<.05 || nv<.4*f1*min(uTip.x*2.,1.)*smoothstep(.34,.72,b*.55+c*.45)*(1.-smoothstep(.35,.8,vKR.x))) discard; diffuseColor.a=al;
  float g1=smoothstep(.0050,.0022,px),g2=smoothstep(.0022,.0010,px),g3=smoothstep(.0010,.00045,px);
  float w1=smoothstep(.15,.85,vn(vec3(s*150.,lng*9.,21.)))-.5,w2=smoothstep(.15,.85,vn(vec3(s*370.,lng*13.,23.)))-.5,w3=vn(vec3(s*850.,lng*20.,27.))-.5,w0=vn(vec3(s*38.,lng*7.,31.))-.5;
  if(uFl.w>1.5){ w1=(k-.5)*.9; w2=b-.5; w3=c-.5; w0=(a-.5)*.5; }
  float st=w1*.40*g1+w2*.46*g2+w3*.34*g3;
  diffuseColor.rgb*=(.9+st+.14*w0)*mix(1.08,.9,smoothstep(-.1,.11,p.y))*(.86+.14*smoothstep(0.,.6,vKR.x)); diffuseColor.rgb*=mix(vec3(1.),vec3(1.07,1.015,.94),a)*plt;
  if(uFl.w<.5) diffuseColor.rgb*=1.-.3*smoothstep(.0045,.0006,dx)*smoothstep(.066,.08,p.y)*smoothstep(-.06,-.03,p.z); roughnessFactor=.62; kH=0.; kHair=.64+w1*.22*g1+w2*.2*g2+w0*.06; kLim=.9;
  if(uFl.w>1.5){ roughnessFactor=.8; kH=(k*.0012+b*.0006*g2); kHair=.12; }
  vec3 N=normalize(vNormal),U=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); kT=U-N*dot(U,N); kT*=inversesqrt(dot(kT,kT)+.02); if(!gl_FrontFacing) diffuseColor.rgb*=1.15; } }`;
const FRAG_CLOTH = `{ float px=length(fwidth(vG)); float fade=smoothstep(.006,.001,px); float n=vn(vG*vec3(9.,5.,9.)+vKR.w*9.),m=vn(vG*vec3(26.,13.,26.)+vKR.w*5.);
  float we=sin(vG.x*2600.)*sin(vG.y*2600.); fade=smoothstep(.0014,.0005,px); diffuseColor.rgb*=.9+.14*n+.08*we*fade; roughnessFactor=.88; kH=n*.024+m*.008+we*.00012*fade; kSheen=.35; }`;
/* clothes: seams, collars, pockets, buttons, prints and folds in rest-pose body space.
   uG: 1 tee 2 knit 3 hoodie 4 suit 5 dress 6 shirt 7 tank 8 polo 9 jacket 10 turtleneck 11 sundress, 21 trousers 22 shorts 23 skirt 24 jeans 25 joggers 26 leggings 27 pencil, 30 shirt front 40 shoes */
const PARS_WEAR = `uniform vec4 uD,uS,uCt; uniform vec3 uC2,uNk; uniform vec2 uG;
float ln(float d,float w,float px){return 1.-smoothstep(w-px*.5,w+px,abs(d));}
float det(float per,float px){return smoothstep(2.6,6.5,per/px);} // is something that repeats this often still to be told apart
float lna(float d,float w,float px){float W=max(w,px*.8);return ln(d,W,px)*w/W;} // a line thinner than a pixel grows pale, it does not break up
vec3 rnd3(float an,float k,float y,float s){return vec3(sin(an)*k+s,y,cos(an)*k);} // a place for noise that runs round the body and meets itself at the back
float sqw(float v,float w){return smoothstep(-w,w,abs(fract(v+.25)-.5)-.25);} // fract(v)>.5 with a soft edge`;
const FRAG_WEAR = `{ vec3 p=vG,C=diffuseColor.rgb; float q=uD.x,t=uD.y,g=uG.x,ds=uG.y,px=length(fwidth(p))*.65+1e-6,ax=abs(p.x),sx=p.x<0.?-1.:1.,y=p.y/q; bool fr=p.z>.005; float near=smoothstep(.0045,.0012,px),fine=smoothstep(.0013,.0004,px);
  float al=(ax-uS.x)*.5312+(uS.y-p.y)*.8473,xm=(uS.x+(uS.y-p.y)*.6269+.08*t)*.5+.012*t,arm=g<20.?smoothstep(xm-.012,xm+.012,ax)*smoothstep(-.02,.035,al):0.,full=uS.z+uS.w; float an=atan(p.x,p.z),up=smoothstep(1.29,1.37,y),au=mix(atan(p.x,abs(p.z))*.13,p.x*1.1,smoothstep(1.05,1.28,y)*max(smoothstep(-.01,.03,abs(p.z)),up)),over=p.y+up*max(0.,.07*t-abs(p.z)); au+=sx*up*smoothstep(.08,.13,ax)*max(0.,1.40*q-p.y)*.8; /* over: height measured along the cloth where it runs over the shoulder, so motifs keep their shape */ float seam=0.,rib=0.,H=0.,rg=.88; vec3 K=C;
  // folds
  float ff=vn(vec3(p.x*9.+p.y*5.,p.y*8.-p.x*6.,p.z*9.+g))+.5*vn(vec3(p.x*20.,p.y*17.+p.x*9.,p.z*20.)); H=ff*.013;
  if(g<20.){ float el=exp(-sq((al-uS.z)/(.055*q))); H+=arm*(vn(vec3(al*44./q,p.z*16.+p.x*4.,3.))*(.0016+.0036*el)); float ws=(1.-arm)*smoothstep(1.17,1.04,y)*smoothstep(.88,.96,y); H+=ws*vn(vec3(p.x*7.,p.y*46.+p.x*9.,p.z*7.))*.0055; float pit=(1.-arm)*exp(-sq((ax-uS.x*.9)/.045)-sq((y-1.24)/.06)); H+=pit*vn(vec3((ax*.8+p.y)*60.,p.z*10.,1.))*.007; }
  else if(g<30.&&g!=23.&&g!=27.){ float kn=exp(-sq((y-.49)/.055)),an2=smoothstep(.24,.12,y),cr=exp(-sq((y-.87)/.04)); H+=(g==26.?.35:1.)*vn(vec3(p.y*52./q,(ax*3.+p.z)*14.,sx*3.))*(.0014+.0034*kn+.0060*an2)+cr*vn(vec3((ax*1.4+p.y*.6)*62.,p.z*12.,2.))*.003*(g==26.?.3:1.); }
  else if(g==23.||g==27.) H+=vn(rnd3(an,g==23.?6.:2.5,p.y*5.,1.))*.006;
  if(g==5.||g==11.) H+=smoothstep(1.02,.8,y)*vn(rnd3(an,7.,p.y*3.,2.))*.010;
  // patterns belong either to the trunk or to the sleeve: coordinates are never blended, the cut lies in the armhole seam
  if(g<20.) arm=y>1.2?step(uS.x+.004*t+(1.385-y)*.10*q,ax):step(.5,arm);
  float aw=atan(p.z,(ax-uS.x)*.8473+(p.y-uS.y)*.5312)*.05*t; // round the sleeve
  // cloth structure
  float tw=(g==24.||g==9.)?sin((p.x+p.y*1.0+p.z)*2300.)*fine:0.;
  if(g==24.||g==9.){ float wn=vn(p*vec3(60.,18.,60.)); C*=.84+.22*wn+.10*tw; if(g==24.) C*=mix(1.,1.32,smoothstep(.055,.0,abs(ax-.088*t))*smoothstep(.40,.62,y)*smoothstep(.90,.76,y)*step(0.,p.z)); H+=tw*.00012; rg=.92; }
  else if(g==2.||g==10.){ float kx=mix(an*.12977,aw,arm),ky=mix(p.y,al,arm); float kn=abs(sin(kx*524.)),kp=det(.006,px*1.5); C*=.985+kp*(.04*kn-.025); rg=.95; } // stocking stitch at its real size: ribs 6 mm apart, colour only (a bump this fine makes zigzags)
  else { float we=sin(p.x*2500.)*sin(p.y*2500.); C*=.965+.06*we*fine; H+=we*.0001*fine; if(g==4.||g==27.||g==21.) rg=.8; if(g==26.) rg=.62; }
  // prints
  if(ds>.5&&g<20.&&g!=4.&&g!=3.){ float aB=arm; arm=y>1.2?step(uS.x+.004*t+(1.385-y)*.10*q,ax):step(.5,arm); float sc=mix(over,uS.y-al*1.05,arm),wu=arm>.5?atan(p.z,(ax-uS.x)*.8473+(p.y-uS.y)*.5312)*.052*t:au; vec3 P=uC2; float mk=0.; /* wu: round the body, or round the sleeve */
   if(ds<1.5) mk=smoothstep(-px,px,sin(sc*82./t)*.018-.004)*.95;
   else if(ds<2.5){ float u1=wu*26.,v1=sc*26.; float ec=max(.04,px*30.),ga=smoothstep(.33-ec,.33+ec,abs(fract(u1)-.5)),gb=smoothstep(.33-ec,.33+ec,abs(fract(v1)-.5)); mk=mix(.22,ga*.5+gb*.5,det(.038,px*.6))*.76; C=mix(C,vec3(1.)-(1.-C)*.5,lna(fract(u1)-.5,.04,px*26.)*.22+lna(fract(v1)-.5,.04,px*26.)*.22); }
   else if(ds<3.5) mk=ln(sc-1.235*q,.034*t,px)*(1.-arm)+ln(sc-1.235*q-.045*t,.004*t,px)*(1.-arm);
   else if(ds<4.5){ vec2 uv=vec2(wu,sc)*24./t; vec2 ce=floor(uv); vec2 o=vec2(h31(vec3(ce,1.)),h31(vec3(ce,2.)))*.5-.25; vec2 d=fract(uv)-.5-o; float r=length(d),pt=.17+.07*cos(atan(d.y,d.x)*5.); float e=px*24.; mk=smoothstep(pt+e,pt-e,r); C=mix(C,vec3(.98,.82,.30),0.); if(r<.065){ mk=1.; P=vec3(.92,.62,.12); } }
   else if(ds<5.5) mk=arm; else mk=prn(ds,vec2(wu,sc)/t,C,P,px/t);
   C=mix(C,P,clamp(mk,0.,1.)); arm=aB; }
  /*PRINT*/
  K=C;
  // neckline distance (metres from the collar edge)
  float nd=(length((p-vec3(0.,1.47*q+uNk.y,.02))/(vec3(uNk.x,.075,uNk.x*1.05)*t))-1.)*uNk.x*t;
  if(g<20.){ float ah=ln(ax-uS.x-.004*t-(1.385-y)*.10*q,.0010,px)*step(1.22,y); if(g!=7.&&g!=11.&&g!=5.) seam=max(seam,ah); seam=max(seam,ln(p.z+.004,.0009,px)*step(.03,ax)*(1.-arm)*step(y,1.25)*.7); }
  float hem=0.,cuff=0.;
  if(g==1.||g==8.){ rib=smoothstep(.017*t+px,.016*t,nd)*step(g,7.); hem=ln(y-.925,.0009/q,px/q); cuff=ln(al-.135*q,.0010,px)*arm; seam=max(seam,ln(nd-.017*t,.0011,px)*step(g,7.)); }
  if(g==2.){ rib=max(max(smoothstep(.020*t+px,.019*t,nd),step(y,.945)),step(full-.05*q,al)*arm); }
  if(g==10.){ rib=max(max(step(1.415,y)*(1.-arm),step(y,.945)),step(full-.05*q,al)*arm); }
  if(g==3.){ rib=max(step(y,.935),step(full-.045*q,al)*arm); if(fr){ float pk=max(abs(y-1.02)*q-.055*q,ax-(.115-(y-.965)*.32*step(.965,y))*t); seam=max(seam,ln(pk,.0014,px)*step(abs(y-1.02),.056)); H+=smoothstep(max(.0025,px*2.),-max(.0025,px*2.),pk)*.0018; float zp=ln(p.x,.0030,px)*step(y,1.40); C=mix(C,vec3(.62),zp*.0); } }
  if(g==4.){ rg=.78; C*=.96+.06*sin(p.x*900.)*fine; if(fr){ float v=ax-(y-1.13)*.26*q-.0; float lp=ax-(.012+(y-1.13)*.44)*t; float lap=step(1.13,y)*step(y,1.40)*smoothstep(px,-px,lp); H+=lap*.004; seam=max(seam,ln(lp,.0013,px)*step(1.13,y)*step(y,1.39)); seam=max(seam,ln((y-1.315)*q-(ax-.05)*.5,.0012,px)*lap); C*=1.-.0*lap; seam=max(seam,ln(p.x-.004,.0011,px)*step(y,1.13)); float bt=min(length(vec2(p.x-.012*t,(y-1.10)*q)),length(vec2(p.x-.012*t,(y-1.03)*q))); C=mix(C,C*.35+.02,smoothstep(.0062*t+px,.0062*t-px,bt)); H+=smoothstep(.007*t,.004*t,bt)*.002; seam=max(seam,max(ln((y-1.0)*q-(ax-.09*t)*.12,.0016,px),0.)*step(.055*t,ax)*step(ax,.125*t)*step(1.-arm,1.1)); seam=max(seam,ln((y-1.27)*q,.0016,px)*step(.05*t,p.x)*step(p.x,.10*t)); } cuff=ln(al-full+.05*q,.0010,px)*arm*.6; if(arm>.5&&p.z<0.){ float cb=length(vec2(mod(al-full+.045*q,.014)-.007,p.z+.024*t)); C=mix(C,C*.4,smoothstep(.0036+px,.0036-px,cb)*step(full-.045*q,al)*step(al,full)); } }
  if(g==6.||g==8.){ float pb=g==6.?.84:1.30; if(fr){ float pl=ax-.013*t; float on=step(pb,y)*step(y,1.43); seam=max(seam,ln(pl,.0009,px)*on); H+=smoothstep(.001,-.001,pl)*on*.0012; float by=(y-1.40)*q; float cb=length(vec2(p.x,mod(by,.072*q)-.036*q)); float bo=smoothstep(.0052*t+px,.0052*t-px,cb)*on; C=mix(C,mix(vec3(.93,.91,.86),C*.35,step(.55,dot(C,vec3(.33)))),bo); H+=bo*.0016; if(g==6.){ vec2 pk=vec2(p.x-.075*t,(y-1.265)*q); float pd=max(abs(pk.x)-.030*t,abs(pk.y)-.033*t+.012*smoothstep(0.,.03,abs(pk.x))*step(pk.y,0.)); seam=max(seam,ln(pd,.0010,px)); H+=smoothstep(.001,-.001,pd)*.0012; } }
   if(g==6.){ cuff=ln(al-full+.052*q,.0011,px)*arm; H+=step(full-.052*q,al)*arm*.0014; seam=max(seam,ln((y-1.375)*q-ax*.05,.0009,px)*step(p.z,-.01)*(1.-arm)); } else rib=max(rib,step(.135*q,al)*arm); }
  if(g==7.||g==11.||g==5.){ float ed=smoothstep(.0085*t+px,.0085*t-px,nd); C=mix(C,g==7.&&ds<.5?uC2:C*.80,ed); seam=max(seam,ln(nd-.0085*t,.0009,px)); if(g==7.) hem=ln(y-.925,.0009/q,px/q); }
  if(g==5.||g==11.){ float wy=(y-1.055)*q; float bl=smoothstep(.013*t+px,.013*t-px,abs(wy)); C=mix(C,g==5.?C*.62:mix(uC2,C,.25),bl); H+=bl*.0025; if(g==5.&&fr){ float bk=max(abs(p.x)-.012*t,abs(wy)-.011*t); C=mix(C,vec3(.80,.66,.34),ln(bk,.0018*t,px)); rg=mix(rg,.35,ln(bk,.0018*t,px)); } hem=ln((y-(g==5.?.525:.62))*q,.0010,px); }
  if(g==9.){ if(fr){ seam=max(seam,ln(ax-.052*t-(y>1.32?(y-1.32)*.3:0.),.0011,px)*step(y,1.40)); vec2 pk=vec2(ax-.098*t,(y-1.255)*q); float pd=max(abs(pk.x)-.033*t,abs(pk.y)-.034*t); float fl=max(abs(pk.x)-.035*t,abs(pk.y-.026*t)-.012*t+abs(pk.x)*.25); seam=max(seam,max(ln(pd,.0010,px),ln(fl,.0012,px))); H+=smoothstep(.001,-.001,fl)*.0016; float cb=min(length(pk-vec2(0.,.020*t)),length(vec2(ax-.036*t,mod((y-1.33)*q,.07*q)-.035*q))); C=mix(C,vec3(.72,.55,.32),smoothstep(.0050*t+px,.0050*t-px,cb)); } seam=max(seam,max(ln((y-1.325)*q,.0010,px)*(1.-arm),ln((y-.955)*q,.0011,px))); cuff=ln(al-full+.05*q,.0011,px)*arm; }
  if(g>20.&&g<30.){ float wb=(y-.972)*q; if(g!=26.&&g!=25.){ seam=max(seam,ln((y-.945)*q,.0011,px)); H+=step(.945,y)*.0012; }
   if(g==21.||g==24.||g==22.){ if(fr){ float fly=ln(p.x-.014*t-.014*t*smoothstep(.90,.86,y),.0010,px)*step(.855,y)*step(y,.945); seam=max(seam,fly); seam=max(seam,ln(p.x,.0010,px)*step(.80,y)*step(y,.945)*.8); vec2 pc=vec2(ax-.150*t,(y-.950)*q); seam=max(seam,ln(length(pc*vec2(1.,.92))-.060*t,.0012,px)*step(y,.945)*step(ax,.147*t)); float bt=length(vec2(p.x-.004,wb)); C=mix(C,g==24.?vec3(.70,.52,.30):C*.4,smoothstep(.0062*t+px,.0062*t-px,bt)*(g==21.?0.:1.)); }
    else { vec2 pk=vec2(ax-.070*t,(y-.868)*q); float pd=max(abs(pk.x)-.040*t,abs(pk.y)-.040*t+.35*max(.012*t-abs(pk.x)*.3,0.)*step(pk.y,0.)); seam=max(seam,ln(pd,.0012,px)); if(g==24.) seam=max(seam,ln(pk.y-.004*t+abs(abs(pk.x)-.018*t)*.6,.0008,px)*step(abs(pk.x),.039*t)*.8); }
    if(g==21.){ float bl=smoothstep(.0125*t+px,.0125*t-px,abs(wb)); C=mix(C,vec3(.10,.055,.03),bl); rg=mix(rg,.45,bl); H+=bl*.0018; if(fr){ float bk=max(abs(p.x)-.017*t,abs(wb)-.0125*t); float bb=ln(bk,.0024*t,px); C=mix(C,vec3(.75,.68,.52),bb); rg=mix(rg,.28,bb); } } }
   seam=max(seam,ln(p.z+.004,.0010,px)*step(.10*t,ax)*step(y,.945)*.8); seam=max(seam,ln(ax-.028*t,.0008,px)*step(y,.80)*0.);
   if(g==21.){ H+=smoothstep(.014*t,.002*t,abs(ax-.090*t))*smoothstep(.82,.76,y)*step(0.,p.z)*.0016; /* a soft press crease: a hard one breaks into dashes */ hem=ln((y-.115)*q,.0009,px); } if(g==22.) hem=ln((y-.585)*q,.0010,px); if(g==24.){ hem=ln((y-.118)*q,.0009,px); C=mix(C,C*1.45+.04,smoothstep(.108,.104,y)*0.+step(y,.150)*step(.100,y)*.0); }
   if(g==25.){ rib=max(step(.948,y),step(y,.150)); if(fr) C=mix(C,uC2,max(ln(ax-.012*t,.0019*t,px)*step(.89,y)*step(y,.955),0.)); C=mix(C,uC2,(ln(p.z-.006*t,.0052*t,px))*step(.10*t,ax)*step(.15,y)*step(y,.945)*.9); }
   if(g==23.) hem=ln((y-.625)*q,.0010,px); if(g==27.){ hem=ln((y-.585)*q,.0010,px); seam=max(seam,ln(p.x,.0010,px)*step(p.z,0.)*step(y,.945)); } if(g==26.) hem=ln((y-.155)*q,.0010,px); }
  if(g==30.){ float tie=ax-(.0135+.012*smoothstep(1.38,1.12,y))*t; float on=step(y,1.435)*step(1.02,y); float tb=smoothstep(px,-px,tie)*on; float kt=max(ax-.017*t+(1.40-y)*.18*q*0.,abs(y-1.412)*q-.014*q); float dg=step(.5,fract((p.x+p.y)*44.)); vec3 tc=mix(uC2,uC2*.62+.06,dg); C=mix(C,tc,tb*.98); C*=1.-.35*ln(kt,.0010,px)*step(ax,.02); H+=smoothstep(.002,-.004,tie)*on*.004; rg=mix(.8,.5,tb); if(tb<.5) seam=max(seam,0.); }
  if(g==40.){ float lx=(ax-uS.x)/t,lz=p.z/t,ly=(p.y-uS.y)/(uS.y/.086); if(ds<.5){ float ln1=step(abs(lx),.015)*step(.018,lz)*step(lz,.074)*step(-.045,ly); float lc=smoothstep(.0030,.0018,abs(mod(lz,.0118)-.0059)); C=mix(C,vec3(.93,.91,.86),ln1*lc); H+=ln1*lc*.0022; seam=max(seam,ln(abs(lx)-.017,.0010,px)*step(.014,lz)*step(lz,.078)*step(-.045,ly)); float tc=step(.092,lz)*step(ly,-.030); C=mix(C,vec3(.93,.91,.86),tc*.9); seam=max(seam,ln(lz-.091,.0010,px)); float sw=ln(ly+.045-(lz-.01)*.45,.0055,px)*step(-.03,lz)*step(lz,.055)*step(.025,abs(lx)); C=mix(C,vec3(.93,.91,.86),sw*.95); }
   else if(ds<1.5){ rg=.32; seam=max(seam,ln(lz-.070,.0010,px)); seam=max(seam,ln(length(vec2(lx,lz-.050))-.030,.0010,px)*step(-.045,ly)); } else { rg=.55; seam=max(seam,ln(lz-.076,.0011,px)); float ln1=step(abs(lx),.012)*step(-.055,ly); float lc=smoothstep(.0028,.0016,abs(mod(p.y+p.z,.0130)-.0065)); C=mix(C,vec3(.62,.50,.32),ln1*lc*step(.0,lz)); H+=ln1*lc*.002; }
   H*=.5; }
  /*CUT*/ seam=max(seam,max(hem,cuff)); seam*=clamp(.0022/px,.35,1.); // one unbroken row of stitching in the tone of the cloth 
  if(g==24.||g==9.){ C=mix(C,g==24.?vec3(.78,.50,.20):vec3(.80,.62,.38),seam*near*.32); C*=1.-.12*seam; } else C*=1.-seam*.2;
  if(rib>.01){ float rx=mix(an*.1203125,p.z+p.x*.0,arm)*(g==10.&&y>1.41?760.:640.); float fr1=det(.01,px),r1=mix(.5,.5+.5*sin(rx),fr1); C*=1.-rib*(.05+.13*r1); H+=rib*r1*.0011*fr1; seam=max(seam,0.); }
  // baked shade under the arms, between the legs and below hems
  float ao=1.; if(g<20.) ao-=.24*exp(-sq((ax-xm)/.020))*step(y,1.30)*step(1.0,y)*(1.-.0*arm); if(g>20.&&g<30.&&g!=23.&&g!=27.) ao-=.14*smoothstep(.034*t,.0,ax)*smoothstep(.95,.80,y); C*=ao*(.93+.09*ff);
  // what it is made of shows in how it shines: silk and satin gleam, denim and cotton only a little, wool and knit are matt with a soft light round the edge
  float sh=g==40.?0.:.22; if(rg>.75){ if(g==4.||g==12.){ rg=.99; sh=.62; } else if(g==2.||g==10.||g==13.||g==3.){ rg=.97; sh=.48; } else if(g==14.){ rg=.34; sh=.10; } else if(g==24.||g==9.){ rg=.78; sh=.14; } }
  diffuseColor.rgb=C; roughnessFactor=rg; kH=H; kSheen=sh; }`;

/* skin lets light wrap round a little, red furthest: soft shade with a warm edge. Cast shadows still count, they are in the light's colour */
const SKIN_LIGHT = THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
  'reflectedLight.directDiffuse += (gSkin>0. ? pow(saturate((vec3(dot(geometry.normal,directLight.direction))+vec3(.46,.32,.26))/vec3(1.46,1.32,1.26)),vec3(1.3))*directLight.color : irradiance) * BRDF_Lambert( material.diffuseColor );');
/** teach a three.js material about rooms, snow, wind and surface kinds. snow: false none, .15 a dusting, 1 all of it, 1.4 trodden: 40% covered in patches */
function fx(m, o = {}) {
  const kind = o.kind || '';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uSn: { value: o.snow === false ? 0 : o.snow ?? 1 } }, o.uniforms || {});
    const baked = kind === 'baked', leaf = kind === 'leaf', sway = 'vec3 w=(modelMatrix*vec4(position,1.)).xyz; float a=smoothstep(.15,2.4,position.y)*.05; transformed.x+=sin(uTime*1.3+w.x*.7+w.z*.5)*a+sin(uTime*3.1+w.x*3.+w.y*4.)*a*.22; transformed.z+=cos(uTime*1.1+w.z*.8+w.x*.3)*a*.7;';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_NOISE}\nuniform float uTime,uSnow; uniform sampler2D uRoom; varying vec3 vWP; varying vec4 vKR; varying vec3 vG;
        ${baked ? 'attribute vec4 aK; attribute vec3 aG;' : ''}${kind === 'hair' ? 'attribute float aE;' : ''}${o.face ? PARS_FACE + ' attribute vec3 aLid;' : ''}${kind === 'grass' ? 'attribute vec4 aI;' : ''}${o.seed ? 'uniform float uSeed;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${baked ? `vKR=aK; vG=aG; if(aK.x>4.5&&aK.x<5.5){ ${sway} }`
          : leaf ? `vKR=vec4(5.,.75,0.,0.); vG=position; ${sway}` : `vKR=vec4(${kind === 'hair' ? 'aE' : '0.'},0.,0.,${o.seed ? 'uSeed' : '0.'}); vG=position;`}${o.face ? VERT_FACE : ''}
        ${kind === 'grass' ? `
          vec4 rm=texture2D(uRoom,(aI.xy+1.)/${ROOMV}); float inb=step(-1.,aI.x)*step(aI.x,${LW}.+1.)*step(-1.,aI.y)*step(aI.y,${LD}.+1.);
          vec2 rd=(step(.5,fract(aI.xy))-.5)*.5, rq=1./${ROOMV}; // no blade leans through a wall from outside
          float sc=aI.w*(1.-inb*step(.5,rm.b))*(1.-inb*step(.002,max(texture2D(uRoom,(aI.xy+1.+vec2(rd.x,0.))*rq).r,texture2D(uRoom,(aI.xy+1.+vec2(0.,rd.y))*rq).r))); float ca=cos(aI.z),sa=sin(aI.z); vec3 t=transformed; t.xz=mat2(ca,-sa,sa,ca)*t.xz; t.y*=mix(1.,.5,uSnow);
          float wv=sin(uTime*1.7+aI.x*.6+aI.y*.45)+.5*sin(uTime*3.3+aI.x*1.7-aI.y); t.xz+=vec2(.022,.014)*wv*(position.y/.14); transformed=t*sc+vec3(aI.x,0.,aI.y);
          vKR.x=position.y/.14; vG=vec3(aI.x,aI.w,aI.y);` : ''}`)
      .replace('#include <shadowmap_vertex>', '#include <shadowmap_vertex>' + (o.face || kind === 'skin' ? '\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0\n vDirectionalShadowCoord[0].z-=.0014*vDirectionalShadowCoord[0].w; // a face, and the neck under it, ignores the shadow map within 12 cm: its texels are as big as a nose\n#endif' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>\n{ vec4 w=vec4(transformed,1.);
        #ifdef USE_INSTANCING\n w=instanceMatrix*w;\n#endif\n vWP=(modelMatrix*w).xyz; }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_PARS + (o.face || kind === 'face' ? PARS_FACE : '') + (kind === 'hair' ? PARS_HAIR : kind === 'wear' ? PARS_WEAR + WEAR_PRN : ''))
      .replace('#include <lights_physical_pars_fragment>', 'float gSkin=0.;\n' + SKIN_LIGHT)
      .replace('#include <alphamap_fragment>', leaf ? `vec4 cT=texture2D(alphaMap,vUv); vec2 cx=dFdx(vUv)*512.,cy=dFdy(vUv)*512.; float cl=max(0.,.5*log2(max(dot(cx,cx),dot(cy,cy))+1e-6)); float cA=cT.g*(1.+.28*cl); cA=clamp((cA-.5)/max(fwidth(cA),1e-3)+.5,0.,1.)*smoothstep(.9,2.4,length(vViewPosition));` : '#include <alphamap_fragment>')
      .replace('#include <alphatest_fragment>', leaf ? 'if(cA<.04) discard;' : '#include <alphatest_fragment>')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat kH=0.,kLim=1.6,kSheen=0.,kLeaf=0.,kSkin=0.,kHair=0.,kSnow=1.,kWhite=0.; vec3 kT=vec3(0.);`)
      .replace('#include <normal_fragment_begin>', `${{ leaf: FRAG_LEAF, baked: FRAG_KIND, skin: FRAG_SKIN, hair: FRAG_HAIR, cloth: FRAG_CLOTH, face: FRAG_FACE, wear: FRAG_WEAR.replace('/*PRINT*/', () => WEAR_PRINT).replace('/*CUT*/', () => WEAR_CUT) }[kind] || ''}
        ${kind === 'grass' ? 'diffuseColor.rgb*=mix(.5,1.35,vKR.x)*(.82+.36*vn(vec3(vG.xz*.55,1.))); diffuseColor.r*=.9+.35*vn(vec3(vG.xz*1.7,4.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.95),uSnow*.72*bareUnder());' : ''}
        ${o.color || ''}\n#include <normal_fragment_begin>\ngSkin=kSkin;\n${kind === 'grass' ? 'normal=normalize((viewMatrix*vec4(normalize(vec3(0.,1.,0.)+.25*inverseTransformDirection(normal,viewMatrix)),0.)).xyz);' : leaf ? 'normal=geometryNormal=normalize(vNormal);' : 'if(kH!=0.) normal=bumpN(normal,kH,kLim);'}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 wN=inverseTransformDirection(normal,viewMatrix); vec4 rm=vec4(0.);
        if(vWP.x>-1.&&vWP.z>-1.&&vWP.x<${LW}.+1.&&vWP.z<${LD}.+1.) rm=${baked ? `texture2D(uRoom,(vWP.xz+1.+vec2(0.,lvAt()*${LD + 2}.))/${ROOMV})` : 'roomAt(wN,lvAt())'};
        gRoom=floor(rm.r*255.+.5); gIn=step(.5,gRoom)*step(vWP.y-lvAt()*2.8,2.605);
        ${['skin', 'hair', 'face', 'cloth', 'wear'].includes(kind) ? `for(int i=0;i<3;i++){ vec4 e=uStep[i]; if(e.w>=0.&&vWP.y>e.z-.2&&vWP.y<e.z+2.1&&distance(vWP.xz,e.xy)<.8){ float lv=floor(e.w); gStep=fract(e.w); rm=roomAt(wN,lv); gRoom=floor(rm.r*255.+.5); gIn=step(.5,gRoom); if(gStep>0.){ vec4 r2=roomAt(wN,lv+1.); gRo2=floor(r2.r*255.+.5); rm=mix(rm,r2,gStep); gIn=mix(gIn,step(.5,gRo2),gStep); } break; } } // on the stairs the whole body passes slowly from the light of one storey into the other` : ''}
        if(uSnow*uSn>.003){ vec3 gN=inverseTransformDirection(geometryNormal,viewMatrix); float lie=uSn>1.?smoothstep(1.8-uSn,2.2-uSn,vn(vWP*1.3)*.65+vn(vWP*4.7)*.35):uSn,sn=uSnow*kSnow*smoothstep(.25,.7,gN.y+.2*(vn(vWP*3.)-.5))*(1.-gIn)*bareUnder(); float dr=vn(vec3(vWP.xz*.45,3.))*.72+vn(vec3(vWP.xz*1.6,5.))*.28; diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.60,.68,.80),vec3(.80,.825,.85),smoothstep(.22,.68,dr)),sn*=lie); kWhite=sn; roughnessFactor=mix(roughnessFactor,.85,sn); metalnessFactor*=1.-sn; kLeaf*=1.-sn; normal=bumpN(normalize(mix(normal,geometryNormal,sn*.7)),dr*.26*sn,.35); /* drifts */ wN=inverseTransformDirection(normal,viewMatrix); }`)
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin
        .replace('getPointLightInfo( pointLight, geometry, directLight );', 'getPointLightInfo( pointLight, geometry, directLight ); directLight.color*=lampMask(uLR[ i ]);'))
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        { float day=rm.g; vec3 amb=(uIn*(.35+.65*day)*(.86+.14*wN.y)+uLA*rm.a*(.85-.1*wN.y))*PI; iblIrradiance=mix(iblIrradiance*uOut,amb,gIn); radiance=mix(radiance*uOut,(radiance*.22+uIn*.5)*(.4+.6*day),gIn); float bl=kWhite*.8*smoothstep(.3,.9,uSunCol.r); iblIrradiance=mix(iblIrradiance,dot(iblIrradiance,vec3(.3,.59,.11))*vec3(.98,1.,1.08),bl); radiance=mix(radiance,vec3(dot(radiance,vec3(.3,.59,.11))),bl); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { float nv=saturate(dot(normal,geometry.viewDir)); float rim=pow(1.-nv,3.);
          vec3 li=reflectedLight.indirectDiffuse+reflectedLight.directDiffuse;
          reflectedLight.indirectDiffuse+=li*rim*kSheen;
          reflectedLight.indirectDiffuse+=kLeaf*diffuseColor.rgb*uSunCol*.10;
          reflectedLight.indirectDiffuse+=kSkin*(li*vec3(.05,.0,-.02)+li*rim*vec3(.22,.07,.04)+iblIrradiance*vec3(.012,.008,.006)*(.35+rim)*(1.-min(1.,diffuseColor.r*3.))+vec3(.016,.034,.075)*pow(1.-nv,1.7)*(1.-smoothstep(.15,.9,uSunCol.r))*(1.-min(1.,diffuseColor.r*3.)));   // very dark skin keeps its form at night, with a cool rim
          if(kHair>.1){ vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 hh=normalize(up*1.1+geometry.viewDir); float tt=dot(kT,hh)+(kHair-.7)*.30,sp=pow(max(1.-tt*tt,0.),15.)*smoothstep(-.1,.5,dot(normal,hh)); vec3 ht=diffuseColor.rgb; reflectedLight.directSpecular*=ht*1.7+.10; reflectedLight.indirectSpecular*=ht*1.5+.18; reflectedLight.indirectSpecular+=(min(ht,vec3(.22))*1.8+.016)*(li*.55+.02)*sp; } }`)
      .replace('#include <output_fragment>', `#include <output_fragment>\n${leaf ? 'gl_FragColor.a=cA;' : ''}${o.out || ''}`)
      .replace('#include <fog_fragment>', '#ifdef USE_FOG\n gl_FragColor.rgb=mix(gl_FragColor.rgb,skyCol(normalize(vWP-cameraPosition)),smoothstep(fogNear,fogFar,vFogDepth));\n#endif'); wxShade(s, o, kind, m);
  };
  m.customProgramCacheKey = () => JSON.stringify([kind, o.color, o.out, !!o.seed, !!o.face]);
  return m;
}
const stdMat = (p, o) => fx(new THREE.MeshStandardMaterial(p), o);

/* ---------- sky + image based light ---------- */
const skyU = {
  uTop: U.uTop, uHor: U.uHor, uGnd: { value: new THREE.Color() }, uSunC: U.uSunC, uDir: U.uDir, uNight: { value: 0 }, uTime: U.uTime, uCloud: { value: 1 },
};
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.); }',
  fragmentShader: GLSL_NOISE + GLSL_SKY + `varying vec3 vD; uniform vec3 uGnd; uniform float uNight,uTime,uCloud;
  void main(){ vec3 d=normalize(vD); float h=d.y; vec3 c=skyCol(d);
    float s=max(dot(d,uDir),0.); c+=uSunC*(pow(s,90.)*.6+smoothstep(.9993,.9997,s)*9.*(1.-uNight));
    if(uCloud<.5){ c=mix(uHor,uTop,pow(max(h,0.),.5)); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.5)+uSunC*(pow(s,6.)*.16+pow(s,90.)*.6+smoothstep(.9993,.9997,s)*9.*(1.-uNight)); }
    else if(h>.02){ vec3 p=vec3(d.xz/(h+.12)*1.4+uTime*.004,uTime*.004); float n=vn(p)*.5+vn(p*2.1)*.27+vn(p*4.3)*.15+vn(p*9.)*.08; float cl=smoothstep(.5,.78,n)*smoothstep(.02,.2,h); c=mix(c,uHor*1.42+uSunC*.18,cl*(.85-.5*uNight)); 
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
scene.fog = new THREE.Fog('#cfe3ee', 60, 250);
const lampLights = Array.from({ length: NLAMPS }, () => { const l = new THREE.PointLight('#ffdab0', 0, 8.5, 1.5); scene.add(l); return l; });

const SKYKEYS = [ // hour, top, horizon, ground, sun colour, sun power, outdoor, indoor, exposure. A low sun hardly reaches the lawn, so mornings and evenings get more of both
  [0, '#13224a', '#2b3f69', '#171e2b', '#a6bdf4', .46, 1.5, '#2e3a5e', 1.25],
  [5, '#1c2f5e', '#4a5a86', '#1b222e', '#adc0f4', .42, 1.5, '#3a4668', 1.2],
  [5.7, '#33508c', '#c58f97', '#34343c', '#ffb29a', .6, 2.2, '#6a6478', 1.24],
  [6.4, '#4f75b4', '#f7bf98', '#665c4c', '#ffbe88', 2.3, 1.75, '#c4b09e', 1.2],
  [8, '#3d86da', '#d2e6f2', '#6f7a5c', '#ffe3bd', 2.5, 1, '#e6dccf', 1],
  [12.5, '#2f7de0', '#cbe3f6', '#76805f', '#fff3df', 2.75, .95, '#efe7dc', .95],
  [17, '#3c82d6', '#dfe3dd', '#74795a', '#ffe0b0', 2.55, .98, '#ecdfce', 1],
  [18.5, '#4678bf', '#fbd2a2', '#80754f', '#ffc27c', 3.1, 1.25, '#e2c8aa', 1.06],
  [19.4, '#4b66a6', '#fdaf80', '#6b5a4c', '#ff9f5e', 2.9, 1.7, '#c9a48c', 1.18],
  [20.15, '#3f5494', '#d18c99', '#40394a', '#ff9d86', .7, 2.6, '#83707c', 1.27],
  [20.9, '#2a4078', '#6f73a0', '#2b3038', '#b9c2ee', .42, 1.95, '#4f506e', 1.25],
  [22, '#152550', '#2f4470', '#181f2c', '#a6bdf4', .46, 1.5, '#323d61', 1.25],
  [24, '#13224a', '#2b3f69', '#171e2b', '#a6bdf4', .46, 1.5, '#2e3a5e', 1.25],
];
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
let lastSky = -99, lastEnv = -99, lastWinter = null, daylight = 1, exposure = 1, bloomFrom = 1.4;
function setSky(h, winter, force) {
  if (winter !== lastWinter) { lastWinter = winter; force = true; LEAFFALL.visible = !winter; }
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
  const isDay = h > 5.7 && h < 20.2; daylight = clamp((pw - .46) / 1.5, 0, 1); if (winter) exposure *= 1 - .14 * daylight; // white ground: stop down
  bloomFrom = lerp(1.4, 2.7, daylight);
  const ang = isDay ? (h - 5.7) / 14.5 * Math.PI : 2.1;
  skyU.uDir.value.set(Math.cos(ang) * .85, Math.sin(ang) * .95 + .16, .55).normalize();
  skyU.uNight.value = 1 - clamp(daylight * 3, 0, 1);
  for (const c of [skyU.uTop.value, skyU.uHor.value, skyU.uGnd.value]) grey(c, winter ? .7 : .3);
  sun.color.copy(skyU.uSunC.value); sun.intensity = pw * (winter ? .82 : 1);
  U.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity * .5);
  sun.target.position.set(LW / 2, 0, LD / 2); sun.position.copy(sun.target.position).addScaledVector(skyU.uDir.value, 48);
  scene.fog.color.copy(skyU.uHor.value).lerp(skyU.uTop.value, .15); wxSky(h, winter);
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
    float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); float rad=.55, pr=rad*uP[1][1]*.5/-p.z; float ao=0.; if(pr>.09){ rad*=.09/pr; pr=.09; } // up close the radius shrinks with the view, or a face gets dark blotches
    for(int i=0;i<12;i++){ float a=(float(i)+ign)*2.39996, q=sqrt((float(i)+.5)/12.); vec2 o=vec2(cos(a),sin(a))*q*pr; o.x*=uR.x/uR.y; vec3 s=vp(vUv+o)-p; float L=length(s); ao+=max(dot(s,n)/(L+1e-4)-.09,0.)*smoothstep(rad*1.6,rad*.3,L); }
    gl_FragColor=vec4(pow(clamp(1.-ao/12.*2.3,0.,1.),1.25),p.z/-220.,0.,1.); }`, { tD: tU(), uPI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uR: v2() });
const P_BLUR = pass(`uniform sampler2D tA; uniform vec2 uR; void main(){ vec2 c=texture2D(tA,vUv).xy; float s=0.,w=0.; for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){ vec2 q=texture2D(tA,vUv+(vec2(x,y)+.5)*uR).xy; float k=exp(-abs(q.y-c.y)*900.)+1e-4; s+=q.x*k; w+=k; } gl_FragColor=vec4(s/w,c.y,0.,1.); }`, { tA: tU(), uR: v2() });
const P_DOWN = pass(`uniform sampler2D tA; uniform vec2 uR; uniform float uT; void main(){ vec3 c=texture2D(tA,vUv).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=texture2D(tA,vUv+o*uR).rgb; } c/=8.; if(uT>0.){ c=min(c,vec3(12.)); float b=max(c.r,max(c.g,c.b)); c*=max(b-uT,0.)/max(b,1e-4); } gl_FragColor=vec4(c,1.); }`, { tA: tU(), uR: v2(), uT: { value: 0 } });
const P_UP = pass(`uniform sampler2D tA; uniform vec2 uR; void main(){ vec3 c=vec3(0.); c+=texture2D(tA,vUv+uR*vec2(-1,-1)).rgb+texture2D(tA,vUv+uR*vec2(1,-1)).rgb+texture2D(tA,vUv+uR*vec2(-1,1)).rgb+texture2D(tA,vUv+uR*vec2(1,1)).rgb; c+=2.*(texture2D(tA,vUv+uR*vec2(-1,0)).rgb+texture2D(tA,vUv+uR*vec2(1,0)).rgb+texture2D(tA,vUv+uR*vec2(0,-1)).rgb+texture2D(tA,vUv+uR*vec2(0,1)).rgb); c+=4.*texture2D(tA,vUv).rgb; gl_FragColor=vec4(c/16.*.85,1.); }`, { tA: tU(), uR: v2() }, { blending: THREE.AdditiveBlending, transparent: true });
const P_OUT = pass(`uniform sampler2D tC,tA,tB; uniform float uE,uAO,uBl,uSat,uAA; uniform vec2 uR;
  float lu(vec2 u){ vec3 c=texture2D(tC,u).rgb; float l=dot(c,vec3(.3,.59,.11))*uE; return l/(l+.35); }
  /** where there is no multisampling: find the edge direction and blend along it */
  vec3 soft(vec3 m){ float a=lu(vUv+uR*vec2(-1,-1)),b=lu(vUv+uR*vec2(1,-1)),c=lu(vUv+uR*vec2(-1,1)),d=lu(vUv+uR*vec2(1,1)),e=dot(m,vec3(.3,.59,.11))*uE; e=e/(e+.35); float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d))); if(hi-lo<max(.03,hi*.1)) return m;
    vec2 g=vec2(c+d-a-b,a+c-b-d); g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-6.,6.)*uR; vec3 p=.5*(texture2D(tC,vUv-g/6.).rgb+texture2D(tC,vUv+g/6.).rgb),q=p*.5+.25*(texture2D(tC,vUv-g*.5).rgb+texture2D(tC,vUv+g*.5).rgb); float l=dot(q,vec3(.3,.59,.11))*uE; l=l/(l+.35); return l<lo||l>hi?p:q; }
  vec3 aces(vec3 x){ const mat3 i=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); const mat3 o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=i*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(o*x,0.,1.); }
  void main(){ vec3 c=texture2D(tC,vUv).rgb; if(uAA>.5) c=soft(c); c*=mix(1.,texture2D(tA,vUv).x,uAO); c+=texture2D(tB,vUv).rgb*uBl; c*=uE*1.12; c=aces(c);
    float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,uSat); c=clamp(c,0.,1.); c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
    vec2 q=vUv-.5; c*=1.-dot(q,q)*.34; float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(c+(n-.5)/255.,1.); }`,
  { tC: tU(), tA: tU(), tB: tU(), uE: { value: 1 }, uAO: { value: 1 }, uBl: { value: .32 }, uSat: { value: 1.12 }, uAA: { value: 0 }, uR: v2() });

const QUALITY = [
  { n: 'Lowest', pr: .6, ms: 0, ao: 0, sh: 1024, every: 8, grass: .1, bloom: 2 },
  { n: 'Light', pr: .8, ms: 0, ao: 0, sh: 1536, every: 4, grass: .25, bloom: 3 },
  { n: 'Medium', pr: 1, ms: 2, ao: 1, sh: 2048, every: 2, grass: .55, bloom: 4 },
  { n: 'High', pr: 1.5, ms: 4, ao: 1, sh: 3072, every: 1, grass: 1, bloom: 5 },
  { n: 'Ultra', pr: 2, ms: 4, ao: 1, sh: 4096, every: 1, grass: 1, bloom: 5 },
];
const gfx = { q: 3, auto: true, w: 0, h: 0, rt: null, ao: [], bl: [], ms: 16, l: [], acc: 0, cool: 0, white: null };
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
  gfx.bl.forEach((r, i) => { P_DOWN.uniforms.tA.value = src.texture; P_DOWN.uniforms.uR.value.set(1 / src.width, 1 / src.height); P_DOWN.uniforms.uT.value = i ? 0 : bloomFrom; blit(P_DOWN, r); src = r; });
  renderer.autoClear = false;
  for (let i = gfx.bl.length - 1; i > 0; i--) { P_UP.uniforms.tA.value = gfx.bl[i].texture; P_UP.uniforms.uR.value.set(1 / gfx.bl[i].width, 1 / gfx.bl[i].height); blit(P_UP, gfx.bl[i - 1]); }
  renderer.autoClear = ac;
  const u = P_OUT.uniforms; u.tC.value = gfx.rt.texture; u.tA.value = Q.ao ? gfx.ao[1].texture : gfx.white; u.tB.value = gfx.bl[0].texture; u.uE.value = exp; u.uAA.value = Q.ms ? 0 : 1; u.uR.value.set(1 / gfx.rt.width, 1 / gfx.rt.height);
  blit(P_OUT, null);
}
/** Watches the real frame time and moves the quality level up or down.
    If dropping all the way does not help (battery saver, a throttled tab), it goes back and stays. */
function autoQuality(ms) {
  if (!gfx.auto || document.hidden) { gfx.acc = 0; gfx.l = []; return; }
  const l = gfx.l; l.push(ms); gfx.acc += ms;
  if (l.length < 60 && (gfx.acc < 3000 || l.length < 5)) return;
  gfx.ms = l.sort((a, b) => a - b)[l.length >> 1]; gfx.acc = 0; gfx.l = []; // the middle one: single long frames do not count
  if (gfx.cool > 0) { gfx.cool--; return; }
  if (gfx.ms <= 25) { gfx.from = null; gfx.bad = 0; }
  if (gfx.ms > 25) {
    if (!gfx.bad) { gfx.bad = 1; return; } // loading or a short hiccup
    if (gfx.q > 0) { if (!gfx.from) gfx.from = { q: gfx.q, ms: gfx.ms }; gfx.q--; gfx.maxQ = gfx.q; setupTargets(); }
    else if (gfx.from && gfx.ms > gfx.from.ms * .85) { gfx.q = gfx.maxQ = gfx.from.q; gfx.from = null; gfx.cool = Infinity; setupTargets(); }
  } else if (gfx.ms < 17.8 && gfx.q < (gfx.maxQ ?? 3)) { gfx.q++; gfx.cool = 2; setupTargets(); }
}
/** small picture of a 3D thing for the catalogue and portraits */
const floats = renderer.extensions.has('EXT_color_buffer_float'); // others can only do half of it
const thumbRT = new THREE.WebGLRenderTarget(384, 384, { type: floats ? THREE.FloatType : THREE.HalfFloatType, samples: Math.min(4, Math.max(0, ...renderer.getContext().getInternalformatParameter(36161, floats ? 34836 : 34842, 32937) || [])) }); // some phones cannot smooth float pictures
const thumbScene = new THREE.Scene(), thumbCam = new THREE.PerspectiveCamera(26, 1, .05, 60), thumbKey = new THREE.DirectionalLight('#fff3df', 2.1);
thumbKey.position.set(2, 4, 4); thumbScene.add(thumbKey);
let dayEnv = null;
function bakeDay() { const h = lastSky; setSky(11, false, true); skyU.uCloud.value = 0; dayEnv = pmrem.fromScene(envScene, .02, .1, 100); setSky(h < 0 ? 11 : h, U.uSnow.value > .5, true); }
/* The graphics card may drop the picture (sleep, a new driver, too many tabs): keep the save safe and say so. When it is back, everything that was drawn once and kept has to be drawn again. */
{
  let t = 0, shut = null;
  canvas3d.addEventListener('webglcontextlost', () => { autosave(true); clearTimeout(t); t = setTimeout(() => { shut = dialog({ ic: '🖥️', title: 'The picture is gone', text: 'The graphics card has let go of the game. The picture usually comes back by itself. If it stays away, load the page again. Your family is saved.', esc: NIL, buttons: [['Load the page again', () => location.reload()]] }); }, 1200); });
  canvas3d.addEventListener('webglcontextrestored', () => { clearTimeout(t); shut?.(); shut = null; if (tmap) closeMap(); lastEnv = -99; bakeDay(); setupTargets(); if (G) ui('all'); if (mode === 'buy' || mode === 'build') drawCatalog(); });
}
function snap(obj, from, look, bg, gain = 1.15) {
  if (renderer.getContext().isContextLost()) return ''; // nobody keeps '', so it is taken again later
  if (!dayEnv) bakeDay();
  thumbScene.environment = dayEnv.texture;
  const sn = U.uSnow.value, uo = U.uOut.value.clone(), lf = LEAFFALL.visible; U.uSnow.value = 0; LEAFFALL.visible = true; U.uOut.value.setScalar(1.15);
  const holder = new THREE.Group(); holder.position.set(500, 0, 500); holder.add(obj); thumbScene.add(holder);
  thumbKey.position.set(502.4, 4, 504); thumbKey.target.position.set(500, .5, 500); thumbKey.target.updateMatrixWorld();
  thumbCam.position.set(500 + from[0], from[1], 500 + from[2]); thumbCam.lookAt(500 + look[0], look[1], 500 + look[2]);
  const cc = new THREE.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha();
  renderer.setClearColor('#000', 0); renderer.setRenderTarget(thumbRT); renderer.clear(); renderer.render(thumbScene, thumbCam);
  const N = 192, M = N * 2, buf = new Float32Array(M * M * 4), tt = thumbRT.texture, ty = tt.type; tt.type = THREE.FloatType; renderer.readRenderTargetPixels(thumbRT, 0, 0, M, M, buf); tt.type = ty; // reading as float always works
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); thumbScene.remove(holder); U.uSnow.value = sn; U.uOut.value.copy(uo); LEAFFALL.visible = lf;
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N);
  const o = [0, 0, 0], rrt = v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081), out = v => { v = clamp(v, 0, 1); return 255 * (v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); };
  const film = (r, g, b) => { // the same film as P_OUT, so a thing looks alike in the catalogue and in the house
    r = Math.max(0, r) * gain; g = Math.max(0, g) * gain; b = Math.max(0, b) * gain; const x = rrt(.59719 * r + .35458 * g + .04823 * b), y = rrt(.076 * r + .90834 * g + .01566 * b), z = rrt(.0284 * r + .13383 * g + .83777 * b);
    r = clamp(1.60475 * x - .53108 * y - .07367 * z, 0, 1); g = clamp(-.10208 * x + 1.10813 * y - .00605 * z, 0, 1); b = clamp(-.00327 * x - .07276 * y + 1.07602 * z, 0, 1); const l = .2126 * r + .7152 * g + .0722 * b; o[0] = out(l + (r - l) * 1.12); o[1] = out(l + (g - l) * 1.12); o[2] = out(l + (b - l) * 1.12);
  };
  for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) { // four samples to a pixel, averaged after the tone curve
    const d = ((N - 1 - v) * N + u) * 4; let R1 = 0, G1 = 0, B1 = 0, A1 = 0;
    for (let j = 0; j < 4; j++) { const s = ((v * 2 + (j >> 1)) * M + u * 2 + (j & 1)) * 4, a = Math.min(1, buf[s + 3]); if (!(a > .01)) continue; film(buf[s] / a, buf[s + 1] / a, buf[s + 2] / a); R1 += o[0] * a; G1 += o[1] * a; B1 += o[2] * a; A1 += a; }
    if (A1) { im.data[d] = R1 / A1; im.data[d + 1] = G1 / A1; im.data[d + 2] = B1 / A1; im.data[d + 3] = A1 * 63.75; }
  }
  x.putImageData(im, 0, 0); if (bg) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = bg; x.fillRect(0, 0, N, N); }
  return c.toDataURL('image/png');
}
