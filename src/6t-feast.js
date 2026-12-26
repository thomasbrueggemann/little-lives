/*
   Food, garden, weather and feasts: the rules.
     G.fst   { crop: {kind: n}, left: [{i, n, q, d}], last: [dishes], honey, jam, comp,
               fam: {i, by, id, k: [who can do it]}, pln: the planned feast, … }
     p.ck    { f favourite dish, h hated dish, v no meat, c how often cooked, q best result, e how often eaten }
     food on a table is an object 'platter': colour = row in FOOD, n portions, q quality, u good until, f for everybody
*/
const FG=()=>{const f=G.fst||(G.fst={});return f.crop?f:Object.assign(f,{crop:{},left:[],last:[],honey:0,jam:0,comp:0,done:{},said:{},since:G.t / 1440|0,...f});};
const needs1=(p,k,n)=>{p.needs[k]=clamp(p.needs[k]+n);},yearNo=()=>Math.floor(day()/20);
/** a number between 0 and 1 that always stays the same for this person */
const quirkOf=(p,n)=>{let h=Math.imul(p.id*131+n*7919+17,2654435761)>>>0;h=Math.imul(h ^ h>>>15,2246822519)>>>0;return((h ^ h>>>13)>>>0)%9973 / 9973;};
/** true at most once in so many days: for lines nobody has asked for */
const sayOnce=(k,days)=>{const s=FG().said;if(s[k]>day()- days)return false;s[k]=day();return true;};
const sameRoom=(p,q,d=7)=>dist(p,q)<d&&roomAt(p.x,p.z)===roomAt(q.x,q.z),freeNow=q=>!q.away&&!q._hold&&!q._busySoc&&!asleep(q)&&!q.svc&&!q.ghost&&!q._dying;
const cellsAt=o=>{const b=OBJ[o.type].layer&&L.objs.find(q=>!OBJ[q.type].layer&&cellsOf(q).some(c=>c[0]===o.x&&c[1]===o.z));return cellsAround(b||o);};
const green=p=>(typeof hobbyLv==='function'?hobbyLv(p,'nature')*1.5:0)+ quirkOf(p,9)*8-1 +(p.age==='elder'?2:0);

/* who likes what */
const MEATY=i=>!FOOD[i].v;
function tasteOf(p){
  if(p.ck)return p.ck;const v=quirkOf(p,3)<(p.pers.nice>7?.24:.09)?1:0,l=FOOD.map((f,i)=>i).filter(i=>FOOD[i].at&&FOOD[i].at!=='j'&&FOOD[i].R[2]<8&&(!v||FOOD[i].v));let f=l[Math.floor(quirkOf(p,1)*l.length)],h=l[Math.floor(quirkOf(p,2)*l.length)];if(p.me?.f?.dish>=0&&!(v&&MEATY(p.me.f.dish)))f=p.me.f.dish;if(h===f)h=l[(l.indexOf(f)+ 7)%l.length];
  const t=p.ck={f,h,v,c:{},q:{},e:{}};for(let i=0;i<12;i++)if(p.rec>>i&1)t.c[i]=1;return t;
}
const likesDish=(p,i)=>{const t=tasteOf(p),f=FOOD[i];return i===t.f?2.6:i===t.h?-2.6:t.v&&!f.v?-2.4:(['child','toddler'].includes(p.age)&& /cabbage|spinach|courgette|leek/.test(f.crop||'')?-1:0)+(/t|k/.test(f.at)&&p.age==='child'?1:0)+ quirkOf(p,40+i)*1.6-.8;};
/** "Paella", or "Paella à la Ada" when it is the recipe of the family */
const dishName=i=>{const F=G.fst?.fam;return F?.i===i?`${FOOD[i].R[0]} à la ${F.by}`:FOOD[i].R[0];};
const dishWord=q=>q<1?'burnt':q<2.2?'edible':q<6?'':q<9?'very good':'splendid',dishTold=(i,q)=>dishWord(q)?`${dishName(i)}, ${dishWord(q)}`:dishName(i);
const canDish=(p,i)=>FOOD[i].R[2]<=p.skills.cooking +(G.fst?.fam?.i===i&&G.fst.fam.k.includes(p.id)?2:0),dishSeason=i=>FOOD[i].S===seasonNow();
const cropFor=i=>{const k=FOOD[i].crop,c=G.out?.own!=null?{}:FG().crop,l=k==='berry'?Object.keys(BUSH).concat('strawberry'):[k];return k&&l.find(k=>c[k]>=1);};
/** portions of groceries it takes; what comes from the garden saves two */
const dishCost=(i,all)=>Math.max(1,(all?FOOD[i].$:Math.ceil(FOOD[i].$ / 3))-(cropFor(i)?all?2:1:0));
const mealOf=(h=hour())=>h<10.6?'b':h<15.5?'l':'d';
/** what somebody would cook when nobody chooses for them: what they can do, what the others like, what is in season, not the same every day */
function pickDish(p,all,at=mealOf()){
  const F=FG(),eat1=all?fam().filter(q=>!q.away&&big(q)):[p],hot=stoveReady();let l=[];
  for(let i=0;i<FOOD.length;i++){const f=FOOD[i];if(!(hot?f.at.includes(at):f.raw&& /[lb]/.test(f.at))||!canDish(p,i)||dishCost(i,all)>G.stock)continue;const w=2+f.R[2]*.55 +(dishSeason(i)?1.6:f.S?-1:0)+(cropFor(i)?2:0)+ eat1.reduce((s,q)=>s+likesDish(q,i),0) / (eat1.length||1)*1.3 +(F.fam?.i===i?1:0)-(F.last.includes(i)?3.4:0)+(tasteOf(p).c[i]?0:.5)+(f.R[4]- 70)*.02;l.push([Math.max(.2,w)**2,i]);}
  if(!l.length)return!hot?FOODN['Garden salad']:at==='b'?14:0;l=l.sort((a,b)=>b[0]- a[0]).slice(0,7);let r=rnd()*l.reduce((s,e)=>s+e[0],0);return(l.find(e=>(r -=e[0])<0)||l[0])[1];
}
/** how good it gets: 0.8 burnt, about 5 a decent meal, from 9 on people talk about it */
function dishResult(p,i,st,crop){
  const f=FOOD[i],R=f.R,s=p.skills.cooking,t=tasteOf(p);if(!f.raw&&chance(clamp(.1-s*.012 +(R[2]>s-1?.03:0)+(p._mood<-20?.05:0),0,.2) / ((st&&Qo(st))||1))&&!p._help)return .8;
  return 1.4+R[2]*.55+s*.45 +(st&&Qo(st)>1?1:0)+(crop?.9:0)+(dishSeason(i)?.4:0)+ Math.min(1,(t.c[i]||0)*.2)+(G.fst?.fam?.i===i?1:0)+(p._help?.8:0)+ rnd(-.8,.8);
}
function didCook(p,i,q){
  const t=tasteOf(p),n=t.c[i]||0,F=FG();t.c[i]=n+1;t.q[i]=Math.max(t.q[i]||0,Math.round(q*10) / 10);if(i<12)p.rec=(p.rec||0)|1<<i;if(!n)ev(p,'newdish');ev(p,'cook');bump(p,'dishes');F.last=[i,...F.last.filter(x=>x!==i)].slice(0,9);if(!p.hh)return;
  if(q<1){burst(p.x+sin(p.face)*.6,1.2,p.z+cos(p.face)*.6,22,['#3a3a3a','#6a6a6a'],{v:.5,up:1.1,g:-.2,size:.26,glow:.3,life:2});bubble(p,'🔥');grimace(p,'sad',6);}
  if(q>=9&&n===0)remember(p,FOOD[i].R[1],`Cooked ${FOOD[i].R[0]} for the first time, and it was splendid`,1);
  if(!F.fam&&grown(p)&&n>=4&&q>=7&&fam().length>1){F.fam={i,by:p.first,id:p.id,k:[p.id],d:day()+ 1};const T=`${dishName(i)} is the recipe of the family now`;note(T,'📜',p);chronicle('📜',T);remember(p,'📜',T,1);snd('want');deed('famrec',[p.id]);}
}
function*chopAt(p,i){
  const c=L.objs.filter(o=>isA(o,'counter')&&dist(p,{x:o.x+.5,z:o.z+.5})<7&&roomAt(o.x,o.z)===roomAt(p.x,p.z)&&!L.objs.some(q=>q.x===o.x&&q.z===o.z&&q.y)).sort((a,b)=>way(p,a)- way(p,b))[0];if(!c||!(yield*goto(p,cellsAround(c))))return;const[x,z]=center(c);p.face=angTo(p,x,z);p._use=c;
  const cols=[...FOOD[i].look[0].matchAll(/ [a-z](\w)/g)].map(m=>FCOL[m[1]]).filter(Boolean);yield*wait(p,4,{pose:'cook',prop:'knife',skill:'cooking',tick:dt=>{if(chance(dt*4))burst(x,.95,z,1,cols.length?cols:['#fff'],{v:.4,up:.7,size:.035,g:4,life:.5});if(chance(dt*1.4))snd('mince',p);}});
}
function boardFor(p,st){
  const free=o=>!L.objs.some(q=>q.type==='platter'&&cellsOf(o).some(c=>c[0]===q.x&&c[1]===q.z)),near=l=>l.filter(o=>free(o)&&lvl(o.z)===lvl(p.z)&&way(p,o)<26).sort((a,b)=>way(p,a)- way(p,b)).find(o=>canReach(p,o)),out=st&&!roomAt(st.x,st.z),T=L.objs.filter(o=>['table','desk'].includes(asT(o))&&o.type!=='desk'&&(!out||!roomAt(o.x,o.z)));
  const o=near(T.filter(o=>L.objs.some(c=>isA(c,'chair')&&abs(c.x-o.x)<3&&abs(c.z-o.z)<3)))||near(T)||near(L.objs.filter(o=>isA(o,'counter')&&!L.objs.some(q=>q.y&&q.x===o.x&&q.z===o.z)));if(o)return[o,isA(o,'counter')?.9:.77];return st?[st,isA(st,'grill')?.82:.94]:null;
}
/** those of the places l (in the world) on o where neither its own vase, cups or doily nor the edge is within r of the middle; all of them when there is none */
const bareL={};
function bareOn(o,y,l,r=.17){
  const[cx,cz]=center(o),c=cos(o.r*Math.PI/2),s=-sin(o.r*Math.PI/2),ok=([x,z])=>{const u=(x-cx)*c+(z-cz)*s,v=(z-cz)*c-(x-cx)*s;return bareL[[o.type,u.toFixed(2),v.toFixed(2),r]]??=(()=>{const m=petModel(o);for(let i=0;i<13;i++){const e=i>11?0:i%3?r:r*.5;if(abs(petFeel(m,u+cos(i*.5236)*e,v+sin(i*.5236)*e,3)- y)>.035)return false;}return true;})();},b=l.filter(ok);return b.length?b:l;
}
function putPlatter(o,y,i,n,q,x){
  const[cx,cz]=center(o),l=cellsOf(o),on=L.objs.filter(q=>q.y&&l.some(c=>c[0]===q.x&&c[1]===q.z)).map(q=>[q.x+.5 +(q.ox||0),q.z+.5 +(q.oz||0)]),far=p=>Math.min(9,...on.map(e=>Math.hypot(e[0]- p[0],e[1]- p[1])));
  const[fw,fd]=foot(o),[px,pz]=bareOn(o,y,[[cx,cz],...(fw>1?[[cx+.36,cz],[cx-.36,cz]]:fd>1?[[cx,cz+.36],[cx,cz-.36]]:[]),...l.map(c=>[cx +(c[0]+ .5-cx)*.9,cz +(c[1]+ .5-cz)*.9])]).sort((a,b)=>far(b)- far(a))[0],c=l.sort((a,b)=>Math.hypot(a[0]+ .5-px,a[1]+ .5-pz)- Math.hypot(b[0]+ .5-px,b[1]+ .5-pz))[0];return addObj('platter',c[0],c[1],o.r,i,{y,ox:px-c[0]- .5,oz:pz-c[1]- .5,n,q,u:G.t+1300,...x});
}
{
  const f=serveFood;serveFood=function*(p,at,amt,q,n,label,ic){
    let i=dishOf(label),b=null;if(i>=0&&!G.out&&p){const st=L.objs.find(o=>at.length&&cellsAround(o).some(c=>c[0]===at[0][0]&&c[1]===at[0][1])&&(isA(o,'stove')||isA(o,'grill')));b=boardFor(p,st);if(b&&!isA(b[0],'stove')&&!isA(b[0],'grill')){p._dish=i;p._carry='plate';let there=0;try{const ok=yield*goto(p,cellsAround(b[0]));p._carry=null;if(ok){p.face=angTo(p,...center(b[0]));yield*wait(p,1,{pose:'cook'});}there=1;}finally{if(!there&&st&&L.objs.includes(st))putPlatter(st,isA(st,'grill')?.82:.94,i,n,q,{by:p.id});}}p._dish=null;}
    const was=G.food&&G.food.o&&objById(G.food.o);if(was)was.f=0;const sp=G.food?.n>0&&G.t<G.food.until;if(sp&&was)was.n=G.food.n;
    yield*f(p,b&&L.objs.includes(b[0])?cellsAround(b[0]):at,amt,q,n,i>=0?dishName(i)+(dishWord(q)?` (${dishWord(q)})`:''):label,ic);if(i<0)return;G.food.i=i;G.food.dish=label;if(b&&L.objs.includes(b[0]))G.food.o=putPlatter(b[0],b[1],i,n,q,{f:1,by:p.id}).id;
  };
}
{const f=grabFood;grabFood=function*(p){const F=G.food;if(F?.i!=null)p._dish=F.i;try{yield*f(p);}finally{p._dish=null;}};}
{
  const f=eat;eat=function*(p,amt,q,key){
    const i=p._dish;if(i==null||!FOOD[i]||p.age==='baby')return yield*f(p,amt,q,key);const k=likesDish(p,i);if(p._r)p._r._d=i;if(k<-2)amt*=.8;
    yield*f(p,amt,clamp(q+k*.8,.4,14),key);p._dish=null;ateDish(p,i,q,k);
  };
}
buildHook('finish',(g,p,c)=>{g(p,c);if(!p._cur)p._dish=null;});
function ateDish(p,i,q,k){
  const t=tasteOf(p),N=FOOD[i].R[0];t.e[i]=(t.e[i]||0)+ 1;if(!p.hh)return;if(i===t.f){bubble(p,'❤️');p._smile=G.t+12;needs1(p,'fun',10);ev(p,'favdish');if(!t.kf){t.kf=1;note(`${p.first} has found a favourite dish: ${N}`,'❤️',p);}}
  else if(t.v&&MEATY(i)){bubble(p,'🥦');if(!t.kv){t.kv=1;note(`${p.first} eats no meat and no fish, and has now eaten a plate of parsley`,'🥦',p);}}
  else if(i===t.h){bubble(p,'🤢');grimace(p,'disgust',5);if(!t.kh){t.kh=1;note(`${p.first} cannot stand this: ${N}`,'🤢',p);}}
  else if(q>=8&&t.e[i]>=5&&chance(.3)){t.f=i;t.kf=1;remember(p,'❤️',`Changed the favourite dish: ${N}`,1);note(`${p.first} has a new favourite dish: ${N}`,'❤️',p);}
}

/* cooking */
/** two of what the garden gave, or the last one: what was taken, so that a dish that starts again after loading can give it back */
const cropOut=k=>{if(!k)return 0;const C=FG().crop,n=Math.min(2,C[k]);C[k]-=n;return[k,n];},cropBack=c=>{if(c){const C=FG().crop;C[c[0]]=(C[c[0]]||0)+c[1];}};
function*cookDish(p,o,R,A,all){
  const i=R?dishOf(R):pickDish(p,all),f=FOOD[i]||FOOD[0],c=dishCost(i,all),fr=all?nearest(p,'fridge'):o;R=f.R;if(!f.raw&&!stoveReady()){bubble(p,'🤷');return;}if(!fr||!(yield*use(p,fr)))return;if(G.stock<c){bubble(p,'🕸️');return;}
  const k=cropFor(i),cr=cropOut(k);snd('open',p);G.stock -=c;A.save=['choice',all?'dinner':'meal',o.id,R[0],c,cr];yield*wait(p,3,{pose:'cook'});p._dish=i;let st=null;
  try{
    if(!all||mealOf()!=='b')yield*chopAt(p,i);p._carry='plate';if(!f.raw){st=isA(o,'stove')&&!o.broken&&!o.fire?o:nearest(p,'stove');if(!st){G.stock+=c;cropBack(cr);}if(!st||!(yield*cookAt(p,st,R[3]*(all?.85:.6))))return;if(f.oven){snd('open',p);yield*wait(p,1.6,{pose:'crouch'});}}else yield*wait(p,R[3]*.4,{pose:'cook',prop:'plate'});
  }finally{p._carry=null;if(!st&&!f.raw)p._dish=null;}
  const q=dishResult(p,i,st,k);p._help=0;didCook(p,i,q);if(!all){A.save=['fdish',i,q];p._dish=i;yield*eat(p,R[4],q);return;}
  A.save=null;p._dish=null;yield*serveFood(p,cellsAround(st||fr),R[4],q,8,R[0],R[1]);yield*grabFood(p);
}
RESUME.fdish=(p,i,q)=>({n:'Eat',ic:'🍽️',auto:false,save:['fdish',i,q],gen:a=>{a._dish=i;return eat(a,FOOD[i].R[4],q);}});
{
  const h=()=>L.objs.some(o=>isA(o,'fridge')),cook=p=>big(p)&&p.age!=='child';Object.assign(ACTS.meal,{ok:p=>cook(p)&&G.stock>=1&&(stoveReady()||G.stock>=2),gen:(p,o,R,A)=>cookDish(p,o,R,A)});
  Object.assign(ACTS.dinner,{nm:()=>mealOf()==='b'?'Make breakfast for everyone':'Cook dinner for everyone',icf:()=>mealOf()==='b'?'🍳':'🍲',ok:p=>cook(p)&&stoveReady()&&G.stock>=4&&h(),gen:(p,o,R,A)=>cookDish(p,o,R,A,1)});
}
{ // the grill: four dishes, dry weather, and not every evening
  const G0=ACTS.grill,l=()=>FOOD.map((f,i)=>i).filter(i=>FOOD[i].fire),f=G0.auto;Object.assign(G0,{auto:(p,o)=>raining()||snowing()||wxTemp()<7?-99:f(p,o)-(G.t -(G.fst?.gr??-9e9)<3000?14:0)+(WX.S==='summer'?3:0),
    to:(p,o)=>l().map(i=>({n:dishName(i),ic:FOOD[i].R[1],f:()=>order(objAct('grill',o,false,FOOD[i].R))})),*gen(p,o,R,A){
      if(G.out)pay(-25);else{if(G.stock<5)return;G.stock -=5;}const F=FG(),eaters=G.out?[p]:fam(),i=R?dishOf(R):l().map(i=>[rnd(4)+ eaters.reduce((s,q)=>s+likesDish(q,i),0) / eaters.length -(F.last.includes(i)?2:0)+(cropFor(i)?1.5:0),i]).sort((a,b)=>b[0]- a[0])[0][1],k=cropFor(i);A.save=['grill',o.id,G.out?0:5,G.out?25:0,FOOD[i].R[0]];
      p._dish=i;const ok=yield*cookAt(p,o,26);p._dish=null;if(!ok)return;A.save=null;F.gr=G.t;cropOut(k);const q=dishResult(p,i,o,k);didCook(p,i,q);yield*serveFood(p,cellsAround(o),82,q,8,FOOD[i].R[0],FOOD[i].R[1]);yield*grabFood(p);}});
}
ACTS.groceries.auto=p=>G.stock<11&&big(p)&&p.age!=='child'?60:-99; // good dishes need more than a slice of bread
/** meals that already stand on the tables, bread and biscuits do not count, and in the morning only breakfast: whoever sees them does not start to cook */
const laidAt=[-1,0,null,0],laid=p=>{if(laidAt[0]!==G.t||laidAt[2]!==L||laidAt[3]!==p.id){laidAt[0]=G.t;laidAt[2]=L;laidAt[3]=p.id;let n=0;const at=mealOf()==='b'?/b/:/[ldb]/;for(const o of L.objs)if(o.type==='platter'&&!o.bad&&FOOD[o.c]?.R[4]>=50&&at.test(FOOD[o.c].at)&&!(p._bad[o.id]>G.t-90)&&canReach(p,o))n +=o.n;laidAt[1]=n;}return laidAt[1];};
/** the bus or work comes before the food would be ready */
const offBefore=p=>{const h=hour(),at=[schoolAge(p)&&isSchoolDay()&&p.wDay!==day()?7.4:99,p.job&&workday(p)&&p.jDay!==day()?jobH(p)[0]-.7:99];return at.some(t=>h<t+1&&h>t-.55);};
/** a pupil who has to go soon and has not eaten yet: breakfast comes before the paper and the bed */
const schoolFirst=()=>hour()<7.2&&mealOf()==='b'&&isSchoolDay()&&hungry().some(q=>schoolAge(q)&&q.wDay!==day())?18:0;
for(const k of['meal','dinner','snack','grill']){const f=ACTS[k].auto;ACTS[k].auto=(p,o)=>(k==='dinner'||k==='grill')&&offBefore(p)?-99:p.needs.hunger>-50&&laid(p)>(k==='dinner'||k==='grill'||G.event?Math.max(5,hungry().length):1)||k==='grill'&&G.event?.bride===p.id?-99:f(p,o)+(k==='dinner'?schoolFirst():0);}
for(const k of['meal','dinner'])ACTS[k].to=(p,o)=>{ // the best for this time of day first, then the book
  const at=mealOf(),l=FOOD.map((f,i)=>i).filter(i=>(stoveReady()?FOOD[i].at.includes(at):FOOD[i].raw&&FOOD[i].at!=='j')&&canDish(p,i)&&dishCost(i,k==='dinner')<=G.stock).map(i=>[likesDish(p,i)+ FOOD[i].R[2]*.6 +(dishSeason(i)?1.5:0)+(cropFor(i)?2:0)+(tasteOf(p).c[i]?0:.5),i]).sort((a,b)=>b[0]- a[0]).slice(0,6).map(([,i])=>({n:dishName(i),ic:FOOD[i].R[1],f:()=>order(objAct(k,o,false,FOOD[i].R))}));
  return[...l,{n:'Cookbook',ic:'📖',f:()=>openCookbook(p,o,k)}];
};
Object.assign(ACTS,{
  cookbook:{n:'Cookbook',ic:'📖',ok:p=>big(p)&&p.hh&&!G.out,*gen(p,o){openCookbook(p,o,'dinner');}},
  helpself:{n:'Have some',nm:(p,o)=>`Have some: ${dishName(o.c)}`,ic:'🍽️',icf:o=>FOOD[o.c]?.R[1]||'🍽️',ad:{hunger:34,fun:6},v:1,auto:(p,o)=>likesDish(p,o.c)*2-4 +(/[ldb]/.test(FOOD[o.c].at)?(p.needs.hunger<0?20:mealtime()&&p.needs.hunger<60?9:0)+(FOOD[o.c].R[4]>=50&&p.needs.hunger<lineOf(p,'hunger')?36*pull(p.needs.hunger)+4:0):0)+(/t|k/.test(FOOD[o.c].at)&&p.needs.hunger<80&&!(p._cake>G.t-300)?5:0),ok:(p,o)=>p.age!=='baby'&&o.n>0&&!(o.f&&G.food?.o===o.id&&G.t<G.food.until)&&!o.bad&&!(p._hold),*gen(p,o){
    if(!(yield*goto(p,cellsAt(o),0,1))||!L.objs.includes(o)||o.n<1)return;p._cake=G.t;const cake=!/[ldbs]/.test(FOOD[o.c].at),q=o.q;p._dish=o.c;p.face=angTo(p,o.x+.5 +(o.ox||0),o.z+.5 +(o.oz||0));yield*wait(p,1.5,{pose:'cook'});takeOne(o);yield*eat(p,(FOOD[o.c].R[4]||55)*(cake?1:.85),q*(o.f===0?.85:1));}},
  putaway:{n:'Clear the table',nm:(p,o)=>o.bad?'Throw it away':'Put the rest in the fridge',ic:'🥡',ad:{room:1},auto:(p,o)=>o.bad?14:p.pers.neat>3&&G.t>o.u-900?p.pers.neat:-99,ok:(p,o)=>big(p)&&p.hh&&!(o.f&&G.food?.o===o.id&&G.t<G.food.until),*gen(p,o){
    if(!(yield*goto(p,cellsAt(o)))||!L.objs.includes(o))return;const i=o.c,bad=o.bad;p._dish=i;p._carry='plate';yield*wait(p,1.5,{pose:'cook'});if(!L.objs.includes(o)){p._carry=null;return;}const n=o.n,q=o.q,f=nearest(p,'fridge');removeObj(o);if(f&&!bad){FG().left.push({i,n,q,d:day()});if(FG().left.length>5)FG().left.shift();}/* counted now: nothing is lost on the way */try{if(f&&!bad){if(yield*use(p,f))yield*wait(p,1.5,{pose:'cook'});}else yield*washUp(p);}finally{p._carry=null;p._dish=null;}}},
  leftovers:{n:'Eat leftovers',nm:()=>`Eat leftovers: ${dishName(oldLeft().i)}`,ic:'🥡',ad:{hunger:60},auto:p=>supperSoon(p)&&p.needs.hunger>-20?-99:(p.pers.neat-4)*.8 +(mealtime()?0:5),ok:p=>p.age!=='baby'&&p.hh&&!G.out&&FG().left.length>0,*gen(p,o){
    if(!(yield*use(p,o)))return;const l=oldLeft();if(!l)return;snd('open',p);if(--l.n<1)FG().left.splice(FG().left.indexOf(l),1);yield*wait(p,3,{pose:'cook'});const age=day()- l.d;p._dish=l.i;yield*eat(p,Math.max(66,FOOD[l.i].R[4]),Math.max(1.6,l.q*.85-age*.6));if(age>2&&chance(.4)&&catchIll(p,'belly'))note(`${p.first} should not have eaten that. It was from last week`,'🤢',p,1);}},
  tea:{n:'Make a pot of tea',nm:()=>hour()<11?'Make a pot of coffee':'Make a pot of tea',ic:'🫖',ad:{comfort:12,social:10,energy:8},auto:p=>(hour()>14.8&&hour()<17.5?4:hour()<10&&hour()>6?1:-5)+(p.age==='elder'?3:0)+(wxTemp()<6?2:0)+(WX.rain>.3?1.5:0)-(G.t -(G.fst?.tea??-9e9)<700?20:0),ok:p=>big(p)&&p.age!=='child'&&stoveReady(),*gen(p,o){
    if(!(yield*use(p,o)))return;FG().tea=G.t;const nm=hour()<11;snd('water',p);yield*wait(p,6,{pose:'cook',tick:dt=>{if(chance(dt*1.5))burst(o.x+.5,1.15,o.z+.5,1,['#ffffff'],{v:.1,up:.5,g:-.1,size:.14,glow:.5,life:1.2});}});snd('kettle',p);
    for(const q of present().filter(q=>q!==p&&big(q)&&(nm?q.age!=='child':1)&&freeNow(q)&&!atStove(q)&&dist(p,q)<12&&(!q._cur||q._cur.a.auto)).slice(0,4))enqueue(q,{n:nm?'Have a cup of coffee':'Have a cup of tea',ic:nm?'☕':'🫖',auto:false,gen:cuppa});yield*cuppa(p);}},
  bake:{n:'Bake something',ic:'🧁',ad:{fun:12,hunger:4},auto:p=>(G.t -(G.fst?.bk??-9e9)<2100||G.stock<10||hour()<9||hour()>19?-99:p.skills.cooking*.3+quirkOf(p,11)*5-1 +(WX.rain+WX.snow>.3?2:0)),ok:(p,o)=>big(p)&&p.hh&&!G.out&&!o.broken&&!o.fire&&!o.oven&&G.stock>=2&&FOOD.some((f,i)=>f.at.includes('k')&&canDish(p,i)),to:(p,o)=>bakes(p).map(i=>({n:dishName(i),ic:FOOD[i].R[1],f:()=>order(objAct('bake',o,false,FOOD[i].R))})),*gen(p,o,R,A){
    const l=bakes(p),i=R?dishOf(R):l.length&&pick(l.slice(0,6)),c=dishCost(i,1),f=nearest(p,'fridge');if(!l.length||!f||!(yield*use(p,f))||G.stock<c)return;const k=cropFor(i),cr=cropOut(k);G.stock -=c;snd('open',p);A.save=['choice','bake',o.id,FOOD[i].R[0],c,cr];yield*wait(p,2,{pose:'cook'});p._dish=i;yield*chopAt(p,i);p._dish=null;
    if(!(yield*use(p,o))||o.oven){G.stock +=c;cropBack(cr);return;}yield*wait(p,8,{pose:'cook',skill:'cooking',rate:1.2,tick:dt=>{if(chance(dt*2))burst(o.x+.5,1,o.z+.6,1,['#fffdf5'],{v:.4,up:.3,size:.1,g:.6,glow:.4,life:.9});}});yield*wait(p,1.6,{pose:'crouch'});snd('open',p);A.save=null;FG().bk=G.t;const q=dishResult(p,i,o,k);o.oven={i,t:G.t+FOOD[i].R[3]*.8,by:p.id,q:q<1?4:q};bubble(p,'⏲️');needs1(p,'fun',12);}},
  takeout:{n:'Take it out of the oven',nm:(p,o)=>`Take it out of the oven: ${FOOD[o.oven.i].R[0]}`,ic:'🧤',ad:{fun:4},auto:()=>32,ok:(p,o)=>big(p)&&p.hh&&o.oven&&G.t>=o.oven.t-1,*gen(p,o){
    if(!(yield*use(p,o))||!o.oven)return;const V=o.oven,by=byId(V.by)||p;yield*wait(p,1.4,{pose:'crouch'});o.oven=null;const q=G.t>V.t+50?.8:V.q;snd('open',p);didCook(by,V.i,q);const b=boardFor(p,o);p._dish=V.i;p._carry='plate';let there=0;try{if(b&&b[0]!==o)yield*goto(p,cellsAround(b[0]));there=1;}finally{p._carry=null;p._dish=null;const[t,y]=there&&b&&L.objs.includes(b[0])?b:[o,.94];if(L.objs.includes(t))putPlatter(t,y,V.i,V.i===JAM?1:8,q,{by:by.id,u:G.t+2800});}snd('dinner');note(q<1?`${dishTold(V.i, q)}. The smoke was very punctual`:`Fresh from the oven: ${dishTold(V.i, q)}`,FOOD[V.i].R[1],by,q<1);}},
  helpcook:{n:'Help with the cooking',ic:'🥄',ad:{social:16,fun:10},auto:p=>quirkOf(p,12)*6-2 +(p.age==='child'?2:0),ok:(p,o)=>big(p)&&!!cookAtO(o,p),*gen(p,o){
    const q=cookAtO(o,p);if(!q||!(yield*goto(p,cellsAround(o))))return;const a=q._cur?.a;p.face=angTo(p,o.x+.5,o.z+.5);q._help=p.id;bubble(p,'🥄');let n=0;yield*wait(p,40,{pose:'cook',prop:'knife',skill:'cooking',rate:1.3,r:{social:1.4,fun:.7},tick:dt=>{q.needs.social=clamp(q.needs.social+dt);n +=dt;if(chance(dt*.16)){const s=chance(.5)?p:q;bubble(s,pick(['🧂','😄','🥄','🧅']));babble(s,'');}},until:()=>q._cur?.a!==a||q.away});if(n>6){changeRel(p,q,5,2);if(p.age==='child'&&!p.ck?.hc){tasteOf(p).hc=1;remember(p,'🥄',`Stirred the first pot, with ${q.first}`,1);}}}},
  makejam:{n:'Make jam',ic:'🍯',ad:{fun:8},auto:p=>green(p)+ 2,ok:(p,o)=>big(p)&&p.hh&&!G.out&&!o.broken&&!o.oven&&p.age!=='child'&&berriesIn()>=6,*gen(p,o){
    if(!(yield*use(p,o)))return;p._dish=JAM;yield*wait(p,24,{pose:'cook',prop:'pan',skill:'cooking',tick:dt=>{if(chance(dt*1.5))burst(o.x+.5,1.1,o.z+.5,1,['#e8b0c8'],{v:.1,up:.5,g:-.1,size:.16,glow:.5,life:1.4});}});p._dish=null;const C=FG().crop;let n=0;for(const k of[...Object.keys(BUSH),'strawberry','cherry','plum']){const t=Math.min(C[k]||0,12-n);n +=t;if(t)C[k]-=t;}if(n<3)return;const j=Math.max(1,Math.floor(n / 3));FG().jam +=j;note(`${p.first} has filled the jars: ${j}. The kitchen sticks to everybody`,'🍯',p);ev(p,'cook');if(FG().jam>6&&workSell('jam',9*(FG().jam-6),p))FG().jam=6;}},
});
const oldLeft=()=>FG().left.reduce((a,b)=>!a||b.d<a.d?b:a,null),berriesIn=()=>{const C=FG().crop;return[...Object.keys(BUSH),'strawberry','cherry','plum'].reduce((s,k)=>s +(C[k]||0),0);};
const cookAtO=(o,p)=>G.people.find(q=>q!==p&&!q.away&&q._use===o&&['dinner','bake','soup'].includes(q._cur?.a.key)&&/(^|:)cook$/.test(q._pose)&&!G.people.some(w=>w!==p&&w._cur?.a.key==='helpcook'));
const bakes=p=>FOOD.map((f,i)=>i).filter(i=>FOOD[i].at.includes('k')&&canDish(p,i)&&dishCost(i,1)<=G.stock).map(i=>[(dishSeason(i)?2:0)+(cropFor(i)?2:0)+ likesDish(p,i)+(FG().last.includes(i)?-3:0)+ rnd(),i]).sort((a,b)=>b[0]- a[0]).map(e=>e[1]);
function takeOne(o){o.n--;if(o.n<1)removeObj(o);}
function*cuppa(p){const s=findSeat(p),ok=s&&(yield*use(p,s.o,s.si));if(!ok)yield*ownSpot(p);yield*wait(p,14,{pose:ok?'siteat':'drink',prop:'cup',r:{comfort:ok?1.4:.6,energy:hour()<11?1:.4,social:.6,bladder:-1},tick:dt=>{if(chance(dt*.12))bubble(p,pick(['☕','😌','💬']));}});}
for(const t in OBJ){const a=OBJ[t].acts;if(!a)continue;if(OBJ[t].as==='stove'||t==='stove')a.push('helpcook','takeout','bake','tea','makejam');if(OBJ[t].as==='fridge'||t==='fridge')a.push('leftovers','cookbook');}
Object.assign(TASTE,{bake:p=>1+p.skills.cooking*.2,helpcook:()=>1,tea:()=>.6});
/** the dish somebody carries, eats or stirs is the one that was cooked */
{const f=setProp;setProp=function(r,name){if(r.propName===name)return;f(r,name);if(name!=='plate'&&name!=='pan'||!r.prop||!G)return;const i=G.people.find(q=>q._r===r)?._dish;if(i==null||!FOOD[i])return;r.prop.clear();r.prop.add((name==='pan'?panModel(i):foodModel(i)).clone());};}
SOCIAL.famrec={n:'Show the family recipe',ic:'📜',cat:'Friendly',base:90,up:[7,5],down:[-2,0],dur:22,b:['📜','🧂','🥄'],if:(p,q)=>{const F=G.fst?.fam;return!!F&&F.k.includes(p.id)&&!F.k.includes(q.id)&&q.hh&&big(q);}};
{const f=ev;ev=function(p,k,a){f(p,k,a);if(k==='soc:famrec'){const F=G.fst?.fam,q=byId(a);if(!F||!q||F.k.includes(q.id)||!F.k.includes(p.id))return;F.k.push(q.id);const T=`${q.first} can cook it now: ${dishName(F.i)}`;note(T,'📜',q);chronicle('📜',T);remember(q,'📜',`Learned the secret from ${p.first}: ${dishName(F.i)}`,1);ev(p,'famrec');}};}

let fedAt=[]; // the meal of a minute ago: tick() takes an eaten one away before anybody here sees it
function foodMinute(){
  const F=G.food,[E,l]=fedAt,e=E&&E!==F&&l===L&&objById(E.o);fedAt=[F,L];if(e?.f){if(E.n<1)removeObj(e);else e.n=E.n;}
  const o=F?.o&&objById(F.o);if(F?.o&&!o)F.o=null;if(o)o.n=F.n;for(const o of L.objs)if(o.type==='platter'&&o.f&&F?.o!==o.id)o.f=0; // from here on it is a rest: it goes off, and somebody clears it away
  for(const o of L.objs){if(o.type==='platter'&&!o.f){if(!o.bad&&G.t>o.u)o.bad=1;if(o.bad&&chance(.5))burst(o.x+.5 +(o.ox||0),(o.y||.8)+ .2,o.z+.5 +(o.oz||0),1,['#222222'],{v:.5,up:.1,g:0,size:.025,life:2});if(o.bad&&G.t>o.u+1500){removeObj(o);break;}}if(o.oven){if(chance(.35))burst(o.x+.5,1.05,o.z+.5,1,[G.t>o.oven.t+40?'#555555':'#fff4dc'],{v:.1,up:.5,g:-.1,size:.2,glow:.5,life:1.6});if(!o.oven.r&&G.t>o.oven.t){o.oven.r=1;snd('timer');}if(o.oven.t<G.t-400)o.oven=null;}}
}
function foodNight(){const F=FG(),old=F.left.filter(l=>day()- l.d>4);if(old.length){F.left=F.left.filter(l=>!old.includes(l));if(sayOnce('hair',8))note(`Something at the back of the fridge has grown hair: ${FOOD[old[0].i].R[0]}. It is gone now`,'🥡');}const R=F.fam;if(R&&!R.lost&&!fam().some(p=>R.k.includes(p.id))){R.lost=1;const T=`Nobody knows any more what belongs in it: ${dishName(R.i)}`;note(T,'📜',null,1);chronicle('📜',T);F.fam=null;}}

/* the garden
   a bed: k what grows, g 1 to 5, wat the day of the last water, w weeds 0 to 3, sz size of the pumpkins · trees and bushes: g 0 to 3, pk the day they were picked last */
const SEEDS=Object.keys(CROPS).map(k=>[cap(CROPS[k][1].replace(/^\w+ of /,'')),CROPS[k][2],k]),seedCost=k=>k==='pumpkin'?18:12,inGlass=o=>o.type==='greenhouse';
const sowable=(o,k)=>inGlass(o)||CROPS[k][3].includes({spring:'p',summer:'u',autumn:'a',winter:'w'}[seasonNow()])||(seasonNow()==='winter'&&['spinach','leek','cabbage'].includes(k))||G.opts.season!=='cycle'&&!['autumn','winter'].includes(seasonNow());
const seedsFor=o=>SEEDS.filter(([,,k])=>sowable(o,k)),cropN=(n,k)=>`${n} ${cropInfo(k)[n === 1 ? 0 : 1]}`;
function bringIn(p,k,n){
  const F=FG(),had=F.crop[k]||0,fresh=Math.min(Math.ceil(n / 2),Math.max(0,8-had)),room=Math.floor(foodCap()- G.stock),st=clamp(Math.min(n-fresh,room),0,9),rest=n-fresh-st,v=rest*(cropInfo(k)[6]||6);F.crop[k]=had+fresh;G.stock +=st;if(v>0&&!workSell('veg',v,p))pay(v);
  bump(p,'veg');ev(p,'do:veg');const t=`${p.first} brought in ${n} ${cropInfo(k)[n === 1 ? 0 : 1]}`;return v>0?`${t}. What nobody can eat was sold for ${money(v)}`:t;
}
/** done counts the harvest and tells it, also for somebody who is called away with the basket; not when another household is played meanwhile */
function*carryIn(p,done){const f=nearest(p,'fridge');let there=0;p._carry='basket';try{if(f&&way(p,f)<60&&(yield*goto(p,cellsAround(f)))){snd('open',p);yield*wait(p,1.5,{pose:'cook'});}there=1;}finally{p._carry=null;if(p.hh)done(there);}}
const digging=(p,r)=>({pose:'crouch',r,tick:dt=>{if(chance(dt*1.6))burst(p.x+sin(p.face)*.6,.3,p.z+cos(p.face)*.6,1,['#6b4c39','#5f8a4a'],{v:.5,up:.8,size:.05,g:4,life:.6});}});
Object.assign(ACTS,{
  plant:{n:'Sow something',ic:'🌱',ad:{fun:5},auto:p=>G.money>60?green(p)+ 1:-99,ok:(p,o)=>p.hh&&big(p)&&!o.g&&G.money>=12&&!G.out&&seedsFor(o).length>0,to:(p,o)=>seedsFor(o).map(S=>({n:`${S[0]} (${money(seedCost(S[2]))})`,ic:S[1],f:()=>order(objAct('plant',o,false,S))})),*gen(p,o,R,A){
    if(!(yield*use(p,o)))return;const l=seedsFor(o),S=R||l[Math.floor(rnd()*l.length)];if(!S||o.g)return;yield*wait(p,14,digging(p,{fun:.5,hygiene:-.3}));const c=seedCost(S[2]);if(o.g||G.money<c)return;pay(-c);Object.assign(o,{k:S[2],g:1,w:0,wat:day(),sz:1,by:p.id});vegShow(o);lotVer++;if(!A?.auto)note(`${S[0]}: they need water every day and will be ready in about ${CROPS[S[2]][4]} days`,S[1],p);}},
  water:{...ACTS.water,n:'Water the plants',auto:p=>9+green(p)*.5,ok:(p,o)=>big(p)&&o.wat!==day()&&!raining()&&(o.type==='veg'||inGlass(o)?o.g>0&&o.g<5:seasonNow()!=='winter'&&o.g>0),*gen(p,o){if(!(yield*use(p,o)))return;snd('water',p);yield*wait(p,inGlass(o)?12:8,{pose:'pour',prop:'can',r:{fun:.8},tick:dt=>{if(chance(dt*4))burst(p.x+sin(p.face)*.8,.7,p.z+cos(p.face)*.8,2,['#d8f1fa'],{v:.3,up:-.3,g:3,size:.035,life:.5});}});o.wat=day();}},
  weed:{n:'Pull the weeds',ic:'🌿',ad:{room:1},auto:p=>green(p)+ 3,ok:(p,o)=>big(p)&&o.w>=.8,*gen(p,o){if(!(yield*use(p,o)))return;yield*wait(p,8+o.w*5,digging(p,{fun:green(p)>5?.8:.1,hygiene:-.4}));o.w=0;vegShow(o);}},
  pickveg:{...ACTS.pickveg,auto:p=>13+green(p)*.3,*gen(p,o){if(!(yield*use(p,o)))return;yield*wait(p,14,digging(p,{fun:.9}));if(!(o.g>=5))return;const k=o.k||pick(['carrot','onion','bean']),sz=o.sz||2,n=Math.round(CROPS[k][5]*(inGlass(o)?1.8:1)*(.75+sz*.13));if(k==='pumpkin')weighIt(p,sz);Object.assign(o,{g:0,w:0,k:null});vegShow(o);yield*carryIn(p,there=>{const t=bringIn(p,k,n);if(there)note(t,CROPS[k][2],p);ev(p,'harvest');});}},
  pickfruit:{n:'Pick the fruit',nm:(p,o)=>`Pick the ${cropInfo(fruitKind(o))[1].replace(/^\w+ of /, '')}`,ic:'🧺',icf:o=>cropInfo(fruitKind(o))[2],ad:{fun:12,hunger:5},auto:p=>10+green(p)*.3,ok:(p,o)=>p.hh&&big(p)&&o.g>=3,*gen(p,o){
    if(!(yield*use(p,o)))return;const k=fruitKind(o);yield*wait(p,12,{pose:o.type==='fruittree'?'reach':'cook',r:{fun:1.2,hunger:.4},tick:dt=>{if(chance(dt*.25))bubble(p,cropInfo(k)[2]);if(o.type==='fruittree'&&chance(dt*.8))burst(o.x+rnd(0,1),1.9,o.z+rnd(0,1),1,['#6aa555'],{v:.2,up:-.2,size:.07,g:.8,life:1.5});}});if(o.g<3)return;o.g=2;o.pk=day();vegShow(o);yield*carryIn(p,there=>{const t=bringIn(p,k,cropInfo(k)[3]);if(there)note(t,cropInfo(k)[2],p);ev(p,'harvest');});}},
  pickherbs:{n:'Cut some herbs',ic:'🌿',ad:{fun:5},auto:p=>green(p)*.4-1,ok:(p,o)=>p.hh&&big(p)&&o.pk!==day()&&(seasonNow()!=='winter'||wxTemp()>6)&&(FG().crop.herb||0)<6,*gen(p,o){if(!(yield*use(p,o)))return;yield*wait(p,5,{pose:'crouch',r:{fun:1}});o.pk=day();FG().crop.herb=(FG().crop.herb||0)+ 2;bubble(p,'🌿');}},
  pickflowers:{n:'Pick a bunch of flowers',ic:'💐',ad:{fun:14},auto:p=>green(p)*.5 +(p.pers.neat-4)*.4 -(L.objs.some(q=>q.type==='posy')?9:0),ok:(p,o)=>p.hh&&big(p)&&!G.out&&o.pk!==day()&&seasonNow()!=='winter',*gen(p,o){
    if(!(yield*use(p,o)))return;yield*wait(p,7,{pose:'crouch',r:{fun:1.6}});o.pk=day();p._carry='bouquet';try{const b=L.objs.filter(t=>['table','coffee','counter'].includes(asT(t))&&roomAt(t.x,t.z)&&lvl(t.z)===lvl(p.z)&&!L.objs.some(q=>q.y&&cellsOf(t).some(c=>c[0]===q.x&&c[1]===q.z))).sort((a,b)=>way(p,a)- way(p,b))[0];if(!b||!(yield*goto(p,cellsAround(b))))return;const[cx,cz]=center(b),c=cellsOf(b)[0],y=isA(b,'coffee')?.43:isA(b,'counter')?.9:.77,[X,Z]=foot(b)[0]>1?[1,0]:foot(b)[1]>1?[0,1]:[0,0],[px,pz]=bareOn(b,y,[.3,0,-.3,.45,-.45,.6,-.6].map(e=>[cx+e*X,cz+e*Z]),.09)[0];addObj('posy',c[0],c[1],0,o.c||0,{y,ox:px-c[0]- .5,oz:pz-c[1]- .5,u:G.t+5000});bubble(p,'💐');}finally{p._carry=null;}}},
  sniff:{n:'Smell the flowers',ic:'🌸',ad:{fun:8},v:1,ok:big,*gen(p,o){if(!(yield*goto(p,cellsAt(o),0,1)))return;p.face=angTo(p,o.x+.5,o.z+.5);yield*wait(p,4,{pose:'idle',r:{fun:2}});if(chance(.12))bubble(p,'🤧');else bubble(p,'🌸');}},
  turncompost:{n:'Turn the compost',nm:()=>FG().left.length?'Feed the compost with leftovers':'Turn the compost',ic:'🪱',ad:{fun:3},auto:p=>green(p)- 1,ok:p=>p.hh&&big(p)&&FG().comp<day()+ 1,*gen(p,o){if(!(yield*use(p,o)))return;yield*wait(p,10,{pose:'sweep',prop:'broom',r:{fun:green(p)>5?.6:-.1,hygiene:-.8}});const F=FG();F.left=F.left.filter(l=>day()- l.d<2);F.comp=day()+ 3;bubble(p,'🪱');}},
  honey:{n:'Take out the honey',ic:'🍯',ad:{fun:10},auto:p=>green(p)+ 3,ok:(p,o)=>p.hh&&big(p)&&p.age!=='child'&&o.h>=4,*gen(p,o){if(!(yield*use(p,o)))return;yield*wait(p,12,{pose:'cook',tick:dt=>{if(chance(dt*5))burst(o.x+.5,.9,o.z+.5,1,['#e3a81c','#2c2208'],{v:1,up:.4,size:.03,g:0,life:1.6});}});const n=2+Math.floor((o.h-4) / 2),sting=chance(.22-green(p)*.015);o.h=0;FG().honey +=n;p.needs.comfort=clamp(p.needs.comfort -(sting?30:0));if(sting){bubble(p,'🐝');pose(p,'flail');yield*wait(p,5);}ev(p,'harvest');note(sting?`${p.first} has ${n} jars of honey and one bee in the sleeve`:`${p.first} has filled ${n} jars of honey`,'🍯',p);if(FG().honey>5&&workSell('honey',11*(FG().honey-5),p))FG().honey=5;}},
  bowlfire:{n:'Sit by the fire',ic:'🔥',ad:{fun:22,comfort:8,social:12,hunger:10},v:1,auto:()=>(hourDark()?4:-8)-(raining()?30:0),ok:p=>big(p)&&!raining(),*gen(p,o){
    if(!(yield*goto(p,cellsAround(o).concat(beside(cellsAround(o),taken(p)).slice(0,5)),0,1)))return;const[x,z]=center(o),s0=G.t;o.on=G.t;p.face=angTo(p,x,z);yield*wait(p,45,{pose:'crouch',prop:'stick',r:{fun:1,comfort:.3,social:.7,hunger:.5},tick:dt=>{o.on=G.t;if(chance(dt*1.5))burst(x,.6,z,1,['#ffb04a','#ff7a2a'],{v:.25,up:1.6,g:-.4,size:.07,glow:3,life:.9});if(chance(dt*.05))bubble(p,pick(['🌭','🔥','👻','⭐']));},until:()=>enough(p,s0)||raining()});}},
});
function weighIt(p,sz){const kg=Math.round((3+sz*9+rnd(0,7))*2) / 2,F=FG();if(!(F.pump?.kg>kg&&F.pump.y===yearNo()))F.pump={kg,by:p.id,y:yearNo()};note(`The finest pumpkin weighs ${kg} kilos. It has not got a name yet`,'🎃',p);}
OBJ.veg.acts.push('weed');
Object.assign(TASTE,{pickflowers:()=>.8,sniff:()=>.8,bowlfire:()=>2});
{const f=resumers.choice;resumers.choice=(p,key,id,name,...v)=>{if(key!=='plant')return f(p,key,id,name,...v);const o=objById(id),S=SEEDS.find(s=>s[0]===name);return o&&S&&ACTS.plant.ok(p,o)?objAct('plant',o,false,S):null;};}
/** how far trees and bushes are: 0 bare, 1 in blossom, 2 green fruit, 3 ripe */
function fruitStage(o){const S=seasonNow(),T=cropInfo(fruitKind(o)),at=T[7];if(S==='winter')return 0;if(at.includes({spring:'p',summer:'u',autumn:'a'}[S])&&(at.length>1||G.opts.season!=='cycle'||seasonDay()>0))return o.pk!=null&&day()- o.pk<3?2:3;return S==='spring'&&(G.opts.season!=='cycle'||seasonDay()<4)?1:S==='autumn'?0:2;}
function gardenNight(){
  const lot=homeLot(),S=seasonNow(day()),F=FG(),wet0=WXK[wxOf(day()-(day()?1:0)).k].r>0||WXK[wxOf().k].r>0,show=o=>{if(lot===L)vegShow(o);};let fl=0;
  for(const o of lot.objs)if(['roses','flowerbed','fruittree','berrybush'].includes(o.type))fl++;
  for(const o of lot.objs){
    if((o.type==='veg'||inGlass(o))&&o.g>0){
      const gl=inGlass(o),wet=o.wat>=day()- 1||wet0&&!gl,cold=!gl&&S==='winter'?(['spinach','leek','cabbage'].includes(o.k)||G.opts.season!=='cycle'?.6:.15):1,was=o.g,d=CROPS[o.k]?.[4]||4;if(o.g<5){o.g=Math.min(5,o.g+4 / d*(wet?1:.35)*(1 -(o.w||0)*.13)*(F.comp>=day()?1.2:1)*cold+.001);if(o.g>4.8)o.g=5;}
      o.sz=clamp((o.sz??2)+(wet?.35:-.4)+(F.comp>=day()?.35:0)-(o.w||0)*.12,0,4);if(!gl&&S!=='winter')o.w=Math.min(3,(o.w||0)+(wet?.55:.35));if(o.g!==was||o.w)show(o);}
    if(o.type==='fruittree'||o.type==='berrybush'){const g=fruitStage(o);if(g!==o.g){o.g=g;show(o);}}
    if(o.type==='hive'&&S!=='winter')o.h=Math.min(8,(o.h||0)+(fl>1?1.4:.8));
    if(o.type==='posy'&&G.t>o.u&&lot===L)removeObj(o);
  }
  if(F.crop)for(const k in F.crop)if(F.crop[k]>0&&chance(.12))F.crop[k]--;
  const ripe=lot.objs.filter(o=>o.type==='berrybush'&&o.g===3||o.type==='veg'&&o.g>=5&& /berry|pea|corn/.test(o.k)),guard=lot.objs.some(o=>o.type==='scarecrow');if(ripe.length&&!guard&&chance(.3)){const o=pick(ripe),k=o.k||fruitKind(o);if(o.type==='berrybush'){o.pk=day()- 1;o.g=2;}else o.g=4;show(o);if(sayOnce('birds',6))note(`The birds were faster: ${cropInfo(k)[1].replace(/^\w+ of /, '')}. A scarecrow would have said something`,'🐦');}else if(guard&&ripe.length&&sayOnce('crow',14))note('A crow has slept on the shoulder of the scarecrow. They seem to get on','🐦‍⬛');
}
function gardenMinute(){if(G.out||seasonNow()==='winter'||hourDark()||raining())return;for(const o of L.objs)if((o.type==='hive'||o.type==='flowerbed'&&chance(.3))&&chance(.8))burst(o.x+rnd(-.2,1.2),rnd(.4,1.1),o.z+rnd(-.2,1.2),1,o.type==='hive'?['#e3a81c']:['#e3a81c','#ffffff','#9fc3ee'],{v:.8,up:.2,size:.035,g:-.05,life:2.4});}

/* weather and people */
Object.assign(POSE,{
  reach(T,t,r){POSE.idle(T,t,r);T.armR[0]=-2.7+sin(t*2.2)*.18;T.armL[0]=-2.2+sin(t*1.7)*.3;T.foreR[0]=-.35+sin(t*4)*.2;T.head[0]=-.4;T.chest[0]=-.08;},
  stamp(T,t,r){const s=Math.max(0,sin(t*7)),c=Math.max(0,-sin(t*7));T.legL[0]=-1.1*s;T.shinL[0]=1.3*s;T.legR[0]=-1.1*c;T.shinR[0]=1.3*c;T.armL[2]=1.1+s*.5;T.armR[2]=-1.1-c*.5;T.head[0]=.15;r.bob=abs(sin(t*7))*.07;},
  lob(T,t,r){const a=(t*.55)%1,k=a<.5?a*2:Math.max(0,1 -(a-.5)*6);T.armR[0]=-.6-2.1*k;T.foreR[0]=-1.5*k-.2;T.chest[1]=-.4*k;T.armL[0]=-.7*k;T.legL[0]=-.25*k;T.head[0]=-.05;},
  angel(T,t){const s=.5+.5*sin(t*3);T.armL[2]=.5+1.5*s;T.armR[2]=-.5-1.5*s;T.legL[2]=.08+.38*s;T.legR[2]=-.08-.38*s;T.head[0]=-.1;},
  sunlie(T,t){T.armL[2]=2.5;T.armR[2]=-2.5;T.foreL[0]=T.foreR[0]=-1.9;T.legR[0]=-.5;T.shinR[0]=.95;T.head[0]=.1;T.chest[0]=sin(t*1.1)*.02;},
});LIE.angel=LIE.sunlie=1;
function lawnCell(p,clear){
  const l=[];for(let i=0;i<170&&l.length<(p.mid?40:9);i++){const x=irnd(1,LW-2),z=irnd(1,LD-2);if(roomAt(x,z)||!walkable(x,z)||cost[pi(x,z)]>2||L.floor[idx(x,z)]||clear&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!walkable(x+a,z+b)||roomAt(x+a,z+b)||L.floor[idx(x+a,z+b)]))continue;l.push([x,z]);}
  return l.sort((a,b)=>Math.hypot(a[0]- p.x,(a[1]- p.z)*.7)- Math.hypot(b[0]- p.x,(b[1]- p.z)*.7)+(p.mid?0:(b[1]- a[1])*.3))[0];
}
const youngish=p=>p.age==='child'?4:p.age==='teen'?1:p.age==='elder'?-2:0,hopIn=(p,x,z,f)=>{lieAt(p,x+.5,z+.5,.02,f??p.face);p._on={o:{},si:[],exit:[x,z]};};
/** what the weather invites to: n, ic, ok now, w how tempting for p, gen */
const OUTDO={
  puddles:{n:'Jump into puddles',ic:'💦',ok:()=>WX.wet>.55&&WX.S!=='winter',w:p=>youngish(p)+ p.pers.playful*.45-3-p.pers.neat*.2,*gen(p){
    for(let i=0;i<3;i++){const c=lawnCell(p);if(!c||!(yield*goto(p,[c])))return;let n=0;yield*wait(p,7,{pose:'stamp',r:{fun:2,hygiene:-1.6},tick:dt=>{n -=dt;if(n<0){n=.5;burst(p.x,.1,p.z,7,['#bcd6e4','#e8f4fa','#8a7a62'],{v:.9,up:1.7,size:.05,g:5,life:.6});if(chance(.4))snd('splash',p);}if(chance(dt*.12))bubble(p,pick(['😄','💦','🐸']));}});}ev(p,'puddle');if(p.age==='child'&&!p.ck?.pd){tasteOf(p).pd=1;remember(p,'💦','Tested every puddle. All of them work',1);}}},
  snowman:{n:'Build a snowman',ic:'⛄',ok:()=>snowOn()>.3&&L.objs.filter(o=>o.type==='snowman').length<2,w:p=>youngish(p)+ p.pers.playful*.4-1.4,*gen(p){
    const c=lawnCell(p,1);if(!c||!(yield*goto(p,around({x:c[0]+ .5,z:c[1]+ .5}))))return;p.face=angTo(p,c[0]+ .5,c[1]+ .5);for(const[ps,m]of[['crouch',9],['sweep',5],['cook',7]])yield*wait(p,m,{pose:ps,r:{fun:1.1},tick:dt=>{if(chance(dt*3))burst(c[0]+ .5,.3,c[1]+ .5,1,['#ffffff'],{v:.6,up:.7,size:.06,g:3,life:.6});}});if(!canPlace('snowman',...c,0)||!wxG().d)return;
    addObj('snowman',...c,abs(sin(p.face))>.7?sin(p.face)>0?3:1:cos(p.face)>0?2:0,irnd(0,2),{by:p.id});lotVer++;bubble(p,'⛄');yield*wait(p,3,{pose:'cheer'});ev(p,'snowman');if(sayOnce('sm',6)){const T=pick(['The snowman looks a little like the neighbour','The snowman is the only one on the lane who likes this weather','The snowman has got the good scarf']);note(T,'⛄',p);}remember(p,'⛄','Built a snowman',1);moment('⛄',`${p.first} and the snowman`,[p],2);}},
  snowfight:{n:'Snowball fight',ic:'❄️',ok:p=>snowOn()>.25&&!!foeFor(p),w:p=>youngish(p)+ p.pers.playful*.45+p.pers.active*.2-2.4,*gen(p){
    const q=foeFor(p),c=lawnCell(p);if(!q||!c)return bubble(p,'🤷');const d=[[4,0],[-4,0],[0,4],[0,-4],[3,0],[-3,0]].map(([a,b])=>[c[0]+ a,c[1]+ b]).find(e=>walkable(...e)&&inLot(...e)&&!roomAt(...e)&&cost[pi(...e)]<2);if(!d)return bubble(p,'🤷');const S={n:0,go:0,hit:[0,0]};bubble(p,'❄️');
    const side=(me,foe,cell,k)=>function*(a){if(!(yield*goto(a,[cell],1)))return;S.go|=1<<k;let n=k;yield*wait(a,45,{pose:'idle',until:()=>S.go===3});if(S.go!==3)return;a.face=angTo(a,foe.x,foe.z);yield*wait(a,22,{pose:'lob',prop:'snowball',r:{fun:2.4,energy:-.25,social:1},tick:dt=>{a.face=angTo(a,foe.x,foe.z);n -=dt;if(n>0)return;n=rnd(1.5,2.6);snd('whoosh',a);const hit=chance(.4+a.skills.body*.04);burst(foe.x +(hit?0:rnd(-.8,.8)),hit?1.25:.2,foe.z +(hit?0:rnd(-.8,.8)),14,['#ffffff','#e6eef8'],{v:1,up:.9,size:.06,g:4,life:.7});if(hit){S.hit[k]++;bubble(foe,pick(['😂','🥶','😤','❄️']));}},until:()=>foe.away||dist(a,foe)>9});yield*wait(a,2,{pose:S.hit[k]>=S.hit[1-k]?'cheer':'laugh'});};
    if(q._cur?.a.auto||!q._cur){stopAll(q);enqueue(q,{n:'Snowball fight',ic:'❄️',key:'outdo',auto:false,gen:side(q,p,d,1)});}else return bubble(p,'🤷');yield*side(p,q,c,0)(p);if(S.hit[0]+ S.hit[1]){changeRel(p,q,8,3);changeRel(q,p,8,3);ev(p,'snowfight');ev(q,'snowfight');if(sayOnce('sf',8))note(`${p.first} against ${q.first}, ${S.hit[0]} to ${S.hit[1]}. Both claim to have won`,'❄️',p);}}},
  snowangel:{n:'Make a snow angel',ic:'👼',ok:()=>snowOn()>.4,w:p=>youngish(p)+ p.pers.playful*.3-1.8,*gen(p){const c=lawnCell(p,1);if(!c||!(yield*goto(p,[c])))return;p.face=0;hopIn(p,...c,0);yield*wait(p,9,{pose:'angel',r:{fun:2.4,comfort:-.6},tick:dt=>{if(chance(dt*2))burst(p.x+rnd(-.7,.7),.05,c[1]+ rnd(0,1),1,['#ffffff'],{v:.4,up:.4,size:.05,g:2,life:.6});}});release(p);bubble(p,'👼');}},
  rake:{n:'Rake the leaves',ic:'🍂',ok:()=>WX.S==='autumn'&&wxG().l>.22&&L.objs.filter(o=>o.type==='leafheap').length<2,w:p=>p.pers.neat*.5+green(p)*.3-2.4 -(p.age==='child'?2:0),*gen(p){
    const c=lawnCell(p,1);if(!c||!(yield*goto(p,around({x:c[0]+ .5,z:c[1]+ .5}))))return;p.face=angTo(p,c[0]+ .5,c[1]+ .5);p._rake=1;try{yield*wait(p,18,{pose:'sweep',prop:'broom',r:{fun:p.pers.neat>6?.8:.1,energy:-.1},tick:dt=>{if(chance(dt*3))burst(c[0]+ .5+rnd(-.6,.6),.1,c[1]+ .5+rnd(-.6,.6),1,['#c9772a','#d9a53a','#8f5a22'],{v:.6,up:.9,size:.07,g:2,life:.9});}});}finally{p._rake=0;}wxG().l=Math.max(0,wxG().l-.3);addObj('leafheap',...c,0,0,{u:G.t+2400});bubble(p,'🍂');}},
  sunbathe:{n:'Lie in the sun',ic:'😎',ok:()=>wxTemp()>=21&&WX.rain<.05&&WX.cloud<.5&&hour()>9.5&&hour()<18.5,w:p=>5.4-p.pers.active*.5 +(p.age==='teen'?1:0),*gen(p){
    const c=lawnCell(p,1);if(!c||!(yield*goto(p,[c])))return;const o=addObj('towel',...c,0,irnd(0,2));hopIn(p,...c,0);const s=G.t;try{yield*wait(p,60,{pose:'sunlie',r:{comfort:.9,fun:.6,energy:.05,hygiene:-.1},tick:dt=>{if(chance(dt*.04))bubble(p,pick(['😎','☀️','😌']));},until:()=>WX.rain>.1||p.needs.comfort>97&&p.needs.fun>95});}finally{if(L.objs.includes(o))removeObj(o);}release(p);if(G.t-s>40&&WX.hot>.5&&chance(.3)){needs1(p,'comfort',-25);if(sayOnce('red',9))note(`${p.first} has fallen asleep in the sun and now goes well with the letter box`,'🦞',p);}else if(G.t-s>30)ev(p,'sun');}},
};
const foeFor=p=>present().filter(q=>q!==p&&big(q)&&!bellyOf(q)&&(q.hh||q.visit)&&freeNow(q)&&(!q._cur||q._cur.a.auto)&&!q._q.some(a=>!a.auto)&&!dueSoon(q)&&q.needs.energy>-20&&dist(p,q)<16&&rel(p,q).d>0).sort((a,b)=>youngish(b)+ b.pers.playful*.4+rnd(3)- youngish(a)- a.pers.playful*.4-rnd(3))[0];
const outdoAct=(k,auto)=>({n:OUTDO[k].n,ic:OUTDO[k].ic,key:'outdo:' + k,auto,save:['outdo',k],gen:OUTDO[k].gen});RESUME.outdo=(p,k)=>{wxKeep();return OUTDO[k]?.ok(p)?outdoAct(k):null;};
ACTS.heapjump={n:'Jump into the leaves',ic:'🍁',ad:{fun:30},v:1,auto:p=>youngish(p)+ p.pers.playful*.4-4,ok:big,*gen(p,o){if(!(yield*goto(p,cellsAround(o),1)))return;p.face=angTo(p,o.x+.5,o.z+.5);yield*wait(p,1,{pose:'cheer'});if(!L.objs.includes(o))return;const c=['#c9772a','#b8471d','#d9a53a','#8f5a22'];burst(o.x+.5,.5,o.z+.5,60,c,{v:1.6,up:2.2,size:.09,g:1.6,life:1.8});snd('rustle',p);hopIn(p,o.x,o.z,p.face);yield*wait(p,7,{pose:'angel',r:{fun:4,hygiene:-1},tick:dt=>{if(chance(dt*4))burst(o.x+.5,.4,o.z+.5,1,c,{v:1,up:1.4,size:.08,g:1.5,life:1.4});}});release(p);ev(p,'leaves');bubble(p,'🍁');if(L.objs.includes(o)&&chance(.45)){removeObj(o);wxG().l=Math.min(1,wxG().l+.12);}}};
const outdoMenu=p=>big(p)&&!p.away?(l=>l.length?[{n:'Enjoy the weather',ic:WXK[WX.k]?.ic||'🌤️',sub:l.map(k=>({n:OUTDO[k].n,ic:OUTDO[k].ic,f:()=>order(outdoAct(k))}))}]:[])(Object.keys(OUTDO).filter(k=>OUTDO[k].ok(p))):[];
function feastWill(p){
  if(!p.hh||!big(p)||p._fw>G.t||G.opts.will===false||p.ill&&G.t>p.ill.t0||p.needs.hunger<15||p.needs.bladder<10||p.needs.energy<5||dueSoon(p)||bedtime(p)||G.event&&isParty(G.event)||WX.k==='storm'&&WX.rain>.2)return null;p._fw=G.t+rnd(35,70);if(hourDark()&&!chance(.3)||p.needs.fun>94)return null;
  const l=Object.keys(OUTDO).filter(k=>OUTDO[k].ok(p)&&!(p._out?.[k]>G.t)).map(k=>[OUTDO[k].w(p)+ rnd(-1,1.5),k]).filter(e=>e[0]>1.2).sort((a,b)=>b[0]- a[0]);if(!l.length||!chance(.5))return null;const k=l[0][1];(p._out||={})[k]=G.t +(k==='snowman'?2600:500);return outdoAct(k,true);
}
{const f=decide;decide=function(p){return feastWill(p)||f(p);};}
function wxScare(){
  if(G._scare>G.t-90||G.out)return;const l=present().filter(p=>p.hh&&['child','toddler'].includes(p.age)&&!p._hold&&!p._busySoc&&!(p._cur&&!p._cur.a.auto)&&(p.age==='toddler'||quirkOf(p,5)<.7)),k=l.length&&pick(l);if(!k)return;const q=present().filter(q=>q.hh&&big(q)&&q.age!=='child'&&freeNow(q)||q.hh&&grown(q)&&asleep(q)).sort((a,b)=>(b.id===k.parents[0]||b.id===k.parents[1])-(a.id===k.parents[0]||a.id===k.parents[1])||dist(k,a)- dist(k,b))[0];if(!q)return;G._scare=G.t;bubble(k,'😱');
  if(k.age==='toddler'){if(!asleep(q))enqueue(q,careAct('cuddle',k,true),1);return;}
  stopAll(k);enqueue(k,{n:`Run to ${q.first}`,ic:'⛈️',auto:true,*gen(p){p._rush=1;try{if(!(yield*goto(p,around(q),1)))return;}finally{p._rush=0;}if(q.away)return;p.face=angTo(p,q.x,q.z);if(asleep(q)){bubble(p,'🥺');yield*wait(p,25,{pose:'hold',r:{comfort:1.5,social:1.5}});}else yield*withPerson(p,q,function*(){reactPose(q,'hug');yield*wait(p,7,{pose:'hug',r:{comfort:4,social:3},tick:dt=>{if(chance(dt*.3))bubble(q,pick(['🤗','⛈️','🌈']));}});});changeRel(p,q,6,4);if(!tasteOf(p).th){tasteOf(p).th=1;remember(p,'⛈️',`Thunder, and ${q.first} was there`,1);}}});
}
function weatherMinute(){
  wxKeep();  if(WX.rain>.12&&!G.out&&Math.floor(G.t)%4===0)snd('rain',null,WX.rain);
  const wet=WX.rain>.3,W=wxG();if(wet&&!G._wet){G._wet=1;if(!G.out)for(const p of present())if(wxOut(p)&&!hasBrolly(p)&&(!p._cur||p._cur.a.auto)&&freeNow(p)&&!p._on&&inLot(Math.floor(p.x),Math.floor(p.z))&&!(p.pers.playful>7)&&!p._q.length){bubble(p,'🌧️');if(p._cur)finish(p,true);enqueue(p,{n:'Take cover',ic:'☔',auto:true,*gen(a){yield*goto(a,[doorCell().inn],1);bubble(a,'☔');yield*wait(a,2);}});}}else if(!wet&&WX.rain<.1)G._wet=0;
  if(wet)for(const p of present())if(p.hh&&wxOut(p)&&!hasBrolly(p)&&p.age!=='baby'){needs1(p,'comfort',-.25);needs1(p,'hygiene',.15);if(chance(.04))bubble(p,'💧');}
  if(Math.floor(G.t)%3===0)for(const p of G.people)if(p._r&&!p.away){feastFit(p);p._hat=hatFor(p);}
  for(const o of L.objs)if(o.type==='snowman'&&W.d<.08&&!snowing()){removeObj(o);lotVer++;burst(o.x+.5,.3,o.z+.5,20,['#d8ecf8'],{v:.6,up:.5,g:4});if(inLot(o.x,o.z))addObj('puddle',o.x,o.z);if(sayOnce('melt',6))note('The snowman has left. He has forgotten his scarf','⛄');break;}else if(o.type==='leafheap'&&G.t>o.u){removeObj(o);break;}
}
const hasBrolly=p=>big(p)&&(G.brol&&p.hh||p.pers.neat>3||quirkOf(p,6)<.5);
/** a hat over everything else, only on feast days; the rest is a matter for the wardrobe */
function hatFor(p){
  const E=G.event;if(!E?.hat||!big(p)||!partied(E,p)||['sleep','shower','bath','soak','swim'].includes(p._pose))return null;
  return E.hat==='mask'?p._wear==='guise'?guiseOf(p)[1]||null:null:p._r?.look1?.hat?null:E.hat;
}
const partied=(E,p)=>p.id===E.host||E.ids.includes(p.id)||p.hh;
const GUISES=[['long coat:11/trousers:11/boots:11///cape:13','witch'],['waistcoat:0:9/corduroys:24/boots:11/neckerchief:2','pirate'],['turtleneck:11/slim jeans:11/boots:11//cat ears:11'],['chef jacket:9/trousers:11/smart:11/neckerchief:0/chef hat:9'],['tunic:13/trousers:24/boots:24/pendant/paper crown:2/cape:0'],['shirt:1:9/jeans:12/boots:24/neckerchief:0/cowboy hat:24'],['sleep suit:24//slippers:24//antlers:24'],['dungarees:12:2//boots:24//hard hat:2/safety vest'],['ballet dress:8//ballerinas:8//tiara'],['trench coat:15/trousers:24/brogues:24//fedora:24'],['wetsuit:11//flip-flops//swimming cap:0'],['pyjama top:5/pyjama trousers:5/slippers:0//night cap:0']];
const guiseOf=p=>{const l=GUISES.filter(g=>forAge(g[0].split(/[/:]/)[0],p.age));return l[(p.id+day())%l.length];};
/** what the masks, the rain, the sun and the stove ask for; everything else is up to 8j-wardrobe.js */
function feastFit(p){
  const f=p.fit&&G.t<p.fit.t?p.fit:null,E=G.event,key=p._cur?.a.key;if(f?.k==='guise'&&E?.k!=='costume')f.t=Math.min(f.t,G.t+20);if(!big(p)||p.svc||p.ghost||f&&(f.by||!['guise','rain','sun','cook','out','formal'].includes(f.k)))return;let w,t=40;
  if(E?.k==='costume'&&partied(E,p)){w='guise';t=E.end-G.t+20;}else if(E?.pl?.e&&partied(E,p)){w='formal';t=E.end-G.t+20;}else if(f?.k==='out')return;else if(WX.rain>.3&&wxOut(p)&&(p._pose==='stamp'||!hasBrolly(p))){w='rain';t=25;}else if(p.hh&&['dinner','bake','makejam'].includes(key)&&p._pose==='cook'&&p.pers.neat>4){w='cook';t=12;}
  else if(p._pose!=='sunlie'&&wxOut(p)&&!hourDark()&&!WX.rain&&(WX.hot>.5||seasonNow()==='summer'&&p._pose==='crouch')&&quirkOf(p,7)<.55)w='sun';
  if(w&&(!f||f.k!==w||f.t<G.t+5))p.fit={k:w,t:G.t+t};
}
buildHook('fitDefault',(g,p,k)=>k==='guise'?wearSpec(guiseOf(p)[0],p):k==='rain'?{...g(p,k),top:'raincoat',topc:[2,5,0,3,1][p.id%5],topd:0,shoes:SHOES.indexOf('wellies'),shoe:[0,5,2,3][p.id%4],hat:0}:k==='sun'?{...g(p,k),hat:p.g==='f'?'sun hat':'straw hat',hatc:15,hatc2:[0,4,6][p.id%3]}:k==='cook'?{...g(p,k),over:OVERS.indexOf('apron'),overc:[9,0,5,3][p.id%4],...(p.skills.cooking>7&&{hat:'chef hat',hatc:9})}:g(p,k));
{
  const f=grips,hand=new THREE.Vector3();grips=function(p,t,dt){
    f(p,t,dt);const r=p._r,H=p._hat||null;if(r._hk!==H){if(r._hm)r._hm.removeFromParent();r._hm=null;r._hk=H;if(H){r._hm=hatModel(H).clone();r._hm.position.y=.015;r.H.add(r._hm);}}
    const u=WX.rain>.15&&!p._on&&!r.prop&&['walk','idle','talk','listen','tired','hungry'].includes(p._show)&&!p._hold&&hasBrolly(p)&&wxOut(p);if(!u&&!r._um)return;if(!r._um){r._um=geoObj('brolly' + p.id%4,()=>{const m=FEASTPROPS[['umbrella','umbrella2','umbrella3','umbrella4'][p.id%4]]()[0];return[m];});r.g.add(r._um);r._uw=0;}
    r._um.visible=u;const q=r.P.q;if(u){r._um.position.set(-.13*q,r.y+1.12*q,.17*q);r._um.rotation.set(.12,0,.06);const cs=cos(p._f),sn=sin(p._f),g=r.g.position;hand.set(g.x-.13*q*cs+.17*q*sn,g.y+r.y+1.1*q,g.z+.13*q*sn+.17*q*cs);}armTo(p,'R',hand,'in',dt,u);
  };
}
{const f=dressFor;dressFor=function(p){if(p._pose!=='sunlie')return f(p);p._pose='soak';try{f(p);}finally{if(p._pose==='soak')p._pose='sunlie';}};}
{const f=setProp;setProp=function(r,name){const was=r.propName;f(r,name);if(name==='broom'&&was!==name&&r.prop&&G?.people.find(q=>q._r===r)?._rake){r.prop.clear();r.prop.add(geoObj('rake',()=>[FEASTPROPS.rake()[0]]));}};}
Object.assign(PROPS,FEASTPROPS);

/* hooks */
{const f=everyMinute;everyMinute=function(){f();foodMinute();gardenMinute();weatherMinute();};}
{const f=hourly;hourly=function(H){f(H);if(H===5){foodNight();gardenNight();}};}
{const f=newGame;newGame=function(...a){f(...a);if(G.opts.season==='auto'){G.opts.season='cycle';G.wx=null;wxG().o=1;}};}

/* parties and the feasts of the year
   G.event of a party has   pl: the plan {k, g guests, f food 0 to 2, d decoration, w place, who, s speech, b bouquet}, mo: [[moment, time]], log: [[icon, line]], hat, at: [x, z] where it happens
   things that are only there for the party carry tmp: 1 */
Object.entries({
  garden:['Garden party','🌼',80,'toast,dance,mishap,photo','A garden party without a garden mood','Everybody stood about on the grass','A pleasant garden party','A wonderful garden party','A garden party that made the gate jealous'],
  dinner:['Dinner party','🍷',110,'toast,speech,mishap','A dinner in complete silence','Polite conversation about the weather','A good evening at the table','A splendid dinner','A dinner nobody wanted to get up from'],
  costume:['Costume party','🎭',90,'guess,dance,mishap,photo','Nobody knew who anybody was, or cared','A costume party with three pirates','A cheerful costume party','A great costume party','A costume party after which two people kept their hats on'],
  kids:['Children’s party','🎈',70,'statues,cake,mishap,photo','Tears, and only a few of them from children','A children’s party with a lot of juice','A happy children’s party','A wild children’s party','A children’s party that will be told at school'],
  housewarm:['Housewarming','🏡',70,'toast,gifts,dance,photo','The house has seen warmer days','The guests looked into every cupboard','The house is warm now','A great housewarming','The house has never been this warm'],
  wake:['Wake','🕯️',40,'speech,stories,toast','A cold farewell','A quiet farewell','A farewell with good stories','A farewell with tears and laughter','A farewell anybody would wish for'],
  newyear:['New Year’s party','🎆',90,'guess,song,mishap,dance,toast,sparks','The year ended without anybody noticing','A new year, with yawning','A good start into the year','A great start into the year','The year was afraid to begin after this party'],
  nest:['Nest Day','🐣',60,'hunt,photo,song','Nest Day fell into the water','A quiet Nest Day','A lovely Nest Day','A wonderful Nest Day','A Nest Day with more birds than anybody had hidden'],
  long:['The Long Evening','🌅',60,'toast,fire,song,dance,sparks','The Long Evening was over early','The Long Evening felt long','A fine Long Evening','A beautiful Long Evening','A Long Evening that went on until breakfast'],
  weigh:['The Weighing','🎃',60,'weigh,toast,photo,dance','The scales went home early','The pumpkins had more fun than the people','A decent Weighing','A splendid Weighing','A Weighing to be talked about until spring'],
  candle:['Candle Night','🕯️',60,'names,song,toast,photo','The candles gave up first','A quiet Candle Night','A warm Candle Night','A wonderful Candle Night','A Candle Night that nobody will ever forget'],
}).forEach(([k,[n,ic,p,mo,...w]])=>{EVENTS[k]={n,ic,w};PARTY[k]=[p,n,mo];});
Object.entries({party:'toast,dance,mishap,photo',birthday:'song,cake,gifts,photo',wedding:'vows,toast,speech,cake,dance,bouquet,photo',poolparty:'toast,mishap,photo'}).forEach(([k,m])=>PARTY[k]&&(PARTY[k][2]=m));
const YEAR={spring:'nest',summer:'long',autumn:'weigh',winter:'candle'},YEARTX={nest:'Painted wooden birds are hidden in the garden. Whoever finds the most decides what is for supper',long:'Wreaths, a fire and a table outside. Nobody goes home before it is dark',weigh:'The lane brings its pumpkins and a very old pair of scales. Afterwards there is soup',candle:'The lamps stay off, and every present has the wrong name on it. On purpose'},FEASTHOUR={nest:15.5,long:18,weigh:15.5,candle:17.5};
const feastOn=d=>(G.opts.season==='cycle'?seasonDay(d)===3:d%20===3)?YEAR[seasonNow(d)]:null,nextFeast=()=>{for(let i=0;i<21;i++){const k=feastOn(day()+ i);if(k)return[k,i];}return null;},OUTSIDE='garden,nest,long,weigh',isYear=k=>k in YEARTX;
const deadNow=()=>Object.values(G.tree).filter(t=>t.died!=null&&day()- t.died<6).pop();
/** can p give a party of this kind now */
const mayParty=(k,p)=>PARTY[k]&&!G.event&&!G.out&&!G.trip&&hour()>8&&hour()<21.5&&({birthday:()=>1,wedding:()=>partyOk('wedding',p),poolparty:()=>pools.some(P=>!P.ice),wake:()=>!!deadNow(),newyear:()=>day()%20===19&&hour()>17,housewarm:()=>FG().done.housewarm==null&&day()- FG().since<14,kids:()=>fam().some(q=>q.age==='child')||towns().some(q=>q.age==='child'),garden:()=>WX.rain<.3&&seasonNow()!=='winter'}[k]?.()??1);
const guestList=(p,k)=>towns().filter(q=>atHome(q)&&big(q)&&(k!=='kids'||q.age==='child')&&(k==='kids'||k==='nest'||k==='birthday'||q.age!=='child')&&(q.rel[p.id]?.d||0)>-20).sort((a,b)=>(p.rel[b.id]?.d||0)-(p.rel[a.id]?.d||0));
const ELEGANT=['party','garden','dinner','housewarm','newyear'],newPlan=(p,k)=>({k,h:p.id,g:guestList(p,k).slice(0,k==='wedding'?7:k==='dinner'?4:5).map(q=>q.id),f:1,d:1,w:OUTSIDE.includes(k)||k==='wedding'?'garden':'house',s:1,b:0,mu:0,e:k==='dinner'||k==='newyear'?1:0,who:k==='birthday'?(fam().filter(q=>big(q)&&q.age!=='elder').sort((a,b)=>STAGE[a.age].days-a.days-STAGE[b.age].days+b.days)[0]||p).id:null});
const planCost=P=>PARTY[P.k][0]+ P.g.length*4 +[0,35,90][P.f]+ P.d*30 +(P.k==='wedding'?150+P.b*20:0);
const folkOf=E=>present().filter(q=>big(q)&&(q.hh||E.ids.includes(q.id))&&!q.svc&&!q.ghost&&!q._dying),callable=q=>freeNow(q)&&!q._hold&&(!q._cur||q._cur.a.auto)&&!q._to&&q.needs.bladder>-60&&q.needs.energy>-70&&q.needs.hunger>-25;
const spotsRound=(x,z,n,r0=1.4)=>{const t=taken(null),l=[],R=roomAt(x,z);for(let a=-4;a<5;a++)for(let b=-4;b<5;b++){const X=Math.floor(x)+ a,Z=Math.floor(z)+ b,d=Math.hypot(a,b);if(d>=r0-.5&&walkable(X,Z)&&inLot(X,Z)&&roomAt(X,Z)===R&&cost[pi(X,Z)]<3&&!t.has(pi(X,Z)))l.push([abs(d-r0)+ d*.2,[X,Z]]);}return l.sort((a,b)=>a[0]- b[0]).slice(0,n).map(e=>e[1]);};
/** people come together round a place and do the same; f(p, i) may add something at the end */
function gatherAt(E,x,z,a,who,f){const l=(who||folkOf(E)).filter(callable).sort((p,q)=>Math.hypot(p.x-x,p.z-z)- Math.hypot(q.x-x,q.z-z)).slice(0,a.max||9),c=spotsRound(x,z,l.length,a.r0);l.forEach((q,i)=>{if(!c[i])return;stopAll(q);const ps=a.pose;enqueue(q,{n:a.n,ic:a.ic,key:'moment',auto:true,*gen(p){if(!(yield*goto(p,[c[i]])))return;p.face=angTo(p,x,z);yield*wait(p,a.t||10,{pose:typeof ps==='function'?ps(p,i):ps,prop:a.prop,r:{fun:1.4,social:1.4},tick:dt=>{if(chance(dt*.12))bubble(p,pick(a.b||[a.ic,'😄']));}});if(f)yield*f(p,i);}});});return l;}
const told=(E,ic,t,v=6,say)=>{score(v);E.log.push([ic,t]);if(E.log.length>9)E.log.shift();if(say)note(t,ic,byId(E.host));};
const midst=(E,h)=>E.at||[h.x,h.z];
function putTmp(E,type,c,extra){const d0= /lamp|bunt/.test(type)?3:0;for(let i=0;i<160;i++){const[mx,mz]=E.at||[LW / 2,LD-5],x=Math.round(mx+rnd(-1,1)*(1+i / 10)),z=Math.round(mz+rnd(-1,1)*(1+i / 14));if(abs(z+.5-mz)>=d0*.6&&Math.hypot(x+.5-mx,z+.5-mz)>=d0&&canPlace(type,x,z,0)&&roomAt(x,z)===roomAt(mx,mz)&&!(d0&&L.objs.some(o=>o.tmp&&!o.y&&abs(o.x-x)<3&&abs(o.z-z)<2))){lotVer++;return addObj(type,x,z,0,c,{tmp:1,...extra});}}return null;}
/** what happens at parties without anybody pressing a button */
const MOM={
  toast:['Make a toast','🥂',(E,h)=>{if(E.k==='newyear')for(const q of folkOf(E))if(q.hh&&asleep(q)){needs1(q,'energy',25);stopAll(q);}const[x,z]=midst(E,h),t=E.k==='wake'?deadNow()?.first:null;gatherAt(E,x,z,{n:'Raise a glass',ic:'🥂',pose:'cheer',prop:'flute',t:8});told(E,'🥂',t?`${h.first} raises a glass to ${t}`:pick([`${h.first} raises a glass to everybody who came`,`${h.first} raises a glass to the neighbours, all of them`,`${h.first} raises a glass to the cook`]));}],
  speech:['Give a speech','🎤',(E,h)=>{const[x,z]=midst(E,h),S=E.pl?.s??1,good=h.skills.charisma+rnd(6)+(S===0?3:0)+(S===2?rnd(-5,4):0)>4;if(callable(h)){stopAll(h);enqueue(h,{n:'Give a speech',ic:'🎤',auto:true,*gen(p){yield*wait(p,S===0?8:16,{pose:'speech',prop:'flute',skill:'charisma',tick:dt=>{if(chance(dt*.5))babble(p,'');}});snd('clap',p);}});}gatherAt(E,x,z,{n:'Listen to the speech',ic:'👂',pose:'listen',t:S===0?9:17,r0:2.2,b:good?['😄','🥲','👏']:['🥱','⌚','😬']},folkOf(E).filter(q=>q!==h),function*(p){yield*wait(p,3,{pose:good?'cheer':'idle'});});told(E,'🎤',good?`${h.first}’s speech was short enough`:`${h.first} spoke for a long time and lost the thread twice`,good?8:-3);}],
  dance:['Open the dancing','💃',(E,h)=>{const s=L.objs.find(o=>OBJ[o.type].acts?.includes('dance')&&!o.broken&&lvl(o.z)===lvl(h.z));if(s&&!OUTSIDE.includes(E.k)&&E.pl?.w!=='garden')folkOf(E).filter(callable).slice(0,7).forEach(q=>{if(ACTS.dance.ok(q,s)){stopAll(q);enqueue(q,objAct('dance',s,true));}});else{const[x,z]=midst(E,h);gatherAt(E,x,z,{n:'Dance',ic:'💃',pose:'dance',t:22,r0:1.8,b:['🎶','💃','🎵']});}told(E,'💃',pick([`${h.first} opened the dancing. The furniture survived`,'Somebody danced like a deck chair, and everybody joined in']));}],
  photo:['Take a picture of everybody','📸',(E,h)=>{const[x,z]=midst(E,h);const l=gatherAt(E,x,z,{n:'Smile for the picture',ic:'📸',pose:'wave',t:8});if(l.length>1)moment(EVENTS[E.k].ic,`${EVENTS[E.k].n} on day ${day() + 1}`,l.slice(0,7),3,null,5);told(E,'📸','Everybody is in the picture. One of them with eyes open',5);}],
  song:['Sing together','🎶',(E,h)=>{const[x,z]=midst(E,h);gatherAt(E,x,z,{n:'Sing',ic:'🎶',pose:'sing',t:16,b:['🎶','🎵']});snd('birthday');told(E,'🎶',{nest:'They sang the song about the bird that was late',long:'They sang until the frogs gave up',candle:'They sang the candle song. Nobody knows the third verse',birthday:'They sang, in several keys at once'}[E.k]||'They sang, and next door a window was closed');}],
  statues:['Play musical statues','🧍',(E,h)=>{const[x,z]=midst(E,h);const l=gatherAt(E,x,z,{n:'Musical statues',ic:'🧍',t:20,r0:2,pose:'dance'},null,function*(p){yield*wait(p,5,{pose:'flail'});yield*wait(p,2,{pose:'laugh'});});const w=l.filter(q=>q.age==='child')[0]||l[0];if(w)told(E,'🧍',`${w.first} won at musical statues by falling asleep`);}],
  guess:['Play a guessing game','🤫',(E,h)=>{const[x,z]=midst(E,h);gatherAt(E,x,z,{n:'Guess',ic:'🤔',t:18,r0:1.8,pose:(p,i)=>i?'listen':'flail',b:['🐔','🚂','❓','😂']});told(E,'🤫',`${h.first} acted out a word for ten minutes. It was “chair”`);}],
  stories:['Tell stories about old times','🤍',(E,h)=>{const[x,z]=midst(E,h),t=deadNow();gatherAt(E,x,z,{n:'Tell stories',ic:'🤍',t:22,pose:(p,i)=>i%3?'listen':'talk',b:['🤍','😂','🥲']},null,function*(p){needs1(p,'social',25);needs1(p,'comfort',20);bubble(p,'🤗');});if(t)told(E,'🤍',`Stories about ${t.first}. Half of them were even true`,14);}],
  gifts:['Open the presents','🎁',(E,h)=>{const w=byId(E.pl?.who)||h;if(!callable(w)){if((E.gt=(E.gt||0)+ 1)<7)E.mo.push(['gifts',G.t+10]);return;}const o=putTmp(E,'gifts',irnd(0,2));if(!o)return;stopAll(w);enqueue(w,objAct('unwrap',o,true));if(E.k==='housewarm'){FG().honey++;FG().jam++;G.stock=Math.min(foodCap(),G.stock+6);told(E,'🎁','Bread, salt, honey and the third corkscrew. The house has everything now',8);}else told(E,'🎁',pick([`${w.first} got a book about gravel`,`${w.first} got four identical scarves`,`${w.first} got a cactus with a name`,`${w.first} got exactly the right thing, by mistake`]),8);}],
  cake:['Cut the cake','🍰',(E,h)=>{
    const w=byId(E.pl?.who),c=L.objs.find(o=>o.type==='cake');if(E.k==='birthday'&&w&&c&&!w.away&&!asleep(w)){stopAll(w);if(ACTS.birthday.ok(w))enqueue(w,objAct('birthday',c,false));else enqueue(w,{n:'Blow out the candles',ic:'🎂',auto:false,*gen(p){if(!(yield*use(p,c)))return;snd('birthday');yield*wait(p,9,{pose:'cheer'});if(L.objs.includes(c))removeObj(c);lotVer++;}});told(E,'🎂',{child:`${w.first} blew out the candles, and the salad next to them`,teen:`${w.first} blew out the candles and asked everybody not to film it`,elder:`The candles were counted in two shifts. ${w.first} blew them out in three`}[w.age]||`${w.first} blew out the candles and will not say what the wish was`,10);return;}
    const o=L.objs.find(o=>o.type==='platter'&& /k/.test(FOOD[o.c].at)||o.type==='platter'&&o.tmp);if(o){gatherAt(E,o.x+.5,o.z+.5,{n:'Cake',ic:'🍰',pose:'cheer',t:6},null,function*(p){if(o.n>1&&L.objs.includes(o))yield*ACTS.helpself.gen(p,o);});told(E,'🍰','The cake was cut into pieces of very different sizes');}}],
  mishap:[null,'🙈',(E,h)=>{const g=folkOf(E).filter(q=>q!==h&&!q.hh),a=pick(g)||h,b=pick(g.filter(q=>q!==a))||h,wet=OUTSIDE.includes(E.k)&&WX.rain>.3;const l=wet?['☔','It rained. The party moved under the table',-2]:pick([['🍷',`${a.first} poured a drink over ${b.first} and then offered salt`,-4],['🧥',`${a.first} was found asleep on the coats`,3],['🧦',`${a.first} told the story about the socks again. All of it`,-2],['🎈','The balloons went off one after the other, like a slow argument',2],['🪑',`A chair gave way under ${a.first}. The chair has apologised`,2],['🍢',`${a.first} ate the decoration and praised the cook`,4]]);if(a!==h&&callable(a)){stopAll(a);enqueue(a,{n:'Look innocent',ic:'😳',auto:true,*gen(p){bubble(p,l[0]);yield*wait(p,5,{pose:l[2]<0?'facepalm' in POSE?'facepalm':'flail':'laugh'});}});}if(l[0]==='🍷'&&a!==b)changeRel(b,a,-6,-2);told(E,l[0],l[1],l[2],1);}],
  fire:['Light the fire','🔥',(E,h)=>{const o=L.objs.find(o=>o.type==='firebowl')||putTmp(E,'firebowl',0);if(!o)return;for(const q of folkOf(E).filter(callable).slice(0,7)){stopAll(q);enqueue(q,objAct('bowlfire',o,true));}told(E,'🔥','The fire was lit with one match and a great deal of advice',8);}],
  sparks:['Light the sparklers','🎇',(E,h)=>{const[x,z]=midst(E,h),N=E.k==='newyear';gatherAt(E,x,z,{n:'Sparklers',ic:'🎇',pose:'wave',prop:'sparkler',t:14,r0:2,b:['✨','🎇']});for(let i=0;i<(N?14:5);i++)(E.sk||=[]).push(G.t+4+i*2.2);told(E,'🎇',N?'Midnight. The old year was sent off with sparks':'Everybody wrote a wish into the dark',9);}],
  hunt:['Hide the birds','🐣',(E,h)=>{E.nest={};let n=0;for(let i=0;i<9;i++){const c=lawnCell({x:rnd(LW),z:rnd(LD)});if(c&&!L.objs.some(o=>o.x===c[0]&&o.z===c[1])){addObj('nestegg',...c,irnd(0,3),i%5,{tmp:1});n++;}}const l=folkOf(E).filter(callable).sort((a,b)=>youngish(b)- youngish(a)).slice(0,5);for(const q of l){stopAll(q);enqueue(q,{n:'Look for the birds',ic:'🔎',auto:true,*gen(p){while(true){const o=L.objs.filter(o=>o.type==='nestegg'&&!G.people.some(r=>r!==p&&r._egg===o.id)).sort((a,b)=>dist(p,a)- dist(p,b))[0];if(!o)break;p._egg=o.id;if(!(yield*ACTS.findbird.gen(p,o)))break;}p._egg=0;bubble(p,'🐣');}});}told(E,'🐣',n?`${n} painted birds were hidden. ${h.first} has forgotten where`:'There was no lawn, so the birds stayed in the box',5);}],
  weigh:['Weigh the pumpkins','⚖️',(E,h)=>{const F=FG(),P=F.pump&&F.pump.y===yearNo()?F.pump:null,[x,z]=midst(E,h),g=E.ids.map(byId).filter(Boolean).slice(0,4),l=g.map(q=>[q.first,14+Math.round(quirkOf(q,20+yearNo())*60) / 2]);l.push([h.first,P?P.kg:1.5]);l.sort((a,b)=>b[1]- a[1]);for(let i=0;i<Math.min(4,l.length);i++)putTmp(E,'prizepump',clamp(Math.round(l[i][1] / 9),0,4));gatherAt(E,x,z,{n:'The Weighing',ic:'⚖️',pose:'cheer',t:14,r0:2.2,b:['🎃','⚖️','😮']});const won=l[0][0]===h.first;told(E,'⚖️',won?`The finest pumpkin comes from here: ${l[0][1]} kilos. ${h.first} pretends to be surprised`:`${l[0][0]} wins with ${l[0][1]} kilos. ${P ? `Yours weighed ${P.kg}` : 'From here came one turnip, for company'}`,won?16:7,1);if(won){F.done.medal=(F.done.medal||0)+ 1;chronicle('🎃',`Won the Weighing with ${l[0][1]} kilos`);remember(h,'🎃','Grew the finest pumpkin of the lane',1);ev(h,'pumpkin');}}],
  names:['Hand out the presents','🎁',(E,h)=>{const o=putTmp(E,'gifts',irnd(0,2)),[x,z]=midst(E,h),l=gatherAt(E,o?o.x+.5:x,o?o.z+.5:z,{n:'Swap the presents',ic:'🎁',pose:'cook',t:10,b:['🎁','❓','😄']},null,function*(p){yield*wait(p,4,{pose:chance(.8)?'cheer':'laugh'});needs1(p,'fun',15);});const a=pick(l),b=pick(l.filter(q=>q!==a));if(a&&b)told(E,'🎁',`${a.first} got the present with ${b.first}’s name on it: ${pick(['knitted oven gloves for the garden', 'a map of a town that does not exist', 'one very good spoon', 'a bell for the bicycle nobody has'])}`,10);for(const q of l)for(const r of l)if(q!==r)changeRel(q,r,2,1);}],
  vows:['Say yes','💍',(E,h)=>{const p=[h,...fam()].find(q=>{const o=partnerOf(q);return o&&rel(q,o).s==='engaged'&&!q.away&&!o.away;}),q=p&&partnerOf(p);if(!p||!callable(p)||q._hold||p._res>G.t){const o=byId(E.duo?.find(i=>!byId(i)?.hh));if(!p&&o&&atHome(o)){invite(o,'came to the party');o.visit=E.end+20;E.ids.push(o.id);}if(!(E.vt>(p?7:4))){E.vt=(E.vt||0)+ 1;E.mo.push(['vows',G.t+12]);}return;}const A=L.objs.find(o=>o.type==='vowarch'),[x,z]=A?center(A):midst(E,h);clearWay(p,q,'marry');stopAll(p);stopAll(q);p.needs.bladder=Math.max(p.needs.bladder,0);q.needs.bladder=Math.max(q.needs.bladder,0);const c=spotsRound(x,z,2,1);enqueue(q,{n:'The ceremony',ic:'💒',auto:false,*gen(a){if(c[1])yield*goto(a,[c[1]]);yield*wait(a,30,{pose:'listen',until:()=>a._hold});}});enqueue(p,{n:'The ceremony',ic:'💒',auto:false,*gen(a){if(c[0])yield*goto(a,[c[0]]);yield*wait(a,5,{pose:'talk'});if(rel(a,q).s==='engaged')yield*doSocial(a,q,'marry');if(rel(a,q).s==='married'){burst(a.x,2.4,a.z,120,['#ffffff','#f3b6c4','#fff4dc'],{v:1.4,up:1.6,w:6,life:3});told(E,'💍',pick([`${a.first} said yes before the question was over`,`${q.first} said yes, and then cried on the nearest neighbour`]),12);moment('💒',`The wedding of ${a.first} and ${q.first}`,[a,q],4,false,2);}}});gatherAt(E,x,z,{n:'Watch the ceremony',ic:'🥹',pose:'listen',t:26,r0:2.4,b:['🥹','🤍','💐']},folkOf(E).filter(r=>r!==p&&r!==q));}],
  bouquet:['Throw the bouquet','💐',(E,h)=>{const[x,z]=midst(E,h),b=byId(E.bride)||h;if(callable(b)){stopAll(b);enqueue(b,{n:'Throw the bouquet',ic:'💐',auto:true,*gen(p){yield*wait(p,4,{pose:'hold',prop:'bouquet'});yield*wait(p,2,{pose:'lob'});}});}const l=gatherAt(E,x,z,{n:'Catch the bouquet',ic:'💐',pose:'cheer',t:9,r0:2.2},folkOf(E).filter(q=>q!==b&&big(q)&&q.age!=='child')),c=pick(l.filter(q=>!partnerOf(q)))||pick(l);if(c){told(E,'💐',`${c.first} caught the bouquet and has gone very quiet`,7);bubble(c,'💐');ev(c,'bouquet');}}],
};
OBJ.prizepump={n:'Prize pumpkin',w:1,d:1,env:3,p:0,cols:[0,1,2,3,4],acts:['admire'],sys:1};MODEL.prizepump=c=>{const s=.22+.07*c;return[Array.from({length:9},(_,i)=>S(s*.62,'cer:#ec7f1e',cos(i*.698)*s*.5,s*.62,sin(i*.698)*s*.5,.8,1,.8)),C(.03,.14,'wood:#5f7a3a',0,s*1.15,0,.02)];};
Object.assign(ACTS,{
  unwrap:{n:'Open the presents',ic:'🎁',ok:big,*gen(p,o){if(!(yield*goto(p,cellsAt(o))))return;const[x,z]=center(o);p.face=angTo(p,x,z);yield*wait(p,7,{pose:'crouch',r:{fun:2}});burst(x,.5,z,50,['#e8604c','#f5d35e','#4aa3d8','#6bbf73'],{v:1.5,up:2.4,size:.07});if(L.objs.includes(o))removeObj(o);needs1(p,'fun',30);yield*wait(p,3,{pose:'cheer'});}},
  findbird:{n:'Pick up the painted bird',ic:'🐣',v:1,ad:{fun:20},ok:big,*gen(p,o){if(!(yield*goto(p,cellsAt(o),1,1))||!L.objs.includes(o))return false;yield*wait(p,1.6,{pose:'crouch'});if(!L.objs.includes(o))return true;removeObj(o);bubble(p,'🐣');needs1(p,'fun',12);const E=G.event,N=E?.nest;if(N){N[p.id]=(N[p.id]||0)+ 1;score(1.5);if(!L.objs.some(o=>o.type==='nestegg')){const w=byId(+Object.keys(N).sort((a,b)=>N[b]- N[a])[0]);if(w){E.log=E.log.filter(l=>!l[1].includes('has forgotten where'));told(E,'🐣',`${w.first} found ${N[w.id]} birds and decides what is for supper: ${dishName(tasteOf(w).f)}`,8,1);FG().last=FG().last.filter(i=>i!==tasteOf(w).f);if(w.hh)remember(w,'🐣','Found the most birds on Nest Day',1);}}}return true;}},
});
function roomyCell(p){let b=null,n=0;for(let x=1;x<LW-1;x++)for(let z=1;z<LD-1;z++){const R=roomAt(x,z);if(!R||!walkable(x,z))continue;let c=0;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(inLot(x+i,z+j)&&roomAt(x+i,z+j)===R&&walkable(x+i,z+j)&&cost[pi(x+i,z+j)]<3)c++;c +=roomAt(p.x,p.z)===R?2:0;if(c>n){n=c;b=[x,z];}}return b;}
/** decoration, food on the tables, hats, and the list of what will happen */
function dressParty(p,P){
  const E=G.event,D=(PARTY[P.k][2]+({club:',dance',date:',toast'}[P.mu]||'')).split(','),len=E.end-G.t;E.pl=P;E.log=[];E.s=clamp(E.s +(FG().rep||0)*2 +(P.f-1)*4+P.d*3,10,50);{const c=P.w==='garden'?lawnCell({x:LW / 2,z:LD-6,mid:1},1):roomyCell(p);if(c)E.at=[c[0]+ .5,c[1]+ .5];}
  if(P.k==='wedding'){const w=[p,...fam()].find(q=>{const o=partnerOf(q);return o&&rel(q,o).s==='engaged';}),o=w&&partnerOf(w);E.bride=w?(w.g==='f'?w.id:o.g==='f'?o.id:0):0;E.duo=w?[w.id,o.id]:[];putTmp(E,'vowarch',P.b%3);}
  else E.hat={costume:'mask',kids:'party',birthday:'party',newyear:'party',long:'wreath'}[P.k]||null;
  if(P.d){const l=P.k==='wake'?[]:isYear(P.k)&&P.k!=='nest'||P.k==='newyear'?['lampions','lampions']:P.k==='wedding'?['bunting','lampions']:['bunting','bunting'];l.forEach((t,i)=>putTmp({at:E.at||[LW / 2,LD-4]},t,P.k==='weigh'?0:i));}
  if(P.k==='candle')for(const t of L.objs.filter(t=>['table','coffee','counter','nightstand','desk','dresser'].includes(asT(t))&&roomAt(t.x,t.z)).slice(0,7)){const[cx,cz]=center(t),c=cellsOf(t)[0],h={coffee:.43,counter:.9}[asT(t)]||(asT(t)==='table'?.77:0);if(h)addObj('candle',c[0],c[1],0,irnd(0,2),{y:h,ox:cx-c[0]- .5 -(foot(t)[0]>1?.35:.25),oz:cz-c[1]- .5+.2,tmp:1});}
  if(P.f){const w={weigh:['Pumpkin soup'],nest:['Carrot cake','Breakfast rolls'],candle:['Spice biscuits'],kids:['Pizza','Berry muffins'],garden:['Garden salad'],long:['Barbecue'],dinner:['Roast chicken','Vegetable lasagne'],newyear:['Goulash','Potato gratin'],wake:['Leek tart'],housewarm:['Pizza']}[P.k]||[],l=[...w.filter(n=>n in FOODN).map(n=>FOODN[n]),...FOOD.map((f,i)=>i).filter(i=>FOOD[i].at&& /[kst]/.test(FOOD[i].at)&&i!==JAM).sort(()=>rnd()- .5)].slice(0,P.f*2);if(P.k==='wedding')l.unshift(FOODN['Wedding cake']);for(const i of l){const b=boardFor(p),n=i===FOODN['Wedding cake']?14:8,x={u:G.t+900,tmp:n>8?0:1};if(b)putPlatter(b[0],b[1],i,n,5+P.f*1.5,x);else{const c=spotsRound(...midst(E,p),30).find(c=>canPlace('platter',...c,0));if(c)addObj('platter',...c,0,i,{n,q:5+P.f*1.5,...x});}}} // no table in the house: a picnic
  const n0=P.g.length?60:15;E.mo=D.filter(k=>MOM[k]).map((k,i)=>[k,G.t+n0 +(i+rnd(.1,.5))*(len-n0-25) / D.length]);if(P.k==='newyear'){const m=(day()+ 1)*1440;E.end=m+45;const at={toast:m-2,sparks:m+5};for(const e of E.mo)e[1]=at[e[0]]??Math.min(e[1],m-40);}lotVer++;ui('all');
}
/** gives the party that was planned; free: a small feast among ourselves costs nothing */
function giveParty(p,P,free){
  if(G.event||G.out)return;const c=free?0:planCost(P);if(G.money<c){note('Not enough money for that','💸');return;}if(c)pay(-c);const k=P.k,l=P.g.map(byId).filter(q=>q&&atHome(q)),inv=l.map((q,i)=>({id:q.id,t:G.t+4+i*7}));
  if(['party','birthday','wedding','poolparty'].includes(k)){giveParty.P=P;startParty(p,k);giveParty.P=null;if(G.event){const x=k==='wedding'&&G.event.inv.filter(i=>!P.g.includes(i.id)&&partnerOf(byId(i.id))?.hh&&rel(partnerOf(byId(i.id)),byId(i.id)).s==='engaged');G.event.inv=[...(x||[]),...inv];dressParty(p,P);}return;}
  startEvent(k,p,[],isYear(k)?250:280,inv);dressParty(p,P);note(isYear(k)?`${EVENTS[k].n}. ${YEARTX[k]}`:`${EVENTS[k].n}: the guests are on their way`,EVENTS[k].ic,p);snd('fanfare');
}
{const f=startParty;startParty=function(p,k='party'){f(p,k);if(G.event?.k===k&&!G.event.mo&&!giveParty.P)dressParty(p,{...newPlan(p,k),f:0,d:0,who:null,w:'house'});};}
{const f=tickEvent;tickEvent=function(){const E=G.event;if(E?.duo?.some(i=>!byId(i))){G.event=null;ui('all');return;}if(E?.mo){const h=byId(E.host);if(h&&!h.away&&E.mo.length){const i=E.mo.findIndex(e=>G.t>=e[1]);if(i>=0){const[k]=E.mo.splice(i,1)[0];try{MOM[k][2](E,h);}catch(e){console.error(e);}}}while(E.sk?.length&&G.t>=E.sk[0]){E.sk.shift();const[x,z]=midst(E,h||{x:13,z:18});burst(x+rnd(-5,5),rnd(5,8),z+rnd(-4,4),60,pick([['#ffd76a','#fff4dc'],['#ff7a8f','#ffd9e2'],['#7fd0ff','#ffffff'],['#9fe08a','#fffbe0']]),{v:3,up:.4,size:.09,g:.9,glow:3,life:1.8});snd('rocket');}}f();};}
{const f=endEvent;endEvent=function(){const E=G.event;if(!E?.mo)return f();const l=evLevel(E.s),h=byId(E.host);f();tidyParty();const F=FG();F.rep=clamp((F.rep||0)+[-2,-.7,.3,1,1.6][l],-5,5);F.done[E.k]=day();if(l>2&&h){const g=E.ids.map(byId).filter(Boolean);if(g.length>1){const a=pick(g),b=pick(g.filter(q=>q!==a));changeRel(a,b,10,6);}if(isYear(E.k))chronicle(EVENTS[E.k].ic,EVENTS[E.k].w[l]);}if(E.k==='wedding')F.mor={d:day()+(hour()<6?0:1),l};if(E.k==='wake')for(const q of fam())q.aspS=clamp(q.aspS+12);if(isYear(E.k))for(const q of fam())ev(q,'feast');};}
function candleLit(o){return!!G?.event&&G.event.k==='candle'&&!['candle','lampions','xmas'].includes(o.type);}
function tidyParty(){for(const o of[...L.objs])if(o.tmp&&!G.event)removeObj(o);lotVer++;}
function eventBody(E){if(!E.log?.length)return null;const b=el('div','evlog');for(const[ic,t]of E.log)b.append(el('p','evl',`${ic} ${esc(t)}`));return b;}
/** in the menu of a host: what one can start without waiting for it */
const partyMenu=p=>{const E=G.event;if(!E?.mo||!p.hh||p.away)return[];const l=[...new Set(E.mo.map(e=>e[0]))].filter(k=>MOM[k][0]&&(E.ids.length||E.k!=='wedding'));return l.length?[{n:EVENTS[E.k].n,ic:EVENTS[E.k].ic,sub:l.map(k=>({n:MOM[k][0],ic:MOM[k][1],f:()=>{const i=E.mo.findIndex(e=>e[0]===k);if(i<0||G.event!==E)return;E.mo.splice(i,1);score(3);MOM[k][2](E,k==='speech'||k==='toast'?p:byId(E.host)||p);}}))}]:[];};
/** the evening before: how shall we celebrate */
function askFeast(k){
  const h=selP(),p=h&&grown(h)&&!h.away?h:fam().find(q=>grown(q)&&!q.away)||fam().find(q=>big(q));if(!p||G.event)return;const P=newPlan(p,k),F=FG(),c=planCost(P),go=m=>()=>{F.pln={k,d:F.askd??day(),m};};
  dialog({ic:EVENTS[k].ic,title:`Tomorrow: ${EVENTS[k].n}`,text:`${YEARTX[k]}.`,ask:['feast',k],esc:go(1),buttons:[[`Invite the lane (${money(c)})`,go(2),'main',()=>G.money>=c],['Just us',go(1)],['Not this year',go(0)]]});
}
{const f=askAgain;askAgain=function(a){if(a[0]==='feast')askFeast(a[1]);else f(a);};}
function feastHour(H){
  const F=FG();if(!G.event)tidyParty();if(H>16&&H<22&&!G.out&&!modal){const k=feastOn(day()+ 1);if(k&&F.askd!==day()+ 1){F.askd=day()+ 1;askFeast(k);}}
  if(H===8&&F.mor?.d===day()){const l=F.mor.l;F.mor=null;F.left.push({i:FOODN['Wedding cake'],n:5,q:7,d:day()});note(l>2?'The morning after: there is wedding cake for breakfast, and a shoe in the hedge that belongs to nobody':'The morning after: five pieces of cake are left, and nobody talks about the speech','💒');}
  const P=F.pln;if(P&&P.m&&P.d===day()&&!G.event&&!G.out&&!G.trip&&H>=Math.floor(FEASTHOUR[P.k])&&H<21){const p=fam().find(q=>grown(q)&&!q.away)||fam().find(q=>big(q)&&!q.away);if(p){F.pln=null;const pl=newPlan(p,P.k);if(P.m===1){pl.g=[];pl.f=1;pl.d=1;}giveParty(p,pl,P.m===1);}}
  if(H===18&&day()%20===19&&!G.event&&sayOnce('ny',15))note('It is the last evening of the year. A party can be arranged by phone','🎆');
}
{const f=hourly;hourly=function(H){f(H);feastHour(H);};}
{const l=Object.entries(PHONE),at=l.findIndex(q=>q[0]==='party'),e={sub:1,n:'Plan a party…',ic:'📋',g:'Throw a party',ok:()=>!G.event&&!G.out&&hour()>8&&hour()<21.5,f:p=>openPartyPlan(p)};for(const k in PHONE)delete PHONE[k];for(const[k,v]of[...l.slice(0,at),['planparty',e],...l.slice(at)])PHONE[k]=v;}
const FEASTWANTS=[['favdish',()=>'Eat a favourite dish','❤️',450,{pleasure:4,family:2},p=>[null]],['snowman',()=>'Build a snowman','⛄',500,{growup:6,pleasure:2},p=>WX.snow>0||wxG().d>.3?[null]:[]],['harvest',()=>'Bring in a harvest','🧺',600,{family:2,knowledge:1},p=>L.objs.some(o=>o.type==='veg')?[null]:[]],['feast',()=>'Celebrate the next feast of the year','🎏',900,{family:4,popularity:3,growup:3},p=>(nextFeast()?.[1]??9)<4?[null]:[]],['puddle',()=>'Jump into a puddle','💦',350,{growup:5},p=>WX.wet>.5?[null]:[]]];
WANTS.push(...FEASTWANTS);
const feastSelf=p=>[...partyMenu(p),...outdoMenu(p)];
HF.fst={};
