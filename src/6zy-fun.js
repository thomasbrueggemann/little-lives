/* ============================================================
   More to do, part 2: the rules.
   FUNG has the shape of PLAYG in 6p-play.js (several people, turns, a winner or a common
   piece of work), FUNS that of PLAYS (alone, with a result). New in FUNG:
     fp, sp   what the body does for a moment after an awful or a wonderful turn
     fan      how many people are fetched to watch, and whom it is meant for
   The course of a solitary activity (beginning, phases, the moment, the end) is a line in
   FUNC, in the shape of COURSE in 6z-courses.js.
   Saved on things: o.rec the record of the house {n, id}, o.pr progress, o.dn how often finished
   ============================================================ */
const funGroan=coPose('idle','groan'),FUNG={},FUNS={},FUNC={},FUNTX=[],funSay=(p,k,lv,A,v)=>playSay(p,k,lv,A,v);

/* ---------- movements ---------- */
const funT=p=>p._r?.tt||0,funSpin=(T,r)=>{const u=r.act;if(u>.45)T.root[1]=ease((u-.45)/.5)*6.283;};
Object.assign(POSE,{
  fgrip(T,t,r){playStand(T,.13);T.chest[0]=.2;T.head[0]=.26;const k=sin(t*1.9+r.seed)*.8+sin(t*.7)*.4;T.head[1]=k*.26;T.root[2]=k*.05;T.chest[1]=k*.08;},
  fstep(T,t,r){const f=t*5.4,n=Math.floor(f/Math.PI)%4,s=abs(sin(f)),w=n===0?1:n===1?-1:0;playStand(T,.1);r.bob=(1-s)*.05*r.P.q;if(w){const L=w>0?T.legL:T.legR;L[2]=w*(.12+s*.42);L[0]=-.12;}else{const L=n===2?T.legL:T.legR,K=n===2?T.shinL:T.shinR;L[0]=-.75*s;K[0]=.55*s;}T.chest[0]=.12;T.chest[2]=-w*s*.14;T.head[0]=.02;T.root[1]=sin(f*.5)*.16;T.armL[0]=T.armR[0]=-.35;T.armL[2]=.35+s*.4;T.armR[2]=-.35-s*.4;T.foreL[0]=T.foreR[0]=-1.15+sin(f)*.35;if(r.sk>6&&r.act>.45)T.root[1]=ease((r.act-.45)/.5)*6.283;},
  fflub(T,t,r){playStand(T,.06);const s=sin(t*13);T.root[2]=s*.13;T.spine[0]=.22;T.legR[0]=-.7+s*.2;T.shinR[0]=.9;T.armL[2]=1.5+s*.6;T.armR[2]=-1.5+s*.6;T.foreL[0]=T.foreR[0]=-.4;T.head[0]=-.1;T.head[1]=s*.2;},
  fflair(T,t,r){playStand(T,.12);T.root[1]=(t*4.2)%6.283;T.armL[2]=2.5;T.armR[2]=-1;T.foreR[0]=-1.7;T.armR[0]=-.4;T.head[0]=-.16;T.legR[0]=-.3;T.shinR[0]=.7;r.bob=abs(sin(t*4.2))*.05;},
  fsing(T,t,r){POSE.croon(T,t,r);if(r.act>.8){T.chest[0]=-.2;T.head[0]=-.35;T.armL[2]=2.3;}},
  fsway(T,t,r){playStand(T,.1);T.root[2]=sin(t*2.1+r.seed)*.07;T.head[2]=sin(t*2.1+r.seed)*.12;T.armL[2]=.2;T.armR[2]=-.2;},
  fpup(T,t,r){playStand(T,.12);T.chest[0]=.1;T.head[0]=.06;T.head[1]=sin(t*.9+r.seed)*.22;T.root[2]=sin(t*2.3+r.seed)*.05;playArms(T,-1.2,-.8);},
  fwand(T,t,r){playStand(T,.14);T.chest[1]=sin(t*.8)*.2;T.chest[0]=-.06;T.head[0]=-.05;T.head[1]=sin(t*.6)*.3;T.root[2]=sin(t*.8)*.03;if(r.act>=0){T.chest[0]=-.16;T.head[0]=-.2;}},
  fharp(T,t,r){sitLegs(T);T.legL[2]=.24;T.legR[2]=-.24;T.chest[0]=.12+sin(t*.8)*.05;T.head[2]=.16+sin(t*.8)*.05;T.head[0]=.12;T.head[1]=.2;T.root[2]=sin(t*.8)*.03;playArms(T,-1.1,-.6);},
  fpads(T,t,r){playStand(T,.12);const s=abs(sin(t*5.6));T.chest[0]=.16;T.head[0]=.12+s*.16;T.root[2]=sin(t*2.8)*.05;T.shinR[0]=.3+s*.12;r.bob=-s*.012;},
  fgrab(T,t,r){playStand(T,.12);const u=r.act,s=u>=0?sin(u*Math.PI):0;T.spine[0]=.14+s*.2;T.chest[0]=.14;T.head[0]=.16;T.head[1]=u<0?sin(t*.7+r.seed)*.2:0;playArms(T,-.4,-.9);T.root[2]=u>=0?sin(t*17)*.006:0;},
  fbowl(T,t,r){POSE.bowl(T,t,r);},
  fsitw(T,t,r){playLotus(T,r);playArms(T,-.4,-1);T.head[0]=-.18;T.head[1]=sin(t*.5+r.seed)*.12;T.root[2]=sin(t*1.3+r.seed)*.03;},
  fsitc(T,t,r){POSE.fsitw(T,t,r);r.bob=(r.bob||0)+abs(sin(t*7))*.03;},
});
const funCl=(p,t,k)=>{const w=.012+.09*abs(sin(t*9));return[[k.body(w,k.hip+.42*k.q,.33*k.q),'in'],[k.body(-w,k.hip+.42*k.q,.33*k.q),'in']];};
/** where the puppet i of a theatre is just now, seen from the theatre: [x, y] */
const funPup=(i,t)=>[(i?.26:-.26)+sin(t*.9+i*2)*.14,1.13+abs(sin(t*4.4+i))*.05+(sin(t*.5+i*3)>.9?.06:0)];
Object.assign(HANDS,{
  fgrip:(p,t,k)=>[[k.body(.05*k.q,k.y+1.02*k.q,.31*k.q),'cup'],[k.body(-.05*k.q,k.y+1.04*k.q+(sin(t*3)>0?.01:0),.33*k.q),'cup']],
  fsing:(p,t,k)=>[k.L,[k.hd(-.03,-.12,.15),'cup']],
  fpup:(p,t,k)=>{const i=p._on?.si[0]||0,[x,y]=funPup(i,funT(p)),m=i?-1:1;return[[k.ob(x+.05,y-.02,.17),'up'],[k.ob(x-.05,y-.03,.16),'up']].map((h,j)=>j===(m>0?1:0)?[k.body((j?-1:1)*.2*k.q,k.y+.96*k.q,.24*k.q),'in']:h);},
  fwand:(p,t,k)=>{const u=p._r.act,s=t*1.7;return[[k.body((.3+sin(s*.7)*.1)*k.q,k.y+(1.12+cos(s*.6)*.1)*k.q,.32*k.q),'up'],u>=0?[k.body(-.12*k.q,k.y+lerp(1.75,1.05,ease(u*2))*k.q,.42*k.q),'down']:[k.body((-.2+sin(s)*.14)*k.q,k.y+(1.2+cos(s*2)*.09)*k.q,.42*k.q),'down']];},
  fharp:(p,t,k)=>{const a=(sin(t*1.1)*.5+.5),b=(sin(t*1.7+1)*.5+.5);return[[k.ob(-.06,.92+a*.3,lerp(-.24,-.44,b)),'in'],[k.ob(.06,.86+b*.3,lerp(-.16,-.36,a)),'in']];},
  fpads:(p,t,k)=>{const h=(a,j)=>{const n=Math.floor(t*2.8+j*.5+a),s=abs(sin((t*2.8+j*.5)*Math.PI)),x=(((n*7+j*3)%3)-1)*.2,z=(n*5+j)%2?.05:-.1;return k.ob(x*.8+(j?-.05:.05),1.0+s*.13,-.06+z);};return[[h(0,0),'down'],[h(2,1),'down']];},
  fgrab:(p,t,k)=>{const u=p._r.act,o=k.o;if(u<0||!o)return[[k.body(.1*k.q,k.y+.92*k.q,.24*k.q),'in'],[k.body(-.1*k.q,k.y+.92*k.q,.24*k.q),'in']];const n=o.tw||0,lo=k.ob(0,.75,0),hi=k.ob(0,.6+(16+n/3)*.0455,0),d=k.body(0,0,1).sub(k.body(0,0,0)),a=lo.addScaledVector(d,-.17),b=hi.addScaledVector(d,-.05),e=u<.35?0:ease((u-.35)/.4);return[[k.body(.16*k.q,k.y+.95*k.q,.3*k.q),'in'],[a.lerp(b,e),e>.6?'down':'in']];},
  fsitw:(p,t,k)=>HANDS.lotus(p,t,k),fsitc:funCl,
});
Object.assign(GEAR,{
  fgrip:[['ftrig',()=>[R(.045,.05,.09,INK,0,0,0,.014),B(.014,.03,.02,'plas:#e8604c',0,.045,.03)],'handR',m=>gearSet(m,.02,-.12,.03)]],
  fsing:[['fmike',()=>[C(.014,.14,INK,0,-.1,0,.019),S(.028,'metal:#b9c0c6',0,.06,0)],'handR',m=>gearSet(m,.01,-.09,.02,1.1,0,.2)]],
  fwand:[['fwand1',()=>[C(.007,.3,INK,0,0,0,.006),C(.0075,.03,'#fffdf6',0,.28,0)],'handR',m=>gearSet(m,.015,-.09,.02,1.5)]],
  fbowl:[['fballh',()=>[S(.1,'plas:#c9302c')],'handR',(m,p)=>{m.visible=p._r.act<.45;gearSet(m,.02,-.17,.02);}]],
  fpads:[0,1].map(i=>['fstk'+i,()=>[C(.007,.3,'wood:#e2c9a4',0,0,0,.005),S(.009,'wood:#e2c9a4',0,.3,0)],i?'handR':'handL',m=>gearSet(m,0,-.09,0,1.75)]),
});
Object.assign(SIT,{fharp:1,fsitw:1,fsitc:1});for(const k of['fgrip','fsing','fsway','fpup','fwand','fpads','fflub','fflair','fgrab','fbowl',funGroan])REST[k]=1;HANDS.fsitw.lap=1;

/* ---------- machinery ---------- */
/** what the body does now: a stumble, a show, or the usual thing */
const funPs=(D,f)=>(p,o)=>p._fl>G.t&&G.t>p._fa?p._bo?D.sp||'fflair':D.fp||'fflub':typeof f==='function'?f(p,o):f;
/** stands or sits down before o and watches; claps when it is worth it */
function*funWatch(p,o,g,m){
  try{const D=OBJ[o.type],at=[];for(const z of[1.5,2.5,.5])for(const x of[0,-1,1,-2,2]){const[X,Z]=toWorld(o,x,D.d/2+z-.5);at.push([Math.floor(X),Math.floor(Z)]);}
    const hot=new Set((D.slots||[]).filter(s=>s.at).map(s=>pi(...slotCell(o,s)))),no=taken(p),l=at.filter(c=>walkable(...c)&&cost[pi(...c)]<3&&!hot.has(pi(...c))&&!no.has(pi(...c))&&roomAt(...c)===roomAt(...at[0]));if(!l.length||!(yield*goto(p,[l[0]])))return;
    const[x,z]=center(o),low=!grown(p)&&p.age!=='teen',b=low?'fsitw':'arms';p.face=angTo(p,x,z);
    yield*wait(p,m,{pose:b,r:{fun:.7,social:.4},tick:dt=>{p.face=angTo(p,x,z);if(g.hot>G.t-2.5&&!(p._ch>G.t)){p._ch=G.t+3.5;pose(p,low?'fsitc':chance(.6)?'clap':'cheer');if(chance(.5))bubble(p,pick(g.sad?['😬','🙈','😅']:['👏','😮','😄']));}else if(!(p._ch>G.t)&&p._pose!==b)pose(p,b);},until:()=>g.end||g.k&&o._g!==g||!L.objs.includes(o)});
    if(g.end&&!g.sad){pose(p,low?'fsitc':'clap');yield*wait(p,2.5);}
  }finally{g.fans=Math.max(0,(g.fans||0)-1);}
}
/** fetches people who have time; returns how many come */
function funCrowd(p,o,g,max,like=()=>0){
  const l=present().filter(q=>q!==p&&q.age!=='baby'&&playIdle(q)&&!g.ids?.includes(q.id)&&!g.ask?.includes(q.id)&&playNear(p,q,18)&&!isMad(q,p)).map(q=>[like(q)+(p.rel[q.id]?.d||0)/25-dist(p,q)*.1+rnd(-1,1.5),q]).filter(e=>e[0]>.4).sort((a,b)=>b[0]-a[0]).slice(0,max-(g.fans||0));
  for(const[,q]of l){if(q._cur?.a.auto)finish(q,true);g.fans=(g.fans||0)+1;enqueue(q,{n:'Watch',ic:'👀',key:'watch',auto:true,o,gen:a=>funWatch(a,o,g,45)},true);}return l.length;
}
const funKid=q=>q.age==='child'||q.age==='toddler'?3:grown(q)&&fam().some(little)?.6:0;
/** the longest or fastest there has been in this house; true when it has just been beaten */
function funRec(p,o,n,less,tx,ic){if(!p.hh||G.out)return false;const r=o.rec;if(r&&(less?n>=r.n:n<=r.n))return false;o.rec={n,id:p.id};if(!r)return false;note(tx.replace('{p}',p.first).replace('{n}',n),ic,p);sparkle(p);ev(p,'record');bump(p,'records');const w=byId(r.id);if(w&&w!==p&&w.hh)bubble(w,w.pers.nice>5?'👏':'😤');return true;}
/** onto the nearest free wall of the same room */
function funHang(type,o,c,x,max=5){const l=L.objs.filter(q=>q.type===type);if(l.length>=max)removeObj(l[0]);const w=playNearWall(o);return w?addObj(type,...w,c,x):null;}
const funLater=(m,f)=>setTimeout(()=>{if(G&&L)f();},speed>2?0:m/Math.max(1,speed));

/* ---------- together ---------- */
Object.assign(FUNG,{
  fslot:{n:'Race the slot cars',ic:'🏎️',a:'ctae',max:2,sk:'mechanical',ps:'fgrip',go:2.6,d:2,rd:5,t:[2.5,'playful',.3,'ct'],hob:'games',bad:.02},
  fdance:{n:'Dance on the mat',ic:'🕺',a:'cta',max:2,sk:'body',ps:'fstep',go:4,d:2.4,rd:4,t:[2.3,'active',.35,'t'],hob:'music',tire:.25,fan:1},
  fkar:{n:'Sing karaoke',ic:'🎤',a:'ctae',max:3,sk:'charisma',ps:p=>playU(p)>=0?'fsing':p._pg?.hot>G.t-2?'clap':'fsway',go:14,d:12.5,rd:1,t:[1.6,'outgoing',.45,'t'],hob:'music',fan:3,fp:funGroan,sp:'bow'},
  ftower:{n:'Build the wobble tower',ic:'🧱',a:'ctae',max:4,sk:'mechanical',ps:'fgrab',go:3,d:2.2,rd:99,t:[2.2,'playful',.25,'c'],hob:'games',need:1,fp:'fflub',sp:'cheer'},
  fskit:{n:'Play skittles',ic:'🎳',a:'ctae',max:4,sk:'body',ps:'fbowl',go:4,d:2,rd:5,t:[2.5,'outgoing',.25],hob:'sport',fan:1,sp:'cheer',fp:funGroan,face:(p,o)=>toWorld(o,0,-2)},
  fpuppet:{n:'Put on a puppet play',ic:'🎭',a:'ctae',max:2,sk:'charisma',ps:'fpup',go:6,d:1,co:1.5,t:[2,'playful',.3,'ce'],hob:'words',fan:4,kids:1},
  fpaint:{n:'Paint with fingers',ic:'🖐️',a:'lcae',max:4,sk:'creativity',ps:'floor',go:4,d:1,co:.95,t:[1,'neat',-.25,'lc'],hob:'art',kids:1},
});
const FUNPLAY=['The Crocodile Who Was Sorry','The Sausage Trial','Three Wishes and a Saucepan','The King Has Lost His Trousers','Grandmother and the Ghost','The Very Small Dragon'],
  FUNSLOT=(lv,p)=>Math.round((6.4-lv*.42-p.skills.mechanical*.12+rnd(.3))*10)/10;
Object.assign(PLAYTURN,{
  fslot:(q,o,lv,l,g)=>{const i=Math.max(0,g.ids.indexOf(q.id))%2,V=o._v||(o._v=[0,0]);V[i]=.13+lv*.035;if(lv<1){V[i]=0;(o._off||(o._off=[0,0]))[i]=G.t+2.4;const[x,z]=funLap(o._cp?.[i]||0,i);if(speed<3)playFly('fcar'+i,playPt(o,x,.68,z),playPt(o,x*1.9,.05,z+.75),.8,.35);snd('clack',q);g.hot=G.t;if(chance(.3))funSay(q,'fslot',0,q._cur?.a,{bad:0});}
    else if(lv>2)funRec(q,o,FUNSLOT(lv,q),1,'Track record by {p}: one lap in {n} seconds','🏁');},
  fdance:(q,o,lv,l,g)=>{const n=Math.round((lv*1900+q.skills.body*420+rnd(900))/10)*10;if(lv>2)funRec(q,o,n,0,'{p} has the high score on the dance mat: {n} points','🕺');if(lv<1&&chance(.4))funSay(q,'fdance',0,q._cur?.a,{bad:0});},
  fkar:(q,o,lv,l,g,T)=>{bubble(q,'🎵');for(const w of present())if(w!==q&&big(w)&&playNear(q,w,6)&&!asleep(w)){w.needs.fun=clamp(w.needs.fun+(lv-1)*2);if(lv>2)changeRel(w,q,1.5,.4);}
    funLater(9000,()=>{if(!g.ids.includes(q.id))return;g.hot=G.t;g.sad=lv<1;bubble(q,lv>2?'🌟':lv?'😊':'😳');if(lv===4){sparkle(q);playOnce(q,'fkar','🎤','Sang so that even the kettle went quiet');}});
    if((hour()>21.8||hour()<7)&&!G.out&&G.karN!==day()&&chance(.4)){G.karN=day();note(`The neighbours have asked for a song. The song was “Silence”`,'🌙',q,1);for(const w of fam())if(asleep(w)&&playNear(q,w,12)&&w.age!=='baby')w.needs.energy=clamp(w.needs.energy-6);}},
  ftower:(q,o,lv,l,g,T)=>{o.tw=(o.tw||0)+1;const c=clamp((o.tw-5)*.012+[.5,.16,.05,.01,0][lv],0,.9);snd('brick',q);if(!chance(c)||o.tw<3){if(o.tw===30){funSay(q,'ftower',4,null);for(const w of l)playOnce(w,'fjen','🧱','Pulled the thirtieth block and nobody was breathing');}if(lv<2)g.hot=0;return;}
    const n=o.tw;o.tw=0;o._fell=G.t;for(let i=0;i<14;i++)playFly('fblock',playPt(o,rnd(-.08,.08),.55+i*.05,rnd(-.08,.08)),playPt(o,rnd(-.9,.9),.02,rnd(-.9,.9)),rnd(.4,.8),.15);snd('fcrash',q);g.hot=G.t;bubble(q,'😱');q._fa=G.t;q._fl=G.t+2.4;q._bo=0;
    for(const w of present())if(asleep(w)&&playNear(q,w,5))bubble(w,'❗');for(const w of l)g.pt[w.id]=w===q?-1:rnd(1);const w=l.filter(w=>w!==q)[0];if(w&&n>10)playSay(q,'ftower',0,q._cur?.a,{q:w.first,bad:0});playOver(T,g,PLAYG.ftower,'ftower',l,q._cur?.a);},
  fskit:(q,o,lv,l,g)=>{const n=[irnd(0,2),irnd(3,5),irnd(5,7),irnd(7,9),chance(.35+q.skills.body*.05)?10:9][lv];funLater(700,()=>{if(speed<3)playFly('fball',[q.x+Math.sin(q.face)*.5,.12,q.z+Math.cos(q.face)*.5],playPt(o,lv<1?.34:rnd(-.1,.1),.16,-1.6),1.15,0);o._hit={t:G.t+1,n};});
    if(n===10){q._sk=(q._sk||0)+1;funLater(2200,()=>{bubble(q,'💥');if(q._sk===3)playOnce(q,'fsk3','🎳','Three strikes in a row, and one witness');});funSay(q,'fskit',4,q._cur?.a);}else{q._sk=0;if(!n)funSay(q,'fskit',0,q._cur?.a,{bad:0});}},
  fpuppet:(q,o,lv,l,g)=>{bubble(q,pick(['🐊','👑','👸','🌭','👻','🐉']));if(lv>2||lv<1){g.hot=G.t;g.sad=lv<1;}},
  fpaint:(q,o,lv,l,g)=>{q.needs.hygiene=clamp(q.needs.hygiene-(q.age==='toddler'?5:2.5));playPuff(o,.5,5,['#e8604c','#4aa3d8','#f2b84b','#6bbf73'],{v:.4,up:.7,g:5,size:.05,life:.5});const b=l.find(w=>w.age==='toddler'),a=l.find(grown);if(b&&a){b.talksP=(b.talksP||0)+4;if(chance(.3)){bubble(a,'🥹');changeRel(b,a,2,1.5);changeRel(a,b,2,1.5);}}},
});
Object.assign(PLAYEND,{
  fpuppet:(l,o,g,A)=>{const q=l[0],n=g.fans||0,lv=clamp(playLv(q,'charisma')+(l.length>1?1:0),0,4),kids=present().filter(w=>w._cur?.a.key==='watch'&&w._cur.a.o===o);g.hot=G.t;g.sad=lv<1;for(const w of l){pose(w,'bow');bubble(w,'🎭');w.needs.fun=clamp(w.needs.fun+8);}for(const w of kids){w.needs.fun=clamp(w.needs.fun+8+lv*3);for(const a of l)changeRel(w,a,2+lv,1+lv*.4);if(w.age==='child'&&lv>2)playOnce(w,'fpup'+q.id,'🐊',`Saw ${q.first} do all the voices`);}
    const guests=kids.filter(w=>!w.hh).length;if(guests&&q.hh)pay(guests*4);score(n*.8);o.pl=((o.pl||0)+1)%FUNPLAY.length;playSay(q,'fpuppet',!n?1:lv<1?0:lv>3?4:l.length>1?3:2,A,{q:l[1]?.first||'',n,x:FUNPLAY[o.pl]});},
  fpaint:(l,o,g,A)=>{const q=l.find(w=>!grown(w))||l[0],a=l.find(w=>w!==q),lv=playLv(q,'creativity',.5);g.hot=G.t;for(const w of l)w.needs.fun=clamp(w.needs.fun+8);if(!q.hh||G.out)return;const h=lv<1&&!L.objs.some(w=>w.type==='scrawl')&&playNearWall(o);if(h){addObj('scrawl',...h,0,{by:q.id});bubble(q,'😇');return playSay(q,'fpaint',0,A);}
    if(funHang('fpic',o,irnd(0,5),{by:q.id})&&a){for(const w of l)if(w!==q){changeRel(q,w,5,3);changeRel(w,q,5,3);}if(a.age==='elder'&&!grown(q))playOnce(a,'ffp'+q.id,'🖐️',`Painted with ${q.first} and went to town with a green thumb`);}playSay(q,'fpaint',a?3:2,A,{q:a?.first||''});},
});

/* ---------- alone ---------- */
/** the tricks in the order in which they are learned, and what one sees when they work */
const FUNTRICK=[['the coin behind the ear','🪙'],['the knot that is none','🪢'],['the card that was yours','🃏'],['the scarf without an end','🧣'],['the dove','🕊️'],['the cabinet with nobody in it','🚪'],['the rabbit','🐇'],['the floating armchair','🛋️']];
Object.assign(FUNS,{
  fmagic:{n:'Practise conjuring',ic:'🎩',a:'ctae',ps:'fwand',m:32,sk:'charisma',ad:{fun:30,social:6},r:{fun:.7,social:.3},t:[1.7,'outgoing',.35,'c'],hob:'games'},
  fharp:{n:'Play the harp',ic:'🎶',a:'ctae',ps:'fharp',m:40,sk:'creativity',ad:{fun:30,comfort:4},r:{fun:.7,comfort:.2},t:[1.6,'neat',.25,'e'],hob:'music'},
  fpads:{n:'Practise a groove',ic:'🥁',a:'ctae',ps:'fpads',m:30,sk:'creativity',ad:{fun:34},r:{fun:.9,energy:-.12},t:[1.9,'active',.3,'t'],hob:'music'},
});
Object.assign(PLAYEACH,{
  fmagic:(p,o,dt,lv,t)=>{const g=p._mgG||(p._mgG={ids:[p.id]});if(t<1&&!g.c){g.c=1;funCrowd(p,o,g,4,q=>q.pers.playful*.2-.6+funKid(q));}const s=Math.floor((t-5)/8);if(s<0||s>2||(g.s??-1)>=s)return;g.s=s;const n=p.mg||0,i=clamp(n-irnd(0,2)+(s===2?1:0),0,7),ok=playLv(p,'charisma',.5-(i-n)*.8)>0;p._act=G.t;p._actd=1.8;
    funLater(1000,()=>{const T=FUNTRICK[i];g.hot=G.t;g.sad=!ok;g.ok=(g.ok||0)+ok;bubble(p,ok?T[1]:'😳');if(!ok){playPuff(o,.95,8,['#fffdf6','#c9302c'],{v:1,up:1.4,g:4,size:.07});p.needs.fun=clamp(p.needs.fun-4);o._rb=i>4?G.t+4:0;return;}
      if(i===3)for(let k=0;k<5;k++)playPuff(o,1+k*.15,3,['#e8604c','#f2b84b','#4aa3d8','#6bbf73'],{v:.7,up:1.6,g:2,size:.1,life:1.4});else if(i===4&&speed<3)playFly('fdove',playPt(o,-.1,1,.3),playPt(o,rnd(-1,1),2.6,3),2.2,.5);else if(i===6)o._rb=G.t+6;else playPuff(o,1,26,['#f2d27a','#ffffff','#b48fe8'],{v:1,up:1.6,g:1.6,glow:2.4,size:.05});snd(i===6?'popup1':'whizz1',p);if(i===n&&n<7&&chance(.45+p.skills.charisma*.06)){p.mg=n+1;if(p.hh)note(`${p.first} can do it now: ${FUNTRICK[n][0]}`,'🎩',p);bump(p,'tricks');if(n===6)playOnce(p,'fmg','🐇','Found out where the rabbit is before it is there');}});},
  fharp:(p,o,dt,lv)=>{if(!chance(dt*.12))return;for(const q of present())if(q!==p&&playNear(p,q,8)){if(little(q)||asleep(q)){q.needs.comfort=clamp(q.needs.comfort+2);if(q.age==='baby')q.needs.energy=clamp(q.needs.energy+2);}else if(lv>1){q.needs.comfort=clamp(q.needs.comfort+2);q.needs.fun=clamp(q.needs.fun+1);if(chance(.3))bubble(q,'😌');}else if(!lv&&chance(.4))bubble(q,'🙉');}},
  fpads:(p,o,dt,lv)=>{if(!chance(dt*.12))return;const quiet=hour()>21||hour()<8;if(quiet)return;for(const q of present())if(q!==p&&big(q)&&playNear(p,q,6)&&!asleep(q)){const like=lv>1||q.age==='teen';if(chance(.4))bubble(q,like?'🕺':'🙉');q.needs.fun=clamp(q.needs.fun+(like?1.2:-1));}},
});
Object.assign(PLAYFIN,{
  fmagic:(p,o,lv,A)=>{const g=p._mgG||{},n=g.fans||0,k=g.ok||0;g.end=1;p._mgG=null;const tip=present().filter(q=>!q.hh&&q._cur?.a.key==='watch'&&q._cur.a.o===o).length*k*3;if(tip&&grown(p))pay(tip);score(n*k*.5);p.needs.social=clamp(p.needs.social+n*4);playSay(p,'fmagic',!k?0:!n?1:k<3?2:4,A,{n});},
  fharp:(p,o,lv,A)=>{if(grown(p)&&p.skills.creativity>6&&lv>2&&p.hh&&!G.out&&(p.harp??-9)<day()-4){p.harp=day();const v=90+Math.round(p.skills.creativity)*12;pay(v);playOnce(p,'fharp','💒','Played the harp at a wedding and was asked to come to the next one');return playSay(p,'fharp',4,null,{$:money(v)});}playSay(p,'fharp',lv,A);},
  fpads:(p,o,lv,A)=>playSay(p,'fpads',hour()>21||hour()<8?1:lv,A),
});

/* ---------- the parts that move ---------- */
const funPupM=[()=>[Lt([[0,0],[.05,0],[.075,.02],[.05,.12],[.03,.14]],'fab:#4c8a4a',0,0,0,14),Q(.1,.07,.2,'fab:#5fa35a',0,.13,.03,.7),B(.07,.012,.12,'#fffdf6',0,.142,.075),[-.03,.03].map(x=>[S(.02,'#fffdf6',x,.21,0),S(.009,INK,x,.213,.018)])],()=>[Lt([[0,0],[.06,0],[.085,.02],[.05,.13],[.02,.15]],'fab:#8661b0',0,0,0,14),S(.055,'fab:#f0cfa8',0,.19,0),S(.013,'#e8604c',0,.185,.055),[-.02,.02].map(x=>S(.007,INK,x,.205,.05)),Lt([[.045,0],[.052,.05],[.04,.045],[.036,0]],'metal:#d9a52e',0,.23,0,8),S(.02,'fab:#f0cfa8',-.075,.09,.02),S(.02,'fab:#f0cfa8',.075,.09,.02)]];
const funCarM=c=>[R(.055,.018,.115,'plas:'+c,0,.006,0,.008),R(.036,.016,.05,'plas:#22242a',0,.022,-.008,.006),B(.05,.006,.012,'plas:'+c,0,.034,-.05),[-.026,.026].flatMap(x=>[-.034,.036].map(z=>rot(C(.012,.012,INK,x+.006,.006,z,.012,10),0,0,Math.PI/2)))];
Object.assign(PLAYM,{fcar0:()=>funCarM('#c9302c'),fcar1:()=>funCarM('#2f5fa8'),fblock:()=>[funB(.29,.045,.095,'wood:#e2c08a')],fball:()=>[S(.1,'plas:#c9302c')],fdove:()=>[S(.05,'#ffffff',0,0,0,.8,.7,1.3),S(.026,'#ffffff',0,.03,.06),rot(funB(.16,.006,.07,'#ffffff',.09,.02,0),0,0,.5),rot(funB(.16,.006,.07,'#ffffff',-.09,.02,0),0,0,-.5)]});
Object.assign(PLAYX,{
  fslot:{on:()=>1,mk:()=>playPart(playGrp('fcar0',()=>funCarM('#c9302c')),playGrp('fcar1',()=>funCarM('#2f5fa8'))),go:(o,g,dt)=>{const P=o._cp||(o._cp=[.03,0]),V=o._v||[0,0],on=o._g?.ids.length||0;g.children.forEach((m,i)=>{const off=o._off?.[i]>G.t;m.visible=!off;if(on>i&&!off){V[i]=Math.max(.1,V[i]||.16);P[i]=(P[i]+dt*V[i])%1;}const[x,z]=funLap(P[i],i),[X,Z]=funLap(P[i]+.004,i);m.position.set(x,.667,z);m.rotation.y=Math.atan2(X-x,Z-z);});}},
  ftower:{on:o=>1+(o.tw||0),mk:(o,n)=>playGrp('ftw'+n,()=>{const l=[],un={};n--;const top=16+Math.ceil(n/3);let gone=0;for(let y=0;y<top;y++)for(let i=0;i<3;i++){if(y<14&&gone<n&&((y*7+i*5)%11)<3&&!un[y]){un[y]=1;gone++;continue;}if(y===top-1&&n%3&&i>=n%3)continue;const a=y%2,w=Math.sin(y*3.1+i)*.004;l.push(funB(a?.095:.29,.045,a?.29:.095,['wood:#e2c08a','wood:#dbb67c','wood:#e8cb9a'][(y+i)%3],a?(i-1)*.098+w:w,.536+y*.0455,a?w:(i-1)*.098));}return l;}),go:(o,g)=>{const n=o.tw||0;g.rotation.z=n>8?Math.sin(U.uTime.value*2.1)*.0016*(n-6):0;g.visible=!(o._fell>G.t-5);}},
  fskit:{on:()=>1,mk:()=>playPart(...funPins.map(([x,z])=>{const m=playGrp('fpin',funSkit);m.position.set(x,.068,z);return m;})),go:(o,g)=>{const H=o._hit,k=H?clamp((G.t-H.t)*2.6,0,1):0,up=H&&G.t-H.t>3.2;g.children.forEach((m,i)=>{const d=H&&!up&&i<H.n&&k>0,[x,z]=funPins[i];m.visible=!(d&&G.t-H.t>1.6);m.rotation.set(d?-1.5*k*(.7+(i%3)*.15):0,0,d?((i%2)*2-1)*k*.9:0);m.position.set(x+(d?((i%2)*2-1)*k*.07:0),.068+(d?.03*k:0),z-(d?k*.12:0));});}},
  fpuppet:{on:o=>(o._u?.[0]?1:0)+(o._u?.[1]?2:0),mk:(o,n)=>playPart(...[0,1].map(i=>{const m=playGrp('fpu'+i,funPupM[i]);m.visible=!!(n&(i+1));return m;})),go:(o,g)=>g.children.forEach((m,i)=>{const p=byId(o._u?.[i]);if(!m.visible||!p?._r)return;const t=funT(p),[x,y]=funPup(i,t);m.position.set(x,y,.2);m.rotation.set(sin(t*4.4+i)*.14,sin(t*1.3+i)*.5+(i?-.4:.4),sin(t*2.2+i)*.16);})},
  fdance:{on:()=>1,mk:()=>playPart(...[0,1].map(()=>playGrp('fdl',()=>[put(geo('fdq',()=>new THREE.PlaneGeometry(.27,.27).rotateX(-Math.PI/2)),glow('#fff2b0',1.4),0,0,0)]))),go:(o,g)=>g.children.forEach((m,i)=>{const p=byId(o._u?.[i]);m.visible=!!p?._r&&p._pose==='fstep';if(!m.visible)return;const n=Math.floor(funT(p)*5.4/Math.PI)%4,[a,b]=[[-.295,0],[.295,0],[0,-.295],[0,-.295]][n];m.position.set((i?.48:-.48)+a,.038,.42+b);})},
  fmagic:{on:o=>o._rb>G.t?1:0,mk:()=>playGrp('frab',()=>[S(.055,'fab:#fbf7f0',-.1,.97,.3,1,1.05,.95),[-.02,.02].map(x=>rot(S(.022,'fab:#fbf7f0',-.1+x*1.2,1.06,.29,.6,2.4,.5),0,0,-x*6)),S(.01,'#e58bb0',-.1,.965,.35),[-.02,.02].map(x=>S(.007,INK,-.1+x,.985,.345))]),go:(o,g)=>{g.position.y=Math.min(0,-.12+(6-(o._rb-G.t))*.12)+Math.sin(U.uTime.value*6)*.006;}},
  fpads:{on:o=>o._u?.[0]?1:0,mk:()=>playPart(playGrp('fpl',()=>[put(geo('fpq',()=>new THREE.PlaneGeometry(.15,.13).rotateX(-Math.PI/2+.32)),glow('#fff2b0',1.2),0,0,0)])),go:(o,g)=>{const p=byId(o._u?.[0]);if(!p?._r)return;const n=Math.floor(funT(p)*2.8),x=(((n*7)%3)-1)*.2,z=(n*5)%2?.09:-.09;g.children[0].position.set(x,.975-z*.33,-.18+z);}},
});

/* ---------- what is said ---------- */
FUNTX.push(String.raw`
fslot 0 🏎️ {p}’s car takes the bend as a suggestion and is found under the sofa
fslot 1 🏎️ {p} races alone and comes second
fslot 2 🏎️ {p} beats {q} by the length of a bonnet
fdance 0 🕺 {p} has invented a fifth arrow. The mat does not recognise it
fdance 1 🕺 {p} dances against the machine. The machine does not sweat
fdance 2 🕺 {p} beats {q} on the mat. The floor below would like a word
fkar 1 🎤 {p} sings to an empty room and asks it for an encore
fkar 2 🎤 {p} outsings {q}. It was not close, and it was not quiet
fkar 3 🎤 {p} wins the microphone for the evening. Getting it back is another matter
ftower 0 🧱 The tower comes down on {p}. {q} says nothing, loudly
ftower 2 🧱 Crash. {p} was not touching it and has {q} to thank for that
ftower 3 🧱 Crash. Everybody points at somebody else, and {p} points best
ftower 4 🧱 Thirty blocks without a crash. Nobody in the room has breathed since {p} took the last one
fskit 0 🎳 {p}’s ball stays in the gutter from beginning to end, and nobody says a word
fskit 1 🎳 {p} plays skittles alone and moves the line a little
fskit 2 🎳 {p} beats {q}, who now has a theory about the floor
fskit 3 🎳 {p} wins the evening at the skittles and walks like it
fskit 4 🎳 All ten. {p} had already turned round before the last one fell
fpuppet 0 🎭 The crocodile comes off {p}’s hand in the second act and plays on alone
fpuppet 1 🎭 {p} performs “{x}” for two chairs and a plant. The plant was moved
fpuppet 2 🎭 {p} plays “{x}” before {n} people. The crocodile had the best lines
fpuppet 3 🎭 {p} and {q} play “{x}”. They are still not speaking, in character
fpuppet 4 🎭 {n} people called “Behind you!” at the right moment. {p} bows with both hands full
fpaint 0 🖐️ {p} ran out of paper and did not mention it. The wall did
fpaint 2 🖐️ {p} has painted a cow, or the weather. It hangs on the wall now
fpaint 3 🖐️ {p} and {q} have painted a picture with twenty fingers. It hangs, and so does the table
fmagic 0 🎩 The coin falls out of {p}’s sleeve, then the cards, then an egg
fmagic 1 🎩 {p} makes a scarf disappear with nobody watching. Now nobody can find it
fmagic 2 🎩 {p} shows a trick to {n} people. One of them saw it and keeps it to themselves
fmagic 4 🎩 {n} people have looked into {p}’s hat. It was empty until it was not
fharp 0 🎶 {p} plays the harp like a gate
fharp 1 🎶 {p} plays the same eight bars and gets as far as the seventh
fharp 2 🎶 {p} plays the harp, and two people in the next room stop arguing
fharp 3 🎶 {p} runs both hands over all the strings at the end. It means nothing, and everyone sighs
fharp 4 💒 {p} played the harp at a wedding: {$} and a slice of cake in the case
fpads 0 🥁 {p} holds the beat until it is needed
fpads 1 🥁 {p} drums with headphones on. In the room one hears two sticks and some breathing
fpads 2 🥁 {p} has found a groove and will not put it down
fpads 3 🥁 {p} drums something the whole street could walk to
fpads 4 🥁 {p} drops a stick, catches it on the off-beat and will always say it was planned
`);

/* ---------- when it breaks, when somebody wishes for it, and what is nothing for a belly ---------- */
const FUNROUGH=['fdance','fskit'],FUNOFF=[];
Object.assign(PLAYBAD,{fslot:['The slot-car track has no power on the bend everybody underestimates','Clean the rails','🔌',14,'cook','wrench'],fdance:['The left arrow of the dance mat has given up under the pressure','Mend the left arrow','⬅️',16,'crouch','wrench'],fkar:['The karaoke box plays only the introduction, again and again','Get past the introduction','🎙️',14,'cook','wrench'],fpads:['One drum pad now makes the sound of a duck','Take the duck out','🦆',12,'cook','wrench']});
for(const k of['fdance','fkar','fpads'])if(FUNG[k])FUNG[k].bad=.012;
WANTS.push(
  ['do:fslot',()=>'Race the slot cars','🏎️',450,{growup:3,pleasure:2},()=>has('fslot')],['do:fdance',()=>'Dance on the mat','🕺',500,{pleasure:2,popularity:2,growup:1},p=>p.age==='elder'?[]:has('fdance')],['do:fkar',()=>'Sing karaoke','🎤',500,{popularity:3,pleasure:2},()=>has('fkar')],
  ['do:fskit',()=>'Play skittles','🎳',450,{pleasure:2,popularity:2,family:1},()=>has('fskit')],['do:fpuppet',()=>'Put on a puppet play','🎭',600,{family:3,growup:3},()=>has('fpuppet')],['do:fpaint',()=>'Paint with somebody small','🖐️',600,{family:4},p=>grown(p)&&fam().some(q=>q.age==='toddler'||q.age==='child')?has('fpaint'):[]],
  ['do:fmagic',()=>'Practise a trick','🎩',500,{popularity:3,knowledge:1,growup:2},()=>has('fmagic')],['do:fharp',()=>'Play the harp','🎶',500,{knowledge:2,romance:1,pleasure:1},()=>has('fharp')],['do:ftower',()=>'Build a tower that wobbles','🧱',450,{family:2,growup:2,pleasure:1},()=>present().length>1?has('ftower'):[]],
);
