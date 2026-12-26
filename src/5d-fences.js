/* Fences, hedges, low walls and railings with their gates; garage doors;
   columns, arches, awnings and a pergola.
   L.fence = { edge: { k: kind, c: colour, g: 1 for a gate } }. An edge is written like a wall ('h3,4'). */
/** is there a fence here that nobody can pass? */
const fenceShut=k=>{const f=L.fence[k];return!!f&&!f.g};
/** a plain box for things that come in hundreds; y is the bottom */
const slim=(w,h,d,c,x=0,y=0,z=0)=>{const m=put(geo('slim',()=>new THREE.BoxGeometry(1,1,1)),c,x,y+h/2,z);m.scale.set(w,h,d);return m};
const slimTip=(w,h,c,x,y,z=0)=>{const m=put(geo('slimtip',()=>new THREE.ConeGeometry(.7072,1,4).rotateY(Math.PI/4)),c,x,y+h/2,z);m.scale.set(w,h,w);return m};
const fenceRow=(n,f)=>Array.from({length:n},(_,i)=>f(-.5+(i+.5)/n,i));
const fenceStones=(h,a,b)=>{const l=[slim(1,h-.04,.2,'stone:'+b,0,0,0)];let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let y=0;y<h-.06;y+=.16)for(let x=-.5;x<.49;){const w=Math.min(.5-x,.14+r()*.18);l.push(slim(w-.014,.148,.235+r()*.05,shade('stone:'+a,.82+r()*.34),x+w/2,y,0));x+=w}return l};
/** n name, p price of a piece, h height, cols, p1(c): one metre along x, post(c): at the ends, gate(c): a leaf that hangs at x = 0 */
const FENCES={
  picket:{n:'Picket fence',p:14,h:.95,cols:['paint:#f6f2e8','paint:#7fa8b8','wood:#a97c50'],p1:c=>[slim(1,.05,.025,c,0,.24,-.02),slim(1,.05,.025,c,0,.64,-.02),...fenceRow(8,x=>[slim(.075,.76,.02,c,x,.06,0),slimTip(.075,.07,c,x,.82)]).flat()],post:c=>[slim(.08,.92,.08,c),slim(.11,.03,.11,c,0,.92)],d:'The classic. Keeps in the children and the neighbours’ opinion out, or was it the other way round.'},
  ranch:{n:'Ranch fence',p:11,h:1.05,cols:['wood:#8a6240','paint:#f6f2e8','wood:#5b4433'],p1:c=>[.28,.6,.92].map(y=>slim(1,.13,.035,c,0,y-.06,0)),post:c=>[slim(.12,1.08,.12,c)],d:'Three boards and a lot of horizon.'},
  boards:{n:'Privacy fence',p:22,h:1.75,cols:['wood:#a97c50','wood:#6f5a48','paint:#5f7a78'],p1:c=>[slim(1,.06,.04,c,0,.3,-.03),slim(1,.06,.04,c,0,1.4,-.03),...fenceRow(7,(x,i)=>slim(.136,1.68,.022,shade(c,.92+(i*5%7)*.03),x,.05,0)),slim(1,.035,.1,c,0,1.73,0)],post:c=>[slim(.1,1.8,.1,c)],d:'What the neighbours cannot see they have to imagine. That is worse.'},
  bamboo:{n:'Bamboo screen',p:19,h:1.6,cols:['wood:#cdb06a','wood:#8f9a55'],p1:c=>[...fenceRow(16,(x,i)=>{const m=put(geo('bamb',()=>new THREE.CylinderGeometry(.5,.5,1,7)),shade(c,.84+(i*7%5)*.07),x,.78+(i*3%4)*.012,0);m.scale.set(.056,1.56,.056);return m}),slim(1,.035,.075,'wood:#7a5a34',0,.4,0),slim(1,.035,.075,'wood:#7a5a34',0,1.2,0)],post:c=>[slim(.08,1.62,.08,'wood:#7a5a34')],d:'Rustles in the wind and makes every phone call sound like a holiday.'},
  iron:{n:'Iron railings',p:34,h:1.25,cols:['metal:#2b2f33','metal:#3f5a4c','metal:#d9d4c8'],p1:c=>[slim(1,.035,.035,c,0,.14),slim(1,.035,.035,c,0,1.02),...fenceRow(8,x=>[slim(.018,1.1,.018,c,x,.06),slimTip(.05,.1,c,x,1.15)]).flat(),...fenceRow(4,x=>put(geo('fring',()=>new THREE.TorusGeometry(.055,.008,6,14)),c,x,.94,0))],post:c=>[slim(.055,1.3,.055,c),S(.045,c,0,1.33,0)],d:'Looks as if there were a very old family living here, with very old debts.'},
  wire:{n:'Wire fence',p:7,h:1,cols:['metal:#9aa1a6','metal:#4f7a55'],p1:c=>[...[.08,.3,.52,.74,.95].map(y=>slim(1,.009,.009,c,0,y)),...fenceRow(9,x=>slim(.006,.9,.006,c,x,.06))],post:c=>[slim(.045,1.05,.045,c)],d:'Cheap, honest and slightly in love with footballs.'},
  rope:{n:'Posts and rope',p:9,h:.75,open:1,cols:['wood:#8a6240','paint:#f6f2e8'],p1:()=>[put(geo('frope',()=>new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.5,.62,0),new THREE.Vector3(0,.38,0),new THREE.Vector3(.5,.62,0)),12,.017,6)),'fab:#d8c7a2',0,0,0)],post:c=>[slim(.09,.74,.09,c),S(.06,c,0,.77,0)],d:'More of a suggestion than a fence.'},
  hedgerow:{n:'Garden hedge',p:16,h:1.1,cols:['leaf:#4f8a47','leaf:#6f9a3f','leaf:#3f7060'],p1:c=>{const g=new THREE.Group();G3(MODEL.hedge(c)).children.slice().forEach(m=>g.add(m));g.scale.set(1.09,1.42,.84);return[g]},post:()=>[],gate:'picket',d:'It grows together, piece by piece. Cutting it straight is a matter of character.'},
  brickwall:{n:'Brick garden wall',p:38,h:1.1,cols:['brick:#b0654a','brick:#d8cfc0','brick:#7d5a4c'],p1:c=>[slim(1,1,.2,c),slim(1,.07,.27,'stone:#cfc6b4',0,1)],post:c=>[slim(.3,1.16,.3,c),slim(.37,.07,.37,'stone:#cfc6b4',0,1.16)],gate:'iron',d:'For cats to sit on, whether one has a cat or not.'},
  drystone:{n:'Dry stone wall',p:30,h:.85,cols:['#a9a394','#b8a584','#7f8688'],p1:c=>fenceStones(.84,c,'#5f5b52'),post:c=>[slim(.3,.9,.3,'stone:'+c)],gate:'ranch',d:'No mortar, only patience. A lizard is included.'},
  halfwall:{n:'Half wall',p:32,h:1.02,inn:1,cols:['paint:#f3ead9','paint:#5f8f8a','paint:#c98d6b','wood:#a97c50'],p1:c=>[slim(1,.98,.12,c),slim(1,.045,.2,'wood:#c49a68',0,.98),slim(1,.09,.135,'paint:#fbf7ee')],post:c=>[slim(.12,.98,.12,c),slim(.2,.046,.2,'wood:#c49a68',0,.9795),slim(.135,.09,.135,'paint:#fbf7ee')],gate:0,d:'Divides a room without starting an argument about it.'},
  balusters:{n:'Balustrade',p:45,h:.95,inn:1,cols:['stone:#e3dccd','stone:#cbb89a'],p1:c=>[slim(1,.1,.2,c),slim(1,.09,.22,c,0,.85),...fenceRow(5,x=>Lt([[.05,0],[.05,.06],[.03,.1],[.055,.28],[.058,.38],[.028,.58],[.04,.68],[.05,.72],[.05,.76]],c,x,.1,0,8))],post:c=>[slim(.26,.98,.26,c),slim(.32,.06,.32,c,0,.98)],gate:'iron',d:'One leans on it in the evening and thinks of an estate that does not exist.'},
  glasspane:{n:'Glass railing',p:60,h:1,inn:1,cols:['metal:#c9ced3','metal:#2b2f33'],p1:c=>[put(geo('fglass',()=>new THREE.BoxGeometry(.92,.78,.014)),glass('#cfeaf0',.26),0,.52,0),slim(1,.035,.045,c,0,.96),slim(1,.03,.05,c,0,.05)],post:c=>[slim(.04,.98,.04,c)],gate:0,d:'For the view, and for finding out who has greasy fingers.'},
};
const fenceGate=(k,c)=>{const F=FENCES[k],g=new THREE.Group(),i=G3(F.p1(c));i.scale.x=.84;i.position.x=.43;g.add(i,slim(.035,F.h*.78,.045,k==='iron'||k==='wire'?c:'metal:#4a4d50',.02,.12,0),slim(.05,.03,.1,'metal:#4a4d50',.8,F.h*.6,0));return g};
/** copies baked models many times into as few meshes as possible. l: [model, x, y, z, quarter turns] */
function buildMerge(l,G2){
  const by=new Map();for(const[g,X,Y,Z,q]of l)for(const m of g.children){if(!m.geometry)continue;let o=by.get(m.material);if(!o)by.set(m.material,o={a:{},i:[],n:0,m});const A=m.geometry.attributes,c=[1,0,-1,0][q&3],s=[0,1,0,-1][q&3];for(const k in A){const S3=A[k].array,sz=A[k].itemSize,T=o.a[k]||(o.a[k]={d:[],sz});if(k==='position'||k==='normal'){const p=k==='position';for(let i=0;i<S3.length;i+=3)T.d.push(S3[i]*c+S3[i+2]*s+(p?X:0),S3[i+1]+(p?Y:0),-S3[i]*s+S3[i+2]*c+(p?Z:0))}else for(let i=0;i<S3.length;i++)T.d.push(S3[i])}const I=m.geometry.index;if(I)for(const i of I.array)o.i.push(o.n+i);else for(let i=0;i<A.position.count;i++)o.i.push(o.n+i);o.n+=A.position.count}
  for(const o of by.values()){const g=new THREE.BufferGeometry();for(const k in o.a)g.setAttribute(k,new THREE.Float32BufferAttribute(o.a[k].d,o.a[k].sz));g.setIndex(o.i);const m=new THREE.Mesh(g,o.m.material);m.castShadow=o.m.castShadow;m.receiveShadow=true;m.customDepthMaterial=o.m.customDepthMaterial;G2.add(m)}
}
const fenceXZ=k=>{const h=k[0]==='h',[x,z]=k.slice(1).split(',').map(Number);return[h,x,z]};
const fenceEnds=k=>{const[h,x,z]=fenceXZ(k);return h?[[x,z],[x+1,z]]:[[x,z],[x,z+1]]};
const fenceG=layered();scene.add(fenceG);let fenceSig='';
/** draws all fences of the lot, only when something about them has changed; gates are leaves that swing like doors */
function fenceDraw(){
  if(!L.fence){if(fenceSig){fenceSig='';fenceG.tier.forEach(t=>wipe(t))}return}for(const k in L.fence)if(L.walls[k]||!FENCES[L.fence[k].k])delete L.fence[k];const T=[[],[],[]],done=new Map(),sig=JSON.stringify([L.fence,topSeen()]),same=sig===fenceSig;if(!same){fenceSig=sig;fenceG.tier.forEach(t=>wipe(t))}
  for(const k in L.fence){const f=L.fence[k],F=FENCES[f.k],[h,x,z]=fenceXZ(k),n=lvl(Math.min(z,NLV*STOREY-1));if(n>topSeen())continue;const c=F.cols[f.c||0]||F.cols[0],mk=(p,fn)=>geoObj(['fn',f.k,c,p].join(),fn);
    if(!same){if(!f.g)T[n].push([mk('p',()=>F.p1(c)),h?x+.5:x,0,h?z:z+.5,h?0:1]);for(const[a,b]of fenceEnds(k)){const v=a+','+b,w=F.h+(f.g?.01:0),was=done.get(v);if(was&&was.w>=w)continue;done.set(v,{w,n,m:mk('o',()=>F.post(c)),a,b})}}
    if(f.g){const gk=F.gate===undefined?f.k:F.gate;if(gk){const gc=gk===f.k?c:FENCES[gk].cols[0],d=new THREE.Group(),leaf=geoObj(['fg',gk,gc].join(),()=>[fenceGate(gk,gc)]);d.add(leaf);leaf.position.x=-.45;d.position.set(h?x+.5:x,0,h?z:z+.5);d.rotation.y=h?0:Math.PI/2;d.traverse(q=>q.userData.own=false);wallG.add(d);doorLeaves.push({leaf,x:d.position.x,z:d.position.z,a:0,gate:1})}}}
  for(const{n,m,a,b}of done.values())if(m.children.length)T[n].push([m,a,0,b,0]);T.forEach((l,n)=>l.length&&buildMerge(l,fenceG.tier[n]));
}
buildHook('rebuildWalls',g=>{g();fenceDraw();garageDraw()});
buildHook('clearWorld',g=>{g();fenceSig='';fenceG.tier.forEach(t=>wipe(t));garageDoors=[]});
buildHook('deckEdges',(g,Z,n)=>{const l=L.fence?Object.keys(L.fence).filter(k=>!gates.has(k)):[];l.forEach(k=>gates.add(k));try{g(Z,n)}finally{l.forEach(k=>gates.delete(k))}});
/** nobody uses things through a fence, unless it is low enough to reach over */
buildHook('cellsAround',(g,o)=>{const l=g(o);if(!L.fence||!l.length)return l;const own=new Set(cellsOf(o).map(c=>c.join())),f=l.filter(([x,z])=>PSIDES.some(([a,b])=>own.has((x+a)+','+(z+b))&&!fenceShut(edgeTo(x,z,a,b))));return f});

/* ---------- garage doors: two pieces of wall that roll up ---------- */
let garageDoors=[];
const GARAGES=[['White panels','paint:#f1ede4'],['Oak','wood:#b98a56'],['Forest green','paint:#4f6f5c'],['Graphite','paint:#4a4f55']];
buildHook('wallSegments',(g,t)=>t===4?[[0,1,2.18,WALLH]]:g(t));
/** the second half of the door that begins at k */
const garageMate=k=>{const[h,x,z]=fenceXZ(k);return h?wk('h',x+1,z):wk('v',x,z+1)};
function garageDraw(){
  garageDoors=[];const no=new Set();for(const k of Object.keys(L.walls)){const w=L.walls[k];if(w.t!==4||no.has(k))continue;const[h,x,z]=fenceXZ(k),m=garageMate(k),[bh,bx,bz]=[h,h?x-1:x,h?z:z-1],before=L.walls[wk(h?'h':'v',bx,bz)];if(L.walls[m]?.t!==4){if(before?.t===4&&!no.has(k))continue;w.t=0;blockDirty=true;continue}no.add(m);
    const n=lvl(z);if(n>topSeen()||wallIsLow(k))continue;const[a,b]=sides(k),into=roomAt(...b)&&!roomAt(...a)?1:-1,c=(GARAGES[w.gd||0]||GARAGES[0])[1],d=new THREE.Group(),l=[];d.position.set(h?x+1:x,0,h?z:z+1);d.rotation.y=h?0:Math.PI/2;
    for(let i=0;i<5;i++){const s=geoObj('gsec'+c+(i===3?'w':''),()=>[slim(1.97,.43,.04,c,0,0,0),...[-.735,-.245,.245,.735].flatMap(q=>i===3?[slim(.4,.24,.05,'cer:#9fc4d2',q,.1),slim(.42,.02,.056,c,q,.21)]:[slim(.42,.3,.052,shade(c,.93),q,.065),slim(.36,.24,.058,shade(c,1.03),q,.095)])]);d.add(s);l.push(s)}d.add(geoObj('grail',()=>[slim(.05,2.18,.13,'paint:#f3efe6',-.985),slim(.05,2.18,.13,'paint:#f3efe6',.985),slim(2,.06,.13,'paint:#f3efe6',0,2.14)]));
    d.traverse(q=>q.userData.own=false);wallG.add(d);garageDoors.push({l,x:d.position.x,z:d.position.z,dir:into,a:0,k});garagePose(garageDoors[garageDoors.length-1])}
}
const garagePose=g=>g.l.forEach((s,i)=>{const y=i*.435+g.a*2.3,over=clamp((y-1.9)/.3,0,1);s.position.set(0,Math.min(y,2.1),over*Math.max(.05,y-1.95)*g.dir);s.rotation.x=-over*Math.PI/2*g.dir*-1});
function garageFrame(dt){
  for(const g of garageDoors){const near=G.people.some(p=>!p.away&&lvl(p.z)===lvl(g.z)&&Math.hypot(p.x-g.x,p.z-g.z)<1.5)||cars.some(c=>c.own&&Math.hypot(c.g.position.x-g.x,c.g.position.z-g.z)<5);if(near&&g.a<.02&&!g.on&&speed&&speed<3)snd('rolldoor',{x:g.x,z:g.z});g.on=near;const w=clamp(g.a+(near?1:-1)*dt*.7*Math.max(1,speed),0,1);if(w!==g.a){g.a=w;garagePose(g)}}
}
buildHook('syncView',(g,dt,t)=>{if(G&&L&&garageDoors.length)garageFrame(dt);g(dt,t)});
/** a car may drive through a garage door and through gates, but not through a hedge */
buildHook('wayOf',(g,t,x,z,r,me)=>{const hid=[];for(const k in L.walls)if(L.walls[k].t===4){hid.push([k,L.walls[k]]);delete L.walls[k]}let o;try{o=g(t,x,z,r,me)}finally{for(const[k,w]of hid)L.walls[k]=w}if(L.fence&&!o.block){const[w]=foot({type:t,r});for(let b=z;b<LD&&!o.block;b++)for(let a=x;a<x+w;a++){const f=a>x&&L.fence[wk('v',a,b)]||fenceShut(wk('h',a,b+1))&&L.fence[wk('h',a,b+1)];if(f){o.block=f.k==='hedgerow'?'hedge':/wall|stone/.test(f.k)?'wall':'fence';break}}}return o});

/* ---------- columns, arches, awnings, a pergola ---------- */
Object.assign(OBJ,{
  column:{n:'Column',cat:'build',p:120,w:1,d:1,env:3,fnc:1,cols:['#e3dccd','#f6f2e8','#8a6240'],acts:[],d1:'Holds up the roof, or at least the reputation.'},
  rosearch:{n:'Rose arch',cat:'build',p:210,w:1,d:1,env:6,layer:'roof',fnc:1,ground:1,cols:['#e0607e','#f7f3ea','#f2b84b'],acts:[],d1:'Whoever walks through it feels married for a second.'},
  pergola:{n:'Pergola',cat:'build',p:620,w:3,d:3,env:8,layer:'roof',fnc:1,ground:1,cols:['#a97c50','#f6f2e8','#5b4433'],acts:[],d1:'Four posts, some beams, and a vine that has opinions about the gutter.'},
  awning:{n:'Awning',cat:'build',p:95,w:1,d:1,env:2,layer:'wall',awn:1,fnc:1,cols:['#d9584a','#3f8f86','#e8b04a','#4a6fa5'],acts:[],d1:'Shade over a window or a door. Several side by side make a café.'},
});
Object.assign(MODEL,{
  column:c=>{const k=c.includes('8a6240')?'wood:#8a6240':'stone:'+bare(c);return[slim(.42,.1,.42,k),Lt([[.19,0],[.19,.06],[.155,.1],[.15,.14],[.145,1.3],[.125,2.3],[.16,2.34],[.16,2.4]],k,0,.1,0,20),slim(.4,.1,.4,k,0,2.5)]},
  rosearch:c=>{const w='paint:#f6f2e8',q='leaf:'+bare(c),o=[],P=[];for(const z of[-.16,.16]){o.push(slim(.05,1.75,.05,w,-.44,0,z),slim(.05,1.75,.05,w,.44,0,z),put(geo('rarch',()=>new THREE.TorusGeometry(.44,.025,6,18,Math.PI)),w,0,1.75,z))}for(let i=0;i<6;i++){o.push(slim(.03,.03,.32,w,-.44,.2+i*.28),slim(.03,.03,.32,w,.44,.2+i*.28))}for(let i=0;i<40;i++){const a=i/39,t=a<.35?[-.45,a/.35*1.75]:a>.65?[.45,(1-a)/.35*1.75]:[-Math.cos((a-.35)/.3*Math.PI)*.47,1.75+Math.sin((a-.35)/.3*Math.PI)*.47];P.push([t[0],t[1],Math.sin(i*2.4)*.13])}o.push(crown(120,P.filter((_,i)=>i%5===2).map(p=>[p[0],p[1],0,.15,.24,.2]),.15,'leaf:#4c8545',{fall:1}));P.forEach((p,i)=>o.push(S(.045+(i%3)*.008,q,p[0]*1.06,p[1]+.03,p[2]*1.5)));return o},
  pergola:c=>{const k=c.includes('f6f2e8')?'paint:#f6f2e8':'wood:'+bare(c),o=[],e=1.36;for(const x of[-e,e])for(const z of[-e,e])o.push(slim(.12,2.2,.12,k,x,0,z),slim(.17,.06,.17,k,x,0,z));for(const z of[-e,e])o.push(slim(3.1,.16,.07,k,0,2.2,z));for(let i=0;i<9;i++)o.push(slim(.05,.12,3.1,k,-e+i*e/4,2.34,0));o.push(crown(210,[[-1.2,2.42,-1.1,.5,.14,.4],[-.4,2.46,-1,.6,.13,.45],[.6,2.45,-1.1,.55,.13,.4],[1.25,2.4,-.7,.3,.16,.6],[1.3,1.7,-1.33,.16,.55,.16],[1.34,.9,-1.35,.13,.6,.13],[.3,2.47,-.2,.5,.1,.4]],.2,'leaf:#5d8f42',{fall:1}));return o},
  awning:c=>{const n=c.replace(/^\w+:/,''),st=i=>i%2?'fab:#fbf6ea':'fab:'+n,o=[slim(1,.05,.07,'metal:#d9d4c8',0,2.42,-.46)];for(let i=0;i<6;i++){const x=-.5+(i+.5)/6;o.push(put(geo('awn',()=>{const g=new THREE.BoxGeometry(1/6,.015,1.08);g.rotateX(.42);return g}),st(i),x,2.22,.03),put(geo('awnf',()=>{const s=new THREE.Shape();s.moveTo(-1/12,.1);s.lineTo(1/12,.1);s.lineTo(1/12,0);s.absarc(0,0,1/12,0,Math.PI,true);return new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:6})}),st(i),x,1.92,.51))}o.push(slim(1,.025,.025,'metal:#d9d4c8',0,2,.51));for(const x of[-.46,.46]){const a=slim(.02,.02,.98,'metal:#d9d4c8',x,1.9,.02);a.rotation.x=-.16;o.push(a)}return o},
});
Object.assign(OBJKIND,{column:'stone',rosearch:'leaf',pergola:'wood',awning:'fab'});
/** an awning hangs outside, above doors and windows too */
buildHook('canPlace',(g,t,x,z,r,me)=>OBJ[t].awn?!awnStop(t,x,z,r,me):t==='rosearch'||t==='pergola'?!archStop(t,x,z,r,me):g(t,x,z,r,me));
buildHook('noRoom',(g,t,x,z,r)=>OBJ[t].awn?awnStop(t,x,z,r):t==='rosearch'||t==='pergola'?archStop(t,x,z,r):g(t,x,z,r));
function awnStop(t,x,z,r,me){const w=L.walls[backEdge({x,z,r})];if(!inLot(x,z)||!w)return'An awning hangs on the outside of a wall';if(roomAt(x,z))return'An awning hangs on the outside of a wall';return L.objs.some(o=>o!==me&&OBJ[o.type].awn&&o.x===x&&o.z===z&&o.r===r)?WHYFULL:''}
function archStop(t,x,z,r,me){const[w,d]=foot({type:t,r});for(let a=0;a<w;a++)for(let b=0;b<d;b++){if(!inLot(x+a,z+b)||z>=LD)return WHYOUT;if(roomAt(x+a,z+b))return'That belongs outside';if(a&&L.walls[edgeTo(x+a,z+b,-1,0)]||b&&L.walls[edgeTo(x+a,z+b,0,-1)])return WHYWALL}return L.objs.some(o=>{if(o===me||OBJ[o.type].layer!=='roof')return false;const f=foot(o);return x<o.x+f[0]&&x+w>o.x&&z<o.z+f[1]&&z+d>o.z})?WHYFULL:''}
