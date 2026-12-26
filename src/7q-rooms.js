/* Sounds of the rooms */
{
  const one=(n,make,v,j=.06)=>(t,o,k=1)=>emit(few(n,3,()=>D.ends(make())),{t,v:v*k,out:o,r:rnd(1-j,1+j)}),mix=(...l)=>{const d=new Float32Array(Math.max(...l.map(([x,at=0])=>x.length+(at*SR|0))));for(const[x,at=0,v=1]of l)D.mix(d,x,at*SR|0,v);return d;},thump=(f,s)=>D.env(D.sweep(s,f*1.8,f,30),t=>Math.exp(-t*5/s));
  /* four melodies for the front door; the last one is what every door says */
  const TUNES=[[[76,0],[72,.34],[74,.68],[67,1.02],[67,1.6],[74,1.94],[76,2.28],[72,2.62]],[[76,0],[74,.3],[72,.6],[76,1.1],[74,1.4],[72,1.7],[79,2.2],[77,2.45],[76,2.7]],[[79,0],[75,.34],[79,.9],[75,1.24],[82,1.9]],[[76,0],[72,.42]]];
  Object.assign(FX,{
    switch:one('lswitch',()=>knock(1900,.02),.3),
    kettlew:one('kettlew',()=>D.env(mix([D.sweep(1.5,1500,2350,3)],[D.sweep(1.5,1512,2371,3),0,.7],[D.filt(D.noise(1.5),'bp',2300,2),0,.25]),t=>Math.min(1,t*1.4)*Math.min(1,(1.5-t)*5)*(.8+.2*Math.sin(t*60))),.075,.02),
    blend:one('blend',()=>{let p=0;return D.env(mix([D.filt(D.fill(1.9,t=>{p=(p+(150+210*Math.min(1,t*2.4)+18*Math.sin(t*31))/SR)%1;return p*2-1;}),'lp',1500,.8),0,.5],[D.filt(D.noise(1.9),'bp',2400,.6),0,.35]),t=>Math.min(1,t*9,(1.9-t)*7));},.12,.03),
    micro:one('micro',()=>D.env(D.filt(D.fill(1.6,t=>Math.sin(TAU*100*t)+.4*Math.sin(TAU*200*t)),'lp',500,.7),t=>Math.min(1,t*8,(1.6-t)*6)),.12,.02),
    chalk:one('chalk',()=>mix(...[0,.14,.3].map(at=>[D.filt(D.puff(rnd(.07,.12),rnd(2600,3600),2.2,.012,.03),'hp',1400,.7),at,rnd(.5,1)])),.26,.1),
    dishes:one('dishes',()=>mix([knock(2650,.07)],[knock(3180,.06),.09,.6],[knock(2240,.08),.24,.8],[knock(2900,.05),.31,.4]),.15,.08),
    gong:one('gong',()=>D.ring(196,3.4,[[1,1,2.6],[1.48,.55,1.9],[2.02,.6,1.5],[2.74,.35,1.1],[3.6,.22,.7],[5.1,.12,.35]]),.4,.01),
    glassy:one('glassy',()=>mix([knock(3400,.1)],[knock(2700,.08),.05,.5]),.14),
    cork:one('cork',()=>mix([D.env(D.sweep(.09,260,820,20),t=>Math.exp(-t*30))],[D.puff(.2,1200,.6,.01,.12),.05,.25],[D.env(D.sweep(.05,420,760,30),t=>Math.exp(-t*50)),.34,.5],[D.env(D.sweep(.05,380,700,30),t=>Math.exp(-t*50)),.46,.5]),.34),
    scrubt:one('scrubt',()=>mix(...[0,.1,.2,.3].map((at,i)=>[D.puff(.07,i%2?4300:3600,1.6,.015,.03),at,.8])),.1),
    drum:one('drum',()=>D.env(mix([D.filt(D.noise(2.2),'bp',420,.6),0,.6],[thump(70,.2),.3,.5],[thump(64,.2),1,.5],[thump(72,.2),1.7,.5]),t=>Math.min(1,t*3,(2.2-t)*3)),.17,.02),
    chimes:(t,o,k=1,x=0)=>{tune('vibes',(TUNES[x]||TUNES[3]).map(([m,at])=>[m,at,1.1]),t,.2*k,o);return 3;},
    morning:(t,o,k=1)=>tune('glock',[[79,0,.2],[83,.16,.2],[86,.32,.2],[91,.48,.4],[86,.8,.2],[91,.96,.6]],t,.13*k,o),
    robovoice:one('robovoice',()=>{let p=0;return D.env(D.filt(D.fill(.7,t=>{p=(p+165/SR)%1;return(p*2-1)*(.5+.5*Math.sign(Math.sin(TAU*27*t)));}),'bp',t=>700+350*Math.sin(t*9),1.4),t=>Math.min(1,t*12,(.7-t)*9));},.2,.12),
    foam:one('foam',()=>D.env(D.filt(D.noise(1.4),'bp',t=>2600-900*t,.5),t=>Math.min(1,t*20,(1.4-t)*3)),.3),
    sockhit:one('sockhit',()=>D.puff(.12,420,.7,.006,.08),.3),
  });
  FX.clink=FX.clink||FX.glassy;Object.assign(GAP,{kettlew:3,blend:1.6,gong:1,chimes:3,morning:3,scrubt:.3,chalk:.3,drum:2,robovoice:.7});
  /* while they run */
  refreshRoomSound=()=>{for(const o of L.objs){const l=o.type==='dryer'&&o.run>G.t?['drum',.5]:o.type==='roomfan'&&o.fan>G.t?['drone',.28]:o.type==='ironstove'&&o.lit>G.t?['crackle',.7]:o.qon>G.t&&o.type==='kettle'?['bubbles',.5]:0;if(l&&!(o._rsn>performance.now())){o._rsn=performance.now()+(l[0]==='crackle'?rnd(400,1500):l[0]==='drum'?2300:l[0]==='drone'?1450:500);const[x,z]=center(o);snd(l[0],{x,z},0,l[1]);}}};
}
