/* Tools for the whole house: roof, front, ground, moving a wall, copying a room, turning and mirroring. */
/** the roof is on while one works on it */
let buildWas='';
function buildTop(on){if(on&&wallMode!=='roof'){buildWas=wallMode;setWallMode('roof')}else if(!on&&buildWas){const w=buildWas;buildWas='';if(wallMode==='roof')setWallMode(w)}drawStoreys()}
buildHook('drawCatalog',g=>{g();if(mode==='build')buildTop(tool&&BUILDERS[tool.k]?.top)});buildHook('setMode',(g,m)=>{if(m!=='build'&&buildWas)buildTop(0);g(m)});
const roofTiles=()=>{let n=0;for(let z=0;z<NLV*STOREY;z++)if(z%STOREY<LD)for(let x=0;x<LW;x++)if(roomAt(x,z)&&!decked(x,z+STOREY))n++;return n};
/** a little house that shows a roof */
const roofModel=o=>{const Z=new Quads(),g=new THREE.Group(),h=new THREE.Group(),was=L;L=newLot();rectWalls(0,0,6,4,'frplaster0','plain');try{if(o.s==='flat')roofFlat(Z,(x,z)=>x>=0&&z>=0&&x<6&&z<4,()=>0,o,WALLH,roofMat('coal'),0);else roofPart(Z,[0,0,6,4],o,1,WALLH+.02,roofMat(o.c||'clay'),[0,0,0,0],0,Object.assign(()=>0,{g}))}finally{L=was}Z.build(g);g.add(slim(5.98,WALLH,3.98,'paint:#f3ead9',3,0,2));g.position.set(-3,0,-2);h.add(g);return h};
const buildPay=(c,f,snd2)=>{if(c>G.money){snd('deny');note(WHYPOOR,'🙅');return}pushUndo();if(c)pay(-c);f();buildDone(snd2);drawCatalog()};
BUILDERS.roof={
  n:'Roof',h:'Choose a shape and what it is covered with.',top:1,fresh:()=>({k:'roof'}),
  goods(g){
    const R=L.roof||{},s=R.s||'hip',n=roofTiles(),set=o=>{const q={...L.roof,...o};for(const k in q)if(!q[k]&&k!=='p')delete q[k];if(q.s==='hip')delete q.s;if(q.c==='brown')delete q.c;if(Object.keys(q).length)L.roof=q;else delete L.roof};this.set=set;if(rooms.length<2){g.innerHTML='<p class="hint">A roof needs a house under it.</p>';return}
    for(const k in ROOFSHAPES){const e=buildCard(ROOFSHAPES[k],s===k?'chosen':money(150),thumbs['roof'+k]||'opacity:.2',s===k,()=>{if(s!==k)buildPay(150,()=>set({s:k}),'hammer')});g.append(e);buildLazy(g,e,'roof'+k,()=>roofModel({s:k}),5.6,1.9)}
    for(const k in ROOFS){const[nm,p,,a,b]=ROOFS[k],on=(R.c||'brown')===k;g.append(buildCard(nm,on?'chosen':money(p*n),`background:repeating-linear-gradient(0deg,${roofHex(b,.7)} 0 2px,${a} 2px 11px)`,on,()=>{if(!on)buildPay(p*n,()=>set({c:k}),'hammer')}))}
  },
  bar(t){if(rooms.length<2)return;const R=L.roof||{},s=R.s||'hip',p=R.p??1,b=(n,f,on)=>{const e=btn(`<span>${n}</span>`,f,on?'on':'');t.append(e);return e},go=(o,c=0)=>buildPay(c,()=>this.set(o),'hammer');if(s!=='flat'){b(['Low pitch','Medium pitch','Steep pitch'][p],()=>go({p:(p+1)%3}));if(s==='gable'||s==='shed'||s==='halfhip')b('Turn',()=>go({r:R.r?0:1}));if(s!=='shed')b('Dormers',()=>go({d:R.d?0:1},R.d?0:240),R.d)}},
  hover:()=>[0],up:()=>'',
};
const frontPic=id=>thumbs['pic'+id]||(thumbs['pic'+id]=(()=>{const c=el('canvas'),h=el('canvas');c.width=h.width=128;c.height=h.height=104;const x=c.getContext('2d'),hx=h.getContext('2d');x.scale(.125,.125);hx.scale(.125,.125);x.translate(0,-260);frontDraw(x,hx,id);return c.toDataURL('image/jpeg',.8)})());
BUILDERS.front={
  n:'House front',h:'Click the house. Every outside wall gets the same front.',top:1,fresh:()=>({k:'front',f:'plaster',c:0}),
  goods(g){for(const k in FRONTS){const[n,p]=FRONTS[k],e=buildCard(n,money(p),thumbs['picfr'+k+'0']||'opacity:.2',tool.f===k,()=>{tool.f=k;tool.c=0;drawCatalog()});g.append(e);if(!thumbs['picfr'+k+'0'])setTimeout(()=>{if(!e.isConnected)return;const i=el('img');i.alt='';i.src=frontPic('fr'+k+'0');e.firstChild.replaceWith(i)},14*g.children.length)}},
  bar(t){const e=btn('<span>One side only</span>',()=>{tool.one=tool.one?0:1;drawToolbar()},tool.one?'on':'');e.setAttribute('aria-pressed',!!tool.one);t.append(e,buildColours(FRONTS[tool.f].slice(3).map(c=>c[0]),tool.c,i=>{tool.c=i;drawToolbar()}))},
  hover(q,px,py){const id='fr'+tool.f+tool.c;let l=frontFaces();if(!l.length)return[0];if(tool.one){const W=px==null?null:wallAt(px,py)?.k,near=W&&l.find(f=>f[0]===W)||l.map(f=>{const[h,x,z]=fenceXZ(f[0]);return[Math.hypot((h?x+.5:x)-q[0],(h?z:z+.5)-q[1]),f]}).sort((a,b)=>a[0]-b[0])[0][1],[h,x,z]=fenceXZ(near[0]);l=l.filter(f=>{const[a,b,c]=fenceXZ(f[0]);return a===h&&f[1]===near[1]&&(h?c%STOREY===z%STOREY:b===x)})}tool.l=l.filter(([k,i])=>L.walls[k][i]!==id);showEdges(l.filter(f=>f[2]===0).map(f=>f[0]));return[tool.l.length*PAPERS[id][1]]},
  up(q){const[c]=this.hover(q,...lastPt);if(!tool.l?.length)return;if(c>G.money)return WHYPOOR;const id='fr'+tool.f+tool.c;pushUndo();pay(-c);for(const[k,i]of tool.l)L.walls[k][i]=id;buildDone('sweep')},
};
BUILDERS.ground={
  n:'Ground',h:'Drag over the garden: paths, beds, a meadow.',cells:1,fresh:()=>({k:'ground',f:'slabs'}),
  goods(g){for(const k in GROUNDS){const[n,p,,a,b]=GROUNDS[k];g.append(buildCard(n,money(p),k==='flowers'?`background:radial-gradient(circle at 5px 5px,#e85d75 3px,#0000 4px) 0 0/13px 13px,radial-gradient(circle at 11px 11px,#f2b84b 3px,#0000 4px) 0 0/19px 17px,${a}`:`background:radial-gradient(circle at 6px 6px,${a} 4px,#0000 5px) 0 0/${k==='gravel'||k==='meadow'?'9px 9px':'15px 13px'},${b}`,tool.f===k,()=>{tool.f=k;drawCatalog()}))}g.append(buildCard('Lawn','free','background:#7da24e',!tool.f,()=>{tool.f=0;drawCatalog()}))},
  hover(q){if(seen)return[0,'That belongs outside'];const l=buildRect(q).filter(([x,z])=>!roomAt(x,z)&&!poolAt(x,z));tool.l=l;let c=0;for(const[x,z]of l){showCells(x,z,x,z,!tool.f);if(tool.f&&L.floor[idx(x,z)]!==tool.f)c+=GROUNDS[tool.f][1]}return[c,l.length?'':'That belongs outside']},
  up(q){const[c,why]=this.hover(q);if(why)return why;if(c>G.money)return WHYPOOR;const f=tool.f,l=tool.l.filter(([x,z])=>L.floor[idx(x,z)]!==f&&!(L.objs.some(o=>isCar(o)&&x>=o.x&&x<o.x+foot(o)[0]&&z>=o.z)&&(!f||f==='flowers'||f==='meadow')));if(!l.length)return;pushUndo();if(c)pay(-c);for(const[x,z]of l)L.floor[idx(x,z)]=f;buildDone()},
};

/* ---------- plans: moving, copying, turning ---------- */
/** changes the plan of the lot by f. If f or what stands upstairs has something against it (or dry is set), everything goes back */
function planTry(f,dry){
  const w=L.walls,fl=L.floor,list=L.objs,fe=L.fence,ob=list.map(o=>[o,o.x,o.z,o.r,o.ox,o.oz,o.type]);L.walls={};for(const k in w)L.walls[k]={...w[k]};L.floor=[...fl];if(fe)L.fence={...fe};let why=f()||'';computeRooms();
  if(!why&&(loose().length||upperWalls().length))why='The upper storey rests on this. Take that down first';if(!why)for(const o of L.objs)if(OBJ[o.type].stair)why||=stairStop(o.type,o.x,o.z,o.r,o);if(!why&&L.objs.some(o=>OBJ[o.type].layer==='wall'&&!L.walls[backEdge(o)]))why='A picture hangs there';
  if(why||dry){L.walls=w;L.floor=fl;L.objs=list;if(fe)L.fence=fe;else delete L.fence;for(const[o,x,z,r,a,b,type]of ob){Object.assign(o,{x,z,r,type});if(a!==undefined)o.ox=a;if(b!==undefined)o.oz=b}computeRooms()}return why;
}
function planDo(cst,f){
  if(cst>G.money)return WHYPOOR;pushUndo();const why=f();if(why){undoStack.pop();drawToolbar();return why}if(cst)pay(-cst);for(const p of present())if((p._on||p._cur)&&p.age!=='baby')stopAll(p);L.objs.forEach(o=>{o._u||=[];meshObj(o);vegShow(o)});buildDone('hammer');refreshBlock();resettle();
  for(const p of present())if(!p._on&&!walkable(...cellOf(p))){let b=null;for(let z=0;z<LD;z++)for(let x=0;x<LW;x++)if(walkable(x,z)&&!waterAt(x,z)){const d=Math.hypot(x-p.x,z-p.z%STOREY);if(!b||d<b[0])b=[d,x,z]}if(b){p.x=b[1]+.5;p.z=b[2]+.5}}if(buildShut())note('Nobody can get from the street to the front door any more. Put a gate in','🚧');return'';
}
/** a straight wall as far as it goes: [edges, horizontal, line, from, to] */
function wallRun(k){const[h,x,z]=fenceXZ(k),at=i=>h?wk('h',i,z):wk('v',x,i);let a=h?x:z,b=a;while(L.walls[at(a-1)]&&(a-1)%STOREY>=0)a--;while(L.walls[at(b+1)])b++;return[Array.from({length:b-a+1},(_,i)=>at(a+i)),h,h?z:x,a,b+1]}
/** one step of a wall sideways, s is 1 or -1 */
function wallStep(r,s){
  const[ks,h,line2,a,b]=r,to=line2+s,at=(l,i)=>h?wk('h',i,l):wk('v',l,i),side=(i,l)=>h?wk('v',i,l):wk('h',l,i),ahead=s>0?line2:line2-1,back=s>0?line2-1:line2,cell=(l,i)=>h?[i,l]:[l,i],n=lvl(h?line2:a),lo=h?n*STOREY:0,hi=h?lo+LD:LW;if(to<lo||to>hi)return WHYOUT;
  for(let i=a;i<b;i++){if(L.walls[at(to,i)])return WHYWALL;const c=cell(ahead,i),o=L.objs.find(o=>!['item','float','roof','wall'].includes(OBJ[o.type].layer)&&cellsOf(o).some(q=>q[0]===c[0]&&q[1]===c[1]));if(o)return`The ${thing(o.type)} is in the way`;if(poolAt(...c))return'Not in the water';if(L.objs.some(q=>OBJ[q.type].layer==='wall'&&q.x===c[0]&&q.z===c[1]&&!ks.includes(backEdge(q))))return'A picture hangs there'}
  for(let i=a;i<b;i++){const f=L.walls[at(line2,i)];delete L.walls[at(line2,i)];L.walls[at(to,i)]=f;if(L.fence)delete L.fence[at(to,i)];const c=cell(ahead,i),p=cell(back,i),out=!(inLot(...p)&&roomAt(...p));setFloor(idx(...c),inLot(...p)?L.floor[idx(...p)]||(out?0:'oak'):0)}
  for(let i=a;i<=b;i++){const e=side(i,ahead),was=side(i,back);if(L.walls[was])L.walls[e]=L.walls[e]||{t:0,a:L.walls[was].a,b:L.walls[was].b};else if(L.walls[e])delete L.walls[e]}for(const o of L.objs)if(OBJ[o.type].layer==='wall'&&ks.includes(o._be))h?o.z+=s:o.x+=s;
  r[0]=ks.map((_,i)=>at(to,a+i));r[2]=to;for(const o of L.objs)if(OBJ[o.type].layer==='wall')o._be=backEdge(o);return'';
}
/** how the plan of a house changes when it is turned (quarter turns) or mirrored inside a box w × d */
const planMap=(w,d,m)=>m==='m'?{c:(x,z)=>[w-1-x,z],e:(h,x,z)=>h?[1,w-1-x,z,0]:[0,w-x,z,1],o:(x,z,a,b,r)=>[w-x-a,z,(4-r)&3],v:(x,z)=>[-x,z]}:{c:(x,z)=>[z,w-1-x],e:(h,x,z)=>h?[0,z,w-x-1,0]:[1,z,w-x,1],o:(x,z,a,b,r)=>[z,w-x-a,(r+1)&3],v:(x,z)=>[z,-x]};
/** the house with everything that touches it: { x0, z0, w, d } */
function planBox(){let x0=99,z0=99,x1=0,z1=0;for(let z=0;z<NLV*STOREY;z++)if(z%STOREY<LD)for(let x=0;x<LW;x++)if(roomAt(x,z)||z>=STOREY&&decked(x,z)){x0=Math.min(x0,x);x1=Math.max(x1,x+1);z0=Math.min(z0,z%STOREY);z1=Math.max(z1,z%STOREY+1)}return x1?{x0,z0,w:x1-x0,d:z1-z0}:null}
function planTurn(m){
  const B2=planBox();if(!B2)return'There is no house yet';const all=m==='m',box=all?{x0:0,z0:0,w:LW,d:LD}:B2,g=all?0:1,M=planMap(box.w,box.d,m),[nw,nd]=all?[LW,LD]:[box.d,box.w],near=(x,z)=>x>=box.x0-g&&x<box.x0+box.w+g&&z>=box.z0-g&&z<box.z0+box.d+g;if(nw>LW||nd>LD)return'The house does not fit on the plot that way round';
  const mv=L.objs.filter(o=>o.type!=='mailbox'&&o.type!=='pool'&&!OBJ[o.type].pool&&cellsOf(o).every(([x,z])=>near(x,z%STOREY))||all),rest=L.objs.filter(o=>!mv.includes(o)),walls2=L.walls,floor2=L.floor,fence2=L.fence||{},cx=Math.round(box.x0+(box.w-nw)/2),cz=Math.round(box.z0+(box.d-nd)/2),tries=[];if(!all&&mv.some(isCar))return'The car could not get out any more';
  for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++){const x=cx+a,z=cz+b;if(all?!a&&!b:x>=0&&z>=0&&x+nw<=LW&&z+nd<=LD-1)tries.push([Math.abs(a)+Math.abs(b),x,z])}tries.sort((p,q)=>p[0]-q[0]);let why='The house does not fit on the plot that way round';
  for(const[,nx,nz]of tries){const go=()=>{
    const put2=(x,z,n)=>[x+nx,z+nz+n*STOREY];L.walls={};L.fence={};for(const[src,dst]of[[walls2,L.walls],[fence2,L.fence]])for(const k in src){const[h,x,z]=fenceXZ(k),n=lvl(z),lx=x-box.x0,lz=z-n*STOREY-box.z0,inn=lx>=0&&lz>=0&&(h?lx<box.w&&lz<=box.d:lx<=box.w&&lz<box.d);if(!inn){dst[k]||=src[k];continue}const[H2,X,Z,sw]=M.e(h,lx,lz),[a,b]=put2(X,Z,n),w={...src[k]};if(sw&&w.a!==undefined)[w.a,w.b]=[w.b,w.a];if(w.t!==undefined&&dst[wk(H2?'h':'v',a,b)]&&!all)return WHYWALL;dst[wk(H2?'h':'v',a,b)]=w}if(!Object.keys(L.fence).length)delete L.fence;
    const cells=[];L.floor=[...floor2];for(let n=0;n<NLV;n++)for(let z=-g;z<box.d+g;z++)for(let x=-g;x<box.w+g;x++){const X=x+box.x0,Z=z+box.z0;if(X<0||Z<0||X>=LW||Z>=LD)continue;const i=idx(X,Z+n*STOREY),f=floor2[i];if(f&&!POOLS[f]||all&&f){cells.push([x,z,n,f]);L.floor[i]=0}}for(const[x,z,n,f]of cells){const[a,b]=M.c(x,z),[X,Z]=put2(a,b,n);if(X<0||Z%STOREY<0||X>=LW||Z%STOREY>=LD)continue;if(n===0&&poolAt(X,Z)&&!all)return'Not in the water';setFloor(idx(X,Z),f)}
    for(const o of mv){const n=lvl(o.z),[w,d]=foot(o),[a,b,r]=M.o(o.x-box.x0,o.z-n*STOREY-box.z0,w,d,o.r);if(o.ox||o.oz)[o.ox,o.oz]=M.v(o.ox||0,o.oz||0);[o.x,o.z]=put2(a,b,n);o.r=r;if(all&&STAIRS[o.type]&&o.type[0]==='e')o.type=o.type==='ellr'?'elll':'ellr';if(cellsOf(o).some(c=>!inLot(...c)))return'The house does not fit on the plot that way round'}
    if(!all){const at=new Map();for(const o of rest)if(!OBJ[o.type].layer||OBJ[o.type].pool||OBJ[o.type].car)for(const c of cellsOf(o))at.set(String(c),o);computeRooms();for(const o of mv)if(!OBJ[o.type].layer)for(const c of cellsOf(o))if(at.has(String(c)))return`The ${thing(at.get(String(c)).type)} is in the way`;for(const[c,o]of at){const[x,z]=c.split(',').map(Number);if(roomAt(x,z))return`The ${thing(o.type)} is in the way`}}
    computeRooms();const car=L.objs.find(o=>isCar(o)&&!['carwreck'].includes(o.type)&&wayOf(o.type,o.x,o.z,o.r,o).block);if(car)return'The car could not get out any more';return''};
    why=planTry(go);if(!why||all)return why}return why;
}

/** a room as a pattern: tiles, walls, things, and what it costs to have it once more */
function planRoom(q){
  const c0=[Math.floor(q[0]),Math.floor(q[1])],id=roomAt(...c0);if(!id)return null;const cells=[],set=new Set(),R={l:[],w:{},o:[],cost:0};for(let z=seen*STOREY;z<seen*STOREY+LD;z++)for(let x=0;x<LW;x++)if(roomAt(x,z)===id){cells.push([x,z]);set.add(x+','+z)}const x0=Math.min(...cells.map(c=>c[0])),z0=Math.min(...cells.map(c=>c[1]));
  R.at=[c0[0]-x0,c0[1]-z0];for(const[x,z]of cells){const f=L.floor[idx(x,z)];R.l.push([x-x0,z-z0,f]);R.cost+=FLOORS[f]?.[1]||0;for(const[a,b]of PSIDES){const k=edgeTo(x,z,a,b),w=L.walls[k];if(!w)continue;const[h,X,Z]=fenceXZ(k),kk=(h?'h':'v')+(X-x0)+','+(Z-z0);if(!R.w[kk])R.cost+=40+openingOf(w.t);R.w[kk]={...w};}}
  for(const o of L.objs){const D=OBJ[o.type];if(D.stair||D.sys||D.asp||D.job||D.hon||D.car||D.lock?.()||['roof','float','poolside','pool'].includes(D.layer)||!cellsOf(o).every(c=>set.has(String(c))))continue;const e={type:o.type,x:o.x-x0,z:o.z-z0,r:o.r,c:o.c||0};for(const k of['y','ox','oz'])if(o[k])e[k]=o[k];R.o.push(e);R.cost+=D.p}return R;
}
function planPaste(R,dx,dz){
  const cells=R.l.map(([x,z])=>[x+dx,z+dz]),set=new Set(cells.map(String));for(const[x,z]of cells){if(!inLot(x,z)||Math.floor(z/STOREY)!==seen)return WHYOUT;if(roomAt(x,z))return'There is a room already';if(poolAt(x,z))return'Not in the water';const o=L.objs.find(o=>!['item','wall'].includes(OBJ[o.type].layer)&&cellsOf(o).some(c=>c[0]===x&&c[1]===z));if(o)return`The ${thing(o.type)} is in the way`;for(const[a,b]of PSIDES)if(L.walls[edgeTo(x,z,a,b)]&&set.has((x+a)+','+(z+b)))return WHYWALL}
  return planTry(()=>{for(const k in R.w){const[h,x,z]=fenceXZ(k),e=wk(h?'h':'v',x+dx,z+dz);L.walls[e]||={...R.w[k]};if(L.fence)delete L.fence[e]}for(const[x,z,f]of R.l)setFloor(idx(x+dx,z+dz),f);L.objs=[...L.objs,...R.o.map(o=>({id:L.nid++,...o,x:o.x+dx,z:o.z+dz,_u:[]}))]},planPaste.dry);
}
const PLANS={move:['Move a wall','Drag a wall. Everything it is joined to follows.'],copy:['Copy a room','Click a room, then the place where it should stand once more, furniture and all.'],turn:['Turn the house','A quarter turn, with everything inside.'],m:['Mirror everything','House and garden, left becomes right.']};
BUILDERS.plan={
  n:'Whole house',h:PLANS.move[1],fresh:()=>({k:'plan',f:'move'}),
  goods(g){const P={move:'background:linear-gradient(90deg,#0000 30%,#6b4f3a 30% 38%,#0000 38% 62%,#c49a68 62% 70%,#0000 70%)',copy:'background:linear-gradient(#6b4f3a,#6b4f3a) 8px 10px/22px 22px no-repeat,linear-gradient(#c49a68,#c49a68) 38px 10px/22px 22px no-repeat',turn:'background:conic-gradient(#6b4f3a 25%,#c49a68 0 50%,#6b4f3a 0 75%,#c49a68 0) center/30px 30px no-repeat',m:'background:linear-gradient(90deg,#6b4f3a 47%,#0000 47% 53%,#c49a68 53%) center/40px 24px no-repeat'};for(const k in PLANS)g.append(buildCard(PLANS[k][0],{move:'$25 a piece',copy:'what it costs',turn:money(400),m:money(300)}[k],P[k],tool.f===k,()=>{if(k==='turn'||k==='m'){const why=planDo(k==='m'?300:400,()=>planTurn(k));if(why){snd('deny');note(why,'🙅');$('#info').textContent=why}else drawCatalog();return}tool.f=k;tool.R=null;drawCatalog()},PLANS[k][1]));$('#info').textContent=PLANS[tool.f][1]},
  down(q){if(tool.f!=='move')return null;const k=nearEdge(q);tool.run=k?wallRun(k):null;return q},
  hover(q){
    if(tool.f==='copy'){if(!tool.R){const id=roomAt(...q);if(id)for(let z=seen*STOREY;z<seen*STOREY+LD;z++)for(let x=0;x<LW;x++)if(roomAt(x,z)===id)showCells(x,z,x,z);return[0]}const[a,b]=[Math.floor(q[0])-tool.R.at[0],Math.floor(q[1])-tool.R.at[1]];planPaste.dry=1;const why=planPaste(tool.R,a,b);planPaste.dry=0;for(const[x,z]of tool.R.l)showCells(x+a,z+b,x+a,z+b,!!why);tool.to=[a,b];return[tool.R.cost,why]}
    if(!drag||!tool.run){const k=nearEdge(q);if(k)showEdges(wallRun(k)[0]);tool.n=0;return[0]}const[ks,h,l,a,b]=tool.run,n=Math.round(h?q[1]-drag[1]:q[0]-drag[0]);tool.n=n;const why=n?this.shift(n,1):'';showEdges(Array.from({length:b-a},(_,i)=>h?wk('h',a+i,l+n):wk('v',l+n,a+i)),!!why);buildSize=''+Math.abs(n);return[Math.abs(n)*ks.length*25,why];
  },
  shift(n,dry){const s=Math.sign(n);for(const o of L.objs)if(OBJ[o.type].layer==='wall')o._be=backEdge(o);return planTry(()=>{const r=[...tool.run];for(let i=0;i<Math.abs(n);i++){const why=wallStep(r,s);if(why)return why}},dry)},
  up(q){
    const[c,why]=this.hover(q);if(tool.f==='copy'){if(!tool.R){tool.R=planRoom(q);if(tool.R){snd('choose');$('#info').textContent='Now click the place where it should stand.';return''}return'Click into a room'}if(why)return why;const R=planDo(c,()=>planPaste(tool.R,...tool.to));return R}
    if(!tool.run)return'Point at a wall';if(why)return why;if(!tool.n)return'';const n=tool.n,w=planDo(c,()=>this.shift(n));tool.run=null;return w;
  },
};
