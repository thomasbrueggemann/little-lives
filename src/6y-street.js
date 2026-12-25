/* The lane, second helping: a mix of ages that lasts, moving in and out with reasons that do not repeat,
   more doorstep dialogs, and a lighter load for the daily work. Texts: 0c-de-street.js (blocks "#: ~st…").

   G.lv  said { key: day it was last used } · away [{ p: who has left, at: day they may come back }] · vi { kind: variant at the door } */

{const B=laneBook();for(const bl of DE_MORE.find(t=>typeof t==='string'&&t.includes('\n#: ~stin_')).split('\n#: ~').slice(1)){const[h,...ls]=bl.split('\n'),l=B[h.trim()]=[];for(const s of ls){const i=s.indexOf(' = ');if(i<0||s[0]==='#')break;l.push(s.slice(0,i));}}}
Object.assign(LANEIC,{stleave:'🎒',stkinleave:'🧳',stret:'🚲',stownmove:'📦',stexpect:'👶'});

/* ---------- nothing is said twice within two months ---------- */
const STREET_REST=60,streetSaid=()=>laneState().said||(laneState().said={}),streetRested=k=>!(day()-(streetSaid()[k]??-999)<STREET_REST);
/** a line out of these blocks that has rested: [block, text], or null. It is marked as used */
function streetWhy(blocks,v={}){
  const B=laneBook(),l=blocks.flatMap(b=>(B[b]||[]).map((_,i)=>[b,i])).filter(([b,i])=>streetRested(b+' '+i));if(!l.length)return null;const[b,i]=pick(l);streetSaid()[b+' '+i]=day();return[b,laneTx(b,v,i)];
}

/* ---------- a mix of ages ---------- */
/** how readily couples have children: more while the lane is short of them */
function streetBaby(){const M=streetMix(),k=M.kids;return M.n>28?.1:k<.18?2:k<.24?1.3:k<.3?.6:.15;}
/** the people whose years the lane looks after: not played, not waiting for their story */
const streetFolk=()=>towns().filter(p=>{const h=homeOf(p);return h&&!h.played&&h.id!==G.home;});
function streetMix(l=streetFolk()){const n=l.length||1,k=l.filter(p=>!grown(p)).length,e=l.filter(p=>p.age==='elder').length;return{n:l.length,kids:k/n,elders:e/n};}
/** neighbours grow up and old more slowly than a day at a time, so that there is always somebody of every age. Called before townDay counts the day */
function streetAge(){
  if(!G.opts.aging)return;const M=streetMix(),D=day();
  for(const p of streetFolk()){if(p.days<1||!atHome(p)||p.age==='elder'||little(p))continue;const odd=(D+p.id)%2;let hold=odd;
    if(p.age!=='adult')hold=M.kids>.32?0:M.kids<.2?(D+p.id)%3!==0:odd;
    else if(laneSoft(p)||M.elders>.19&&p.days>=STAGE.adult.days-2)hold=1;
    if(hold)p.days--;}
}
/** may this person be sent away? Nobody who is busy with a story, expecting, or close to the family that is played */
const streetMine=p=>fam().some(q=>kin(p,q)||rel(p,q).s||q.parents.includes(p.id)||p.parents.includes(q.id)||rel(q,p).c||rel(q,p).l>65);
const streetFree=p=>laneLives(p)&&!laneSoft(p)&&!streetMine(p)&&!p.preg&&!p.mate&&!p.crewk&&!homeOf(p).wait&&!homeOf(p).hol&&!(day()<90&&(homeOf(p).tale||laneOurs(p)))&&!G.hearts?.mail?.some(x=>x.a===p.id||x.b===p.id);
/** one person leaves the lane, with a reason. A home nobody is left in is free again */
function streetOff(p,kind,block){
  const h=homeOf(p),w=streetWhy([block],{p});if(!w)return false;const e=laneTell(kind,[p],{t:w[1]});laneGone(p,w[1]);
  if(kind==='stleave')laneState().away=[...(laneState().away||[]),{p:{id:p.id,first:p.first,last:p.last,g:p.g,look:p.look,parents:p.parents,pers:p.pers,skills:p.skills,bio:p.bio},hid:h.id,at:day()+irnd(18,50)}].slice(-8);
  p.hid=0;laneGo(p);if(!membersOf(h).length)G.homes=G.homes.filter(x=>x!==h);return e;
}
/** some of those who left come home again, grown */
function streetBack(){
  const S=laneState();for(const x of(S.away||[]).filter(x=>day()>=x.at)){S.away=S.away.filter(y=>y!==x);const h=G.homes.find(h=>h.id===x.hid),M=streetMix();
    if(!h||h.played||h.id===G.home||membersOf(h).length>5||M.n>27||byId(x.p.id)||!chance(.6))continue;const w=streetWhy(['stback']);if(!w)continue;
    const{id,...o}=x.p,k=mkPerson({...o,age:'adult',hid:h.id,days:irnd(2,8)});k.id=id;k.away={k:'off'};initRun(k);G.people.push(k);delete G.tree[id];
    for(const q of membersOf(h))if(q!==k){const par=k.parents.includes(q.id),sib=q.parents.some(i=>k.parents.includes(i));setKin(q,k,par?'child':sib?'sibling':'family',par?'parent':sib?'sibling':'family');for(const R of[rel(q,k),rel(k,q)]){R.d=R.l=55;R.met=1;}}
    const i=S.gone.findIndex(g=>g.i===id);if(i>=0)S.gone.splice(i,1);laneTell('stret',[k],{t:w[1]});}
}
buildHook('townDay',g=>{
  if(!G.plot)return g();const S=laneState(),teens=streetFolk().filter(p=>p.age==='teen'),homes0=new Set(G.homes.map(h=>h.id));streetAge();g();
  for(const p of teens)if(p.age==='adult'&&G.people.includes(p)&&streetFree(p)&&membersOf(homeOf(p)).some(q=>q!==p&&grown(q))&&streetMix().n>18&&chance(.45))streetOff(p,'stleave','stteen');
  const M=streetMix();if(M.elders>.21&&M.n>17&&chance(M.elders>.25?1:.4)){const left=b=>laneBook()[b].filter((_,i)=>streetRested(b+' '+i)).length,whole=p=>{const q=partnerOf(p);return!q||rel(p,q).s!=='married'||q.age==='elder'&&q.hid===p.hid&&streetFree(q)&&left('stkin')>1;},l=streetFolk().filter(p=>p.age==='elder'&&streetFree(p)&&whole(p)),p=l.length&&pick(l);if(p){const q=partnerOf(p),too=q&&q.age==='elder'&&q.hid===p.hid&&streetFree(q);if(streetOff(p,'stkinleave','stkin')&&too)streetOff(q,'stkinleave','stkin');}}
  streetBack();
  for(const h of G.homes)if(!homes0.has(h.id)){const m=membersOf(h);if(m.length===1&&m[0].parents.length&&!S.log.some(e=>e.a.includes(m[0].id)&&e.d===day()+1)){const w=streetWhy(['stown']);if(w)laneTell('stownmove',m,{t:w[1]});}}
});

/* ---------- at the door: thirty-odd small matters, and nothing again within two months ---------- */
LANEKNOCK.push(...[['&6 r.kind+4','&-2'],['&7 f8','&-3'],['S-1 &8 r.kind+4','&1 r.stingy+3'],['&5 r.kind+3','k.logic &6'],['in &9','&-2'],['k.mechanical &8 r.kind+3','&-3'],['&4','in &6 r.kind+3'],['S4 &8','S1 &1'],['k.mechanical &10 r.kind+4','&5'],['k.logic &4','&1'],['k.charisma &9 f6','&-4'],['&5','k.body &7 f4'],['&9 r.host+5','&-4 r.stingy+4'],['&-1','&8 k.logic f5'],['&8 f8','&3'],['&7 r.kind+5','&-2'],['$-3 &-1 r.sharp+3','&3'],['r.odd+4 &8 f6','&1'],['k.logic &8 f5','&-2'],['&8 r.kind+3','&-1'],['&-6 r.sharp+4','&8 r.kind+3'],['k.cooking &7','&3 r.odd+3'],['&7 f6 r.kind+3','&-3'],['&8 r.kind+4','&-4 r.stingy+4'],['&9 r.cook+7 k.cooking','&2'],['&6 r.kind+3','&-7 r.sharp+4']]);
/** which wording of this kind of visit has rested: its number, or -1 */
function streetFresh(k){const T=laneBook()['v '+k];if(!T)return 0;const l=T.slice(1).map((_,i)=>i).filter(i=>streetRested('v '+k+' '+i));return l.length?pick(l):-1;}
LANEVISIT.knock.who=p=>{const l=LANEKNOCK.map((_,i)=>i).filter(i=>streetRested('knock '+i)),i=l.length&&pick(l),q=l.length&&laneNear(q=>grown(q)&&laneLike(p,q)>-25);return q&&[q,i];};
LANEVISIT.knock.on=x=>{streetSaid()['knock '+x]=day();};
buildHook('laneRing',(g,k,q,p,x)=>{if(k!=='knock'){const i=Math.max(0,streetFresh(k));(laneState().vi||(laneState().vi={}))[k]=i;streetSaid()['v '+k+' '+i]=day();}g(k,q,p,x);});

/* ---------- the daily work, lighter ---------- */
/** a neighbour who is at home over there needs no thought from one minute to the next */
buildHook('tickPerson',(g,p,dt)=>{if(!p.hh&&p.away?.k==='off'&&!p.away.until&&!p.svc&&!p.ghost)return;g(p,dt);});
/** who strolls past: mostly the same faces as before, so that no new figure has to be built every time */
function streetStrollers(c){const known=c.filter(q=>q._r);return known.length>2&&chance(.8)?known:c;}
