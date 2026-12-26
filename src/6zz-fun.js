/* More to do, part 5: everything is entered in the lists of the game */
{ // the tired, the late and the content leave it for tomorrow
  const mild=p=>(p.needs.energy<45||hour()>bedHour(p)-2?.2:1)*(p.needs.fun>70?.3:1);playTx('x');for(const r of FUNTX.join('\n').split('\n')){const m=/^(\w+) (\d) (.+)$/.exec(r);if(m)((playTxs[m[1]]||={})[m[2]]||=[]).push(m[3]);}
  const soc=ACTS.cards.auto,wh={sport:'sport',music:'music',art:'art',words:'words',games:'games',tinker:'tinker',science:'science',nature:'nature',screen:'screen',cook:'cook',style:'style',collect:'collect'};
  for(const k in FUNG){
    const D=PLAYG[k]=FUNG[k],T=PLAYTURN[k],ta=playTaste(...D.t||[1]),ok=playOk(k,D);D.ps=funPs(D,D.ps);
    PLAYTURN[k]=(q,o,lv,l,g,O)=>{if(lv<1||lv>2&&q.skills[D.sk]>=6){q._fa=G.t+D.d*.75;q._fl=q._fa+2;q._bo=lv>0;}if(D.fan&&!((g.cr||0)>G.t)){g.cr=G.t+20;funCrowd(q,o,g,D.fan,D.kids?funKid:w=>w.pers.outgoing*.12-.7);}T?.(q,o,lv,l,g,O);};
    ACTS[k]={n:D.n,ic:D.ic,ad:{fun:D.co===undefined?46:40,social:8},v:1,ok:(p,o)=>ok(p,o)&&(!D.ok||D.ok(p,o)),to:playSub(k),gen:(p,o,x,A)=>playGame(p,o,k,x,A),
      nm:(p,o)=>o._g?.ids.length&&!o._g.ids.includes(p.id)?'Join in':D.n,
      auto:(p,o)=>{if(worn(p))return-999;const g=o._g;if(g?.ids.length)return g.ids.length>=D.max||g.ids.some(i=>isMad(p,byId(i)))?-99:(4+g.ids.reduce((s,i)=>s+(p.rel[i]?.d||0),0)/30)*playOft(p,k)*mild(p);const m=D.max>1&&present().some(q=>q!==p&&playFits(D.a,q)&&playIdle(q));return m?6*mild(p)*playOft(p,k)/(1+playSum(p)):D.need?-99:0;}};
    TASTE[k]=p=>ta(p)*(D.ts?D.ts(p):1)*playOft(p,k)*mild(p);
  }
  for(const k in FUNS){
    const D=PLAYS[k]=FUNS[k],ta=playTaste(...D.t||[1]);
    ACTS[k]={n:D.n,nm:D.nm,ic:D.ic,ad:D.ad,v:D.v??1,to:D.to,auto:(p,o)=>worn(p)?-999:D.auto?D.auto(p,o):0,ok:(p,o)=>playFits(D.a,p)&&!o.broken&&(!D.out||!hourDark())&&(!D.ok||D.ok(p,o)),gen:(p,o,x,A)=>playSolo(p,o,x?.[2],A,k)};
    TASTE[k]=p=>ta(p)*(D.ts?D.ts(p):1)*playOft(p,k)*mild(p);if(D.on)for(const t of[D.on].flat())OBJ[t].acts=[...OBJ[t].acts,k];
  }
  for(const T of[FUNG,FUNS])for(const k in T){const h=T[k].hob;if(!h)continue;HOBBY_OF[k]=h;WHIMKIND[k]=wh[h];if(T[k].out)WHIMOUT.add(k);if(T[k].call)CALLOF[k]=h;}
  for(const k in FUNC){const D=FUNS[k],[open,a,b,hit,miss,end]=FUNC[k].split('|').map(s=>s.split(',').map(v=>v==='-'?null:v)),E=PLAYEACH[k];COURSE[k]={m:D.pro?60:D.m,sk:D.sk,base:[D.ps],open,mid:[a,b],hit,miss,end,lv:p=>p._plv};PLAYEACH[k]=(p,o,dt,lv,t)=>{p._plv=lv;E?.(p,o,dt,lv,t);};coWrap(k);}
}
