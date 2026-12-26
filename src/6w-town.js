/* ============================================================
   Town: the places, who is there, and what one can do nowhere else
   Text lines stand under "#: tw …" in 0c-de-town.js, English = German.
   New state:
     G.tw = { last:{place:t}, n:{place:visits}, reg:{staff:visits}, msg: time of the last unasked
              message, plot:{w,fed}, loco:[], pen:[friends from holidays], din: the dinner that is
              being served, night: who hides in the museum, lost: a lost child, sold:{} }
     p.tkt = [act, day] paid and not used yet · p.tw = {act: times} · p.bag = [presents] · p.hs homesickness
     G.out.hol = { until, n, … } on a holiday · o.tale: the history of a second-hand thing
   ============================================================ */
Object.assign(PLACES,{
  oyster:{n:'The Patient Oyster',ic:'🕯️',d:'White cloths, a waiter with opinions, and a bill at the end.',h:[17,24],fee:0,crowd:[3,6]},
  thread:{n:'Button & Thread',ic:'👗',d:'Clothes, hats and a fitting room with an honest mirror.',h:[9,19],fee:0,crowd:[2,4]},
  baths:{n:'The Old Tile Baths',ic:'🏊',d:'A pool with a slide, a sauna, and a lifeguard who sees everything.',h:[8,21],fee:8,crowd:[3,6],sk:{body:1.4}},
  moth:{n:'The Moth & Candle',ic:'🎬',d:'Films on the screen, and between them anybody may climb onto the stage.',h:[14,24],fee:0,crowd:[3,6],sk:{charisma:1.4}},
  lake:{n:'Heron Lake',ic:'🛶',d:'A boat, a campfire, a beach and a heron who minds none of it.',h:[6,23],fee:0,crowd:[3,6]},
  fair:{n:'Lamplight Fair',ic:'🎡',d:'A big wheel, a roundabout and stalls. Lit from four in the afternoon.',h:[16,24],fee:5,crowd:[4,7]},
  plots:{n:'Cabbage Row',ic:'🎃',d:'Allotments, bees and a pumpkin with ambitions.',h:[7,21],fee:0,crowd:[2,5]},
  museum:{n:'Museum of Small Wonders',ic:'🏛️',d:'Old bones, a crown and a very small spoon. Please do not touch.',h:[10,19],fee:10,crowd:[2,5],sk:{logic:1.4}},
  station:{n:'Marrow Junction',ic:'🚉',d:'Trains, lost luggage and the counter where holidays begin.',h:[5,24],fee:0,crowd:[3,6]},
});
/* where a holiday goes; hidden from every list of places in town */
buildHide(PLACES,{
  bay:{n:'Gull Bay',ic:'🏖️',d:'Sand, a lighthouse and beach baskets.',h:[0,24],fee:0,crowd:[3,5],hol:1,price:70},
  alp:{n:'Cowbell Hut',ic:'🏔️',d:'A wooden hut, a cow and more stairs than expected.',h:[0,24],fee:0,crowd:[2,4],hol:1,price:60},
  brell:{n:'Brell',ic:'🌆',d:'A city with an open-top bus and a hotel that has a lift, sometimes.',h:[0,24],fee:0,crowd:[3,6],hol:1,price:95},
});
/** the groups on the map and in the list */
const TOWNG={eat:['Eating out','🍽️','cafe,oyster,club'],shop:['Shops','🛍️','market,thread'],move:['Sport and water','🏊','gym,baths,lake'],green:['Out of doors','🌳','park,lake,plots'],show:['Things to see','🎭','moth,fair,museum,library,station']};

/** which tune and which murmur fits there */
const TWTUNE={oyster:'cafe',thread:'market',baths:'gym',moth:'cafe',lake:'park',fair:'market',plots:'park',museum:'library',station:'market',bay:'park',alp:'park',brell:'cafe'};

/* ---------- small tools ---------- */
const twHash=(...a)=>{let h=2166136261;for(const v of a)for(const c of String(v))h=Math.imul(h ^ c.charCodeAt(0),16777619);h ^=h>>>13;h=Math.imul(h,1274126177);return(h ^ h>>>16)>>>0;};
HF.tw={}; // what was found and bought, the regular places, letters: all of it belongs to the household
const twS=()=>G.tw||(G.tw={}),twAll=(k,d={})=>{const s=twS();return s[k]??(s[k]=d);};
/** one unasked message of this file in half a day at most */
const twMay=()=>{const s=twS();if(s.msg!==undefined&&G.t-s.msg<720&&G.t>=s.msg)return false;s.msg=G.t;return true;};
const twSay=(k,v={})=>workLine('tw ' + k,v).replace('{$}',v.$||'');
/** what came of it: a line for whoever was sent or is being watched, a thought for the others */
function twTell(p,k,l,v={},ic,A){const t=twSay(`${k}-${l}`,{p:p.first,...v});if(!t)return '';const T=p._told||(p._told={}),old=A?.auto&&T[k]>day()- 3;T[k]=day();if(p.hh&&!old&&(!A?.auto||p.id===G.sel))note(t,ic||'🎈',p,l===0);else bubble(p,l>1?'😄':l?'🙂':'😬');return t;}
/** how well something goes, 0 to 3 */
const twRoll=(p,s,hard=4)=>clamp(Math.floor(rnd(-1.6,1.9)+(p.skills[s]- hard)*.28+1.5+p._mood / 130),0,3);
const twFun=(p,n,v)=>p.needs[n]=clamp(p.needs[n]+ v),twNear=(p,d=5,f)=>present().filter(q=>q!==p&&!little(q)&&!q.svc&&dist(p,q)<d&&(!f||f(q)));
/** the first time is remembered, later ones only when they were special */
function twKeep(p,k,ic,t,good=1){const s=p.tw||(p.tw={});s[k]=(s[k]||0)+ 1;if(p.hh&&(t?s[k]===1||chance(.12):s[k]===1&&TWFIRST.includes(k)))remember(p,ic,t||`For the first time: ${ACTS[k].n}`,good);}
const TWFIRST='row,wheel2,merrygo,slide,perform,karaoke,hike,ski,horn,milk,bustour,fortune,film,twkite,fondue,twtailor'.split(',');
const twMine=p=>fam().filter(q=>q!==p&&!q.away&&big(q));
/** those who are here together with p: family, friends who came along */
const twWith=p=>p.hh?company(p).filter(q=>dist(p,q)<14):twNear(p,14,q=>q._lead&&(q._lead===p._lead||q._lead===p.id)||p._lead===q.id);
/** everybody nearby does this for a moment, if they have nothing better to do */
function twReact(p,ps,ic,d=6,m=4){for(const q of twNear(p,d,q=>!q._hold&&!q._busySoc&&!q._on&&(!q._cur||q._cur.a.auto&&q._cur.a.n==='Wander')).slice(0,5)){bubble(q,ic);enqueue(q,{n:'Look on',ic,auto:true,gen:function*(a){a.face=angTo(a,p.x,p.z);yield*wait(a,m,{pose:ps});}});}}

/* ---------- things to do: one line each ----------
   twA(key, name, icon, { need: promise }, minutes, movement, options)
   $ price · r needs per minute · prop · sk, rate · b thoughts · ok · t how tempting for whom (as in TASTE) · w what people wish for
   pre before, tick during, end after it; age: 1 not for small ones … handled by ok · hh only the family · sw swimwear */
const TWX={};
/** a free chair at this table */
const twChair=(p,o)=>p._on&&twAtTable(p._on.o,o)?p._on.o:L.objs.find(c=>isA(c,'chair')&&twAtTable(c,o)&&openSeat(p,c)>=0),twAtTable=(c,o)=>{if(c.x==null)return false;const f=dirOf(c.r),[w,d]=foot(o),x=c.x+f[0],z=c.z+f[1];return x>=o.x&&x<o.x+w&&z>=o.z&&z<o.z+d;};
function twA(k,n,ic,ad,mins,ps,x={}){
  TWX[k]={mins,ps,...x};const paid=p=>p.tkt?.[0]===k&&p.tkt[1]===day();
  ACTS[k]={
    n,ic,ad,v:x.hh?0:1,...(x.$&&{nm:p=>p.hh===false||paid(p)?n:`${n} (${money(x.$)})`}),...(x.to&&{to:x.to}),
    ok:(p,o)=>big(p)&&!o.broken&&(!p.hh||!x.$||G.money>=x.$||paid(p))&&(!x.sit||!!twChair(p,o))&&(!x.ok||!!x.ok(p,o)),
    gen:function*(p,o,c,A={}){
      const s={t:G.t,v:c},C=x.sit?twChair(p,o):o;if(!C||!(yield*use(p,C,x.slot?.(p,o)))){p._bad[o.id]=G.t;return;}if(!ACTS[k].ok(p,o)){bubble(p,'🤷');return;}
      if(x.$&&p.hh&&!paid(p)){pay(-x.$);p.tkt=[k,day()];snd('cash',p);}if(x.pre&&(yield*x.pre(p,o,s,A))===false)return;if(x.sw)p._sw=G.t+mins+8;
      yield*wait(p,mins,{pose:typeof ps==='function'?ps(p,o,s):ps,prop:x.prop,r:x.r,skill:x.sk,rate:x.rate,tick:(dt,t)=>{x.tick?.(p,o,dt,t,s);if(x.b&&chance(dt*.1))bubble(p,pick(x.b));},until:()=>x.until?.(p,o,s)||p.needs.bladder<-70||p.needs.energy<-60||x.r?.fun>.5&&!A.first&&p.needs.fun>98&&G.t-s.t>mins*.6});
      ev(p,'do:' + k);if(x.end)yield*x.end(p,o,s,A)||[];if(x.$)p.tkt=null;twKeep(p,k,ic,typeof s.m==='string'?s.m:null,s.g??1);twPlan(p,k);if(G.event&&twWith(p).length)score(x.r?.fun>.5?5:2);
    },
  };if(x.t)TASTE[k]=x.t;if(x.w)WANTS.push(['do:' + k,()=>x.w,ic,x.wp||600,x.wf||{pleasure:3,growup:3,family:2,popularity:1},p=>(!x.old||p.age!=='child')?[null]:[]]);
}
/** an activity with a choice, kept through saving as ['tw', key, thing, choice] */
const twAct=(k,o,v,auto=false,n)=>{const a={n:n||ACTS[k].n,ic:ACTS[k].ic,key:k,o,auto,save:['tw',k,o.id,v??null,n||null],gen:function*(p){if(!auto&&p.hh&&!ACTS[k].ok(p,o)){bubble(p,'🤷');return;}yield*ACTS[k].gen(p,o,v,a);}};return a;};
const kid=p=>p.age==='child',old1=p=>p.age!=='child',playful=p=>p.pers.playful*.35,brave=p=>p.pers.active*.3+p.pers.playful*.15;
const twPuff=(p,cols,n=14,y=1.2,o={})=>burst(p.x,y,p.z,n,cols,{v:.8,up:1.4,size:.07,...o}),twHandProp=(p,n)=>p._r&&setProp(p._r,n);

/* ---------- eating out ---------- */
twA('sweet','Choose from the dessert trolley','🍰',{fun:18,hunger:18},12,'eat',{$:9,prop:'plate',r:{hunger:1.6,fun:1.5},b:['🍰','😋','🍓'],t:p=>2+p.pers.playful*.2,end:function*(p,o,s,A){twTell(p,'sweet',irnd(1,2),{},'🍰',A);}});
twA('floss','Buy candyfloss','🍭',{fun:24,hunger:10},14,'eat',{$:4,prop:'floss',r:{hunger:.6,fun:1.8,hygiene:-.6},b:['🍭','😋','☁️'],t:p=>kid(p)?7:2+playful(p),end:function*(p,o,s,A){twTell(p,'floss',irnd(0,2),{},'🍭',A);}});
twA('popcorn','Get popcorn','🍿',{fun:14,hunger:16},9,'eat',{$:5,prop:'popbag',r:{hunger:2,fun:1},b:['🍿'],t:p=>3.2,tick:(p,o,dt)=>{if(chance(dt*.4))twPuff(p,['#fff3c4'],2,1.4);}});
twA('icecream','Eat an ice cream','🍦',{fun:26,hunger:12},14,'eat',{$:5,prop:'icecone',r:{hunger:.8,fun:1.7},b:['🍦','🍓','😋'],t:p=>(isWinter()?.5:3)+(kid(p)?3:0),end:function*(p,o,s,A){const l=isWinter()?0:irnd(1,3);twTell(p,'icecream',l,{},'🍦',A);if(l===3){twFun(p,'fun',-8);twPuff(p,['#f7b8cf','#fdeec2'],10,.4);}}});
twA('twsnack','Eat something hot in a roll','🌭',{hunger:46},11,'eat',{$:7,prop:'plate',r:{hunger:3.6,fun:.5},b:['🌭','😋'],end:function*(p,o,s,A){twTell(p,'snack',irnd(1,2),{},'🌭',A);}});
twA('sample','Taste the cheese','🧀',{fun:14,hunger:10},10,'eat',{r:{hunger:.9,fun:1.2},sk:'cooking',rate:1.5,b:['🧀','🤔','😋'],t:p=>2.4 +(p.int?.includes('food')?2:0),end:function*(p,o,s,A){const n=s.n=(p.tw?.sample||0)+ 1;twTell(p,'sample',n%4===0?0:irnd(1,2),{},'🧀',A);if(n%4===0){twReact(p,'idle','👀',7);twFun(p,'fun',-6);}}});
twA('fondue','Dip bread in the cheese','🫕',{hunger:40,social:16},24,'siteat',{sit:1,prop:'stickm',r:{hunger:2.6,fun:.9,social:.8},b:['🫕','🧀','😋'],tick:(p,o,dt,t,s)=>{if(!s.d&&chance(dt*.02)){s.d=1;const q=pick(twNear(p,3));s.q=q;bubble(p,'😱');}},end:function*(p,o,s,A){if(s.d&&s.q&&!s.q.away){twTell(p,'fondue',0,{q:s.q.first},'🫕',A);changeRel(p,s.q,5,1);yield*wait(p,5,{pose:'sing'});}else twTell(p,'fondue',1,{},'🫕',A);}});

/* ---------- Button & Thread ---------- */
const TWFITS=[ // name, icon, clothes, price, who likes it
  ['A coat with big buttons','🧥',{top:'jacket',topc:6,topd:0,bottom:'trousers',botc:10},85,p=>p.pers.neat],['Something in stripes','👕',{top:'long sleeve',topc:9,topc2:6,topd:1,bottom:'jeans',botc:6},45,p=>p.pers.playful],['The serious one','🕴️',{top:'suit',topc:11,topd:0,bottom:'trousers',botc:11},120,p=>p.pers.neat*.6 +(p.job?4:0)],
  ['Flowers, many of them','🌺',{top:'shirt',topc:5,topc2:0,topd:4,bottom:'shorts',botc:9},40,p=>p.pers.outgoing],['The warm turtleneck','🧶',{top:'turtleneck',topc:4,topd:0,bottom:'trousers',botc:3},60,p=>11-p.pers.outgoing],['For running, or for sitting in','🎽',{top:'hoodie',topc:7,topd:5,topc2:9,bottom:'joggers',botc:10},55,p=>p.pers.active],['A polo shirt with plans','⛳',{top:'polo',topc:3,topc2:9,topd:3,bottom:'trousers',botc:9},50,p=>p.pers.active*.5+p.pers.neat*.5],['Sunshine to wear','👗',{top:'sundress',topc:2,topc2:8,topd:4},65,p=>p.pers.playful*.5+p.pers.outgoing*.5],
];
/** on sale days everything costs less there, in the wardrobe of the shop too */
const twSale=()=>G?.out?.pl==='thread'&&twDay('thread')?.k==='sale',twCost=F=>Math.round(F[3]*(twSale()?.6:1));
const twFits=p=>TWFITS.map((f,i)=>[f,i]).filter(([f])=>!(f[2].top==='sundress'&&p.g!=='f')).sort((a,b)=>twHash(day(),p.id,a[1])- twHash(day(),p.id,b[1])).slice(0,4);
/** 0 dreadful to 3 made for them; the same for the same person, so that it can be learned */
const twSuits=(p,i)=>clamp(Math.round(fitScore(p,{...p.look,...TWFITS[i][2]})*.7+TWFITS[i][4](p) / 5+twHash(p.id,i)%3 / 2-.3),0,3);
twA('windowshop','Look at the clothes','👀',{fun:14},12,'think2',{r:{fun:1},b:['👗','👒','🧦','💭'],t:p=>2.2 +(p.asp==='fortune'?1:0),end:function*(p,o,s,A){twTell(p,'windowshop',irnd(1,2),{},'👗',A);if(p.hh&&!p.wants.some(w=>w.k==='do:fitting')&&chance(.3))twWish(p,'do:fitting');}});
/** puts a wish of this file at the end of somebody's list */
function twWish(p,k){const W=WANTS.find(w=>w[0]===k);if(!W||!p.wants?.length||p.wants.some(w=>w.k===k))return;const w=p.wants.find(w=>!w.lock),i=p.wants.indexOf(w);if(i<0)return;const c={...w};c.k=k;c.a=null;p.wants[i]=c;if(typeof ui==='function')ui('panel');}
twA('hats','Try on hats','🎩',{fun:26,social:6},16,'twpreen',{r:{fun:1.5},b:['🎩','👒','🧢','🤣','😎'],t:p=>1.6+playful(p),end:function*(p,o,s,A){const q=pick(twWith(p)),l=irnd(0,2)+(q?1:0);twTell(p,'hats',q?3:Math.min(l,2),{q:q?.first},'🎩',A);if(q){changeRel(p,q,4,1);bubble(q,'🤣');twFun(q,'fun',12);}}});
twA('fitting','Try something on','🪞',{fun:20},6,'twpreen',{
  hh:1,w:'Try on something new',wf:{fortune:3,popularity:3,romance:2,growup:1},t:p=>p._twf===day()?-9:1.6 +(p.asp==='fortune'?1.4:0)+(p.pers.neat>6?1:0),
  pre:function*(p,o,s,A){p._mine=p.look;p._hidden=true;snd('whoosh',p);yield*wait(p,5,{pose:'cook'});p._hidden=false;p._twf=day();s.old=p.look;const l=twFits(p);s.i=s.v??(A.auto?pick(l)[1]:null);if(s.i==null){s.i=-1;let done=0;twFitting(p,l,i=>{s.i=i;done=1;});yield*wait(p,30,{pose:'twpreen',until:()=>done||!modal&&!p._fitOpen});if(s.i<0)return false;}twWear(p,s.i);snd('want');},
  end:function*(p,o,s,A){
    const F=TWFITS[s.i],l=twSuits(p,s.i),q=twWith(p).sort((a,b)=>rel(p,b).l-rel(p,a).l)[0],keep=A.auto?l>1&&G.money>twCost(F)*6&&chance(.6):null;yield*wait(p,4,{pose:'twirl'});if(q){q.face=angTo(q,p.x,p.z);bubble(q,['🙈','😐','👍','😍'][l]);}
    if(A.auto&&!keep){p.look=s.old;freshRig(p);bubble(p,l?'💸':'🙈');return;}
    if(!A.auto){let a=null;twAsk(p,s.i,l,q,v=>a=v);yield*wait(p,60,{pose:'twpreen',until:()=>a!==null||!modal});if(!a){p.look=s.old;freshRig(p);twTell(p,'fitting',0,{},'🪞',A);return;}}
    p._bagP=1;const t=L.objs.find(o=>o.type==='till');if(t&&(yield*goto(p,cellsAround(t)))){p.face=angTo(p,...center(t));if(!(yield*twCash(p,twCost(F),'thread'))){p._bagP=0;return;}}else pay(-twCost(F));p._bagP=0;p._mine=null;buyWares(['top','bottom'].filter(k=>F[2][k]).map(k=>wareId(k,F[2][k])));bump(p,'clothes');ev(p,'buy:clothes');p.aspS=clamp(p.aspS +[-4,3,8,14][l]);s.m='Bought something to wear and kept the paper bag';twTell(p,'fitting',Math.max(1,l),{q:q?.first||''},F[1],A);if(l>1)for(const w of twNear(p,6).slice(0,2))bubble(w,'👍');
  },
});
function twWear(p,i){const o=TWFITS[i][2];p.look={...p.look,topd:0,...o};if(!o.bottom&&!p.look.bottom)p.look.bottom='trousers';freshRig(p);}
/** whoever has not paid, or is called away, leaves in their own clothes */
{const g=ACTS.fitting.gen;ACTS.fitting.gen=function*(p,...a){p._mine=null;try{yield*g(p,...a);}finally{if(p._mine&&p.look!==p._mine){p.look=p._mine;freshRig(p);}p._mine=null;}};}
twA('twtailor','Be measured for something special','🧵',{fun:12},25,'tpose',{$:140,hh:1,r:{fun:.4,comfort:-.2},ok:p=>old1(p)&&!(twS().suit?.id===p.id),b:['📏','🧵','🤏'],end:function*(p,o,s,A){twAll('suit',null);twS().suit={id:p.id,d:day()+ 1+irnd(0,1),l:twRoll(p,'charisma',2)};twTell(p,'tailor',irnd(1,2),{},'🧵',A);}});

/* ---------- the baths ---------- */
/** moves somebody along points [x, y, z, minutes, face?] while they sit or lie */
function*twPath(p,l,ps,o={}){const ex=o.ex||p._on?.exit||cellOf(p);p._on={o:{},si:[],exit:ex};p._tw=1;pose(p,ps,o.prop);try{let a=[p.x,p._y,p.z];for(const[x,y,z,m,f]of l){if(f!=null)p.face=f;let t=0;while(t<m){const dt=yield;t +=dt;const k=Math.min(1,t / m);p.x=lerp(a[0],x,k);p._y=lerp(a[1],y,k);p.z=lerp(a[2],z,k);o.tick?.(dt,k);if(o.r)for(const n in o.r)p.needs[n]=clamp(p.needs[n]+(o.r[n]+(o.r[n]>0?NEEDS[n].dec:0))*dt);}a=[x,y,z];}}finally{p._tw=0;p._y=0;p._on=null;p.x=ex[0]+ .5;p.z=ex[1]+ .5;}}
const twSplash=(x,z,n=26)=>{burst(x,.1,z,n,['#d8f1fa','#ffffff','#9fd8e8'],{v:1.3,up:2.6,g:5,size:.07,life:.8});};
twA('slide','Go down the slide','🛝',{fun:60},.1,'idle',{
  sw:1,w:'Go down the water slide',wp:700,t:p=>2+brave(p)+(kid(p)?2:0),ok:()=>!isWinter()||roomAt(13,11),slot:()=>0,
  end:function*(p,o,s,A){const g=(a,b)=>toWorld(o,a,b),f=o.r*Math.PI / 2,n=kid(p)||chance(.5)?3:2,out=cellOf(p);p._sw=G.t+40;for(let i=0;i<n;i++){const[ax,az]=g(0,-1.95),[bx,bz]=g(0,-1.35),[cx,cz]=g(0,-.9),[dx,dz]=g(0,1.5),[ex,ez]=g(0,2.7);if(i){p.x=ax;p.z=az;}yield*twPath(p,[[ax,0,az,.5,f],[ax,2,az,2.6,f],[bx,2.05,bz,.7,f]],'ladder',{ex:out});p.x=bx;p.z=bz;p._y=2.05;yield*twPath(p,[[cx,1.98,cz,.4,f],[dx,.2,dz,1,f],[ex,-.5,ez,.25,f],[ex,-.9,ez,1.2,f]],'whee',{ex:out,r:{fun:5},tick:(dt,k)=>{if(p._y<-.3&&!s.w){s.w=1;twSplash(ex,ez);snd('water',p);}}});s.w=0;twFun(p,'hygiene',5);}const l=irnd(1,3);twTell(p,'slide',l,{},'🛝',A);if(l===3)twReact(p,'laugh','😂');},
});
twA('sauna','Sweat in the sauna','🧖',{comfort:30,hygiene:20},35,'sit',{sw:1,ok:old1,r:{comfort:1.3,hygiene:1,energy:.15,fun:.3},b:['🥵','♨️','😌'],t:p=>2.2 +(p.asp==='pleasure'?1.5:0)+(p.age==='elder'?1.5:0),tick:(p,o,dt)=>{if(chance(dt*.8))burst(o.x+rnd(.4,2.6),1.5,o.z+rnd(.3,1.2),1,['#ffffff'],{v:.1,up:.4,g:-.1,size:.3,glow:.3});for(const q of twNear(p,3,q=>q._on?.o===o)){twFun(p,'social',.3*dt);rel(p,q).met=rel(q,p).met=1;}},end:function*(p,o,s,A){twTell(p,'sauna',irnd(1,2),{},'🧖',A);}});
twA('saunabet','Who stays in longest?','🥵',{fun:24,social:12},55,'sit',{sw:1,ok:(p,o)=>old1(p)&&present().some(q=>q!==p&&q._on?.o===o),r:{comfort:-.4,fun:.7,social:.6},b:['🥵','💦','😤'],t:p=>p.pers.active>5?3:0,end:function*(p,o,s,A){const q=present().find(q=>q!==p&&q._on?.o===o),w=!q||p.skills.body+p.pers.active*.4+rnd(4)>q.skills.body+q.pers.active*.4+rnd(4);twTell(p,'saunabet',w?2:0,{q:q?.first||''},'🥵',A);if(q)changeRel(p,q,4,1);if(w)p.aspS=clamp(p.aspS+4);}});
twA('badge','Swim for a badge','🏅',{fun:20},4,'talk',{
  hh:1,ok:p=>(p.swb||0)<3,t:p=>(kid(p)?5:2)-(p.swb||0),w:'Earn a swimming badge',wp:900,wf:{growup:5,knowledge:1,popularity:1},
  end:function*(p,o,s,A){const P=pools[0],n=p.swb||0;if(!P?.o)return;const it=ACTS.poolplay?twLaps(p,P,2+n):null;if(it)yield*it;const ok=p.skills.body +(poolSkill?.(p)||0)*1.2+rnd(4)>2+n*3.4;if(ok){p.swb=n+1;ev(p,'badge');s.m=['Has the bronze heron, sewn on crooked','Has the silver heron','Has the golden heron. The water parts by itself now'][n];note(twSay('badge-' +(n+1),{p:p.first}),'🏅',p);snd('fanfare');twReact(p,'cheer','👏',9);pose(p,'cheer');p.aspS=clamp(p.aspS+10);}else{twTell(p,'badge',0,{},'🏅',A);s.g=0;s.m='The badge has to wait. The water was wetter than expected';}yield*wait(p,4,{pose:ok?'cheer':'tired'});},
});
/** a few lengths of the pool, straight */
function*twLaps(p,P,n){const xs=P.cells.map(c=>c[0]),zs=P.cells.map(c=>c[1]),x0=Math.min(...xs)+ .6,x1=Math.max(...xs)+ .4,z=P.cells[Math.floor(P.cells.length / 2)][1]+ .5,rim=beside(P.cells,taken(p)).sort((a,b)=>Math.hypot(a[0]+.5-x0,a[1]+.5-z)-Math.hypot(b[0]+.5-x0,b[1]+.5-z));p._sw=G.t+40;if(!(yield*goto(p,rim.slice(0,2)))&&!(yield*goto(p,rim)))return;const l=[[x0,0,z,1]];for(let i=0;i<n;i++)l.push([x0,-.62,z,.8,Math.PI / 2],[x1,-.62,z,6,Math.PI / 2],[x1,-.62,z,.5,-Math.PI / 2],[x0,-.62,z,6,-Math.PI / 2]);yield*twPath(p,l,'crawl',{r:{fun:1,energy:-.3},tick:dt=>{if(p._r)p._r.phase +=dt*7;learn(p,'body',dt,1.4);if(chance(dt*2))twSplash(p.x,p.z,3);}});}

/* ---------- The Moth & Candle ---------- */
const TWFILM=[['love','💘'],['horror','🧟'],['comedy','🤡'],['space','🛸'],['western','🤠']],twFilm=()=>TWFILM[twHash(day(),Math.floor(hour() / 3),'film')%5];
twA('film','Watch the film','🎬',{fun:46,comfort:16},75,'sit',{$:9,w:'See a film on the big screen',wf:{pleasure:4,romance:2,growup:2,knowledge:1},r:{fun:.9,comfort:.8},t:p=>4.4 +(p.int?.includes('films')?2:0),tick:(p,o,dt,t,s)=>{twScreen();if(!s.f)s.f=twFilm()[0];if(chance(dt*.09)){const l={love:['😢','💘','🥹'],horror:['😱','🙈','🧟'],comedy:['🤣','😂'],space:['🛸','🤯','👽'],western:['🤠','🐎','🌵']}[s.f];bubble(p,pick(l));if(s.f==='horror'&&chance(.3)){const q=twNear(p,1.6,q=>q._on?.o===o)[0];if(q){bubble(q,'🫢');changeRel(p,q,2,1);}snd('no',p);}if(s.f==='comedy')babble(p,'');}},end:function*(p,o,s,A){const L1={love:1,horror:2,comedy:3,space:4,western:5}[s.f]||3;twTell(p,'film',L1,{},'🎬',A);if(s.f==='horror'&&(kid(p)||p.pers.active<4))p.needs.energy=clamp(p.needs.energy-10);}});
const twScreen=()=>{const m=L.objs.find(o=>o.type==='moviescr');if(m)m.on=G.t;},twLove=p=>twWith(p).find(q=>canRomance(p,q)&&(partnerOf(p)===q||!partnerOf(p)&&!partnerOf(q)&&rel(p,q).d>15));
twA('backrow','Sit in the back row','💏',{fun:30,social:30},45,'sit',{$:9,old:1,ok:p=>grown(p)&&!!twLove(p),r:{fun:.8,social:1,comfort:.6},b:['💘','🍿','😏'],t:p=>p.asp==='romance'?6:2.5,tick:()=>twScreen(),end:function*(p,o,s,A){const q=twLove(p);if(!q)return;if(q._on?.o!==o){stopAll(q);enqueue(q,twAct('film',o,null,true));}const ok=acceptChance(p,q,SOCIAL.kiss,'kiss')+ rnd(-10,25)>0;twTell(p,'backrow',ok?2:0,{q:q.first},'💏',A);changeRel(p,q,ok?9:-4,ok?4:0);if(ok){hearts(p,q);if(!p.kissed.includes(q.id)){p.kissed.push(q.id);q.kissed.push(p.id);ev(p,'firstkiss');remember(p,'💋',`First kiss with ${q.first}, in the back row`,1);if(q.hh)remember(q,'💋',`First kiss with ${p.first}, in the back row`,1);}ev(p,'soc:kiss',q.id);burst(p.x,1.6,p.z,14,['#ff6d8f','#ffb0c4'],{up:1,g:.1,size:.09,glow:1.3});caught(p,q);}}});
const TWSTAGE={poem:['A poem of one’s own','📜','creativity','speech'],jokes:['Jokes','🎤','charisma','speech'],magic:['Magic tricks','🪄','logic','conjure'],song:['A song','🎵','creativity','sing'],juggle:['Juggling','🤹','body','twjuggle'],dance:['A dance','💃','body','dance']};
/** a turn on the stage: whoever sits or stands near is the audience */
twA('perform','Go on stage','🎭',{fun:24,social:12},24,(p,o,s)=>TWSTAGE[s.v=s.v||pick(Object.keys(TWSTAGE))][3],{
  old:1,to:(p,o)=>Object.keys(TWSTAGE).map(k=>({n:TWSTAGE[k][0],ic:TWSTAGE[k][1],f:()=>order(twAct('perform',o,k,false,TWSTAGE[k][0]))})),ok:(p,o)=>p.age!=='child'||p.pers.outgoing>3,w:'Stand on a stage',wp:1000,wf:{popularity:6,pleasure:1,growup:2},t:p=>p.pers.outgoing*.7-2.4,r:{fun:.5,social:.6},b:['🎭','😅','✨'],
  tick:(p,o,dt,t,s)=>{learn(p,TWSTAGE[s.v][2],dt,1.2);if(s.v==='song'&&chance(dt))snd('piano',p,p.skills.creativity);if(s.v==='magic'&&chance(dt*.3))twPuff(p,['#c79aff','#ffe28a'],12,1.4);if(chance(dt*.1)){const q=pick(twNear(p,10));if(q)bubble(q,pick(['👀','🤔','🙂']));}},
  end:function*(p,o,s,A){
    const l=twRoll(p,TWSTAGE[s.v][2],3.5),W=twNear(p,11),con=o._con&&G.t<o._con;for(const q of W){if(!q._on&&(!q._cur||q._cur.a.auto)){stopAll(q);enqueue(q,{n:'Applaud',ic:'👏',auto:true,gen:function*(a){a.face=angTo(a,p.x,p.z);yield*wait(a,5,{pose:['idle','listen','clap','cheer'][l]});}});}bubble(q,['🍅','🙂','👏','🌹'][l]);if(l>1)changeRel(q,p,2+l,1);}
    if(l===3)twPuff(p,['#d9364f','#ff8fa8','#4c8a4a'],30,1.9);else if(!l)twPuff(p,['#c0392b','#e8604c'],12,1.3);snd(l>1?'cheer':l?'grade':'sad');yield*wait(p,5,{pose:l?'bow':'tired'});s.g=l?1:0;s.m=l>1?'Stood on the stage of The Moth & Candle, to applause':'Stood on a stage. Knows now how long two minutes are';if(l===3)bump(p,'stage');
    const v=p.hh&&l>1?(con?60:8)*l+irnd(0,10):0;if(v)pay(v);twTell(p,'perform',l,{$:money(v||0)},'🎭',A);p.aspS=clamp(p.aspS +[-6,2,8,16][l]);
  },
});
twA('audition','Ask who is on next','🎟️',{fun:6},3,'talk',{hh:1,ok:(p,o)=>!L.objs.some(o=>o._con>G.t),end:function*(p,o,s,A){const st=L.objs.find(o=>o.type==='stagelip');if(!st)return;st._con=G.t+150;note(twSay('audition-1',{p:p.first}),'🎟️',p);for(const q of present().filter(q=>!q.hh&&!q.svc&&big(q)).sort((a,b)=>b.pers.outgoing-a.pers.outgoing).slice(0,2)){stopAll(q);enqueue(q,twAct('perform',st,null,true));}}});

/* ---------- Heron Lake and other water ---------- */
/** where the open water begins at this place, or nothing */
const twShore=()=>({lake:4.2,bay:4.2})[G.out?.pl],twBoatAt=(p,o,s)=>{if(o._m){o._m.position.set(p.x,.0+Math.sin(G.t*.9)*.025,p.z);o._m.rotation.y=p.face-Math.PI / 2;}};
twA('row','Take the rowing boat','🛶',{fun:44,social:14},.1,'idle',{
  w:'Row a boat out onto the water',wp:800,wf:{romance:4,pleasure:3,family:2,growup:2},ok:(p,o)=>!isWinter()&&twShore()&&(o._rw===p.id||byId(o._rw)?._cur?.a.key!=='row'),pre:function*(p,o){o._rw=p.id;},t:p=>2.4+p.pers.active*.2 +(twLove(p)?2:0),
  end:function*(p,o,s,A){
    let q=twLove(p)||twWith(p).filter(q=>!q._hold&&!q._busySoc&&!little(q)).sort((a,b)=>rel(p,b).d-rel(p,a).d)[0];const[bx,bz]=center(o),go=[];for(let i=1;i<=14;i++){const a=i / 14*Math.PI*2;go.push([bx+Math.sin(a)*7.5+Math.sin(a*2)*2,.12,Math.min(bz,1)- 8+Math.cos(a)*7.4,4.2]);}
    if(q){stopAll(q);enqueue(q,{n:'In the boat',ic:'🛶',auto:false,gen:function*(a){if(!(yield*goto(a,cellsAround(o))))return;const ex=cellOf(a);let w=0;try{while(w<90&&!p.away&&p._cur?.a.key==='row'){const dt=yield;w +=dt;if(!p._tw){if(s.out)break;continue;}a._on=a._on||{o:{},si:[],exit:ex};a._tw=1;const f=p.face;a.x=p.x+Math.sin(f)*.72;a.z=p.z+Math.cos(f)*.72;a._y=p._y;a.face=f+Math.PI;if(a._pose!=='sittalk')pose(a,'sittalk');twFun(a,'fun',.9*dt);twFun(a,'social',1.4*dt);}}finally{a._tw=0;a._on=null;a._y=0;a.x=ex[0]+ .5;a.z=ex[1]+ .5;}}});yield*wait(p,18,{pose:'wave',until:()=>q._cur?.a.n==='In the boat'&&dist(p,q)<3});if(q._cur?.a.n!=='In the boat'||dist(p,q)>=3){if(q._cur?.a.n==='In the boat'){finish(q,true);bubble(q,'🤷');}q=null;}}
    const x=o.x,sink=chance(.07 +(p.pers.playful>7?.06:0)- p.skills.body*.005);s.k=0;p._y=.12;
    yield*twPath(p,[[bx,.12,bz,.6],...(sink?go.slice(0,7):go),...(sink?[]:[[bx,.12,bz,4]])].map((c,i,l)=>[...c,i?Math.atan2(c[0]- l[i-1][0],c[2]- l[i-1][2]):0]),'rowing',{r:{fun:1,social:q?1.2:0,energy:-.1},tick:dt=>{twBoatAt(p,o,s);learn(p,'body',dt,.6);if(chance(dt*.5))burst(p.x,.08,p.z,3,['#d8f1fa'],{v:.5,up:.5,g:2,size:.05});if(q&&chance(dt*.1)){bubble(chance(.5)?p:q,pick(q&&canRomance(p,q)?['💘','🌅','🦢','😉']:['🦢','🐟','☁️','😄']));changeRel(p,q,1.5,.8);}}});
    s.out=1;if(o._m){o._m.position.set(bx,0,bz);o._m.rotation.y=o.r*Math.PI / 2;}if(sink){twSplash(p.x,p.z,40);snd('water',p);for(const a of[p,q])if(a){a._sw=0;twFun(a,'hygiene',25);twFun(a,'comfort',-40);twFun(a,'fun',10);}s.m=q?`Capsized with ${q.first}`:'Capsized with a rowing boat';s.g=0;}const l=sink?0:q&&canRomance(p,q)?3:q?2:1;twTell(p,'row',l,{q:q?.first||''},'🛶',{auto:A.auto&&!sink});if(q)changeRel(p,q,sink?3:7,sink?4:3);
  },
});
twA('lakeswim','Swim out to the buoy','🏊',{fun:40,hygiene:10},.1,'idle',{sw:1,ok:()=>!isWinter()&&twShore(),t:p=>1.6+p.pers.active*.4,end:function*(p,o,s,A){p._sw=G.t+40;const z0=twShore(),x=p.x,l=[[x,0,z0-.3,1.5,Math.PI],[x,-.75,z0-1.6,2,Math.PI],[x+1,-.72,z0-7,8,Math.PI],[x+3.4,-.72,z0-8.4,4,Math.PI / 2],[x+3,-.72,z0-3,8,0],[x,-.7,z0-1.4,5,-1],[x,0,z0,1.5,0]];yield*twPath(p,l,'breast',{r:{fun:1.1,hygiene:.6,energy:-.25},tick:dt=>{if(p._r)p._r.phase +=dt*6;learn(p,'body',dt,1.3);if(chance(dt*1.5))twSplash(p.x,p.z,2);if(chance(dt*.08))bubble(p,pick(['🌊','🐟','🦢','🥶']));}});yield*wait(p,4,{pose:'towel'});twTell(p,'lakeswim',irnd(1,2),{},'🏊',A);}});
twA('iceout','Slide about on the ice','⛸️',{fun:44},.1,'idle',{ok:()=>isWinter()&&twShore(),t:p=>2.5+playful(p)+(kid(p)?2:0),end:function*(p,o,s,A){const z0=twShore(),l=[[p.x,0,z0-1,1.5,Math.PI]];let a=Math.PI;for(let i=0;i<9;i++){a +=rnd(.6,1.2);l.push([clamp(p.x+Math.sin(a)*4,3,23),0,z0-6+Math.cos(a)*3.5,3.4,a]);}l.push([p.x,0,z0+.2,3,0]);for(let i=1;i<l.length;i++)l[i][4]=Math.atan2(l[i][0]- l[i-1][0],l[i][2]- l[i-1][2]);yield*twPath(p,l,p.skills.body>3?'skate':'wobble',{r:{fun:1.4,energy:-.2},tick:dt=>{if(p._r)p._r.phase +=dt*5;learn(p,'body',dt,1.2);}});twTell(p,'iceout',p.skills.body>3?2:irnd(0,1),{},'⛸️',A);}});
twA('skim','Skim stones','🪨',{fun:26},18,'toss2',{r:{fun:1.1},t:p=>2.4+playful(p),pre:function*(p){const z=twShore()??4;p.face=Math.PI;},tick:(p,o,dt,t,s)=>{p.face=Math.PI;if(chance(dt*.22)){const n=1+Math.floor(rnd(2)+ p.skills.body*.5+p.skills.logic*.25);s.best=Math.max(s.best||0,n);for(let i=0;i<n;i++)setTimeout(()=>{if(G?.out)burst(p.x+rnd(-.3,.3),.06,p.z-3-i*1.7,6,['#d8f1fa','#ffffff'],{v:.5,up:.9,g:4,size:.05,life:.5});},250+i*170);}},end:function*(p,o,s,A){const n=s.best||0,R=twAll('skim',{n:5,q:'the heron'});if(p.hh&&n>R.n){R.n=n;R.q=p.first;note(twSay('skim-3',{p:p.first,n}),'🪨',p);s.m=`Skimmed a stone ${n} times`;twReact(p,'cheer','👏');}else twTell(p,'skim',n>2?2:n?1:0,{n,r:R.q,m:R.n},'🪨',A);}});
twA('roast','Hold something into the fire','🔥',{fun:24,hunger:24},16,'crouchfire',{r:{hunger:1.5,fun:1,comfort:.4},prop:'stickm',t:p=>(hourDark()?4.5:1.8)+(kid(p)?1.5:0),b:['🍡','🔥','😋'],end:function*(p,o,s,A){const l=irnd(0,2);if(!l)twPuff(p,['#333333','#666666'],10,1,{g:-.3});twTell(p,'roast',l,{},'🔥',A);}});
twA('twtales','Tell a story by the fire','👻',{fun:20,social:28},26,'speech',{ok:(p,o)=>twNear(p,14).length>0,r:{fun:.7,social:1.2},sk:'charisma',rate:1.2,b:['👻','🦉','🌙','🐺'],t:p=>hourDark()?2.5+p.pers.outgoing*.35:0,w:'Tell a story by a campfire',wf:{popularity:4,family:3,growup:2},pre:function*(p,o){const W=twNear(p,13,q=>!q._hold&&!q._busySoc&&(q.hh?!q._cur||q._cur.a.auto:1)).slice(0,5);for(const q of W){stopAll(q);enqueue(q,{n:'Listen to the story',ic:'👂',auto:true,gen:function*(a){const s=L.objs.filter(x=>x.type==='logseat').sort((x,y)=>way(a,x)- way(a,y)).find(x=>freeSlot(a,x)>=0),ok=s&&(yield*use(a,s));if(!ok&&!(yield*goto(a,cellsAround(o),0,1)))return;if(!ok)a.face=angTo(a,...center(o));yield*wait(a,34,{pose:ok?'sit':'listen',r:{fun:.8,social:1,comfort:ok?.5:0},tick:dt=>{if(chance(dt*.06))bubble(a,pick(['😱','👀','😮','🫣']));},until:()=>p.away||p._cur?.a.key!=='twtales'});}});}yield*wait(p,6,{pose:'idle'});},end:function*(p,o,s,A){const l=twRoll(p,'charisma',3),W=twNear(p,5);for(const q of W){bubble(q,['🥱','🙂','😱','😱'][l]);changeRel(q,p,1+l*1.5,1);if(l===3&&kid(q))twFun(q,'energy',8);}if(l>2)twReact(p,'cry','😱',5,3);twTell(p,'tales',l,{q:W[0]?.first||''},'👻',A);}});
twA('castle','Build a sandcastle','🏰',{fun:34},40,'tend',{ok:()=>!isWinter(),r:{fun:1.1,hygiene:-.4},sk:'creativity',rate:1.2,b:['🏰','🐚','⛱️'],t:p=>kid(p)?7:1.6+playful(p)*.6,tick:(p,o,dt)=>{o.k=Math.min(100,(o.k||0)+ dt*(.6+p.skills.creativity*.06));},end:function*(p,o,s,A){const l=o.k>=100?3:o.k>50?2:1;twTell(p,'castle',l,{},'🏰',A);if(l===3){twReact(p,'cheer','🏰');s.m='Built a castle of sand with four towers';}}});
twA('sunbathe','Lie in the sun','😎',{comfort:34,energy:10},60,'sunny',{sw:1,ok:()=>!isWinter()&&!hourDark(),r:{comfort:1.4,fun:.5,energy:.12},b:['😎','☀️','😌'],t:p=>2 +(p.asp==='pleasure'?2:0)+(5-p.pers.active)*.25,pre:function*(p,o){const[x,z]=center(o);lieAt(p,x,z+.1,.06,(o.r+2)*Math.PI / 2);},end:function*(p,o,s,A){const l=G.t-s.t>50&&hour()>10.5&&hour()<16&&chance(.4)?0:1;if(!l){p._red=G.t+300;twFun(p,'comfort',-20);}twTell(p,'sunbathe',l,{},l?'😎':'🦞',A);}});
twA('sunsit','Watch the sea together','🌅',{comfort:20,social:24},35,'sittalk',{ok:p=>!isWinter(),r:{comfort:.9,fun:.6,social:.7},b:['🌅','⛵','🐚'],t:p=>hour()>18&&hour()<21?6:2,end:function*(p,o,s,A){const q=present().find(q=>q!==p&&q._on?.o===o);if(q)changeRel(p,q,5,3);twTell(p,'sunsit',q&&kid(q)===kid(p)?2:1,{q:q?.first||''},'🌅',A);}});
twA('crabs','Look for crabs','🦀',{fun:34},22,'tend',{ok:()=>!isWinter(),r:{fun:1.2},sk:'logic',rate:.8,b:['🦀','🐚','🔍'],t:p=>kid(p)?6:2,end:function*(p,o,s,A){const l=irnd(0,2);if(!l){bubble(p,'😖');snd('no',p);}else if(l===2&&p.hh){G.tw.shells=(G.tw.shells||0)+ 1;}twTell(p,'crabs',l,{},'🦀',A);}});

/* ---------- Lamplight Fair ---------- */
twA('wheel2','Ride the big wheel','🎡',{fun:56,social:10},.1,'idle',{
  $:6,w:'Ride the big wheel',wp:800,wf:{romance:3,pleasure:3,growup:4,family:2},t:p=>4+brave(p)*.5,
  end:function*(p,o,s,A){
    const[cx,cz]=center(o),f=o.r*Math.PI / 2,seats=o._seat||(o._seat=[]);let g=-1,w=0;const low=i=>Math.sin(i / 8*Math.PI*2+twAng(o))<-.93,side=i=>{const q=byId(seats[i]?.[0]),r=byId(seats[i]?.[1]);return!q||q.away||q._wh!==i?0:!r||r.away||r._wh!==i?1:2;},P2=twWith(p).find(q=>q._wh!=null&&side(q._wh)<2);
    while(g<0&&w<40){w +=yield;for(let i=0;i<8;i++)if(low(i)&&(side(i)===0||P2&&P2._wh===i&&side(i)<2)){g=i;break;}}if(g<0)return;
    const n=side(g);(seats[g]=seats[g]||[])[n]=p.id;p._wh=g;const ex=cellOf(p);p._on={o:{},si:[],exit:ex};p._tw=1;pose(p,'sit');let t=0;try{while(t<38||!low(g)&&t<60){const dt=yield;t +=dt;const a=g / 8*Math.PI*2+twAng(o),lx=Math.cos(a)*3 +(n?.2:-.2);[p.x,p.z]=[cx+Math.cos(f)*lx,cz-Math.sin(f)*lx];p._y=3.95+Math.sin(a)*3-.82;p.face=f;twFun(p,'fun',1.5*dt);if(chance(dt*.1))bubble(p,pick(Math.sin(a)>.5?(p.pers.active<3?['😱','🙈']:['🌃','✨','😍','🏠']):['🎡','😄']));const q=byId(seats[g]?.[1-n]);if(q&&q._wh===g){twFun(p,'social',dt);if(chance(dt*.1))changeRel(p,q,2,1);}if(p._pose!=='sit'&&p._pose!=='sittalk')pose(p,'sit');}}finally{p._wh=null;p._tw=0;p._on=null;p._y=0;p.x=ex[0]+ .5;p.z=ex[1]+ .5;}
    const q=byId(seats[g]?.[1-n]),l=p.pers.active<3&&chance(.6)?0:q&&!q.away&&dist(p,q)<4?2:1;if(l===2&&canRomance(p,q)&&hourDark())hearts(p,q);twTell(p,'wheel2',l,{q:q?.first||''},'🎡',A);
  },
});
twA('merrygo','Ride the roundabout','🎠',{fun:50},.1,'idle',{$:4,t:p=>kid(p)?7.5:1.8+playful(p)*.7,end:function*(p,o,s,A){const[cx,cz]=center(o),S1=o._ho||(o._ho={});let h=[0,1,2,3,4,5].find(i=>{const q=byId(S1[i]);return!q||q.away||q._wh!=='m' + i;});if(h==null){yield*wait(p,12,{pose:'wave'});return;}S1[h]=p.id;p._wh='m' + h;const ex=cellOf(p);p._on={o:{},si:[],exit:ex};p._tw=1;pose(p,'ride');let t=0;try{while(t<26){const dt=yield;t +=dt;const a=h / 6*Math.PI*2+twAng(o);p.x=cx+Math.cos(a)*1.38;p.z=cz-Math.sin(a)*1.38;p._y=.86+Math.sin(G.t*1.7+h)*.1;p.face=a+Math.PI;twFun(p,'fun',(kid(p)?2.2:1.3)*dt);if(chance(dt*.1))bubble(p,pick(['🎠','😄','🐴','🎶']));}}finally{p._wh=null;p._tw=0;p._on=null;p._y=0;p.x=ex[0]+ .5;p.z=ex[1]+ .5;}twTell(p,'merrygo',kid(p)?2:irnd(0,1),{},'🎠',A);}});
twA('twtoss','Throw rings','🎯',{fun:34},10,'toss2',{$:4,w:'Win a teddy at the fair',wp:900,wf:{pleasure:3,growup:5,romance:2},r:{fun:1},b:['🎯','😤','🤞'],t:p=>3+playful(p),tick:(p,o,dt)=>{if(chance(dt*.3))snd('ping',p);},end:function*(p,o,s,A){const n=p.tosses=(p.tosses||0)+ 1,win=chance(.12+p.skills.body*.02+p.skills.logic*.02+Math.min(.25,n*.02));if(win){p.tosses=0;twPuff(p,['#ffd98a','#e8604c','#8fc9bd'],24,1.7);snd('fanfare');yield*wait(p,4,{pose:'cheer',prop:'toy'});if(p.hh){twGift(p,'teddy');s.m=`Won a teddy at the fair, on try number ${n}`;}}twTell(p,'toss',win?2:irnd(0,1),{n},win?'🧸':'🎯',A);}});
twA('strike','Hit the high striker','🔨',{fun:26},7,'hammer',{$:3,prop:'mallet',ok:old1,r:{fun:1.2,energy:-.4},sk:'body',rate:2,b:['💪','🔨'],t:p=>1.4+brave(p),end:function*(p,o,s,A){const l=twRoll(p,'body',4);o._hit=[performance.now(),[.35,.55,.8,1][l]];snd('thud',p);yield*wait(p,2,{pose:l>1?'cheer':'idle'});if(l===3){snd('bell',p);const[x,z]=center(o);burst(x,3.1,z,30,['#ffd98a','#ffffff'],{glow:2,v:1.4});twReact(p,'cheer','💪',7);if(p.hh){twGift(p,'teddy');s.m='Rang the bell of the high striker';}p.aspS=clamp(p.aspS+6);}twTell(p,'strike',l,{},'🔨',A);}});
twA('fortune','Have your fortune told','🔮',{fun:24},14,'think2',{$:12,r:{fun:1,social:.8},b:['🔮','🌙','😳'],t:p=>2 +(p.int?.includes('ghosts')?2:0)+(p.asp==='romance'?1:0),ok:p=>p.fort!==day(),end:function*(p,o,s,A){p.fort=day();const q=pick(others(p,q=>!kin(p,q))),i=irnd(1,4);twPuff(p,['#c79aff','#9fd8ff'],18,1.2);const t=twTell(p,'fortune',i,{q:q?.first||''},'🔮',A);if(!p.hh)return;if(i===1)p.needs.fun=clamp(p.needs.fun+20);else if(i===2&&q){p._omen=q.id;changeRel(p,q,4,2);}else if(i===3){p.luck=G.t+1440;}else twFun(p,'energy',-8);s.m=t;}});
/** something won or found that waits in the bag; at home it becomes a thing or a present */
function twGift(p,k){(p.bag||(p.bag=[])).push(k);if(p.bag.length>9)p.bag.shift();ui('panel');}

/* ---------- Cabbage Row ---------- */
const twPump=()=>twAll('plot',{w:3,fed:-9});
twA('pumpfeed','Feed the pumpkin','🎃',{fun:12},14,'pour',{hh:1,prop:'can',r:{fun:.8},sk:'cleaning',rate:.6,ok:()=>twPump().fed!==day(),t:p=>6,w:'Grow a giant pumpkin',wf:{family:3,growup:2,fortune:1},end:function*(p,o,s,A){const P=twPump(),g=1.6+rnd(1.5)+ p.skills.logic*.12 +(P.dung?3:0);P.dung=0;P.fed=day();P.w=Math.min(90,P.w+g);o._pk=0;twTell(p,'pumpfeed',P.w>40?3:P.w>15?2:1,{n:Math.round(P.w*2) / 2},'🎃',A);}});
twA('pumpweigh','Enter the weighing','⚖️',{fun:16,social:10},12,'talk',{hh:1,ok:()=>weekday()===6&&twPump().w>8&&twPump().con!==day(),r:{social:1},end:function*(p,o,s,A){const P=twPump(),R=12+twHash(day(),'pump')%34;P.con=day();const win=P.w>R;twReact(p,win?'cheer':'listen',win?'🏆':'🎃',12);if(win){pay(250);twGift(p,'cup');s.m='Won the pumpkin weighing of Cabbage Row';snd('fanfare');news(`${full(p)} has the heaviest pumpkin of Cabbage Row`,'🎃');ev(p,'earn');P.w=3;}note(twSay('pumpweigh-' +(win?2:0),{p:p.first,n:Math.round(P.w*2) / 2,m:R,q:pick(towns())?.last||'Pepperkorn'}),'⚖️',p);}});
twA('shed','Potter about in the shed','🛠️',{comfort:14,fun:16,energy:6},45,'cook',{r:{comfort:.8,fun:.7,energy:.15,social:-.05},sk:'mechanical',rate:.8,b:['🔧','🪴','🤫','💤'],ok:old1,t:p=>1.5 +(10-p.pers.outgoing)*.35 +(p.age==='elder'?1.5:0),pre:function*(p){p._hidden=true;},end:function*(p,o,s,A){p._hidden=false;twTell(p,'shed',irnd(1,3),{},'🛠️',A);}});
twA('twhoney','Look after the bees','🐝',{fun:16},18,'cook',{ok:old1,r:{fun:.8},sk:'cleaning',rate:.8,b:['🐝','🍯','😬'],t:p=>1.6 +(p.int?.includes('pets')||p.int?.includes('garden')?2.5:0),tick:(p,o,dt)=>{if(chance(dt*2)){const[x,z]=center(o);burst(x+rnd(-.5,.5),rnd(.6,1.5),z+rnd(-.5,.5),1,['#f2b84b','#2c2e35'],{v:.9,up:.2,g:0,size:.035,life:1.2});}},end:function*(p,o,s,A){const st=chance(.16-p.skills.cleaning*.01);if(st){bubble(p,'😖');yield*wait(p,4,{pose:'flail'});twFun(p,'comfort',-25);}else if(p.hh&&G.tw.hon!==day()){G.tw.hon=day();if(!workSell('honey',30,p))twGift(p,'honey');}twTell(p,'honey',st?0:1,{},'🐝',A);}});
twA('crow','Dress the scarecrow','👒',{fun:22},14,'cook',{r:{fun:1.1},sk:'creativity',rate:1,b:['👒','🐦','🤔'],t:p=>1.2+playful(p),end:function*(p,o,s,A){const q=pick(present().filter(q=>q!==p&&big(q)));if(o._m&&chance(.6)){o.c=1 -(o.c||0);meshObj(o);}twTell(p,'crow',q?2:1,{q:q?.first||''},'👒',A);if(q&&chance(.5))bubble(q,'🤨');}});
twA('heap','Turn the compost','🍂',{fun:6},16,'sweep',{prop:'fork',ok:old1,r:{fun:.4,hygiene:-.8},sk:'body',rate:1,t:p=>p.pers.neat>6?2.5:.8,end:function*(p,o,s,A){if(p.hh)twPump().dung=1;twTell(p,'heap',irnd(1,2),{},'🍂',A);}});

/* ---------- Museum of Small Wonders ---------- */
twA('twgaze','Look at it properly','🧐',{fun:22},20,'think2',{r:{fun:.7},sk:'logic',rate:1.4,b:['🧐','🦴','❓','💡'],t:p=>2.2 +(p.asp==='knowledge'?2.5:0)+(p.pers.active<5?1:0),end:function*(p,o,s,A){twTell(p,'gaze',{dino:1,mummybox:2,relic:3 +(o.c||0)}[o.type]||1,{},'🏛️',A);}});
twA('touch','Touch it','🚨',{fun:12},4,'reachout',{r:{fun:2},t:p=>p.pers.playful>7&&kid(p)?2.5:p.pers.playful>8?1:-9,end:function*(p,o,s,A){const l=chance(.55-p.skills.body*.02)?0:1;if(!l){snd('alarm');bubble(p,'😱');twReact(p,'idle','🚨',14);const g=present().find(q=>q.svc==='twguard');if(g){stopAll(g);enqueue(g,{n:'Rush over',ic:'🚨',auto:true,gen:function*(a){a._rush=1;yield*goto(a,around(p),1);a.face=angTo(a,p.x,p.z);yield*wait(a,6,{pose:'argue'});}});}yield*wait(p,9,{pose:'cry'});if(p.hh){pay(-15);s.g=0;s.m='Set off the alarm in the museum';}}else if(o.type==='relic'){twFun(p,'fun',14);}twTell(p,'touch',l,{},l?'🤫':'🚨',A);}});
twA('hidein','Hide until the museum closes','🌙',{fun:20},6,'sneakdown',{hh:1,w:'Spend a night in the museum',wp:1400,wf:{growup:5,knowledge:3,pleasure:2},ok:p=>!twS().night&&hour()>15&&hour()<19.5&&!fam().some(q=>!q.away&&little(q))&&!G.out.hol,end:function*(p,o,s,A){twS().night={by:p.id,seen:0,d:day()};note(twSay('hidein-1',{p:p.first}),'🌙',p);}});
twA('guide','Take the guided tour','🗣️',{fun:20,social:14},3,'listen',{$:6,ok:()=>present().some(q=>q.svc==='twguide'&&!q._cur),t:p=>p.asp==='knowledge'?4:1.6,end:function*(p,o,s,A){const g=present().find(q=>q.svc==='twguide');if(!g)return;const E=L.objs.filter(x=>['dino','mummybox','relic'].includes(x.type)).sort((a,b)=>twHash(day(),a.id)- twHash(day(),b.id)).slice(0,4),F=twWith(p).filter(q=>q.hh&&(!q._cur||q._cur.a.auto)).slice(0,3);for(const x of E){stopAll(g);enqueue(g,{n:'Explain it',ic:'🗣️',auto:true,gen:function*(a){yield*goto(a,cellsAround(x));a.face=angTo(a,p.x,p.z);yield*wait(a,16,{pose:'speech',tick:dt=>{if(chance(dt*.2))bubble(a,pick(['🦴','👑','📜','❗']));}});}});for(const q of F)if(!q._cur)enqueue(q,{n:'Follow the tour',ic:'🗣️',auto:true,gen:function*(a){yield*goto(a,cellsAround(x),0,1);a.face=angTo(a,...center(x));yield*wait(a,12,{pose:'listen',skill:'logic',rate:1.6,r:{fun:.5}});}});if(!(yield*goto(p,cellsAround(x),0,1)))continue;p.face=angTo(p,...center(x));yield*wait(p,14,{pose:'listen',skill:'logic',rate:2,r:{fun:.6,social:.5}});}twTell(p,'guide',irnd(1,2),{},'🗣️',A);}});

/* ---------- Marrow Junction ---------- */
const TWLOCO=['The Green Aunt','Copper Kate','Number Nine','The Late Baron','Whistling Otto','The Night Kettle','Little Thunder','The Yellow Pear'],twTrainNow=()=>Math.floor(G.t / 30),twLoco=()=>twHash(twTrainNow(),'loco')%20>17?7:twHash(twTrainNow(),'l2')%7;
twA('spot','Watch the trains','🚂',{fun:28,comfort:4},34,'spotting',{r:{fun:.9},sk:'mechanical',rate:.8,b:['🚂','⏱️','📒'],t:p=>2.4 +(p.int?.includes('travel')?2:0)+(kid(p)?1.5:0)+(10-p.pers.outgoing)*.12,pre:function*(p){p.face=Math.PI;},tick:p=>{p.face=Math.PI;},end:function*(p,o,s,A){if(!p.hh)return;const l=twAll('loco',[]),i=twLoco(),n=!l.includes(i);if(n)l.push(i);if(l.length===8&&n){s.m='Has seen every engine of the Branch Line';pay(200);snd('fanfare');note(twSay('spot-3',{p:p.first}),'🚂',p);}else twTell(p,'spot',n?2:1,{t:TWLOCO[i],n:l.length},'🚂',n&&l.length>5?{}:A);}});
twA('farewell','Wave at a departing train','👋',{fun:8,social:12},7,'wave',{r:{social:1.6,fun:.8},b:['👋','🥲','🚂'],t:p=>1.6+p.pers.nice*.1,pre:function*(p){p.face=Math.PI;},end:function*(p,o,s,A){twTell(p,'farewell',irnd(1,2),{},'👋',A);}});
twA('suitcase','Buy a lost suitcase, unopened','🧳',{fun:26},8,'tend',{$:35,hh:1,w:'Open somebody else’s suitcase',wf:{fortune:4,pleasure:2,knowledge:1},ok:()=>(twAll('case',{d:-1,n:0}).d!==day()||G.tw.case.n<3),t:p=>G.money>600?1.4+playful(p)*.6:-9,end:function*(p,o,s,A){const c=twAll('case',{d:-1,n:0});if(c.d!==day()){c.d=day();c.n=0;}c.n++;const x=rnd(),l=x<.3?0:x<.62?1:x<.86?2:x<.97?3:4;snd('want');twPuff(p,['#c98f55','#f3efe6'],16,.8);if(l===1){const v=irnd(3,9)*10;pay(v);s.$=v;}if(l===2)twGift(p,pick(['scarf','record','spoon','book','teddy']));if(l===3)twFind(p,0);if(l===4){pay(400);s.m='Found four hundred dollars in a stranger’s suitcase';}twTell(p,'suitcase',l,{$:money(s.$||400)},'🧳',{auto:A.auto&&l<3});A.save=['done'];p.tkt=null;yield*wait(p,4,{pose:l>1?'cheer':'idle'});}});
twA('strip','Sit in the photo booth','📸',{fun:24},9,'sit',{$:4,r:{fun:1.6},b:['📸','😝','😐','😎'],t:p=>2+playful(p),tick:(p,o,dt,t,s)=>{const n=Math.floor(t / 2);if(n!==s.n){s.n=n;const[x,z]=center(o);burst(x-.4,1.3,z+.3,6,['#ffffff'],{glow:4,v:.3,size:.16,life:.25});snd('ping',p);pose(p,pick(['sit','sittalk','siteat','think']));}},end:function*(p,o,s,A){const q=pick(twWith(p).filter(q=>dist(p,q)<7));if(q)changeRel(p,q,3,2);twTell(p,'strip',q?2:1,{q:q?.first||''},'📸',A);if(p.hh&&!A.auto)moment('📸',q?`${p.first} and ${q.first} in the photo booth`:`${p.first} in the photo booth`,[p,q],2);}});
ACTS.holiday={n:'Plan a holiday',ic:'🧳',ok:p=>p.hh&&grown(p)&&!G.out?.hol,gen:function*(p,o){if(!(yield*use(p,o)))return;yield*wait(p,3,{pose:'talk'});openHoliday(p);}};

/* ---------- something new for the six old places ---------- */
twA('twkite','Fly a kite','🪁',{fun:44},45,'kitefly',{prop:'spool',ok:()=>!hourDark(),w:'Fly a kite in the park',wf:{growup:5,family:3,pleasure:2},r:{fun:1.2,energy:-.05},sk:'body',rate:.6,b:['🪁','☁️','😄'],t:p=>(kid(p)?5.5:1.8)+ p.pers.active*.15,pre:function*(p,o){const c=[];for(let x=4;x<22;x++)for(let z=8;z<18;z++)if(walkable(x,z)&&!roomAt(x,z)&&!L.objs.some(o=>['tree','pine'].includes(o.type)&&Math.hypot(o.x-x,o.z-z)<3))c.push([x,z]);if(c.length)yield*goto(p,[pick(c)]);p.face=Math.PI+rnd(-.6,.6);p._tkite=1+twHash(p.id)%3;},until:p=>!p._tkite,tick:(p,o,dt,t,s)=>{if(!s.x&&t>20&&chance(dt*.006)){s.x=1;p._tkite=0;}},end:function*(p,o,s,A){p._tkite=0;const l=s.x?0:irnd(1,2);if(!l){bubble(p,'😢');yield*wait(p,3,{pose:'wave'});}twTell(p,'kite',l,{},'🪁',A);}});
const TWNOTES=[['cat','🐈','logic',40],['shelf','🔧','mechanical',60],['choir','🎵','creativity',35],['speech','📜','charisma',70],['window','🧽','cleaning',45],['piano','💪','body',65],['soup','🍲','cooking',50]];
twA('notices','Read the notice board','📌',{fun:12},9,'think2',{r:{fun:1},b:['📌','👀','🤔'],t:p=>1.6,end:function*(p,o,s,A){if(!p.hh)return;const s2=twAll('odd',{d:-1});if(s2.d===day()||!old1(p)||A.auto&&G.money>3000){twTell(p,'notices',1,{},'📌',A);return;}const J=TWNOTES[twHash(day(),'note')%TWNOTES.length];if(!A.auto){let a=null;twJob(p,J,v=>a=v);yield*wait(p,60,{pose:'think2',until:()=>a!==null||!modal});if(!a)return;}s2.d=day();const l=twRoll(p,J[2],3),v=Math.round(J[3]*[.2,.8,1,1.5][l]);yield*wait(p,35,{pose:{cat:'crouch',shelf:'scrub',choir:'sing',speech:'speech',window:'scrub',piano:'scrub',soup:'cook'}[J[0]],skill:J[2],rate:1.6,tick:dt=>{if(chance(dt*.1))bubble(p,J[1]);}});if(v)pay(v);note(twSay('job-' + J[0]+(l?'-1':'-0'),{p:p.first,$:money(v)}),J[1],p,!l);}});
twA('signing','Meet the author','✒️',{fun:24,social:14},12,'talk',{$:12,ok:()=>present().some(q=>q.svc==='twauthor')||twDay('library')?.k==='author',r:{fun:.9,social:1.2},sk:'creativity',rate:1.5,b:['✒️','📖','😳'],t:p=>2 +(p.int?.includes('books')?3:0),end:function*(p,o,s,A){if(p.hh)twGift(p,'book');twTell(p,'signing',p.st?.novels?3:irnd(1,2),{},'✒️',A);}});
twA('reading','Read from your own book','📖',{fun:10,social:20},28,'read',{hh:1,prop:'book',ok:p=>old1(p)&&p.skills.creativity>=4&&twAll('read',{})[p.id]!==day(),r:{social:1,fun:.5},sk:'charisma',rate:1.3,t:p=>p.skills.creativity*.3,end:function*(p,o,s,A){G.tw.read[p.id]=day();const l=twRoll(p,'creativity',5),v=l*18+irnd(0,12);twReact(p,l>1?'clap':'listen',l>1?'👏':'🥱',9);if(l)pay(v);s.m='Read aloud in the library, from a book of their own';twTell(p,'reading',l?2:0,{$:money(v)},'📖',A);}});
twA('knead','Have a massage','💆',{comfort:50},30,'sunny',{$:25,sw:1,ok:old1,r:{comfort:2.4,energy:.2,fun:.3},b:['😌','💆','🙂'],t:p=>1.8 +(p.asp==='pleasure'?2.5:0)+(p.age==='elder'?1:0),pre:function*(p,o){const[x,z]=center(o);lieAt(p,x,z,.73,(o.r+2)*Math.PI / 2);},end:function*(p,o,s,A){twTell(p,'knead',irnd(1,2),{},'💆',A);}});
twA('karaoke','Sing for everybody','🎤',{fun:34,social:20},20,'sing',{r:{fun:1.1,social:.9},sk:'creativity',rate:.9,b:['🎤','🎶','😆'],t:p=>p.pers.outgoing*.6-1,w:'Sing in front of strangers',wf:{popularity:5,pleasure:3},tick:(p,o,dt)=>{if(chance(dt*1.6))snd('piano',p,p.skills.creativity);if(chance(dt*.12)){const q=pick(twNear(p,9));if(q){bubble(q,'🎶');if(!q._on&&!q._cur&&!q._hold)enqueue(q,{n:'Dance along',ic:'💃',auto:true,gen:function*(a){yield*wait(a,9,{pose:'dance',r:{fun:1.5}});}});}}},end:function*(p,o,s,A){const l=twRoll(p,'creativity',3);twReact(p,['idle','laugh','clap','cheer'][l],['🙉','😆','👏','🌟'][l],11);for(const q of twNear(p,11))if(l>1)changeRel(q,p,2,1);twTell(p,'karaoke',l,{},'🎤',A);if(l===3)s.m='Sang so well that somebody dropped a tray';}});

/* ---------- presents, second-hand things, haggling ---------- */
const TWGIFTS={ // name, icon, price, whom it suits: interests, tastes
  scarf:['a scarf','🧣',18,'weather,sport','co,gr'],record:['a record','💿',22,'music,films','se,mo'],spoon:['a very small spoon','🥄',9,'food,cash','el,mi'],book:['a signed book','📕',16,'books,ghosts','el,co'],plantlet:['a cutting in a jar','🌱',8,'garden,health','wo,co'],tin:['a tin aeroplane','✈️',14,'travel,space,work','st,se'],choc:['chocolates','🍫',12,'food',''],honey:['a jar of honey','🍯',10,'food,garden,pets,health','co,wo'],teddy:['a teddy','🧸',0,'pets','co'],cup:['a pumpkin cup','🏆',0,'',''],shell:['a shell','🐚',0,'travel,weather','gr,wo'],cow:['a wooden cow','🐄',15,'pets,travel','wo,co'],tower:['a little tower','🗼',15,'travel,work','mo,st']};
const twGiftShop=pl=>({museum:['spoon','book','tin','scarf'],station:['choc','tin','scarf','book'],bay:['shell','scarf','choc'],alp:['cow','honey','scarf'],brell:['tower','record','choc'],market:['plantlet','choc','honey','record'],thread:['scarf','choc']})[pl]||['choc','scarf','book','tin'];
twA('twgifts','Buy a present','🎁',{fun:12},6,'think2',{hh:1,r:{fun:.8},b:['🎁','🤔'],t:p=>G.money>500&&(p.bag?.length||0)<2?1.2+p.pers.nice*.25:-9,to:(p,o)=>twGiftShop(G.out?.pl).filter(k=>TWGIFTS[k][2]<=G.money).map(k=>({n:`${up1(TWGIFTS[k][0])} (${money(TWGIFTS[k][2])})`,ic:TWGIFTS[k][1],f:()=>order(twAct('twgifts',o,k))})),end:function*(p,o,s,A){const k=s.v||pick(twGiftShop(G.out?.pl)),g=TWGIFTS[k];if(!g||G.money<g[2])return;p._bagP=1;const t=L.objs.find(o=>o.type==='till');if(t&&(yield*goto(p,cellsAround(t)))){p.face=angTo(p,...center(t));if(!(yield*twCash(p,g[2],'gift'))){p._bagP=0;return;}}else pay(-g[2]);p._bagP=0;twGift(p,k);if(!A.auto)note(twSay('gifts-1',{p:p.first,t:g[0]}),g[1],p);}});
const up1=s=>s[0].toUpperCase()+ s.slice(1);
/** 0 not theirs at all, 1 polite, 2 good, 3 exactly right */
function twGiftFit(q,k){const g=TWGIFTS[k],l=(g[3].split(',').filter(t=>q.int?.includes(t)).length?2:0)-(g[3].split(',').includes(q.ugh)?2:0),[a,b]=typeof homeTaste==='function'?homeTaste(q):[],s=g[4].split(',');return k==='teddy'?(kid(q)?3:q.pers.playful>5?2:1):k==='cup'?1:clamp(1+l +(s.includes(a)?1:0)-(s.includes(b)?1:0),0,3);}
const twGiveAct=(q,k,auto=false)=>({n:'Give a present',ic:'🎁',who:q.first,to:q.id,auto,key:'soc:present',save:['twgive',q.id,k],gen:function*(p){const i=(p.bag||[]).indexOf(k);if(i<0){bubble(p,'🤷');return;}yield*withPerson(p,q,function*(){const g=TWGIFTS[k],l=twGiftFit(q,k);pose(p,'carrygift','gift');bubble(p,'🎁');yield*wait(p,4);p.bag.splice(p.bag.indexOf(k),1);twHandProp(p,null);pose(p,'idle');reactPose(q,'cook');yield*wait(p,4);reactPose(q,['idle','talk','laugh','cheer'][l]);bubble(q,['😐','🙂','😊','😍'][l]);changeRel(q,p,[-3,5,10,17][l],[0,1,4,8][l]);changeRel(p,q,[0,2,4,6][l],[0,1,1,2][l]);if(l>1)twFun(q,'fun',14);const t=twSay('gift-' + l,{q:q.first,p:p.first,t:g[0]});if(!auto)note(t,g[1],q,!l);if(l===3||!l)for(const a of[p,q])if(a.hh)remember(a,'🎁',l?`The present was exactly right: ${g[0]}`:`The present was a mistake: ${g[0]}`,l?1:0);if(q.hh&&l>1&&['teddy','spoon','book'].includes(k)&&kid(q))q.toyG=k;yield*wait(p,3);});}});
/** paying at the till; now and then the purse is on the table at home */
function*twCash(p,v,why){
  yield*wait(p,3,{pose:'cook'});const s=twAll('purse',{n:0});if(p.hh&&v>8&&!p._cur?.a.auto&&G.t -(s.t??-1e4)>5760&&chance(.14)&&twMay()){s.t=G.t;let a=null;twPurse(p,v,why,x=>a=x);yield*wait(p,60,{pose:'search',until:()=>a!==null||!modal});if(a==='leave'||a===null)return false;if(a==='free'){snd('want');return true;}}pay(-v);snd('cash',p);return true;
}
/* second-hand things with a history; what is found stands at home when the family comes back */
const TWOLD=['gclock','cuckoo','rocker','globe','candelab','bust','corner','stool','tallvase','telescope','gramophone','elMirr','coPic','seLamp','washstd','vase','statue','aclock','coRug','grArm'];
const twOldNow=()=>{const l=TWOLD.filter(k=>OBJ[k]),h=twHash(day(),G.out?.pl,'old'),k=l[h%l.length];return{k,tale:1 +(h>>5)%8,v:Math.max(12,Math.round(OBJ[k].p*(.35 +(h>>9)%40 / 100) / 5)*5)};};
twA('rummage','Rummage among old things','🏺',{fun:24},16,'tend2',{r:{fun:.9},b:['🏺','🕰️','🤨','🔍'],t:p=>2.4 +(p.asp==='fortune'?1:0)+(p.age==='elder'?1:0),end:function*(p,o,s,A){if(!p.hh)return;const F=twOldNow(),sold=twAll('sold',{}),id=G.out.pl+day();if(sold[id]||G.money<F.v){twTell(p,'rummage',1,{},'🏺',A);return;}if(A.auto){if(G.money>2500&&chance(.18)){sold[id]=1;pay(-F.v);twFind(p,F.tale,F.k);}else twTell(p,'rummage',1,{},'🏺',A);return;}let a=null;twHaggle(p,F,v=>a=v);yield*wait(p,90,{pose:'talk',until:()=>a!==null||!modal});if(a>0){for(const k in sold)if(!k.endsWith(day()))delete sold[k];sold[id]=1;pay(-a);snd('cash');twFind(p,F.tale,F.k);learn(p,'charisma',12,1.5);s.m='Bought something old with a story';}}});
/** the thing comes home: it waits in G.tw.found and is unpacked in the living room */
function twFind(p,tale,k){k=k||pick(TWOLD.filter(k=>OBJ[k]));twAll('found',[]).push({k,tale:tale||irnd(1,8),by:p.first,d:day()+ 1});if(tale)note(twSay('found',{p:p.first,o:thing(k)}),'🏺',p);}

/* ---------- movements and things in the hand ---------- */
{
  HANDS.longhorn=HANDS.blow;
  const arms=(T,a,f,s=0)=>{T.armL[0]=T.armR[0]=a;T.foreL[0]=T.foreR[0]=f;T.armL[2]=s;T.armR[2]=-s;};
  Object.assign(POSE,{
    longhorn(T,t,r){POSE.blow(T,t,r);},
    think2(T,t,r){POSE.idle(T,t,r);T.armR[0]=-.55;T.foreR[0]=-2.2;T.armR[2]=.22;T.armL[0]=-.35;T.foreL[0]=-1.4;T.armL[2]=-.25;T.head[0]=.1;T.head[2]=sin(t*.5)*.14;},
    twpreen(T,t,r){const s=sin(t*.8);T.root[1]=s*.7;T.head[1]=-s*.5;T.armL[2]=.75;T.foreL[0]=-1.5;T.foreL[2]=-.6;T.armR[0]=s>0?-.6:-.2;T.armR[2]=s>0?-.9:-.75;T.foreR[0]=s>0?-2.2:-1.5;T.foreR[2]=.6;T.root[2]=s*.05;},
    twirl(T,t,r){POSE.twpreen(T,2,r);T.root[1]=t*3.4;T.armL[2]=1;T.armR[2]=-1;T.foreL[2]=T.foreR[2]=0;T.foreL[0]=T.foreR[0]=-.3;},
    tpose(T,t){T.armL[2]=1.5;T.armR[2]=-1.5;T.head[1]=sin(t*.7)*.4;},
    whee(T,t){sitLegs(T);T.shinL[0]=T.shinR[0]=.5;T.armL[2]=2.5+sin(t*9)*.2;T.armR[2]=-2.5+sin(t*8)*.2;T.chest[0]=-.25;},
    crouchfire(T,t,r){POSE.kneel(T,t,r);T.armR[0]=-1.15+sin(t*.8)*.06;T.foreR[0]=-.35;T.armL[0]=-.7;T.head[0]=.1;},
    toss2(T,t){const k=t*.45%1,a=k<.5?k*2:Math.max(0,1 -(k-.5)*7);T.armR[0]=.7*a -(k>.5&&k<.75?1.5:.1);T.foreR[0]=-.9*a-.2;T.chest[1]=-a*.35;T.legL[0]=-.2;T.legR[0]=.18;T.shinR[0]=.1;T.armL[0]=-.35;T.foreL[0]=-.8;},
    sunny(T,t){T.head[0]=-.1;T.armL[2]=2.35;T.armR[2]=-2.35;T.foreL[0]=T.foreR[0]=-2.1;T.legR[0]=-.7;T.shinR[0]=1.2;T.chest[0]=sin(t*1.2)*.02;},
    rowing(T,t){const s=sin(t*2.2);sitLegs(T);T.legL[0]=T.legR[0]=-1.35;T.shinL[0]=T.shinR[0]=.9+s*.25;T.chest[0]=.15+s*.32;arms(T,-1.15-s*.3,-.75+s*.65,.12);},
    hammer(T,t){const k=t*.5%1,a=k<.6?k / .6:Math.max(0,1 -(k-.6)*8);arms(T,-.6-a*2.1,-.5,-.18);T.chest[0]=.45-a*.65;T.legL[0]=-.25;T.legR[0]=.2;},
    twjuggle(T,t){arms(T,-.45,-1.35,.12);T.foreL[0]+=sin(t*8)*.4;T.foreR[0]-=sin(t*8)*.4;T.head[0]=-.35+sin(t*4)*.06;T.root[2]=sin(t*2)*.06;},
    conjure(T,t){const s=sin(t*2.4);T.armR[0]=-1.3+s*.3;T.foreR[0]=-.8+sin(t*5)*.35;T.armR[2]=-.3+s*.5;T.armL[0]=-.8;T.foreL[0]=-1.3;T.chest[1]=s*.2;T.head[2]=s*.08;},
    spotting(T,t,r){POSE.idle(T,t,r);T.armR[0]=-1.1;T.armR[2]=-.35;T.foreR[0]=-2.15;T.foreR[2]=.3;T.head[1]=sin(t*.5)*.5;T.chest[0]=.08;},
    reachout(T,t){T.armR[0]=-1.35+sin(t*1.5)*.12;T.foreR[0]=-.2;T.chest[0]=.14;T.head[1]=sin(t*1.7)*.5;T.armL[0]=-.3;T.foreL[0]=-.9;},
    sneakdown(T,t,r){POSE.crouch(T,t,r);T.head[1]=sin(t*.9)*.6;},
    tend2(T,t){T.chest[0]=.42;T.spine[0]=.12;T.armL[0]=-.85+sin(t*3.3)*.25;T.armR[0]=-.85-sin(t*2.7)*.25;T.foreL[0]=T.foreR[0]=-.6;T.armL[2]=.1+sin(t*1.4)*.15;T.armR[2]=-.1+sin(t*1.9)*.15;T.head[1]=sin(t*.8)*.2;},
    kitefly(T,t){const s=sin(t*1.3);arms(T,-1.6+s*.25,-.75-s*.2,-.12);T.chest[0]=-.16;T.head[0]=-.42;T.root[2]=s*.05;T.legL[0]=-.2;T.legR[0]=.15;},
    carrygift(T,t){arms(T,-.75,-.95+sin(t*1.5)*.04,-.14);T.head[0]=.05;},
    search(T,t){const s=sin(t*3);T.armL[0]=-.2+s*.3;T.armR[0]=-.2-s*.3;T.foreL[0]=-1.1-s*.5;T.foreR[0]=-1.1+s*.5;T.armL[2]=.3;T.armR[2]=-.3;T.head[0]=.4;T.chest[1]=s*.15;},
  });SIT.whee=SIT.rowing=1;LIE.sunny=1;
  const stick=(c,...m)=>[G3(C(.006,.3,c,0,0,0),...m),'R',[0,-.09,.03],[.5,0,0]];
  Object.assign(PROPS,{
    floss:()=>stick('paint:#fffaf0',Q(.17,.2,.17,'fab:#f7b8cf',0,.24,0,.8)),stickm:()=>stick('wood:#a9713f',Q(.05,.06,.05,'fab:#fffaf0',0,.28,0,.7)),icecone:()=>[G3(rot(cone(.03,.1,'wood:#e0b06a',0,-.1,0,10),Math.PI),S(.035,'fab:#f7b8cf',0,.02,0),S(.03,'fab:#fdeec2',0,.06,0)),'R',[0,-.09,.04],[1.3,0,0]],
    popbag:()=>[G3(C(.05,.13,'paint:#c0392b',0,0,0,.06),Q(.11,.06,.11,'fab:#fff3c4',0,.11,0,.8)),'L',[0,-.14,.06]],mallet:()=>[G3(C(.014,.8,'wood:#c98f55',0,-.1,0),hx(.075,.26,'wood:#5b3a26',0,.68,0)),'R',[0,-.08,0],[1.2,0,0]],
    fork:()=>[G3(C(.011,1.1,WOOD,0,-.55,0),B(.18,.02,.02,STEEL,0,-.58,0),[-.08,0,.08].map(x=>C(.006,.24,STEEL,x,-.8,0))),'R',[0,-.08,0]],spool:()=>[G3(hx(.03,.16,'wood:#a9713f',0,0,0),hx(.045,.07,'fab:#fffaf0',0,0,0)),'both',[0,.16,.38]],
    gift:()=>[G3(R(.2,.15,.2,'paint:#c0392b',0,0,0,.01),B(.205,.155,.035,'fab:#f2c14e',0,-.001,0),B(.035,.155,.205,'fab:#f2c14e',0,-.001,0),S(.03,'fab:#f2c14e',-.03,.17,0,1.3,.8,.7),S(.03,'fab:#f2c14e',.03,.17,0,1.3,.8,.7)),'both',[0,-.02,.36]],
    shopbag:()=>[G3(B(.24,.26,.1,'paint:#e8dcc4',0,-.36,0),B(.12,.08,.104,'paint:#c0392b',0,-.28,0),C(.004,.12,INK,-.06,-.11,0),C(.004,.12,INK,.06,-.11,0)),'L',[0,-.06,0]],tray:()=>[G3(C(.17,.012,STEEL,0,0,0),C(.05,.05,'cer:#fffaf0',.06,.01,0),Q(.12,.05,.1,'stone:#a9713f',-.05,.01,.02)),'R',[.02,-.1,.08],[1.5,0,0]],torch:()=>[G3(hx(.022,.16,INK,0,0,0),S(.03,'LAMP#fff0c0',.09,0,0)),'R',[0,-.09,.05],[0,-1.57,0]],
  });
  function hx(q,l,c,x,y,z){return rot(C(q,l,c,x,y-l / 2,z),0,0,Math.PI / 2);}
}

/* ---------- the world around these places, and what moves there ---------- */
/** the big wheel and the roundabout turn with the clock, so that riding and drawing agree */
const twAng=o=>G.t*(o.type==='merry'?.62:.165)%(Math.PI*2);
let twG=null,twOf=null,twHid=[];
const twGrass=()=>homes[0][0].parent.children.find(m=>m.geometry?.isInstancedBufferGeometry&&m.geometry.attributes.aI);
/** what lies around the lot of a place: water, rails, mountains, houses of a city */
/** one shape of its own, lit like everything else (mat() alone is only a colour) */
const twBake=(k,f,c)=>geoObj(k,()=>[new THREE.Mesh(f(),mm(c))]);
function twAround(k){
  if(twG){twG.parent.remove(twG);twG=null;}for(const f of twHid)f();twHid=[];twOf=k;const W={lake:1,bay:2}[k],far=W?(W>1?-400:-26):{station:-9,brell:-26,alp:-8}[k];if(!far)return;
  const P=homes[0][0].parent,g=twG=new THREE.Group(),add=(m,x,z,r=0,s=1,y=0)=>{m.position.set(x,y,z);m.rotation.y=r;m.scale.setScalar(s);g.add(m);return m;};P.add(g);
  for(const m of P.children)if(m.isInstancedMesh){const a=m.instanceMatrix,l=[];for(let i=0;i<m.count;i++)if(a.array[i*16+14]<4)l.push(i);if(l.length){const mv=d=>{for(const i of l)a.array[i*16+14]+=d;a.needsUpdate=true;};mv(far);twHid.push(()=>mv(-far));}}
  const H=homes.filter(h=>h[2]>0&&h[2]<12);for(const h of H)h[0].visible=false;twHid.push(()=>H.forEach(h=>h[0].visible=true));
  const G1=twGrass(),A=G1?.geometry.attributes.aI,zs=W?4.3:k==='station'?.3:-9;if(A){const old=[];for(let i=0;i<A.count;i++)if(A.array[i*4+1]<zs){old.push([i,A.array[i*4+3]]);A.array[i*4+3]=0;}A.needsUpdate=true;twHid.push(()=>{for(const[i,v]of old)A.array[i*4+3]=v;A.needsUpdate=true;});}
  if(W){const w=twBake('tw-w' + W+isWinter(),()=>new THREE.PlaneGeometry(190,W>1?160:34).rotateX(-Math.PI / 2),isWinter()?'stone:#c9dde4':W>1?'water:#2f7f94':'water:#3a7480');add(w,13,4.25 -(W>1?80:17),0,1,.02);w.receiveShadow=true;for(let i=0;i<26;i++)add(geoObj('tw-rock' + i%3,()=>[S(.3,'stone:' +['#8b8f96','#a8a49c','#77736c'][i%3],0,0,0,1.2,.5,1)]),i<13?-26+i*2:27 +(i-13)*2,4.2+Math.sin(i*7)*.3,i,.6+i%4*.25);if(W<2)for(let i=0;i<18;i++)add(geoObj('tw-reed',()=>[leaves(26,[[0,.4,0,.25,.4,.2]],.3,'leaf:#7f9a4e',{w:.1}),[0,1,2].map(j=>C(.03,.2,'wood:#5b3a26',j*.12-.1,.7+j*.09,0))]),i%2?-3-i*1.2:28+i*1.3,3.7-i%3*.3,i);}
  if(k==='lake'){const h=add(geoObj('tw-heron',()=>[S(.16,'fab:#a8b4bd',0,.75,0,.8,.8,1.5),rot(C(.025,.42,'fab:#d8dee2',0,.82,.2),.3),S(.05,'fab:#eef1f3',0,1.26,.34,.9,.9,1.3),rot(cone(.02,.22,'plas:#e0a13b',0,1.26,.38,6),1.6),[-.05,.05].map(x=>C(.012,.65,'plas:#c98f55',x,0,0))]),24.3,2.6,2.4,1.15);h.userData.bob=1;add(geoObj('tw-buoy',()=>[S(.24,'plas:#e8604c',0,.1,0),C(.02,.5,INK,0,.2,0),S(.05,'LAMP#ffd98a',0,.75,0)]),16.5,-4,0).userData.bob=1;}
  if(k==='bay'){add(townParts.lighth(),-9,1.5);add(geoObj('tw-boats',()=>[R(2.6,.7,1,'paint:#fffaf0',0,0,0,.2),C(.05,4,'wood:#a9713f',0,.6,0),rot(cone(1.4,3.2,'fab:#f3efe6',.5,1,0,3),0,.5)]),24,-20).userData.bob=1;add(geoObj('tw-buoy',()=>[S(.24,'plas:#e8604c',0,.1,0),C(.02,.5,INK,0,.2,0),S(.05,'LAMP#ffd98a',0,.75,0)]),16.5,-4,0).userData.bob=1;}
  if(k==='station'){const r=geoObj('tw-rails',()=>[Array.from({length:70},(_,i)=>B(.3,.06,2.6,'wood:#5b4636',-35+i,.02,0)),[-.72,.72].map(z=>B(71,.12,.08,STEEL,0,.06,z))]);for(const z of[-2,-5.4]){add(twBake('tw-ballast',()=>new THREE.BoxGeometry(150,.06,3),'stone:#8d867a'),13,z);for(const x of[-48,13,74])add(r.clone(),x,z);}twTrains=[0,1].map(j=>{const t=add(new THREE.Group(),-200,j?-5.4:-2);t.userData.no=-1;return t;});}
  if(k==='alp'){const M=(w,h,s)=>{const q=new THREE.ConeGeometry(w,h,9,5),p=q.attributes.position;for(let i=0;i<p.count;i++){const n=twHash(Math.round(p.getX(i)*9),Math.round(p.getZ(i)*9),s)%100 / 100-.5;if(p.getY(i)<h / 2-.1){p.setX(i,p.getX(i)+ n*w*.22);p.setY(i,p.getY(i)+ n*h*.1);}}q.computeVertexNormals();return q;};[[-34,-52,22,34],[-8,-66,28,46],[22,-58,24,38],[52,-54,26,42],[78,-40,20,28],[-60,-36,20,28]].forEach(([x,z,w,h],i)=>{add(twBake('tw-mt' + i,()=>M(w,h,i),'stone:#7d8a86'),x,z,i,1,h / 2-2);add(twBake('tw-ms' + i,()=>M(w*.42,h*.42,i+9),'fab:#f4f7f8'),x,z,i,1,h*.79-1.8);});add(townParts.chalet(0),-13,7,.4);add(townParts.chalet(1),37,6,-.5);}
  if(k==='brell'){for(let i=0;i<9;i++)add(townParts.block(i),-21+i*8.4,-8.5-i%2);for(const[x,r]of[[-9,1.57],[35,-1.57]])add(townParts.block(x>0?3:1),x,8,r);}
}
let twTrains=[],twRing=0;
/** trains: every half hour one comes in, waits and leaves; on the far track something passes in between */
function twTrainFrame(){
  twTrains.forEach((T,j)=>{const n=Math.floor((G.t+j*13) / 30),m=(G.t+j*13)%30,d=j?-1:1;if(T.userData.no!==n){T.userData.no=n;T.clear();const i=twHash(n,'loco')%20>17?7:twHash(n,'l2')%7,l=[townParts.loco(i)];for(let q=0;q<2+n%2;q++)l.push(townParts.wagon((i+q)%4));l.forEach((o,q)=>{o.position.x=-q*6;T.add(o);});T.rotation.y=j?Math.PI:0;T.userData.i=i;}
    const E=q=>q*q*q,x=j?(m<12?90-m*14:-400):m<4?19-90*E(1-m / 4):m<14?19:19+110*E((m-14) / 8);T.position.x=m>22&&!j?-400:x;T.visible=Math.abs(x)<130;if(speed&&!j&&T.visible&&chance(m<4||m>14&&m<20?.3:.04))burst(x+d*1.8,3.2,T.position.z,1,['#e9edf0','#c9ced3'],{v:.3,up:1.1,g:-.15,size:.5,life:2.2});if(!j&&speed&&speed<3){if(m>=14&&twRing!==n){twRing=n;snd('horn');}}});
}
/** once per picture: everything that turns, flies, floats and glows */
function townFrame2(dt){
  const k=G.out?.pl||'',mid=[13,1.2,0];if(twOf!==k){twTrains=[];twAround(k);}for(const p of G.people){if(p.away||!p._r){if(p._kt){p._kt.parent?.remove(p._kt);p._kt=null;}continue;}if(p._hidden)p._r.g.visible=false;if(p._tkite&&p._cur?.a.key!=='twkite')p._tkite=0;if(p._tkite&&!p._kt)objG.add(p._kt=townParts.kite(p._tkite));if(p._kt){if(!p._tkite){p._kt.position.y +=dt*3;p._kt.position.x +=dt*4;if(p._kt.position.y>22){p._kt.parent?.remove(p._kt);p._kt=null;}}else{const t=U.uTime.value*.5+p.id,h=6.5+Math.sin(t*1.3)*.9;p._kt.position.set(p.x+2.2*Math.sin(t),h,p.z-5+Math.cos(t*.8));p._kt.rotation.set(-.5,.2,Math.sin(t*2.2)*.35);}}}
  if(!k)return;if(G.out.hol?.rain===day()&&speed)for(let i=0;i<7;i++){const x=rnd(-4,LW+4),z=rnd(-2,LD+3);if(!roomOf[(z|0)*LW +(x|0)]||x<0||x>LW||z<0||z>LD)burst(x,6,z,1,['#d5e6ef'],{v:.2,up:-9,g:4,size:.05,life:.6});}if(k==='station')twTrainFrame();if(twG)for(const m of twG.children)if(m.userData.bob){m.position.y=Math.sin(U.uTime.value*.9+m.position.x)*.05;}
  for(const o of L.objs){const m=o._m,y=o.type;if(!m)continue;
    if(y==='ferris'||y==='merry'){let r=m.userData.tw;if(!r){r=m.userData.tw=new THREE.Group();if(y==='merry')r.add(townParts.top());else{r.position.set(0,3.95,0);r.add(r.rim=townParts.rim());r.gon=[0,1,2,3,4,5,6,7].map(i=>{const q=townParts.gondola(i);r.add(q);return q;});}m.add(r);}const a=twAng(o);if(y==='merry')r.rotation.y=a;else{r.rim.rotation.z=a;r.gon.forEach((q,i)=>{const b=a+i / 8*Math.PI*2;q.position.set(Math.cos(b)*3,Math.sin(b)*3,0);q.rotation.z=Math.sin(U.uTime.value+i)*.03;});}}
    else if(y==='pumpbed'){let r=m.userData.tw;if(!r){r=m.userData.tw=townParts.pumpkin();m.add(r);}const s=.35+Math.pow(twPump().w,.55)*.155;r.scale.setScalar(s);r.position.y=.12;}
    else if(y==='sandcas'){const n=Math.min(4,Math.floor((o.k||0) / 24));if(n!==(m.userData.n||0)){m.userData.n=n;if(m.userData.tw)m.remove(m.userData.tw);if(n)m.add(m.userData.tw=townParts.tower(n-1));}}
    else if(y==='twcamp'){if(speed&&chance(.5)){const[x,z]=center(o);burst(x+rnd(-.2,.2),.4,z+rnd(-.2,.2),1,['#ff8a2a','#ffd35a','#ff5a1e'],{v:.15,up:1.3,g:-.3,size:.13,glow:3,life:.6});}}
    else if(o._hit){let r=m.userData.tw;if(!r)m.add(r=m.userData.tw=geoObj('tw-puck',()=>[R(.12,.16,.06,'metal:#ffd98a',0,0,0,.02)]));const t=(performance.now()- o._hit[0]) / 900;r.position.set(0,.35+2.55*o._hit[1]*Math.max(0,1 -(t-1)*(t-1)),-.19);if(t>2.1)o._hit=null;}}
}
buildHook('syncView',(g,dt,t)=>{g(dt,t);if(L&&G)townFrame2(dt);});
buildHook('clearWorld',(g,...a)=>{twOf=null;if(typeof homes!=='undefined'&&homes.length&&twG)twAround('');twOf=null;return g(...a);});
buildHook('bodyTo',(g,p,dt)=>{if(!p._tw)return g(p,dt);const r=p._r;p._v={x:p.x,z:p.z,n:frameNo,path:[],key:0,back:null,t:0,ox:0,oz:0};p._f=p._wh!=null?p.face:p._f+turnTo(p.face-p._f)*(1-Math.exp(-dt*7*Math.max(1,speed)));p._show=p._pose;p._sy=p._y;r.gy=r.hop=r.back=0;r.phase +=dt*speed*3;r.g.position.set(p.x,0,p.z);r.g.rotation.y=p._f;});
/** nobody goes to The Patient Oyster in shorts */
buildHook('fitRules',(g,p)=>{g(p);if(G.out?.pl==='oyster'&&!p.away&&!p.svc&&big(p)&&!(p.fit?.by&&G.t<p.fit.t))p.fit={k:'formal',t:G.t+30};});
/** swimwear in the water, in the sauna and on the beach towel */
buildHook('dressFor',(g,p)=>{if(!(p._sw>G.t))return g(p);const s=p._pose;p._pose='soak';g(p);p._pose=s;});
/** open water is not for walking */
buildHook('refreshBlock',(g,...a)=>{g(...a);if(G?.out&&L===G.out.lot&&twShore())for(let z=0;z<4;z++)for(let x=PX;x<PX+PW;x++)cost[pi(x,z)]=-1;});

/* ---------- the lots ---------- */
const twWc=(x,z,out='brick',d=1)=>{rectWalls(x,z,x+4,z+3,out,'bath');fillFloor(x,z,x+4,z+3,'white');walls(1,`h${x + 1},${d ? z + 3 : z}`);lay(d?`toilet ${x},${z}; toilet ${x + 2},${z}; basin ${x + 3},${z}; lamp ${x},${z + 2}`:`toilet ${x},${z + 2},2; toilet ${x + 2},${z + 2},2; basin ${x + 3},${z + 2},2; lamp ${x},${z}`);};
/** a laid table with chairs on both long sides */
const twSeats=(l,t='dinetab',c='elChair')=>l.split(' ').forEach(q=>{const[x,z]=q.split(',').map(Number);O(t,x,z);for(const i of[0,1]){O(c,x+i,z-1);O(c,x+i,z+1,2);}});
Object.assign(LOTS,{
  oyster(){
    hall(4,4,22,16,'moHalf','dark','elWain',14);walls(2,'h6,16 h9,16 h12,16 h16,16 h19,16 v4,9 v4,12 v22,10 v22,13');inner(run('v',4,8,17)+ ' ' + run('h',17,22,8));fillFloor(17,4,22,8,'white');paintRect(17,4,22,8,'bath');walls(4,'v17,6 v17,5 h19,8');twSeats('5,10 9,10 5,14 16,11 19,11 19,18 5,18');
    lay('hostdesk 12,13; dessert 12,9; till 11,5; elCount 17,4; stove 18,4; stove 19,4; counter 20,4; ksink 21,4; fridge 21,6,3; counter 19,6; fireplace 14,4; olive 13,4; elPic 9,4; elPic 16,4; elWall 4,8,1; elWall 21,9,3; elWall 21,14,3; elWall 4,13,1; elFloor 21,15; elFloor 8,8; elFloor 15,8; piano 17,14,2; armour 4,8; elRug 12,11,1; lantern 12,17; lantern 16,17; olive 11,16; olive 17,16; lantern 3,19; lantern 23,19; lamp 17,7; roses 4,16; roses 7,16; roses 18,16; roses 21,16; bulbpole 8,20; bulbpole 18,20; ' + GREEN);fillFloor(4,17,9,20,'fouDeck');fillFloor(18,17,23,20,'fouDeck');
  },
  thread(){
    hall(5,5,21,15,'candy','honey','peach',14);walls(2,'h6,15 h8,15 h10,15 h12,15 h16,15 h18,15 h20,15 v21,8 v21,12 v5,10 v5,12');paintRect(5,8,21,15,'coRose');
    lay('crail 9,5; crail 12,5,0,1; crail 16,5; crail 10,8,2; cabin 20,6,3; cabin 20,8,3,1; coMirr 20,10,3; hatstand 19,5; sewdesk 6,10,1; dummy 5,9,1,2; dummy 7,13; dummy 10,13,0,1; dummy 18,13,0,3; till 11,10; giftrack 16,10; coArm 18,10,1; coArm 18,11,1; coRug 14,9; coFloor 19,14; coFloor 5,14; coFloor 15,5; coPic 11,5; vase 12,13; lantern 12,17; lantern 16,17; bench 9,16; bench 17,16; roses 5,15; roses 6,15; roses 19,15; roses 20,15; olive 12,15; olive 16,15; tree 5,18,0,1; tree 20,19; bulbpole 8,18; bulbpole 19,17; ' + GREEN);fillFloor(8,15,20,17,'fouSlab');
  },
  baths(){
    hall(3,2,23,16,'moSlat','fbaMosa','seWave',14);walls(2,'h5,16 h7,16 h9,16 h11,16 h16,16 h18,16 h20,16 v3,7 v3,12 v23,6 v23,9 v23,12 h9,2 h11,2 h13,2');fillFloor(8,7,20,12,'pool');
    lay('bigslide 4,9,1; saunabx 20,2; lockers 9,2; lockers 11,2; shower 14,2; shower 15,2; till 17,3; lifechair 21,9,3; poolladder 19,7,3; poolladder 8,11,1; bench 5,14,2; bench 9,14,2; bench 19,14,2; palm 3,15; palm 22,15; palm 3,6; seFloor 7,2; seFloor 22,12; seFloor 12,14; seFloor 3,13; snackcart 17,14,2; lantern 12,18; lantern 16,18; bench 8,18; sunbed 4,18,0,1; sunbed 6,18,0,2; sunbed 19,18; sunbed 21,18,0,1; palm 2,18; palm 23,19; icecart 10,17; roses 5,16; roses 7,16; roses 19,16; roses 21,16; ' + GREEN);
  },
  moth(){
    hall(4,3,22,16,'plum','plumc','night',14);walls(2,'v4,8 v22,10');lay('moviescr 11,3; stagelip 12,6; cinerow 8,9,2; cinerow 15,9,2; cinerow 8,11,2; cinerow 15,11,2; cinerow 8,13,2; popcart 20,14,3; boxoffice 5,8,1; till 20,10,3; elWall 4,10,1; elWall 21,7,3; elWall 4,13,1; elWall 21,13,3; elWall 9,3; elWall 17,3; bigart 8,3; poster 5,15,2; poster 7,15,2; poster 18,15,2; elFloor 4,15; elFloor 21,4; elFloor 9,5; olive 19,15; lantern 12,18; lantern 16,18; bulbpole 10,17; bulbpole 18,17; bench 8,18; bench 19,18; hedge 5,16; hedge 6,16; hedge 7,16; hedge 8,16; hedge 18,16; hedge 19,16; hedge 20,16; hedge 21,16; tree 4,19,0,1; ' + GREEN);fillFloor(14,16,15,21,'fgrCarp');
  },
  lake(){
    L=newLot();L.open=1;fillFloor(0,4,26,7,'fseSand');fillFloor(16,7,26,9,'fseSand');street(14,7);twWc(1,10);
    lay('rowboat 6,4; rowboat 10,4,0,1; swimpost 14,4; skimpile 3,5; sandcas 18,5; sunbed 22,6,0,1; sunbed 24,6,0,2; sunbed 16,7; twcamp 8,13; logseat 8,17,2; logseat 8,10; logseat 5,13,1; logseat 12,13,3; bench 12,8,2; bench 20,10,2; icecart 19,12; table 19,16; chair 19,15; chair 20,15; chair 19,17,2; chair 20,17,2; grill 23,14,3; lantern 15,9; lantern 13,15; lantern 2,8; lantern 22,11; tree 1,15; tree 4,19; pine 24,18; tree 24,11; pine 1,18; tree 17,19,0,1; pine 22,19; hedge 0,21; hedge 1,21; hedge 2,21; hedge 23,21; hedge 24,21; hedge 25,21');
  },
  fair(){
    L=newLot();L.open=1;fillFloor(2,3,25,20,'fouGrav');street(14,20);twWc(1,17,'candy');
    lay('ferris 4,2; merry 17,3; striker 13,5; ringtoss 23,9,3; ringtoss 23,12,3,1; fortune 2,8,1; flosscart 11,9; popcart 9,12; snackcart 16,11; icecart 12,15; photobox 23,15,3; stagelip 9,17; fleastall 18,17,2; bench 6,9,2; bench 6,14; bench 19,13; bench 13,12,2; bulbpole 3,6; bulbpole 11,4; bulbpole 22,3; bulbpole 15,9; bulbpole 8,15; bulbpole 20,15; bulbpole 12,19; bulbpole 16,19; bulbpole 3,13; lantern 21,19; tree 0,4; pine 0,12; tree 25,1; tree 25,8,0,1; hedge 0,21; hedge 1,21; hedge 24,21; hedge 25,21');
  },
  plots(){
    L=newLot();L.open=1;street(14,3);fillFloor(3,9,23,10,'fouGrav');fillFloor(3,15,23,16,'fouGrav');twWc(21,18,'moSlat');
    lay('pumpbed 16,11; gardshed 2,2; hiveskep 21,2; hiveskep 23,3; twcrow 11,7; twheap 6,3; veg 4,6; veg 7,6; veg 17,6; veg 20,6; veg 4,12; veg 7,12; veg 10,12; veg 20,12; roses 3,5; roses 19,4; roses 20,4; roses 10,3; noteboard 12,16; bench 16,16; bench 10,4,0; table 5,17; chair 5,16; chair 6,16; chair 5,18,2; chair 6,18,2; grill 9,17; gnome 13,11; gnome 22,11; lantern 13,8; lantern 13,17; lantern 3,10; lantern 22,14; tree 1,8,0,1; tree 24,8; tree 24,14,0,1; tree 1,15; pine 17,1; tree 9,1; hedge 0,21; hedge 1,21; hedge 2,21; hedge 3,21; hedge 23,21; hedge 24,21; hedge 25,21');
  },
  museum(){
    hall(3,3,23,16,'stBrik','felMarb','elNavy',14);walls(2,'h5,16 h7,16 h9,16 h19,16 h21,16 v3,8 v3,12 v23,6 v23,10');fillFloor(10,7,18,11,'dark');
    lay('dino 12,8; ropepost 11,11; ropepost 15,11; mummybox 5,9; mummybox 21,8; relic 9,4; relic 12,4,0,1; relic 15,4,0,2; relic 18,4,0,3; armour 21,3; statue 8,3; statue 3,14; statue 22,14; bigart 10,3; bigart 14,3; elPic 17,3; bigart 20,3; elPic 3,10,1; elWall 13,3; elWall 3,7,1; elWall 22,12,3; globe 7,14; bench 10,13; bench 17,13; till 19,13,3; giftrack 19,15,2; elFloor 8,7; elFloor 22,6; elFloor 4,15; elFloor 12,15; lantern 12,18; lantern 16,18; statue 10,17; statue 18,17; fountain 5,18; bench 8,19; bench 20,18; hedge 11,20; hedge 12,20; hedge 16,20; hedge 17,20; olive 13,17; olive 15,17; roses 5,16; roses 7,16; roses 20,16; roses 22,16; ' + GREEN);
  },
  station(){
    L=newLot();hall(5,6,21,15,'brick','check','elWain',14);L.open=0;walls(1,'h13,6');walls(2,'h6,15 h8,15 h10,15 h17,15 h19,15 h11,6 h16,6 h18,6 v21,9 v21,12 v5,11');fillFloor(5,15,21,18,'fouSlab');fillFloor(0,0,26,5,'fouSlab');fillFloor(0,0,26,1,'slate');fillFloor(13,5,14,6,'fouSlab');
    lay('ticketwin 9,6; lostshelf 16,6; photobox 20,9,3; giftrack 20,12,3; snackcart 18,13,2; bench 7,11; bench 11,11; bench 7,13,2; bench 11,13,2; gclock 15,6; coFloor 20,6; coFloor 5,14; coFloor 12,14; platsign 5,2; platsign 20,2; bench 8,3,2; bench 15,3,2; bench 22,3,2; lantern 3,3; lantern 11,2; lantern 24,2; crate 1,3; crate 2,2; noteboard 16,14,2; lantern 12,17; lantern 16,17; bench 8,17; bench 18,17; olive 13,15; olive 15,15; roses 5,15; roses 7,15; roses 18,15; roses 20,15; tree 5,18; tree 21,18,0,1; ' + GREEN.replace('tree 1,2; pine 24,3; ',''));
  },
  bay(){
    L=newLot();L.open=1;fillFloor(0,4,26,11,'fseSand');fillFloor(0,11,26,13,'fouDeck');street(14,13);rectWalls(2,13,12,20,'coShip','plain');fillFloor(2,13,12,20,'oak');paintRect(2,13,12,20,'seBead');inner(run('v',13,16,9)+ ' ' + run('h',9,12,16));fillFloor(9,13,12,16,'white');walls(1,'h7,13 h10,16 v12,18');walls(2,'h3,13 h5,13 h3,20 h6,20 h9,20 v2,15 v2,18');
    lay('seBedd 2,14,1; seBedd 2,18,1,1; seBedd 5,18,2,2; toilet 9,13; shower 10,13; basin 11,13; seFloor 11,15; seCount 11,19,2; stove 10,19,2; fridge 9,19,2; seTable 7,16; seChair 7,15; seChair 8,15; seChair 7,17,2; seChair 8,17,2; seFloor 5,13; seFloor 11,17; beachbask 5,8; beachbask 9,7,0,1; beachbask 21,8; sunbed 13,7; sunbed 16,8,0,1; sunbed 18,7,0,2; sandcas 11,5; rockpool 23,4; swimpost 15,4; skimpile 2,5; rowboat 6,4; lookout 19,11; icecart 17,14; giftrack 20,14; snackcart 23,14; bench 16,17; bench 20,17; lantern 13,13; lantern 16,11; lantern 24,12; lantern 1,12; bulbpole 18,16; palm 13,20; palm 24,19; palm 21,20; palm 1,20; hedge 23,21; hedge 24,21; hedge 25,21');
  },
  alp(){
    L=newLot();street(14,15);rectWalls(6,6,20,15,'woLogs','plain');fillFloor(6,6,20,15,'fwoOily');paintRect(6,6,20,15,'coLime');inner(run('v',6,9,10)+ ' ' + run('h',6,10,9));fillFloor(6,6,10,9,'white');walls(1,'h8,9 h14,15 v6,12');walls(2,'h12,6 h16,6 h18,6 h8,15 h11,15 h17,15 v20,8 v20,12');
    lay('toilet 6,6; tub 7,6; basin 9,6; woFloor 9,8; woBedd 11,6; woBedd 14,6; woBedd 17,6; woBed 19,9,0; fireplace 6,10,1; woSofa 8,10,3; ironrng 6,13,1; fridge 6,14,1; ksink 9,14,2; fondue 16,11; woChair 16,10; woChair 17,10; woChair 16,12,2; woChair 17,12,2; woRug 11,11; woFloor 10,9; woFloor 19,14; alphorn 2,17; cow 2,8,1; cow 22,17,0; trailpost 16,18; skirack 21,14; twcamp 9,18; logseat 7,18,1; logseat 12,18,3; bench 22,10,3; lookout 24,12; giftrack 13,16; lantern 12,16; lantern 17,16; lantern 20,19; pine 1,2; pine 3,4; pine 24,3; pine 22,5; pine 24,20; pine 1,12; pine 0,20; pine 25,15; pine 5,20; pine 19,20; roses 7,15; roses 9,15; roses 18,15');L.open=1;
  },
  brell(){
    L=newLot();L.open=1;fillFloor(0,0,26,21,'fouCobb');street(14,13);rectWalls(1,2,13,13,'stHalf','plain');fillFloor(1,2,13,13,'dark');paintRect(1,2,13,13,'elWain');inner([run('v',2,7,5),run('v',2,7,9),run('h',1,13,7)].join(' '));fillFloor(1,2,13,7,'felVelv');fillFloor(9,2,13,7,'white');paintRect(9,2,13,7,'bath');walls(1,'h3,7 h7,7 h11,7 h10,13');walls(2,'h2,2 h6,2 v1,4 h3,13 h6,13 v13,10 v1,10');
    lay('elBedd 1,3,1; elBedd 1,5,1; elSide 4,2; elBedd 5,3,1; elBedd 5,5,1; elSide 8,2; toilet 9,2; clawtub 10,2; basin 12,2; toilet 9,5,1; shower 12,5,3; elWall 4,4,3; elWall 8,4,3; elWall 12,3,3; elTable 3,9; elChair 3,8; elChair 4,8; elChair 3,10,2; elChair 4,10,2; elSofa 6,12,2; fridge 1,12,1; elCount 1,11,1; tworing 1,10,1; till 11,8,3; elFloor 12,12; elFloor 1,8; elFloor 8,8; gclock 5,7; fountain 18,9; sightbus 19,14; artist 16,5; relic 23,3; lookout 24,7,3; giftrack 14,11,1; snackcart 22,12,3; karaoke 21,17; statue 22,9; lantern 14,4; lantern 24,5; lantern 15,14; lantern 24,17; bench 18,7,2; bench 18,12; olive 13,14; olive 9,13; bulbpole 17,17');twSeats('15,18 19,4','table','chair'); 
  },
});

/* ---------- who is where: the same for the map, the list and the place itself ---------- */
const TWLIKE='park:active cafe:outgoing market:neat library:-active gym:active club:outgoing oyster:nice thread:neat baths:active moth:playful lake:-outgoing fair:playful plots:-active museum:-playful station:-outgoing'.split(' ').map(s=>s.split(':'));
let twTownC=['',{}];
/** { place: [ids] } for these two and a half hours. Whoever lives together often goes together */
function twTown(t=G.t){
  const slot=Math.floor(t / 150),h=Math.floor(t / 60)%24,l=towns().filter(q=>big(q)&&(atHome(q)||q.visit)),key=[slot,l.length,G.home].join();if(twTownC[0]===key)return twTownC[1];const R={},open=TWLIKE.filter(([k])=>isOpen(k,h)),go=h<7?0:h<16?40:h<22?58:16;for(const[k]of TWLIKE)R[k]=[];
  if(open.length)for(const q of l){const g=q.hid&&twHash(q.hid,slot)%2?'h' + q.hid:'p' + q.id;if(q.age==='child'&&h>20||twHash(g,slot,'o')%100>=go)continue;const[k]=open.map(([k,tr])=>[k,(tr[0]==='-'?10-q.pers[tr.slice(1)]:q.pers[tr])*.5+twHash(g,slot,k)%14]).sort((a,b)=>b[1]- a[1])[0];if(!PLACES[k].old||q.age!=='child')R[k].push(q.id);}
  twTownC=[key,R];return R;
}
/** puts people into the place in groups: a house together, others in twos and threes. The first of a group leads */
function twGroup(l,walkIn){
  let H=null,n=0;for(const q of l.sort((a,b)=>(a.hid||0)-(b.hid||0))){
    const own=H&&(q.hid&&q.hid===H.hid||n<2&&chance(.6));if(own)n++;else{H=q;n=0;}bring(q,walkIn?(own?H.x+1:chance(.5)?-8:LW+8):0);q._lead=own?H.id:null;if(own)rel(q,H).met=rel(H,q).met=1;q.visit=own?H.visit+3:G.t+rnd(110,320);q._did=[];
    if(walkIn){const d=insideCell();enqueue(q,{n:'Arrive',ic:'🚶',auto:true,gen:function*(p){yield*goto(p,[d],0,1);}});}else{const s=own?findNearCell(H):insideCell();q.x=s[0]+ .5;q.z=s[1]+ .5;}
  }
}
/** holiday guests: people from elsewhere, three or four for each place, who may become friends */
function twGuests(k,n=4){const l=G.people.filter(q=>q.twh===k&&q.away);while(l.length<n){const q=mkPerson({age:pick(['adult','adult','elder','teen','child'])});q.stray=1;q.twh=k;q.away={k:'far'};initRun(q);G.people.push(q);l.push(q);}return l.slice(0,n);}
buildHook('fillPlace',g=>{
  if(!twTown()[G.out.pl]&&!PLACES[G.out.pl].hol)return g(); // a house on the lane, or a place of somebody else
  const k=G.out.pl,P=PLACES[k],s=twS();(s.n||(s.n={}))[k]=(s.n[k]||0)+ 1;(s.last||(s.last={}))[k]=G.t;G.out.met=0;let l=P.hol?twGuests(k):twTown()[k].map(byId).filter(q=>q&&atHome(q));const n=irnd(...P.crowd);
  if(!P.hol&&l.length<n)l=l.concat(towns().filter(q=>atHome(q)&&big(q)&&!l.includes(q)&&(q.age!=='child'||!P.old&&hour()<20.5)&&!(q.age==='teen'&&hour()>22)).sort((a,b)=>twHash(a.id,day(),k)- twHash(b.id,day(),k)).slice(0,n-l.length));twGroup(l.slice(0,P.crowd[1]));
  const t=L.objs.find(o=>o.type==='till');if(t){const q=svcPerson('staff'),f=dirOf(t.r),[cx,cz]=center(t);bring(q,0);q.x=cx-f[0]*.85;q.z=cz-f[1]*.85;q.face=q._f=Math.atan2(f[0],f[1]);q._post=1;}twStaff();
});
buildHook('arrive',g=>{const k=G.out.pl,P=PLACES[k];if(P.hol){const l=G.people.filter(q=>q.twh===k&&q.away);if(l.length&&hour()>8&&hour()<21&&present().filter(q=>q.visit).length<3)twGroup(l.slice(0,2),1);return;}const l=(twTown()[k]||[]).map(byId).filter(q=>q&&atHome(q));if(!l.length)return g();if(present().filter(q=>q.visit).length<P.crowd[1])twGroup(l.slice(0,3),1);});
/** visitors: first a word with somebody they know, then together with the one they came with */
/** what this place has and home has not: something somebody has not done yet on this visit */
function twNew(p){
  const n=p.needs;if(Math.min(n.hunger,n.bladder,n.energy,n.hygiene+20)<-15||p._newT>G.t)return null;if(p._did0!==G.out.t){p._did0=G.out.t;p._did1=[];}let b=null,v=1;for(const o of L.objs)for(const k of OBJ[o.type].acts){const X=TWX[k];if(!X?.t||X.hh&&!p.hh||p._did1.includes(k))continue;const s=X.t(p)*rnd(.4,1);if(s>v&&!o.broken&&ACTS[k].ok(p,o)&&freeSlot(p,o)>=0&&(!X.$||!p.hh||G.money>X.$*30)){v=s;b=[k,o];}}if(!b)return null;p._did1.push(b[0]);p._newT=G.t+rnd(10,40);return objAct(b[0],b[1],true);
}
buildHook('decide',(g,p)=>{
  if(G.out&&!p.svc&&!p.ghost&&big(p)&&chance(.5)){const a=twNew(p);if(a)return a;}
  if(!G.out||p.hh||p.svc||p.ghost)return g(p);if(p._hi!==G.out.t){p._hi=G.out.t;const q=present().filter(q=>q.hh&&big(q)&&rel(p,q).met&&rel(p,q).l>8&&!q._hold&&!q._busySoc&&!q._on&&!isMad(p,q)).sort((a,b)=>rel(p,b).l-rel(p,a).l)[0];if(q)return{n:'Say hello',ic:'👋',auto:true,gen:function*(a){if(!(yield*goto(a,around(q),2)))return;a.face=angTo(a,q.x,q.z);bubble(a,'👋');yield*wait(a,3,{pose:'wave'});if(!q.away&&dist(a,q)<3){bubble(q,'😊');twFun(q,'social',5);changeRel(a,q,2,1);}}};}
  const H=p._lead&&byId(p._lead);if(H&&!H.away&&!H.svc&&chance(.55)){const a=H._cur?.a;if(a?.o&&L.objs.includes(a.o)&&ACTS[a.key]?.v&&ACTS[a.key].ok(p,a.o)&&freeSlot(p,a.o)>=0)return objAct(a.key,a.o,true);if(dist(p,H)>5&&!H._on)return{n:'Catch up',ic:'🚶',auto:true,gen:function*(q){yield*goto(q,around(H),2);q.face=angTo(q,H.x,H.z);yield*wait(q,5,{pose:'listen'});}};if(!H._hold&&!H._busySoc&&!offNow(H)&&!asleep(H)){const o=socialOptions(p,H).filter(([,k])=>{const S=SOCIAL[k];return!S.status&&!S.split&&!S.item&&!S.if&&(!S.mean||rel(p,H).d<0)&&(!S.rom||canRomance(p,H)&&(partnerOf(p)===H||!partnerOf(p)&&!partnerOf(H)));});if(o.length)return socialAct(pick(o)[1],H,true);}}
  return g(p);
});

/* ---------- those who work there ---------- */
const twLook=(top,topc,botc,bottom='trousers',x)=>({top,topc,bottom,botc,topd:0,...x});
/** place: [key, who, [she, he], clothes, what they look after, movement, sign] */
const TWSTAFF={
  oyster:[['twwaiter','the waiter',['Odette','Anselm'],twLook('suit',11,11),'dinetab,hostdesk,dessert','bow','🍽️'],['twcook','the cook',['Berta','Gaston'],twLook('jacket',0,10),'stove,counter,ksink','cook','🔥']],thread:[['twtail','the tailor',['Solveig','Fabrizio'],twLook('shirt',5,11),'crail,dummy,sewdesk,hatstand','cook','🧵']],
  baths:[['twlife','the lifeguard',['Gudrun','Torvald'],twLook('tee',0,0,'shorts'),'lifechair,poolladder,bigslide','spotting','👀']],moth:[['twusher','the usher',['Delphine','Ignatius'],twLook('suit',0,11),'popcart,boxoffice,cinerow','talk','🔦']],lake:[['twboat','the boatkeeper',['Runa','Eskil'],twLook('long sleeve',6,9),'rowboat,swimpost,twcamp','tend2','🪢']],
  fair:[['twcrier','the fair crier',['Mirabel','Casimir'],twLook('jacket',0,11),'ringtoss,striker,ferris,merry','speech','🎟️'],['twteller','the fortune teller',['Oona','Ostap'],twLook('dress',5,5),'fortune','conjure','🔮']],plots:[['twgard','the head gardener',['Hedda','Alwin'],twLook('hoodie',3,9),'veg,twheap,twcrow','tend2','🥕']],
  museum:[['twguard','the guard',['Hildegard','Leopold'],twLook('suit',6,6),'relic,mummybox,dino','idle','👁️'],['twguide','the guide',['Philippa','Balthasar'],twLook('turtleneck',1,10),'dino,relic','speech','🗣️']],station:[['twmaster','the stationmaster',['Agathe','Konrad'],twLook('suit',6,11),'platsign,ticketwin,lostshelf','spotting','⏱️']],
  bay:[['twhost','the landlady',['Wiebke','Hauke'],twLook('long sleeve',6,9),'snackcart,beachbask,giftrack','talk','🌊']],alp:[['twherd','the hut keeper',['Vreni','Beat'],twLook('shirt',0,9),'cow,twcamp,alphorn','tend2','🐄']],brell:[['twporter','the porter',['Josette','Armand'],twLook('suit',0,11),'sightbus,artist,elSofa','bow','🛎️']],
},TWAUTHOR=['twauthor','the author',['Leonie Quill','Hubert Inkwell'],twLook('turtleneck',11,10),'signtable','read','✒️'];
for(const k in TWSTAFF)for(const[key,n,names,look]of[...TWSTAFF[k],TWAUTHOR])SVC[key]={n,names,look,max:0};
const twCrew=(k=G.out?.pl)=>[...(TWSTAFF[k]||[]),...(k==='library'&&twDay(k)?.k==='author'?[TWAUTHOR]:[])];
function twStaff(){for(const S of twCrew()){const q=svcPerson(S[0]);if(!q.away)continue;bring(q,0);const o=pick(L.objs.filter(o=>S[4].split(',').includes(o.type))),c=o&&pick(cellsAround(o))||insideCell();q.x=c[0]+ .5;q.z=c[1]+ .5;const R=twAll('reg',{});R[S[0]]=(R[S[0]]||0)+ 1;if(o)q.face=q._f=angTo(q,...center(o));}}
/** the usual round of somebody who works here */
const twDuty=(q,S)=>{const l=L.objs.filter(o=>S[4].split(',').includes(o.type)),o=pick(l);return o&&{n:'At work',ic:S[6],auto:true,gen:function*(p){if(!(yield*goto(p,cellsAround(o),0,1))){yield*wait(p,8);return;}p.face=angTo(p,...center(o));if(chance(.3))bubble(p,S[6]);yield*wait(p,rnd(9,24),{pose:chance(.6)?S[5]:'idle'});}};};

/* ---------- what is on today: a second visit differs from the first ---------- */
/** place: [key, sign, how often in 9, things that stand there on such a day] */
const TWDAY={
  park:[['kites','🪁',2,'kitebox 12,8'],['band','🎺',2,'stagelip 20,8'],['jumble','🏺',2,'fleastall 9,15; fleastall 13,16']],cafe:[['cakes','🍰',3,'dessert 13,9'],['open','🎤',3,'stagelip 13,12']],market:[['cheese','🧀',3,'tastebar 14,9; tastebar 10,13'],['jumble','🏺',3,'fleastall 7,18; fleastall 19,17']],library:[['author','✒️',4,'signtable 13,7']],gym:[['strong','🔨',3,'striker 12,10; striker 15,10']],club:[['sing','🎤',4,'karaoke 9,9']],
  oyster:[['oysters','🦪',3,''],['music','🎻',3,'drums 12,14']],thread:[['sale','🏷️',3,'crail 13,8']],baths:[['race','🏁',3,''],['steam','🧖',3,'']],moth:[['amateur','🎭',4,''],['premiere','🎞️',2,'']],lake:[['bonfire','🔥',3,''],['regatta','🛶',2,'fleastall 16,14']],fair:[['works','🎆',3,''],['half','🎟️',3,'']],plots:[['open','🐝',2,'tastebar 12,18']],museum:[['tour','🗣️',3,''],['night','🌙',2,'']],station:[['steam','🚂',3,''],['parcel','🧳',3,'fleastall 9,13']],
};
/* on holiday nobody does the homework of the office by themselves */
{const w=ACTS.worktask,g=w?.auto;if(g)w.auto=(p,o)=>G.out?.hol?-99:g(p,o);}
/** today's programme of a place, or nothing. Sunday is weighing day on Cabbage Row */
const twDay=(k,d=day())=>{const l=TWDAY[k];if(!l)return null;if(k==='plots'&&(d+5)%7===6)return{k:'weigh',ic:'⚖️',add:''};let h=twHash(d,k,'day')%9;for(const[q,ic,n,add]of l)if((h -=n)<0)return{k:q,ic,add};return null;};
/** something new in the six old places */
const TWMORE={park:'kitebox 16,8; icecart 17,6',cafe:'noteboard 13,14,2',market:'tastebar 13,12; giftrack 16,13',library:'',gym:'twtable 9,8; saunabx 17,12,2',club:''};
buildHook('placeLot',(g,k)=>{const l=g(k),D=twDay(k),was=L;L=l;for(const t of[TWMORE[k],D?.add])if(t){const n=L.objs.length;lay(t);for(const o of L.objs.splice(n)){const[w,d]=foot(o);let free=1;for(let a=0;a<w;a++)for(let b=0;b<d;b++)if(L.objs.some(q=>!OBJ[q.type].layer&&cellsOf(q).some(c=>c[0]===o.x+a&&c[1]===o.z+b)))free=0;if(free)L.objs.push(o);}}if(k==='plots')twBeds(l);L=was;return l;});
/** the beds of Cabbage Row are looked after by others too: they stand at different heights every day */
function twBeds(l){l.objs.filter(o=>o.type==='veg').forEach((o,i)=>{o.g=isWinter()?0:1+twHash(i,Math.floor((day()+ i) / 2))%4;o.wat=twHash(i,day())%2?day():0;o.pub=1;});}

/* ---------- dinner at The Patient Oyster ---------- */
const TWPRICE=[16,34,72],twD=()=>G.tw?.din,twAtTab=()=>{const D=twD();return D?D.who.map(byId).filter(p=>p&&!p.away):[];},twChairs=t=>L.objs.filter(c=>isA(c,'chair')&&(c.z===t.z-1||c.z===t.z+1)&&(c.x===t.x||c.x===t.x+1)),twPairs=f=>{const l=twAtTab();l.forEach((a,i)=>l.slice(i+1).forEach(b=>f(a,b)));};
const twSitAct=()=>({n:'Dine',ic:'🍽️',key:'dine2',auto:false,save:['twdine'],gen:function*(p){
  const D=twD();if(!D)return;const c=D.tab.map(objById).filter(Boolean).flatMap(twChairs).filter(c=>freeSlot(p,c)>=0).sort((a,b)=>way(p,a)- way(p,b))[0];if(!c||!(yield*use(p,c)))return;
  yield*wait(p,600,{pose:'sittalk',until:()=>twD()!==D&&twD()?.t0!==D.t0||p.needs.bladder<-75,tick:dt=>{const D=twD(),eat=D?.st==='eat';if(!D)return;if(eat!==(p._pose==='siteat'))pose(p,eat?'siteat':pick(['sittalk','sit','sittalk']),eat?'plate':null);if(eat){twFun(p,'hunger',(3+D.m)*dt);twFun(p,'fun',(.8+D.m*.4)*dt);}twFun(p,'social',1.2*dt);twFun(p,'comfort',.7*dt);if(chance(dt*.05))bubble(p,pick(eat?['😋','🍽️','🤤']:['💬','🕯️','🥖','😄']));}});
}});
RESUME.twdine=()=>twD()?twSitAct():null;
ACTS.dine={n:'Ask for a table',ic:'🍽️',ad:{hunger:34,fun:20},ok:(p,o)=>!twD()&&G.money>=16&&hour()<23,auto:(p)=>G.out?.pl==='oyster'&&G.out.din!==G.out.t&&p.id===fam().find(q=>!q.away&&big(q))?.id?9:-99,gen:function*(p,o,v,A={}){if(!(yield*use(p,o)))return;yield*wait(p,5,{pose:'talk'});if(twD())return;const W=present().filter(q=>!q._hold&&big(q)&&(q.hh&&!asleep(q)||G.event?.ids.includes(q.id))),T=L.objs.filter(t=>t.type==='dinetab'&&!twChairs(t).some(c=>(c._u||[]).some(Boolean))).sort((a,b)=>way(p,a)- way(p,b)).slice(0,Math.ceil(W.length / 4));if(!T.length){bubble(p,'⏳');return;}G.out.din=G.out.t;twS().din={t0:G.t,who:W.map(q=>q.id),tab:T.map(t=>t.id),st:'sit',t:G.t+28,m:0,q:rnd(.7,1.9)+(twAll('reg',{}).twwaiter||0)*.04,by:p.id,au:+!!A.auto};for(const q of W){if(q!==p)stopAll(q);enqueue(q,twSitAct());}const n=(G.tw.reg?.twwaiter||0)>4?2:1;if(p.hh)note(twSay('dine-' + n,{p:p.first}),'🍽️',p);}};
ACTS.twmeal={n:'Dine',ic:'🍽️',ad:{hunger:40,fun:20,social:20},v:1,ok:(p,o)=>!p.hh&&twChairs(o).some(c=>freeSlot(p,c)>=0)&&!twD()?.tab.includes(o.id),gen:function*(p,o){const c=twChairs(o).find(c=>freeSlot(p,c)>=0);if(!c||!(yield*use(p,c)))return;yield*wait(p,22,{pose:'sittalk',r:{social:1}});yield*wait(p,26,{pose:'siteat',prop:'plate',r:{hunger:2.4,fun:1}});yield*wait(p,14,{pose:'sittalk',r:{social:1,fun:.5}});}};TASTE.twmeal=()=>12;
ACTS.sendback={n:'Send it back',ic:'🙅',ok:p=>p.hh&&twD()?.st==='eat'&&!twD().bk&&twAtTab().includes(p)&&p.age!=='child',gen:function*(p){const D=twD();if(!D)return;D.bk=1;const l=twRoll(p,'charisma',4);D.q +=[-1.2,-.3,.7,1.2][l];twTell(p,'back',l>1?2:0,{},'🙅');learn(p,'charisma',8,1);enqueue(p,twSitAct());}};
ACTS.violin={n:'Order a serenade ($25)',ic:'🎻',ok:p=>p.hh&&twD()&&!twD().vio&&twAtTab().includes(p)&&G.money>=25,gen:function*(p){const D=twD(),w=present().find(q=>q.svc==='twwaiter'),t=objById(D.tab[0]);if(!D||!t)return;D.vio=1;pay(-25);if(w){stopAll(w);enqueue(w,{n:'Serenade',ic:'🎻',auto:true,gen:function*(a){yield*goto(a,cellsAround(t),0,1);a.face=angTo(a,...center(t));yield*wait(a,14,{pose:'sing',tick:dt=>{if(chance(dt*1.5))snd('piano',a,8);if(chance(dt))bubble(a,'🎶');}});}});}let r=0;twPairs((a,b)=>{if(canRomance(a,b)&&(partnerOf(a)===b||rel(a,b).d>25)){r=1;changeRel(a,b,8,7);hearts(a,b);}});D.q +=r?.6:-.1;for(const q of twAtTab())if(!r)bubble(q,'😳');twTell(p,'violin',r?2:1,{},'🎻');score(r?12:3);enqueue(p,twSitAct());}};
OBJ.dinetab.acts.push('twmeal','sendback','violin');
function twWaiter(f,ps='talk',prop){const w=present().find(q=>q.svc==='twwaiter'),t=objById(twD()?.tab[0]);if(!w||!t)return;stopAll(w);enqueue(w,{n:'At work',ic:'🍽️',auto:true,gen:function*(a){if(prop){a._carry=prop;twHandProp(a,prop);}yield*goto(a,cellsAround(t),0,1);a.face=angTo(a,...center(t));f?.();yield*wait(a,4,{pose:ps,prop});}});}
/** once a minute: sitting down, choosing, waiting, eating, paying */
function twDine(){
  const D=twD();if(!D)return;const T=twAtTab(),p=[byId(D.by),...T].find(q=>q?.hh&&!q.away),n=T.length;if(!p||G.out?.pl!=='oyster'){twLeft(D);return;}D.by=p.id;for(const q of T)if(!q._cur&&!q._q.length&&!q._hold&&G.t-D.t0>3)enqueue(q,twSitAct());const sat=T.filter(q=>q._on&&q._cur?.a.key==='dine2');
  if(D.st==='sit'&&(sat.length===n||G.t>D.t)&&sat.length){D.st='cook';D.t=G.t+24;twWaiter(null,'bow');if(D.au)D.m=G.money>6000?1:0;else{D.m=-1;twMenu(p,D,n);}}
  else if(D.st==='cook'&&D.m>=0){if(!D.in&&G.t>D.t-11){D.in=1;if(chance(.6)){const i=pick(D.q>1.4?['song','extra','spill']:['hair','wrong','spill','song']);D.q +={song:.4,extra:.8,spill:-.4,hair:-.9,wrong:-.6}[i];const w=present().find(q=>q.svc==='twwaiter');if(w)bubble(w,{song:'🎶',extra:'🎁',spill:'💦',hair:'😨',wrong:'🤷'}[i]);if(!D.au)note(twSay('din-' + i,{p:p.first}),'🍽️',p);if(i==='spill'){twPuff(p,['#d8f1fa','#c0392b'],14,1);twFun(p,'hygiene',-18);}}}if(G.t>D.t){D.st='eat';D.n=n;D.t=G.t+27;twWaiter(null,'bow','tray');snd('ping');}}
  else if(D.st==='eat'&&G.t>D.t){D.st='bill';const v=TWPRICE[D.m]*(D.n||n);if(G.money<v)twWash(p,v);else if(D.au){pay(-v);twDineEnd(0,v);}else twBill(p,v);}
}
/** everybody has gone: what was on the table is paid all the same */
function twLeft(D){G.tw.din=null;if(D.st!=='eat')return;const v=Math.min(Math.max(0,G.money),TWPRICE[D.m]*(D.n||1));if(!v)return;pay(-v);note(twSay('din-left',{$:money(v)}),'🧾');}
function twWash(p,v){twDineEnd(-1,v);stopAll(p);const k=L.objs.find(o=>o.type==='ksink');pay(-Math.min(G.money,v));if(k)enqueue(p,{n:'Wash the dishes of others',ic:'🧽',auto:false,gen:function*(a){yield*goto(a,cellsAround(k),0,1);a.face=angTo(a,...center(k));yield*wait(a,40,{pose:'scrub',skill:'cleaning',rate:1.5,tick:dt=>{if(chance(dt*.4))burst(a.x,1,a.z,2,['#ffffff','#d8f1fa'],{v:.3,up:.5,g:.3,size:.07});}});}});}
function twDineEnd(dq,v){const D=twD(),T=twAtTab(),p=byId(D.by),l=clamp(Math.round(D.q+dq+D.m*.45-.2),0,3);G.tw.din=null;twPairs((a,b)=>{changeRel(a,b,[-4,2,6,10][l],[0,1,3,5][l]);changeRel(b,a,[-4,2,6,10][l],[0,1,3,5][l]);});for(const q of T){bubble(q,['😒','🙂','😋','🤩'][l]);twKeep(q,'dine','🍽️',l===3?'An evening at The Patient Oyster where everything was right':null,1);ev(q,'do:dine');if(l===0&&q.hh&&chance(.5))remember(q,'🍽️','An evening at The Patient Oyster where nothing was right',0);}score([-14,5,14,26][l]);note(twSay('dinend-' + l,{p:p.first,$:money(v)}),'🍽️',p,!l);twPlan(p,'dine');}
WANTS.push(['do:dine',()=>'Dine at The Patient Oyster','🍽️',900,{fortune:4,romance:4,pleasure:4,family:2,popularity:2},()=>[null]]);

/* ---------- a night in the museum, a lost child, a day with the family, people one runs into ---------- */
/** the guard goes round with a torch; whoever stands about gets caught */
function twNight(){
  const N=twS().night;if(!N)return;const l=fam().filter(p=>!p.away);if(G.out?.pl!=='museum'||!l.length){G.tw.night=null;return;}const g=present().find(q=>q.svc==='twguard'),h=hour();if(!N.in){if(isOpen('museum'))return;N.in=1;for(const q of present())if(q.visit)goHome(q);for(const q of present())if(q.svc&&q!==g)q.away={k:'off'};note(twSay('night-1'),'🌙');}
  if(h>7&&h<9){G.tw.night=null;for(const p of l){p.aspS=clamp(p.aspS+18);remember(p,'🌙','A whole night in the museum, and the guard never knew',1);ev(p,'do:hidein');}note(twSay('night-3'),'🌅');snd('fanfare');moment('🌙','A night in the museum',l,3,true);travel('home',l.map(p=>p.id));return;}
  if(!g)return;if(g._r&&g._r.propName!=='torch')twHandProp(g,'torch');const c=l.filter(p=>dist(p,g)<3.4&&!p._dk&&!p._on);if(c.length&&G.t-G.out.t>20&&chance(.07)){G.tw.night=null;bubble(g,'❗');snd('police');pay(-60);for(const p of l){stopAll(p);remember(p,'🔦','Caught in the museum at night, behind a skeleton',0);}note(twSay('night-0',{p:c[0].first,$:money(60)}),'🔦',c[0],1);travel('home',l.map(p=>p.id));return;}
  for(const p of l)if(dist(p,g)<9&&!p._dk&&!p._cur?.a.trip&&!p._hold&&(p._cur?p._cur.a.auto:1)&&chance(.35+p.skills.logic*.05)){const o=L.objs.filter(o=>['dino','mummybox','statue','armour'].includes(o.type)).sort((a,b)=>dist(p,{x:a.x,z:a.z})- dist(p,{x:b.x,z:b.z}))[0];stopAll(p);if(o)enqueue(p,{n:'Keep still',ic:'🤫',auto:true,gen:function*(a){a._dk=1;try{bubble(a,'🤫');yield*goto(a,cellsAround(o),0,1);yield*wait(a,14,{pose:'sneakdown',r:{fun:.6}});}finally{a._dk=0;}}});}
}
buildHook('tickOut',(g,...a)=>{const k=G.out.pl;if(G.out.hol){if(!fam().some(p=>!p.away))return g(...a);return twHolTick();}if((k==='museum'&&twS().night||byId(twS().lost?.id)?.away?.k==='lost')&&fam().some(p=>!p.away))return;return g(...a);});
/** in a crowd a child is suddenly gone; the more people look, the sooner it is back */
function twLost(){
  const s=twS(),X=s.lost,k=G.out?.pl,c=X&&byId(X.id);if(X){
    if(!c||c.away?.k!=='lost'){s.lost=null;return;}if(!G.out){c.away=null;toKerb(c);s.lost=null;return;}const F=fam().filter(p=>!p.away&&old1(p)&&big(p));X.n -=1+F.filter(p=>p._cur?.a.n==='Look for the child').length;
    for(const p of F)if(!p._hold&&(!p._cur||p._cur.a.auto&&p._cur.a.n!=='Look for the child')){stopAll(p);enqueue(p,{n:'Look for the child',ic:'🔎',auto:true,gen:function*(a){const q=insideCell();yield*goto(a,[q],0,1);bubble(a,pick(['❓','📣','😰']));yield*wait(a,3,{pose:'spotting'});}});}
    if(X.n>0)return;s.lost=null;const p=F.sort((a,b)=>rel(c,b).l-rel(c,a).l)[0]||fam().find(p=>!p.away);c.away=null;const q=p?findNearCell(p):insideCell();c.x=q[0]+ .5;c.z=q[1]+ .5;if(!c._r)freshRig(c);const i=irnd(1,4);note(twSay('lost-' + i,{q:c.first,p:p?.first||''}),'🧒',c);remember(c,'🧭','Got lost, and was found again before it got interesting',1);if(p){remember(p,'🧭',`Lost ${c.first} for half an hour. The longest half hour so far`,1);changeRel(p,c,8,6);changeRel(c,p,8,6);enqueue(p,socialAct('hug',c,true));}snd('want');deed('lost',[c.id,p?.id].filter(Boolean));return;
  }
  if(!['fair','market','lake','museum','station','bay','brell','park'].includes(k)||G.t-G.out.t<40||G.out.lst||G.trip||s.night||s.lostD>day()- 12||!chance(.002))return;const l=fam().filter(p=>kid(p)&&!p.away&&!p._hold&&!p._on&&!p._tw&&p.id!==G.sel&&!p._cur?.a.trip);G.out.lst=1;if(!l.length||fam().filter(p=>!p.away&&old1(p)&&big(p)).length<1||!twMay())return;const q=pick(l);stopAll(q);q.away={k:'lost',until:G.t+90};s.lost={id:q.id,n:irnd(30,60)};s.lostD=day();note(twSay('lost-0',{q:q.first}),'🧭',null,1);snd('no');
}
/** on holiday there is only one way: home */
const twHolStop=()=>!!twHol()&&!note('The holiday comes first. Everything else in town stays where it is','🧳');
buildHook('travel',(g,to,...a)=>{if(to!=='home'&&twHolStop())return;const c=twS().lost&&byId(G.tw.lost.id);if(c?.away?.k==='lost'){note(twSay('lost-5',{q:c.first}),'🧭',null,1);return;}return g(to,...a);});
/* a day with the whole family has a plan of three things; each one done brings points */
EVENTS.famday={n:'Family day',ic:'🎒',w:['The family day ended in four corners','A family day with gaps','A good family day','A splendid family day','The family day they will still tell about']};
const TWPLAN={park:'chess,icecream,order,ducks,swing,twkite',market:'sample,rummage,twgifts',library:'read,chess,signing',cafe:'order,notices,sweet',gym:'swim,knead,soak',oyster:'dine,sweet,violin',thread:'hats,fitting,windowshop',baths:'slide,swim,badge,poolplay,sauna',moth:'film,popcorn,perform',club:'order,dance,mixdrink,pinball,karaoke',lake:'row,lakeswim,castle,roast,twtales,skim,iceout,icecream',fair:'wheel2,merrygo,twtoss,floss,strike,fortune',plots:'pumpfeed,twhoney,crow,heap',museum:'twgaze,guide,touch',station:'spot,strip,suitcase,farewell',bay:'castle,lakeswim,crabs,row,sunsit',alp:'hike,milk,horn,fondue,ski',brell:'bustour,sitfor,lookout,karaoke'};
function twPlan(p,k){const E=G.event,P=E?.plan;if(!P||!p.hh||P[k]!==0)return;P[k]=1;score(12);bubble(p,'✅');chipSig='';if(Object.values(P).every(Boolean)){score(16);snd('want');note(twSay('plan-2'),'🎒');moment('🎒',`A family day at ${PLACES[G.out.pl].n}`,fam().filter(q=>!q.away),3,true);}}
/* chess, ducks, books: things that are older than this file tick the plan, too */
for(const k of new Set(Object.values(TWPLAN).join().split(',')))if(ACTS[k]&&!TWX[k]&&k!=='dine'){const g=ACTS[k].gen;ACTS[k].gen=function*(p,...a){const t=G.t;let all=0;try{yield*g(p,...a);all=1;}finally{if(G?.out&&G.t-t>(all?8:25))twPlan(p,k);}};}
buildHook('startEvent',(g,k,host,ids,...a)=>{g(k,host,ids,...a);if(k!=='famday'||!G.out)return;const l=(TWPLAN[G.out.pl]||'').split(',').filter(q=>ACTS[q]&&L.objs.some(o=>OBJ[o.type].acts.includes(q)&&(ACTS[q].ok(host,o)||q==='dine')));G.event.plan=Object.fromEntries(l.sort(()=>Math.random()- .5).slice(0,3).map(q=>[q,0]));G.event.end=G.t+420;if(chance(.4)&&fam().filter(p=>!p.away&&p.age!=='adult').length&&twMay())twCar();});
/** a date is remembered by the place where it was */
buildHook('endEvent',(g,...a)=>{const E=G.event,pl=G.out?.pl,l=E?evLevel(E.s):0,h=E&&byId(E.host),q=E&&byId(E.ids[0]);g(...a);if(E?.k==='date'&&pl&&h&&q&&l!==1){const t=twSay(`date-${pl}${l ? '' : '-0'}`,{p:h.first,q:q.first})||twSay(l?'date-x':'date-x-0',{p:h.first,q:q.first,t:PLACES[pl].n});if(t){note(t,'🌹',h);for(const p of[h,q])if(p.hh)(p.tw||(p.tw={}))['date ' + pl]=1;if(l>2)changeRel(q,h,4,4);}}});
/** somebody from the lane, from work or from long ago stands there by chance */
function twMeet(){
  if(G.out.met||G.t-G.out.t<25||G.event?.k==='date'&&chance(.7)||!chance(.02)||PLACES[G.out.pl].hol||!isOpen(G.out.pl)||twS().metT>G.t-3600)return;G.out.met=1;const F=fam().filter(p=>!p.away&&old1(p)&&!p._hold&&!p._busySoc&&!p._tw),c=[];for(const p of F)for(const q of towns()){if(!(atHome(q)||q.visit&&!q.away)||!old1(q))continue;const R=p.rel[q.id];if(!R?.met&&!(p.job?.perf&&q.mate===p.job.t))continue;const mad=isMad(q,p)||(R?.d||0)<-20,k=p.kissed.includes(q.id)&&partnerOf(p)!==q?'flame':mad?'foe':p.job?.perf&&(q.mate===p.job.t||q.job?.t===p.job.t)?'mate':(R?.l||0)>22?'pal':'';if(k&&!((twS().mw||{})[p.id + ':' + q.id]>day()- 9))c.push([{flame:5,foe:4,mate:3,pal:1}[k]*rnd(.3,1),k,p,q]);}
  c.sort((a,b)=>b[0]- a[0]);if(!c.length||!twMay())return;const[,k,p,q]=c[0],mw=twS().mw||(twS().mw={});for(const i in mw)if(mw[i]<day()- 9)delete mw[i];mw[p.id + ':' + q.id]=day();G.tw.metT=G.t;if(q.away){twGroup([q],1);q._q=[];}stopAll(q);q._hi=G.out.t;enqueue(q,{n:'Look who that is',ic:'👀',auto:false,gen:function*(a){
    for(let i=0;i<3&&dist(a,p)>1.8;i++)if(!(yield*goto(a,around(p),2)))return;if(p.away||dist(a,p)>2.6)return;a.face=angTo(a,p.x,p.z);if(!p._on&&!p._hold)p.face=angTo(p,a.x,a.z);bubble(a,{flame:'💔',foe:'😠',mate:'💼',pal:'😄'}[k]);const w=partnerOf(p),J=k==='flame'&&w&&!w.away;note(twSay(`meet-${k}${J ? '-2' : '-' + irnd(0, k === 'foe' || k === 'flame' ? 1 : 3)}`,{p:p.first,q:q.first,r:w?.first||''}),{flame:'🥀',foe:'⚡',mate:'💼',pal:'🤝'}[k],p);yield*wait(a,9,{pose:k==='foe'?'argue':'talk'});
    const v={flame:6,foe:chance(.4)?14:-8,mate:7,pal:8}[k];changeRel(p,a,v,v>0?3:-1);changeRel(a,p,v,v>0?3:-1);twFun(p,'social',14);if(k==='flame'){rel(p,a).c=Math.max(rel(p,a).c||0,1);if(J){changeRel(w,p,-6,-2);bubble(w,'😒');}}if(k==='mate'&&p.job)p.job.perf=clamp(p.job.perf+4,-99,120);deed('met',[p.id,a.id]);
  }});
}
/* the own car stands at the kerb again right after loading, not one picture later */
buildHook('startWorld',(g,...a)=>{g(...a);if(G?.out?.car)tendCars(0);});
/* ---------- once a minute ---------- */
buildHook('everyMinute',(g,...a)=>{g(...a);if(!G||!G.out){twHome();return;}const m=Math.floor(G.t);for(const S of twCrew()){const q=G.people.find(q=>q.svc===S[0]);if(!q||q.away){if(!G.tw?.night?.in&&!G.trip){twStaff();}continue;}if(!q._cur&&!q._q.length&&!q._hold){const d=twDuty(q,S);if(d)enqueue(q,d);}}twDine();twNight();if(!G.out)return;twLost();twMeet();if(m%20===0&&twDay(G.out.pl)?.k==='works'&&hour()>20.5)twWorks();if(m%45===0)twShow();});
/** fireworks over the fair */
function twWorks(){for(let i=0;i<9;i++)setTimeout(()=>{if(G?.out?.pl!=='fair')return;const x=rnd(-2,28),c=pick([['#ff6d8f','#ffd98a'],['#7fd0ff','#ffffff'],['#b6f0a0','#ffe28a'],['#c79aff','#ff9a8a']]);burst(x,rnd(8,13),rnd(-14,-6),46,c,{v:4.4,up:1.2,g:1.4,size:.3,glow:3,life:1.7});snd('thud');},i*520);for(const p of present()){bubble(p,'🎆');twFun(p,'fun',14);}}
/** on days with a programme visitors go on stage, sing or race by themselves */
function twShow(){const k=twDay(G.out.pl)?.k,V=present().filter(q=>q.visit&&!q._hold&&!q._on&&!q._tw&&(!q._cur||q._cur.a.auto)&&old1(q)).sort((a,b)=>b.pers.outgoing-a.pers.outgoing),[t,n]={amateur:['stagelip','perform'],open:['stagelip','perform'],band:['stagelip','perform'],sing:['karaoke','karaoke'],bonfire:['twcamp','twtales'],kites:['kitebox','twkite'],strong:['striker','strike'],music:['stagelip','perform'],race:['bigslide','slide']}[k]||[],o=t&&L.objs.find(o=>o.type===t&&!(o._u||[]).some(Boolean));if(!o||!V[0]||!ACTS[n].ok(V[0],o))return;stopAll(V[0]);enqueue(V[0],twAct(n,o,n==='perform'?pick(k==='band'||k==='music'?['song']:Object.keys(TWSTAGE)):null,true));if(k==='kites'&&V[1]){stopAll(V[1]);enqueue(V[1],twAct(n,o,null,true));}}
/** at home: old things are unpacked, the suit arrives */
function twHome(){
  const s=G.tw;if(!s||Math.floor(G.t)%10||hour()<9||hour()>20||!fam().some(p=>!p.away&&old1(p)))return;
  if(s.found?.length&&s.found[0].d<=day()){const F=s.found[0];for(const r of rooms){if(!r||r.cells<6)continue;let spot;const R=rooms.indexOf(r);for(let i=0;i<90&&!spot;i++){const x=irnd(0,LW-1),z=irnd(0,LD-1);if(roomAt(x,z)===R&&canPlace(F.k,x,z,i%4))spot=[x,z,i%4];}if(!spot)continue;const o=addObj(F.k,...spot);s.found.shift();lotVer++;refreshRooms();if(F.tale){o.tale=F.tale;note(twSay('tale-' + F.tale,{o:thing(F.k),p:F.by}),'🏺');}else note(twSay('sitfor-3'),'🎨');return;}if(day()>F.d+1){s.found.shift();pay(Math.round(OBJ[F.k].p*.3));note(twSay('found-0',{o:thing(F.k)}),'🏺');}}
  if(s.suit&&s.suit.d<=day()){const p=byId(s.suit.id),l=s.suit.l;s.suit=null;if(p?.hh){p.look={...p.look,top:p.g==='f'?'dress':'suit',topc:irnd(0,11),topd:l>1?1:0};if(p.g!=='f')p.look.bottom='trousers';freshRig(p);p.aspS=clamp(p.aspS+8+l*4);note(twSay('suit-' +(l>1?1:0),{p:p.first}),'🧵',p);remember(p,'🧵','Owns something made to measure',1);}}
}
/* ---------- after loading ---------- */
RESUME.tw=(p,k,id,v,n)=>{const o=objById(id);return o&&ACTS[k]?.ok(p,o)?twAct(k,o,v??undefined,false,n||undefined):null;};
RESUME.twgive=(p,id,k)=>{const q=byId(id);return q&&!q.away&&p.bag?.includes(k)?twGiveAct(q,k):null;};

/* ---------- holidays: only there ---------- */
/** walks out of the picture, is gone for a while and comes back */
function*twOff(p,mins,o){const x=p.x>LW / 2?LW+8:-8;if(!(yield*goto(p,[[x,LD+1]])))return false;p._hidden=true;yield*wait(p,mins,{pose:'idle',...o});p._hidden=false;yield*goto(p,[[14,LD-1]]);return true;}
twA('hike','Hike up the mountain','🥾',{fun:30},3,'spotting',{t:p=>1.5+p.pers.active*.45,w:'Stand on top of a mountain',wp:1200,wf:{knowledge:3,pleasure:3,growup:3,family:2},ok:p=>p.needs.energy>0,end:function*(p,o,s,A){if(!(yield*twOff(p,90,{r:{fun:.7,energy:-.25,hygiene:-.2},skill:'body',rate:.5})))return;const l=p.skills.body+rnd(5)>5?2:irnd(0,1);if(l===2){s.m='Stood on top of a mountain and could not see the house from there';p.aspS=clamp(p.aspS+8);}else twFun(p,'comfort',-20);twTell(p,'hike',l,{},'🥾',A);}});
twA('ski','Go skiing','🎿',{fun:44},3,'spotting',{t:p=>2+p.pers.active*.4,ok:p=>isWinter()&&p.needs.energy>0,end:function*(p,o,s,A){if(!(yield*twOff(p,70,{r:{fun:1.1,energy:-.25},skill:'body',rate:.7})))return;const l=p.skills.body>4?2:irnd(0,1);if(!l){bubble(p,'🤕');twFun(p,'comfort',-30);}twTell(p,'ski',l,{},'🎿',A);}});
twA('horn','Blow the long horn','📯',{fun:30},12,'longhorn',{r:{fun:1.6},sk:'creativity',rate:1,b:['📯','😤','🏔️'],t:p=>1.6+playful(p),pre:function*(p,o){p.face=angTo(p,...center(o));},tick:(p,o,dt)=>{if(chance(dt*.25)){snd('horn',p);const[x,z]=toWorld(o,-1.4,0);burst(x,.4,z,3,['#ffd98a'],{v:.8,up:.3,g:0,size:.08});}},end:function*(p,o,s,A){const l=twRoll(p,'creativity',3);twReact(p,l>1?'clap':'idle',l>1?'👏':'🙉',14);twTell(p,'horn',Math.min(l,2),{},'📯',A);}});
twA('milk','Milk the cow','🥛',{fun:16,hunger:10},16,'crouch',{r:{fun:.9,hunger:.8},sk:'cooking',rate:1,b:['🥛','🐄'],t:()=>2.2,end:function*(p,o,s,A){twTell(p,'milk',irnd(0,1),{},'🥛',A);}});
twA('cowtalk','Talk to the cow','🐄',{social:22,fun:10},12,'talk',{r:{social:1.4,fun:.5},b:['🐄','💬','🌼'],t:p=>1.4+p.pers.nice*.15,end:function*(p,o,s,A){twTell(p,'cowtalk',irnd(1,3),{},'🐄',A);}});
twA('bustour','Take the open-top bus','🚌',{fun:46},.1,'idle',{$:15,w:'See a foreign city from above',t:p=>4,end:function*(p,o,s,A){const[cx,cz]=center(o),n=present().filter(q=>q._bus===o.id).length,f=o.r*Math.PI / 2+Math.PI / 2,ex=cellOf(p);if(!(o._go>G.t-45))o._go=G.t+10;const b=o._go,at=t=>t<0?[cx,cz]:t<3?[cx,lerp(cz,LD+4,t / 3)]:t<13?[cx+60*((t-3) / 10)**2,LD+4]:t<26?[-60 +(cx+60)*(1 -(1 -(t-13) / 13)**2),LD+4]:[cx,lerp(LD+4,cz,Math.min(1,(t-26) / 3))];p._bus=o.id;p._on={o:{},si:[],exit:ex};p._tw=1;pose(p,'sit');try{while(G.t-b<29.5){const dt=yield,[x,z]=at(G.t-b);if(o._m)o._m.position.set(x,0,z);p.x=x-.65+n%4*.6;p.z=z +(n<4?.25:-.25);p._y=2.22;p.face=f;twFun(p,'fun',1.3*dt);if(chance(dt*.1)){bubble(p,pick(['🏛️','📸','🌆','👒']));if(p._pose==='sit')pose(p,chance(.4)?'whee':'sit');}}}finally{p._bus=0;p._tw=0;p._on=null;p._y=0;p.x=ex[0]+ .5;p.z=ex[1]+ .5;if(o._m&&!present().some(q=>q._bus===o.id))o._m.position.set(cx,0,cz);}twTell(p,'bustour',irnd(1,3),{},'🚌',A);}});
twA('sitfor','Have a portrait painted','🎨',{fun:18},28,'twpreen',{$:45,hh:1,r:{fun:.5},b:['🎨','😐','🤨'],t:p=>p.asp==='popularity'?2.5:.8,end:function*(p,o,s,A){const l=irnd(0,2);if(l)twAll('found',[]).push({k:'portrait',tale:0,d:day()});twTell(p,'sitfor',l,{},'🎨',A);}});
twA('lookout','Look through the telescope','🔭',{fun:18},9,'spotting',{r:{fun:1.2},b:['🔭','👀'],t:()=>1.8,end:function*(p,o,s,A){twTell(p,'lookout',irnd(1,3),{},'🔭',A);}});
twA('postcard','Write a postcard','✉️',{social:14},9,'read',{$:2,hh:1,ok:p=>!!G.out?.hol&&old1(p),r:{social:1},t:p=>p.hh&&!p._card?3:-9,end:function*(p,o,s,A){p._card=1;const q=others(p,q=>q.away&&!q.stray).sort((a,b)=>rel(p,b).l-rel(p,a).l)[0];if(!q)return;changeRel(q,p,7,3);twTell(p,'postcard',irnd(1,2),{q:q.first},'✉️',A);}});

/* ---------- holidays: the journey, the days there, coming home ---------- */
const TWTHING={shell:'souvshell',cow:'souvcow',tower:'souvtower',teddy:'bigteddy',cup:'pumpcup'},twHol=()=>G.out?.hol,twHolPrice=(k,n,d)=>PLACES[k].price*n*d+20*n;
/** hours pass on the way; what happens every hour still happens */
function twPass(mins){const e=G.t+mins;while(G.t<e){G.t=Math.min(e,(Math.floor(G.t / 60)+ 1)*60);const h=Math.floor(G.t / 60);if(h!==lastHour){lastHour=h;hourly(h%24);}}lastMin=Math.floor(G.t);}
/** o: { k, ids, d: days, pack: [things], wat: somebody waters the garden } */
function twHolStart(o){const P=PLACES[o.k],v=twHolPrice(o.k,o.ids.length,o.d)+(o.wat===2?25:0);if(G.money<v){note('Not enough money for that','💸');return;}travel(o.k,o.ids);if(!G.trip)return;pay(-v);G.trip.paid=(G.trip.paid||0)+ v;G.trip.hol=o;note(twSay('hol-go',{t:P.n}),'🧳');}
/** whoever died in town is remembered in the garden at home */
function twUrns(){for(const[who,name]of G.tw?.urn?.splice(0)||[])for(let i=0;i<400;i++){const x=irnd(1,LW-2),z=irnd(1,LD-2);if(!roomAt(x,z)&&canPlace('urn',x,z,0)){addObj('urn',x,z,0,0,{name,who,seen:day()});lotVer++;break;}}}
/** in a neighbour's house and on holiday one eats out of the fridge that stands there. The own groceries wait at home, and what comes every hour goes there */
function twLarder(on){const O=G?.out;if(!O)return;if(O.own!=null){if(!on){G.stock=O.own;delete O.own;}}else if(on&&(O.pl==='nb'||PLACES[O.pl].hol)){O.own=G.stock;G.stock=24;}}
buildHook('hourly',(g,...a)=>{twLarder(0);g(...a);twLarder(1);});
for(const x of[ACTS.groceries,PHONE.food]){const f=x.ok;x.ok=(...a)=>G.out?.own==null&&f(...a);}
buildHook('travelNow',(g,...a)=>{
  const T=G.trip,H=twHol(),to=T?.to||'home';for(const p of G.people)p._sw=0;const at=L,O=G.out&&L.objs.filter(o=>o.type==='urn'&&G.tree[o.who]);twLarder(0);g(...a);twLarder(1);if(L!==at){if(twD())twLeft(twD());if(O?.length)twAll('urn',[]).push(...O.map(o=>[o.who,o.name]));if(!G.out)twUrns();for(const p of G.people){p._tkite=p._tw=p._bus=p._dk=0;p._wh=null;p._hidden=false;}if(G.tw)G.tw.night=null;}if(T?.hol&&G.out){const o=T.hol;G.out.hol={pl:G.out.pl,d0:day(),until:(day()+ o.d)*1440+11*60,n:o.d,pack:o.pack,wat:o.wat,day:day(),adv:0};for(const p of fam())if(!p.away){p.hs=0;p._card=0;}twPass(110);for(const p of fam()){p._cur||(p._pose='idle');if(!p.away){p.offD=day();twFun(p,'fun',o.pack.includes('bread')?35:15);if(o.pack.includes('bread'))twFun(p,'hunger',40);}}note(twSay('hol-in-' + G.out.pl),PLACES[G.out.pl].ic);autosave(true);}
  if(H&&!G.out)twHolHome(H,fam().filter(p=>H.ids?.includes(p.id)));
});
/** one minute of a holiday; the place never closes, but the days there are counted */
function twHolTick(){
  const H=twHol(),l=fam().filter(p=>!p.away),D=day(),pl=G.out.pl;if(G.trip)return;for(const p of l){if(!H.ids?.includes(p.id))(H.ids||(H.ids=[])).push(p.id);p.offD=p.wDay=p.back=p.jDay=p.jBack=D;}
  if(G.t>=H.until){note(twSay('hol-end'),'🧳');travel('home',l.map(p=>p.id));return;}if(Math.floor(G.t)%10)return;const h=hour();
  if(H.day!==D&&h>=8.5){H.day=D;const i=irnd(0,3);note(twSay(`day-${pl}-${i}`),PLACES[pl].ic);H.rain=i?0:D;for(const p of l)twFun(p,'fun',i?12:H.pack.includes('rain')?8:-12);if(H.pack.includes('photo')&&chance(.7))moment('📸',twPic(pl),l,3,true);for(const p of l)if(!p.hs&&!H.pack.includes('toy')&&chance((kid(p)?.5:.12)+(p.age==='elder'?.1:0))){p.hs=1;note(twSay('hol-sick',{p:p.first}),'🏠',p);break;}}
  if(H.card!==D&&h>20&&h<23&&H.pack.includes('cards')&&l.length>1){H.card=D;for(const p of l){twFun(p,'fun',25);twFun(p,'social',25);bubble(p,'🃏');for(const q of l)q!==p&&changeRel(p,q,4,2);}note(twSay('hol-cards',{p:pick(l).first}),'🃏');}
  for(const p of l)if(p.hs){twFun(p,'fun',-1.2);if(chance(.15))bubble(p,'🏠');if(p._cur?.a.key?.startsWith('soc:hug')||p.needs.social>88)p.hs=0;}
  if(!H.adv&&D>H.d0&&h>10&&h<18&&!modal&&chance(.12)&&l.some(p=>old1(p)&&big(p)&&!p._hold)){H.adv=1;twAdv(pl);}
}
const twPic=pl=>({bay:'The whole family and one gull',alp:'In front of the mountains',brell:'Seven towers and the family'})[pl];
/** the way home: the garden, the bag, people who will write */
function twHolHome(H,who){
  const s=twS();twPass(100);const v=L.objs.filter(o=>o.type==='veg'&&o.g>0);if(v.length&&!H.wat){for(const o of v){o.g=0;vegShow(o);}}else for(const o of v){o.g=Math.min(5,o.g+H.n);vegShow(o);}note(twSay('home-' +(v.length?H.wat?2:0:1)),'🏡');for(const o of L.objs)if(OBJ[o.type].p>0&&o.dirt!=null&&chance(.3))o.dirt=Math.min(100,o.dirt+15);
  for(const p of who){remember(p,'🧳',twMem(H.pl),1);bump(p,'hol');ev(p,'holiday');p.aspS=clamp(p.aspS+10);p.hs=0;if(H.pl==='bay'&&p.bag&&!p.bag.includes('shell'))p.bag.push('shell');}
  const l=[];for(const q of G.people.filter(q=>q.twh===H.pl)){const p=who.filter(p=>(p.rel[q.id]?.d||0)>12).sort((a,b)=>b.rel[q.id].d-a.rel[q.id].d)[0];if(p)l.push({id:q.id,p:p.id,t:G.t+irnd(2,5)*1440,n:0});}(s.pen||(s.pen=[])).push(...l.slice(0,2));G.people=G.people.filter(q=>!q.twh||q.hh||q.hid||!q.stray||l.some(x=>x.id===q.id)||s.pen.some(x=>x.id===q.id)||dropRig(q._r));for(const p of G.people)for(const i in p.rel)if(!byId(+i)&&!G.tree[i])delete p.rel[i];chronicle('🧳',twMem(H.pl));
}
const twMem=pl=>({bay:'Holidays in Gull Bay, with sand in every shoe',alp:'Holidays at the Cowbell Hut, on first-name terms with a cow',brell:'Holidays in Brell, seen from the top of a bus'})[pl]||'Holidays';
/** friends from the holidays write, and in the end one of them stands at the door */
listen('hourly',(_,H)=>{const s=G.tw,l=s?.pen;if(!l?.length||G.out||G.trip||H<9||H>17)return;const x=l.find(x=>G.t>x.t);if(!x)return;const q=byId(x.id),p=byId(x.p);if(!q||!p?.hh||q.hh){l.splice(l.indexOf(x),1);return;}x.n++;x.t=G.t+irnd(5,9)*1440;if(x.n<4){letterFrom(q.first,twSay('pen-' + x.n,{p:p.first,q:q.first}));changeRel(p,q,5,4);changeRel(q,p,5,4);return;}l.splice(l.indexOf(x),1);delete q.stray;delete q.twh;bring(q,-8);q.visit=G.t+300;note(twSay('pen-4',{p:p.first,q:q.first}),'🧳',p);enqueue(q,{n:'Arrive',ic:'🚶',auto:true,gen:function*(a){yield*goto(a,[doorCell().inn],0,1);}});deed('penpal',[p.id,q.id]);});
{const F=GOALS.find(g=>g[0]==='five');F[1]='See six places in town';F[4]=()=>Object.keys(PLACES).filter(k=>G.been[k]).length>5;}
GOALS.push(['tw15','See every place in town','🧭',600,()=>Object.keys(PLACES).every(k=>G.been[k])],['twhol','Come home from a holiday','🧳',300,()=>anyFam(p=>p.st.hol)],['twtrain','See every engine of the Branch Line','🚂',400,()=>G.tw?.loco?.length>7]);
