/* ============================================================
   The things that exist only once, in the hand and in the house: the seed travels with the object
   ============================================================ */
let styNow=null; // the object whose model is just being made
const styRoll=()=>Math.random()*1e9|0;
/** the model for a seed: made once, kept while it is among the last ninety */
function styModel(t,c,sd,sz){
  const d=OBJ[t],k=[t,c,sd,sz,d.gen==='season'&&G?seasonNow():d.pic==='post'?Lang.t('Soup Again'):''].join();let m=styCache.get(k);if(m){styCache.delete(k);styCache.set(k,m);return m}
  const col=d.cols[c]||d.cols[0],R=styDice(sd);const q=STY[d.gen]((d.km?(d.km[c]||d.km[0])+':':'')+col,R,sz,t),W=q._w;m=bake(G3(q));m._pics=d.pics;if(W)m.add(...W);styCache.set(k,m);
  if(styCache.size>90){const[q,a]=styCache.entries().next().value;styCache.delete(q);a.traverse(o=>{o.geometry?.dispose();if(o.material?.userData.own){o.material.map?.dispose();o.material.dispose()}})}
  return m;
}
{
  const om=objModel;objModel=function(t,c=0){
    const d=OBJ[t];if(!d.gen)return om(t,c);const n=styNow&&styNow.type===t?styNow:null,m=styModel(t,n?n.c||0:c,n?.sd??homeHash(t)*7+c,n?.sz);if(d.pics)d.pics=m._pics;
    if(d.gen==='curt'){const g=m.clone();g.userData.w=g.children.filter(q=>q.name);return g}
    const k=t+c;objCache[k]=m;const g=om(t,c);delete objCache[k];return g;
  };
  const mo=meshObj;meshObj=function(o){if(!OBJ[o.type].gen)return mo(o);o.sd??=homeHash(o.type+o.id+o.x+','+o.z);const was=styNow;styNow=o;try{return mo(o)}finally{styNow=was}};
  const ao=addObj;addObj=function(t,x,z,r,c,extra){if(OBJ[t].gen&&extra?.sd==null){const h=tool?.t===t&&tool.sd!=null;extra={...extra,sd:h?tool.sd:styRoll()};if(h&&tool.sz!=null)extra.sz=tool.sz}return ao(t,x,z,r,c,extra)};
  const mg=makeGhost;makeGhost=function(...a){const t=tool,d=OBJ[t?.t];if(!d?.gen)return mg(...a);if(t.moving){t.sd??=t.moving.sd;t.sz??=t.moving.sz}t.sd??=styRoll();const was=styNow;styNow={type:t.t,c:t.c,sd:t.sd,sz:t.sz};try{return mg(...a)}finally{styNow=was}};
  const tu=toolUp;toolUp=function(...a){const t=tool,n=L.objs.length;tu(...a);if(tool&&tool===t&&t.k==='place'&&!t.moving&&OBJ[t.t].gen&&OBJ[t.t].gen!=='curt'&&L.objs.length>n){t.sd=null;makeGhost()}}; // curtains stay alike: a room has more than one window
  const tb=drawToolbar;drawToolbar=function(){
    tb();const t=$('#tbar'),d=OBJ[tool?.t];if(!t||mode!=='buy'||tool?.k!=='place'||!d?.gen||tool.moving)return;const last=t.lastElementChild,go=()=>{makeGhost();drawToolbar();hoverAgain()},add=(h,f,n)=>{const e=btn(h,f);e.title=n;last.before(e)};
    add('🎲<span>Another one</span>',()=>{tool.sd=null;snd('click');go()},'No two alike');if(d.sh)add(`🔀<span>${tool.sz==null?'Any shape':d.sh[tool.sz]}</span>`,()=>{tool.sz=tool.sz==null?0:tool.sz+1<d.sh.length?tool.sz+1:null;snd('click');go()},'Shape');
  };
  let sea='';listen('hourly',()=>{const s=seasonNow();if(sea!==s){sea=s;for(const o of L.objs)if(OBJ[o.type].gen==='season')meshObj(o)}});
}

/* ---------- how a room hangs together: guests notice it, and so do those who live there. Every third day at most ---------- */
/** one: all of one style · mix: two that get on · mess: a bit of everything · nothing: too little to say */
function styRoom(r){const l=Object.values(rooms[r]?.sty||{}).sort((a,b)=>b-a),n=l.reduce((a,b)=>a+b,0);return n<5?'':l[0]>=n*.8?'one':l.length>3&&l[0]<n*.45?'mess':l[0]+l[1]>=n*.9?'mix':'';}
listen('hourly',(_,H)=>{
  if(H<9||H>21||G.out||G.trip||G.t-(G.styT??-9999)<4000)return;const l=present().filter(p=>big(p)&&!p.svc&&!asleep(p)&&styRoom(roomAt(p.x,p.z))),p=l.find(q=>!q.hh)||pick(l);if(!p||!chance(p.hh?.1:.4))return;
  const r=roomAt(p.x,p.z),k=styRoom(r),[a,b]=homeTaste(p),S=rooms[r].sty,top=Object.keys(S).sort((x,y)=>S[y]-S[x])[0],N=p.first,odd=p.pers.playful>6||p.pers.neat<3;let t,ic='🛋️',v=k==='mess'?odd?4:-2:top===a?6:top===b?-2:3;
  if(p.hh)t=k==='one'&&top===a?`${N} has straightened a picture that was straight`:k==='one'&&top===b?`${N} says nothing about the furniture, and says it twice`:k==='mess'&&!odd?`${N} wants to tidy up and cannot say what is in the wrong place`:'';
  else t=k==='mess'?odd?`${N} feels at home at once. It looks like this there too`:`${N} counts the styles in this room and gives up at four`:k==='mix'?`${N} says that these two should not go together. They do, though`:top===b?`${N} has seen a room like this before, at the dentist’s`:pick([`${N} looks round twice. Everything in here knows everything else`,`${N} sits up straighter in this room. It seems to be expected`]);
  if(!t)return;G.styT=G.t;note(t,ic,p);bubble(p,v>3?'😍':v>0?'🙂':'🤨');p.needs.fun=clamp(p.needs.fun+v*2);const o=!p.hh&&fam().find(q=>big(q)&&!q.away);if(o)rel(p,o).d=clamp(rel(p,o).d+v);
});
