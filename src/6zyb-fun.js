/* More to do, part 4: garden, weather, stalls and tenants
   Saved on things
     frocket  o.rec height · sandbox o.cas the castle (1..4), o.cb by whom · figloo o.by
     flemon, fflea, fshine  o.sn sold today, o.sm for how much, o.sy the day · fflea o.st left to sell
     fhog, fbat, fnest, ffrog  o.gn stage of the tenants (0..3), o.fd looked after on day */
PLAYFAR.ftug=1;OBJ.ftug.far=6;const funWarm=()=>WX.hot>.4?2:wxTemp()>19?1.1:.12,funWet=()=>!isWinter()&&wxTemp()>12;

Object.assign(POSE,{
  fskate(T,t,r){const g=r.fs||[0,0];playStand(T,.12);r.drop=(.05+g[1]*.12)*r.P.q+(1-cos(g[0]))*r.P.hip;r.sx=-sin(g[0])*r.P.hip;r.gait=1;T.legL[0]=T.legR[0]=-.35-g[1]*.7;T.shinL[0]=T.shinR[0]=.7+g[1]*1.2;T.legL[2]=.3;T.legR[2]=-.3;T.root[2]=g[0];T.armL[2]=1+g[1]*.7;T.armR[2]=-1-g[1]*.4;T.foreL[0]=T.foreR[0]=-.3;T.chest[0]=.14;T.head[0]=.05;T.head[1]=-Math.sign(g[0]||1)*.3;},
  fpump(T,t,r){const u=r.act,s=u>=0&&u<.62?Math.max(0,sin(t*7)):0;playStand(T,.1);T.spine[0]=.2+s*.35;T.chest[0]=.2;T.head[0]=u>=.62?-.75:.1;if(u>=.62){T.spine[0]=-.08;T.chest[0]=-.1;}playArms(T,-.6,-.4);r.drop=s*.05;},
  fsplash(T,t,r){sitLegs(T);T.legL[0]=T.legR[0]=-1.5+sin(t*3+r.seed)*.05;T.shinL[0]=T.shinR[0]=.12;T.legL[2]=.2;T.legR[2]=-.2;T.chest[0]=-.05;T.head[1]=sin(t*.9+r.seed)*.3;const s=r.act>=0?1:0;T.armL[2]=.5+s;T.armR[2]=-.5-s;},
  fhop(T,t,r){const s=abs(sin(t*4.4+r.seed));playStand(T,.06);r.bob=s*.16*r.P.q;T.legL[0]=-.4*s;T.shinL[0]=.7*s;T.legR[0]=-.2*s;T.shinR[0]=.5*s;T.armL[2]=1.7+s*.5;T.armR[2]=-1.7-s*.5;T.head[0]=-.15;T.head[1]=sin(t*2)*.3;},
  ftug(T,t,r){const e=.3+Math.max(0,sin(t*2.2))*.14;playStand(T,.1);T.root[0]=-e;T.legL[0]=e-.55;T.shinL[0]=.12;T.footL[0]=.4;T.legR[0]=e-.78;T.shinR[0]=1.1;T.footR[0]=-.3;T.chest[0]=.08;T.head[0]=e*.7;r.drop=.15*r.P.hip;playArms(T,-1.2,-.3);},
  fhula(T,t,r){const a=t*(5+r.sk*.18);playStand(T,.1);T.root[2]=sin(a)*.1;T.root[0]=cos(a)*.08;T.chest[2]=-sin(a)*.13;T.chest[0]=-cos(a)*.06;T.armL[2]=1.35;T.armR[2]=-1.35;T.foreL[0]=T.foreR[0]=-.5;T.head[0]=.04;},
  fsell(T,t,r){playStand(T,.08);const u=r.act;T.head[1]=sin(t*.6)*.4;if(u>=0&&u<.8){T.armR[2]=-2.4+sin(t*8)*.25;T.armR[0]=-.2;T.head[0]=-.12;}else T.head[0]=.04;},
  fbrush(T,t,r){sitLegs(T);T.spine[0]=.3;T.chest[0]=.3;T.head[0]=r.act>=0?.2:-.25;T.chest[1]=sin(t*6)*(r.act>=0?.08:0);playArms(T,-.8,-.8);},
  ffoot(T,t,r){playStand(T,.02);T.legR[0]=-.95;T.shinR[0]=.95;T.chest[0]=.06;T.head[0]=.24;T.head[1]=sin(t*.6)*.2;},
});
Object.assign(HANDS,{
  fpump:(p,t,k)=>{const u=p._r.act,s=u>=0&&u<.62?Math.max(0,sin(t*7)):0;return u>=.62?[[k.body(.1,k.y+1.62*k.q,.12),'fwd'],k.R]:[[funAt(k,.09,.9-s*.26,.34),'down'],[funAt(k,-.09,.9-s*.26,.34),'down']];},
  fsplash:(p,t,k)=>{const s=p._r.act>=0?abs(sin(t*9))*.3:0;return[[k.body(.3*k.q,.3+s,.25*k.q),'down'],[k.body(-.3*k.q,.3+s*.8,.25*k.q),'down']];},
  ftug:(p,t,k)=>{const i=k.o?playSlot(p,k.o):-1;if(i<0)return[k.L,k.R];const x=[1,-1,2,-2,3,-3][i],s=Math.sign(x);return[[k.ob(x-s*.24,.86,.17),'in'],[k.ob(x-s*.06,.86,.17),'in']];},
  fsell:(p,t,k)=>[[funAt(k,.2,.88,.34),'down'],p._r.act>=0&&p._r.act<.8?null:[funAt(k,-.2,.88,.34),'down']],
  fbrush:(p,t,k)=>{const s=p._r.act>=0?sin(t*13)*.1:0;return[[k.ob(.09,.43,.0+s),'in'],[k.ob(-.09,.43,.0-s),'in']];},
});
Object.assign(GEAR,{
  fskate:[['fdeck',()=>[R(.76,.022,.2,'wood:#c9525a',0,.055,0,.01),[-.24,.24].flatMap(x=>[-.07,.07].map(z=>rot(C(.026,.03,'plas:#fffdf6',x,.028,z-.015,.026,10),FPI/2)))],'g',(m,p)=>gearSet(m,0,p._y||0,0,0,0,p._r.fs?.[0]||0)]],
  fhula:[['fhoop'+0,()=>[playTorus(.44,.014,'plas:#e8604c',0,0,0,FPI/2,0,36)],'g',(m,p,t)=>{const a=t*(5+(p._r.sk||0)*.18),q=p._r.P.q;gearSet(m,sin(a)*.24*q,.92*q,cos(a)*.24*q,cos(a)*.12,0,-sin(a)*.12);m.scale.setScalar(q);}]],
  fbrush:[0,1].map(i=>['fbru'+i,()=>[R(.045,.03,.12,FW1,0,0,0,.01),B(.04,.022,.11,'#2c2e35',0,-.02,0)],i?'handR':'handL',m=>gearSet(m,0,-.09,.02)]),
});
SIT.fsplash=SIT.fbrush=1;for(const k of['fskate','fpump','fhop','ftug','fhula','fsell','ffoot'])REST[k]=1;

/* --- the games --- */
Object.assign(FUNG,{
  framp:{n:'Ride the ramp',ic:'🛹',a:'cta',max:2,sk:'body',ps:p=>p._rf?'fdown':'fskate',fp:0,sp:'fskate',go:7.5,d:6,rd:4,t:[2.5,'active',.4,'t'],hob:'sport',out:1,fan:2,tire:.1,each:(p,o,g,dt)=>{
    const i=p._on?.si?.[0];if(i===undefined||p._on.o!==o)return;const s=i?1:-1,u=playU(p),lv=p._rl||0,R=p._r;let x=s*1.76,y=.6,air=0,tl=0;
    if(u>=0&&u<1){if(u<.07)x=s*lerp(1.76,1.5,u/.07);else if(u>.94)x=s*lerp(1.5,1.76,(u-.94)/.06);else{const c=cos((u-.07)/.87*FPI*4);x=s*1.5*c;air=Math.max(0,(Math.abs(c)-.93)/.07)*(.04+lv*.13);y=funPipe(x)+air;tl=Math.atan2(funPipe(x+.02)-funPipe(x-.02),.04)*.75;}}
    p._rf=!lv&&u>.45&&u<1;if(p._rf){x=s*.25;y=.03;tl=air=0;}const[X,Z]=toWorld(o,x,i?.42:-.42);p.x=X;p.z=Z;p._y=y;if(R)R.fs=[tl,Math.min(1,air*2)];}},
  frocket:{n:'Launch the rocket',ic:'🚀',a:'ctae',max:3,sk:'mechanical',ps:'fpump',go:6,d:3.6,rd:3,t:[2.3,'playful',.3,'c'],hob:'science',out:1,fan:1},
  fpool:{n:'Splash about',ic:'🛟',a:'lctae',max:4,sk:'body',ps:'fsplash',go:5,d:2.4,co:0,t:[2,'playful',.2,'lc'],ts:funWarm,out:1,ok:funWet,hob:'nature'},
  fsprink:{n:'Run through the sprinkler',ic:'💦',a:'lctae',max:4,sk:'body',ps:'fhop',go:4,d:2,co:0,t:[1.8,'playful',.3,'c'],ts:funWarm,out:1,ok:funWet,hob:'nature',each:(p,o,g,dt)=>{if(p.id!==g.ids[0]||speed>2||!chance(dt*22))return;const[x,z]=center(o),a=G.t*3.1+(chance(.5)?FPI:0),v=2.2;burst(x+sin(a)*.2,.28,z+cos(a)*.2,1,['#d8f1fa'],{v:.2,up:3,g:7,size:.035,life:1});burst(x+sin(a)*v*.5,1.05,z+cos(a)*v*.5,2,['#d8f1fa','#eefaff'],{v:.5,up:.2,g:6,size:.035,life:.7});}},
  fcastle:{n:'Build a sandcastle',ic:'🏰',a:'lctae',max:4,sk:'creativity',ps:'crouch',go:4,d:1,co:1.5,t:[2.1,'playful',.2,'c'],ts:()=>isWinter()?.1:1,out:1,ok:()=>WX.rain<.15,hob:'art'},
  figlo:{n:'Sit in the igloo',ic:'🧊',a:'ctae',max:3,sk:'charisma',ps:'fsitw',go:8,d:2,co:0,t:[2.4,'playful',.2,'c'],hob:'nature'},
  ftug:{n:'Pull at the rope',ic:'🪢',a:'ctae',max:6,sk:'body',ps:'ftug',go:2.6,d:1.8,rd:4,need:1,t:[2,'active',.3,'c'],hob:'sport',out:1,tire:.15},
  fhula:{n:'Swing the hoop',ic:'⭕',a:'ctae',max:4,sk:'body',ps:'fhula',go:3.4,d:2,rd:5,t:[2,'active',.2,'c'],hob:'sport',tire:.07},
  fguest:{n:'Look in quietly',ic:'🤫',a:'lctae',max:3,sk:'logic',ps:'fpeer',go:7,d:2,co:3.4,t:[1.1,'active',-.15,'le'],hob:'nature',out:1},
  flemon:{n:'Sell lemonade',ic:'🍋',a:'ct',max:2,sk:'charisma',ps:'fsell',go:8,d:2.4,co:0,t:[2,'outgoing',.3,'c'],ts:()=>isWinter()?.1:.6+funWarm()*.5,out:1,v:0,ok:p=>p.hh},
  fflea:{n:'Sell old things',ic:'🏷️',a:'tae',max:2,sk:'charisma',ps:'fsell',go:9,d:2.4,co:0,t:[1.5,'outgoing',.3,'e'],hob:'collect',out:1,v:0,ok:(p,o)=>p.hh&&funLeft(o)>0&&WX.rain<.2},
  fshine:{n:'Shine shoes',ic:'👞',a:'cta',max:1,sk:'cleaning',ps:'fbrush',go:9,d:7,co:0,t:[1.1,'neat',.25,'c'],out:1,v:0,ok:p=>p.hh},
});
OBJ.sandbox.acts=[...OBJ.sandbox.acts,'fcastle'];
const funToday=o=>{if(o.sy!==day()){o.sy=day();o.sn=o.sm=0;}return o;};
/** the attic fills up again: two things a day, eight at most */
const funLeft=o=>{const D=day();if(o.sq!==D){o.st=Math.min(8,(o.st??8)+(D-(o.sq??D))*2);o.sq=D;}return o.st;};

/* --- customers: somebody from the street, a visitor or one of the family --- */
function funBuyer(q,o,g,k,lv){
  if((g.bu||0)>1||!inLot(Math.floor(o.x),Math.floor(o.z)))return;const free=w=>big(w)&&!g.ids.includes(w.id)&&!(w._bt>G.t),near=present().filter(w=>free(w)&&playIdle(w)&&!isMad(w,q)&&(w.hh?!w._q.length&&w.needs.fun<90:1)),far=towns().filter(w=>free(w)&&atHome(w));
  const w=near.length&&chance(.45)?pick(near):far.length?pick(far):null;if(!w)return;const town=!w.hh&&!w.visit;if(town){bring(w,chance(.5)?-8:LW+8);w.visit=G.t+90;}else if(w._cur?.a.auto)finish(w,true);w._bt=G.t+240;g.bu=(g.bu||0)+1;
  enqueue(w,{n:'Buy something',ic:FUNG[k].ic,key:'fbuy',auto:!town,o,gen:function*(a){
    try{const c=[-.5,.5,0].map(x=>toWorld(o,x,OBJ[o.type].d/2+.5)).map(([X,Z])=>[Math.floor(X),Math.floor(Z)]).filter(c=>walkable(...c)&&!taken(a).has(pi(...c)));if(!c.length||!(yield*goto(a,c)))return;a.face=angTo(a,...center(o));if(!g.ids.includes(q.id))return void bubble(a,'🤷');
      yield*wait(a,k==='fshine'?14:3,{pose:k==='fshine'?'ffoot':'talk',until:()=>!g.ids.includes(q.id)});funPaid(a,q,o,g,k,lv);yield*wait(a,k==='flemon'?6:2,{pose:k==='flemon'?'drink':'idle',prop:k==='flemon'?'cup':null});}
    finally{g.bu--;if(town&&!a.hh)goHome(a);}}},!town);
}
function funPaid(a,q,o,g,k,lv){
  const S=funToday(o),v=k==='flemon'?irnd(2,4)+lv+(WX.hot>.4?3:0):k==='fshine'?5+lv*4:8+lv*7+irnd(0,8);if(a.hh&&k!=='flemon'){bubble(a,'🙂');}else{S.sn++;S.sm+=a.hh?0:v;if(!a.hh){pay(v);q.own=(q.own||0)+v;}}if(k==='fflea'){o.st--;}g.hot=G.t;
  bubble(a,k==='flemon'?lv?'😋':'😖':k==='fshine'?lv?'✨':'👣':lv>2?'🤩':'🙂');needs1(a,'fun',4+lv*2);changeRel(a,q,2+lv,.6);changeRel(q,a,3,1);needs1(q,'social',6);learn(q,FUNG[k].sk,4);if(S.sn===8)playOnce(q,'f8'+k,FUNG[k].ic,k==='flemon'?'Sold eight cups of lemonade in one day and felt like a company':k==='fshine'?'Shone sixteen shoes in one day and recognises people by them':'Sold the whole attic and bought some of it back');
  if(k==='fflea'&&lv>3&&chance(.25)){const x=irnd(6,14)*10;pay(x);return note(`${a.first} pays ${money(x)} for the ugly vase. Nobody dares to laugh until the gate has closed`,'🏺',q);}
  if(k==='flemon'&&lv<1)return playSay(q,k,0,null,{q:a.first,bad:0});if(k==='fshine'&&lv<1)playSay(q,k,0,null,{q:a.first,bad:0});
}
for(const k of['flemon','fflea','fshine']){
  PLAYTURN[k]=(q,o,lv,l,g)=>{if(!g.t1){g.t1=G.t;funToday(o);g.s0=[o.sn,o.sm];}if(k==='fflea'&&funLeft(o)<1){q._stop=1;return;}if(chance(.3+q.skills.charisma*.03+(k==='flemon'&&WX.hot>.4?.25:0)))funBuyer(q,o,g,k,lv);else if(chance(.3))bubble(q,FUNG[k].ic);};
  PLAYDONE[k]=(p,o,g,A)=>{const n=o.sn-(g.s0?.[0]??o.sn),m=o.sm-(g.s0?.[1]??0);if(g.s0&&!g.said){g.said=1;playSay(p,k,n>1&&m?n>4?4:2:1,A,{n,$:money(m)});}};
}

/* --- turns --- */
Object.assign(PLAYTURN,{
  framp:(q,o,lv,l,g)=>{q._rl=lv;snd('froll2',q);if(lv<1)funLater(2900,()=>{snd('thud1',q);bubble(q,'💫');needs1(q,'comfort',-5);g.hot=G.t;});else if(lv>2){g.hot=G.t+3;if(q.skills.body>=8&&chance(.2))playOnce(q,'framp','🛹','Turned round once in the air above the ramp and came down on the board');}},
  frocket:(q,o,lv,l,g)=>{const u=lv<1?0:Math.round((lv*7+q.skills.mechanical*1.5+rnd(5))*10)/10;funLater(2250,()=>{o._rk=G.t+3;snd(lv?'fwoosh':'splash',q);if(!lv){playPuff(o,.3,30,['#d8f1fa','#bfe3f2'],{v:1.6,up:1.2,g:5,size:.06});bubble(q,'🥶');needs1(q,'hygiene',-4);return funSay(q,'frocket',0,q._cur?.a,{bad:0});}
      playPuff(o,.35,26,['#d8f1fa','#ffffff'],{v:.9,up:2.4,g:5,size:.06});const roof=lv>2&&chance(.09);playFly('frock',playPt(o,0,.35,0),roof?playPt(o,rnd(-6,6),4,-9):playPt(o,rnd(-3,3),.1,rnd(1,5)),2.4+u*.03,Math.min(11,u*.35));g.hot=G.t+1;funRec(q,o,u,0,'{p}’s rocket went {n} metres up. That is the record of the house','🚀');if(roof&&!o.broken){o.broken=true;note(`${q.first}’s rocket lies on the roof next door. ${pick(['It is the third this year','Somebody has to ring there now'])}`,'🚀',q,1);}});},
  fpool:(q,o,lv,l,g)=>{playPuff(o,.3,16,['#d8f1fa','#8fd3ea'],{v:1.3,up:1.8,g:6,size:.05});snd('splash',q);needs1(q,'hygiene',3);if(funWarm()>1)needs1(q,'comfort',4);for(const w of present())if(w!==q&&playNear(w,o,2.4)&&!g.ids.includes(w.id)&&chance(.4)){bubble(w,'💦');if(grown(w)&&w.pers.playful<4)changeRel(w,q,-2,0);}if(chance(.1)){const e=l.find(w=>w.age==='elder'),c=l.find(w=>!grown(w));funSay(e&&c?e:q,'fpool',e&&c?3:l.length>2?2:1,q._cur?.a,{q:e&&c?c.first:'',n:l.length});}},
  fsprink:(q,o,lv,l,g)=>{needs1(q,'hygiene',3);if(funWarm()>1)needs1(q,'comfort',4);if(chance(.35))snd('splash',q,0,.5);bubble(q,pick(['💦','😄','🌈']));for(const v of L.objs)if(v.type==='veg'&&v.g>0&&v.g<5&&v.wat!==day()&&dist(v,o)<6){v.wat=day();v.g++;vegShow(v);g.wt=1;}if(chance(.1))funSay(q,'fsprink',g.wt?2:1,q._cur?.a);},
  fcastle:(q,o)=>{playPuff(o,.16,3,['#e3cb98'],{v:.3,up:.5,g:4,size:.05});needs1(q,'hygiene',-1.5);},
  figlo:(q,o,lv,l,g)=>{bubble(q,pick(['🧊','🐻‍❄️','🫖','❄️']));if(!g.sd&&l.length>1){g.sd=1;funSay(q,'figlo',2,q._cur?.a,{q:l.find(w=>w!==q).first});}},
  ftug:(q,o,lv,l,g)=>{const si=w=>playSlot(w,o)%2,s=si(q),A1=l.filter(w=>si(w)===s),B1=l.filter(w=>si(w)!==s);if(!B1.length)return;const v=lv*(1+q.skills.body*.08);for(const w of A1)g.pt[w.id]=(g.pt[w.id]||0)+v;g.pt[q.id]-=lv;const sum=T=>T.reduce((a,w)=>a+(g.pt[w.id]||0),0)/T.length,win=sum(A1)>=sum(B1)?A1:B1,lose=win===A1?B1:A1;o._sh=(playSlot(win[0],o)%2?-1:1)*Math.min(.3,.05*g.n);
    if(g.n>=FUNG.ftug.rd*l.length){for(const w of lose){w._fa=G.t;w._fl=G.t+3;w._bo=0;playPuff({...o,x:w.x-.5,z:w.z-.5,r:0},.1,6,['#6b8f4a','#8a6a44'],{v:.7,up:.8,g:4,size:.06});}for(const w of win){w._fa=G.t;w._fl=G.t+3;w._bo=1;g.pt[w.id]+=99;}o._sh=0;snd('thud1',q);}},
  fhula:(q,o,lv,l,g)=>{if(lv<1){snd('clack',q);if(chance(.3))funSay(q,'fhula',0,q._cur?.a,{bad:0});}else if(lv>3)funRec(q,o,40+Math.round(q.skills.body*14+rnd(30)),0,'{p} keeps the hoop up for {n} rounds without looking down','⭕');},
  fguest:(q,o,lv,l,g)=>{o.fd=day();if(lv<1&&o.gn&&(q.age==='toddler'||q.age==='child')&&!(o.hi>G.t)){o.hi=G.t+200;bubble(q,'📣');return funSay(q,'fguest',0,q._cur?.a,{bad:0});}bubble(q,o.gn&&!(o.hi>G.t)?FUNHOST[o.type].ic:'🤫');},
});
FUNG.ftug.sp='cheer';FUNG.fhula.fp='groan2';POSE.groan2=(T,t,r)=>{POSE.fgrab(T,t,r);T.head[0]=.5;T.spine[0]=.4;};REST.groan2=1;POSE.fdown=(T,t,r)=>{sitLegs(T);T.legL[0]=T.legR[0]=-1.45;T.shinL[0]=.2;T.shinR[0]=.7;T.chest[0]=.2;T.head[0]=.3;T.head[1]=sin(t*5)*.25;T.armL[2]=.6;T.armR[2]=-.6;r.drop=.42*r.P.q;};REST.fdown=1;
Object.assign(PLAYEND,{
  fcastle:(l,o,g,A)=>{const q=l[0],lv=clamp(Math.max(...l.map(w=>playLv(w,'creativity',l.length*.2))),0,4);o.cas=Math.max(1,lv);o.cb=q.id;for(const w of l)needs1(w,'fun',9);bubble(q,lv?'🏰':'🫠');const e=l.find(grown),c=l.find(w=>!grown(w));if(e&&c)for(const[a,b]of[[e,c],[c,e]])changeRel(a,b,4,2.5);if(lv===4)playOnce(q,'fcas','🏰','Built a sandcastle with four towers, a moat and a tenant');playSay(q,'fcastle',lv<1?0:lv>3?4:l.length>1?3:2,A,{q:l[1]?.first||'',n:l.length});},
  fguest:(l,o,g,A)=>{const H=FUNHOST[o.type],q=l[0],c=l.find(w=>!grown(w)),a=l.find(grown),n=o.hi>G.t?0:o.gn||0;for(const w of l){needs1(w,'fun',3+n*4);needs1(w,'comfort',3);if(n)learn(w,'logic',4);}if(c&&a){changeRel(c,a,4,2);changeRel(a,c,4,2);}if(n===3)playOnce(q,'fg'+o.type,H.ic,H.m);playSay(q,'fguest',!n?1:c&&a&&chance(.5)?3:2,A,{q:(c&&a?q===a?c:a:l[1])?.first||'',x:H.t[n]});},
});

/* --- tenants: they come, they stay, they have young, the young move out --- */
const FUNHOST={
  fhog:{s:'autumn',ic:'🦔',h:[18,9],t:['nobody at home','a hedgehog who snores','two hedgehogs who avoid each other','a hedgehog with young as big as chestnuts'],l:['A hedgehog has moved in under the leaves. It brought its own','The hedgehog has company now. One hears them at supper','There are small hedgehogs in the hedgehog house, still quite soft','The young hedgehogs have left, one after the other and without a word'],m:'Saw three hedgehogs no bigger than chestnuts'},
  fbat:{s:'summer',ic:'🦇',h:[19.5,23],t:['nobody at home','a bat, upside down','five bats in a row','a whole nursery, upside down'],l:['Something has moved into the bat box. It only comes out when nobody can see it','There are five bats in the box now. The mosquitoes are thinking of leaving','The bats have young. They are the size of a thumb and hold on tight','The young bats fly by themselves now, mostly around things'],m:'Stood in the garden at dusk and heard the young bats set out'},
  fnest:{s:'spring',ic:'🐦',h:[6,20],t:['nobody at home','a tit with a straw in its beak','five eggs and a stern look','five open beaks'],l:['A pair of tits has looked at the nest box twice and taken it','There are eggs in the nest box. The father stands about and looks important','The eggs in the nest box have hatched, and now everybody is hungry','The young tits have flown. One of them needed to be talked to for a long time'],m:'Was there when the smallest tit let go of the edge'},
  ffrog:{s:'spring',ic:'🐸',h:[0,24],t:['only water, and that is quite still','a cloud of spawn','two hundred tadpoles and no plan','frogs on every stone'],l:['There is something like tapioca in the frog pond. It is looking at us','The frog pond is full of tadpoles. They have no idea what is coming','The first frogs sit on the edge of the pond and rehearse','The frogs have set out. A few have stayed for the acoustics'],m:'Sat by the pond until the frogs forgot about it and began'},
};
playHook('hourly',(f,h)=>{f(h);if(!G||!L||G.out)return;const D=day(),S=seasonNow();
  for(const o of L.objs){const H=FUNHOST[o.type];
    if(H&&h===6){const p=.12+(D-(o.fd??-9)<3?.2:0)+(S===H.s?.22:0)-(S==='winter'&&o.type!=='fhog'?.4:0);if(chance(p)){const n=o.gn||0;o.gn=n===3?1:n+1;if(n!==3||chance(.5))note(H.l[n],H.ic);}}
    if(o.type==='sandbox'&&o.cas&&WX.rain>.3){o.cas=0;const p=byId(o.cb);if(p?.hh){if(!p.away)bubble(p,'😢');note('The rain has moved into the sandcastle and taken it along','🌧️',p);}}
    if(o.type==='figloo'&&snowOn()<.12){removeObj(o);lotVer++;note('The igloo is a puddle now. It was a good puddle, as houses go','💧');addObj('puddle',o.x,o.z);break;}
  }
});
OUTDO.figloo={n:'Build an igloo',ic:'🧊',ok:()=>snowOn()>.35&&!L.objs.some(o=>o.type==='figloo'),w:p=>youngish(p)+p.pers.playful*.3+p.skills.mechanical*.15-1.8,*gen(p){
  let c=null;for(let i=0;i<60&&!c;i++){const x=irnd(1,LW-4),z=irnd(1,LD-4);if(canPlace('figloo',x,z,0)&&!roomAt(x,z)&&!roomAt(x+1,z+1)&&!L.floor[idx(x,z)])c=[x,z];}if(!c)return bubble(p,'🤷');const at={x:c[0]+1,z:c[1]+1},pals=present().filter(q=>q!==p&&(q.age==='child'||q.age==='teen'||q.pers.playful>6)&&big(q)&&playIdle(q)&&playNear(p,q,16)).slice(0,2);
  const S={n:0},help=function*(a){if(!(yield*goto(a,[[c[0]-1,c[1]],[c[0]+2,c[1]+1],[c[0],c[1]+2]].filter(e=>walkable(...e)&&!taken(a).has(pi(...e))))))return;a.face=angTo(a,at.x,at.z);for(const[ps,m]of[['crouch',10],['sweep',6],['cook',9],['crouch',8]])if(S.n<100)yield*wait(a,m,{pose:ps,r:{fun:1.2,energy:-.05,social:.3},until:()=>S.n>=100,tick:dt=>{S.n+=dt*(2.2+a.skills.mechanical*.2);if(chance(dt*3))burst(at.x+rnd(-.8,.8),.2+S.n*.007,at.z+rnd(-.8,.8),1,['#ffffff'],{v:.4,up:.6,size:.08,g:3,life:.6});}});};
  for(const q of pals){if(q._cur?.a.auto)finish(q,true);enqueue(q,{n:'Build an igloo',ic:'🧊',key:'outdo',auto:true,gen:help},true);}yield*help(p);if(S.n<60||!canPlace('figloo',...c,0)||L.objs.some(o=>o.type==='figloo'))return;const o=addObj('figloo',...c,0,0,{by:p.id});lotVer++;bubble(p,'🧊');yield*wait(p,3,{pose:'cheer'});playOnce(p,'figl','🧊',pals.length?'Built an igloo with help and lived in it until supper':'Built an igloo alone and lived in it until supper');note(pals.length?`${p.first} and ${pals[0].first} have built an igloo. There is already a rule about shoes`:`${p.first} has built an igloo and is not at home for anybody`,'🧊',p);enqueue(p,objAct('figlo',o,true));}};

/* --- the parts that change --- */
const funRocketM=PLAYM.frock=()=>[C(.05,.24,'plas:#c9302c',0,0,0,.05,14),cone(.05,.1,'plas:#fffdf6',0,.24,0),[0,1,2].map(i=>{const a=i*2.094;return rot(funB(.006,.1,.07,'plas:#f2b84b',sin(a)*.07,-.02,cos(a)*.07),0,a);})];
const funHogM=(s=1)=>[funS(.09*s,'fab:#6b4a30',0,.075*s,0,1,.8,1.25),funN(18,i=>{const a=i*2.4,h=.35+(i%4)*.18;return cone(.011*s,.06*s,'#4a3220',sin(a)*.08*s*cos(h*.9),.06*s+h*.075*s,-.015*s+cos(a)*.09*s*cos(h*.9));}),funS(.045*s,'fab:#c9a07a',0,.055*s,.1*s,.85,.8,1.2),funS(.012*s,INK,0,.055*s,.155*s),[-1,1].map(k=>funS(.007*s,INK,k*.02*s,.075*s,.13*s))];
const funShow=(o,p)=>{const H=FUNHOST[o.type],h=hour(),[a,b]=H.h;return(o.gn||0)>0&&!(o.hi>G.t)&&(a<b?h>=a&&h<b:h>=a||h<b)&&(!p||chance(p));};
Object.assign(PLAYX,{
  frocket:{on:()=>1,mk:()=>playGrp('frock',funRocketM),go:(o,g)=>{g.visible=!(o._rk>G.t)&&!o.broken;g.position.y=.22;}},
  ftug:{on:o=>o._g?1:0,mk:()=>playGrp('frope',()=>[playLine(-3.5,.86,0,3.5,.86,0,.022,'fab:#c9a06a'),funB(.03,.2,.09,'fab:#d9433a',0,.67,0),playLine(-3.5,.86,0,-3.62,.4,.05,.02,'fab:#c9a06a'),playLine(3.5,.86,0,3.62,.4,.05,.02,'fab:#c9a06a')]),go:(o,g)=>{const t=U.uTime.value;g.position.x=(o._sh||0)+sin(t*2.2)*.04;g.position.y=sin(t*9)*.006;g.position.z=.17;}},
  fhula:{on:o=>1+(o._g?.ids.length||0),mk:(o,n)=>playGrp('fhu'+n,()=>funN(Math.max(1,5-n),i=>rot(playTorus(.36+i*.02,.014,['plas:#e8604c','plas:#4aa3d8','plas:#f2b84b','plas:#6bbf73'][i],0,0,0),0)).map((m,i)=>{m.position.set(0,.55-i*.02,.07+i*.035);return m;}))},
  sandbox:{on:o=>o.cas||0,mk:(o,n)=>playGrp('fcas'+n,()=>{const s='stone:#dcc089',d='stone:#cfae72',tw=(x,z,h,r=.09)=>[C(r,h,s,x,.12,z,r*.82,12),n>2?cone(r*1.05,.12,d,x,.12+h,z):[0,1,2,3].map(i=>funB(.035,.03,.035,s,x+(i%2?1:-1)*r*.5,.12+h,z+(i>1?1:-1)*r*.5))];if(n<2)return[funS(.24,s,.1,.12,.1,1,.7,.9),funS(.12,d,-.12,.12,.25,1.2,.6,1)];const w=n>2?.27:.2,l=[tw(-w,-w+.12,.2),tw(w,-w+.12,.2),funB(w*2,.12,.05,s,0,.12,-w+.12)];if(n>2)l.push(tw(-w,w+.12,.24),tw(w,w+.12,.24),[-1,1].map(k=>[funB(.05,.12,w*2,s,k*w,.12,.12)]),funB(w*2,.12,.05,s,0,.12,w+.12),funS(.05,'#5a4230',0,.13,w+.15,1,1.3,.3));if(n>3)l.push(tw(0,.1,.36,.12),playLine(0,.6,.1,0,.74,.1,.005,FW2),funB(.09,.05,.004,'#e8604c',.047,.68,.1),playTorus(.52,.035,'water:#8fd3ea',0,.125,.12,FPI/2,0,28));return l;})},
  flemon:{on:o=>o._g?1+(o.sn||0)%4:0,mk:(o,n)=>playGrp('fcu'+n,()=>funN(n,i=>[C(.033,.075,'#f2dc5a',-.22+i*.1,.856,.1,.029,10)]).flat())},
  fflea:{on:o=>'t'+funLeft(o),mk:(o,k)=>playGrp('ffl'+k,()=>[[Lt([[0,0],[.05,0],[.09,.1],[.05,.2],[.07,.24]],'cer:#7f9fd0',0,0,0,14)],[R(.2,.05,.15,'#8a3a2f',0,0,0,.01),R(.18,.045,.14,'#2f5a7a',.01,.05,0,.01)],[C(.02,.16,FGO,0,0,0,.05,12),cone(.12,.12,'fab:#e8b0a0',0,.16,0)],[playTorus(.1,.012,FGO,0,.12,0),C(.09,.005,'glass:#dcecf0',0,.0,0)],[funS(.08,'fab:#a5713f',0,.08,0),funS(.06,'fab:#a5713f',0,.19,0),funS(.025,'fab:#a5713f',-.05,.24,0),funS(.025,'fab:#a5713f',.05,.24,0)],[R(.22,.14,.1,FW3,0,0,0,.02),C(.045,.01,'#fffdf6',0,.13,0)],[C(.07,.11,'metal:#b9c0c6',0,0,0,.055,14),playTorus(.035,.008,'metal:#b9c0c6',.075,.06,0)],[R(.16,.2,.02,'wood:#d9a52e',0,0,0,.006),B(.12,.16,.004,'#7fb0c9',0,.02,.012)]].slice(0,+k[1]).flatMap((l,i)=>l.map(m=>{m.position.x+=-.72+(i%4)*.46;m.position.y+=.772;m.position.z+=i<4?-.12:.17;return m;})))},
  fhog:{on:o=>funShow(o)?o.gn:0,mk:(o,n)=>playPart(playGrp('fhg',()=>funHogM()),...(n>1?[playGrp(n>2?'fhgs':'fhg',()=>funHogM(n>2?.5:1))]:[]),...(n>2?[playGrp('fhgs',()=>funHogM(.5))]:[])),go:(o,g)=>{const t=U.uTime.value;g.children.forEach((m,i)=>{const a=t*(.12+i*.05)+i*2;m.position.set(sin(a)*(.2+i*.06),0,.36+sin(a*1.7)*.08+(i%2)*.06);m.rotation.y=cos(a)>0?1.2:-1.2;});}},
  fbat:{on:o=>funShow(o)?o.gn:0,mk:(o,n)=>playPart(...funN(n*2-1,()=>{const g=new THREE.Group();g.add(geoObj('pxfbb',()=>[funS(.03,'#1c1512',0,0,0,.8,.8,1.5)]),geoObj('pxfbw',()=>[rot(funB(.13,.004,.07,'#1c1512',.075,0,0),0)]),geoObj('pxfbw',()=>[rot(funB(.13,.004,.07,'#1c1512',.075,0,0),0)]));return g;})),go:(o,g)=>{const t=U.uTime.value;g.children.forEach((m,i)=>{const a=t*(1.1+i*.13)+i*1.9,r=1.1+i*.35;m.position.set(sin(a)*r,2.3+sin(t*2.3+i*2)*.45,cos(a)*r*.9);m.rotation.y=a+FPI/2;const w=sin(t*22+i)*.7;m.children[1].rotation.z=w;m.children[2].rotation.z=FPI-w;});}},
  fnest:{on:o=>funShow(o)?o.gn:0,mk:(o,n)=>playPart(playGrp('fbird',()=>[funS(.045,'fab:#4a7fb0',0,0,0,.85,.9,1.3),funS(.035,'fab:#f2d04a',0,-.012,.014,.9,.8,1.1),funS(.03,'fab:#fffdf6',0,.04,.045),funS(.022,'fab:#2f5fa8',0,.058,.042,1.1,.7,1.1),cone(.008,.025,INK,0,.03,.075),funB(.03,.006,.07,'#2f4a7a',0,0,-.08)]),n>2?playGrp('fchk',()=>[-.024,.0,.024].map((x,i)=>[funS(.014,'fab:#e8c0a0',x,1.65+(i%2)*.012,.13),rot(cone(.012,.02,'#f2a03a',x,1.655+(i%2)*.012,.14),1.2)])):null),go:(o,g)=>{const t=U.uTime.value,u=(t*.07+o.x*.13)%1,m=g.children[0];if(u<.55){m.position.set(.0,1.6+Math.abs(sin(t*5))*.008,.17);m.rotation.set(0,sin(Math.floor(t*1.3)*2.1)*.9,0);}else{const a=(u-.55)/.45*6.283,f=sin(a/2);m.position.set(sin(a)*1.7,1.6+f*.7+sin(t*9)*.03,.17+(1-cos(a))*1.1);m.rotation.set(0,a+FPI/2,sin(t*26)*.35);}}},
  ffrog:{on:o=>o.gn&&!(o.hi>G.t)?o.gn:0,mk:(o,n)=>playPart(n===1?playGrp('fspa',()=>funN(20,i=>funS(.028,'glass:#dfe8dc',.12+sin(i*2.4)*.03*Math.sqrt(i),.052,.36+cos(i*2.4)*.03*Math.sqrt(i),1,.6,1))):null,n===2?playGrp('ftad',()=>funN(12,i=>[funS(.014,INK,sin(i*1.9)*(.2+i*.03),.048,cos(i*1.9)*(.2+i*.03),1,.5,1.5)])):null,...(n===3?[0,1,2,3].map(()=>playGrp('ffro',()=>[funS(.05,'leaf:#5fa03a',0,.04,0,1,.75,1.2),funS(.038,'leaf:#6bb344',0,.075,.035,1.1,.75,1),[-1,1].map(k=>[funS(.014,'#f2e08a',k*.024,.103,.045),funS(.007,INK,k*.026,.107,.055),funS(.022,'leaf:#4f8a30',k*.05,.022,-.02,1,.7,1.6)])])):[])),go:(o,g)=>{const t=U.uTime.value;let j=0;g.children.forEach(m=>{if(o.gn<3){m.rotation.y=sin(t*.2)*.3;return;}const i=j++,a=[1.1,2.6,4.4,5.6][i],h=Math.pow(Math.max(0,sin(t*.8+i*1.7)),24);m.position.set(sin(a)*(i===1?.5:.82),(i===1?.05:.1)+h*.22,cos(a)*(i===1?.45:.82));m.rotation.y=a+FPI+sin(Math.floor(t*.5+i)*2.3);m.scale.y=1+sin(t*3+i)*.04;});}},
});

FUNTX.push(String.raw`
framp 0 🛹 {p} drops in. The board carries on alone and does very well
framp 1 🛹 {p} rides the ramp alone, and nobody saw the good one
framp 2 🛹 {p} beats {q} on the ramp by one bruise
framp 3 🛹 {p} stays up there a moment longer than the ramp had planned
frocket 0 🚀 {p}’s rocket falls over and waters {p}’s shoes
frocket 1 🚀 {p} counts down alone and says zero twice
frocket 2 🚀 {p}’s rocket goes higher than {q}’s. Both are looking for theirs now
frocket 3 🚀 {p} wins the space race. The hedge has the hardware
fpool 1 🛟 {p} sits in the paddling pool like a king with very little country
fpool 2 🛟 {n} people in the paddling pool. The water is standing outside
fpool 3 🛟 {p} has put both feet in {q}’s pool and is not giving them back
fsprink 1 💦 {p} runs through the sprinkler as though it were an accident
fsprink 2 💦 The sprinkler waters {p} and the vegetables. Both are growing
fcastle 0 🏰 {p}’s castle is a hill. The hill is under construction
fcastle 2 🏰 {p} has built a sandcastle. It will stand until it rains
fcastle 3 🏰 {p} and {q} have built a castle. {q} is the moat inspector
fcastle 4 🏰 Four towers, one moat and a flag. {p} is taking bookings
figlo 2 🧊 {p} and {q} sit in the igloo and tell each other how warm it is
ftug 2 🪢 {p}’s side has won. {q} is sitting in the grass and has a grievance against it
ftug 3 🪢 {p}’s side wins, and the other side lies down as one
fhula 0 ⭕ {p}’s hoop goes round once and then looks for the floor
fhula 1 ⭕ {p} swings the hoop alone and counts out loud, with rounding
fhula 2 ⭕ {p}’s hoop is still going round when {q}’s has long been lying down
fhula 3 ⭕ {p} wins with the hoop and eats an apple while doing it
fguest 0 📣 {p} says hello to them at the top of a small voice. They are out now
fguest 1 🤫 {p} looks in very quietly. Nobody has moved in yet, and nobody was woken
fguest 2 🤫 {p} looks in and sees {x}
fguest 3 🤫 {p} shows {q}: {x}. For four minutes nobody says a word
flemon 0 🍋 {q} drinks {p}’s lemonade to the end. The sugar is still in the kitchen
flemon 1 🍋 {p} waits behind the lemonade. The lemonade is losing hope
flemon 2 🍋 {p} has sold {n} cups of lemonade for {$} and counts it twice
flemon 4 🍋 {n} cups, {$}. {p} is thinking about a second street
fflea 1 🏷️ {p} has looked after the old things all afternoon. They are all still here
fflea 2 🏷️ {p} has sold {n} old things for {$}. The attic is breathing out
fflea 4 🏷️ {n} things gone, {$} in the tin. {p} would sell the table too
fshine 0 👞 {p} has shone {q}’s shoe, the sock and some of the leg
fshine 1 👞 {p} sits by the box. Everybody is wearing sandals
fshine 2 👞 {p} has polished {n} pairs of shoes for {$}. One could shave in them
fshine 4 👞 {n} pairs, {$}. People take the long way round to come past {p}
`);
Object.assign(PLAYBAD,{frocket:['The rocket is on the roof next door','Ring there and fetch the rocket','🚪',12,'crouch']});FUNROUGH.push('framp','ftug','fhula','fsprink');
WANTS.push(
  ['do:framp',()=>'Ride the ramp','🛹',500,{pleasure:2,growup:2},p=>p.age==='elder'?[]:has('framp')],['do:frocket',()=>'Send up the rocket','🚀',450,{knowledge:1,growup:3},()=>has('frocket')],['do:fcastle',()=>'Build a sandcastle','🏰',500,{family:2,growup:4},()=>isWinter()?[]:has('sandbox')],['do:flemon',()=>'Sell lemonade','🍋',600,{fortune:3,growup:4},p=>p.age==='child'||p.age==='teen'?has('flemon'):[]],
  ['do:fflea',()=>'Clear out the attic and sell it','🏷️',600,{fortune:3,popularity:1},p=>p.age==='child'?[]:has('fflea')],['do:fshine',()=>'Earn something with shoes','👞',450,{fortune:3},()=>has('fshine')],['do:ftug',()=>'Pull at the same rope','🪢',500,{family:2,popularity:2,growup:2},()=>present().length>2?has('ftug'):[]],['do:fguest',()=>'See who has moved into the garden','🤫',450,{family:2,knowledge:2,growup:2},()=>L.objs.some(o=>FUNHOST[o.type]&&o.gn)?[null]:[]],
);
