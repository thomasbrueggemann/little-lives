/* A home for every family: which house they live in goes by their number, their money and their taste, and what
   stands in it tells who they are. The same house is built every time from the same seed; nothing of it is saved
   but h.own (the house has been chosen), h.has (the telltale things) and h.hasD (when they last changed). */

/* key: [fewest, most, money 0-2, styles that like it, front paper] */
const STREETL={studio:[1,2,0,'st+mi','brick'],bungalow:[1,3,0,'st+co','sidblue'],cottage:[3,8,0,'co+wo','siding'],hut:[1,2,0,'wo+gr','frlog0'],rock:[1,3,0,'co+gr','frrubble0'],surf:[1,3,1,'se+wo','frboard0'],red:[1,3,1,'co+se','frclap1'],town:[1,3,1,'mi+mo','frband0'],farm:[2,5,1,'gr+wo','frtimber0'],home:[3,6,1,'co+el','frclap2'],tall:[3,8,1,'mo+se','siding'],court:[2,5,2,'el+mo','frplaster0'],glass:[2,4,2,'mo+mi','frconcrete0'],villa:[3,8,2,'el+se','frplaster1'],manor:[3,8,2,'gr+el','frashlar0']};
/** the layout that suits these people best and that the lane has least of. up: they want something bigger */
function streetPick(h,up=0){
  const m=membersOf(h),n=clamp(m.length,1,8),tier=clamp((h.st.money<2800?0:h.st.money<8500?1:2)+up,0,2),used=k=>G.homes.filter(q=>q!==h&&q.k===k).length;
  const l=Object.keys(STREETL).filter(k=>HOUSES[k]).map(k=>{const[a,b,t,s]=STREETL[k];return[(n>=a&&n<=b?20:n<a?12-4*(a-n):8-8*(n-b))-Math.abs(t-tier)*3+(s.includes(h.sty)?2.5:0)-used(k)*4+(homeHash(h.n+k+h.id)%100)/50-(up&&k===h.k?30:0),k];}).sort((a,b)=>b[0]-a[0]);
  return l[0][1];
}
{const ah=addHome;addHome=function(n,people,st){const h=ah(n,people,st);if(people.length){h.k=streetPick(h);h.own=1;}return h;};}
/** a house that was built before this, or for a family one has played, stays as it is */
function streetOwn(h){if(!h.own&&!h.tale&&!h.lot&&!h.played&&h.id!==G.home){h.k=streetPick(h);h.own=1;}}

/* ---------- what tells who lives there ---------- */
const STREETSKILL={cooking:['veg','coffeepot'],creativity:['easel','piano'],body:['punchbag','treadmill'],logic:['chess','telescope'],mechanical:['mendbench','sciencekit'],charisma:['vanity','screen'],cleaning:['olive','plant']},STREETJOB={art:'bigart',science:'globe',culinary:'larder',athletics:'trophy',medicine:'skeleton',order:'podium',business:'writedesk'},STREETYARD={sandbox:1,swing:1,veg:1,hoop:1};
function streetWants(h){
  const m=membersOf(h),w=[],add=t=>{if(t&&OBJ[t]&&!w.includes(t))w.push(t);};
  if(m.some(p=>p.age==='child'))add(h.id%2?'sandbox':'swing');if(m.some(p=>little(p)||p.age==='child'))add('toybox');if(m.some(little))add('playmat');if(m.some(p=>p.age==='teen')){add('guitar');add('poster');}
  if(h.st.pets?.some(q=>q.k==='cat')||homeHash(h.n+h.id)%4===0)add('catbed');
  for(const p of m.filter(big)){const s=laneTop(p);if(p.skills[s]>=2)add(STREETSKILL[s]?.[p.id%2]);}for(const p of m)if(p.job)add(STREETJOB[p.job.t]);if(m.some(p=>p.age==='elder')){add('rocker');add('gclock');}
  return w.slice(0,7);
}
/** interests change, but not over night: one thing comes or goes every few days */
function streetKeep(h){
  const w=streetWants(h);if(!h.has){h.has=w;h.hasD=day();}else if(day()-h.hasD>=4){const gone=h.has.find(t=>!w.includes(t)),come=w.find(t=>!h.has.includes(t));if(gone||come){if(gone)h.has=h.has.filter(t=>t!==gone);if(come&&h.has.length<7)h.has.push(come);h.hasD=day();}}return h.has;
}
/** a free piece of garden for something of this size, looked for from a place that is this house's own */
function streetYard(t,n){
  const free=(x,z)=>!roomAt(x,z)&&walkable(x,z)&&!L.floor[idx(x,z)]&&!L.objs.some(o=>o.x===x&&o.z===z),[w,d]=foot({type:t,r:0});
  for(let i=0;i<LW*14;i++){const j=(i*37+n)%(LW*14),x=j%LW,z=4+Math.floor(j/LW);let ok=x>0&&x+w<LW-1&&canPlace(t,x,z,0);for(let a=-1;ok&&a<=w;a++)for(let b=-1;ok&&b<=d;b++)ok=free(x+a,z+b);if(ok){addObj0(t,x,z);return;}}
}
const addObj0=(t,x,z,r=0)=>L.objs.push({id:L.nid++,type:t,x,z,r,c:homeHash(t+x+z)%OBJ[t].cols.length});

/* ---------- the house ---------- */
const streetBuilt=new Map();
/** the lot of a household that nobody is playing. far: only what can be seen from outside */
function streetLot(h,far){
  streetOwn(h);const m=membersOf(h),has=streetKeep(h),sig=[G.plot,h.n,h.k,h.sty,m.map(p=>p.id+p.age).join(),has.join(),far?1:0].join('|'),key=h.id+(far?'f':'');let c=streetBuilt.get(key);
  if(c?.sig!==sig){const was=L,R=Math.random;let a=h.id*7919+homeHash(h.n);Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;};
    try{homeBare=!h.dr;let l=(HOUSES[h.k]||HOUSES.cottage)(m);homeBare=0;L=l;computeRooms();const floor=l.floor.slice(),outside=floor.map((_,i)=>!roomAt(i%LW,Math.floor(i/LW))),fronts=Object.entries(l.walls).flatMap(([k,w])=>['a','b'].filter(q=>/^fr/.test(w[q])).map(q=>[k,q,w[q]]));
      l=L=homeDecor(h,l);floor.forEach((f,i)=>{if(outside[i])l.floor[i]=f;});for(const[k,q,p]of fronts)if(l.walls[k])l.walls[k][q]=p;computeRooms();refreshBlock();
      const hang=q=>canPlace(q.type,q.x,q.z,q.r,q),pics=h.dr?L.objs.filter(q=>OBJ[q.type].layer==='wall').map(q=>[q,hang(q)]):[];if(h.dr)L.objs=L.objs.filter(q=>OBJ[q.type].layer!=='wall'); // the belongings move in first, then the pictures go up again where there is still room
      const bring=t=>{if(STREETYARD[t])streetYard(t,h.id*53+homeHash(t));else if(!far&&(t==='catbed'||!L.objs.some(o=>o.type===t))){const o=squeeze(t);if(o)o.c=homeHash(h.id+t)%OBJ[t].cols.length;}},late=t=>h.dr&&OBJ[t].layer==='wall';
      for(const t of has)if(!late(t))bring(t);for(const[q,ok]of pics)if(!ok||hang(q))L.objs.push(q);for(const t of has)if(late(t))bring(t);
      c={sig,s:JSON.stringify(l,(k,v)=>k[0]==='_'?undefined:v)};streetBuilt.set(key,c);
    }finally{homeBare=0;Math.random=R;L=was;if(L){computeRooms();refreshBlock();}}
  }
  return JSON.parse(c.s);
}
/* ---------- and from the street it is the same house ---------- */
const streetFaces={},streetOuter=p=>/^fr|^sid|^brick$/.test(p)||Object.values(HOMEOUT).includes(p);
/** what most of the outside of this family's house is covered with */
function streetFace(h){
  const k=[G.plot,h.id,h.k,h.sty,!!h.lot].join(),was=streetFaces[h.id];if(was?.k===k)return was.p;const n={};for(const w of Object.values((h.lot||streetLot(h,1)).walls))for(const p of[w.a,w.b])if(streetOuter(p))n[p]=(n[p]||0)+1;
  const p=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'';streetFaces[h.id]={k,p};return p;
}
/** the houses one can see from here take the walls of the family that lives in them */
function streetFronts(){
  const l=laneNext();homes.forEach((o,i)=>{const h=l[LANESEAT.indexOf(i)],mesh=o[0].children[0];if(!mesh?.isMesh)return;mesh.userData.was??=mesh.material;
    const p=h?streetFace(h):'',k=PAPERS[p]?p:'';if(mesh.userData.p===k)return;mesh.userData.p=k;mesh.material=k?paperMat(k):mesh.userData.was;});
}
listen('updateLamps',()=>{if(G?.homes&&homes.length&&mode!=='title')streetFronts();});
