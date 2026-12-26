/* Rooms, part 1: what the things do that used to stand there.
   By kind, not one by one: whatever is a lamp, a rug, a picture, a side table (OBJ.as) gets it at once.
   State on the things, all of it plain values that go into the save:
     qs lamp switched by hand (0 off, 1 on) · qw last watered · qt how crooked, in degrees · qd dust · qc 1 a corner curls up
     qi what lies on it, a letter each · qj the jigsaw, in per cent · qh a hat · qn last wound · qb new battery */
const roomKind=t=>OBJ[t].as||t,roomSame=(a,b)=>lvl(a.z)===lvl(b.z)&&roomAt(Math.floor(a.x),Math.floor(a.z))===roomAt(Math.floor(b.x),Math.floor(b.z)),roomOfO=o=>roomAt(o.x+.01,o.z+.01);
/** plants: days until they are thirsty. Vases: how high the rim is */
const ROOMPLANT={plant:4,rubber:7,palm:6,cactus:26,cheese:5,fernstand:3,olive:8,hangpl:4,bonsai:3},ROOMVASE={vase:.9,tallvase:.3};
for(const t in OBJ){if(OBJ[t].pl)ROOMPLANT[t]=OBJ[t].pl;if(OBJ[t].vs)ROOMVASE[t]=OBJ[t].vs===1?.3:OBJ[t].vs;}
const roomMine=()=>!!L&&!!G&&!G.out&&!G.trip,roomGrown=p=>big(p)&&p.age!=='child';
/** 0 as it should be, 1 hangs its head, 2 brown */
const roomThirst=o=>{const t=o.type,d=ROOMPLANT[t]||(ROOMVASE[t]?5:0);if(!d||o.qw==null)return 0;const u=(G.t-o.qw)/1440/d;return u<1?0:u<(ROOMVASE[t]?1.6:2)?1:2;};
const roomLater=(o,k,v)=>{o[k]=v;roomLook(o);};
/** what is seen of all this on the thing itself */
function roomLook(o){
  if(!o._m)return;const t=o.type;
  if(ROOMPLANT[t]||ROOMVASE[t]){const n=roomThirst(o);if((o._ws||0)!==n||o._wm!==o._m){o._ws=n;o._wm=o._m;roomWilt(o,n);}}
  if(roomKind(t)==='painting'||ROOMTILT[t]){const a=(o.qt||0)*Math.PI/180,y=1.62,s=Math.sin(a)*y,m=o._m,[cx,cz]=center(o),r=o.r*Math.PI/2;m.rotation.z=a;m.position.set(cx+(o.ox||0)+s*Math.cos(r),.012+objY(o)+y*(1-Math.cos(a)),cz+(o.oz||0)-s*Math.sin(r));}
}
const ROOMTILT={poster:1,bigart:1,portrait:1,diploma:1,photos:1},roomGeo={};
/** the same leaves, hanging; made once for each kind and stage, and for each plant that exists only once */
function roomWilt(o,n){
  const one=OBJ[o.type].gen,k=one?[o.type,o.c||0,o.sd,o.sz,one==='season'?seasonNow():'','/'].join():o.type+(o.c||0),base=(one?styModel(o.type,o.c||0,o.sd,o.sz):objModel(o.type,o.c||0)).children,g=one&&!n?base.map(m=>m.geometry):roomGeo[k+n]||(roomGeo[k+n]=base.map(m=>{
    if(!n||!m.isMesh||!m.geometry.attributes.color)return m.geometry;const q=m.geometry.clone(),P=q.attributes.position,K=q.attributes.color,rim=ROOMVASE[o.type],hang=o.type==='hangpl';
    for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=K.getX(i),h=K.getY(i),b=K.getZ(i);const green=h>r*1.05&&h>b*1.05,cut=rim&&y>rim+.03;if(!green&&!cut)continue;const d=Math.hypot(x,z);
      if(cut){const u=y-rim;y=rim+u*(n>1?.5:.8)-d*(n>1?.5:.2);const w=1+u*(n>1?1.5:.7);x*=w;z*=w;}else if(hang)y+=(2-y)*(y<1.9?.18*n:0);else{y=Math.max(.05,y-Math.pow(d,1.15)*(n>1?1:.45));x*=1-.1*n;z*=1-.1*n;}
      const e=n>1?.8:.38;K.setXYZ(i,lerp(r,.27,e),lerp(h,.17,e),lerp(b,.06,e));P.setXYZ(i,x,y,z);}
    return q;}));
  o._m.children.slice(0,base.length).forEach((m,i)=>{if(m.isMesh)m.geometry=g[i];});
}
buildHook('meshObj',(g,o)=>{const m=g(o);o._wm=null;roomLook(o);return m;});

/* ---------- light: switches for one lamp, a room or the house, and nobody leaves it on for the furniture ---------- */
let roomNight=0,roomUp=new Set();
const roomFlame=t=>t==='candle'||t==='candelab',roomLit=o=>OBJ[o.type].light&&(OBJ[o.type].cat==='light'||roomFlame(o.type))&&!OBJ[o.type].fire;
/** is this lamp out? In the evening they go on by themselves; candles only burn for somebody, and when the whole house sleeps it is dark */
function roomDark(o){if(o.qs===0)return true;if(o.qs===1)return false;const r=roomOfO(o);if(!r)return false;if(roomFlame(o.type))return!(o.ql>G.t)&&!roomUp.has(r);return roomNight&&!roomUp.has(r)&&o.type!=='nightlight';}
buildHook('candleLit',(g,o)=>!G||G.out?g(o):o.qs===0||(OBJ[o.type].warm&&!roomFlame(o.type)?false:g(o)||roomDark(o)));
{const sw=(l,v)=>{for(const o of l)if(v==null)delete o.qs;else o.qs=v;snd('switch',l[0]&&{x:l[0].x,z:l[0].z});};
ACTS.lampsw={n:'The light',ic:'💡',ok:()=>!G.out&&(hourDark()||hour()>16),*gen(){},to(p,o){
  const all=L.objs.filter(roomLit),here=all.filter(q=>roomOfO(q)===roomOfO(o)&&lvl(q.z)===lvl(o.z)),off=q=>q.length&&q.every(e=>roomDark(e)),it=(l,on,out,ic)=>({n:off(l)?on:out,ic,f:()=>sw(l,off(l)?1:0)}),l=[it([o],'This one on','This one off','💡')];
  if(here.length>1)l.push(it(here,'The whole room on','The whole room off','🛋️'));l.push(it(all,'The whole house on','The whole house off','🏠'));if(all.some(q=>q.qs!=null))l.push({n:'By themselves again',ic:'🌙',f:()=>sw(all,null)});return l;}};}

/* ---------- things that lie about ---------- */
/** letters in o.qi: c cup, g glass, m magazine, b book, v chopping board */
const roomPut=(o,c,max=4)=>{if(!o||(o.qi||'').length>=max)return;o.qi=(o.qi||'')+c;},roomTake=(o,c)=>{if(o?.qi?.includes(c)){o.qi=o.qi.replace(c,'');return true;}return false;};
/** the low table or side table within reach of p */
const roomTable=(p,d=2.6)=>L.objs.filter(o=>['coffee','nightstand'].includes(roomKind(o.type))&&!o.fire&&roomSame(p,o)).map(o=>[Math.hypot(center(o)[0]-p.x,center(o)[1]-p.z),o]).filter(e=>e[0]<d).sort((a,b)=>a[0]-b[0])[0]?.[1];
/** a seat from which one reaches o: [seat, place on it] */
function roomSeat(p,o,d=2.3){const[X,Z]=center(o);let b=null,bs=d;for(const s of L.objs){if(!['sofa','armchair','recliner','bench','chair'].includes(asT(s))||s.broken||s.fire||!roomSame(s,o))continue;const i=openSeat(p,s);if(i<0)continue;const[x,z]=center(s),f=dirOf(s.r),e=Math.hypot(x-X,z-Z);if(e<bs&&(X-x)*f[0]+(Z-z)*f[1]>.3){bs=e;b=[s,i];}}return b;}
/** do the feet reach the table from that place? With a free tile in between they would hang in the air */
const roomReach=(o,s,i)=>{const q=OBJ[s.type].slots[i]?.on;if(!q)return false;const[x,z]=toWorld(s,q[0],q[2]),[X,Z]=center(o),f=dirOf(s.r),l=o.r%2===s.r%2;return(X-x)*f[0]+(Z-z)*f[1]-(l?.35:.7)<1&&Math.abs((X-x)*f[1]-(Z-z)*f[0])<(l?.85:.45);};
const roomSpots={coffee:[[0,.1],[-.13,-.15],[.17,-.08],[.05,.24]],nightstand:[[.17,.1],[-.17,.12],[.19,-.12]],counter:[[0,.12]],dresser:[[0,.1]],table:[[.3,.2],[-.3,.2],[.3,-.18]]};
const ROOMBITS={
  c:()=>[Lt([[0,0],[.03,0],[.036,.075],[.032,.075],[.027,.012],[0,.012]],'cer:#4aa3d8',0,.006,0,14),C(.031,.002,'plas:#5a3a26',0,.055,0),playTorus(.02,.005,'cer:#4aa3d8',.045,.045,0,0,0,10),C(.055,.006,'cer:#fffdf6',0,0,0)],
  g:()=>[Lt([[0,0],[.028,0],[.034,.1],[.031,.1],[.026,.01],[0,.01]],glass('#dff2f8',.45),0,0,0,14),C(.029,.06,glass('#bfe3ee',.5),0,.012,0)],
  m:()=>[rot(B(.2,.008,.27,'plas:#e8604c',0,0,0),0,.25),rot(B(.13,.002,.1,'plas:#f7f3ea',0,.008,-.04),0,.25),rot(B(.14,.002,.02,'plas:#f2c230',0,.008,.07),0,.25)],
  b:()=>[rot(B(.15,.03,.21,'lea:#3f6f8a',0,0,0),0,-.3),rot(B(.14,.024,.2,'plas:#fbf6ea',.006,.003,0),0,-.3)],
  v:()=>[R(.36,.02,.24,'wood:#c98f55',0,0,0,.02),[0,1,2,3].map(i=>rot(C(.026-i*.002,.012,'plas:#f2852b',-.1+i*.03,.02,.04),.2)),[0,1,2,3,4].map(i=>S(.022,'leaf:#5f9a45',.06+i%2*.04,.036,-.05+i*.022,1,.7,1)),S(.036,'plas:#d9402f',.1,.045,.07),rot(B(.2,.003,.03,STEEL,-.02,.021,-.075),0,.1),rot(B(.09,.014,.02,INK,.12,.021,-.061),0,.1)],
};
const roomBits=(o,kind)=>{const y=roomTopOf(o.type),g=new THREE.Group();[...(o.qi||'')].forEach((c,i)=>{const s=roomSpots[kind][i];if(!s||!ROOMBITS[c])return;const m=geoObj('rb'+c,ROOMBITS[c]);m.position.set(s[0],y,s[1]);m.rotation.y=i*1.9+o.id;if(c==='v')m.rotation.y=0;g.add(m);});return g;};
/** the height of the bare top, measured beside whatever is part of the model */
const roomTops={},roomTopOf=t=>roomTops[t]??=(()=>{const m=objModel(t);m.updateMatrixWorld(true);const h=[];for(const[x,z]of roomSpots[roomKind(t)]||[[0,0]]){ray.set(v3.set(x,3,z),new THREE.Vector3(0,-1,0));h.push(3-(ray.intersectObject(m,true)[0]?.distance??3));}return h.sort((a,b)=>a-b)[0];})();
const roomJig=(o,g)=>{const n=1+Math.floor(o.qj/8.4),y=roomTopOf(o.type),m=geoObj('rj'+n,()=>Array.from({length:24},(_,i)=>{const on=(i*5)%24<(n-1)*2,x=i%6,z=Math.floor(i/6),c=z<1?'#8fc9e8':z<3?(x===4?'#e8604c':'#f2d9a0'):'#4c8a4a';return on?B(.074,.007,.074,c,-.19+x*.076,0,-.115+z*.076):rot(B(.045,.007,.045,c,-.4+((i*11)%9)*.1,0,(i%2?1:-1)*(.21+(i%3)*.035)),0,i);}));m.position.y=y+.002;g.add(m);return g;};
PLAYX.coffee={on:o=>o.qi||o.qj?(o.qi||'')+'|'+(o.qj?1+Math.floor(o.qj/8.4):0):0,mk:o=>{const g=o.qj?new THREE.Group():roomBits(o,'coffee');return o.qj?roomJig(o,g):g;}};
PLAYX.nightstand={on:o=>o.qi||0,mk:o=>roomBits(o,'nightstand')};PLAYX.counter={on:o=>o.qi&&!L.objs.some(q=>q!==o&&q.y&&q.x===o.x&&q.z===o.z)?o.qi:0,mk:o=>roomBits(o,'counter')};PLAYX.island=PLAYX.counter;
PLAYX.rug={on:o=>o.qc&&!o._hid?1:0,mk:o=>geoObj('curl'+o.type+(o.c||0),()=>{const b=new THREE.Box3().setFromObject(objModel(o.type)),q=Math.SQRT1_2,D=.34,R=.14,X=b.max.x-.01-D*q,Z=b.max.z-.01-D*q,c=OBJ[o.type].cols[o.c||0]||'#a8483e',cl=/^#/.test(c)?c:'#b9a27c',at=(u,v)=>{const a=v*D/R,w=(u-.5)*2*D*(1-v)*.98,d=R*Math.sin(a);return[X+(d+w)*q,b.max.y+.004+R*(1-Math.cos(a)),Z+(d-w)*q];};return[roomSheet('c'+o.type,8,14,at,shade('fab:'+cl,.9)),roomSheet('d'+o.type,1,1,(u,v)=>{const w=(u-.5)*2*D*(1-v);return[X+(v*D+w)*q,b.max.y+.002,Z+(v*D-w)*q];},shade('fab:'+cl,.3))];})};
/** hats for heads of stone: [height, how large] */
const ROOMHEAD={statue:[1.795,1,.01],bust:[.375,.66,0],armour:[0,1.05,0],selfstatue:[0,1,0]},ROOMHATS=[
  ()=>[C(.19,.012,'fab:#e2c27a',0,0,0),Lt([[0,.13],[.07,.125],[.1,.09],[.105,0]],'fab:#e2c27a',0,0,0,20),C(.108,.03,'fab:#c9302c',0,.01,0)],
  ()=>[cone(.1,.26,'plas:#4aa3d8',0,0,0,18),S(.03,'fab:#f2c230',0,.27,0),[0,1,2,3,4].map(i=>S(.014,'plas:#fffdf6',Math.cos(i*2.4)*.07*(1-i*.14),.05+i*.035,Math.sin(i*2.4)*.07*(1-i*.14)))],
  ()=>[S(.112,'fab:#c9302c',0,.03,0,1,.8,1),C(.118,.045,'fab:#f3efe6',0,0,0),S(.04,'fab:#f3efe6',0,.135,0)],
  ()=>[Lt([[.18,0],[.17,.014],[.1,.018],[.098,.2],[0,.205]],'fab:#2c2e35',0,0,0,24),C(.101,.03,'fab:#c9302c',0,.02,0)]];
for(const t in ROOMHEAD)PLAYX[t]={on:o=>o.qh||0,mk:(o,n)=>{const[y,s,z]=ROOMHEAD[t],m=geoObj('hat'+n,ROOMHATS[n-1]),b=y?0:new THREE.Box3().setFromObject(objModel(t)).max.y-.06;m.position.set(0,(y||b)-.02,z);m.scale.setScalar(s);m.rotation.set(.05,.4,n%2?.12:-.14);return m;}};

/* ---------- small acts. ready: does the thing want it · w: how much p feels like it unasked, 0 never · seldom, in character ---------- */
const roomSay=(p,k,lv,A,v)=>playSay(p,k,lv,A,v),roomDust=(x,y,z,n,c=['#cbbfa6','#e4dac6'])=>burst(x,y,z,n,c,{v:.7,up:.5,g:.2,size:.16,life:1.2,glow:.25});
const roomGarden=()=>L.objs.some(o=>['roses','flowerbed','wildfl','lavender'].includes(o.type)&&!roomOfO(o))&&!isWinter();
const roomBest=(o,l)=>l.filter(q=>q.hh&&big(q)&&!q.away&&!asleep(q));
/** beside the thing, looking at it, then g(p, thing, its middle) */
const roomFront=(p,o)=>{const[a,b]=dirOf(o.r);if(OBJ[o.type].layer==='wall'){const l=[[o.x,o.z],[o.x+a,o.z+b]].filter(c=>walkable(...c)).slice(0,1);return l[0]?l:cellsAround(o);}const l=cellsOf(o).map(c=>[c[0]+a,c[1]+b]).filter(c=>!cellsOf(o).some(e=>e[0]===c[0]&&e[1]===c[1])),ok=cellsAround(o);const f=l.filter(c=>ok.some(e=>e[0]===c[0]&&e[1]===c[1])&&!G.people.some(q=>q!==p&&!q.away&&Math.floor(q.x)===c[0]&&Math.floor(q.z)===c[1]));return f.length&&findPath(Math.floor(p.x),Math.floor(p.z),f)?f:ok;};
const roomBy=g=>function*(p,o,x,A){if(!(yield*goto(p,roomFront(p,o))))return noWay(p,o);yield*ownSpot(p);if(!L.objs.includes(o)||o.broken||o.fire)return;let[X,Z]=center(o);if(OBJ[o.type].layer==='wall'){const f=dirOf(o.r);X-=f[0]*.8;Z-=f[1]*.8;}p.face=angTo(p,X,Z);yield*g(p,o,X,Z,A);};
const ROOMACT={
  /* plants and flowers */
  drinkpl:{n:'Water the plants',ic:'🪴',on:Object.keys(ROOMPLANT),ok:(p,o)=>big(p)&&(G.t-(o.qw??0))/1440>ROOMPLANT[o.type]*.3,ready:o=>(G.t-o.qw)/1440>ROOMPLANT[o.type]*.85,w:(p,o)=>4+p.pers.neat*.35+hobbyLv(p,'nature')*.6+(roomThirst(o)>1?3:0),
    *gen(p,o,x,A){let n=0,w=0;const l=[o,...L.objs.filter(q=>q!==o&&ROOMPLANT[q.type]&&lvl(q.z)===lvl(o.z)&&q.qw!=null&&(G.t-q.qw)/1440>ROOMPLANT[q.type]*.45).sort((a,b)=>way(p,a)-way(p,b))].slice(0,A?.auto?5:9);
      for(const q of l){if(!L.objs.includes(q)||!(yield*goto(p,cellsAround(q)))){if(q===o)return noWay(p,o);continue;}p.face=angTo(p,...center(q));snd('water',p);yield*wait(p,1.8,{pose:OBJ[q.type].layer==='ceil'?'reach':'pour',prop:'can'});if(!L.objs.includes(q))continue;const s=roomThirst(q);if(s>1)w++;roomLater(q,'qw',G.t-(s>1?ROOMPLANT[q.type]*1440*1.05:0));n++;if(q.type==='cactus')bubble(p,'🌵');}
      if(n){if(hobbyLv(p,'nature')>3)p.needs.fun=clamp(p.needs.fun+8);roomSay(p,'drinkpl',w?1:n>2?3:2,A);}}},
  freshfl:{n:'Put in fresh flowers',ic:'💐',on:Object.keys(ROOMVASE),nm:()=>roomGarden()?'Put in flowers from the garden':`Put in fresh flowers (${money(6)})`,ok:(p,o)=>big(p)&&G.t-(o.qw??0)>1440*2&&(roomGarden()||G.money>=6),ready:o=>roomThirst(o)>0,w:p=>2+p.pers.nice*.5+p.pers.neat*.3,
    *gen(p,o,x,A){if(roomGarden()){const b=L.objs.filter(q=>['roses','flowerbed','wildfl','lavender'].includes(q.type)).sort((a,b)=>way(p,a)-way(p,b))[0];if(b&&(yield*goto(p,cellsAround(b)))){p.face=angTo(p,...center(b));yield*wait(p,3,{pose:'crouch',r:{fun:.8}});p._carry='rose';}}else pay(-6);
      try{if(!(yield*goto(p,cellsAround(o))))return noWay(p,o);p.face=angTo(p,...center(o));snd('water',p);yield*wait(p,2.5,{pose:'cook'});}finally{p._carry=null;}if(!L.objs.includes(o))return;roomLater(o,'qw',G.t);const[X,Z]=center(o);burst(X,objY(o)+(ROOMVASE[o.type]||.3)+.3,Z,8,['#e58bb0','#f2b84b','#fff8ec'],{v:.4,up:.5,g:1,size:.05});
      for(const q of present())if(q.hh&&q!==p&&big(q)&&!asleep(q)&&roomSame(q,p)){bubble(q,'🌷');q.needs.fun=clamp(q.needs.fun+5);changeRel(q,p,1.5,1);}roomSay(p,'freshfl',p.pers.nice>5?3:2,A);}},

  /* pictures */
  gazepic:{n:'Look at it for a while',ic:'🖼️',on:['painting','poster','bigart','portrait'],v:1,ok:big,ad:{fun:9},auto:(p,o)=>p.fv===o.id?3:0,taste:p=>(1.2+hobbyLv(p,'art')*.25),oft:2,
    *gen(p,o,x,A){const f=dirOf(o.r);if(!(yield*goto(p,[[o.x+f[0],o.z+f[1]],[o.x,o.z]])))return noWay(p,o);const[X,Z]=center(o);p.face=angTo(p,X-f[0]*.6,Z-f[1]*.6);const like=(p.id*31+o.id*17+homeHash(o.type))%10,fav=p.fv===o.id;
      yield*wait(p,fav?9:5,{pose:pick(['ponder','folded']),r:{fun:fav?2:like>6?1.4:.6,comfort:fav?1:.2}});if(!L.objs.includes(o))return;
      if(Math.abs(o.qt||0)>1.5&&p.pers.neat>4){yield*wait(p,1.4,{pose:'hangpic'});roomLater(o,'qt',0);bubble(p,'📐');return;}
      if(p.hh&&!fav&&like>7&&!L.objs.some(q=>q.id===p.fv)){p.fv=o.id;bubble(p,'💗');playOnce(p,'fvpic','🖼️','Has a favourite picture and will not say why');return roomSay(p,'gazepic',3,A);}bubble(p,fav?'💗':like>6?'😍':like<2?'🙄':'🤔');const h=!p.hh&&fam().find(q=>!q.away&&big(q)&&roomSame(q,p));if(h){changeRel(p,h,like>4?2:-1,.5);if(like<2)bubble(h,'😳');}else if(like<1)roomSay(p,'gazepic',0,A,{bad:0});}},
  hangit:{n:'Hang it straight',ic:'📐',on:['painting',...Object.keys(ROOMTILT)],ok:(p,o)=>roomGrown(p)&&Math.abs(o.qt||0)>1,ready:o=>Math.abs(o.qt||0)>1.5,w:p=>p.pers.neat>4?p.pers.neat-.5:0,
    *gen(p,o,x,A){const f=dirOf(o.r);if(!(yield*goto(p,[[o.x,o.z],[o.x+f[0],o.z+f[1]]])))return noWay(p,o);p.face=angTo(p,center(o)[0]-f[0]*.6,center(o)[1]-f[1]*.6);yield*wait(p,1.8,{pose:'hangpic'});if(p.pers.neat<8||chance(.7))roomLater(o,'qt',0);else roomLater(o,'qt',-.8);yield*wait(p,1.2,{pose:'hips'});bubble(p,'📐');roomSay(p,'hangit',2,A);}},

  /* low tables */
  feetup:{n:'Put the feet up',ic:'🦶',on:['coffee'],nm:(p,o)=>{const s=roomSeat(p,o);return s&&!roomReach(o,s[0],s[1])?'Stretch out the legs':'Put the feet up';},ok:(p,o)=>roomGrown(p)&&!o.qj&&(!!roomSeat(p,o)||p._use===o),ad:{comfort:34},auto:p=>worn(p)?-99:0,taste:p=>(5.4-p.pers.neat*.35-p.pers.active*.2),oft:2,v:0,
    *gen(p,o,x,A){const s=roomSeat(p,o);if(!s||!(yield*use(p,s[0],s[1])))return;const s0=G.t,near=roomReach(o,s[0],p._on?.si[0]??s[1]);let told=0;yield*wait(p,35,{pose:near?'feetup':'feetout',r:{comfort:1.9*Qo(s[0]),fun:.25,energy:.05},until:()=>told>1||p.needs.comfort>97&&G.t-s0>10,tick:dt=>{if(near&&!told&&chance(dt*.12)){const q=present().find(q=>q!==p&&q.hh&&roomGrown(q)&&q.pers.neat>6&&!asleep(q)&&roomSame(q,p));if(q&&q.pers.neat>p.pers.neat+2){told=chance(.5)?2:1;bubble(q,'🦶');changeRel(q,p,-2.5,-.4);if(told>1)bubble(p,'🙄');roomSay(p,'feetup',told>1?0:1,A,{q:q.first,bad:0});}}}});if(!told&&!A?.auto)roomSay(p,'feetup',2,A);}},
  leafmag:{n:'Leaf through a magazine',ic:'🗞️',on:['coffee','nightstand'],ok:(p,o)=>p.age!=='toddler'&&big(p)&&!!roomSeat(p,o),ad:{fun:13,comfort:6},taste:p=>(1.3+p.pers.outgoing*.08),oft:2,v:1,
    *gen(p,o,x,A){const s=roomSeat(p,o);if(!s||!(yield*use(p,s[0],s[1])))return;roomTake(o,'m');yield*wait(p,14,{pose:'sitread',prop:'paper',r:{fun:.9,comfort:.6*Qo(s[0])},until:()=>worn(p)});roomPut(o,'m');if(chance(.25))selfPickUp(p,.6);if(!A?.auto)roomSay(p,'leafmag',2,A);}},
  cleartb:{n:'Clear it',ic:'🧽',on:['coffee','nightstand'],ok:(p,o)=>big(p)&&!!o.qi&&!o.qj,ready:o=>(o.qi||'').length>1,w:(p,o)=>p.pers.neat>3?p.pers.neat*.7+o.qi.length*.7-1:0,
    *by(p,o,x,z){const n=(o.qi||'').length,cups=/[cg]/.test(o.qi||'');yield*wait(p,1+n*.5,{pose:'scrub',prop:'rag',skill:'cleaning'});o.qi='';refreshRooms();p.needs.room=clamp(p.needs.room+4);if(cups){p._carry='cup';try{yield*washUp(p);}finally{p._carry=null;}}roomSay(p,'cleartb',n>3?1:2,p._cur?.a);}},
  tablejig:{n:'Do the jigsaw on the table',ic:'🧩',on:['coffee'],nm:(p,o)=>o.qj?'Puzzle on':'Spread out a jigsaw',ok:(p,o)=>big(p)&&(o.qj>0||!L.objs.some(q=>q.qj>0)&&!/[cg]/.test(o.qi||'')),ad:{fun:24},auto:(p,o)=>o.qj?1.5:G.rjN>G.t||p.pers.active>5?-99:-2,taste:p=>(1.5+(10-p.pers.active)*.22+(p.age==='elder'?1.4:0)),oft:2,
    *gen(p,o,x,A){if(!(yield*goto(p,cellsAround(o))))return noWay(p,o);yield*ownSpot(p);p.face=angTo(p,...center(o));if(!o.qj){o.qj=1;o.qi='';}p._use=o;const s0=G.t;let end=0;
      yield*wait(p,A?.auto?32:70,{pose:'puzzle',skill:'logic',rate:.6,r:{fun:.9},until:()=>end||!L.objs.includes(o)||!o.qj||worn(p)||enough(p,s0),tick:dt=>{if((o.qj+=dt*(.32+p.skills.logic*.035))>=100)end=1;if(chance(dt*.06))bubble(p,pick(['🧩','🤔','🔎']));}});
      if(!end){if(G.t-s0>20)ev(p,'do:jigsaw');return;}o.qj=0;G.rjN=G.t+1440*4;const miss=chance(.25);bubble(p,miss?'😱':'🧩');p.needs.fun=clamp(p.needs.fun+16);ev(p,'do:jigsaw');roomSay(p,'tablejig',miss?0:4,A&&{...A,auto:0},{bad:0});}},

  /* counters */
  leanct:{n:'Lean on it and talk',ic:'🗨️',on:['counter'],v:1,ok:(p,o)=>roomGrown(p)&&!!roomCook(p,o),ad:{social:20,fun:4},auto:(p,o)=>5+p.pers.outgoing*.35,taste:p=>playOft(p,'leanct')*(1.5+p.pers.outgoing*.15),
    *gen(p,o,x,A){const q=roomCook(p,o);if(!q||!(yield*goto(p,roomFront(p,o))))return;yield*ownSpot(p);playOft(p,'leanct',1);const[X,Z]=center(o);p.face=angTo(p,X,Z);let n=0;const s0=G.t;yield*wait(p,22,{pose:'ctlean',r:{social:1.1,comfort:.3},until:()=>G.t-s0>4&&!roomCook(p,o),tick:dt=>{q.needs.social=clamp(q.needs.social+dt*1.1);q.needs.fun=clamp(q.needs.fun+dt*.5);if(chance(dt*.22)){n++;bubble(n%2?p:q,pick(['🍲','🗞️','😄','🌦️','🤷','👀','🧂']));}}});changeRel(p,q,2+n*.4,1.2);changeRel(q,p,2+n*.4,1.2);if(p.pers.playful>6&&chance(.3)){bubble(p,'😋');bubble(q,'🥄');}roomSay(p,'leanct',2,A,{q:q.first});}},
  prepveg:{n:'Chop the vegetables',ic:'🥕',on:['counter'],ok:(p,o)=>big(p)&&p.age!=='child'&&G.stock>=2&&!(G.prep?.t>G.t)&&!o.qi,auto:()=>-99,ready:()=>hour()>14&&hour()<18&&!(G.prep?.t>G.t)&&G.stock>=8,w:p=>hobbyLv(p,'cook')>2||p.skills.cooking>4?5:0,
    *by(p,o,x,z){yield*wait(p,9,{pose:'cook',skill:'cooking',rate:.8});if(o.qi)return;o.qi='v';const lv=playLv(p,'cooking');G.prep={t:G.t+420,o:o.id,q:lv<1?.4:.8+lv*.3};if(lv<1)bubble(p,'🩹');roomSay(p,'prepveg',lv<1?0:2,p._cur?.a,{bad:0});}},

  /* rugs */
  lierug:{n:'Lie on the rug',ic:'☁️',on:['rug'],ok:(p,o)=>big(p)&&!!roomRugSpot(p,o),ad:{comfort:14,fun:14},auto:p=>worn(p)?-99:0,taste:p=>(p.age==='elder'?.2:p.age==='adult'?1.1:2.6)*(1.5-p.pers.neat*.07),oft:2,
    *gen(p,o,x,A){const c=roomRugSpot(p,o);if(!c||!(yield*goto(p,[c])))return;hopIn(p,c[0],c[1],o.r*Math.PI/2);{const[X,Z]=center(o),f=dirOf(o.r),e=clamp((X-p.x)*f[0]+(Z-p.z)*f[1],-.5,.5);p.x+=f[0]*e;p.z+=f[1]*e;}const s0=G.t;try{yield*wait(p,A?.auto?18:35,{pose:'ruglie',r:{comfort:1,fun:.9,energy:.04},until:()=>enough(p,s0),tick:dt=>{if(chance(dt*.06))bubble(p,pick(['☁️','🎶','🕸️','💭','🐇']));}});}finally{release(p);}roomSay(p,'lierug',o.qd>5?0:2,A,{bad:0});if(o.qd>5)bubble(p,'🤧');}},
  beatrug:{n:'Beat the rug outside',ic:'💨',on:['rug'],ok:(p,o)=>roomGrown(p)&&roomOfO(o)>0&&(o.qd||0)>1&&!hourDark()&&!raining()&&!snowing(),ready:o=>(o.qd||0)>5&&roomOfO(o)>0&&!hourDark()&&!raining()&&!snowing(),w:(p,o)=>p.pers.neat>4?p.pers.neat*.6+Math.min(3,o.qd*.2):0,
    *gen(p,o,x,A){if(!(yield*goto(p,cellsOf(o).concat(cellsAround(o)))))return noWay(p,o);yield*wait(p,1.5,{pose:'crouch'});const c=lawnCell(p,1);if(!c)return bubble(p,'🤷');o._hid=1;const big1=(o.qd||0)>9;p._walkas='carryup';p._gear='rugroll';let n=0,bar=null;
      try{if(!(yield*goto(p,[c])))return;p._walkas=p._gear=null;p.face=0;bar=roomHang(o,p);yield*wait(p,9,{pose:'beatrug',skill:'body',rate:.6,r:{fun:.5},tick:dt=>{n-=dt;if(n<0){n=.75;roomDust(p.x+.1,1.05,p.z+.5,5);snd('thud1',p);}}});
        for(const q of present())if(q!==p&&!roomAt(q.x,q.z)&&dist(p,q)<4){bubble(q,'🤧');}if(!L.objs.includes(o))return;o.qd=0;if(p._mood<25)p.needs.fun=clamp(p.needs.fun+10);bar.removeFromParent();p._walkas='carryup';p._gear='rugroll';yield*goto(p,cellsOf(o).concat(cellsAround(o)));p._walkas=p._gear=null;yield*wait(p,1.5,{pose:'crouch'});}finally{bar?.removeFromParent();p._walkas=p._gear=null;o._hid=0;}o.qc=0;refreshRooms();roomSay(p,'beatrug',p._mood<25?1:big1?3:2,A);}},
  smooth:{n:'Flatten the corner',ic:'🧶',on:['rug'],ok:(p,o)=>big(p)&&!!o.qc,ready:o=>!!o.qc,w:p=>p.pers.neat>3?p.pers.neat*.7:0,*gen(p,o,x,A){if(!(yield*goto(p,cellsOf(o).slice(-1).concat(cellsOf(o)))))return noWay(p,o);yield*wait(p,1.6,{pose:'crouch'});o.qc=0;bubble(p,'👍');}},

  /* clocks, alarms, silent company */
  windclock:{n:'Wind the clock',ic:'🕰️',on:['gclock','cuckoo'],ok:(p,o)=>roomGrown(p)&&G.t-(o.qn??0)>1440,ready:o=>G.t-(o.qn??G.t)>1440*4.5,w:(p,o)=>(p.age==='elder'?3:0)+p.pers.neat*.5+(roomStopped(o)?2:0),
    *by(p,o,x,z){const s=roomStopped(o);snd('ratch',p);yield*wait(p,3,{pose:'reach',tick:dt=>{if(chance(dt*1.2))snd('ratch',p);}});o.qn=G.t;roomClock(o);roomSay(p,'windclock',s?3:2,p._cur?.a);}},
  battery:{n:'Change the battery',ic:'🔋',on:['smoke'],ok:(p,o)=>roomGrown(p)&&G.t-(o.qb??G.t)>1440*9&&G.money>=4,ready:o=>G.t-(o.qb??G.t)>1440*14,w:p=>9,*by(p,o,x,z){yield*wait(p,4,{pose:'reach',skill:'mechanical'});pay(-4);o.qb=G.t;snd('ding',p);bubble(p,'🔋');roomSay(p,'battery',2,p._cur?.a);}},
  hat:{n:'Put a hat on it',ic:'🎩',on:Object.keys(ROOMHEAD),v:1,ok:(p,o)=>big(p)&&!!ROOMHEAD[o.type]&&!o.qh,ready:o=>ROOMHEAD[o.type]&&!o.qh&&(G.hatN||0)<G.t,w:p=>p.pers.playful>6?p.pers.playful*.55+(p.age==='child'?2:0):0,
    *by(p,o,x,z){yield*wait(p,2.5,{pose:'reach'});o.qh=irnd(1,ROOMHATS.length);o.qhd=day();G.hatN=G.t+1440*3;bubble(p,'😄');p.needs.fun=clamp(p.needs.fun+9);for(const q of present())if(q!==p&&big(q)&&!asleep(q)&&roomSame(q,p)){const y=q.pers.playful+q.pers.nice>9;bubble(q,y?'😂':'🙄');q.needs.fun=clamp(q.needs.fun+(y?7:0));changeRel(q,p,y?2:-1,.4);}roomSay(p,'hat',2,p._cur?.a);}},
  unhat:{n:'Take the hat off again',ic:'🎩',on:Object.keys(ROOMHEAD),ok:(p,o)=>big(p)&&!!o.qh,ready:o=>o.qh&&day()-(o.qhd||0)>1,w:p=>p.pers.neat>6&&p.pers.playful<6?6:0,*by(p,o,x,z){yield*wait(p,1.8,{pose:'reach'});o.qh=0;bubble(p,'😌');}},
  feedfish:{n:'Feed the fish',ic:'🐟',on:['goldfish'],ok:(p,o)=>big(p),ready:o=>(o.qf||0)<2&&o.qfd!==day()||o.qfd===day()&&chance(.1),w:p=>3+p.pers.nice*.3+(p.age==='child'?3:0),
    *by(p,o,x,z){yield*wait(p,2.4,{pose:'cook'});if(o.qfd!==day()){o.qfd=day();o.qf=0;}o.qf++;o.qg=Math.min(12,(o.qg||0)+(o.qf>1?.5:.12));burst(x,objY(o)+.26,z,5,['#c98f55'],{v:.12,up:.1,g:.8,size:.02});bubble(p,'🐟');roomSay(p,'feedfish',o.qf>2?0:2,p._cur?.a,{n:o.qf,bad:0});}},
  showoff:{n:'Tell how it was won',ic:'🏆',on:['trophy','prizepump','pumpcup'],ok:(p,o)=>big(p)&&!!roomCrowd(p,o),ready:o=>present().some(q=>!q.hh&&q.visit>G.t),w:p=>p.pers.outgoing>6?p.pers.outgoing*.5:0,
    *by(p,o,x,z){const q=roomCrowd(p,o);yield*wait(p,7,{pose:'speech',skill:'charisma',r:{fun:1,social:1}});if(!q||q.away)return;const lv=playLv(p,'charisma',(q.pers.nice-6)*.2);bubble(q,lv>1?'👏':'🥱');changeRel(q,p,lv*2-3,lv>1?1:0);roomSay(p,'showoff',lv,p._cur?.a,{q:q.first,bad:0});}},
  sweepfl:{n:'Sweep the floor',ic:'🧹',on:['broom'],ok:(p,o)=>big(p)&&p.age!=='child'&&roomOfO(o)>0,ready:o=>o.day!==day()&&hour()>9&&hour()<19&&!L.objs.some(q=>q.type==='hoover'),w:p=>p.pers.neat>5?p.pers.neat*.7:0,
    *gen(p,o,x,A){if(!(yield*goto(p,cellsAround(o))))return noWay(p,o);o.day=day();o._hid=1;const R=playInhouse(p,o);try{for(const c of playSpots(p,A?.auto?4:7,R)){if(!(yield*goto(p,[c])))continue;yield*wait(p,2.4,{pose:'sweep',prop:'broom',skill:'cleaning',tick:dt=>{if(chance(dt))roomDust(p.x+Math.sin(p.face)*.6,.1,p.z+Math.cos(p.face)*.6,2);}});}for(const q of L.objs)if((q.dirt||q.qd)&&R([q.x,q.z])){if(q.dirt)q.dirt*=.8;if(q.qd)q.qd*=.6;}}finally{o._hid=0;}p.needs.room=clamp(p.needs.room+8);roomSay(p,'sweepfl',2,A);}},

  /* at the bed */
  drawer:{n:'See what is in the drawer',ic:'🗄️',on:['nightstand'],ok:big,ad:{fun:5},auto:(p,o)=>o.qr===day()?-99:0,taste:p=>.9*playOft(p,'drawer')**2,
    *by(p,o,x,z){yield*wait(p,4,{pose:'crouch',r:{fun:.8}});const old=o.qr===day();o.qr=day();if(old||chance(.45)){bubble(p,pick(['🤷','🧦','🔑','🧾']));return;}const i=irnd(0,4);if(i===0){const n=irnd(2,9);pay(n);}else if(i===1){p.needs.hunger=clamp(p.needs.hunger+6);p.needs.fun=clamp(p.needs.fun+8);}else p.needs.fun=clamp(p.needs.fun+7);bubble(p,['🪙','🍫','💌','🔦','🧦'][i]);roomSay(p,'drawer',i,p._cur?.a,{bad:0});}},
};
/** who cooks near the counter o, and could do with company */
const roomCook=(p,o)=>G.people.find(q=>q!==p&&!q.away&&!q.svc&&q._pose==='cook'&&['dinner','meal','bake','makejam','whisk','serve'].includes(q._cur?.a.key)&&roomSame(q,o)&&Math.hypot(q.x-o.x-.5,q.z-o.z-.5)<4.5);
const roomCrowd=(p,o)=>present().find(q=>q!==p&&big(q)&&!q.svc&&!asleep(q)&&!q._hold&&roomSame(q,o));
/** a tile of the rug where one can lie down without a table on the stomach */
const roomRugSpot=(p,o)=>{const l=cellsOf(o),t=new Set([...taken(p),...petAll().filter(q=>petHere(q)&&!q.on).map(q=>pi(Math.floor(q.x),Math.floor(q.z)))]),f=dirOf(o.r),ok=c=>walkable(...c)&&cost[pi(...c)]<2&&!t.has(pi(...c));return l.filter(c=>ok(c)&&(ok([c[0]+f[0],c[1]+f[1]])||ok([c[0]-f[0],c[1]-f[1]]))).sort((a,b)=>roomMid(o,a)-roomMid(o,b)||Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0];},roomMid=(o,c)=>{const[X,Z]=center(o);return Math.round(Math.hypot(c[0]+.5-X,c[1]+.5-Z)*4);};
const roomStopped=o=>G.t-(o.qn??G.t)>1440*6;
/** a clock that has run down stands still, hands, pendulum, bird and all */
function roomClock(o){const u=o._m?.userData;if(!u)return;if(roomStopped(o)){if(u.h){u.h0=u.h;u.h=null;}}else if(u.h0){u.h=u.h0;u.h0=null;}}

const roomDoing=[];
/** one small thing at a time: after it p leaves the furniture alone for some hours, and the whole house for a while */
let roomPause=0;const roomDid=p=>{p._rmT=G.t+rnd(140,280);roomPause=G.t+rnd(12,30);};
/** free will thinks of the small things only every other time, and not at all while p has a pause: that also keeps it fast */
let roomAsk=0;buildHook('decide',(g,p)=>{roomAsk=p._rmT>G.t||chance(.45)?1:0;try{return g(p);}finally{roomAsk=0;}});
/** turns a table like ROOMACT into acts and gives them to their things. on: types, or what they are used like (as) */
function roomAdd(T){for(const k in T){const D=T[k],g=D.gen||roomBy(D.by);ROOMACT[k]=D;ACTS[k]={n:D.n,ic:D.ic,ok:(p,o)=>!(roomAsk&&!D.free)&&roomMine()&&!o.fire&&!o.broken&&D.ok(p,o),*gen(p,o,x,A){if(A?.auto&&!D.free)roomDid(p);if(D.oft)playOft(p,k,1);yield*g(p,o,x,A);},...(D.nm&&{nm:D.nm}),...(D.to&&{to:D.to}),...(D.v&&{v:1}),...(D.ad&&{ad:D.ad,auto:(p,o)=>(!D.free&&p._rmT>G.t?-99:0)+(D.auto?D.auto(p,o):0)})};if(D.taste)TASTE[k]=D.oft?p=>D.taste(p)*playOft(p,k)**D.oft:D.taste;if(D.ready)roomDoing.push(k);}
  for(const t in OBJ){const d=OBJ[t],k=roomKind(t),put=a=>{d.acts||=[];if(!d.acts.includes(a))d.acts.push(a);};if(d.sys&&t!=='sofabedo')continue;for(const a in T){const l=T[a].on;if(l.includes(t)||l.includes(k))put(a);}if(d.light&&(d.cat==='light'||roomFlame(t))&&!d.fire)put('lampsw');}}
roomAdd(ROOMACT);
let roomList=[],roomListT=-99,roomListV=-1;
/** what wants doing in the house: [act, thing]. Looked up every ten minutes */
function roomTodo(){if(roomListT>G.t-10&&roomListT<=G.t&&roomListV===lotVer)return roomList;roomListT=G.t;roomListV=lotVer;roomList=[];for(const o of L.objs){if(o.fire||o.broken||o._hid)continue;for(const k of OBJ[o.type].acts){const D=ROOMACT[k];if(D?.ready&&D.ready(o))roomList.push([k,o]);}}return roomList;}
buildHook('ownWill',(g,p,c)=>{g(p,c);if(!p.hh||!big(p)||!roomMine()||dueSoon(p)||hour()<6)return;const rest=p._rmT>G.t||roomPause>G.t||bedtime(p)||hour()<7;if(rest&&chance(.5))return;let b=null,bs=2.5;
  for(const[k,o]of roomTodo()){if(p._bad[o.id]>G.t-90||!L.objs.includes(o))continue;const D=ROOMACT[k];if(rest&&!D.free||!!G.event!==!!D.party)continue;let w=D.w(p,o);if(!(w>0)||!D.ok(p,o)||!D.ready(o)||G.people.some(q=>q!==p&&q._cur?.a.o===o))continue;w=w/(1+way(p,o)*.018)*rnd(.7,1.3);if(w>bs){bs=w;b=[k,o];}}if(b)c.push([bs,objAct(b[0],b[1],true)]);});

/* ---------- time passes ---------- */
buildHook('everyMinute',g=>{g();if(!L)return;roomUp=new Set();let up=0,at=0;for(const p of G.people){if(p.away||p._carried)continue;if(p.hh)at++;if(asleep(p)||little(p))continue;roomUp.add(roomAt(Math.floor(p.x),Math.floor(p.z)));if(p.hh)up++;}const h=hour();roomNight=!G.out&&at>0&&!up&&(h>20||h<8)?1:0;if(roomMine())roomTrips();});
/** somebody walks over a curled corner */
function roomTrips(){for(const o of L.objs)if(o.qc)for(const p of G.people){if(p.away||p._on||p.svc||p._show!=='walk'&&p._show!=='run'||lvl(p.z)!==lvl(o.z)||p._trip>G.t-60)continue;const[w,d]=foot(o);if(p.x<o.x||p.z<o.z||p.x>o.x+w||p.z>o.z+d||!chance(p._show==='run'?.5:.14-p.skills.body*.01))continue;p._trip=G.t;o.qn2=(o.qn2||0)+1;snd('thud',p);bubble(p,'💫');p.needs.comfort=clamp(p.needs.comfort-9);const c=p._cur;if(!p._hold)enqueue(p,{n:'Trip over the rug',ic:'💫',key:'trip',auto:true,*gen(a){yield*wait(a,1.6,{pose:'wobble'});if(a.pers.neat>3&&L.objs.includes(o)&&o.qc){yield*wait(a,1.5,{pose:'crouch'});o.qc=0;}else bubble(a,'😤');}},true);
  for(const q of present())if(q!==p&&big(q)&&!asleep(q)&&roomSame(q,p)&&q.pers.playful>5)bubble(q,'😂');roomSay(p,'trip',p.pers.neat>3?2:1,{auto:1},{bad:0});}}
buildHook('hourly',(g,H)=>{g(H);if(!roomMine())return;const D=day(),run=fam().filter(p=>!p.away&&(p.age==='child'||p.age==='toddler')).length,seenV=[];
  for(const o of L.objs){const t=o.type,k=roomKind(t),in1=roomOfO(o)>0;
    if(ROOMPLANT[t]||ROOMVASE[t]){if(o.qw==null)o.qw=G.t-(o.id*977%1000)/1000*(ROOMPLANT[t]||5)*1100;if(!in1&&(raining()||snowing())&&ROOMPLANT[t])o.qw=G.t;const was=o._ws||0;roomLook(o);if(roomThirst(o)>1&&was<2&&!(G.rmW>G.t)){G.rmW=G.t+1440*3;seenV.push(ROOMVASE[t]?'Somebody has put the flowers on the list of things that somebody should do':'One of the plants has given up standing');}}
    if((k==='painting'||ROOMTILT[t])&&!o.qt&&H>8&&chance(.004*(1+run))){o.qt=(chance(.5)?1:-1)*rnd(2.5,6);o.qt=Math.round(o.qt*10)/10;roomLook(o);}
    if(k==='rug'&&in1){if(H===7){o.qd=(o.qd||0)+rnd(.5,1)*(1+present().length*.06+(G.pets?.length||0)*.12);}if(!o.qc&&H>8&&chance(.0035*(1+run*.7)))o.qc=1;}
    if(t==='gclock'||t==='cuckoo'){if(o.qn==null)o.qn=G.t-(o.id*337%1000)/1000*4000;const s=o._m?.userData.h0;roomClock(o);if(roomStopped(o)&&!s&&!o.qst){o.qst=1;seenV.push('The clock has stopped. Nobody noticed when');}if(!roomStopped(o))o.qst=0;}
    if(t==='smoke'){if(o.qb==null)o.qb=G.t-(o.id*131%1000);if(G.t-o.qb>1440*14&&(H>21||H<8)){const[x,z]=center(o);snd('ding',{x,z});burst(x,2.2,z,1,['#7fe08a'],{v:.1,up:.2,g:0,size:.08,glow:2});if(!(G.rmB>D)){G.rmB=D+2;seenV.push('Something in the house says “beep”. Once an hour, at night');}}}
    if(k==='counter'&&o.qi==='v'&&!(G.prep?.t>G.t&&G.prep.o===o.id))o.qi='';if(H===8)delete o.qs;
  }if(seenV.length)note(seenV[0],'🏠',null);});
buildHook('refreshRooms',g=>{g();for(const o of L.objs){const s=roomThirst(o),n=(o.qi||'').length;if(!s&&!(n>2)&&!(o.qd>8)&&!(Math.abs(o.qt||0)>1.5))continue;const R=rooms[roomOfO(o)];R.env-=(s>1?OBJ[o.type].env+1:s?1:0)+(n>2?n*.5:0)+(o.qd>8?1.5:0)+(Math.abs(o.qt||0)>1.5?.5:0);}});
/** a quarrel, a slammed door: something on the wall hangs crooked afterwards */
listen('ev',(_,p,k)=>{if(k!=='fight'||!roomMine()||p.away)return;const l=L.objs.filter(o=>(roomKind(o.type)==='painting'||ROOMTILT[o.type])&&roomSame(o,p)&&!o.qt),o=l.length&&chance(.5)&&pick(l);if(o)roomLater(o,'qt',chance(.5)?6:-6);});
/** what somebody drank from stays where they sat */
listen('ev',(_,p,k)=>{if(!p.hh||G.out||p.away||!/^do:(cuppa|tea|mixdrink|smoothie|kettle)$/.test(k)||p.pers.neat>7)return;const o=roomTable(p);if(o&&!o.qj)roomPut(o,k==='do:cuppa'||k==='do:kettle'?'c':'g');});
listen('ev',(_,p,k)=>{if(k==='do:read'&&p.hh&&!G.out&&p.pers.neat<6&&chance(.5)){const o=roomTable(p);if(o&&!o.qj&&!(o.qi||'').includes('b'))roomPut(o,'b',3);}});
/** vegetables that wait on the board make the next dish better */
buildHook('serveFood',(g,p,at,amt,q,...r)=>{const P=!G.out&&G.prep;if(P&&P.t>G.t){q+=P.q;G.prep=null;const o=objById(P.o);if(o)o.qi='';}return g(p,at,amt,q,...r);});

/* ---------- plain movements, until somebody makes better ones ---------- */
Object.assign(POSE,{
  feetup(T,t,r){sitLegs(T);T.legL[0]=-1.6;T.legR[0]=-1.7;T.shinL[0]=.1;T.shinR[0]=.12;T.footL[0]=T.footR[0]=-.12+sin(t*1.7)*.1;T.legL[2]=-.05;T.legL[1]=.1;T.legR[2]=.05;T.legR[1]=-.1;T.spine[0]=-.24;T.chest[0]=-.04;T.neck[0]=.14;T.head[0]=.05;T.head[1]=sin(t*.3+r.seed)*.16;T.armL[0]=T.armR[0]=-.3;T.armL[2]=2.3;T.armR[2]=-2.3;T.foreL[2]=1.95;T.foreR[2]=-1.95;},
  beatrug(T,t,r){playStand(T,.2);const s=sin(t*4.2);T.root[1]=.3+s*.12;T.chest[0]=.06-s*.1;T.chest[1]=-s*.28;T.head[1]=-T.root[1]*.7;playArms(T,-.5,-.9);},
});
SIT.feetup=SIT.feetout=1;POSE.feetout=(T,t,r)=>{POSE.feetup(T,t,r);T.legL[0]=-1.02;T.legR[0]=-1.1;T.shinL[0]=.04;T.shinR[0]=.16;T.footL[0]=T.footR[0]=-.2+sin(t*1.7)*.08;};POSE.ruglie=(T,t,r)=>{POSE.sunlie(T,t,r);T.foreL[0]=T.foreR[0]=0;T.armL[2]=2.25;T.armR[2]=-2.25;T.foreL[2]=1.8;T.foreR[2]=-1.8;T.head[1]=sin(t*.23+r.seed)*.3;T.footR[0]=sin(t*2)*.12;};LIE.ruglie=1;HANDS.feetup=()=>[null,null];
POSE.hangpic=(T,t,r)=>{POSE.idle(T,t,r);T.head[0]=-.08;T.head[2]=sin(t*1.3)*.14;T.footL[0]=T.footR[0]=.06;};HANDS.hangpic=(p,t,k)=>{const a=Math.sin(t*2.6)*.03;return[[k.ob(-.4,1.5+a,.07),'fwd'],[k.ob(.4,1.5-a,.07),'fwd']];};
POSE.ctlean=(T,t,r)=>{POSE.idle(T,t,r);T.root[0]=.12;T.legL[0]=-.1;T.legR[0]=.02;T.legR[2]=.12;T.shinR[0]=.3;T.footR[0]=.3;T.spine[0]=.2;T.chest[0]=.1;T.neck[0]=-.1;T.head[0]=-.16;T.head[1]=-.5+sin(t*.4+r.seed)*.35;r.drop=.02;};HANDS.ctlean=(p,t,k)=>[[k.body(.1,.95,.42),'down'],[k.body(-.15,.95+Math.max(0,sin(t*1.9+p.id))*.09*(sin(t*.31+p.id)>0?1:0),.4),'down']];HANDS.beatrug=(p,t,k)=>{const s=.5+.5*sin(t*4.2);return[[k.body(.24*k.q,k.y+.98*k.q,.2*k.q),'in'],[k.body(lerp(.02,-.34,s)*k.q,k.y+lerp(1.1,1.52,s)*k.q,lerp(.5,-.02,s)*k.q),'in']];};
GEAR.beatrug=[['beater',()=>[C(.011,.34,'wood:#c9a26a',0,0,0),playTorus(.075,.012,'wood:#c9a26a',0,.41,0),playTorus(.036,.01,'wood:#c9a26a',0,.4,0)],'handR',m=>gearSet(m,.01,-.12,.02,1.5,0,.2)]];
GEAR.rugroll=[['rugr',()=>[rot(C(.095,1.5,'fab:#b4553f',0,-.75,0,.095,16),0,0,Math.PI/2),[-.5,.5].map(x=>rot(C(.098,.05,'fab:#f0e2c4',x,-.025,0,.098,16),0,0,Math.PI/2)),rot(C(.05,1.51,'fab:#e6d6b4',0,-.755,0,.05,12),0,0,Math.PI/2)],'g',(m,p)=>gearSet(m,0,p._r.y+1.09*p._r.P.q,.33*p._r.P.q)]];
/** the rug itself over a bar in the garden, for as long as it is beaten */
function roomHang(o,p){const g=new THREE.Group(),m=OBJ[o.type].gen?styModel(o.type,o.c||0,o.sd,o.sz).clone():objModel(o.type,o.c||0),b=new THREE.Box3().setFromObject(m),w=(b.max.x-b.min.x),d=(b.max.z-b.min.z),k=Math.min(1,1.9/w,1.45/d);m.scale.setScalar(k);m.rotation.x=-Math.PI/2;m.position.set(0,1.62-d*k/2,0);const back=R(w*k,d*k,.012,shade('fab:#b9a27c',.8),0,1.62-d*k,.012,.004);const f=geoObj('rugbar',()=>[[-1.05,1.05].map(x=>[C(.032,1.72,'metal:#6d747b',x,0,0),R(.09,.03,.6,'metal:#6d747b',x,0,0,.012)]),rot(C(.026,2.2,'metal:#6d747b',0,.55,0),0,0,Math.PI/2)]);g.add(m,back,f);g.position.set(p.x,wyOf(p.z),wzOf(p.z)+.72);playG.add(g);return g;}

/* key, how it went, picture, what is said */
const ROOMTX=String.raw`
drinkpl 1 🪴 {p} has watered the plants, and apologised to one of them
drinkpl 2 🪴 {p} has watered the plant. It pretends nothing happened
drinkpl 3 🪴 {p} has watered all the plants. One of them turned out to be plastic
freshfl 2 💐 Fresh flowers. {p} has put the old ones out with a few kind words
freshfl 3 💐 {p} has put flowers on the table, without a reason. Everybody is looking for the reason
gazepic 0 🖼️ {p} has looked at the picture for a long time and is now sure that it hangs upside down
gazepic 3 🖼️ {p} has a favourite picture now and stands in front of it like in a museum, only with socks
hangit 2 📐 It hangs straight again. The wall, {p} says, is a different matter
feetup 0 🦶 {q} looked at {p}’s feet until they left the table
feetup 1 🦶 {q} has said something about feet on tables. {p} is thinking about it, with the feet on the table
feetup 2 🦶 {p} has had the feet up. The feet needed it, says {p}
leafmag 2 🗞️ {p} now knows eleven ways to fold a napkin and will use none of them
cleartb 1 🧽 {p} has cleared the table. There was a table under it
cleartb 2 🧽 {p} has cleared the table. It lasted until the next cup
tablejig 0 🧩 {p} has finished the jigsaw on the table, except for one piece. The sofa is being questioned
tablejig 4 🧩 The jigsaw is finished! {p} asks everybody not to touch the table until spring
leanct 2 🗨️ {p} leaned on the counter and helped {q} by watching
prepveg 0 🥕 {p} has chopped the vegetables and a very small part of a finger
prepveg 2 🥕 {p} has chopped everything into even little pieces. The next dish will be the better for it
lierug 0 ☁️ {p} lay on the rug and met everything that lives in it
lierug 2 ☁️ {p} lay on the rug and found a crack in the ceiling that looks like an uncle
beatrug 1 💨 {p} has beaten the rug. It was about the rug, says {p}
beatrug 2 💨 The rug has been beaten. Three buttons and half a biscuit send their regards
beatrug 3 💨 {p} has beaten the rug, and it turned out to have a pattern
trip 1 💫 {p} tripped over the corner of the rug and looked at it as if it had done so on purpose
trip 2 💫 {p} tripped over the rug, smoothed the corner down and told nobody
windclock 2 🕰️ {p} has wound the clock. It goes on as before, only surer of itself
windclock 3 🕰️ {p} has wound the clock. It has been twenty past four since Tuesday
battery 2 🔋 The beeping has stopped. {p} is standing under the smoke alarm and does not trust the silence
hat 2 🎩 Somebody of stone is now wearing a hat. {p} knows nothing about it
feedfish 0 🐟 The fish has been fed for the {n}th time today. It says nothing, but it is getting rounder
feedfish 2 🐟 {p} has fed the fish. It came up, looked, and went back to work
showoff 0 🏆 {p} told {q} how the trophy was won. {q} remembered an appointment
showoff 1 🏆 {p} told {q} how the trophy was won, with all the qualifying rounds
showoff 2 🏆 {q} has heard how {p} won the trophy, and nodded in the right places
showoff 3 🏆 {p} told the story of the trophy so well that {q} remembers having been there
sweepfl 2 🧹 {p} has swept the floor. The dust has moved in next door, under the sofa
drawer 0 🪙 {p} found some coins in the drawer, and a key that fits nothing
drawer 1 🍫 {p} found a piece of chocolate in the drawer. It is not there any more
drawer 2 💌 {p} found an old letter in the drawer and read it twice
drawer 3 🔦 {p} found the torch in the drawer. The batteries are in another drawer
drawer 4 🧦 {p} found the second sock. It was in the drawer all along, reading`;
const roomTexts=s=>{playTx('');for(const r of s.trim().split('\n')){const m=/^(\w+) (\d) (.+)$/.exec(r);if(m)((playTxs[m[1]]||={})[m[2]]||=[]).push(m[3]);}};roomTexts(ROOMTX);
