/* ============================================================
   Rooms, part 3: what happens without an order, how it looks, and what is said about it.
   ============================================================ */
/* ---------- after washing, sleeping, coming home ---------- */
for(const k of['shower','bath'])roomAfter(k,(p,o)=>{const r=L.objs.find(q=>q.type==='towelrail'&&roomSame(q,o)&&!q.broken),m=L.objs.some(q=>q.type==='bathmat'&&roomSame(q,o));if(m)roomPutOn(p,'comfort',9);if(r){roomPutOn(p,'comfort',22);bubble(p,'🧖');if(isWinter())roomSay(p,'warmtowel',2,{auto:1});}});
roomAfter('sleep',(p,o)=>{if(hour()>5&&hour()<11&&p.hh&&big(p)&&!(p._teeth>G.t)&&!dueSoon(p)&&!p.q?.length&&chance(.3+p.pers.neat*.05)){const t=L.objs.filter(q=>q.type==='toothmug'&&!q.fire).sort((a,b)=>way(p,a)-way(p,b))[0];if(t)enqueue(p,objAct('brushteeth',t,true));}if(p.needs.energy<40)return;if(o.fs>G.t){roomPutOn(p,'comfort',22);roomPutOn(p,'energy',6);roomPutOn(p,'fun',6);bubble(p,'🌼');roomSay(p,'freshsleep',2,{auto:1});}if(p.hwb>G.t){p.hwb=0;roomPutOn(p,'comfort',14);}});
roomAfter('laundry',(p,o)=>{if(G.srt>G.t&&o.ld)o.wl=Math.max(1,o.wl||0);});
buildHook('comeHome',(g,p)=>{const k=p.away?.k;g(p);if(!roomMine()||p.away||!p.hh)return;if(roomHas('shoecup')){roomPutOn(p,'comfort',12);if(p.pers.neat>6)roomPutOn(p,'fun',4);}
  if(p.vlD===day()&&(k==='work'||k==='school')){p.vlD=0;if(k==='work'&&p.job)p.job.perf=Math.min(100,p.job.perf+5);else p.grade=clamp(p.grade+2,0,100);roomSay(p,'dressed',2,{auto:1});}});
/** sheltered from the rain, as long as there is a stand full of umbrellas */
buildHook('goHome',(g,q)=>{const o=!q.hh&&q.visit&&!q.svc&&roomMine()&&roomHas('guestbook');if(o&&big(q)&&chance(.7)&&!(o.gb?.[0]?.[0]===q.first)){const l=fam().filter(big).map(p=>rel(q,p).d),d=l.length?Math.max(...l):0,k=d>35?2:d>-5?1:0;o.gb=[[q.first,k,irnd(0,ROOMGUEST[k].length-1),day()],...(o.gb||[])].slice(0,12);if(k===2)bubble(q,'🖊️');}g(q);});
buildHook('snd',(g,n,p,...r)=>{if(n==='bell'&&G&&L&&!G.out){const o=roomHas('doorchime');if(o){o.qg=G.t;return g('chimes',o,o.ml||0);}}return g(n,p,...r);});
/** with an extinguisher on the same storey it takes a minute instead of nine, and the thing is often saved */
buildHook('extinguish',(g,p,o)=>{const e=roomMine()&&p.age!=='child'&&L.objs.filter(q=>q.type==='extinguisher'&&!q.eu&&!q._hid&&lvl(q.z)===lvl(p.z)&&way(p,q)<18).sort((a,b)=>way(p,a)-way(p,b))[0];return e?roomPutOut(p,o,e):g(p,o);});
function*roomPutOut(p,o,e){p._rush=1;const t0=o.fire;try{bubble(p,'🧯');if(!(yield*goto(p,roomFront(p,e),1)))return;if(e.eu||e._hid)return;e._hid=1;p._gear='foam';yield*wait(p,.4,{pose:'reach'});if(!(yield*goto(p,cellsAround(o),1)))return;p.face=angTo(p,...center(o));snd('foam',p);yield*wait(p,1.6,{pose:'spray',tick:dt=>roomFoam(p,dt)});e.eu=1;if(L.objs.includes(o)&&o.fire){burnt(o,p);if(G.t-t0<30&&L.objs.includes(o))o.broken=false;roomSay(p,'extinguish',2,null);}}finally{p._rush=0;p._gear=null;e._hid=0;}}
buildHook('serveFood',(g,p,at,amt,q,n,...r)=>roomServe(g,p,at,amt,q,n,r));
function*roomServe(g,p,at,amt,q,n,r){const mine=roomMine(),rack=mine&&L.objs.some(o=>o.type==='spicerack'&&roomSame(p,o)),T=mine&&G.laid?.t>G.t&&objById(G.laid.o);if(rack)q+=.5;if(T)q+=.8;yield*g(p,at,amt,q,n,...r);if(!mine)return;for(const o of L.objs)if(OBJ[o.type].acts.includes('binout')&&lvl(o.z)===lvl(p.z)){o.rb=(o.rb||0)+2.5;break;}
  if(T){for(const f of present())if((f.hh||f.visit>G.t)&&big(f)&&!asleep(f)){roomPutOn(f,'social',8);roomPutOn(f,'fun',5);}if(G.event&&isParty(G.event))score(4);roomSay(byId(G.laid.by)||p,'laidmeal',2,{auto:1},{q:p.first});}
  const o=roomHas('dinnergong');if(o&&p.hh&&lvl(o.z)===lvl(p.z)&&way(p,o)<12)yield*ACTS.gong.gen(p,o,null,null);}

/* ---------- the glass of water, and the cat ---------- */
const roomStand=b=>b&&L.objs.find(o=>roomKind(o.type)==='nightstand'&&roomSame(o,b)&&!o.fire&&Math.hypot(center(o)[0]-center(b)[0],center(o)[1]-center(b)[1])<2.3);
roomAfter('sleep',(p,o)=>{const n=roomStand(o);if(n&&roomTake(n,'g')){roomPutOn(p,'comfort',7);roomPutOn(p,'hunger',2);bubble(p,'🥛');}});
{const P=PETACT.perch,g=P.at;P.at=(q,a,p,o)=>{g(q,a,p,o);if(!o||!roomMine()||!q.on||q.k!=='cat')return;const c=['g','c'].find(c=>o.qi?.includes(c)),y=o._h||.5,f=dirOf(o.r),[X,Z]=center(o);if(c&&chance(.6)){roomTake(o,c);const x=X+f[0]*.55,z=Z+f[1]*.55;playFly?.(c==='g'?'glassfall':'cupfall',[X+f[0]*.2,y+wyOf(o.z),wzOf(Z)+f[1]*.2],[x,.05+wyOf(o.z),wzOf(Z)+f[1]*.55],.6,.05);snd('dishes',q);petSay(q,`${q.name} has pushed something off the furniture, slowly and with eye contact`,'🐈');}else if(o.qj>18&&chance(.4)){o.qj-=13;roomDust(X,y,Z,6,['#4aa3d8','#e8604c','#f2c230']);petSay(q,`${q.name} is lying on the jigsaw. Some of the sky is under the sofa now`,'🧩');}};}
PLAYM.glassfall=()=>ROOMBITS.g();PLAYM.cupfall=()=>ROOMBITS.c();

/* ---------- the clock ---------- */
playHook('everyMinute',f=>{f();if(!roomMine())return;for(const o of L.objs)switch(o.type){
  case 'dryer':if(o.ld&&!(o.run>G.t)){G.dry=Math.min(24,(G.dry||0)+o.ld);o.ld=0;snd('ding',o);const p=byId(o.by);if(p&&p.hh&&!p.away)roomSay(p,'drywash',chance(.35)?0:2,{auto:1},{bad:0});}break;
  case 'ironstove':if(o.lit>G.t)for(const q of present())if(playNear(o,q,5)&&roomSame(o,q))roomPutOn(q,'comfort',.14);break;
  case 'roomfan':{const l=WX.hot>.35&&!o.broken?present().filter(q=>roomSame(o,q)):[];if(l.length)o.fan=G.t+2;if(o.fan>G.t)for(const q of l)roomPutOn(q,'comfort',.2);if(o.fan>G.t&&chance(.02)){const t=L.objs.find(t=>t.qi?.includes('m')&&roomSame(o,t)&&Math.hypot(t.x-o.x,t.z-o.z)<4);if(t){roomTake(t,'m');const[x,z]=center(t);burst(x,.7,z,5,['#fffdf6','#e8604c'],{v:1,up:.8,g:.5,size:.12,life:1.4});}}}
}});
playHook('hourly',(f,H)=>{f(H);if(!L||G.out)return;G.brol=roomHas('umbstand')?1:0;const here=present().filter(big).length;
  for(const o of L.objs){const t=o.type;
    if(OBJ[t].acts.includes('binout')){if(H>7&&H<23)o.rb=Math.min(40,(o.rb||0)+here*.09);if((o.rb||0)<roomBinCap(o))for(const q of L.objs)if(q.dirt>1&&OBJ[q.type].cat==='kitchen'&&roomSame(q,o))q.dirt-=.5;else;else if(chance(.12)&&here){const q=present().find(q=>q.hh&&q.pers.neat>5&&!asleep(q)&&roomSame(q,o));if(q)bubble(q,'🤢');}}
    if(t==='bottlerack'&&!o.bt)o.bt=[0,0,0,0].map(()=>day());
    if(t==='buffet'&&o.bf>0&&o.bu<G.t){o.bf=0;}
    if(t==='freezer'&&o.broken&&o.fz?.length&&chance(.12)){o.fz=[];const c=roomFront(present()[0]||fam()[0],o)[0];if(c&&walkable(...c))addObj('puddle',...c);note('The freezer is broken, and everything in it has thawed. The cat has been informed','🧊',null,1);}
    if((t==='clockradio'||t==='aclock')&&o.al===H){const l=present().filter(q=>q.hh&&asleep(q)&&roomSame(q,o)&&!q.ill);snd('morning',o);let n=0;for(const q of l)if(roomWake(q,'⏰')){n++;const m=q.needs.energy;roomPutOn(q,'fun',t==='clockradio'?m<35?-6:6:-8);if(m<35)bubble(q,'😤');}if(l[0]&&n)roomSay(l[0],'setalarm',l[0].needs.energy<35?0:t==='clockradio'?2:1,{auto:1},{bad:0});}
  }
  if(H>21||H<1)for(const p of present())if(p.hh&&grown(p)&&asleep(p)&&p._on?.o&&chance(.3)){const n=roomStand(p._on.o);if(n&&!/g/.test(n.qi||''))roomPut(n,'g',3);}
  /* children wake from a bad dream where nothing glows; everybody else who is afraid of the dark, too */
  if(H===2||H===3)for(const p of present()){if(!p.hh||!asleep(p)||!(p.age==='child'||hasQuirk(p,'dark'))||p.ill||!chance(.055))continue;if(L.objs.some(o=>o.type==='nightlight'&&o.qs!==0&&roomSame(o,p)))continue;const q=present().filter(q=>q.hh&&grown(q)&&asleep(q)&&q!==p).sort((a,b)=>rel(p,b).l-rel(p,a).l)[0];if(!q)continue;const bed=p._on?.o;stopAll(p);enqueue(p,{n:'A bad dream',ic:'👻',key:'baddream',auto:false,*gen(a){release(a);bubble(a,'👻');yield*wait(a,1.5,{pose:'cry'});if(!(yield*approach(a,q)))return;bubble(a,'😨');yield*wait(a,3,{pose:'talk'});bubble(q,'🫂');roomPutOn(q,'energy',-5);roomPutOn(a,'social',22);changeRel(a,q,6,4);changeRel(q,a,3,2);yield*wait(a,2);if(bed&&L.objs.includes(bed))enqueue(a,objAct('sleep',bed,true));}});roomSay(p,'nightlight',0,{auto:1},{q:q.first,bad:0});break;}
});
buildHook('refreshRooms',g=>{g();for(const o of L.objs)if(OBJ[o.type].acts?.includes('binout')&&o.rb>0){const c=roomBinCap(o),r=rooms[roomOfO(o)];r.env-=o.rb>=c*1.4?6:o.rb>=c?3:0;}});
/** what people write on leaving: cool, polite, warm */
const ROOMGUEST=[['Thank you for the chair','It was raining, so we stayed','Interesting curtains','The toilet is hard to find, but worth it'],['A lovely evening. What was in the soup?','Next time I bring my own slippers','We laughed. I do not remember at what','The biscuits were good. Both of them','Very nice. I have counted the spoons, all there'],['I did not want to go home, and for two hours I did not','If you ever move, please take me with you','The best sofa in the street','Same time next week? I have already said yes at home','I have hidden a biscuit. You will find it when you need it','This house smells like being invited']];
function roomGuests(o){const b=el('div','');for(const[n,k,i,d]of o.gb||[]){const r=el('p','');r.append(el('b','',esc(n)),document.createTextNode(' · '),el('small','',`Day ${d+1}`),el('br'),el('i','',esc(ROOMGUEST[k][i])));b.append(r);}if(!o.gb?.length)b.append(el('p','','Still empty. Somebody has already tried out the pen'));dialog({ic:'📖',title:'Guest book',body:b});}

/* ---------- how it looks ---------- */
const roomSwing=(o,g,k=1)=>{const u=G.t-(o.qg??-99);g.rotation.x=u<9&&u>=0?Math.sin(u*7)*.32*Math.exp(-u*.42)*k:0;},roomSix=['#c9302c','#3f7fb5','#f2c230','#5f9a45','#8661b0','#f2852b','#8fc9bd','#e85d9a'],roomCoats=['#7d2f3a','#2f4f7a','#5f7a4f','#c9a26a','#33363a','#8a5a7a','#3f7f86','#a8483e'],roomAtHome=()=>G.people.filter(p=>!p.away&&big(p)&&!p.svc&&(p.hh||p.visit>G.t));
/** an overlay built from parts: [name, what, x, y, z] */
const roomShow=l=>{const g=new THREE.Group();for(const[k,f,x=0,y=0,z=0]of l){const m=geoObj('rm'+k,()=>[f()]);m.position.set(x,y,z);g.add(m);}return g;};
Object.assign(PLAYX,{
  blender:{on:o=>o.sm||0,mk:(o,c)=>roomShow([['sm'+c,()=>ROOMX.smooth(c)]]),go:(o,g)=>{if(o.qon>G.t)g.rotation.y+=.7;}},
  pedalbin:{on:o=>o.rb>=roomBinCap(o)?1:0,mk:()=>roomShow([['bf',ROOMX.binful]])},
  sortbin:{on:o=>o.rb>=roomBinCap(o)?1:0,mk:()=>{const g=roomShow([['bf',ROOMX.binful,-.33,.21,-.03],['bf',ROOMX.binful,.33,.2,-.05]]);g.children.forEach(m=>m.scale.setScalar(.66));return g;}},
  memoboard:{on:o=>o.qm?.length?o.qm.map(m=>m[2][0]+m[3]).join(''):0,mk:o=>roomShow(o.qm.map((m,i)=>{const x=[-.24,.02,.25,-.12,.17][i],y=[1.68,1.7,1.62,1.42,1.38][i];return['ck'+m[2]+i+m[3],()=>ROOMX.chalk(m[2],x,y,m[3])];}))},
  dinnergong:{on:()=>1,mk:()=>{const g=roomShow([['gg',()=>G3(ROOMX.gong()),0,-1.13,.15]]);g.position.set(0,1.13,-.15);return g;},go:(o,g)=>roomSwing(o,g)},
  buffet:{on:o=>Math.ceil((o.bf||0)/5),mk:(o,n)=>roomShow([['b0',()=>G3(ROOMX.dish0()),.62,.794,-.12],['b1',()=>G3(ROOMX.dish1()),-.02,.796,.02],['b2',()=>G3(ROOMX.dish2()),-.3,.796,-.2]].slice(0,n))},
  bottlerack:{on:o=>Math.min(20,roomBottles(o).length),mk:(o,n)=>roomShow(Array.from({length:n},(_,i)=>['bo'+(i*7)%20,()=>ROOMX.bottle((i*7)%20,i)]))},
  toothmug:{on:()=>Math.min(8,fam().length)||0,mk:(o,n)=>{const g=roomShow(Array.from({length:n},(_,i)=>['tb'+i,()=>G3(ROOMX.brush(roomSix[i])),-.08+Math.sin(i*2.4)*.02,1.145,-.42+Math.cos(i*2.4)*.02]));g.children.forEach((m,i)=>m.rotation.set(Math.cos(i*2.4)*.24,i,-Math.sin(i*2.4)*.24));return g;}},
  laundrybasket:{on:()=>Math.min(3,Math.ceil((G.lau||0)/3)),mk:(o,n)=>roomShow([['wp'+n,()=>G3(ROOMX.washpile(n))]])},
  dryer:{on:o=>o.run>G.t?1:0,mk:()=>roomShow([['tm',()=>G3(ROOMX.tumble()),0,.4,.27]]),go:(o,g)=>{if(speed)g.children[0].rotation.z-=.09;}},
  valet:{on:o=>o.vl&&(o.vl[1]>day()||o.vl[1]===day()&&hour()<9)?1+o.vl[2]:0,mk:(o,n)=>roomShow([['of'+n,()=>G3(ROOMX.outfit(roomCoats[n-1]))]])},
  coathooks:{on:()=>roomAtHome().slice(0,5).map(p=>p.id).join()||0,mk:o=>roomShow(roomAtHome().slice(0,5).map((p,i)=>{const h=[.62,.78,.7][p.id%3]*(p.age==='child'?.62:1);return['ct'+p.id%8+h,()=>G3(ROOMX.coat(roomCoats[p.id%8],h)),-.36+i*.18,0,.045];}))},
  shoecup:{on:()=>roomAtHome().slice(0,4).map(p=>p.id).join()||0,mk:()=>{const g=roomShow(roomAtHome().slice(0,4).map((p,i)=>['sh'+p.id%8,()=>G3(ROOMX.shoes(roomCoats[(p.id*3)%8])),-.33+i*.22,0,.04]));g.children.forEach((m,i)=>{m.rotation.y=[.1,-.06,.16,-.2][i];});return g;}},
  doorchime:{on:o=>1+(o.c||0),mk:(o,n)=>{const g=roomShow([['tu'+n,()=>G3(ROOMX.tubes(OBJ.doorchime.cols[n-1]))]]);g.position.set(0,1.775,-.4);return g;},go:(o,g)=>{roomSwing(o,g,.4);g.rotation.z=g.rotation.x*.8;}},
  heightchart:{on:o=>o.hm?.length?o.hm.length+'|'+o.hm.at(-1)[1]:0,mk:o=>roomShow(o.hm.map(m=>['mk'+m[0]%8+m[1],()=>G3(ROOMX.mark(roomSix[m[0]%8],.05+m[1]/100))]))},
  roomfan:{on:()=>1,mk:()=>{const g=roomShow([['fr',()=>G3(ROOMX.fanrotor())]]);g.position.set(0,1.16,.05);return g;},go:(o,g)=>{if(o.fan>G.t&&speed)g.rotation.z-=.62;}},
  table:{on:o=>G.laid?.o===o.id&&G.laid.t>G.t?1:0,mk:o=>{const b=new THREE.Box3().setFromObject(objModel(o.type,o.c||0)),y=roomTopOf(o.type),X=b.max.x,Z=b.max.z,W2=X-.24,l=[];for(const s of[-1,1]){l.push(['cd',()=>G3(C(.036,.012,'metal:#dcb75e',0,0,0),C(.011,.19,'#fbf3df',0,.012,0),cone(.008,.03,glow('#ffd27a',2),0,.202,0,8)),s*.1,y,0]);for(const a of X>.7?[-.42,.42]:[0])l.push(['np',()=>G3(cone(.045,.075,'fab:#f3ead6',.0,0,0,4),B(.004,.004,.15,STEEL,.1,0,0),B(.004,.004,.15,STEEL,-.1,0,0)),a,y,s*(Z-.17)]);}return roomShow(l);}},
});
/** the catalogue shows them with what hangs or stands in them: the key that mk gets */
for(const[t,n]of Object.entries({dinnergong:1,doorchime:0,roomfan:1,buffet:3,bottlerack:14,toothmug:3,laundrybasket:2}))OBJ[t].look=(t,c)=>{const m=objModel(t,c);m.add(PLAYX[t].mk({type:t,c,id:1},n||1+c));return m;};
/** what is carried or worn meanwhile */
GEAR.binsack=[['binsk',()=>[S(.17,'plas:#33363a',0,-.24,0,1,1.25,.95),C(.03,.09,'plas:#33363a',0,-.1,0,.05),rot(cone(.05,.06,'plas:#33363a',0,-.02,0,8),.3)],'g',(m,p)=>{const q=p._r.P.q;m.scale.setScalar(.6+.4*q);gearSet(m,-.3*q,p._r.y+.72*q,.06+Math.sin(p._r.phase||0)*.03,0,0,.1);}]];
GEAR.linen=[['linst',()=>[0,1,2,3].map(i=>R(.36,.05,.28,'fab:'+['#fffaf0','#cfe0e6','#fffaf0','#e8c7cf'][i],i%2*.01,i*.052,0,.02)),'g',(m,p)=>gearSet(m,0,p._r.y+.96*p._r.P.q,.3*p._r.P.q)]];
GEAR.tray=[['trayb',()=>MODEL.bedtray('#c98f55'),'g',(m,p)=>gearSet(m,0,p._r.y+.98*p._r.P.q,.36*p._r.P.q)]];
GEAR.foam=[['foamb',()=>MODEL.extinguisher('#d8342c').flat(9).filter(m=>m&&m.position.x*m.position.x<.03&&m.position.y<1.4&&m.position.z>-.47).map(m=>m.translateY(0)),'g',(m,p)=>gearSet(m,-.12,p._r.y+.62*p._r.P.q-.86,.36+.32*p._r.P.q)]];
GEAR.towelwrap=[['twrap',()=>[roomSheet('tw',20,7,(u,v)=>{const a=(u-.5)*4.6+Math.PI,r=.205+v*.035+.008*Math.sin(u*40);return[Math.sin(a)*r*1.12,-v*.5+.012*Math.sin(u*9),-Math.cos(a)*-r*.86];},'fab:#8fc9bd')],'chest',(m,p)=>{m.scale.setScalar(p._r.P.q);gearSet(m,0,.14*p._r.P.q,0);}]];
const roomBlank=o=>(u,v)=>{const x=(u-.5)*(.68+v*.16),e=Math.abs(u-.5)*2,s=v*1.14,dy=e>.66?(e-.66)*.42:0,f=.009*Math.sin(u*15+v*5);return s<.2?[x*.88,.1-dy*.4+(.2-s)*1.05+o,.13-(.2-s)*.1+f+o]:s<.6?[x,.098-dy+f+o,.13+(s-.2)*1.05]:[x,.098-dy*.6-(s-.6)*.93+o*.3,.55+.05*Math.sin((s-.6)*5)+f+o];};
GEAR.blanket=[['blnk',()=>[roomSheet('bk',16,18,roomBlank(0),'fab:#b5574a'),...[[.13,.2,'#e6cf9a'],[.8,.86,'#e6cf9a'],[.89,.92,'#4f7a76'],[.945,.965,'#e6cf9a']].map(([a,b,c],i)=>roomSheet('bks'+i,16,2,(u,v)=>roomBlank(.004)(u,a+(b-a)*v),'fab:'+c))],'g',(m,p)=>{const q=p._r.P.q;m.scale.setScalar(q);gearSet(m,0,p._r.y+p._r.P.hip,0);}]];
/** simple movements */
const roomArm=(a,b)=>(p,t,k)=>[a&&[a(p,t,k),a.h||'fwd'],b&&[b(p,t,k),b.h||'fwd']];
Object.assign(POSE,{
  writewall(T,t,r){POSE.idle(T,t,r);T.head[0]=-.06;T.head[1]=sin(t*.9+r.seed)*.12;},
  sniffjar(T,t,r){POSE.idle(T,t,r);const s=sin(t*.9+r.seed);T.head[0]=s>.2?-.16:.12;T.chest[0]=s>.2?.08:0;},
  gongstrike(T,t,r){POSE.idle(T,t,r);T.chest[1]=sin(t*3)*.18;},
  cosystand(T,t,r){POSE.idle(T,t,r);T.head[2]=.12+sin(t*.7)*.05;T.head[0]=-.06;T.root[2]=sin(t*1.1)*.03;T.armL[0]=T.armR[0]=-.55;T.armL[2]=-.3;T.armR[2]=.3;T.foreL[0]=T.foreR[0]=-1.9;},
  soakfeet(T,t,r){sitLegs(T);T.shinL[0]=1.2+sin(t*1.1)*.06;T.shinR[0]=1.2-sin(t*1.1+.6)*.06;T.footL[0]=sin(t*1.7)*.18;T.footR[0]=-T.footL[0];T.spine[0]=-.03;T.head[0]=-.14+sin(t*.4)*.06;T.head[2]=.1;},
  teeth(T,t,r){POSE.idle(T,t,r);T.head[2]=sin(t*.8)*.12;T.head[0]=.06;T.chest[0]=.05;},
  sockthrow(T,t,r){POSE.idle(T,t,r);const u=r.act>=0?r.act:0;T.chest[0]=-.08+u*.2;T.shinL[0]=T.shinR[0]=.3-u*.25;T.legL[0]=T.legR[0]=-.18+u*.12;T.head[0]=-.1;},
  spray(T,t,r){playStand(T,.22);T.chest[0]=.1;T.root[1]=sin(t*2.2)*.16;T.head[1]=-T.root[1]*.6;},
  attention(T,t,r){T.neck[0]=-.08;T.head[0]=-.06;T.armL[2]=.05;T.armR[2]=-.05;T.footL[0]=T.footR[0]=sin(t*.9)>.55?.34:0;r.bob=sin(t*.9)>.55?.03:0;T.spine[0]=-.04;},
  breeze(T,t,r){playStand(T,.16);T.chest[0]=.14;T.head[0]=-.24;T.head[2]=sin(t*.6)*.1;T.armL[2]=.75+sin(t*1.3)*.08;T.armR[2]=-.75-sin(t*1.3)*.08;T.foreL[2]=.2;T.foreR[2]=-.2;},
  cosysit(T,t,r){sitLegs(T);T.spine[0]=-.16;T.head[0]=.08;T.head[2]=.1+sin(t*.3)*.05;T.chest[0]=-.04;},
  gazeout(T,t,r){sitLegs(T);const s=p=>p;T.chest[1]=.42;T.head[1]=.72+sin(t*.3+r.seed)*.14;T.head[0]=-.04;T.head[2]=-.05;T.shinL[0]=1.2;},
  makebed(T,t,r){playStand(T,.12);T.spine[0]=.42;T.chest[0]=.34+sin(t*2)*.05;T.head[0]=-.2;T.root[2]=sin(t*1.4)*.05;},
});
for(const k of['soakfeet','cosysit','gazeout'])SIT[k]=1;
HANDS.writewall=(p,t,k)=>[null,[k.body(-.08+(Math.sin(t*.5)*.13+Math.sin(t*6)*.02)*k.q,k.y+(1.5+Math.sin(t*7)*.03)*k.q,.44*k.q),'fwd']];
HANDS.sniffjar=(p,t,k)=>{const s=clamp(sin(t*.9+p._r.seed)*3,0,1),m=k.body(-.12,k.y+1.5*k.q,.46*k.q),f=k.body(-.04,k.y+1.4*k.q,.19*k.q);return[null,[m.lerp(f,s),s>.5?'face':'fwd']];};
HANDS.gongstrike=(p,t,k)=>{const s=(sin(t*3)+1)/2;return[null,[k.body(lerp(-.42,-.1,s)*k.q,k.y+lerp(1.12,1.02,s)*k.q,lerp(.12,.46,s)*k.q),'in']];};
GEAR.gongstrike=[['mallet',()=>[C(.011,.32,'wood:#c9a26a',0,0,0),S(.04,'fab:#f3ead6',0,.34,0,1,1.15,1)],'handR',m=>gearSet(m,.01,-.08,.02,1.35,0,.1)]];
HANDS.teeth=(p,t,k)=>[null,[k.body(-.06+sin(t*13)*.025,k.y+(1.42+sin(t*6.5)*.006)*k.q,.17*k.q),'face']];
HANDS.sockthrow=(p,t,k)=>{const u=p._r.act>=0?p._r.act:0;return[[k.body(.1,k.y+1.05*k.q,.25*k.q),'up'],[k.body(-.16,k.y+lerp(1.1,1.75,Math.sin(Math.min(1,u)*Math.PI/2))*k.q,lerp(.1,.42,u)*k.q),'up']];};
HANDS.spray=(p,t,k)=>[[k.body(.04,k.y+1.02*k.q,.5*k.q),'in'],[k.body(-.14,k.y+.92*k.q,.34*k.q),'in']];
HANDS.cosysit=(p,t,k)=>[[k.body(.07,k.hip+.3*k.q,.17*k.q),'in'],[k.body(-.07,k.hip+.26*k.q,.18*k.q),'in']];
HANDS.makebed=(p,t,k)=>{const s=sin(t*2);return[[k.body(.2+s*.1,.74,.52*k.q),'down'],[k.body(-.2+s*.1,.74,.52*k.q),'down']];};
HANDS.cosystand=(p,t,k)=>[[k.body(.05*k.q,k.y+(1.24+sin(t*1.1)*.012)*k.q,.235*k.q),'in'],[k.body(-.05*k.q,k.y+(1.2+sin(t*1.1)*.012)*k.q,.24*k.q),'in']];
HANDS.soakfeet=(p,t,k)=>[[k.body(.2,k.hip-.03,-.02),'down'],[k.body(-.2,k.hip-.03,-.02),'down']];
PLAYM.sock=()=>[S(.045,'fab:#f3efe6',0,0,0,1,.85,1),playTorus(.03,.008,'fab:#c9302c',0,.01,0,Math.PI/2)];

/* ---------- what is said ---------- */
const ROOMTX2=String.raw`
teatime 1 🫖 {p} has made a pot of tea for one person. It was a long evening
teatime 2 🫖 Tea is ready. {p} has remembered who takes sugar
teatime 3 🫖 {p} has made tea for {n} people. For a moment nobody said anything, which is the point of tea
hotbottle 2 ♨️ {p} has a hot-water bottle and wants nothing else from life
smoothie 0 🍓 The lid was not on. {p} is now a fruit, and so is the ceiling
smoothie 1 🥤 {p} has blended a smoothie out of what was left. It is brown, but it means well
smoothie 2 🥤 {p} has blended a smoothie, with a glass for {q}
smoothie 3 🥤 {p} has blended something so good that nobody asks about the spinach
binout 0 🗑️ {p} has taken the rubbish out. The bag had been planning to leave on its own
binout 1 🗑️ {p} has taken the rubbish out, after only four reminders
binout 2 🗑️ {p} has taken the rubbish out and met half the street doing the same
binout 3 ♻️ {p} has taken out the bins and brought back the deposit. Crime does not pay, bottles do
whichbin 0 ♻️ {p} and {q} cannot agree on the yoghurt pot. It has been put down between the bins
whichbin 2 ♻️ {p} and {q} have found the right bin for a teabag with a string, a label and a staple
freezeit 2 🧊 {p} has frozen what was left and written “soup” on all of it
thaw 0 🍲 It said “soup”. It was not soup. {p} is eating it all the same
thaw 2 🍲 {p} has warmed up something from March. March was a good month
spice 0 🌶️ {p} has smelled at every jar and sneezed the alphabet into disorder
spice 2 🌶️ {p} now knows by the nose what cumin is. The next dish will hear of it
memo 2 🖍️ There is something on the board for {q}. {p} has drawn an arrow, so that it cannot be missed
readmemo 1 📌 {p} has read the board. “Bin day,” it says, signed by {q}, underlined twice
readmemo 2 🖍️ {q} has drawn something for {p} on the board. It is either a horse or an apology
readmemo 3 💗 {q} has left {p} a line on the board. {p} has read it three times and wiped nothing off
laytable 1 🍽️ {p} has laid the table. The forks are on the wrong side, but they are very straight
laytable 2 🍽️ {p} has laid the table with the good plates. Now somebody has to cook something to match
laidmeal 2 🕯️ Everybody sat up straighter today. {p} had laid the table properly
gong 0 🔔 {p} has struck the gong. There was no food. There was only the gong
gong 2 🔔 The gong has spoken. Nobody can say that they did not hear it
setbuffet 2 🥗 The buffet is open. {p} says that there is enough for everybody, and is looking at nobody
setbuffet 3 🥗 The buffet is so good that the guests are eating slowly, so as to get to the end of it
helpbuffet 2 🍤 {q} has gone to the buffet for the third time, with a different walk
laydown 2 🍾 {p} has laid down a bottle and told it to take its time. Now there are {n}
uncork 0 🍾 {p} has opened a bottle that needed a few more days, and tasted why
uncork 1 🍾 {p} has opened a bottle. It is young and has opinions
uncork 2 🍾 {p} has opened a bottle that has lain here for {n} days. It has used them well
uncork 3 🍾 A very good bottle. {p} and {q} have looked at the label as if they had grown it
uncork 4 🍾 {n} days in the dark, and then this. {p} is telling {q} about the summer of the bottle
warmtowel 2 🧖 {p} came out of the bathroom in a warm towel and is not available for bad news
soakfeet 1 🦶 {p} has bathed the feet and, a little, the floor
soakfeet 2 🦶 {p} has given the feet a bath. The feet have accepted the apology
soakfeet 3 🦶 After work {p} put both feet in warm water and for ten minutes had no job
frommed 0 🗝️ {p} found nothing in the cabinet but the key that nobody knows
frommed 2 🩹 {p} has put on a plaster. There was no wound, but it helped
frommed 3 💊 {p} has taken something from the cabinet. It tastes like it works
brushteeth 0 🪥 {p} has used {q}’s toothbrush. Only {p} and the brush know
brushteeth 1 🪥 {p} has brushed the teeth without being asked. The family is checking for fever
sortwash 2 🧺 {p} has sorted the washing. The red sock has been taken into custody
sockshot 0 🧦 {n} of 6 socks for {p}. The others live on the floor now
sockshot 2 🧦 {n} of 6. {p} calls it training, the family calls it the hall
sockshot 3 🧦 {n} of 6! {p} has bowed to the laundry
drywash 0 🌀 The dryer is done. One sock did not come back
drywash 2 🌀 The washing is dry, warm and full of small lightning
foldwash 2 👕 {p} has folded the washing. The fitted sheet has been rolled up and hidden
foldwash 3 👕 {p} has folded the washing so neatly that nobody dares to take a towel
freshbed 2 🛏️ {p} has put on fresh sheets. Tonight everybody wants to go to bed early
freshsleep 2 🌼 {p} has slept in fresh sheets and got up as a better person, until breakfast
foldout 0 🛏️ {p} has unfolded the sofa bed and is looking for a finger, two coins and the remote control
foldout 2 🛏️ The sofa is a bed now. {p} says it is comfortable, from the kitchen
foldback 2 🛋️ {p} has folded the bed away. It bit only once
setalarm 0 ⏰ The alarm has gone off, and shortly afterwards so did {p}
setalarm 1 ⏰ {p} was woken by the alarm clock. It is now lying in another corner
setalarm 2 ⏰ The radio has woken {p} with a song that will stay all day
nightlight 0 👻 {p} dreamed badly in the dark and has woken {q}. A small light in the room would have helped
layout 2 👔 {p} has laid out the clothes for tomorrow. They look more awake than {p}
dressed 2 👔 {p} left the house in clothes that go together. It has been noticed
bedbreakfast 1 🥐 {p} brought {q} breakfast in bed. The crumbs have moved in for good
bedbreakfast 2 🥐 {p} brought {q} breakfast in bed, with a flower. {q} is trying to remember what day it is
refill 2 🧯 The fire extinguisher is full again. {p} feels safe and a little disappointed
foamplay 0 🧯 {p} only wanted to see whether it works. It works
extinguish 2 🧯 {p} had the extinguisher off the wall before anybody could shout. Hardly anything is burnt
shineshoes 2 👞 {p} has polished the shoes. One can see in them how tired one is
pockets 0 🪙 {p} found some coins in a coat. Nobody asks in whose
pockets 1 🎟️ {p} found an old cinema ticket in a coat, and an old evening with it
pockets 2 🍬 {p} found a sweet in a coat pocket. There was some coat on it
pockets 3 🧤 {p} found the second glove. The first has been thrown away last week
chimeprank 2 😈 There was nobody at the door. {q} has looked twice, and {p} is out of breath for no reason
readguests 2 📖 {p} has read the guest book. {q} writes as if there had been food
measure 0 📏 {q} has not grown since the last time. {q} suspects the wall
measure 1 📏 {q} is {n} cm tall. It is on the wall now, so it is true
measure 2 📏 {q} has grown {n} cm, one of them by standing on tiptoe
cosy 2 🧣 {p} is under a blanket and can only be reached with cocoa
cosy 3 🧣 {p} and {q} are sharing a blanket. The border is under negotiation
coolfan 0 🌬️ {p} stood in front of the fan. It was not hot. {p} is now a little cold and very free
coolfan 2 🌬️ {p} is standing in front of the fan and says “aah” for as long as the breath lasts
fanvoice 2 🗣️ {p} has spoken to the family through the fan. They come in peace
chestnuts 0 🌰 It was meant to be a snack. {p} is opening the window
chestnuts 2 🌰 {p} has roasted something on the stove and eaten it too hot, as one has to
chestnuts 3 🌰 {p} has roasted something for {n} people. The room smells of a winter one would like to have had
watchrain 0 🧱 {p} has sat in the window seat and looked at a wall. The wall has not looked back
watchrain 2 🪟 {p} has looked out of the window for a while. The street has passed the inspection
watchrain 3 🌧️ {p} has watched the weather from the inside, which is the right side`;
roomTexts(ROOMTX2);
/** what hums and crackles; filled in 7q-rooms.js */
let refreshRoomSound=()=>{},roomHum=0;
buildHook('syncView',(g,dt,t)=>{g(dt,t);if(roomMine()&&speed&&speed<3&&(roomHum-=dt)<0){roomHum=.25;refreshRoomSound();}});
