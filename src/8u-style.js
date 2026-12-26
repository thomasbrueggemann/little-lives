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
