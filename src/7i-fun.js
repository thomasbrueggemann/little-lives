/* More to do, part 6: how it sounds. FUNSND says for a movement
     act  what is heard at the height of a turn
     beat [how fast, what, how often, how loud] in time with the body
     then [at least, at most, what, how loud] now and then; a star is the voice of the person
   and FUNAT the same as then for a thing somebody is busy at */
const FUNSND={
  fgrip:{then:[.55,.6,'fwhirr',1]},fstep:{beat:[5.4,'thud1',1,.5],then:[1.4,4,'blip',.7]},fgrab:{act:'piece'},fbowl:{act:'froll'},fpup:{then:[2,5,'*ooh',.6]},fwand:{act:'whizz1',then:[6,14,'*hum',.4]},
  fpump:{act:'fpump1'},fsplash:{then:[3,8,'*giggle',.6]},fhop:{then:[2.5,6,'*giggle',.7]},ftug:{then:[2,5,'*ooh',.8]},fbrush:{beat:[13,'fbrush1',.5,.6]},fpull:{beat:[1.5,'clonk',1,.5]},fsnip:{then:[1.6,4,'fsnip1',1]},fstir:{then:[1.1,1.3,'slosh',.6]},fsell:{then:[8,18,'*ooh',.6]},fnote:{then:[1.4,3.5,'scribble',.8]},fpin:{then:[2,5,'piece',.7]},
};
const FUNAT={fpaint:[1.2,3,'fsquish',1],fradio:[1.4,3.4,'static',.9]};
{
  const one=(n,make,v,j=.06)=>(t,o,k)=>emit(few(n,3,()=>D.ends(make())),{t,v:v*k,out:o,r:rnd(1-j,1+j)}),thump=(f,s)=>D.env(D.sweep(s,f*1.8,f,30),t=>Math.exp(-t*5/s));
  const mixin=(...l)=>{const d=new Float32Array(Math.max(...l.map(([x,at=0])=>x.length+(at*SR|0))));for(const[x,at=0,v=1]of l)D.mix(d,x,at*SR|0,v);return d;},hiss=(s,f,q=.8,e=t=>Math.sin(Math.min(1,t/s)*Math.PI))=>D.env(D.filt(D.noise(s),'bp',f,q),e),many=(n,f)=>mixin(...Array.from({length:n},(_,i)=>f(i)));
  Object.assign(FX,{
    fwhirr:one('fwhirr',()=>{let p=0;return D.env(D.filt(D.fill(.62,t=>{p=(p+(190+70*Math.sin(t*5))/SR)%1;return p*2-1;}),'bp',900,.7),t=>Math.min(1,t*9,(.62-t)*9));},.07,.12),
    froll:(t,o,k)=>{emit(few('froll',2,()=>D.ends(mixin([hiss(1,t=>240+t*60,.7),0,1],[thump(90,.12),0,.8]))),{t,v:.3*k,out:o});emit(few('fpins',3,()=>D.ends(many(9,i=>[knock(rnd(900,1700),.07),rnd(.35)*(i>0),rnd(.4,1)]))),{t:t+1.55,v:.26*k,out:o});},
    fsquish:one('fsquish',()=>mixin([hiss(.12,900,1.6),0,.8],[hiss(.09,1500,2),.1,.5]),.2,.2),
    froll2:one('froll2',()=>D.env(D.filt(D.noise(2.6),'bp',t=>420+160*Math.sin(t*4.8),.9),t=>.25+.75*Math.abs(Math.sin(t*2.4))),.16),fpump1:one('fpump1',()=>mixin([hiss(.22,1500,.9),0,.8],[hiss(.22,1700,.9),.42,.9],[hiss(.22,1900,.9),.84,1]),.22),fwoosh:one('fwoosh',()=>D.env(D.filt(D.noise(1.1),'bp',t=>700+2600*t,.7),t=>Math.exp(-t*3.2)),.4),
    fbrush1:one('fbrush1',()=>hiss(.07,2600,1.2),.14,.12),fsnip1:one('fsnip1',()=>mixin([D.puff(.03,4200,2,.002,.02)],[knock(2600,.02),.03,.5]),.2),frib:one('frib',()=>many(3,i=>[D.env(D.filt(D.fill(.09,t=>((t*(105+i*9))%1)*2-1),'bp',900,1.6),t=>Math.sin(Math.min(1,t/.09)*Math.PI)),i*.1,.8]),.2,.15),
    fcrash:one('fcrash',()=>many(16,i=>[knock(rnd(500,1500),.07),rnd(.7)*(i/16)+i*.02,rnd(.4,1)]),.4),
  });
  const mem=new WeakMap(),say=(p,s,v)=>s[0]==='*'?Voice.act(p,s.slice(1),v):snd(s,p,p.skills?.creativity,v);
  playHook('music',f=>{f();if(!A.c||A.c.state!=='running'||!G||!L||!A.on||mode!=='live'||!speed||modal||speed>2)return;const now=A.c.currentTime;
    for(const o of L.objs)if(o.type==='ffrog'&&o.gn>2&&(hour()>18||hour()<7)&&!(o._rib>now)){if(o._rib)snd('frib',{x:center(o)[0],z:center(o)[1]},0,1);o._rib=now+rnd(1.2,5);}
    for(const p of G.people){if(p.away||!p._r)continue;const S=FUNSND[p._pose],T=!S&&FUNAT[p._use?.type];if(!S&&!T||hear(p.x,p.z).k<.05)continue;let m=mem.get(p);if(!m)mem.set(p,m={});const u=p._r.act??-1;
      if(S?.act&&u>=.42&&!(m.u>=.42))snd(S.act,p);m.u=u;if(S?.beat){const b=S.beat,n=Math.floor((p._r.tt||0)*b[0]/Math.PI);if(n!==m.n&&m.q===p._pose&&chance(b[2]))snd(b[1],p,0,b[3]);m.n=n;}m.q=p._pose;
      const l=S?S.then:T;if(l){if(!(m.t>now-9))m.t=now+rnd(l[0]);else if(now>=m.t){m.t=now+rnd(l[0],l[1]);say(p,l[2],l[3]);}}}
  });
  // what jolts, climbs or falls is nothing for the heavily pregnant (see the end of 7f-play.js)
  for(const k of FUNROUGH)if(ACTS[k]&&!ROUGH.includes(k)){const A=ACTS[k],ok=A.ok,au=A.auto;ROUGH.push(k);A.okAny=ok;A.ok=(p,o)=>!tooRound(p,k,o)&&ok(p,o);A.auto=(p,o)=>tooRound(p,k,o,1)?-99:au?au(p,o):0;}
}
