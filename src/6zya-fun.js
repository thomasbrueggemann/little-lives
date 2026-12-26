/* ============================================================
   More to do, part 3: makers and collectors. What happens over days is done once a day at five.
   Saved on things
     fradio  o.qs contacts · fmicro o.sl slides seen · fdetect o.fi finds · fpress o.pn papers printed
     fants   o.an how many (0..100), o.fd fed on day · fbonsai o.n days grown, o.sh shape, o.tr cut on day
     fdummy  o.pr progress, o.dr [person, colour] · fsoap o.sb bars · fginger o.gs begun, o.gl how strong, o.gb bottles
   ============================================================ */
/** a line of a submenu */
const funTo=(k,o,n,ic,x)=>({n,ic,f:()=>order(playAct(k,o,false,n,ic,x))});
const funSell=(p,kind,v)=>{v=Math.round(v*workGlut(kind));if(workSell(kind,v,p))return 0;pay(v);return v;};
Object.assign(GOODS,{soap:['a bar of soap','🧼'],leaflet:['a leaflet','📰'],ginger:['a bottle of ginger beer','🍾'],dress:['a dress','👗'],bonsai:['a bonsai','🪴']});
const FUNPLACE=[['the lighthouse on the next headland','🗼'],['a farmer with a cold','🐄'],['a ferry in the fog','⛴️'],['a school class that wants to know everything','🏫'],['a lorry driver who has not spoken since Tuesday','🚚'],['a weather ship','🌦️'],['a monastery','⛪'],['an expedition in the ice','🐧'],['an island with nine inhabitants','🏝️'],['somebody who is just flying over the house, very high','🛰️']];
const FUNSLIDE=[['a biscuit crumb','🍪'],['the leg of a fly','🪰'],['an onion','🧅'],['a drop from the pond','💧'],['a hair, whose is the question','💇'],['the kitchen sponge','🧽'],['a snowflake that was','❄️'],['pollen','🌼'],['salt','🧂'],['the wing of a moth','🦋'],['jam','🍓'],['nothing, very sharp','✨']];
const FUNFIND=[['a bottle cap','🥫',0],['another bottle cap','🥫',0],['a bent spoon','🥄',2],['a toy car, slightly run over','🚗',4],['a belt buckle','🪢',6],['a key to nothing','🗝️',3],['a coin with somebody’s nose on it','🪙',35],['a watch that is right twice a day','⌚',45],['a silver thimble','🧵',60],['a tin with a letter in it','✉️',20],['an old medal','🎖️',90],['a small gold bird','🐦',220]];
const FUNPAPER=['Cat Found, Cat Unimpressed','Council Discusses Bench Until Dark','Man Paints Fence, Fence Wins','Local Marrow Too Big for Door','Bus Arrives on Time, Nobody Ready','Who Keeps Ringing at Number Four?','Choir Seeks Tenor, Any Tenor','Lost: One Glove. Found: Another'],FUNMIS=['Mayor Opens New Ditch','Fresh Fish Sings Every Friday','Public Bathing in Soup','Dogs Must Be Carried, Owners on a Lead'];

/* ---------- movements ---------- */
Object.assign(POSE,{
  fpeep(T,t,r){sitLegs(T);T.spine[0]=.24;T.chest[0]=.34;T.head[0]=-.06;T.head[1]=-.06;playArms(T);r.bob=0;},
  fnote(T,t,r){playStand(T,.06);T.head[0]=sin(t*.5)>.2?-.02:.34;T.chest[0]=.05;playArms(T,-.7,-1.2);},
  fsnip(T,t,r){playStand(T,.1);T.spine[0]=.14;T.chest[0]=.16;T.head[0]=.22;T.head[2]=sin(t*.6)*.18;T.root[2]=sin(t*.3)*.05;playArms(T,-.9,-1);},
  fpin(T,t,r){playStand(T,.12);T.chest[0]=.1;T.head[0]=.08+sin(t*.6)*.12;T.head[2]=sin(t*.45)*.14;T.root[2]=sin(t*.4)*.05;playArms(T,-1.3,-.7);},
  fstir(T,t,r){playStand(T,.14);T.spine[0]=.12;T.chest[0]=.2;T.head[0]=.26;T.chest[1]=sin(t*2.2)*.09;T.root[2]=cos(t*2.2)*.03;playArms(T,-.9,-1);},
  fpull(T,t,r){const s=Math.max(0,sin(t*1.5));playStand(T,.16);T.root[1]=-.1+s*.1;T.chest[0]=.14-s*.26;T.chest[1]=-.2+s*.36;T.head[0]=.14;T.legR[0]=-.18*s;r.bob=-.03*s;playArms(T,-1,-.8);},
  fsweepd(T,t,r){POSE.walk?.(T,t,r);T.chest[0]=.16;T.head[0]=.3;T.chest[1]=sin(t*2.4)*.2;T.armL[2]=.12;},
});
const funAt=(k,x,y,z)=>k.body(x*k.q,k.y+y*k.q,z*k.q);
Object.assign(HANDS,{
  fpeep:(p,t,k)=>[[k.ob(.085,.88,-.46),'in'],[k.ob(-.085,.88+sin(t*.8)*.004,-.46),'in']],
  fnote:(p,t,k)=>[[funAt(k,.1,1.05,.3),'up'],[funAt(k,.02+sin(t*5)*.03,1.1+sin(t*9)*.008,.31),'down']],
  fsnip:(p,t,k)=>[[funAt(k,.13,.86,.44),'in'],[funAt(k,-.05+sin(t*.7)*.1,1.0+sin(t*.5)*.08,.46),'in']],
  fpin:(p,t,k)=>{const o=k.o,s=sin(t*.5);return o&&Math.abs(k.body(0,0,0).distanceTo(k.ob(-.45,0,0)))<1.1?[[k.ob(-.33,1.12+s*.1,.12),'in'],[k.ob(-.56,1.02+cos(t*.8)*.1,.13),'in']]:[[funAt(k,.14,.86,.42),'down'],[funAt(k,-.1+sin(t*1.6)*.1,.87,.46),'down']];},
  fstir:(p,t,k)=>{const g=k.o?.type==='fginger',a=t*2.2;return k.o?[[funAt(k,.17,g?.86:.94,.3),'down'],[k.ob((g?0:-.22)+sin(a)*.06,g?1.04:1.3,(g?0:-.05)+cos(a)*.06),'in']]:[k.L,k.R];},
  fpull:(p,t,k)=>{const s=Math.max(0,sin(t*1.5));return[[funAt(k,.2,1.0,.34),'down'],[funAt(k,.06+s*.02,1.12-s*.04,.5-s*.24),'in']];},
  fsweepd:(p,t,k)=>[[funAt(k,.2,.84,.12),'in'],[funAt(k,-.14+sin(t*2.4)*.06,.94,.3),'in']],
});
Object.assign(GEAR,{
  fnote:[['fpad',()=>[B(.16,.012,.21,'wood:#8a5a34',0,0,0),B(.14,.006,.18,'#fffaf0',0,.01,-.005)],'handL',m=>gearSet(m,-.03,-.09,.05,.5,0,.1)],['fpen',()=>[C(.005,.12,'#2f5fa8',0,-.06,0,.004)],'handR',m=>gearSet(m,.01,-.09,.03,.5)]],
  fsnip:[['fscis',()=>[playLine(0,0,0,.012,.11,0,.004,STEEL),playLine(0,0,0,-.012,.11,0,.004,STEEL),playTorus(.016,.004,'plas:#c9302c',.012,-.015,0),playTorus(.016,.004,'plas:#c9302c',-.014,-.015,0)],'handR',m=>gearSet(m,.01,-.1,.03,1.6)]],
  fpin:[['fneed',()=>[C(.002,.07,STEEL,0,0,0,.002),S(.007,'#d9433a',0,.07,0)],'handR',m=>gearSet(m,.01,-.1,.03,1.4)]],
  fstir:[['fspoon',()=>[C(.009,.42,'wood:#c98f55',0,-.36,0,.008),S(.03,'wood:#c98f55',0,-.37,0,1,.5,1)],'handR',m=>gearSet(m,.01,-.08,.02,-1.35)]],
  fsweepd:[['fdet',()=>[playTorus(.13,.016,'plas:#2c2e35',0,0,0,Math.PI/2),C(.045,.02,'plas:#2c2e35',0,-.01,0),playLine(0,.02,0,0,.92,-.42,.012,STEEL),R(.06,.1,.05,'plas:#e8a23a',0,.8,-.38,.01),playLine(-.02,.94,-.42,.03,.9,-.52,.011,INK)],'g',(m,p,t)=>{const q=p._r.P.q,s=sin(t*2.4);gearSet(m,s*.3*q,.05,.74*q,0,s*.62);m.scale.setScalar(q);}]],
});
SIT.fpeep=1;STEPS.fsweepd=1;for(const k of['fnote','fsnip','fpin','fstir','fpull'])REST[k]=1;STOOL.fpeep=STOOL.tuner;

/* ---------- the activities ---------- */
Object.assign(FUNS,{
  fradio:{n:'Call the world',ic:'📡',a:'ctae',ps:'tuner',m:42,sk:'mechanical',ad:{fun:28,social:22},r:{fun:.55,social:.55},t:[1.5,'outgoing',-.1,'e'],hob:'science',bad:.02},
  fmicro:{n:'Look at small things',ic:'🔬',a:'ctae',ps:'fpeep',m:34,sk:'logic',ad:{fun:30},r:{fun:.7},t:[1.6,'outgoing',-.15,'c'],hob:'science'},
  fbonsai:{n:'Trim the bonsai',ic:'✂️',a:'ctae',ps:'fsnip',m:16,sk:'creativity',ad:{fun:22,comfort:6},r:{fun:.6,comfort:.3},t:[2.2,'active',-.3,'e'],hob:'nature',ok:(p,o)=>o.tr!==day()&&(o.n||0)<21},
  fdummy:{n:'Sew an outfit',nm:(p,o)=>o.pr>5?'Go on sewing':'Sew an outfit',ic:'🪡',a:'tae',ps:'fpin',m:45,pro:1.15,sk:'creativity',ad:{fun:28},r:{fun:.55},t:[1.5,'neat',.2],hob:'style'},
  fsoap:{n:'Boil soap',ic:'🧼',a:'tae',ps:'fstir',m:28,sk:'cleaning',ad:{fun:26},r:{fun:.6,hygiene:.2},t:[1.4,'neat',.3],hob:'nature',ok:(p,o)=>(o.sb||0)<8},
  fpress:{n:'Print a leaflet',ic:'📰',a:'tae',ps:'fpull',m:45,pro:1.6,sk:'creativity',ad:{fun:28},r:{fun:.6,hygiene:-.15},t:[1.5,'outgoing',.1],hob:'words',bad:.012},
  fginger:{n:'Start a batch of ginger beer',ic:'🫚',a:'tae',ps:'fstir',m:18,sk:'cooking',ad:{fun:20},r:{fun:.6},t:[1.5,'playful',.15],hob:'cook',ok:(p,o)=>!o.gs&&!o.gb},
  fgdrink:{n:'Drink a ginger beer',ic:'🍾',a:'ctae',ps:'drink',m:7,ad:{fun:18,hunger:4},r:{fun:1.6,comfort:.8},t:[1.6],ok:(p,o)=>o.gb>0,auto:(p,o)=>WX.hot>.4?4:0},
  fweather:{n:'Read the weather',ic:'🌦️',a:'ctae',ps:'fnote',m:12,sk:'logic',ad:{fun:18},r:{fun:.7},t:[1.5,'neat',.15,'e'],hob:'science',out:1,ok:(p,o)=>o.rd!==day()},
  fbonend:{n:'The bonsai is ready',ic:'🪴',a:'ctae',ps:'fsnip',m:4,ad:{fun:30},v:0,ok:(p,o)=>(o.n||0)>=21,to:(p,o)=>[['Keep it','🏡','keep'],[`Sell it for ${money(funBonV(o))}`,'💰','sell']].map(e=>funTo('fbonend',o,...e))},
});
const funBonV=o=>40+Math.round((o.sh||0)*2.6);
Object.assign(FUNG,{fants:{n:'Watch the ants',ic:'🐜',a:'lctae',max:3,sk:'logic',ps:'fpeer',go:7,d:3,co:3,t:[1.2,'active',-.15,'lc'],hob:'nature'}});
POSE.fpeer=(T,t,r)=>{playStand(T,.16);T.spine[0]=.34;T.chest[0]=.2;T.head[0]=-.14;T.head[1]=sin(t*.8+r.seed)*.22;playArms(T,-.35,-.9);r.drop=.04;};HANDS.fpeer=(p,t,k)=>[[funAt(k,.12,.62,.3),'down'],[funAt(k,-.12,.62,.3),'down']];REST.fpeer=1;

Object.assign(PLAYEACH,{
  fradio:(p,o,dt)=>{if(chance(dt*.1))bubble(p,pick(['📡','🗣️','👂','❓']));},fmicro:(p,o,dt)=>{if(chance(dt*.05))bubble(p,pick(['👁️','😮','🤨']));},
  fdummy:(p,o,dt)=>{o.dr=o.dr||[p.id,irnd(0,4)];if(chance(dt*.03))bubble(p,pick(['📏','🧵','✂️']));},fsoap:(p,o,dt)=>{if(chance(dt*.8))playPuff(o,1.05,1,['#ffffff','#e8f4fa',o.c||'#fff'],{v:.25,up:.6,size:.07,g:-.2,life:1.6});},
  fpress:(p,o,dt)=>{if(chance(dt*.3))snd('clack',p);},fginger:(p,o)=>{o._st=G.t;},
});
Object.assign(PLAYFIN,{
  fradio:(p,o,lv,A)=>{const night=hour()>20||hour()<6,i=clamp(lv*2+(night?2:0)+irnd(-2,1),0,9),X=FUNPLACE[i];if(!lv)return playSay(p,'fradio',0,A);bubble(p,X[1]);const Q=o.qs||(o.qs=[]),neu=!Q.includes(i);if(neu){Q.push(i);if(p.hh)note(`${p.first} has made contact: ${X[0]}. A card is coming by post`,'📡',p);sparkle(p);if(Q.length===10)playOnce(p,'fqsl','📡','Talked to the whole world and heard it breathe');}else playSay(p,'fradio',lv>3?4:night?3:2,A,{x:X[0]});p.needs.social=clamp(p.needs.social+6+i);if(i===9)playOnce(p,'fsat','🛰️','Said good evening to somebody who was flying over the house');},
  fmicro:(p,o,lv,A)=>{const S=o.sl||(o.sl=[]),i=clamp(irnd(0,3)+lv*2,0,11),X=FUNSLIDE[lv?i:11];bubble(p,X[1]);if(!lv)return playSay(p,'fmicro',0,A);const neu=!S.includes(i);if(neu)S.push(i);if(S.length===12&&neu){coKeep(p,'card');playOnce(p,'fsld','🔬','Looked at everything in the house that will hold still');}const q=present().find(w=>w!==p&&w.age==='child'&&playIdle(w)&&playNear(p,w,8));if(q&&grown(p)&&neu){learn(q,'logic',5);changeRel(q,p,3,1);bubble(q,'😮');return playSay(p,'fmicro',3,A,{q:q.first,x:X[0]});}playSay(p,'fmicro',lv>3?4:i===5?1:2,A,{x:X[0]});},
  fbonsai:(p,o,lv,A)=>{o.tr=day();o.sh=clamp((o.sh??50)+[-14,-2,4,8,12][lv]);o.dry=0;if(!lv){playPuff(o,.95,9,['#4f7f3f','#5f9348'],{v:.6,up:.5,size:.05,g:4});}playSay(p,'fbonsai',lv,A);},
  fbonend:(p,o,lv,A,x)=>{const v=funBonV(o),sh=o.sh||0;o.n=0;o.sh=50;o.tr=day();const c=x==='sell'||A?.auto&&grown(p)&&G.money<1500?null:funTop(p);bubble(p,'🪴');if(!c){const m=funSell(p,'bonsai',v);playOnce(p,'fbon','🪴','Grew a tree in three weeks and sold it in three minutes');return m?playSay(p,'fbonend',sh>70?4:1,null,{$:money(m)}):0;}addObj('bonsai',c[0],c[1],0,0,{by:p.id,y:homeTop(c[0],c[1])});p.needs.fun=clamp(p.needs.fun+20);playOnce(p,'fbon2','🪴','Kept a tree alive for three weeks with a pair of nail scissors');playSay(p,'fbonend',sh>70?3:2,null);},
  fdummy:(p,o,lv,A,x)=>{const q=byId(x)?.hh?byId(x):p,c=o.dr?.[1]??0;o.dr=null;const l=q.age==='child'?(q.g==='m'?'outcm':'outcf'):q.g==='m'?'outm':'outf';if(q.age==='baby'||q.age==='toddler')return;if(lv>3&&grown(p)&&chance(.6)){const m=funSell(p,'dress',120+p.skills.creativity*10);if(m)return playSay(p,'fdummy',4,null,{$:money(m)});}
    (q.fits||(q.fits={})).out=wearSpec(pick(WEARS[l]),q);if(!q.away&&!asleep(q)){dress(q,'out',240,1);if(q!==p){bubble(q,lv?'😍':'😶');changeRel(q,p,lv*3-2,lv);}else bubble(p,lv?'😎':'🙈');}for(const w of present())if(w!==q&&big(w)&&playNear(q,w,7)&&!asleep(w)&&chance(.5))bubble(w,lv>1?'👗':'🤭');ev(p,'wear:new');playSay(p,'fdummy',!lv?0:q===p?1:lv>2?3:2,A,{q:q.first});},
  fsoap:(p,o,lv,A)=>{if(!lv){playPuff(o,1.1,70,['#ffffff','#f2f8fb'],{v:1.6,up:2,size:.14,g:1.6,life:2.4});for(let i=0;i<3;i++){const c=findNearCell({x:o.x,z:o.z});if(c)addObj('puddle',c[0],c[1]);}bubble(p,'🫧');p.needs.hygiene=clamp(p.needs.hygiene+12);playOnce(p,'ffoam','🫧','Filled a room with foam and walked out of it as a snowman');return playSay(p,'fsoap',0,null,{bad:1});}
    const n=1+lv;o.sb=Math.min(8,(o.sb||0)+n);if(o.sb>=6&&lv>1&&grown(p)&&!A?.auto||o.sb>=8&&grown(p)){const m=funSell(p,'soap',(o.sb-3)*(7+lv*3));o.sb=3;if(m)return playSay(p,'fsoap',4,null,{$:money(m)});}playSay(p,'fsoap',lv>2?3:lv,A,{n});},
  fpress:(p,o,lv,A)=>{o.pn=((o.pn||0)+1)%99;const mis=!lv,t=pick(mis?FUNMIS:FUNPAPER);if(!p.hh)return;const v=funSell(p,'leaflet',mis?14:30+lv*22+Math.round(p.skills.creativity*4));for(const q of towns().filter(q=>p.rel[q.id]?.met).slice(0,6))changeRel(q,p,mis?2:1+lv*.6,.2);if(mis)playOnce(p,'fmis','📰','Had three hundred leaflets printed and one letter wrong');note(mis?`“${t}”, says ${p.first}’s leaflet. It has never sold better`:`“${t}”. ${p.first}’s leaflet is on every doorstep`,'📰',p);if(v)float(p,money(v));},
  fginger:(p,o,lv,A)=>{o.gs=G.t;o.gl=lv;playSay(p,'fginger',lv,A);},
  fgdrink:(p,o,lv,A)=>{o.gb--;const s=o.gl??2;if(!s){bubble(p,'🥴');p.needs.comfort=clamp(p.needs.comfort-8);}else{bubble(p,s>2?'😋':'🙂');p.needs.fun=clamp(p.needs.fun+4+s*3);}for(const q of present())if(q!==p&&o.gb>0&&big(q)&&playIdle(q)&&playNear(p,q,5)&&chance(.5)){o.gb--;bubble(q,s?'🍾':'🥴');q.needs.fun=clamp(q.needs.fun+s*4-2);changeRel(q,p,s,1);}playSay(p,'fgdrink',s?s>2?3:2:0,A);},
  fweather:(p,o,lv,A)=>{o.rd=day();const W=wxOf(day()+1).k,l=Object.keys(WXK).filter(k=>k!==W),ok=lv>1||lv&&chance(.6),k=ok?W:pick(l);o.fc=[day()+1,k,p.id];bubble(p,WXK[k].ic);const T=WXK[k].n.toLowerCase();if(p.hh&&(!A?.auto||sayOnce('ffc',4)))note(`${p.first}’s forecast for tomorrow: ${T}`,WXK[k].ic,p);},
});
/** a free place on a table for something that is to be kept */
function funTop(p){const l=[];for(const o of L.objs)if(HOMEFLAT[asT(o)])for(const[x,z]of cellsOf(o))if(homeTop(x,z)>.2&&!L.objs.some(q=>q!==o&&q.x===x&&q.z===z&&(OBJ[q.type].layer==='top'||OBJ[q.type].layer==='item')))l.push([x,z,Math.hypot(x+.5-p.x,z+.5-p.z)+(lvl(z)===lvl(p.z)?0:50)]);return l.sort((a,b)=>a[2]-b[2])[0];}
PLAYEND.fants=(l,o,g,A)=>{o.fd=day();const n=o.an??(o.an=20);for(const w of l)w.needs.fun=clamp(w.needs.fun+5);const c=l.find(w=>!grown(w)),a=l.find(grown);if(c&&a){changeRel(c,a,4,2);changeRel(a,c,4,2);learn(c,'logic',6);}playSay(c||l[0],'fants',c&&a?3:n>60?2:1,A,{q:(c?a:l[1])?.first||'',n:n*4});};
PLAYTURN.fants=(q,o,lv,l,g)=>{bubble(q,pick(['🐜','🐜','🍪','🚧','👀']));};

/* ---------- looking for metal: over the whole garden, then into the case ---------- */
ACTS.fdetect={n:'Search the garden for metal',ic:'🔎',ad:{fun:34},v:0,ok:(p,o)=>big(p)&&!o.broken&&!hourDark()&&WX.rain<.4&&o.sd!==day(),auto:p=>worn(p)?-99:0,gen:function*(p,o,x,A){
  if(!(yield*use(p,o)))return;yield*wait(p,2,{pose:'cook'});o._out=1;let got=0,best=null;const lv=playLv(p,'logic',.2),F=o.fi||(o.fi=[]);
  try{yield*playRoam(p,'fsweepd',A?.auto?3:5,playGarden,0,function*(i){
    p.needs.fun=clamp(p.needs.fun+4);learn(p,'logic',3);if(!chance(.45+lv*.1))return;snd('ding',p);bubble(p,'❗');p._gear=p._walkas=null;yield*wait(p,6,{pose:'dig',r:{hygiene:-.8},tick:dt=>{if(chance(dt*4))burst(p.x+Math.sin(p.face)*.5,.1,p.z+Math.cos(p.face)*.5,2,['#6b4a30','#8a6a44'],{v:.7,up:1.3,size:.06,g:5,life:.6});}});
    const k=clamp(Math.floor(rnd(0,3+lv*1.8)+(chance(.12)?3:0)),0,11),X=FUNFIND[k];got++;bubble(p,X[1]);if(!best||X[2]>best[2])best=[...X,k];if(!F.includes(k))F.push(k);p._gear=p._walkas='fsweepd';});}
  finally{o._out=0;}
  o.sd=day();ev(p,'do:fdetect');playOft(p,'fdetect',1);if(!p.hh||G.out)return;if(!best)return playSay(p,'fdetect',0,A);const h=best[3]>7&&chance(.35)&&towns().filter(q=>p.rel[q.id]?.met&&big(q))[0];if(h){changeRel(h,p,14,8);changeRel(p,h,6,3);playOnce(p,'fring','💍',`Dug up a ring that belonged to ${h.first}`);return note(`${p.first} has dug up a ring. ${h.first} lost it years ago and has blamed the magpie ever since`,'💍',p);}
  if(F.length===12)playOnce(p,'fcase','🔎','Dug up twelve things and knows a story for each');if(best[2]>30){pay(best[2]);sparkle(p);return note(`${p.first} has dug up ${best[0]}. The museum pays ${money(best[2])} and hangs up a photo`,best[1],p);}playSay(p,'fdetect',best[2]>3?2:1,A,{x:best[0],n:got});}};
TASTE.fdetect=p=>playTaste(1.7,'active',.15,'e')(p)*playOft(p,'fdetect');Object.assign(HOBBY_OF,{fdetect:'collect'});WHIMKIND.fdetect='collect';WHIMOUT.add('fdetect');
FUNS.fdummy.to=(p,o)=>[p,...fam().filter(q=>q!==p&&big(q))].slice(0,10).map(q=>funTo('fdummy',o,q===p?'For myself':`For ${q.first}`,'👗',q.id));

/* ---------- once a day, and once an hour ---------- */
playHook('hourly',(f,h)=>{f(h);if(!G||!L||G.out)return;const D=day();
  for(const o of L.objs){
    if(o.type==='fginger'){if(o.gs&&G.t-o.gs>2160&&!o.gb){o.gb=6;o.gs=0;o.gr=D;const p=fam().find(q=>big(q)&&!q.away);if(p)playSay(p,'fginger',5,null);}
      else if(o.gb>0&&D-(o.gr??D)>4&&chance(.12)){o.gb=0;const c=findNearCell({x:o.x,z:o.z});if(c)addObj('puddle',c[0],c[1]);snd('bad');playPuff(o,.8,40,['#e8c87a','#ffffff','#cfe8f0'],{v:2.6,up:3,size:.08,g:6,life:1.2});for(const p of present())if(playNear(p,o,16)){bubble(p,'💥');if(asleep(p)&&p.needs.energy>-20)p.needs.comfort=clamp(p.needs.comfort-10);}note('The ginger beer has waited long enough. It has opened itself, all six bottles','💥',null,1);}}
    if(h===5){
      if(o.type==='fants'){const n=o.an??20,fed=D-(o.fd??D)<3;o.an=clamp(n+(fed?7:-10),0,100);if(!fed&&!o.an&&n){note('The ant farm is very quiet','🐜',null,1);o.an=0;}else if(!o.an&&fed)o.an=12;if(o.an>65&&chance(.09)){o.an-=35;note('A hundred and forty ants have moved from the farm to the kitchen. They say it is bigger','🐜',null,1);for(const p of fam())if(p.pers.neat>6&&big(p))p.needs.comfort=clamp(p.needs.comfort-10);const c=findNearCell({x:o.x,z:o.z});if(c)addObj('puddle',c[0],c[1]);}}
      if(o.type==='fbonsai'&&(o.n||0)<21){o.n=(o.n||0)+1;if(D-(o.tr??D)>4){o.dry=1;o.sh=clamp((o.sh??50)-6);}if(o.n===21){const p=fam().find(q=>q.id===o.by)||fam().find(grown);if(p)note('Three weeks. The bonsai looks a hundred years old and knows it','🪴',p);}}
      if(o.type==='fweather'&&o.fc?.[0]===D){const p=byId(o.fc[2]),ok=wxOf(D).k===o.fc[1];o.fc=null;if(p?.hh){o.ft=ok?(o.ft||0)+1:0;if(ok&&o.ft===5){pay(120);note(`Five forecasts in a row were right. The local paper now prints ${p.first}’s weather and pays ${money(120)}`,'🌦️',p);playOnce(p,'fwx','🌦️','Was right about the weather five times running');}else if(!ok&&sayOnce('fwr',3)){note(`${p.first} had said ${WXK[wxOf(D).k==='rain'?'sun':'rain'].n.toLowerCase()}. Nobody mentions it, all day`,'☔',p,1);}}}
    }
  }
});
/** a bar of home-made soap goes with every shower */
for(const k of['shower','bath'])if(ACTS[k]){const g=ACTS[k].gen;ACTS[k].gen=function*(p,o,x,A){const s=!G.out&&L.objs.find(q=>q.type==='fsoap'&&q.sb>0);if(s){s.sb--;p.needs.fun=clamp(p.needs.fun+5);p.needs.comfort=clamp(p.needs.comfort+5);bubble(p,'🧼');}yield*g(p,o,x,A);};}

/* ---------- the parts that change ---------- */
Object.assign(PLAYX,{
  fradio:{on:o=>'c'+(o.qs?.length||0)+(o._u?.[0]?'u':''),mk:o=>playPart(playGrp('fqs'+(o.qs?.length||0),()=>[...(o.qs||[])].map((_,i)=>[rot(funB(.105,.07,.004,['#e8604c','#4aa3d8','#f2b84b','#6bbf73','#fffaf0'][i%5],0,0,0),0,0,(i%3-1)*.09)].map(m=>{m.position.set(-.27+(i%5)*.135,1.24+Math.floor(i/5)*.17,-.825);return m;}))),o._u?.[0]?playGrp('fqon',()=>[S(.012,glow('#ff8f6a',2.4),.2,.915,-.475),playTorus(.075,.012,INK,-.36,.845,-.53)]):null)},
  fants:{on:o=>1+Math.min(4,Math.floor((o.an??20)/22)),mk:(o,n)=>playPart(...[1,-1].map(k=>playGrp('fanp'+n+k,()=>{const m=playPic('fan'+n,.6,.46,(x,w,h)=>{x.fillStyle='#d9b27a';x.fillRect(0,0,w,h);x.fillStyle='#c79a5e';for(let i=0;i<40;i++)x.fillRect((i*53)%w,(i*31)%h,5,2);x.fillStyle='#8fcbe0';x.fillRect(0,0,w,h*.1);x.fillStyle='#7aa84f';x.fillRect(0,h*.09,w,h*.03);x.strokeStyle='#6b4522';x.lineCap='round';x.lineWidth=h*.035;let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<=n*2;i++){let X=w*(.12+.76*r()),Y=h*.12;x.beginPath();x.moveTo(X,Y);for(let j=0;j<3+n;j++){X=clamp(X+(r()-.5)*w*.34,w*.05,w*.95);Y=Math.min(h*.93,Y+h*(.06+r()*.13));x.lineTo(X,Y);}x.stroke();x.fillStyle='#6b4522';x.beginPath();x.ellipse(X,Y,w*.045,h*.04,0,0,7);x.fill();}x.fillStyle='#22160c';for(let i=0;i<n*16+8;i++){const X=w*(.06+.88*r()),Y=h*(.13+.8*r());x.fillRect(X,Y,4,2.4);}},0,.87,.027*k);if(k<0)m.rotation.y=Math.PI;return[m];})),playGrp('fant1',()=>[funB(.012,.007,.006,INK)]),playGrp('fant1',()=>[funB(.012,.007,.006,INK)])),go:(o,g)=>{const t=U.uTime.value;[2,3].forEach((i,j)=>{const u=t*.05+j*.5,m=g.children[i];m.visible=(o.an??20)>5;m.position.set(Math.sin(u*6.3)*.27,.87+Math.sin(u*17+j)*.17,.032);m.rotation.z=Math.cos(u*17+j)*1.2;});}},
  fbonsai:{on:o=>'b'+Math.min(4,Math.floor((o.n||0)/5))+(o.dry?'d':'')+((o.sh??50)<35?'s':''),mk:(o,k)=>{const m=playGrp('fbo'+k,()=>[...funTree(+k[1]),k.includes('d')?[0,1,2,3].map(i=>S(.02,'leaf:#a8823a',-.1+i*.07,.705,.1-(i%2)*.16,1.4,.3,1)):null].flat().filter(Boolean));if(k.includes('s')){m.rotation.z=.2;m.position.x=.12;}return m;}},
  fdummy:{on:o=>o.dr&&o.pr>4?1+Math.floor(clamp(o.pr,0,99)/34)+'c'+o.dr[1]:0,mk:(o,k)=>{const n=+k[0],c='fab:'+['#c9525a','#3f7fb0','#6b9a5a','#e8b04a','#8661b0'][+k[2]];return playGrp('fdr'+k,()=>[Lt([[.172,.84],[.158,.95],[.123,1.05],[.143,1.17],[.158,1.27],[.13,1.345]],c,-.45,0,0,22),n>1?Lt([[.175,.88],[.25,.7],[.33,.46],[.335,.44]],c,-.45,0,0,28):null,n>2?[Lt([[.165,.93],[.13,1.03],[.128,1.05]],'fab:#fff6e0',-.45,0,0,22),[-1,1].map(s=>S(.07,c,-.45+s*.165,1.27,0,1,.8,1)),S(.03,'metal:#d9a52e',-.45,1.05,.135)]:null].flat().filter(Boolean));}},
  fsoap:{on:o=>o.sb||0,mk:(o,n)=>playGrp('fsb'+n,()=>Array.from({length:n},(_,i)=>R(.062,.045,.095,['#c9a0c9','#e8c87a','#9fc9a4','#f0b8a8'][i%4],.14+(i%4)*.072,.9,-.22+Math.floor(i/4)*.16,.012)))},
  fpress:{on:o=>1+(o._u?.[0]?8:0)+Math.min(4,(o.pn||0)),mk:(o,n)=>playGrp('fpr'+n,()=>[playLine(-.05,1.7,-.3,.95,1.7,-.3,.004,'#e2e2da'),playLine(.95,0,-.3,.95,1.7,-.3,.014,'wood:#7a4a2a'),...Array.from({length:Math.min(4,(n-1)%8)},(_,i)=>[B(.18,.25,.004,'#fffaf0',.12+i*.22,1.43,-.3),B(.13,.03,.003,INK,.12+i*.22,1.62,-.296),B(.13,.1,.003,'#9a958a',.12+i*.22,1.48,-.296)]).flat(),n>8?B(.4,.012,.36,'#fffaf0',-.45,.79,0):null].filter(Boolean))},
  fginger:{on:o=>(o.gb?'b'+o.gb:'')+(o.gb||o.gs?'g':'')+(o._st>G.t-1?'u':'l'),mk:(o,K)=>{const k=K.replace(/[lu]/,'');return playPart(K.endsWith('l')?playGrp('fgil',()=>[C(.155,.025,'wood:#c98f55',0,.755,0,.155,22),S(.025,'wood:#5b3a26',0,.8,0)]):null,!k?null:k==='g'?playGrp('fgib',()=>[S(.02,'#fff6d8',.05,.785,.05),S(.014,'#fff6d8',-.04,.782,.07),S(.017,'#fff6d8',-.07,.784,-.03)]):playGrp('fgi'+k[1],()=>Array.from({length:+k[1]},(_,i)=>{const a=-.9+i*.36;return[C(.032,.13,'glass:#8a5a2a',Math.sin(a)*.38,0,Math.cos(a)*.36,.032,12),C(.013,.07,'glass:#8a5a2a',Math.sin(a)*.38,.13,Math.cos(a)*.36,.012,10),S(.016,'#fffdf6',Math.sin(a)*.38,.205,Math.cos(a)*.36,1,.8,1)];}).flat()));}},
  fweather:{on:()=>1,mk:()=>playPart(playGrp('fcup',()=>[0,1,2].map(i=>{const a=i*2.094;return[playLine(0,0,0,Math.sin(a)*.15,0,Math.cos(a)*.15,.005,STEEL),S(.035,'metal:#d9433a',Math.sin(a)*.17,0,Math.cos(a)*.17,1,1,.8)];}).flat()),playGrp('fvan',()=>[playLine(-.16,0,0,.16,0,0,.006,STEEL),rot(funB(.09,.09,.006,'metal:#d9a52e',-.15,-.045,0),0),cone(.025,.05,'metal:#d9a52e',.17,-.025,0)])),go:(o,g,dt)=>{const w=.3+(WX.wind||.2)*2;g.children[0].position.set(0,1.88,0);g.children[0].rotation.y+=dt*w*4;g.children[1].position.set(0,1.7,0);g.children[1].rotation.y=.6+sin(U.uTime.value*.7)*.25*w;}},
  fdetect:{on:o=>'f'+(o.fi||[]).length+(o._out?'h':''),mk:o=>playPart(o._out?null:playGrp('fdts',()=>[playTorus(.13,.016,'plas:#2c2e35',.12,.02,.16,Math.PI/2),C(.05,.02,'plas:#2c2e35',.12,.01,.16),playLine(.12,.03,.16,.34,1.08,-.1,.012,STEEL),R(.07,.1,.05,'plas:#e8a23a',.32,.94,-.08,.01),playLine(.3,1.0,-.06,.38,1.02,-.02,.01,INK)]),playGrp('ffi'+(o.fi||[]).join(),()=>(o.fi||[]).map((k,i)=>{const x=-.33+(i%6)*.13,z=-.35+Math.floor(i/6)*.12,m=['#b9c0c6','#c9302c','#b9c0c6','#4aa3d8','#8a6a3a','#d9a52e','#d9a52e','#e8e4da','#d6dade','#8a9096','#c9a05a','#ffd24a'][k];return k===3?R(.05,.025,.03,m,x,.685,z,.008):k===2||k===5?[rot(funB(.012,.006,.06,m,x,.685,z),0,.7),S(.014,m,x+.02,.69,z+.025,1,.4,1)]:k===11?[S(.018,m,x,.7,z,1.5,1,1),S(.011,m,x+.024,.715,z)]:C(.018,.008,m,x,.685,z,.018,14);}).flat()))},
});

FUNTX.push(String.raw`
fradio 0 📡 {p} calls the world. The world is a hum and somebody’s hairdryer
fradio 2 📡 {p} talks to {x} about the weather. It is the same weather
fradio 3 📡 At night the voices come from further away. {p} has {x} and does not want to go to bed
fradio 4 📡 {p} has {x} on the air again. They know each other’s shoe size by now
fmicro 0 🔬 {p} discovers a huge hairy monster. It is an eyelash
fmicro 1 🔬 {p} has looked at the kitchen sponge. There is a new sponge now
fmicro 2 🔬 {p} is looking at {x} and says “oh” every other minute
fmicro 3 🔬 {p} shows {q} {x}. {q} wants to know everything, and at once
fmicro 4 🔬 {p} draws {x} so exactly that nobody wants to eat with it on the table
fants 1 🐜 {p} watches {n} ants carry one crumb past each other
fants 2 🐜 {n} ants have built a road. {p} has seen worse planning
fants 3 🐜 {p} and {q} watch the ants. One of them has been given a name, nobody knows which any more
fbonsai 0 ✂️ {p} cuts one twig too many and then one more to make it even
fbonsai 1 ✂️ {p} cuts a leaf off the bonsai and apologises
fbonsai 2 ✂️ {p} cuts two leaves off the bonsai and looks at it for a quarter of an hour
fbonsai 3 ✂️ The bonsai leans a little to the left now, as though there were wind. {p} meant it
fbonsai 4 ✂️ {p} cuts nothing at all today. That is the difficult part
fbonend 1 🪴 {p} sells the bonsai for {$}. It had seen better barbers
fbonend 2 🪴 The bonsai has its own place now. {p} dusts round it
fbonend 3 🪴 The bonsai has its own place now, and visitors lower their voices
fbonend 4 🪴 {p} sells the bonsai for {$} and asks the buyer three times about the light
fdummy 0 🪡 {q}’s new outfit fits the dressmaker’s form perfectly, and nobody else
fdummy 1 🪡 {p} wears what {p} has sewn, and mentions it
fdummy 2 🪡 {q} has a new outfit from {p} and turns round once more than necessary
fdummy 3 🪡 {p} has sewn an outfit for {q}. The mirror in the hall is occupied
fdummy 4 👗 Somebody saw {p}’s dress through the window and paid {$} for it
fsoap 0 🫧 {p} mistook the spoon. The room is full of foam up to the lamp
fsoap 1 🧼 {p}’s soap smells of something. Everyone is trying to be nice about it
fsoap 2 🧼 {n} bars of lavender soap. {p} is allowed to leave the bathroom last now
fsoap 3 🧼 {p}’s soap is so good that the family washes before being asked
fsoap 4 🧼 {p} sells the soap for {$}. The street smells better already
fginger 0 🫚 {p} stirs ginger, sugar and optimism. The sugar was salt
fginger 1 🫚 {p} puts the lid on and hopes
fginger 2 🫚 {p} has started a batch of ginger beer. It wants two days and no draught
fginger 4 🫚 {p} listens to the crock, nods and goes away
fginger 5 🍾 The ginger beer is ready: six bottles. They should not be kept waiting long
fgdrink 0 🥴 {p} drinks the ginger beer to the end, out of respect
fgdrink 2 🍾 {p} opens a ginger beer. It opens back
fgdrink 3 🍾 {p}’s ginger beer goes straight up the nose, as it should
fdetect 0 🔎 {p} has searched the whole garden and found the garden
fdetect 1 🔎 {p} has dug up {x}. The lawn paid for it
fdetect 2 🔎 {p} has dug up {x} and lays it in the case like a crown jewel
`);
Object.assign(PLAYBAD,{fradio:['The amateur radio only hums, and only one note','Look for the hum','📡',16,'cook','wrench'],fpress:['The hand press has eaten its own lever pin','Put in a new pin','🔩',20,'cook','wrench']});
WANTS.push(
  ['do:fradio',()=>'Call the world by radio','📡',500,{knowledge:3,popularity:1},()=>has('fradio')],['do:fmicro',()=>'Look through the microscope','🔬',450,{knowledge:3,growup:2},()=>has('fmicro')],['do:fdummy',()=>'Sew something to wear','🪡',600,{knowledge:1,family:1,popularity:1},p=>p.age==='child'?[]:has('fdummy')],['do:fsoap',()=>'Boil soap','🧼',500,{fortune:2,family:1},p=>p.age==='child'?[]:has('fsoap')],
  ['do:fpress',()=>'Print a leaflet','📰',600,{fortune:2,knowledge:2,popularity:2},p=>p.age==='child'?[]:has('fpress')],['do:fbonsai',()=>'Look after the bonsai','🪴',500,{knowledge:2,pleasure:1},()=>has('fbonsai')],['do:fdetect',()=>'Look for treasure in the garden','🔎',600,{fortune:3,growup:3},()=>has('fdetect')],['do:fants',()=>'Look in on the ants','🐜',350,{growup:3},p=>p.age==='child'?has('fants'):[]],
);
