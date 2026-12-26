/* Doors and windows that are not only another style but another kind: other holes in the wall, leaves that open in
   their own way, and a side that belongs outside. Kept as walls[k].s = kind + number of the colour ('Dstab2'). */
/** t 1 door, 2 window · x more than a plain one costs · join: neighbours of a kind grow together · cols: the first one is on the card */
const OPENS={
  Dglaz:{t:1,n:'Glazed door',x:60,cols:['paint:#f6f2e8','wood:#8a5732','paint:#33383f','paint:#7d9a7a']},
  Dhood:{t:1,n:'Front door with a hood',x:160,cols:['paint:#a63a32','paint:#28486b','paint:#2f5d4a','paint:#d9a441','paint:#2b2d31']},
  Ddoub:{t:1,n:'Double door',x:140,join:2,cols:['paint:#f6f2e8','wood:#7a4a2c','paint:#28486b','paint:#7d9a7a']},
  Dstab:{t:1,n:'Stable door',x:50,cols:['paint:#4f8fb5','wood:#a9743f','paint:#5f7f63','paint:#a63a32']},
  Dslid:{t:1,n:'Sliding glass door',x:220,cols:['metal:#3a3d42','paint:#f6f2e8','wood:#8a5732']},
  Wshop:{t:2,n:'Shop window',x:110,join:9,cols:['paint:#2f5d4a','paint:#28486b','paint:#a63a32','paint:#f6f2e8','paint:#2b2d31']},
  Wtall:{t:2,n:'Window down to the floor',x:130,cols:['paint:#f6f2e8','paint:#33383f','wood:#8a5732']},
  Wrond:{t:2,n:'Round window',x:40,cols:['paint:#f6f2e8','wood:#8a5732','paint:#28486b']},
  Warch:{t:2,n:'Arched window',x:60,cols:['paint:#f6f2e8','wood:#6e4c2e','paint:#33383f']},
  Wshut:{t:2,n:'Window with shutters',x:40,cols:['paint:#4f8fb5','paint:#5f7f63','paint:#a63a32','wood:#8a5732','paint:#d9a441']},
  Wboxd:{t:2,n:'Window with a flower box',x:35,cols:['paint:#c65b4c','paint:#e8b04a','paint:#8661b0','paint:#e89ab0']},
};
const openKind=s=>OPENS[s?.slice(0,-1)],openX=s=>openKind(s)?.x||0;
/** does it grow together with its neighbour at the lower and at the upper end of the edge? join 2: only in pairs */
function openJoin(k){
  const w=L.walls[k],J=openKind(w.s)?.join;if(!J)return[0,0];const[h,x,z]=fenceXZ(k),same=i=>{const q=L.walls[h?wk('h',x+i,z):wk('v',x,z+i)];return!!q&&q.t===w.t&&q.s===w.s};
  if(J>2)return[same(-1),same(1)];let n=0;while(same(-1-n))n++;return n%2?[1,0]:[0,same(1)];
}
/** the holes: like wallSegments, from the lower end of the edge */
buildHook('wallSegments',(g,t,w,k)=>{
  const q=openKind(w?.s)&&w.t===t?w.s.slice(1,-1):0;if(!q)return g(t);const hole=(a,b,y0,y1)=>[...a>0?[[0,a,0,WALLH]]:[],...b<1?[[b,1,0,WALLH]]:[],...y0>0?[[a,b,0,y0]]:[],[a,b,y1,WALLH]],[i,j]=openJoin(k);
  if(q==='doub')return hole(i?0:.06,j?1:.94,0,2.14);if(q==='shop')return hole(i?0:.04,j?1:.96,.42,2.2);return{tall:()=>hole(.1,.9,.05,2.14),rond:()=>hole(.2,.8,1.1,1.7),arch:()=>hole(.14,.86,.72,2.1),shut:()=>hole(.27,.73,.84,2.04)}[q]?.()||g(t);
});
let openModel;
{
  const GOLD='metal:#d9b45a',IRON='metal:#2f3337',WHT='paint:#f6f2e8',pm=f=>[-1,1].map(f),N=(n,f)=>Array.from({length:n},(_,i)=>f(i)),PANE=()=>glass('#d8eef6',.22),sh=shade,both=f=>[1,-1].flatMap(f),at=(m,x,y,z=0)=>{m.position.set(x,y,z);return m};
  /** glazing bars are too thin for a bevel */
  const bar=(w,h,c,x,y,d=.04)=>slim(w,h,d,c,x,y),pane=(w,h,x,y)=>slim(w,h,.01,PANE(),x,y);
  const frame=(c,l,r)=>[!l&&B(.07,2.14,.18,c,-.43,0),!r&&B(.07,2.14,.18,c,.43,0),B((l?.5:.465)+(r?.5:.465),.08,.18,c,((r?.5:.465)-(l?.5:.465))/2,2.1),slim((l?.5:.43)+(r?.5:.43),.02,.16,WOOD,((r?.5:.43)-(l?.5:.43))/2,0)];
  const knob=(x,y=1.03,c=GOLD)=>both(z=>S(.027,c,x,y,z*.054));
  /** a leaf that hangs at x = 0: stiles, a solid lower part and glass above it, with bars */
  const glazed=(w,c,low,vs,hs)=>[bar(.08,2.07,c,.04,.02,.045),bar(.08,2.07,c,w-.04,.02,.045),bar(w,.09,c,w/2,2,.045),bar(w,low,c,w/2,.02,.045),low>.4&&both(z=>slim(w-.2,low-.2,.016,sh(c,.93),w/2,.13,z*.024)),pane(w-.12,1.95-low,w/2,low),...vs.map(x=>bar(.018,1.98-low,c,w*x,low)),...hs.map(y=>bar(w-.14,.018,c,w/2,low+(1.98-low)*y))];
  const planks=(c,y,h)=>[...N(5,i=>slim(.155,h,.042,sh(c,.93+i*3%5*.035),.079+i*.158,y)),...both(z=>[slim(.74,.09,.02,sh(c,.82),.395,y+.06,z*.03),slim(.74,.09,.02,sh(c,.82),.395,y+h-.15,z*.03)]),...pm(a=>slim(.34,.035,.012,IRON,.17,a<0?y+.088:y+h-.122,.044))];
  const LEAF={
    glaz:c=>[...glazed(.79,c,.24,[.5],[.2,.4,.6,.8]),...knob(.735)],
    hood:c=>[B(.79,2.07,.045,c,.395,.02),...both(z=>[[.15,.24],[.46,.62],[1.24,.6]].flatMap(([y,h])=>[.22,.57].map(x=>slim(.27,h,.014,sh(c,1.12),x,y,z*.024)))),...both(z=>slim(.24,.05,.012,GOLD,.395,1.12,z*.03)),rot(put(geo('knock',()=>new THREE.TorusGeometry(.045,.01,5,14)),GOLD,.395,1.92,.036),0),...knob(.735)],
    doub:(c,w)=>[...glazed(w,c,.86,w>.6?[.35,.65]:[.5],[.33,.66]),...knob(w-.05)],
    stabL:c=>planks(c,.02,1.03),stabU:c=>[...planks(c,1.07,1.02),slim(.79,.03,.08,sh(c,.8),.395,1.055)],
    slid:c=>[bar(.05,2.06,c,-.43,.03,.035),bar(.05,2.06,c,.43,.03,.035),bar(.91,.05,c,0,.03,.035),bar(.91,.05,c,0,2.04,.035),pane(.84,1.96,0,.08),...both(z=>slim(.018,.34,.02,STEEL,.41,.9,z*.026))],
  };
  const flowers=(c,cold)=>{let s=5;const r=()=>(s=s*16807%2147483647)/2147483647,o=[];for(let i=0;i<30;i++){const m=put(geo('opleaf',()=>new THREE.OctahedronGeometry(1)),sh(cold?'leaf:#3f6348':'leaf:#5f9a4a',.8+r()*.4),-.4+i/29*.8,.78+r()*.07-(i%4?0:.12),.2+(i%4?(r()-.5)*.12:.1));m.scale.set(.025,.055+r()*.03,.03);m.rotation.set((r()-.5)*1.2,r()*3,(r()-.5)*1.2);o.push(m)}for(let i=0;i<(cold?22:16);i++){const m=put(geo('opflow',()=>new THREE.SphereGeometry(1,6,4)),cold?'paint:#b8332c':i%5?c:WHT,-.39+i/(cold?21:15)*.78,.83+r()*.06,.18+(r()-.5)*.12+.03),q=cold?.013:.032;m.scale.set(q,q*.75,q);o.push(m)}return o};
  /** what stands in the hole; + z is outside. l, r: grown together on that side */
  const FIX={
    glaz:(c,l,r)=>frame(c,l,r),stab:(c,l,r)=>frame(WHT,l,r),doub:(c,l,r)=>frame(c,l,r),slid:(c,l,r)=>[...frame(c,l,r)],
    hood:(c,l,r,out)=>[...frame(WHT,l,r),...out?[R(1.12,.07,.44,WHT,0,2.24,.24,.015),slim(1.02,.05,.36,'paint:#6d7783',0,2.31,.2),...pm(a=>[slim(.06,.36,.05,WHT,a*.47,1.9,.085),at(rot(slim(.05,.42,.05,WHT),.85),a*.47,2.08,.23)]).flat(),slim(.9,.05,.3,'stone:#c9c3b6',0,0,.2)]:[]],
    shop:(c,l,r)=>[B(1,.07,.22,c,0,.36),B(1,.14,.2,c,0,2.12),slim(1,.05,.24,sh(c,.85),0,2.24),bar(1,.04,c,0,1.74,.06),l?bar(.02,1.7,c,-.49,.42,.07):B(.06,1.72,.2,c,-.47,.42),r?bar(.02,1.7,c,.49,.42,.07):B(.06,1.72,.2,c,.47,.42),bar(.018,.36,c,-.17,1.77),bar(.018,.36,c,.17,1.77),pane(.98,1.72,0,.42),slim(l||r?1:.98,.32,.02,c,0,.03,.068),R(.84,.2,.014,sh(c,1.12),0,.09,.08,.006)],
    tall:c=>[B(.05,2.12,.18,c,-.405,.03),B(.05,2.12,.18,c,.405,.03),B(.86,.06,.18,c,0,2.1),B(.86,.05,.2,c,0,.01),bar(.07,2.06,c,0,.05,.05),...[-.2,.2].flatMap(x=>N(4,i=>bar(.36,.018,c,x,.46+i*.41))),pane(.78,2.06,0,.05),slim(.9,.03,.03,IRON,0,.92,.13),slim(.9,.02,.02,IRON,0,.14,.13),...N(10,i=>slim(.013,.8,.013,IRON,-.43+i*.0955,.14,.13)),...pm(a=>[slim(.02,.02,.1,IRON,a*.44,.92,.09),slim(.02,.02,.1,IRON,a*.44,.14,.09)]).flat()],
    rond:c=>{const g=new THREE.Shape();g.absarc(0,0,.445,0,Math.PI*2);const h=new THREE.Path();h.absarc(0,0,.29,0,Math.PI*2);g.holes.push(h);return[put(geo('opring',()=>new THREE.ExtrudeGeometry(g,{depth:.17,bevelEnabled:false,curveSegments:18})),c,0,1.4,-.085),bar(.025,.6,c,0,1.1),bar(.6,.025,c,0,1.388),pane(.6,.6,0,1.1)]},
    arch:c=>[put(geo('oparch',()=>{const g=new THREE.Shape();g.moveTo(.335,1.72);g.absarc(0,1.72,.335,0,Math.PI);g.lineTo(-.4,1.72);g.lineTo(-.4,2.14);g.lineTo(.4,2.14);g.lineTo(.4,1.72);return new THREE.ExtrudeGeometry(g,{depth:.17,bevelEnabled:false,curveSegments:12})}),c,0,0,-.085),...pm(a=>B(.065,1.03,.17,c,a*.3675,.7)),B(.88,.06,.22,c,0,.67),bar(.022,1.36,c,0,.7),bar(.68,.022,c,0,1.2),bar(.68,.03,c,0,1.7),...pm(a=>at(rot(bar(.016,.34,c,0,0),0,0,a*-.8),a*.12,1.84)),pane(.7,1.38,0,.7)],
    shut:c=>[...pm(a=>[B(.05,1.24,.17,WHT,a*.225,.82),slim(.03,1.22,.03,sh(c,.9),a*.272,.83,.078),slim(.03,1.22,.03,sh(c,.9),a*.482,.83,.078),...[.83,1.42,2.02].map(y=>slim(.24,.04,.03,sh(c,.9),a*.377,y,.078)),...N(14,i=>at(rot(slim(.19,.075,.008,c),-.45),a*.377,.9+i*.082,.08)),slim(.012,.08,.012,IRON,a*.5,.98,.095)]).flat(),B(.56,.06,.17,WHT,0,2.02),B(.6,.05,.2,WHT,0,.8),bar(.02,1.2,WHT,0,.84),bar(.42,.018,WHT,0,1.24),bar(.42,.018,WHT,0,1.64),pane(.44,1.2,0,.84)],
    boxd:(c,l,r,out,cold)=>[B(.78,.06,.2,WHT,0,.8),B(.84,.07,.17,WHT,0,2.03),...pm(a=>B(.06,1.24,.17,WHT,a*.38,.83)),bar(.03,1.18,WHT,0,.85),bar(.7,.02,WHT,0,1.6),pane(.72,1.2,0,.84),R(.88,.17,.19,'wood:#8a6240',0,.6,.18,.012),slim(.84,.01,.15,'stone:#3b2a20',0,.765,.18),...pm(a=>slim(.03,.14,.12,IRON,a*.3,.5,.14)),...flowers(c,cold)],
  };
  const make=(q,c,l,r,out)=>{const cold=q==='boxd'&&isWinter();return geoObj(['op',q,c,+!!l,+!!r,+!!out,+cold].join(),()=>FIX[q](c,l,r,out,cold).filter(Boolean))},leaf=(q,c,w)=>geoObj(['opl',q,c,w].join(),()=>LEAF[q](c,w).filter(Boolean));
  /** what is in the wall at k: the fixed part, turned so that its outside is outside, and the leaves with how they move */
  openModel=function(s,k){
    const D=openKind(s);if(!D)return null;const q=s.slice(1,-1),c=D.cols[+s.slice(-1)]||D.cols[0],g=new THREE.Group(),l=[];let turn=0,J=[0,0],out=!k,slide=1;
    if(k){const[h,x,z]=fenceXZ(k),[a,b]=sides(k).map(e=>roomAt(...e));turn=!a!==!b&&!a;out=!a||!b;J=openJoin(k);const flip=!h!==turn;if(q==='slid'){const free=i=>L.walls[h?wk('h',x+i,z):wk('v',x,z+i)]?.t===0;slide=free(1)||!free(-1)?1:-1;if(flip)slide=-slide}if(flip)J.reverse()}
    const fix=new THREE.Group();fix.add(make(q,c,...J,out));if(turn)fix.rotation.y=Math.PI;g.add(fix);if(D.t===2)return{g,l};
    const hang=(m,x,f,sx=1)=>{m.position.x=x;m.scale.x=sx;fix.add(m);l.push([m,f])},swing=(m,x,sx=1)=>hang(m,x,a=>{m.rotation.y=a*sx},sx);
    if(q==='doub'){const[a,b]=J;if(!a&&!b){swing(leaf(q,c,.39),-.395);swing(leaf(q,c,.39),.395,-1)}else if(b)swing(leaf(q,c,.89),-.395);else swing(leaf(q,c,.89),.395,-1)}
    else if(q==='stab'){const lo=leaf('stabL',c),up=leaf('stabU',c);swing(lo,-.395);hang(up,-.395,a=>{up.rotation.y=Math.max(a,k&&out&&G&&hour()>9&&hour()<18&&mildOut()?1.45:0)})}
    else if(q==='slid'){const m=leaf(q,c);m.position.z=.085;hang(m,0,a=>{m.position.x=slide*a*.6});fix.add(geoObj('oprail'+c+slide,()=>[slim(1.86,.05,.05,c,slide*.44,2.12,.09),slim(1.86,.02,.03,sh(c,.8),slide*.44,.005,.085)]))}
    else swing(leaf(q,c),-.395);return{g,l};
  };
}
/** puts one of them into the wall that is being drawn. True if it was one */
function openPlace(w,k,low,place){
  if(!openKind(w.s)||openKind(w.s).t!==w.t)return false;if(low)return true;const m=openModel(w.s,k);place(m.g);if(w.t===1){const[h,x,z]=fenceXZ(k);for(const[,f]of m.l)f(0);doorLeaves.push({x:h?x+.5:x,z:h?z:z+.5,a:0,go:a=>{for(const[,f]of m.l)f(a)}})}return true;
}
/** the colours of the kind in the hand */
buildHook('drawToolbar',g=>{g();const D=mode==='build'&&tool&&(tool.k==='door'||tool.k==='window')&&openKind(tool.s);if(!D)return;const t=$('#tbar'),d=t.lastChild;t.append(buildColours(D.cols,+tool.s.slice(-1),i=>{tool.s=tool.s.slice(0,-1)+i;drawCatalog()}));if(d)t.append(d)});
