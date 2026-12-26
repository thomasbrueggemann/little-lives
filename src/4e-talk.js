/* Movements for two and more: who stands where, what the bodies do,
 and where the hands meet.

 p._mv = { k: name in MOVE, i: 0 for the one who began, 1 for the other,
 m: the other person, t0: talkT when it began, v: variant }
 A movement is { d: distance of the two in metres for adults, or b: gap between
 the bodies, f: [turn of the first, of the second] away from facing each other,
 s: [step to the side], kn: 1 = a tall person mvKneels down to a small one,
 spin: turns per second round each other, a and b: the bodies, h: the hands,
 pr: [prop, prop] }. Positions are in the flat plan of the simulation. */
let talkT=0; // runs with the pictures, not with the game clock, so that two people keep time
const MOVE={};
const moveEase=(t,a,b)=>{const v=clamp((t-a)/(b-a),0,1);return v*v*(3-2*v)},moveHump=(t,a,b,c,d)=>moveEase(t,a,b)*(1-moveEase(t,c,d));
/** half the depth of a body, at the chest */
const moveDeep=p=>.165*p._r.P.q*(1+.5*Math.max(0,(p.look?.build??.5)-.5)+(p.look?.preg?.25*p.look.preg:0));
const mvKneels=(p,m)=>p._mv&&MOVE[p._mv.k]?.kn&&!p._on&&p._r&&m?._r&&p._r.P.q-m._r.P.q>.22?m._r.P.q<.55?.6:.415:0; // to small ones people sit down on their heels
/** how far apart two people stand for a movement */
const moveGap=(M,a,b)=>M.D?M.D(a,b):M.b!=null?moveDeep(a)+moveDeep(b)+M.b:(M.d||.9)*(.3+.35*(a._r.P.q+b._r.P.q));
/** everything a movement wants to know about the two; the points are in the plan */
function moveCtx(p){
const V=p._mv,m=V.m,r=p._r,R=m?._r,g=r.g.position,G2=R?.g.position,A=V.i?G2:g,B=V.i?g:G2,own=(P,kn,k)=>(k-(kn||0))*P.q;
const c={p,m,r,R,i:V.i,v:V.v,V,q:r.P.q,mq:R?.P.q||r.P.q,w:r.P.w,mw:R?.P.w||r.P.w,sit:!!p._on,kn:mvKneels(p,m),mkn:R&&mvKneels(m,p),sg:V.i?-1:1};
 /** a point of my own: x to my left, y up, z forward */
 c.me=(x,y,z)=>{const cs=cos(p._f),sn=sin(p._f);return new THREE.Vector3(g.x+x*cs+z*sn,y,g.z-x*sn+z*cs)};
c.it=(x,y,z)=>{const C=cos(m._f),S=sin(m._f),l=m._on?0:R.lean||0,h=y-R.P.hip-(m._y||0);if(l&&h>0){const e=z;z=e*cos(l)+h*sin(l);y+=h*(cos(l)-1)-e*sin(l)}return new THREE.Vector3(G2.x+x*C+z*S,y,G2.z-x*S+z*C)}; // on the back of somebody who bends over, not where it would be if they stood upright
 /** a point mvBoth know: al from 0 (the first) to 1 (the second), s to the left of the first */
 c.mid=(al,y,s=0)=>{const dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz)||1;return new THREE.Vector3(A.x+dx*al+dz/d*s,y,A.z+dz*al-dx/d*s)};
c.hy=k=>{const a=R&&!c.sit?own(r.P,c.kn,k):k*r.P.q-(c.sit?.42*r.P.q:0),b=R?own(R.P,c.mkn,k)-(m._on?.42*R.P.q:0):a,lo=Math.min(a,b);return lo+Math.abs(a-b)*.2};
c.yi=k=>k*c.mq-c.mkn*c.mq-(m._on?.42*c.mq:0)+(m._y&&!m._on?m._y:0); // height on the other body
 c.ym=k=>k*c.q-c.kn*c.q-(c.sit?.42*c.q:0);
c.head=(x,y,z)=>{R.b.head.updateWorldMatrix(true,false);R.H.updateMatrix();return new THREE.Vector3(x,y,z).applyMatrix4(R.H.matrix).applyMatrix4(R.b.head.matrixWorld)};
 /** a height for joined hands that the shorter one can lift them to without the taller one stooping */
 c.hj=k=>Math.max(c.hy(k),.82*(R&&!m._on&&!c.mkn?Math.max(c.q,c.mq):c.q)-c.kn*c.q-(c.sit?.42*c.q:0));
return c
}
/** one arm: x lifts it forward (negative), o away from the body, f bends the elbow, w turns it */
const armP=(T,k,x,o,f,w=0,side=0)=>{const s=k==='L'?1:-1;T['arm'+k][0]=x;T['arm'+k][2]=o*s;T['arm'+k][1]=w*s;T['fore'+k][0]=f;T['fore'+k][2]=side*s};
const armsP=(T,x,o,f,w,side)=>{armP(T,'L',x,o,f,w,side);armP(T,'R',x,o,f,w,side)};
const mvCalm=(T,t,r)=>{const s=sin(t*.6+r.seed);T.root[2]=s*.012;T.chest[2]=-s*.014;T.foreL[0]=-.2;T.foreR[0]=-.22;T.chest[0]=sin(t*1.1+r.seed)*.012};
const kneelP=(T,r,k=.415)=>{const h=(k-.415)/.185;T.legL[0]=T.legR[0]=-.12-h*1.02;T.shinL[0]=T.shinR[0]=1.69+h*.85;T.footL[0]=T.footR[0]=.7;T.root[2]=0;r.drop=k*r.P.q;r.bob=0};
/** cross-legged on the floor; in a skirt or a long coat on the heels, or the cloth spans the knees like a board */
const floorP=(T,r)=>{if(r.seats){T.legL[0]=T.legR[0]=-1.27;T.legL[2]=.03;T.legR[2]=-.03;T.shinL[0]=T.shinR[0]=2.62;T.footL[0]=T.footR[0]=.95;r.drop=.655*r.P.q;r.bob=0;return}T.legL[0]=T.legR[0]=-1.42;T.legL[2]=.62;T.legR[2]=-.62;T.legL[1]=.55;T.legR[1]=-.55;T.shinL[0]=T.shinR[0]=2.05;T.footL[0]=T.footR[0]=.5;r.drop=.77*r.P.q;r.bob=0};
/** heads turn to the one they talk to: down to the small, up to the tall, and sideways on a sofa */
function lookAt(T,r,c,M,sit){
if(!c.R||M.noLook||c.v==='x')return;const g=r.g.position,h=c.R.g.position,dx=h.x-g.x,dz=h.z-g.z,d=Math.max(.35,Math.hypot(dx,dz)),eye=(P,kn,on,y)=>1.5*P.q+.1*P.hs-(kn||0)*P.q-(on?.42*P.q:0)+(on?0:0);const dn=Math.atan2(eye(r.P,c.kn,sit,0)-eye(c.R.P,c.mkn,c.m._on,0),d);T.head[0]+=clamp(dn*.8,-.45,.5);T.neck[0]+=clamp(dn*.2,-.1,.12);
if(sit){const a=turnTo(Math.atan2(dx,dz)-c.p._f);if(abs(a)<2){T.head[1]+=clamp(a*.75,-.85,.85);T.chest[1]+=clamp(a*.2,-.25,.25)}}
}
function moveBody(T,t,r,sit){
const V=r.mv,M=V&&MOVE[V.k];r.free='';if(!M)return sit?POSE.sit(T,t,r):POSE.idle(T,t,r);const u=talkT-V.t0,c=V.c||{};if(sit)POSE.sit(T,t,r);else mvCalm(T,t,r);
if(sit){T.armL[0]=T.armR[0]=-.15;T.foreL[0]=T.foreR[0]=-.95}(V.i&&M.b2||!V.i&&M.a||M.b2||M.a)?.(T,Math.max(0,u),r,c);if(sit){sitLegs(T);T.root[0]=T.root[1]=T.root[2]=0;T.footL[0]=T.footR[0]=0;T.spine[0]=clamp(T.spine[0],-.2,.3);r.drop=r.bob=0}else if(c.kn)kneelP(T,r,c.kn);lookAt(T,r,c,M,sit)
}
POSE.tk=(T,t,r)=>moveBody(T,t,r,0);POSE.tks=(T,t,r)=>moveBody(T,t,r,1);SIT.tks=1;

/* where they stand */
{const f=pairOf;pairOf=p=>{const V=p._mv,m=V&&(V.m||p);return!m?f(p):m.away||!m._r?null:[m,'mv',!V.i]}}
{const f=bodyTo;bodyTo=function(p,dt){
const r=p._r,V=p._mv;r.mv=V||null;if(V)V.c=V.c&&V.c.m===V.m&&V.c.r===r&&V.c.R===V.m?._r?V.c:V.m&&!V.m._r?{p,r,q:r.P.q,mq:1,i:V.i,v:V.v,V}:moveCtx(p);if(V?.c){V.c.sit=!!p._on;V.c.v=V.v;if(V.c.R){V.c.kn=mvKneels(p,V.m);V.c.mkn=mvKneels(V.m,p)}}
if(p._mount?._r&&!p._mount.away)return mountTo(p,dt);f(p,dt);const c=p._load;if(c?._r&&c._mount===p&&c._v?.n===frameNo)mountAt(c);if(p._on&&(p._mv?.k==='cuddle'||p._pose==='nestle')){const m=V?.m||p._hold||G.people.find(q=>q!==p&&q._pose==='nestle'&&q._on?.o===p._on.o);if(m?._on?.o===p._on.o){const dx=m.x-p.x,dz=m.z-p.z,d=Math.hypot(dx,dz)||1,k=V?.11:.17;r.g.position.x+=dx/d*k;r.g.position.z+=dz/d*k}}if(V?.c&&!V.i&&MOVE[V.k].show&&(V.m||MOVE[V.k].solo))MOVE[V.k].show(V.c,talkT-V.t0);if(V?.c&&!p._on&&MOVE[V.k].y)r.hop=(r.hop||0)+MOVE[V.k].y(talkT-V.t0,V.i,r)
}}
{const f=closeUp;closeUp=function(p,v,m,k,first,show){
const V=p._mv,M=V&&MOVE[V.k];if(!M||k!=='mv')return f(p,v,m,k,first,show);if(!V.m||p._on||M.free)return show;
const A=V.i?m:p,B=V.i?p:m,dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz)||1;if(d>2.6)return show;const u=talkT-V.t0,D=moveGap(M,A,B)+(M.dt?M.dt(u)*(.3+.35*(A._r.P.q+B._r.P.q)):0),an=Math.atan2(dx,dz)+(M.spin?M.spin*u*6.283:0),ax=sin(an),az=cos(an),s=(M.s?.[V.i]||0)*p._r.P.q*(M.b!=null&&A._r.P.q<.8&&B._r.P.q<.8?2.3:1);
if(m._on){const E=Math.max(D,.56*m._r.P.q);v.px=m.x-(V.i?-1:1)*ax*E;v.pz=m.z-(V.i?-1:1)*az*E;return show} // in front of the knees, not in them
const e=Math.min(D,Math.max(d,1.2))/2*(V.i?1:-1);v.px=(A.x+B.x)/2+ax*e+az*s;v.pz=(A.z+B.z)/2+az*e-ax*s;
if(M.spin||M.turn||M.f)p.face=an+(V.i?Math.PI:0)+(M.f?.[V.i]||0)+(M.turn?M.turn(u,V.i):0);return show
}}
/* where the hands are */
{const f=pairHands;pairHands=function(p,r,v,n,t,body,hd,L,R){
const V=p._mv,M=V&&MOVE[V.k];if(!M)return v.pr?f(p,r,v,n,t,body,hd,L,R):[L,R];if(!V.c?.me)return[null,null];const fr=r.free||'',h=M.h&&(V.m||M.solo)?M.h(V.c,Math.max(0,talkT-V.t0),hd):null;if(fr.includes('L'))L=null;if(fr.includes('R'))R=null;
const far=a=>a&&V.m&&Math.hypot(a[0].x-r.g.position.x,a[0].z-r.g.position.z)>(p._on||M.free?.62:1.1)*r.P.q?undefined:a,x=h&&far(h[0]),y=h&&far(h[1]);return h?[x===undefined?L:x,y===undefined?R:y]:[L,R]
}}
/* small ones on big ones 
 p._mount = who carries p, that person has p._load = p. p._mk = how: shoulders, back, toss, plane, horse */
const MOUNT={ // height of the hips and how far in front of the carrier, in units of the carrier
 shoulders:(C,c)=>[C.P.shy+.03*C.P.t,-.03,0],back:(C,c)=>[1.05*C.P.q,-.15*C.P.t-.03,0],horse:C=>[.62*C.P.q,-.1,0],toss:C=>[1.12*C.P.q,.26*C.P.t,Math.PI],plane:C=>[1.0*C.P.q,.62*C.P.q,0],
};
function mountAt(p){
const C=p._mount,R=C._r,r=p._r,f=[sin(C._f),cos(C._f)],[y,z,turn]=MOUNT[p._mk](R,r),V=C._mv,u=V?talkT-V.t0:0,k=p._mk==='horse'?0:R.y||0;r.g.position.set(R.g.position.x+f[0]*z,0,R.g.position.z+f[1]*z);p._f=C._f+turn;r.g.rotation.y=p._f;
p._sy=y+k-.075*r.P.t+(p._mk==='horse'?0:(R.gy||0));r.hop=p._mk==='toss'?tossUp(u):0;if(p._v)Object.assign(p._v,{x:r.g.position.x,z:r.g.position.z,n:frameNo})
}
const tossUp=u=>{const w=(u%2.1)/2.1;return w<.28?-.06*sin(w/.28*Math.PI):w<.72?.46*sin((w-.28)/.44*Math.PI):-.07*sin((w-.72)/.28*Math.PI)};
function mountTo(p,dt){const v=p._v||(p._v={path:[],key:0,back:null,t:0,ox:0,oz:0});v.path=[];v.key=0;v.pr=null;v.u=null;v.bx=p.x;v.bz=p.z;mountAt(p);p._r.gy=0;p._r.back=0;p._show=p.age==='baby'?'baby':'mounted'}
POSE.mounted=(T,t,r)=>{
const p=r.who,k=p?._mk;sitLegs(T);T.legL[2]=.42;T.legR[2]=-.42;if(k==='shoulders'){T.legL[0]=T.legR[0]=-1.5;T.legL[2]=.2;T.legR[2]=-.2;T.shinL[0]=T.shinR[0]=1.55;armsP(T,-.75,.1,-.75);T.chest[0]=.06;T.head[1]=sin(t*.8)*.3;if(sin(t*.5+r.seed)>.5)armsP(T,-.2,1.5+sin(t*5)*.15,-.2)}
else if(k==='back'){T.legL[0]=T.legR[0]=-1.1;T.legL[2]=.5;T.legR[2]=-.5;T.shinL[0]=T.shinR[0]=1;armsP(T,-1.45,.05,-.5);T.spine[0]=.2;T.head[2]=.15;T.head[1]=.3}else if(k==='horse'){T.legL[2]=.55;T.legR[2]=-.55;T.legL[0]=T.legR[0]=-.7;T.shinL[0]=T.shinR[0]=.8;const s=sin(t*5);armP(T,'L',-.8,.1,-.3);armP(T,'R',-2.2-s*.3,.3,-.5);T.spine[0]=s*.08;r.bob=abs(s)*.04}
else if(k==='toss'){T.legL[0]=T.legR[0]=-.35-sin(t*5)*.2;T.legL[2]=.35;T.legR[2]=-.35;T.shinL[0]=T.shinR[0]=.5;armsP(T,-.5,1.3+sin(t*9)*.2,-.3);T.head[0]=.25}else if(k==='plane'){T.root[0]=1.45;T.legL[0]=T.legR[0]=.1;T.shinL[0]=T.shinR[0]=.15;T.legL[2]=.12;T.legR[2]=-.12;armsP(T,-.2,1.5,-.05);T.head[0]=-.7;T.neck[0]=-.3;T.root[2]=sin(t*2)*.15}
};SIT.mounted=1;

const loadUp=(C,k,how)=>{k._mount=C;k._mk=how;C._load=k},loadOff=k=>{const C=k._mount;if(C&&C._load===k)C._load=null;k._mount=null;if(k._v)k._v.n=-9};

/* things in the air */
/** p shows a loose thing at a place in the plan as long as the movement lasts */
function mvFloat(p,key,make,x,y,z,ry=0){let o=p._fl;if(o&&o.k!==key){peopleG.remove(o.g);o=null}if(!o){o=p._fl={k:key,g:geoObj('fl'+key,make)};peopleG.add(o.g)}o.n=frameNo;o.g.position.set(x,y,z);o.g.rotation.y=ry;return o.g}
{const f=syncView;syncView=function(dt,t){
talkT+=dt*(speed?speed===1?1:2.2:0);for(const p of G.people)if(p._r)p._r.who=p;f(dt,t);let any=0;for(const p of G.people)if(p._fl&&(p._fl.n!==frameNo||p.away)){peopleG.remove(p._fl.g);p._fl=null;any=1}
}}

/* The movements themselves */
Object.assign(HOLD,{hip:[[.2,-.75,.6],[1,0,0]],chest:[[.9,.35,.1],[.1,0,-1]],cheek:[[.1,.95,.25],[.75,0,.6]],lap:[[.6,-.1,.8],[0,1,0]],crown:[[.1,.1,1],[0,-1,0]],point:[[.1,0,1],[1,0,0]]});
Object.assign(ELBOW,{hip:[1,0,-.35],chest:[.7,-.75,0],cheek:[.8,-.6,.1],crown:[.8,-.4,0],point:[.6,-.7,-.2],lap:[.6,-.7,-.3]});
/* hands of one person alone */
const MVH={
up:c=>[[c.me(.34*c.w,c.ym(1.6),.12),'fwd'],[c.me(-.34*c.w,c.ym(1.6),.12),'fwd']],
hips:c=>[[c.me(.165*c.w,c.ym(.99),.03),'hip'],[c.me(-.165*c.w,c.ym(.99),.03),'hip']],crossed:c=>[[c.me(-.1*c.w,c.ym(1.2),.19*c.w),'chest'],[c.me(.12*c.w,c.ym(1.15),.17*c.w),'chest']],
chin:(c,t,hd)=>[[c.me(-.08*c.w,c.ym(1.08),.18*c.w),'chest'],[hd(-.015,-.13,.1),'face']],heart:c=>[,[c.me(.035,c.ym(1.24),.15*c.w),'chest']],hearts:c=>[[c.me(-.01,c.ym(1.25),.165*c.w),'chest'],[c.me(.02,c.ym(1.22),.15*c.w),'chest']],
mouth:(c,t,hd)=>[,[hd(-.01,-.075,.125),'face']],eyes:(c,t,hd)=>[[hd(.05,.01,.12),'face'],[hd(-.05,.01,.12),'face']],ears:(c,t,hd)=>[[hd(.1,-.01,.02),'ear'],[hd(-.1,-.01,.02),'ear']],behind:c=>[[c.me(-.03,c.ym(.92),-.17*c.w),'lap'],[c.me(.04,c.ym(.9),-.19*c.w),'lap']],guitar:(c,t)=>{const ch=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(c.r.b.chest.matrixWorld);return[[ch(.36+sin(t*.8)*.05,.015,.2),'fret'],[ch(-.1,-.14+sin(t*9)*.045,.235),'back']]},folded:c=>[[c.me(.012,c.ym(1.16),.24*c.w),'in'],[c.me(-.012,c.ym(1.16),.24*c.w),'in']],
};
const nodP=(T,t,k=1)=>{T.head[0]+=Math.max(0,sin(t*3.1))*.13*k};
/** how somebody listens: everybody has a habit */
const MVHARK=[T=>{armsP(T,.02,.1,-.2)},null,null,T=>{armsP(T,.02,.1,-.2);T.head[2]=.1},null],MVHARKH=[null,MVH.crossed,MVH.chin,null,MVH.hips];
const mvHarkOf=c=>c.sit?0:(c.p.id*3+(c.p.pers.outgoing>5?0:1)+(c.p.pers.nice<4?1:0))%5;
const mvHark=(T,t,r,c)=>{MVHARK[mvHarkOf(c)]?.(T);nodP(T,t);T.head[1]=sin(t*.4)*.05},mvHarkH=(c,t,hd)=>MVHARKH[mvHarkOf(c)]?.(c,t,hd)||[];
/** talking hands, three gestures that take turns */
const MVTELL=[(T,t)=>{armP(T,'R',-.5+sin(t*2.6)*.22,.22,-1.2+sin(t*1.9)*.3);armP(T,'L',-.12,.12,-.45)},(T,t)=>{const s=abs(sin(t*2.8));armP(T,'R',-.55-s*.12,-.02,-1.35+s*.3);armP(T,'L',-.5,-.02,-1.35)},(T,t)=>{armsP(T,-.35-sin(t*1.8)*.15,.42+sin(t*1.8)*.12,-1.1,-.3)}];
const mvTell=(T,t,r,c)=>{r.free='LR';MVTELL[Math.floor(t/2.5+(c.p?.id||0))%3](T,t);T.head[0]=sin(t*3.1)*.06;T.head[2]=sin(t*1.3)*.06;T.chest[1]=sin(t*.9)*.06};
const fwdLean=(T,k)=>{T.spine[0]+=k*.6;T.chest[0]+=k*.4;T.head[0]-=k*.6};
const mvBoth=f=>({a:f,b2:f});
Object.assign(MOVE,{
 /* talking */
 tell:{d:.98,a:mvTell,b2:mvHark,h:(c,t,hd)=>c.i?mvHarkH(c,t,hd):[]},
small:{d:1.02,a(T,t,r){r.free='LR';const k=moveHump(t%5,.4,1,2,2.6);armP(T,'L',.06,.1,-.55);armP(T,'R',lerp(.06,-1.9,k),lerp(.1,.5,k),lerp(-.55,-.4,k));T.head[0]=-.32*k;T.root[2]=sin(t*1.1)*.03;T.head[1]=sin(t*.5)*.12},b2(T,t,r){const k=moveHump(t%5,1,1.6,2.6,3.2);T.head[0]=-.3*k;armsP(T,.05,.08,-.4);T.root[2]=sin(t*.9+1)*.03}},
deep:{d:.8,a(T,t,r){r.free='R';armP(T,'L',-.55,.1,-1.05+sin(t*1.2)*.12);T.head[2]=.07;T.head[0]=.06+sin(t*1.4)*.04;T.chest[0]=.05},b2(T,t){T.head[2]=-.09;T.head[0]=.08;T.chest[0]=.05;nodP(T,t*.6,.8)},h:(c,t,hd)=>c.i?MVH.chin(c,t,hd):MVH.heart(c)},
brag:{d:1,a(T,t,r){r.free='LR';T.chest[0]=-.13;T.spine[0]=-.04;T.head[0]=-.1;T.root[1]=sin(t*1.4)*.12;T.root[2]=sin(t*2.2)*.03;r.bob=abs(sin(t*2.2))*.012},b2:mvHark,h:(c,t,hd)=>{if(c.i)return mvHarkH(c,t,hd);const k=moveHump(t%3.2,.2,.6,1.5,1.9),y=abs(sin(t*7))*.02*k;return k>.1?[[c.me(.07*c.w,c.ym(1.26)+y,.17*c.w),'chest'],[c.me(-.07*c.w,c.ym(1.26)+y,.17*c.w),'chest']]:MVH.hips(c)}},
moan:{d:1,a(T,t,r){r.free='LR';const k=moveHump(t%3.4,.2,.7,1.4,1.8);armsP(T,-.5-k*.7,.3+k*.9,-.9+k*.3);T.head[0]=-.12-k*.22;T.chest[0]=k>.5?-.08:.14;T.head[2]=sin(t*2.2)*.1},b2:mvHark,h:(c,t,hd)=>c.i?mvHarkH(c,t,hd):[]},
tale:{d:1.1,a(T,t,r){r.free='LR';const u=t%7.2;if(u<2.4){const k=moveEase(u,.1,1.6);armsP(T,-.85,.15+k*.95,-.6+k*.4);T.chest[0]=-.04}else if(u<4.6){armP(T,'R',-2.1-sin(u*5)*.2,.2,-.5);armP(T,'L',-.7,.2,-1.2);fwdLean(T,.25)}else{armsP(T,-1.3+sin(u*6)*.14,.25,-1.5+cos(u*6)*.14);T.head[2]=sin(u*3)*.14;r.bob=-.04}},b2(T,t){fwdLean(T,.16);T.head[0]-=.03;armsP(T,-.12,.06,-.5)},h:(c,t,hd)=>c.i&&!c.sit&&t%7.2>2.2?MVH.hearts(c):[]},
news:{d:.5,s:[-.07,-.07],a(T,t){fwdLean(T,.3);T.head[1]=-.28;T.head[2]=-.12;T.neck[0]=.05},b2(T,t){fwdLean(T,.1);T.head[1]=.3;T.head[2]=-.12},h:(c,t,hd)=>c.i?c.sit?[]:[,[c.me(.06,c.ym(1.16),.17*c.w),'chest']]:[[hd(.075,-.06,.1),'cheek'],undefined]},
askfor:{d:.92,a(T,t,r){r.free='LR';armP(T,'L',-.62,.12,-1.15,-.3);armP(T,'R',-.62,.12,-1.15,-.3);T.head[2]=.12;T.chest[0]=.08;T.head[0]=-.04;r.bob=0},b2(T,t){T.head[0]=-.12+sin(t*.9)*.05;T.head[1]=.16},h:(c,t,hd)=>c.i?MVH.chin(c,t,hd):c.sit?[]:[[c.me(.1,c.ym(1.08),.3*c.w),'up'],[c.me(-.1,c.ym(1.08),.3*c.w),'up']]},
look:{d:.85,a(T,t){T.head[0]=-.05;T.head[2]=.14;T.chest[0]=.06;T.root[2]=sin(t*1.7)*.035},b2(T,t){T.chest[0]=-.06;T.head[1]=sin(t*.8)*.2;T.head[0]=.05},h:(c,t,hd)=>c.i?c.sit?[]:[,[hd(-.06,.06,-.07),'face']]:MVH.folded(c)},
tease:{d:.74,a(T,t,r){const k=abs(sin(t*3.2));T.root[2]=.05;T.head[2]=.14;T.chest[1]=.12;r.bob=k*.012},b2(T,t){const k=abs(sin(t*3.2));T.chest[1]=-.1-k*.08;T.chest[0]=-.04-k*.05;T.head[0]=.08;T.head[2]=-.1},h:(c,t)=>c.i?c.sit?[]:[[c.me(.03,c.ym(1.1),.2*c.w),'chest'],undefined]:[c.sit?undefined:MVH.hips(c)[0],[c.it(.1*c.mw,c.yi(1.27),.12*c.mw).lerp(c.me(-.05,c.ym(1.24),.28),abs(sin(t*3.2))<.5?.28:0),'point']]},
recall:{d:.8,a(T,t){T.head[0]=-.26+sin(t*.7)*.05;T.head[1]=-.25;T.chest[0]=-.03},b2(T,t){T.head[0]=-.2+sin(t*.6)*.06;T.head[1]=.25;T.head[2]=.08;T.chest[0]=-.03},h:(c,t,hd)=>c.i?MVH.heart(c):[,[hd(-.03,-.12,.1),'face']]},
lost:{b:.2,f:[-1.25,1.25],a(T,t){T.head[0]=.3;T.head[2]=-.14;T.chest[0]=.1;T.root[2]=sin(t*.9)*.015},b2(T,t){T.head[0]=.34;T.head[2]=.16;T.chest[0]=.12},h:(c,t)=>c.i?[[c.me(.03,c.ym(1.0),.16*c.w),'chest'],[c.me(-.02,c.ym(.97),.18*c.w),'chest']]:[[c.it(.13*c.mw,c.yi(1.36),-.03),'crown'],undefined]},
dream:{b:.24,f:[-1.45,1.45],a(T,t,r){r.free='R';const k=(sin(t*.9)+1)/2;armP(T,'R',-1.45-k*.2,-.25+k*.75,-.2);T.head[0]=-.16;T.head[1]=.12-k*.4},b2(T,t){T.head[0]=-.15;T.head[1]=.1-(sin(t*.9)+1)*.15},h:c=>c.i?c.sit?[]:MVH.behind(c):[c.sit?undefined:MVH.hips(c)[0],null]},
mimic:{d:1.15,a(T,t,r){r.free='LR';const u=t%4.8;if(u<2.4){const s=sin(t*7);T.root[2]=s*.1;T.legL[0]=-Math.max(0,s)*.5;T.shinL[0]=Math.max(0,s)*.8;T.legR[0]=-Math.max(0,-s)*.5;T.shinR[0]=Math.max(0,-s)*.8;armsP(T,.1+s*.1,.75,-1.9);T.head[0]=-.12;T.chest[0]=-.12}else{T.chest[0]=.42;T.head[0]=-.3;armP(T,'R',-.75,.05,-.7);armP(T,'L',.45,.15,-.7);T.head[2]=sin(t*4)*.1}},b2:(T,t,r,c)=>{T.chest[0]=.06+sin(t*9)*.02;T.head[0]=-.06},h:(c,t,hd)=>c.i?MVH.mouth(c,t,hd):[null,null]},
riddle:{d:.95,a(T,t,r){r.free='LR';armP(T,'R',-1.25+sin(t*2)*.06,.15,-1.55);T.head[2]=-.1;T.chest[1]=.1;T.head[0]=-.04},b2(T,t){T.head[0]=-.14;T.head[1]=sin(t*.8)*.22},h:(c,t,hd)=>c.i?MVH.chin(c,t,hd):c.sit?[]:[MVH.hips(c)[0],undefined]},
impart:{d:.9,a(T,t,r){r.free='R';const k=moveHump(t%2.6,.1,.5,1.2,1.6);armP(T,'R',-.75-k*.55,.05,-1.35+k*.55);T.head[0]=.05+k*.05;T.chest[0]=.06},b2(T,t){nodP(T,t*1.2,1.4);T.chest[0]=.04},h:(c,t,hd)=>c.i?mvHarkH(c,t,hd):[c.sit?undefined:MVH.hips(c)[0],null]},
thank:{d:.85,a(T,t){const k=moveHump(t%2.8,.2,.7,1.3,1.9);T.spine[0]=k*.35;T.chest[0]=k*.2;T.head[0]=k*.15},b2(T,t){T.head[0]=.1;T.head[2]=.1;armsP(T,-.1,.12,-.4)},h:c=>c.i?[]:MVH.folded(c)},
pinky:{d:.66,...mvBoth((T,t)=>{T.head[0]=.06;T.head[2]=.06;T.chest[0]=.05}),h:(c,t)=>[,[c.mid(.5+c.sg*-.015,c.hy(1.2)+sin(t*6)*.022*moveEase(t,.6,1),0),'in']]},
present:{d:1,a(T,t,r){r.free='LR';const k=moveHump(t%3.4,.1,.6,2.4,3);armP(T,'L',-.4-k*.4,.2+k*.85,-.7+k*.5);armP(T,'R',-.4-k*.3,.15,-1.1);T.head[1]=.35*k},b2:mvHark,h:(c,t,hd)=>c.i?mvHarkH(c,t,hd):[null,null]},

 /* touch */
 shakehands:{d:.74,a:(T,t)=>{T.chest[0]=.05;nodP(T,t)},b2:(T,t)=>{T.chest[0]=.05;nodP(T,t+1)},h:(c,t)=>[,[c.mid(.5-c.sg*.018,c.hy(1.04)+sin(t*8)*.03*moveHump(t,.4,.6,2.4,2.8),-.012*c.sg),'in']]},
highfive:{kn:1,d:.8,a:(T,t,r)=>{const k=moveHump(t%2.2,0,.35,.5,.75);T.chest[1]=k*.3;r.bob=moveHump(t%2.2,.55,.7,.8,1)*.03},b2:(T,t,r)=>{const k=moveHump(t%2.2,0,.35,.5,.75);T.chest[1]=k*.3;r.bob=moveHump(t%2.2,.55,.7,.8,1)*.03},h:(c,t)=>{const u=t%2.2,back=1-moveEase(u,.45,.68),off=moveEase(u,1.05,1.6);return[,off>.7?null:[c.mid(.5-c.sg*(.022+back*.24+off*.2),c.hy(1.6)-back*.05-off*.3,-c.sg*back*.1),'fwd']]}},
lowfive:{kn:1,d:.8,a:(T,t)=>{fwdLean(T,.12)},b2:(T,t)=>{fwdLean(T,.1)},h:(c,t)=>{const u=t%1.8,k=moveEase(u,.5,.7)*(1-moveEase(u,1,1.4));return[,c.i?[c.mid(.5,c.hy(1.02),0),'lap']:[c.mid(.5,c.hy(1.02)+.025+(1-k)*.28,0),'crown']]}},
fist:{kn:1,d:.8,...mvBoth((T,t)=>{T.head[0]=.03-moveHump(t%2,.5,.7,.9,1.2)*.1}),h:(c,t)=>{const u=t%2,k=moveEase(u,.3,.6)*(1-moveEase(u,.8,1.1));return[,[c.mid(.5-c.sg*(.03+(1-k)*.14),c.hy(1.24),0),'down']]}},
pat:{d:.5,f:[0,1.5],a:(T,t)=>{T.head[0]=.05;T.chest[1]=.1},b2:(T,t)=>{T.chest[0]=.05+Math.max(0,sin(t*9))*.03;T.head[1]=.5;T.head[0]=.05},h:(c,t)=>c.i?[]:[,[c.it(.02,c.yi(1.26),-(.13+Math.max(0,-sin(t*9))*.07)*c.mw),'fwd']]},
hug:{kn:1,b:.0,s:[-.045,-.045],...mvBoth((T,t)=>{T.head[2]=.2;T.head[1]=-.1;T.chest[0]=.05;T.root[2]=sin(t*1.6)*.02}),h:(c,t)=>[[c.it(-.03,c.yi(1.27),-.13*c.mw),'back'],[c.it(.06,c.yi(1.12),-.14*c.mw),'back']]},
bearhug:{b:-.02,s:[-.04,-.04],y:(t,i)=>i?moveHump(t,.7,1.3,2.9,3.4)*.13:0,a:(T,t)=>{const k=moveHump(t,.7,1.3,2.9,3.4);T.spine[0]=-.12*k;T.chest[0]=-.06*k;T.head[2]=.16;T.root[1]=sin(t*4)*.14*k;T.legL[2]=-.09*k;T.legR[2]=.09*k},b2:(T,t)=>{const k=moveHump(t,.7,1.3,2.9,3.4);T.head[2]=.16;T.shinL[0]=T.shinR[0]=.75*k;T.legL[0]=T.legR[0]=.1*k;T.root[1]=sin(t*4)*.14*k;T.footL[0]=T.footR[0]=.4*k},h:(c,t)=>c.i?[[c.it(-.09,c.yi(1.4),-.06),'back'],[c.it(.09,c.yi(1.36),-.07),'back']]:[[c.it(-.03,c.yi(1.12),-.13*c.mw),'back'],[c.it(.05,c.yi(1.04),-.14*c.mw),'back']]},
arm:{b:.16,f:[-1.5,1.5],a:(T,t)=>{T.head[2]=.1;T.root[2]=sin(t*1.5)*.025;T.head[1]=.15},b2:(T,t)=>{T.head[2]=-.1;T.root[2]=sin(t*1.5)*.025;T.head[1]=-.15},h:c=>c.i?[,[c.it(-.07*c.mw,c.yi(1.05),-.15*c.mw),'back']]:[[c.it(.15*c.mw,c.yi(1.36),-.02),'crown'],undefined]},
rub:{d:.46,f:[0,Math.PI],a:(T,t)=>{T.head[0]=.12;T.chest[1]=sin(t*4)*.04},b2:(T,t)=>{T.head[0]=.28+sin(t*1.2)*.06;T.head[2]=sin(t*.9)*.1;T.chest[0]=.05+sin(t*4)*.015;armsP(T,.02,.08,-.15)},h:(c,t)=>c.i?[]:[[c.it(.1*c.mw,c.yi(1.36)+sin(t*4)*.02,-.06+cos(t*4)*.03),'crown'],[c.it(-.1*c.mw,c.yi(1.36)-sin(t*4)*.02,-.06-cos(t*4)*.03),'crown']].reverse()},
holdhands:{b:.2,f:[-1.5,1.5],a:(T,t)=>{T.head[1]=.4+sin(t*.6)*.2;T.root[2]=sin(t*1.2)*.02},b2:(T,t)=>{T.head[1]=-.4+sin(t*.6)*.2;T.root[2]=sin(t*1.2)*.02},h:(c,t)=>{const g=[c.mid(.5,c.hj(.8)+abs(sin(t*1.4))*.02,-(sin(t*1.4)*.08)),'down'];return c.i?[,g]:[g,undefined]}},
comfort:{kn:1,b:.06,f:[-.5,.4],a:(T,t)=>{T.head[2]=-.2;T.head[0]=.1;T.root[2]=sin(t*1.3)*.03},b2:(T,t)=>{T.chest[0]=.22;T.head[0]=.3;T.head[2]=-.15;T.chest[2]=sin(t*9)*.015},h:(c,t,hd)=>c.i?MVH.eyes(c,t,hd):[[c.it(.02,c.yi(1.24)+sin(t*3)*.05,-.13*c.mw),'back'],[c.it(-.15*c.mw,c.yi(1.2),.06),'chest']]},
tears:{kn:1,d:.5,a:(T,t)=>{T.head[2]=.12;T.head[0]=.06;T.chest[0]=.06},b2:(T,t)=>{T.head[0]=.16-moveEase(t,1.5,3)*.16;T.chest[0]=.1;T.chest[2]=sin(t*9)*.012*(1-moveEase(t,2,3.5))},h:(c,t)=>{const k=Math.floor(t/1.5)%2?1:-1,u=(t%1.5)/1.5;return c.i?[]:[[c.it(.15*c.mw,c.yi(1.34),.02),'crown'],[c.head(k*(.034+u*.02),-.012-u*.035,.1),'cheek']]}},
ruffle:{d:.52,a:(T,t)=>{T.head[0]=.14;T.head[2]=.08},b2:(T,t)=>{T.head[0]=.2;T.head[2]=sin(t*8)*.1;T.chest[0]=.08;T.chest[1]=sin(t*8)*.04},h:(c,t)=>c.i?[]:[,[c.head(sin(t*8)*.045,.155,.01+cos(t*6)*.025),'crown']]},
nose:{kn:1,d:.56,a:(T,t)=>{T.head[2]=.1;T.chest[0]=.06},b2:(T,t)=>{const k=moveEase(t%3.6,1.1,1.4);T.head[0]=-.04;T.head[1]=k*sin(t*6)*.1},h:(c,t,hd)=>{const u=t%3.6,k=moveHump(u,.2,.7,1.1,1.5);return c.i?[,u>1.4?[hd(0,-.02,.125),'face']:undefined]:[,[c.me(-.16*c.w,c.ym(1.4),.3*c.w).lerp(c.head(0,-.02,.125),k),'in']]}},
coin:{kn:1,d:.56,a:(T,t)=>{T.head[2]=-.1;T.chest[0]=.05},b2:(T,t)=>{const u=t%4;T.head[1]=moveHump(u,.9,1.2,1.7,2)*-.5;T.head[0]=moveEase(u,1.8,2.2)*.12},h:(c,t)=>{const u=t%4,k=moveHump(u,.3,.9,1.5,2);return c.i?[]:[,[c.mid(.45,c.hy(1.25),-.05).lerp(c.head(.105,-.01,.0),k),k>.5?'in':'up']]}},
proud:{kn:1,d:.58,a:(T,t)=>{nodP(T,t,1.3);T.chest[0]=.05},b2:(T,t,r)=>{T.chest[0]=-.1;T.head[0]=-.08;r.bob=abs(sin(t*3))*.012;armsP(T,.06,.1,-.1)},h:c=>c.i?[]:[[c.it(-.145*c.mw,c.yi(1.36),.02),'crown'],[c.it(.145*c.mw,c.yi(1.36),.02),'crown']]},

 /* play */
 rps:{d:.82,...mvBoth((T,t,r)=>{const u=t%3;T.chest[0]=.1;T.head[0]=.1;r.bob=u<1.8?-abs(sin(u*5.24))*.012:0}),h:(c,t)=>{const u=t%3,y=u<1.8?abs(sin(u*5.24))*.11:0;return[[c.me(.03,c.ym(1.03),.24*c.w),'lap'],[c.me(-.05,c.ym(1.1)+y,(u<1.8?.27:.34)*c.w),u<1.8?'in':c.v?.[c.i]===1?'down':'in']]}},
thumb:{d:.62,...mvBoth((T,t)=>{T.chest[0]=.12;T.head[0]=.18;T.chest[1]=sin(t*7)*.05;T.root[2]=sin(t*5)*.03;T.legL[0]=-.18;T.shinL[0]=.2;T.legR[0]=.16;T.shinR[0]=.12}),h:(c,t)=>[,[c.mid(.5-c.sg*.02,c.hy(1.12)+sin(t*9)*.015,sin(t*5)*.05),'in']]},
stare:{d:.52,...mvBoth((T,t)=>{fwdLean(T,.22);T.head[2]=sin(t*.7)*.06}),h:c=>MVH.hips(c)},
patty:{kn:1,d:.64,...mvBoth((T,t,r)=>{T.head[2]=sin(t*3.4)*.06;r.bob=abs(sin(t*6))*.008}),h:(c,t)=>{const n=t<5?t*2.3:11.5+(t-5)*3.6,s=Math.floor(n)%6,y=c.hy(1.24),own=[[c.me(.014,y,.2*c.w),'in'],[c.me(-.014,y,.2*c.w),'in']],L=[c.mid(.5-c.sg*.02,y+.04,c.sg*.11),'fwd'],R=[c.mid(.5-c.sg*.02,y+.04,-c.sg*.11),'fwd'],X=[c.mid(.5-c.sg*.02,y+.06,0),'fwd'],O=k=>[c.me(k*.12,y-.05,.16*c.w),'fwd'];return s===1?[O(1),X]:s===3?[X,O(-1)]:s===5?[L,R]:own}},
greet:{d:.72,a:(T,t,r)=>greetP(T,t,r,0),b2:(T,t,r)=>greetP(T,t,r,1),h:(c,t)=>{const[k,u]=greetAt(c.V,t);return GREET[k][0](c,u)}},
jive:{d:.82,dt:t=>sin(t*2.6)*.16,turn:(t,i)=>i?twirl(t):0,a:(T,t,r)=>jiveP(T,t,r,0),b2:(T,t,r)=>jiveP(T,t,r,1),h:(c,t)=>{const w=t%6,tw=w>3.6&&w<5,y=tw?c.hj(1.72):c.hj(1.02);return c.i?[tw?undefined:[c.mid(.52,y,-.13),'down'],[c.mid(.52,y,tw?0:.13),'in']]:[[c.mid(.48,y,tw?0:.13),'up'],tw?undefined:[c.mid(.48,y,-.13),'up']]}},
sword:{d:1.35,wide:1,dt:t=>sin(t*1.7)*.2,a:(T,t,r)=>swordP(T,t,r,0),b2:(T,t,r)=>swordP(T,t,r,1),pr:['ladle','ladle']},
pistols:{d:1.6,a(T,t,r){r.free='LR';armP(T,'R',-1.5+moveHump(t%.9,0,.05,.1,.4)*-.3,-.08,-.05);armP(T,'L',-1.35,-.28,-.45);T.legL[0]=-.3;T.shinL[0]=.35;T.legR[0]=.25;T.shinR[0]=.15;T.head[2]=-.1},b2(T,t){T.head[0]=-.06;T.root[2]=sin(t*5)*.04},h:c=>c.i?MVH.up(c):[]},
count:{solo:1,a(T,t){T.head[0]=.2;T.chest[0]=.12;mvNod(T,t)},h:(c,t,hd)=>MVH.eyes(c,t,hd)},
throwit:{free:1,show:(c,t)=>{const[,u]=throwAt(t),w=c.v==='water';if(!c.m?._r||w&&u>.78)return;mvFloat(c.p,w?'ballw':'ballb',()=>S(.07,w?'plas:#4aa3d8':'plas:#e8604c',0,0,0),...ballAt(c,t))},a:(T,t,r,c)=>tossP(T,t,r,c),b2:(T,t,r,c)=>tossP(T,t,r,c),h:(c,t)=>ballH(c,t)},
mirror:{d:.95,...mvBoth((T,t,r)=>{r.free='LR';const n=Math.floor(t/1.6)%4,L=r.mv?.i?'R':'L',R=L==='L'?'R':'L',s=L==='L'?1:-1,k=moveHump(t%1.6,0,.4,1.2,1.6);if(n===0)armP(T,L,-.2,2.3*k,-.2);else if(n===1){armsP(T,-.4,1.2*k,-1.6*k);T.root[2]=.12*s*k}else if(n===2){armP(T,R,-2.4*k,.1,-.3);T['leg'+L][2]=.4*s*k}else{armsP(T,-1.4*k,.1,-1.2*k);T.head[2]=.3*s*k}})},
faces:{d:.8,a(T,t,r){fwdLean(T,.2);T.head[2]=sin(t*5)*.22;r.bob=abs(sin(t*5))*.02},b2(T,t){T.chest[0]=.04+sin(t*10)*.02;T.head[0]=-.1},h:(c,t,hd)=>c.i?[]:[[hd(.095+sin(t*14)*.012,.03,.03),'fwd'],[hd(-.095-sin(t*14)*.012,.03,.03),'fwd']]},
});
const mvNod=(T,t)=>{nodP(T,t*1.6,1)};
const twirl=t=>{const w=t%6;return moveEase(w,3.6,4.9)*6.283};
function jiveP(T,t,r,i){const s=sin(t*5.2);T.root[2]=s*.06;T.legL[0]=-Math.max(0,s)*.42;T.shinL[0]=Math.max(0,s)*.7;T.legR[0]=-Math.max(0,-s)*.42;T.shinR[0]=Math.max(0,-s)*.7;T.chest[2]=-s*.06;T.chest[0]=-.04;r.bob=abs(s)*.022;T.head[0]=-.02;r.free='';if(t%6>3.6&&t%6<5)armP(T,i?'L':'R',-.3,.7,-.6)}
function swordP(T,t,r,i){r.free='LR';const s=sin(t*5+i*1.6),k=sin(t*1.7+i*3.14);armP(T,'R',-1.25+s*.35,.1+cos(t*5+i)*.28,-.45-Math.max(0,-s)*.5);armP(T,'L',.35,.75,-1.7);T.chest[1]=-.4;T.head[1]=.35;T.legR[0]=-.42-Math.max(0,k)*.25;T.shinR[0]=.5+Math.max(0,k)*.2;T.legL[0]=.4;T.shinL[0]=.12;T.legL[2]=.12;T.chest[0]=.05;r.drop=.05*r.P.q}
/* the handshake two friends have made up: [hands, body] of every part */
const GREET=[
[(c,u)=>MOVE.highfive.h(c,u*1.05),(T,u)=>{}],[(c,u)=>{const k=moveEase(u,.2,.5)*(1-moveEase(u,.8,1.1)),y=c.hy(1.0+(Math.floor(u*2)%2?.06:-.02));return[,[c.mid(.5-c.sg*(.03+(1-k)*.1),y,0),'down']]},()=>{}],
[c=>MVH.hips(c),(T,u,i)=>{const k=moveHump(u,.1,.35,.5,.8);T.root[2]=k*.22*(i?1:-1)}],[(c,u)=>{const a=u*9,x=cos(a)*.07,y=sin(a)*.07;return[[c.me(.03+x,c.ym(1.2)+y,.25*c.w),'chest'],[c.me(-.03-x,c.ym(1.2)-y,.25*c.w),'chest']]},()=>{}],
[(c,u)=>{const y=c.hy(1.24),k=moveEase(u,.15,.4);return[[c.mid(.5-c.sg*(.022+(1-k)*.1),y,c.sg*.1),'fwd'],[c.mid(.5-c.sg*(.022+(1-k)*.1),y,-c.sg*.1),'fwd']]},()=>{}],[(c,u)=>[,[c.mid(.5-c.sg*.02,c.hy(1.1)+sin(u*14)*.04,0),'in']],()=>{}],
[null,(T,u,i,r)=>{r.free='LR';armsP(T,-.3,1.9+sin(u*12)*.3,-.5);r.bob=abs(sin(u*6))*.06}],[c=>MVH.crossed(c),(T,u)=>{T.chest[0]=-.12;T.head[0]=.12}],
];
GREET.forEach(g=>g[0]=g[0]||(()=>[null,null]));
/** which part is on, and how far: the order comes from the two people, so that every pair has its own */
const greetAt=(V,t)=>{const l=V.v||[0,1,2,5,6],n=Math.min(l.length-1,Math.floor(t/1.15));return[l[n],Math.min(1.15,t-n*1.15)]};
function greetP(T,t,r,i){const[k,u]=greetAt(r.mv,t);r.free='';GREET[k][1](T,u,i,r);T.head[0]+=.02}
/** throwing something to and fro: the one who has it swings, the other gets ready. One throw takes 2.2 seconds */
const throwAt=t=>{const n=Math.floor(t/2.2),u=(t%2.2)/2.2;return[n%2,u,n]};
function tossP(T,t,r,c){r.free='LR';const[w,u]=throwAt(t),mine=w===c.i;T.legL[0]=-.2;T.shinL[0]=.3;T.legR[0]=.15;T.shinR[0]=.2;r.drop=.03*r.P.q;if(mine){const b=moveHump(u,.05,.3,.38,.5),f=moveHump(u,.38,.5,.6,.8);armP(T,'R',-1.2-b*1.6-f*.3,.15,-1.1-b*.3+f*1);armP(T,'L',-.9+b*.3,.2,-.6);T.chest[1]=-b*.4+f*.3;T.spine[0]=-b*.1+f*.2}else{const k=moveHump(u,.3,.6,.95,1);armsP(T,-.7-k*.55,.1,-1.1+k*.35);T.chest[0]=.08}}
/** where the thing in the air is */
const ballAt=(c,t)=>{const[w,u]=throwAt(t),A=c.i?c.m:c.p,B=c.i?c.p:c.m,a=w?B:A,b=w?A:B,pt=(p,x,y,z)=>{const g=p._r.g.position,S=sin(p._f),C=cos(p._f),q=p._r.P.q;return[g.x+(x*C+z*S)*q,y*q,g.z+(-x*S+z*C)*q]};const wind=pt(a,-.24,1.5+moveHump(u,.05,.3,.36,.46)*.2,.12-moveHump(u,.05,.3,.36,.46)*.35),go=pt(a,-.2,1.5,.45),to=pt(b,0,1.2,.3);if(u<.42)return wind;const k=Math.min(1,(u-.42)/.36),l=k;return[lerp(go[0],to[0],l),lerp(go[1],to[1],l)+sin(l*Math.PI)*.5,lerp(go[2],to[2],l)]};
const ballH=(c,t)=>{if(!c.R)return[];const[w,u]=throwAt(t),mine=w===c.i,b=ballAt(c,t),v=new THREE.Vector3(...b);if(mine)return u<.44?[,[v,'fwd']]:[];if(u<.3)return[];if(u>.7&&c.v!=='water')return[[v.clone().add(c.me(.07,0,0).sub(c.me(0,0,0))),'in'],[v.clone().add(c.me(-.07,0,0).sub(c.me(0,0,0))),'in']];return[[c.me(.13,c.ym(1.25),.36),'fwd'],[c.me(-.13,c.ym(1.25),.36),'fwd']]};

/* love */
/** two faces that meet: how far apart the bodies stand and how much each one leans */
function faceMeet(A,B){
const[a,b]=[A._r.P,B._r.P],l=P=>.6*P.q+.05*P.hs,h=(P,w)=>.9*P.q+l(P)*cos(w),low=a.q<b.q?a:b,top=low===a?b:a,y=h(low,.08)+.045*low.q,w=Math.max(.1,Math.acos(clamp((y+.03-.9*top.q)/l(top),.6,1))),f=(P,v)=>l(P)*sin(v)+.098*P.hs,need=moveDeep(A)+moveDeep(B)+.015;
let wl=.08,wt=w,D=f(low,wl)+f(top,wt);for(let i=0;i<20&&D<need;i++){wl+=.02;wt+=.02;D=f(low,wl)+f(top,wt)}return{D,w:low===a?[wl,wt]:[wt,wl],up:low===a?[1,0]:[0,1]}
}
const meetOf=c=>c.fm&&c.fm.a===c.r&&c.fm.b===c.R?c.fm.v:(c.fm={a:c.r,b:c.R,v:c.i?faceMeet(c.m,c.p):faceMeet(c.p,c.m)}).v;
/** leans in to the kiss; k from 0 (far) to 1 (lips meet) */
const kissP=(T,r,c,k,tilt=.3)=>{if(!c.R)return;const F=meetOf(c),w=F.w[c.i]*k;T.spine[0]+=w*.75;T.chest[0]+=w*.25;T.head[0]-=w*.85;T.head[2]=tilt*k;T.neck[2]=tilt*.2*k;if(F.up[c.i]){r.bob=.045*r.P.q*k;T.footL[0]=T.footR[0]=.32*k;T.shinL[0]=T.shinR[0]=0}};
const holdHim=c=>[[c.it(-.04,c.yi(1.28),-.13*c.mw),'back'],[c.it(.07,c.yi(1.1),-.14*c.mw),'back']],onNeck=c=>[[c.it(-.05,c.yi(1.4),-.07),'back'],[c.it(.05,c.yi(1.38),-.08),'back']];
const lipsD=(A,B)=>faceMeet(A,B).D;
Object.assign(MOVE,{
gaze:{d:.6,...mvBoth((T,t)=>{T.head[2]=.1;T.head[0]=.03;T.root[2]=sin(t*.9)*.015;T.chest[0]=.04}),h:(c,t)=>{const y=c.hj(1.1),k=c.sg*.05;return[[c.mid(.5-c.sg*.012,y+(c.i?.012:0),k),c.i?'up':'down'],[c.mid(.5-c.sg*.012,y+(c.i?.012:0),-k),c.i?'up':'down']]}},
caress:{d:.48,a:(T,t)=>{T.head[2]=-.08;T.chest[0]=.04},b2:(T,t)=>{T.head[2]=.18+sin(t*1.4)*.05;T.head[0]=.05;T.chest[0]=.02},h:(c,t)=>c.i?[,[c.it(.17*c.mw,c.yi(1.08),0),'in']]:[[c.it(.15*c.mw,c.yi(1.05),.02),'in'],[c.head(-.082,-.035+sin(t*1.6)*.025,.055),'cheek']]},
tuckhair:{d:.5,a:(T)=>{T.head[2]=-.06;T.chest[0]=.04},b2:(T,t)=>{T.head[0]=.12;T.head[1]=-.12},h:(c,t)=>c.i?MVH.folded(c):[,[c.head(-.1,.04-moveHump(t%3,.5,1.6,2.2,2.8)*.05,.06-moveHump(t%3,.4,1.5,2.2,2.8)*.07),'cheek']]},
smooch:{D:lipsD,a:(T,t,r,c)=>kissP(T,r,c,moveHump(t,.3,1,3.6,4.2)),b2:(T,t,r,c)=>kissP(T,r,c,moveHump(t,.3,1,3.6,4.2)),h:c=>c.q<c.mq-.02||c.i&&c.q===c.mq?onNeck(c):holdHim(c)},
longkiss:{D:lipsD,a:(T,t,r,c)=>{kissP(T,r,c,moveEase(t,.2,.9));T.root[2]=sin(t*1.1)*.03},b2:(T,t,r,c)=>{kissP(T,r,c,moveEase(t,.2,.9));T.root[2]=-sin(t*1.1)*.03;if(!meetOf(c).up[1])return;const k=moveHump(t,2,2.6,5,5.6);T.shinL[0]=1.4*k;T.legL[0]=.1*k},h:c=>c.q<c.mq-.02||c.i&&c.q===c.mq?[[c.it(.075,c.yi(1.36),.04),'back'],[c.it(-.02,c.yi(1.38),-.08),'back']]:holdHim(c)},
peck:{D:(A,B)=>faceMeet(A,B).D-.01,s:[-.055,.02],a:(T,t,r,c)=>{kissP(T,r,c,moveHump(t%2.4,.3,.8,1.1,1.6),.12);T.head[1]=-.2*moveHump(t%2.4,.3,.8,1.1,1.6)},b2:(T,t,r,c)=>{const k=moveEase(t%2.4,.3,.8);T.head[1]=-.75*k;T.head[2]=-.1*k;T.chest[0]=.03},h:(c,t)=>c.i?[]:[[c.it(.15*c.mw,c.yi(1.25),.02),'crown'],undefined]},
forehead:{kn:1,d:.4,a:(T,t,r,c)=>{const k=moveHump(t%3,.3,.9,1.7,2.3);T.spine[0]=.2*k;T.head[0]=.22*k},b2:(T,t)=>{T.head[0]=.1;T.chest[0]=.03},h:(c,t)=>c.i?[]:[[c.head(.1,-.02,.03),'cheek'],[c.head(-.1,-.02,.03),'cheek']]},
handkiss:{d:.8,a:(T,t,r)=>{const k=moveHump(t%3.6,.4,1.2,2.2,3);T.spine[0]=.5*k;T.chest[0]=.25*k;T.head[0]=-.12*k},b2:(T,t)=>{T.head[0]=.08;T.head[2]=.14;T.chest[0]=-.03},h:(c,t,hd)=>{const k=moveHump(t%3.6,.4,1.2,2.2,3),y=c.hy(1.14);return c.i?[H1hand(c),[c.mid(.5,y+.012,0),'down']]:[,[c.mid(.5,y-.012,0),'up']]}},
dip:{noLook:1,D:(A,B)=>.3*(A._r.P.q+B._r.P.q)/2+.04,a:(T,t,r)=>{const k=dipK(t);T.spine[0]=.34*k;T.chest[0]=.2*k;T.head[0]=.02*k;T.legR[0]=-.7*k;T.shinR[0]=.8*k;T.legL[0]=.5*k;T.shinL[0]=.25*k;T.footL[0]=.2*k;r.drop=.1*r.P.q*k},b2:(T,t,r)=>{const k=dipK(t);T.root[0]=-.46*k;T.spine[0]=-.06*k;T.head[0]=.2*k;T.legL[0]=-.5*k;T.shinL[0]=.3*k;T.legR[0]=-1.1*k;T.shinR[0]=1.2*k;r.drop=.13*r.P.q*k},h:c=>c.i?[[c.it(-.04,c.yi(1.36),-.02),'back'],[c.it(.14*c.mw,c.yi(1.3),.02),'back']]:[[c.it(-.05,c.yi(1.25)-.16*dipK(talkT-c.V.t0),-.13*c.mw-.2*dipK(talkT-c.V.t0)),'back'],[c.it(.05,c.yi(1.0)-.05*dipK(talkT-c.V.t0),-.12*c.mw),'back']]},
waltz:{b:.07,s:[-.05,-.05],spin:.07,a:(T,t,r)=>slowP(T,t,r,0),b2:(T,t,r)=>slowP(T,t,r,1),h:(c,t)=>{const y=c.hj(1.24),j=c.mid(.5,y+sin(t*1.6)*.02,.34);return c.i?[[c.it(-.13*c.mw,c.yi(1.36),-.02),'crown'],[j,'fwd']]:[[j,'fwd'],[c.it(.05,c.yi(1.14),-.14*c.mw),'back']]}},
sway2:{b:.02,s:[-.04,-.04],spin:.035,a:(T,t,r)=>{slowP(T,t,r,0);T.head[2]=.22},b2:(T,t,r)=>{slowP(T,t,r,1);T.head[2]=.22;T.head[0]=.1},h:c=>c.i?onNeck(c):[[c.it(-.05,c.yi(1.02),-.13*c.mw),'back'],[c.it(.06,c.yi(1.0),-.13*c.mw),'back']]},
murmur:{d:.46,s:[-.09,-.05],a(T,t){fwdLean(T,.28);T.head[1]=-.2;T.head[2]=-.15},b2(T,t){T.head[2]=-.16+sin(t*3)*.03;T.head[0]=.08;T.chest[0]=.04;T.head[1]=.15},h:(c,t,hd)=>c.i?MVH.mouth(c,t,hd):[[c.it(.15*c.mw,c.yi(1.18),0),'in'],[c.it(-.12*c.mw,c.yi(1.34),.03),'crown']]},
serenade2:{d:1.15,a:(T,t,r)=>{r.free='';POSE.strum(T,t,r);T.head[0]=-.18;T.head[2]=sin(t*1.3)*.14;T.root[2]=sin(t*1.3)*.05},b2:(T,t)=>{T.head[2]=.14;T.root[2]=sin(t*1.3)*.04},h:(c,t,hd)=>c.i?MVH.hearts(c):MVH.guitar(c,t),pr:['guitar']},
poem:{d:1,a:(T,t,r)=>{r.free='L';const k=moveHump(t%4,.3,1.2,2.6,3.4);armP(T,'L',-.5-k*.75,.15+k*.6,-.7+k*.5);T.head[0]=-.12*k;T.chest[0]=-.05},b2:(T,t)=>{T.head[2]=.13;T.head[0]=.03},h:(c,t,hd)=>c.i?MVH.hearts(c):[,[c.me(-.07,c.ym(1.14),.27*c.w),'up']],pr:['letter']},
kneelring:{d:.78,a:(T,t,r)=>{T.legL[0]=-1.5;T.shinL[0]=1.5;T.legR[0]=-.05;T.shinR[0]=1.62;T.footR[0]=.7;r.drop=.44*r.P.q;T.head[0]=-.3;if(r.skirt)bothKnees(T,r)},b2:(T,t)=>{T.head[0]=.24;T.chest[0]=.05},h:(c,t,hd)=>c.i?(t<2.5?[,[hd(-.01,-.075,.125),'face']]:[[c.it(-.03,c.yi(1.0)-0*t,.3),'down'],undefined]):[[c.me(.03,c.r.P.q*.82,.34),'up'],[c.me(-.02,c.r.P.q*.9,.36),'in']],pr:['ringbox']},
blush:{d:1,a:(T,t)=>{T.head[0]=.16;T.head[1]=sin(t*.8)*.3;T.legR[0]=-.12;T.shinR[0]=.2;T.root[1]=sin(t*1.6)*.16},b2:(T,t)=>{T.head[0]=.18;T.head[1]=-.25+sin(t*.7)*.15;T.root[1]=-sin(t*1.6)*.14},h:(c,t,hd)=>c.i?[,[hd(-.08,-.05,.06),'cheek']]:MVH.behind(c)},

 /* quarrels */
 shout:{d:1.02,a:(T,t,r)=>{r.free='LR';const k=abs(sin(t*4.2));fwdLean(T,.25+k*.1);armP(T,'R',-1.1-k*.5,.25,-.75+k*.3);armP(T,'L',.3,.3,-.5);T.head[1]=sin(t*9)*.08;T.legL[0]=-.28;T.shinL[0]=.3;T.legR[0]=.2},b2:(T,t)=>{T.spine[0]=-.12;T.chest[0]=-.1;T.head[0]=.1;T.head[1]=sin(t*2)*.1},h:(c,t,hd)=>c.i?c.v?[]:MVH.crossed(c):[]},
shoutback:{d:1.02,...mvBoth((T,t,r)=>{r.free='LR';const k=abs(sin(t*4.2+(r.mv?.i?1.5:0)));fwdLean(T,.26+k*.1);armP(T,'R',-.9-k*.6,.3,-.9+k*.4);armP(T,'L',.3,.35,-.5);T.head[1]=sin(t*9)*.08;T.legL[0]=-.25;T.shinL[0]=.25;T.legR[0]=.2})},
poke:{d:.7,a:(T,t)=>{fwdLean(T,.15);T.head[2]=-.08},b2:(T,t)=>{const k=moveHump(t%.9,.25,.35,.45,.8);T.spine[0]=-.1*k;T.chest[0]=-.05-.08*k;T.head[0]=.06},h:(c,t)=>c.i?MVH.crossed(c):[MVH.hips(c)[0],[c.it(.01,c.yi(1.24),.15*c.mw+.1*(1-moveHump(t%.9,.2,.33,.42,.7))),'point']]},
wag:{d:.85,a:(T,t,r)=>{fwdLean(T,.16);T.head[0]+=.04},b2:(T,t)=>{T.head[0]=.32;T.chest[0]=.12;T.root[1]=sin(t*1.3)*.08},h:(c,t)=>c.i?MVH.behind(c):[MVH.hips(c)[0],[c.me(-.11*c.w+sin(t*8)*.035,c.ym(1.4),.3*c.w),'in']]},
shove:{d:.62,dt:t=>moveEase(t,.8,1.1)*.42,a:(T,t)=>{const k=moveHump(t,.6,.85,1.1,1.6);fwdLean(T,.1+.22*k);T.legL[0]=-.3*k;T.shinL[0]=.3*k;T.legR[0]=.25*k},b2:(T,t,r)=>{const k=moveHump(t,.8,1,1.5,2.2);T.spine[0]=-.25*k;T.chest[0]=-.1*k;T.head[0]=.2*k;T.legR[0]=-.5*k;T.shinR[0]=.4*k;if(k>.1){r.free='LR';armsP(T,-.5*k,1.1*k+.1,-.5)}},h:(c,t)=>c.i||t>1.5?[]:[[c.it(-.08,c.yi(1.24),.16*c.mw+(t<.8?.12:0)),'fwd'],[c.it(.08,c.yi(1.24),.16*c.mw+(t<.8?.12:0)),'fwd']]},
wrestle:{d:.6,spin:.09,...mvBoth((T,t,r)=>{const i=r.mv?.i||0;T.spine[0]=.42;T.chest[0]=.2;T.head[0]=-.2;T.head[2]=.32;T.root[2]=sin(t*3.1)*.07*(i?-1:1);T.legL[0]=-.45+sin(t*3.1)*.12;T.shinL[0]=.5;T.legR[0]=.5;T.shinR[0]=.2;T.legL[2]=.2;T.legR[2]=-.2;r.drop=.09*r.P.q}),s:[-.06,-.06],h:c=>[[c.it(-.15*c.mw,c.yi(1.26),.02),'back'],[c.it(.16*c.mw,c.yi(1.06),.02),'back']]},
throwdrink:{d:.85,a:(T,t,r)=>{r.free='LR';const k=moveEase(t,.5,.75);armP(T,'R',-.9-k*.55,.1+(1-k)*.3,-1.5+k*1.1);armP(T,'L',.1,.12,-.3);T.chest[1]=-.25+k*.5;T.head[0]=-.06},b2:(T,t)=>{const k=moveHump(t,.7,.85,1.6,2.4);T.spine[0]=-.15*k;T.head[0]=.1;T.head[1]=sin(t*14)*.2*k},h:(c,t,hd)=>c.i&&t>.8?[,[hd(-.03,.02-moveEase(t,1.4,2.2)*.12,.12),'face']]:[],pr:['glass']},
smack:{d:.62,a:(T,t)=>{const k=moveHump(t,.25,.55,.7,.9);T.chest[1]=-.45*k+moveEase(t,.7,.85)*.3;T.head[0]=-.04},b2:(T,t)=>{const k=moveEase(t,.8,.9);T.head[1]=.7*k-moveEase(t,1.6,2.4)*.5;T.chest[0]=-.08*k},h:(c,t,hd)=>{const k=moveEase(t,.62,.84);return c.i?[,t>1?[hd(-.085,-.04,.06),'cheek']:undefined]:[,t>1.15?undefined:[c.me(-.42*c.w,c.ym(1.52),.22).lerp(c.head(.09,-.03,.06),k),'in']]}},
snub:{d:1,f:[Math.PI*.8,0],a:(T,t)=>{T.head[0]=-.2;T.chest[0]=-.05;T.head[1]=-.2},b2:(T,t)=>{T.head[2]=sin(t*1.3)*.12;T.chest[0]=.05},h:c=>c.i?[]:MVH.crossed(c)},
swipe:{d:.95,a:(T,t)=>{const k=moveHump(t,.4,.9,1.2,1.8);fwdLean(T,.25*k);T.head[1]=-.3*(1-k)},b2:(T,t)=>{T.head[1]=.6*(1-moveEase(t,1.6,2))},h:(c,t,hd)=>c.i?[[c.me(.12,c.ym(1.1),.3*c.w),'up'],undefined]:t<1.4?[,[c.me(-.12,c.ym(1.05),.25).lerp(c.it(.12,c.yi(1.14),.3*c.mw),moveHump(t,.4,.9,1,1.4)),'in']]:[,[hd(-.01,-.08,.125),'face']],pr:[null,'cookie']},
whiteflag:{d:1.05,a:(T,t,r)=>{r.free='LR';armP(T,'R',-2.5,.12+sin(t*6)*.25,-.25);armP(T,'L',.02,.1,-.2);T.head[2]=.16;T.head[0]=.05;T.chest[0]=.06},b2:mvHark,h:(c,t,hd)=>c.i?MVH.crossed(c):[],pr:['towel']},
regret:{d:.85,a:(T,t)=>{T.head[0]=.2-moveEase(t,2,3)*.15;T.chest[0]=.14;T.head[2]=.1},b2:(T,t)=>{T.head[1]=-.35*(1-moveEase(t,2.4,3.4));T.head[0]=.05},h:(c,t,hd)=>c.i?t<2.8?MVH.crossed(c):[]:MVH.hearts(c)},

 /* pranks */
 buzzer:{d:.74,a:(T,t)=>{T.chest[0]=.05;T.head[2]=.1;T.chest[2]=t>.9?sin(t*16)*.02:0},b2:(T,t,r)=>{if(t<.8){T.chest[0]=.05;return}const z=t<2?1:0;T.root[2]=sin(t*47)*.05*z;T.chest[0]=-.1*z;T.head[1]=sin(t*39)*.2*z;T.legL[2]=.15*z;T.legR[2]=-.15*z;r.bob=abs(sin(t*31))*.03*z;if(z){r.free='L';armP(T,'L',-.3,1.4+sin(t*41)*.2,-.4)}},h:(c,t)=>t>2&&c.i?[[c.me(.0,c.ym(1.08),.24*c.w),'chest'],[c.me(-.02,c.ym(1.12),.26*c.w),'chest']]:t>2?[[c.me(.02,c.ym(1.04),.19*c.w),'chest'],undefined]:[,[c.mid(.5-c.sg*.018,c.hy(1.04)+(t<.8?sin(t*8)*.02:sin(t*50)*.02),-.012*c.sg),'in']]},
taptap:{d:.52,f:[0,Math.PI],dt:t=>moveEase(t,1,1.5)*.12,a:(T,t)=>{const k=moveEase(t,1.1,1.5);T.head[0]=-.12*k;T.head[1]=.5*k;T.root[2]=.06*k},b2:(T,t)=>{T.head[1]=-1.05*moveHump(t,.8,1.1,1.8,2.2)+.9*moveHump(t,2.2,2.6,3,3.4);T.chest[1]=-.25*moveHump(t,.8,1.1,1.8,2.2)+.2*moveHump(t,2.2,2.6,3,3.4)},h:(c,t)=>c.i?[]:t<1?[,[c.it(-.16*c.mw,c.yi(1.38)+abs(sin(t*9))*.06,-.04),'crown']]:MVH.behind(c)},
boo:{d:.74,f:[0,Math.PI],turn:(t,i)=>i?moveEase(t,1.2,1.5)*-Math.PI:0,a:(T,t,r)=>{if(t<.8){T.chest[0]=.38;T.head[0]=-.25;T.legL[0]=-.3;T.shinL[0]=.5}else{r.bob=moveHump(t,.8,.95,1.1,1.3)*.08;T.chest[0]=.1+(t>1.6?sin(t*9)*.05:0)}},b2:(T,t,r)=>{const k=moveHump(t,.85,.95,1.6,2.4);r.bob=moveHump(t,.85,.98,1.05,1.25)*.14;T.spine[0]=-.2*k;T.legL[0]=-.4*moveHump(t,.85,.98,1.05,1.25);T.shinL[0]=.7*moveHump(t,.85,.98,1.05,1.25);T.head[0]=-.1*k},h:(c,t,hd)=>c.i?t>.85&&t<1.7?[[c.me(.2,c.ym(1.5),.2),'fwd'],[c.me(-.2,c.ym(1.5),.2),'fwd']]:t>1.7?MVH.heart(c):[]:t<.8?[[c.me(.1,c.ym(1.15),.24),'down'],[c.me(-.1,c.ym(1.15),.24),'down']]:t<1.6?[[c.me(.3*c.w,c.ym(1.62),.16),'fwd'],[c.me(-.3*c.w,c.ym(1.62),.16),'fwd']]:MVH.mouth(c,t,hd)},
spider:{d:.8,a:(T,t)=>{T.head[2]=.1;T.chest[0]=.05},b2:(T,t,r)=>{const k=moveEase(t,1,1.2);T.spine[0]=-.2*k;T.head[0]=.08;T.legR[0]=-.8*k*abs(sin(t*7));T.shinR[0]=1.1*k*abs(sin(t*7))},h:(c,t)=>c.i?t>1?[[c.me(.22,c.ym(1.45),.22),'fwd'],[c.me(-.22,c.ym(1.45),.22),'fwd']]:[]:[MVH.behind(c)[0],t<.7?[c.me(-.05,c.ym(.95),-.05),'up']:[c.mid(.42,c.hy(1.2),0),'up']],pr:['spider']},
kickme:{d:.5,f:[0,Math.PI],a:(T,t)=>{T.head[2]=.1;if(t>1.4){T.chest[0]=.08+sin(t*10)*.03}},b2:(T,t)=>{T.head[0]=-.04;T.head[1]=sin(t*.8)*.2},h:(c,t,hd)=>c.i?MVH.hips(c):t<1.4?[,[c.it(0,c.yi(1.28),-(.14+(t<.6?.12:0))*c.mw),'fwd']]:MVH.mouth(c,t,hd),pr:['note']},

 /* answers: the second one answers, the first one takes it */
 'r:grin':{d:.9,a:pleased,b2:(T,t,r)=>{r.bob=abs(sin(t*5))*.015;T.head[2]=sin(t*2.5)*.12;T.chest[0]=-.04},h:(c,t)=>c.i?[,[c.me(-.1*c.w,c.ym(1.24),.28*c.w),'in']]:[]},
'r:laugh':{d:.9,a:pleased,b2:(T,t,r)=>{const k=sin(t*11);T.spine[0]=.22+k*.03;T.chest[0]=.15+k*.03;T.head[0]=-.1+sin(t*2)*.22;r.bob=abs(k)*.012},h:(c,t)=>c.i?[[c.me(.02,c.ym(1.03),.2*c.w),'chest'],[c.me(-.03,c.ym(1.0),.2*c.w),'chest']]:[]},
'r:slapknee':{d:.95,a:pleased,b2:(T,t,r)=>{T.spine[0]=.4+sin(t*11)*.02;T.chest[0]=.2;T.head[0]=-.3;T.legR[0]=-.3;T.shinR[0]=.45},h:(c,t)=>c.i?[[c.me(.03,c.ym(1.0),.2*c.w),'chest'],[c.me(-.1,c.ym(.66)+abs(sin(t*6))*.14,.18),'lap']]:[]},
'r:clap':{d:.9,a:pleased,b2:(T,t,r)=>{r.bob=abs(sin(t*6))*.035;T.head[0]=-.06;T.shinL[0]=T.shinR[0]=.1},h:(c,t)=>{const k=abs(sin(t*9))*.06,y=c.ym(1.3);return c.i?[[c.me(.012+k,y,.22*c.w),'in'],[c.me(-.012-k,y,.22*c.w),'in']]:[]}},
'r:moved':{d:.8,a:pleased,b2:(T,t)=>{T.head[2]=.18;T.head[0]=.06;T.chest[0]=.05;T.root[2]=sin(t*1.2)*.03},h:c=>c.i?MVH.hearts(c):[]},
'r:thumb':{d:.9,a:pleased,b2:(T,t)=>{mvNod(T,t)},h:(c,t)=>c.i?[,[c.me(-.12*c.w,c.ym(1.24),.3*c.w),'in']]:[]},
'r:blush':{d:.85,a:pleased,b2:(T,t)=>MOVE.blush.b2(T,t),h:(c,t,hd)=>c.i?MOVE.blush.h(c,t,hd):[]},
'r:muse':{d:.9,a:pleased,b2:(T,t)=>{T.head[0]=-.1;T.head[2]=.1;mvNod(T,t,.7)},h:(c,t,hd)=>c.i?MVH.chin(c,t,hd):[]},
'r:glow':{d:.9,a:pleased,b2:(T,t,r)=>{T.chest[0]=-.14;T.head[0]=-.1;T.root[1]=sin(t*2)*.12;r.bob=abs(sin(t*3))*.015},h:c=>c.i?MVH.hips(c):[]},
'r:shrug':{d:.95,a:sheepish,b2:(T,t,r)=>{T.head[2]=.2;r.bob=0;T.neck[0]=-.05},h:(c,t)=>{const k=moveHump(t%2.4,.2,.5,1.3,1.7);return c.i?[[c.me(.3*c.w,c.ym(1.06+k*.08),.2),'up'],[c.me(-.3*c.w,c.ym(1.06+k*.08),.2),'up']]:sheepH(c,t)}},
'r:cross':{d:1,a:sheepish,b2:(T,t)=>{T.head[1]=-.5;T.head[0]=-.12;T.chest[0]=-.06;T.legR[0]=-.12;T.footR[0]=-.25*Math.max(0,sin(t*7))},h:(c,t,hd)=>c.i?MVH.crossed(c):sheepH(c,t,hd)},
'r:roll':{d:.95,a:sheepish,b2:(T,t)=>{T.head[0]=-.3*moveHump(t%3,.2,.7,1.3,1.9);T.head[1]=sin(t*2)*.4;T.head[2]=.1;T.chest[0]=.08},h:(c,t,hd)=>c.i?[MVH.hips(c)[0],undefined]:sheepH(c,t,hd)},
'r:turn':{d:1.05,f:[0,Math.PI*.85],a:sheepish,b2:(T,t)=>{T.head[0]=-.14;T.chest[0]=-.05},h:(c,t,hd)=>c.i?MVH.crossed(c):sheepH(c,t,hd)},
'r:stop':{d:.95,a:sheepish,b2:(T,t)=>{T.spine[0]=-.1;T.head[1]=sin(t*6)*.22},h:(c,t,hd)=>c.i?[[c.me(.13,c.ym(1.24),.34*c.w),'fwd'],[c.me(-.13,c.ym(1.24),.34*c.w),'fwd']]:sheepH(c,t,hd)},
'r:palm':{d:.95,a:sheepish,b2:(T,t)=>{T.head[0]=.3+sin(t*1.5)*.03;T.head[1]=sin(t*3)*.12;T.chest[0]=.1},h:(c,t,hd)=>c.i?[,[hd(-.01,.045,.115),'face']]:sheepH(c,t,hd)},
'r:yawn':{d:1,a:sheepish,b2:(T,t)=>{T.head[0]=-.16;T.chest[0]=-.06;T.head[1]=.3*moveEase(t,2,2.6)},h:(c,t,hd)=>c.i?MVH.mouth(c,t,hd):sheepH(c,t,hd)},
'r:shoo':{d:1,a:sheepish,b2:(T,t,r)=>{r.free='R';armP(T,'R',-.95,.1+sin(t*9)*.3,-.7);T.head[1]=-.6;T.head[0]=-.1;T.chest[1]=-.2},h:(c,t,hd)=>c.i?[MVH.hips(c)[0],undefined]:sheepH(c,t,hd)},
'r:stomp':{d:1,a:sheepish,b2:(T,t,r)=>{r.free='LR';const k=abs(sin(t*7)),l=sin(t*7)>0;T[l?'legL':'legR'][0]=-.5*k;T[l?'shinL':'shinR'][0]=.8*k;armsP(T,.1,.16,-.1);T.head[0]=.15;T.head[1]=sin(t*5)*.3;T.chest[0]=.1},h:(c,t,hd)=>c.i?[]:sheepH(c,t,hd)},
'r:tears':{d:.9,a:sheepish,b2:(T,t)=>{T.head[0]=.3;T.chest[0]=.2;T.chest[2]=sin(t*9)*.02},h:(c,t,hd)=>c.i?MVH.eyes(c,t,hd):sheepH(c,t,hd)},
'r:gasp':{d:.95,a:sheepish,b2:(T,t)=>{T.spine[0]=-.16*moveHump(t,0,.2,1.5,2.4);T.head[0]=-.06},h:(c,t,hd)=>c.i?[[c.me(.03,c.ym(1.2),.17*c.w),'chest'],[hd(-.01,-.075,.125),'face']]:sheepH(c,t,hd)},

 /* with the little ones */
 walklesson:{kn:1,d:.72,a:(T,t)=>{T.head[0]=.12;T.chest[0]=.08},b2:(T,t,r)=>{r.free='';const s=sin(t*3.2);T.legL[0]=-s*.38-.06;T.legR[0]=s*.38-.06;T.shinL[0]=Math.max(0,s)*.6;T.shinR[0]=Math.max(0,-s)*.6;T.legL[2]=.14;T.legR[2]=-.14;T.root[2]=cos(t*3.2)*.12;T.chest[0]=.1;r.bob=abs(s)*.015},h:(c,t)=>{const y=.98*(c.i?c.q:c.mq)+.03,k=c.sg*.1;return[[c.mid(c.i?.72:.7,y+(c.i?.012:0),k),c.i?'down':'up'],[c.mid(c.i?.72:.7,y+(c.i?.012:0),-k),c.i?'down':'up']]}},
letgo:{kn:1,d:.95,dt:t=>.5-moveEase(t,.4,4)*.72,a:(T,t)=>{T.head[0]=.1;T.chest[0]=.12},b2:(T,t,r)=>{r.free='LR';const s=sin(t*6);T.legL[0]=-s*.42;T.legR[0]=s*.42;T.shinL[0]=Math.max(0,s)*.7;T.shinR[0]=Math.max(0,-s)*.7;T.legL[2]=.14;T.legR[2]=-.14;T.root[2]=cos(t*6)*.13;armsP(T,-.7,.85+sin(t*4)*.2,-.3);r.bob=abs(s)*.02},h:(c,t)=>c.i?[]:[[c.me(.2,c.ym(1.0),.42),'in'],[c.me(-.2,c.ym(1.0),.42),'in']]},
plop:{kn:1,d:.9,a:(T,t)=>{T.head[0]=.16;T.chest[0]=.1},b2:(T,t,r)=>{const k=moveEase(t,.2,.5);T.legL[0]=T.legR[0]=-1.45*k;T.legL[2]=.3*k;T.legR[2]=-.3*k;T.shinL[0]=T.shinR[0]=.25*k;r.drop=.77*r.P.q*k;r.free='LR';armsP(T,-.4,.6-k*.3,-.4);T.head[0]=-.15;T.chest[0]=.06},h:(c,t,hd)=>c.i?[]:[,[hd(-.01,-.075,.125),'face']]},
words:{kn:1,d:.8,a:(T,t)=>{T.head[2]=sin(t*2)*.1;T.chest[0]=.08},b2:(T,t,r)=>{floorP(T,r);r.free='LR';const k=moveHump(t%3,1.4,1.8,2.4,2.8);armP(T,'R',-.5-k*.7,.15,-.9+k*.6);armP(T,'L',-.5,.1,-1);T.head[0]=-.22;T.head[2]=sin(t*2.4)*.12},h:(c,t,hd)=>{if(c.i)return[];const k=moveHump(t%3,0,.4,1,1.4);return[,k>.4?[hd(-.03,-.09,.125),'face']:[c.me(-.18,c.ym(1.05),.4),'up']]},pr:['toy']},
pottytime:{kn:1,d:.72,show:c=>{const g=c.m._r.g.position;mvFloat(c.p,'potty',()=>G3(Lt([[0,0],[.13,0],[.15,.02],[.12,.13],[.15,.16],[.12,.165],[.1,.13],[.08,.04],[0,.03]],'plas:#f2b84b'),B(.16,.16,.03,'plas:#f2b84b',0,.12,-.13)),g.x,0,g.z,c.m._f)},a:(T,t)=>{T.head[0]=.16;T.chest[0]=.1},b2:(T,t,r)=>{sitLegs(T);T.legL[2]=.28;T.legR[2]=-.28;T.shinL[0]=T.shinR[0]=1.35;r.drop=(.9-.4)*r.P.q-.02;T.chest[0]=.12;T.head[0]=-.1+sin(t*1.3)*.1},h:(c,t)=>c.i?[[c.me(.09*c.w,c.ym(.62),.24*c.q),'down'],[c.me(-.09*c.w,c.ym(.62),.24*c.q),'down']]:t%4>2.6?MOVE['r:clap'].h({...c,i:1},t):[]},
songplay:{kn:1,d:.72,a:(T,t)=>{T.head[2]=sin(t*3)*.14;T.root[2]=sin(t*3)*.05;T.head[0]=.06},b2:(T,t,r)=>{T.head[2]=-sin(t*3)*.16;T.root[2]=sin(t*3)*.09;r.bob=abs(sin(t*3))*.03;T.shinL[0]=T.shinR[0]=.12},h:(c,t)=>MOVE['r:clap'].h({...c,i:1},t*.66)},
calmdown:{kn:1,d:.72,a:(T,t)=>{T.head[2]=.12;T.head[0]=.14;T.chest[0]=.1},b2:(T,t,r)=>tantrumP(T,t,r,1-moveEase(t,5,7)),h:(c,t)=>c.i?[]:t<5?[[c.me(.14,c.ym(.98)-sin(t*2.4)*.06,.4),'down'],[c.me(-.14,c.ym(.98)-sin(t*2.4)*.06,.4),'down']]:[[c.it(.12*c.mw,c.yi(1.3),.02),'crown'],[c.head(0,.155,0),'crown']]},
tossing:{free:1,a:(T,t)=>{T.head[0]=-.3*moveHump(t%2.1,.5,.8,1.4,1.7)+.05;T.legL[0]=T.legR[0]=-.12;T.shinL[0]=T.shinR[0]=.24-.2*moveHump(t%2.1,.4,.6,1.4,1.7)},h:(c,t)=>c.i?[]:tossH(c,t)},
carrying:{free:1,a:(T,t)=>{T.head[0]=.02;T.root[2]=sin(t*2.4)*.03},h:(c,t)=>c.i?[]:carryH(c,t)},
horsey:{free:1,a:(T,t,r)=>{const s=sin(t*5);T.root[0]=1.38;T.legL[0]=-1.36+s*.2;T.legR[0]=-1.36-s*.2;T.shinL[0]=T.shinR[0]=1.45;T.footL[0]=T.footR[0]=.8;T.head[0]=-.75;T.neck[0]=-.35;r.drop=.47*r.P.q;r.bob=abs(s)*.02;armsP(T,-1.4,.1,-.08);T.armL[0]-=s*.15;T.armR[0]+=s*.15},h:c=>[null,null]},
splashing:{solo:1,d:.6,a:(T,t,r)=>{kneelP(T,r);T.spine[0]=.3;T.chest[0]=.1;T.head[0]=.1;T.head[2]=sin(t*1.3)*.12},b2:(T,t,r)=>{r.free='LR';const s=sin(t*12);armP(T,'L',-1.1-s*.5,.3,-.3);armP(T,'R',-1.1+s*.5,.3,-.3);T.head[2]=sin(t*4)*.1},h:(c,t,hd)=>c.i?[]:[[c.me(.14,.6+Math.max(0,sin(t*5))*.12,.5),'down'],[c.me(-.12,.6+Math.max(0,-sin(t*5))*.12,.5),'down']]},
lullaby:{solo:1,d:.6,a:(T,t)=>{T.spine[0]=.42;T.chest[0]=.2;T.head[0]=.12;T.head[2]=sin(t*1.4)*.1},b2:null,h:(c,t)=>[,[c.me(-.06+sin(t*1.6)*.1,.8,.46),'down']]},

 /* groups: everybody stands where the ring has them */
 g_tell:{free:1,solo:1,a:mvTell},g_hark:{free:1,solo:1,a:mvHark,h:(c,t,hd)=>mvHarkH(c,t,hd)},
g_laugh:{free:1,solo:1,a:(T,t,r,c)=>MOVE[(c.p?.id||0)%3?'r:laugh':'r:slapknee'].b2(T,t,r,c),h:(c,t,hd)=>MOVE[c.p.id%3?'r:laugh':'r:slapknee'].h({...c,i:1},t,hd)},
g_joke:{free:1,solo:1,a:(T,t,r)=>{MOVE.tale.a(T,t,r);T.root[1]=sin(t*.7)*.3}},
g_line:{free:1,solo:1,a:(T,t,r)=>{const u=t%8,n=Math.floor(u/2),k=sin((u%2)*Math.PI),s=sin(t*6.283);r.free='LR';r.bob=abs(s)*.02;if(n===0){T.legL[2]=.3*k;armsP(T,.1,.7,-1.9);T.root[2]=.05*s}else if(n===1){T.legR[2]=-.3*k;armsP(T,.1,.7,-1.9);T.root[2]=-.05*s}else if(n===2){T.legL[0]=-.8*k;T.shinL[0]=.9*k;armsP(T,-1.5,.1,-.4-k*.6)}else{armsP(T,-2.7,.35+.2*s,-.2);T.root[1]=6.283*moveEase(u%2,0,1.9)}}},
g_sing:{free:1,solo:1,a:(T,t,r)=>{T.root[2]=sin(t*1.9)*.07;T.head[2]=sin(t*1.9)*.1;T.head[0]=-.12-Math.max(0,sin(t*.95))*.1;T.chest[0]=-.04},h:(c,t)=>c.p.id%2?MVH.heart(c):[]},
g_photo:{free:1,solo:1,a:(T,t,r,c)=>{const k=(c.p?.id||0)%4;T.head[2]=[.12,-.1,0,.16][k];T.chest[0]=-.04;if(k===2){T.root[1]=.2}r.bob=-abs(sin(t*.8))*.004},h:(c,t,hd)=>{const k=c.p.id%4;return k===0?[MVH.hips(c)[0],[c.me(-.22*c.w,c.ym(1.52),.16),'fwd']]:k===1?MVH.hips(c):k===2?[[c.me(.26,c.ym(1.6),.1),'fwd'],[c.me(-.26,c.ym(1.6),.1),'fwd']]:MVH.folded(c)}},
g_shoot:{free:1,solo:1,a:(T,t)=>{T.head[0]=.04;T.legL[0]=-.2;T.shinL[0]=.3;T.legR[0]=.12;T.chest[0]=.05},h:(c,t,hd)=>[[hd(.055,-.01,.15),'face'],[hd(-.06,-.005,.15),'face']],pr:['camera']},
g_hug:{free:1,solo:1,a:(T,t)=>{T.head[0]=.14;T.head[2]=.08;T.spine[0]=.08;T.root[2]=sin(t*1.3)*.03},h:c=>{const n=c.V.v;return n?[ringArm(c,n[0],1),ringArm(c,n[1],-1)]:[]}},
g_cheer:{free:1,solo:1,a:(T,t,r)=>{r.free='LR';armsP(T,-2.6,.3+sin(t*8)*.15,-.3);r.bob=abs(sin(t*5))*.07;T.head[0]=-.12;T.shinL[0]=T.shinR[0]=.15}},
g_toast:{free:1,solo:1,a:(T,t)=>{T.head[0]=-.06},h:(c,t,hd)=>{const k=moveHump(t%4,.2,.7,1.9,2.4);return[,k>.1?[c.me(-.08,c.ym(1.15+k*.35),.34*c.w),'cup']:[hd(-.012,-.085,.155),'cup']]},pr:['glass']},
g_boo:{free:1,solo:1,a:(T,t,r,c)=>MOVE['r:shoo'].b2(T,t,r,c),h:c=>[MVH.hips(c)[0],undefined]},
tantrum:{free:1,solo:1,a:(T,t,r)=>tantrumP(T,t,r,1)},
soaked:{solo:1,free:1,a:(T,t,r)=>{r.free='LR';armsP(T,-.15,.55+sin(t*13)*.06,-.4);T.head[0]=.12;T.head[1]=sin(t*11)*.12;T.spine[0]=.06}},
});
function pleased(T,t,r){T.head[2]=sin(t*2)*.08;T.head[0]=-.04;r.bob=abs(sin(t*3.4))*.012;T.root[2]=sin(t*1.7)*.03}
function sheepish(T,t){T.head[0]=.16;T.chest[0]=.1;T.head[2]=.1;T.root[1]=sin(t*1.1)*.06}
const sheepH=c=>[,[c.me(.1*c.w,c.ym(1.13),.18*c.w),'chest']];
const H1hand=c=>[c.me(.03,c.ym(1.2),.17*c.w),'chest'];
const dipK=t=>moveHump(t,.5,1.4,4,5);
function slowP(T,t,r,i){const s=sin(t*1.6)*(i?-1:1);T.root[2]=s*.035;T.legL[0]=-Math.max(0,s)*.22;T.shinL[0]=Math.max(0,s)*.4;T.legR[0]=-Math.max(0,-s)*.22;T.shinR[0]=Math.max(0,-s)*.4;T.head[1]=-.25;r.bob=-abs(s)*.01}
/** a small person who has had enough: on the floor, all four in the air */
function tantrumP(T,t,r,k){const q=r.P.q;T.legL[0]=-1.45*k-Math.max(0,sin(t*13))*.5*k;T.legR[0]=-1.45*k-Math.max(0,-sin(t*13))*.5*k;T.legL[2]=.3*k;T.legR[2]=-.3*k;T.shinL[0]=T.shinR[0]=.5*k;r.drop=.77*q*k;r.free='LR';armP(T,'L',-1.5-sin(t*12)*.9*k,.4*k,-.3);armP(T,'R',-1.5+sin(t*12)*.9*k,.4*k,-.3);if(k<.2)armsP(T,0,.1,-.2);T.head[0]=-.3*k;T.head[1]=sin(t*5)*.35*k;T.chest[0]=.05}
/** arms of somebody in a ring round a neighbour: s = 1 the one to the left */
function ringArm(c,id,s){const m=G.people.find(p=>p.id===id),R=m?._r;if(!R||m.away)return undefined;const g=R.g.position,a=m._f,z=-.13*R.P.w,x=-s*.05;return[new THREE.Vector3(g.x+x*cos(a)+z*sin(a),1.2*R.P.q-.02,g.z-x*sin(a)+z*cos(a)),'back']}
const kidOf=c=>c.p._load,tossH=(c,t)=>{const k=kidOf(c);if(!k?._r)return[];const u=(t%2.1)/2.1,y=MOUNT.toss(c.r,k._r)[0],up=u<.3?0:u<.4?(u-.3)*1.6:u<.72?.16:.16*(1-(u-.72)/.28);return[[c.me(.1,y+.2*k._r.P.q+up,.24*c.w),'in'],[c.me(-.1,y+.2*k._r.P.q+up,.24*c.w),'in']]};
const carryH=(c,t)=>{const k=kidOf(c),q=k?._r?.P.q;if(!q)return[];if(k._mk==='shoulders')return[[c.me(.11,c.q*1.1,.15*c.w),'chest'],[c.me(-.11,c.q*1.1,.15*c.w),'chest']];if(k._mk==='plane'){const y=1.0*c.q+.1;return[[c.me(.1,y,.4*c.q),'in'],[c.me(-.1,y,.4*c.q),'in']]}return[[c.me(.17*c.w,.84*c.q,-.03),'back'],[c.me(-.17*c.w,.84*c.q,-.03),'back']]};
for(const k in MOVE)if(MOVE[k].b2===null)MOVE[k].b2=(T,t,r)=>{};

/* things for the hands */
Object.assign(PROPS,{
ladle:()=>[G3(C(.007,.3,STEEL,0,0,0),S(.036,STEEL,0,.32,.01,1,.8,1)),'R',[0,-.1,.02],[1.45,0,0]],
letter:()=>[rot(B(.15,.2,.004,'#fffaf0',0,-.02,0),-.5),'R',[.02,-.09,.06],[0,0,0]],
note:()=>[G3(B(.11,.08,.003,'#fff3a8',0,0,0)),'R',[0,-.12,.02]],
ringbox:()=>[G3(R(.05,.024,.05,'fab:#7a2f49',0,0,0,.008),rot(B(.05,.006,.045,'fab:#7a2f49',0,.04,-.032),-1.1),put(geo('ringT',()=>new THREE.TorusGeometry(.011,.0025,6,16)),'metal:#f0c85a',0,.037,0)),'R',[.03,-.1,.02]],
cookie:()=>[G3(C(.04,.012,'stone:#c08a4a',0,0,0),S(.007,INK,.015,.014,.01),S(.007,INK,-.012,.014,-.008),S(.006,INK,-.005,.014,.02)),'L',[-.03,-.1,.02],[0,0,0]],
cookieR:()=>[G3(C(.04,.012,'stone:#c08a4a',0,0,0),S(.007,INK,.015,.014,.01),S(.007,INK,-.012,.014,-.008)),'R',[.03,-.1,.02],[0,0,1.2]],
towel:()=>[G3(B(.26,.003,.18,'#fffaf0',.1,0,.08)),'R',[0,-.12,.0],[0,0,-.5]],
spider:()=>[G3(S(.024,'fab:#2c2530',0,.02,0,1,.8,1.2),S(.013,'fab:#2c2530',0,.02,.03),...[-1,1].flatMap(s=>[0,1,2,3].map(i=>rot(B(.05,.003,.003,'fab:#2c2530',s*.036,.018,-.018+i*.013),0,s*(i-1.5)*.35,-s*.4)))),'R',[.02,-.09,.05]],
camera:()=>[G3(R(.12,.075,.045,INK,0,-.03,0,.01),rot(C(.026,.04,STEEL,0,0,0),Math.PI/2),B(.03,.014,.02,STEEL,-.03,.045,0)),'R',[.075,-.09,.02],[0,0,0]],
ballp:()=>[S(.075,'plas:#e8604c',0,0,0),'R',[.03,-.14,.06]],
balloonw:()=>[G3(S(.055,'plas:#4aa3d8',0,0,0,1,1.12,1),S(.012,'plas:#4aa3d8',0,.062,0)),'R',[.03,-.13,.05]],
bedtray:()=>[G3(R(.42,.02,.28,'wood:#c98f55',0,0,0,.008),Lt([[0,.02],[.07,.02],[.09,.032],[.07,.026],[0,.026]],'cer:#ffffff'),S(.032,'plas:#f5d35e',.01,.036,.01,1,.4,1),C(.028,.07,'cer:#e8a0a8',.14,.02,.05),S(.02,'fab:#d9364f',-.15,.1,-.06),C(.003,.08,'leaf:#4c8a4a',-.15,.02,-.06)),'both',[0,-.2,.42]],
});
Object.assign(MOVE,{
reach:{d:.85,a:(T,t)=>{T.chest[0]=.08;T.head[2]=.1},b2:(T,t)=>{const k=moveEase(t,.4,1);T.spine[0]=-.2*k;T.chest[0]=-.08*k;T.head[0]=.12*k;T.head[1]=.25*k},h:(c,t)=>c.i?t>.5?[[c.me(.11,c.ym(1.22),.28*c.w),'fwd'],[c.me(-.11,c.ym(1.22),.28*c.w),'fwd']]:[]:t<2.4?[[c.me(.24,c.ym(1.24),.42),'in'],[c.me(-.24,c.ym(1.24),.42),'in']]:[]},
offer:{d:.82,a:(T)=>{T.head[2]=.12;T.chest[0]=.06},b2:(T,t)=>{T.head[0]=.08+moveEase(t,.5,1)*.12},h:(c,t)=>c.i?t>1?[,[c.me(-.06,c.hy(1.1),.3),'up']]:[]:[,[c.mid(.42,c.hy(1.14),0),'up']]},
clink:{d:.85,...mvBoth((T,t)=>{T.head[0]=-.06*moveHump(t%4,2,2.5,3.2,3.8)}),h:(c,t,hd)=>{const u=t%4,k=moveHump(u,.2,.6,1.2,1.7);return[,u<1.8?[c.mid(.5-c.sg*(.06+.1*(1-k)),c.hy(1.2)+k*.1,0),'cup']:[hd(-.012,-.085,.155),'cup']]},pr:['glass','glass']},
floorwork:{d:.7,f:[.7,-.7],a:(T,t,r)=>{floorP(T,r);T.head[0]=.25;T.chest[0]=.14},b2:(T,t,r)=>{floorP(T,r);T.head[0]=.4;T.chest[0]=.24;T.head[1]=sin(t*.6)*.1},h:(c,t)=>c.i?[,[c.me(-.06+sin(t*5)*.03,.1,.42*c.q),'down']]:[,[c.me(-.12,.3*c.q,.4*c.q),'point']],pr:[null,'brush'],show:(c,t)=>{const a=c.p,b=c.m,k=.42*c.mq;mvFloat(a,'exbook',()=>G3(rot(B(.15,.008,.2,'#fffaf0',-.078,0,0),0,0,.06),rot(B(.15,.008,.2,'#fffaf0',.078,0,0),0,0,-.06)),b._r.g.position.x+sin(b._f)*k,.02,b._r.g.position.z+cos(b._f)*k,b._f)}},
cuddle:{free:1,a:(T,t,r)=>cuddleP(T,t,r),b2:(T,t,r)=>cuddleP(T,t,r),h:c=>{const s=c.v;return(c.q>=c.mq)===!(c.q===c.mq&&c.i)?s>0?[].fill([c.it(-.14*c.mw*s,c.ym(1.32),-.02),'crown'],1,2):[[c.it(-.14*c.mw*s,c.ym(1.32),-.02),'crown'],undefined]:[]}},
});
/** v = 1: the other one sits to the right (slot 0 is on the left of the sofa, seen from the front) */
function cuddleP(T,t,r){const s=r.mv?.v||1;T.spine[2]=-.1*s;T.chest[2]=-.1*s;T.head[2]=-.28*s;T.head[1]=-.3*s;T.head[0]=.05}
POSE.nestle=(T,t,r)=>{POSE.sleep(T,t,r);const s=r.who?._nest||1;T.root[1]=-1.1*s;T.head[1]=0;T.head[0]=.16;armP(T,s>0?'R':'L',-.75,.05,-.9);armP(T,s>0?'L':'R',-.35,.05,-1.5);T.legL[0]=-.3;T.legR[0]=-.45;T.shinL[0]=.5;T.shinR[0]=.7};LIE.nestle=1;
Object.assign(MOVE,{
tickle:{d:.58,dt:t=>sin(t*5)*.03,a:(T,t)=>{fwdLean(T,.2);T.head[2]=sin(t*4)*.1},b2:(T,t,r)=>{r.free='LR';T.spine[2]=sin(t*9)*.14;T.chest[1]=sin(t*7)*.2;T.head[0]=-.22;T.head[2]=sin(t*8)*.14;armP(T,'L',-.35,-.1+sin(t*9)*.08,-1.9);armP(T,'R',-.35,-.1-sin(t*9)*.08,-1.9);T.legL[0]=-.28*Math.max(0,sin(t*9));T.shinL[0]=.6*Math.max(0,sin(t*9));r.bob=Math.max(0,sin(t*9))*.02},h:(c,t)=>c.i?undefined:[[c.it(-.17*c.mw,c.yi(1.08)+sin(t*17)*.03,.05),'in'],[c.it(.17*c.mw,c.yi(1.08)-sin(t*19)*.03,.05),'in']]},
pillowf:{d:.95,dt:t=>sin(t*2.1)*.12,...mvBoth((T,t,r,c)=>{r.free='LR';const u=(t+c.i*.75)%1.5,k=moveHump(u,.1,.4,.5,.95),hit=moveHump((t+(1-c.i)*.75)%1.5,.5,.62,.7,1.1);armP(T,'R',-1.1-1.7*k+1.1*moveHump(u,.45,.6,.7,1),.3*(1-k),-.6);armP(T,'L',-1.2*hit,.5,-1.1*hit-.2);T.chest[1]=-.35*k+.4*moveHump(u,.45,.6,.7,1);T.spine[0]=.1-.2*hit;T.head[0]=-.1+.2*hit;T.head[2]=.14*hit;T.legL[0]=-.25*k;T.shinL[0]=.3*k;r.bob=.03*k}),pr:['pillow','pillow']},
});
