/* Roofs and house fronts.
   L.roof = { s: shape, c: covering, p: pitch 0–2, r: 1 turned, d: 1 dormers }. Without it a house has the plain hip roof it always had.
   A house is taken apart into rectangles; each gets a roof of its own, and where they meet they grow into each other. */
function inkBox(x,c,...r){x.fillStyle=c;x.fillRect(...r)}
/** name, price per tile, pattern, two colours, roughness */
const ROOFS={
  brown:['Brown shingles',2,'shingle','#8a5a4a','#6f4a42'],coal:['Dark shingles',2,'shingle','#565c66','#434851'],moss:['Green shingles',3,'shingle','#5f7257','#4d5f49'],
  clay:['Clay tiles',5,'pantile','#c4633d','#a94e30'],black:['Glazed black tiles',7,'pantile','#3a3f47','#2b2f36'],slate:['Slate',8,'slate','#6d7783','#565f6b'],shake:['Wooden shakes',6,'shake','#a08a72','#7d6b59'],
  thatch:['Thatch',10,'thatch','#c2a468','#94784a'],tin:['Red metal',5,'seam','#a5443a','#8e382f'],zinc:['Zinc',6,'seam','#a9b2b8','#959fa6'],copper:['Old copper',14,'seam','#6fae9b','#5b9886'],sedum:['Grass roof',9,'sedum','#7f9a4c','#5f7f3e'],
};
const ROOFSHAPES={hip:'Hip roof',gable:'Gable roof',halfhip:'Half-hipped roof',mansard:'Mansard roof',shed:'Shed roof',mixed:'Hip and gables',flat:'Flat with a parapet'};
const PITCH=[.4,.62,.95];
const roofHex=(c,f)=>shade(c,f).split(':').pop();
/** n joints in one repeat: where they get finer than a few pixels the relief goes flat and the gloss dull, otherwise they glitter and run into stripes */
function roofCalm(m,n){
  const f=m.onBeforeCompile,k=m.customProgramCacheKey,far=`smoothstep(.07,.34,max(fwidth(vUv).x,fwidth(vUv).y)*${n}.)`;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <bumpmap_pars_fragment>',THREE.ShaderChunk.bumpmap_pars_fragment.replace('uniform float bumpScale;',`uniform float bumpScale;\nfloat bumpFar(){return bumpScale*(1.-${far});}`).replace(/bumpScale \* texture2D/g,'bumpFar() * texture2D')).replace('float kH=0.',`roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.78),${far}); float kH=0.`)};
  m.customProgramCacheKey=()=>'calm'+n+k.call(m);return m;
}
/** a covering: one repeat is 1.6 m */
function roofMat(id){
  const[,,kind,a,b]=ROOFS[id]||ROOFS.brown;if(id==='brown')return shingleMat;if(texMat['r'+id])return texMat['r'+id];if(kind==='shingle')return texMat['r'+id]=shingles(a,b);
  const m=texMat['r'+id]=pbr(512,512,(x,hx,w)=>{
    let s=11;const r=()=>(s=s*16807%2147483647)/2147483647,box=(X,Y,W,H,c,g)=>{inkBox(x,c,X,Y,W,H);inkBox(hx,`rgb(${g},${g},${g})`,X,Y,W,H);if(X+W>w){inkBox(x,c,X-w,Y,W,H);hx.fillRect(X-w,Y,W,H)}};inkBox(x,a,0,0,w,w);
    if(kind==='pantile')for(let j=0;j<6;j++)for(let i=0;i<8;i++){const X=i*64,Y=j*w/6,H=w/6,c=r()<.3?b:a,f=.86+r()*.24;for(let k=0;k<64;k+=4){const q=Math.sin((k+2)/64*Math.PI),g=60+q*180|0;inkBox(x,roofHex(c,f*(.62+q*.42)),X+k,Y,4,H+1);inkBox(hx,`rgb(${g},${g},${g})`,X+k,Y,4,H)}inkBox(x,'rgba(0,0,0,.42)',X,Y,64,7);inkBox(x,'rgba(255,255,255,.1)',X,Y+H-9,64,8);inkBox(hx,'rgba(0,0,0,.7)',X,Y,64,8)}
    if(kind==='slate'||kind==='shake'){const n=kind==='slate'?9:6,H=w/n;for(let j=0;j<n;j++){box(0,j*H,w,H,roofHex(b,.6),20);for(let X=j*37%60;X<w+(j*37%60);){const W=kind==='slate'?52+r()*22:26+r()*44,e=r()*(kind==='slate'?3:12);box(X,j*H+4+e,Math.min(W,w+j*37%60-X)-3,H-4-e,roofHex(r()<.35?b:a,.8+r()*.34),150+r()*100|0);X+=W}}if(kind==='shake')for(let i=0;i<500;i++){inkBox(x,'rgba(50,35,20,.13)',r()*w,r()*w,2,40)}}
    if(kind==='thatch'){for(let i=0;i<9000;i++){const X=r()*w,Y=r()*w,g=90+r()*165|0;inkBox(x,roofHex(r()<.4?b:a,.7+r()*.55),X,Y,2.5,46);inkBox(hx,`rgb(${g},${g},${g})`,X,Y,2.5,46)}for(const Y of[0,256]){inkBox(x,'rgba(40,25,5,.4)',0,Y,w,10);inkBox(hx,'#111',0,Y,w,12)}}
    if(kind==='seam'){speck(x,w,w,160,'rgba(0,0,0,.025)',30,200);if(id==='copper')speck(x,w,w,260,'rgba(110,80,50,.1)',7,90);for(let i=0;i<4;i++){inkBox(x,roofHex(b,.75),i*128,0,5,w);inkBox(x,roofHex(a,1.25),i*128+5,0,6,w);inkBox(hx,'#777',i*128+14,0,114,w)}}
    if(kind==='sedum'){for(let i=0;i<15000;i++){const g=60+r()*195|0,d=3+r()*8;inkBox(x,roofHex(r()<.5?b:r()<.06?'#b8743f':a,.62+r()*.7),r()*w,r()*w,d,d);inkBox(hx,`rgb(${g},${g},${g})`,r()*w,r()*w,d,d)}for(let i=0;i<260;i++){inkBox(x,['#f3e27a','#f4f0e4','#d98aa8'][i%3],r()*w,r()*w,6,6)}}
  },{seam:.38,pantile:id==='black'?.36:.8,slate:.62}[kind]||.95,{pantile:.06,thatch:.06,sedum:.07,seam:.02}[kind]||.03);return {pantile:1,slate:1,shake:1}[kind]?roofCalm(m,8):m;
}
/** the largest rectangles that cover the house together: [x0, z0, x1, z1], the first one is the main part */
function roofRects(inside){
  const all=new Map(),up=new Array(LW).fill(0);for(let z=0;z<LD;z++){for(let x=0;x<LW;x++)up[x]=inside(x,z)?up[x]+1:0;for(let x=0;x<LW;x++)if(up[x]){let a=x,b=x;while(a>0&&up[a-1]>=up[x])a--;while(b<LW-1&&up[b+1]>=up[x])b++;if(z===LD-1||!Array.from({length:b-a+1},(_,i)=>inside(a+i,z+1)).every(Boolean))all.set([a,z-up[x]+1,b+1,z+1].join(),[a,z-up[x]+1,b+1,z+1])}}
  const done=new Uint8Array(LW*LD),out=[],l=[...all.values()],area=r=>(r[2]-r[0])*(r[3]-r[1]);while(out.length<14){let best=null,bs=0;for(const r of l){let n=0;for(let z=r[1];z<r[3];z++)for(let x=r[0];x<r[2];x++)if(!done[z*LW+x])n++;const s=n+area(r)*.001;if(n&&s>bs){bs=s;best=r}}if(!best)break;out.push(best);for(let z=best[1];z<best[3];z++)for(let x=best[0];x<best[2];x++)done[z*LW+x]=1}return out;
}
const roofAt=(P,x,z)=>{let h=1e9;for(const p of P)h=Math.min(h,p[0]*x+p[1]*z+p[2]);return h};
/** cuts a polygon off where f gets negative */
const roofCut=(l,f)=>{const o=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length],u=f(a),v=f(b);if(u>=0)o.push(a);if((u>0&&v<0)||(u<0&&v>0)){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return o};
/** where the slopes change along a line: a list of points from a to b */
const roofBreaks=(P,a,b)=>{const t=[0,1],at=(p,s)=>p[0]*(a[0]+(b[0]-a[0])*s)+p[1]*(a[1]+(b[1]-a[1])*s)+p[2];for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){const u=at(P[i],0)-at(P[j],0),v=at(P[i],1)-at(P[j],1);if(u*v<0)t.push(u/(u-v))}return t.sort((p,q)=>p-q).map(s=>[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s])};
/** a quad that faces n, whichever way round its corners come */
const roofQuad=(Z,M,a,b,c,d,n,uv=[0,0,1,0,1,1,0,1])=>{let cr=0;for(const[p,q]of[[a,b],[b,c],[c,d],[d,a]])cr+=(p[1]-q[1])*(p[2]+q[2])*n[0]+(p[2]-q[2])*(p[0]+q[0])*n[1]+(p[0]-q[0])*(p[1]+q[1])*n[2];cr>0?Z.quad(M,a,b,c,d,n,uv):Z.quad(M,d,c,b,a,n,[uv[6],uv[7],uv[4],uv[5],uv[2],uv[3],uv[0],uv[1]])};
const roofFront=(n,l)=>{const c={};for(const[k,i]of l){const w=L.walls[k];if(w)c[w[i]]=(c[w[i]]||0)+1}return Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||'siding'};
/** one part of the roof. side: [west, east, north, south], 0 free, 1 next to a deck, 2 leans on a wall */
function roofPart(Z,r,R,main,base,M,side,n,dorm){
  const[x0,z0,x1,z1]=r,w=x1-x0,d=z1-z0,lean=side.some(s=>s===2),s0=lean?'hip':R.s==='mixed'?main?'hip':'gable':R.s;let k=PITCH[R.p??1];const P=[],real=M!==shadowOnly;
  const W=(s,o=0)=>P.push([s,0,o-s*x0]),E=(s,o=0)=>P.push([-s,0,o+s*x1]),N=(s,o=0)=>P.push([0,s,o-s*z0]),S2=(s,o=0)=>P.push([0,-s,o+s*z1]);let alongX=w>=d;if(main&&R.r&&!lean)alongX=!alongX;
  if(lean){const f=[side[0]<2,side[1]<2,side[2]<2,side[3]<2],run=Math.max(f[0]&&f[1]?w/2:f[0]||f[1]?w:0,0),run2=f[2]&&f[3]?d/2:f[2]||f[3]?d:0;k=Math.min(k,.82/(Math.min(run||99,run2||99)||1));if(f[0])W(k);if(f[1])E(k);if(f[2])N(k);if(f[3])S2(k);if(!P.length)P.push([0,0,.1])}
  else if(s0==='shed'){k*=.45;if(R.r)W(k);else S2(k)}else if(s0==='mansard'){for(const f of[W,E,N,S2]){f(k*3.4);f(.3,k*2.3)}}
  else{const top=(alongX?d:w)/2*k,both=s0==='hip';if(alongX||both){N(k);S2(k)}if(!alongX||both){W(k);E(k)}if(s0==='halfhip'){if(alongX){W(k*1.25,top*.5);E(k*1.25,top*.5)}else{N(k*1.25,top*.5);S2(k*1.25,top*.5)}}}
  base+=Math.max(0,Math.max(...P.map(p=>Math.hypot(p[0],p[1])))*WT*.6-.035);const e=.42,g2=.3,slopes=[0,1,2,3].map(i=>P.some(p=>i<2?Math.sign(p[0])===(i?-1:1):Math.sign(p[1])===(i===3?-1:1))),ov=side.map((s,i)=>s?0:s0==='mansard'?.16:slopes[i]?e:g2),box=[[x0-ov[0],z0-ov[2]],[x1+ov[1],z0-ov[2]],[x1+ov[1],z1+ov[3]],[x0-ov[0],z1+ov[3]]],H=(x,z)=>base+roofAt(P,x,z);
  const face=(l,p,y,up)=>{const len=Math.hypot(p[0],p[1])||1,nn=[-p[0],1,-p[1]].map(v=>v/Math.hypot(len===1&&!p[0]&&!p[1]?0:len,1)*(up?1:-1)),u=v=>p[0]||p[1]?(-p[1]*v[0]+p[0]*v[1])/len/1.6:v[0]/1.6,V2=v=>p[0]||p[1]?(p[0]*v[0]+p[1]*v[1])/len*Math.hypot(1,len)/1.6:v[1]/1.6,Q2=l.map(v=>[v[0],base+p[0]*v[0]+p[1]*v[1]+p[2]+y,v[1]]);for(let i=1;i<l.length-1;i+=2){const a=0,b=i,c=i+1,q=Math.min(i+2,l.length-1),o=up?[a,q,c,b]:[a,b,c,q];Z.quad(up||!real?M:slabMat,...o.map(j=>Q2[j]),nn,o.flatMap(j=>[u(l[j]),V2(l[j])]))}};
  P.forEach((p,i)=>{let l=box;P.forEach((q,j)=>{if(i!==j)l=roofCut(l,v=>(q[0]-p[0])*v[0]+(q[1]-p[1])*v[1]+q[2]-p[2]+(j>i?0:-1e-6))});if(l.length>2){face(l,p,0,1);face(l,p,-.13,0)}});
  const nrm=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]],sd=[2,1,3,0];box.forEach((a,i)=>{if(side[sd[i]]===2)return;const l=roofBreaks(P,a,box[(i+1)%4]);for(let j=0;j<l.length-1;j++){const[p,q]=[l[j],l[j+1]],y=H(...p),y2=H(...q);roofQuad(Z,real?slabMat:M,[q[0],y2-.15,q[1]],[p[0],y-.15,p[1]],[p[0],y+.005,p[1]],[q[0],y2+.005,q[1]],nrm[i])}});
  // gables: the wall goes on up to the roof
  const c=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],oz=n*STOREY;c.forEach((a,i)=>{const s=sd[i];if(side[s]===2)return;const b=c[(i+1)%4],l=roofBreaks(P,a,b);if(!l.some(v=>roofAt(P,...v)>.02))return;const cells=[];if(i%2)for(let z=z0;z<z1;z++)dorm?.rm?.(i===1?x1:x0-1,z)||cells.push([wk('v',i===1?x1:x0,z+oz),i===1?'b':'a']);else for(let x=x0;x<x1;x++)dorm?.rm?.(x,i?z1:z0-1)||cells.push([wk('h',x,(i?z1:z0)+oz),i?'b':'a']);
    const m=real?paperMat(roofFront(n,cells.length?cells:dorm?.round?.()||[])):M,t=WT/2,d1=[Math.sign(b[0]-a[0])*t,Math.sign(b[1]-a[1])*t],o=[nrm[i][0]*t,nrm[i][2]*t],y0=WALLH-.01;for(let j=0;j<l.length-1;j++){const p=l[j],q=l[j+1],y=Math.max(y0,H(...p)-.1),y2=Math.max(y0,H(...q)-.1),u=v=>i%2?v[1]:v[0],pt=(v,h)=>[v[0]+o[0],h,v[1]+o[1]],In=(v,h)=>[v[0]-o[0],h,v[1]-o[1]];{const p1=j?p:[p[0]-d1[0],p[1]-d1[1]],q1=j<l.length-2?q:[q[0]+d1[0],q[1]+d1[1]];roofQuad(Z,m,pt(q1,y0),pt(p1,y0),pt(p1,y),pt(q1,y2),nrm[i],[u(q1),y0/WALLH,u(p1),y0/WALLH,u(p1),y/WALLH,u(q1),y2/WALLH])}if(real)roofQuad(Z,plainMat,In(p,y0),In(q,y0),In(q,y2),In(p,y),nrm[i].map(v=>-v))}});
  // dormers on the long sides, once all parts are there: none where another part of the roof would swallow it
  if(dorm&&!dorm.hs)Object.assign(dorm,{hs:[],busy:[],then:{push:f=>f()}});dorm?.hs.push([r,H]);if(!R.d||s0==='shed'||lean||!dorm)return;dorm.then.push(()=>{for(const i of[3,2,1,0]){if(!slopes[i]||side[i]||(s0==='hip'&&!main&&Math.min(w,d)<4))continue;const hz=i>1,len=hz?w:d,dep=hz?d:w;if(len<4.5||(s0!=='mansard'&&hz!==alongX)||roofAt(P,(x0+x1)/2,(z0+z1)/2)<1.75)continue;const cnt=Math.min(4,Math.max(1,Math.floor((len-(slopes[hz?0:2]?2.6:1.2))/2.5))),off=s0==='mansard'?.22:.8;
    for(let j=0;j<cnt;j++){const u=(hz?x0:z0)+len/2+(j-(cnt-1)/2)*2.5,at=q=>hz?[u,i===3?z1-q:z0+q]:[i===1?x1-q:x0+q,u],f=at(off),out=at(-.6);if(dorm(...out))continue;const y=H(...f),top=y+1.12;if([[0,0],[0,-.5],[.6,0],[-.6,0],[.6,.6],[-.6,.6]].some(([a,b])=>{const v=at(off+b),X=v[0]+(hz?a:0),W2=v[1]+(hz?0:a);return dorm.hs.some(([q,h])=>q!==r&&X>q[0]-.3&&X<q[2]+.3&&W2>q[1]-.3&&W2<q[3]+.3&&h(X,W2)>Math.max(y,H(X,W2))+.2)})||dorm.busy.some(b=>Math.hypot(b[0]-f[0],b[1]-f[1])<1.65))continue;dorm.busy.push(f);let q=off;while(q<dep/2&&H(...at(q))<top+.3)q+=.1;if(H(...at(q))<top)continue;roofDormer(Z,f,y,q-off,i,M,real,dorm.g,H(...at(off-.001))-.3)}}});
}
/** a small house in the roof: front, cheeks, its own little gable, a window */
function roofDormer(Z,[cx,cz],y,deep,i,M,real,g,low){
  const f=[[-1,0],[1,0],[0,-1],[0,1]][i],s=[f[1],-f[0]],w=.62,h=1.12,ap=.42,p=(a,b,c)=>[cx+s[0]*a-f[0]*c,b,cz+s[1]*a-f[1]*c],m=real?plainMat:M,nf=[f[0],0,f[1]],quad=(...a)=>roofQuad(Z,...a);
  quad(m,p(-w,low,0),p(w,low,0),p(w,y+h,0),p(-w,y+h,0),nf);quad(m,p(-w,y+h,0),p(w,y+h,0),p(0,y+h+ap,0),p(0,y+h+ap,0),nf);for(const a of[-1,1]){quad(m,p(a*w,low,0),p(a*w,low,deep),p(a*w,y+h,deep),p(a*w,y+h,0),[s[0]*a,0,s[1]*a]);const o=.16,l=Math.hypot(w,ap),n=[s[0]*a*ap/l,w/l,s[1]*a*ap/l],b=[p(a*(w+o),y+h-o*ap/w,-.2),p(a*(w+o),y+h-o*ap/w,deep+.5),p(0,y+h+ap,deep+.5),p(0,y+h+ap,-.2)],v=(l+.2)/1.6,uv=[0,0,(deep+.7)/1.6,0,(deep+.7)/1.6,v,0,v];quad(M,...b,n,uv);quad(real?slabMat:M,...b.map(k=>[k[0],k[1]-.07,k[2]]),n.map(k=>-k));quad(real?slabMat:M,b[0],b[3],[b[3][0],b[3][1]-.08,b[3][2]],[b[0][0],b[0][1]-.08,b[0][2]],nf)}
  if(real){const m2=geoObj('dormwin',()=>[B(.8,.06,.1,CREAM,0,.1,.03),B(.06,.94,.07,CREAM,-.37,.12,.02),B(.06,.94,.07,CREAM,.37,.12,.02),B(.8,.06,.08,CREAM,0,1.02,.02),B(.03,.9,.04,CREAM,0,.13,.03),B(.7,.03,.04,CREAM,0,.58,.03),B(.7,.9,.012,'LAMP#6f7f8a',0,.13,.01)]);m2.position.set(cx+f[0]*.005,y,cz+f[1]*.005);m2.rotation.y=[-Math.PI/2,Math.PI/2,Math.PI,0][i];m2.traverse(q=>q.userData.own=false);g.add(m2)}
}
/** a flat roof: a lid, and a low wall around it wherever nothing is higher */
function roofFlat(Z,inside,over,R,base,M,n){
  const real=M!==shadowOnly,oz=n*STOREY,y=base+.02,h=.42;for(let z=0;z<LD;z++)for(let x=0;x<LW;x++){if(!inside(x,z))continue;Z.quad(M,[x,y,z+1],[x+1,y,z+1],[x+1,y,z],[x,y,z],[0,1,0],[x/1.6,-(z+1)/1.6,(x+1)/1.6,-(z+1)/1.6,(x+1)/1.6,-z/1.6,x/1.6,-z/1.6]);if(real)Z.quad(slabMat,[x,y-.05,z],[x+1,y-.05,z],[x+1,y-.05,z+1],[x,y-.05,z+1],[0,-1,0],[0,0,0,0,0,0,0,0]); // its underside throws the shadow
    for(const[dx,dz,i]of[[-1,0,'a'],[1,0,'b'],[0,-1,'a'],[0,1,'b']]){if(inside(x+dx,z+dz)||over(x+dx,z+dz))continue;const k=edgeTo(x,z+oz,dx,dz),m=real?paperMat((roofLot||L).walls[k]?.[i]||'siding'):M,t=.09,X=dx>0?x+1:x,W=dz>0?z+1:z,e=q=>inside(x+(dx?0:q),z+(dx?q:0))&&!inside(x+dx+(dx?0:q),z+dz+(dx?q:0))?0:t,a=[WALLH-.02,base+h],v=[a[0]/WALLH,a[1]/WALLH];
      const A=dx?[X,z-e(-1),z+1+e(1)]:[W,x-e(-1),x+1+e(1)],s=dx||dz,pt=(u,yy,o)=>dx?[X+o*t*s,yy,u]:[u,yy,W+o*t*s],nn=[dx,0,dz],q=(...a)=>roofQuad(Z,...a);
      for(const o of[1,-1])q(m,pt(A[1],a[0],o),pt(A[2],a[0],o),pt(A[2],a[1],o),pt(A[1],a[1],o),nn.map(c=>c*o),[A[1],v[0],A[2],v[0],A[2],v[1],A[1],v[1]]);q(m,pt(A[1],a[0],-1),pt(A[2],a[0],-1),pt(A[2],a[0],1),pt(A[1],a[0],1),[0,-1,0],[0,0,0,0,0,0,0,0]);const c=real?slabMat:M,u=.13;if(dx)boxQ(Z,c,X-u,a[1],A[1]-.03,X+u,a[1]+.06,A[2]+.03);else boxQ(Z,c,A[1]-.03,a[1],W-u,A[2]+.03,a[1]+.06,W+u)}}
}
/** chimneys grow out of the roof above every fireplace */
let chimneys=[];
function roofChimneys(n,g,M){
  const real=M!==shadowOnly;for(const o of L.objs){if(!isA(o,'fireplace')||lvl(o.z)>n)continue;const f=dirOf(o.r),[cx,cz0]=center(o),cz=cz0-lvl(o.z)*STOREY,x=cx-f[0]*.1,z=cz-f[1]*.1,X=Math.floor(x),W=Math.floor(z);let top=lvl(o.z);while(top<NLV-1&&decked(X,W+(top+1)*STOREY))top++;if(top!==n||!roomAt(X,W+n*STOREY))continue;
    ray.set(new THREE.Vector3(x,30,z),new THREE.Vector3(0,-1,0));g.updateMatrixWorld(true);const oy=n*FLOORH,hit=ray.intersectObjects(g.children.filter(m=>m.isMesh),false)[0],y=hit?hit.point.y-oy:WALLH,col='brick:'+bare(OBJ[o.type].cols[o.c||0]||'#b06b4f'),h=y+.95,m=geoObj('chim'+col+Math.round(h*10),()=>[slim(.62,h-WALLH+.1,.5,col,0,WALLH-.1),slim(.76,.09,.64,'stone:#cfc6b4',0,h-.02),C(.1,.24,'paint:#b5583a',-.14,h+.07,0),C(.1,.24,'paint:#b5583a',.14,h+.07,0)]);
    m.position.set(x,0,n*STOREY+z);m.rotation.y=f[0]?Math.PI/2:0;m.traverse(q=>{q.userData.own=false;if(!real&&q.isMesh)q.material=shadowOnly});if(real)chimneys.push({x,y:h+.35+oy-0,z:z+n*STOREY,n,o:o.id});g.add(m)}
}
/** the little houses on the town tray: their own roof, and water, sand, flowers and fences around them */
let roofLot=null;buildHook('miniLot',(g,l,...a)=>{
  const own=[],floor=l.floor.map((f,i)=>i<STOREY*LW&&(GROUNDS[f]||POOLS[f])?(own.push([i,f]),null):f);roofLot=l;let m;try{m=g({...l,floor},...a)}finally{roofLot=null}const Z=new Quads(),col=(c,o)=>tm('b'+c,()=>stdMat({color:c,roughness:.9,...o}));
  for(const[i,f]of own)quadF(Z,POOLS[f]?col('#4fb0cd',{roughness:.15}):f==='flowers'?col('#b5626f'):col(GROUNDS[f][3]),i%LW,i/LW|0);
  for(const k in l.fence||{}){const F=FENCES[l.fence[k].k],[h,x,vz]=fenceXZ(k),z=wzOf(vz),y=wyOf(vz),c=F.cols[l.fence[k].c||0];if(l.fence[k].g)continue;boxQ(Z,col(bare(c)),h?x:x-.06,y,h?z-.06:z,h?x+1:x+.06,y+F.h*.8,h?z+.06:z+1)}
  const q=new THREE.Group();Z.build(q);q.children.forEach(c=>c.castShadow=true);m.add(q);return m;
});
buildHook('rebuildRoof',g=>{chimneys=[];g()});
buildHook('roofOver',(g,room,deck,n,slope,base,M,G2)=>{
  if(roofLot&&!roofLot.roof)return g(room,deck,n,slope,base,M,G2);const R=(roofLot||L).roof||{},oz=n*STOREY,s=ROOFSHAPES[R.s]?R.s:'hip',real=M!==shadowOnly,mat=real?roofMat(R.c||'brown'):M;if(s==='hip'&&!R.d)g(room,deck,n,PITCH[R.p??1],base+(R.p===2?.03:0),mat,G2);
  else{const over=n<NLV-1?(x,z)=>inLot(x,z)&&deck(x,z+oz+STOREY):()=>false,inside=(x,z)=>x>=0&&z>=0&&x<LW&&z<LD&&room(x,z+oz)>0&&!over(x,z),Z=new Quads(),box=new THREE.Group();box.position.z=oz;let any=0;for(let i=0;i<LW*LD&&!any;i++)any=inside(i%LW,i/LW|0);if(any){
    if(s==='flat')roofFlat(Z,inside,over,R,base,M===shadowOnly?M:R.c?mat:roofMat('coal'),n);
    else{const rm=(x,z)=>x>=0&&z>=0&&x<LW&&z<LD&&room(x,z+oz)>0,round=()=>{const l=[];for(let z=0;z<LD;z++)for(let x=0;x<LW;x++)if(rm(x,z))for(const[k,X,Z2,q]of[['h',x,z-1,'a'],['h',x,z+1,'b'],['v',x-1,z,'a'],['v',x+1,z,'b']])if(!rm(X,Z2))l.push([wk(k,Math.max(x,k==='v'?X:0),Math.max(z,k==='h'?Z2:0)+oz),q]);return l},hs=[],then=[],busy=roofLot?[]:L.objs.filter(o=>isA(o,'fireplace')).map(o=>{const c=center(o);return[c[0],wzOf(c[1])]});roofRects(inside).forEach((r,j)=>{const sd=[0,0,0,0];for(let i=0;i<4;i++){const l=[];if(i<2)for(let z=r[1];z<r[3];z++)l.push([i?r[2]:r[0]-1,z]);else for(let x=r[0];x<r[2];x++)l.push([x,i===3?r[3]:r[1]-1]);const c=l.map(([x,z])=>over(x,z)?room(x,z+oz+STOREY)?2:1:0),k=c.filter(v=>v===2).length;sd[i]=k>l.length*.34?2:c.some(Boolean)?1:0}const dm=(x,z)=>inside(Math.floor(x),Math.floor(z));Object.assign(dm,{g:box,hs,then,busy,rm,round});roofPart(Z,r,{...R,s},!j,base,mat,sd,n,dm)});then.forEach(f=>f())}
    Z.build(box,true);[...box.children].forEach(m=>{m.position.z+=oz;G2.add(m)})}}
  if(!roofLot)roofChimneys(n,G2,M);
});
/** the fire is lit when it is cold or evening and somebody is at home; one sees it above the roof */
let smokeIn=0;buildHook('syncView',(g,dt,t)=>{g(dt,t);if(!chimneys.length||!speed||!G||(smokeIn-=dt*Math.min(3,speed))>0)return;smokeIn=.32;if(!isWinter()&&hour()>9&&hour()<18||!(G.out||present().length))return;for(const c of chimneys)burst(c.x,c.y-c.n*FLOORH,c.z,1,['#c9c6c0','#b5b2ad','#dcd9d4'],{v:.12,up:.75,g:-.12,size:rnd(.16,.3),life:rnd(1.6,2.6),w:.4})});
