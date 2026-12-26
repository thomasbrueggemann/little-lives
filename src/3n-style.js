/*    Bathroom and stove in the eight styles: put together from the fronts,
   tops and feet of the furniture (3c-home.js), so that they are one family */
{
  const{front,top,stand,crest,four,wire,lie,at,oval}=homeParts.kit,sh=shade,WH='cer:#fbfaf5',WA='water:#bfe3e6',PANE=mat('#cfe6ee',{roughness:.04,metalness:.55}),GOLD='metal:#dcb75e',PI2=Math.PI/2,N=(n,f)=>Array.from({length:n},(_,i)=>f(i)),pm=f=>[-1,1].map(f);
  /** rounded with three steps instead of five, and small round things with fewer sides: nobody can tell on a stove */
  const R=(w,h,d,c,x=0,y=0,z=0,r=.06)=>put(geo(`q${w},${h},${d},${r}`,()=>roundBox(w,h,d,r,3)),c,x,y+h/2,z),cy=(r,h,c,x,y,z,n=12)=>put(geo(['cy',r,h,n].join(),()=>new THREE.CylinderGeometry(r,r,h,n)),c,x,y+h/2,z);
  const thin=l=>{for(const m of[l].flat(9))m?.traverse?.(q=>{const g=q.geometry,P=g?.parameters;if(g?.type==='SphereGeometry'){const n=q.scale.x<.05?8:14;if(n<P.widthSegments)q.geometry=geo('s'+n,()=>new THREE.SphereGeometry(1,n,n*.7|0))}else if(g?.type==='LatheGeometry'){const w=Math.max(...P.points.map(p=>p.x)),n=w<.045?9:w<.14?14:26;if(n<P.segments)q.geometry=geo('lt'+g.uuid+n,()=>new THREE.LatheGeometry(P.points,n))}});return l};
  /** the side of something that has no doors: w by h, z is the plane it lies on */
  const wain=(s,w,h,c,x,y,z)=>{const n=Math.round(w/.12),m=Math.max(2,Math.round(h/.14)),b=B(w,h,.017,sh(c,s==='co'?.8:.62),x,y,z-.0045);return[b,...{
    co:()=>[N(n,i=>B(w/n-.008,h,.016,sh(c,.96+i%2*.05),x+(i+.5)*w/n-w/2,y,z+.004)),B(w,.045,.026,c,x,y+h-.045,z+.006),B(w,.07,.026,c,x,y,z+.006)],
    mo:()=>[B(w-.01,h-.01,.02,c,x,y+.005,z+.004)],
    mi:()=>{const k=n*1.5|0;return N(k,i=>B(w/k-.012,h-.02,.017,sh(c,.95+i%3*.05),x+(i+.5)*w/k-w/2,y+.01,z+.0075))},
    gr:()=>{const k=Math.max(1,Math.round(w/.6));return[B(w,h,.02,sh(c,.9),x,y,z),h>.2&&N(k,i=>[R(w/k-.1,h-.12,.024,c,x+(i+.5)*w/k-w/2,y+.06,z+.006,.012),R(w/k-.18,h-.2,.02,sh(c,1.18),x+(i+.5)*w/k-w/2,y+.1,z+.016,.01)])]},
    st:()=>N(m,j=>N(Math.round(w/.14),i=>B(w/Math.round(w/.14)-.008,h/m-.008,.014,(i*7+j*5)%6?'cer:#f4f2ec':'cer:'+bare(c),x+(i+.5)*w/Math.round(w/.14)-w/2,y+j*h/m+.004,z+.004))),
    el:()=>[B(w-.004,h,.02,'cer:#efebe4',x,y,z),pm(a=>[B(.012,h-.1,.008,GOLD,x+a*(w/2-.05),y+.05,z+.012),B(w-.1,.012,.008,GOLD,x,a<0?y+.05:y+h-.062,z+.012)])],
    se:()=>N(m,i=>B(w-.004,h/m-.01,.017,sh(c,.95+i*7%3*.04),x,y+i*h/m+.004,z+.0055)),
    wo:()=>[N(m,i=>B(w-.004,h/m-.006,.017,sh(c,.92+i*5%3*.07),x,y+i*h/m,z+.0035)),pm(a=>[B(.045,h,.012,homeS.wo.m,x+a*(w/2-.03),y,z+.014),N(3,i=>B(.016,.016,.012,'metal:#a9b0b5',x+a*(w/2-.03),y+h*(.12+i*.38),z+.022))])],
  }[s]()]};
  /** a round, an oval or a square mirror over a basin */
  const glassy=(s,c)=>{const S0=homeS[s],k={mi:[.56,.56],se:[.56,.56],gr:[.5,.7],el:[.52,.74]}[s],f=s==='st'?'plas:#f2b84b':s==='se'?'fab:#cdb98a':s==='mi'?S0.w:s==='co'||s==='gr'?c:S0.m;
    return k?[at(rot(oval(k[0],.03,k[1],f),PI2),0,1.5,-.462),at(rot(oval(k[0]-.07,.012,k[1]-.07,PANE),PI2),0,1.5,-.43)]:[R(.62,.72,.03,f,0,1.16,-.45,.012),B(.55,.65,.01,PANE,0,1.195,-.433),s==='mo'&&B(.5,.02,.03,glow('#fff3d8',.9),0,1.9,-.43)]};
  const tap=(s,x,y,z,k=1)=>{const m=homeS[s].m;return[wire([[x,y,z],[x,y+.17*k,z],[x,y+.24*k,z+.05],[x,y+.23*k,z+.11],[x,y+.17*k,z+.14]],.013,m,16),pm(a=>[C(.014,.045,m,x+a*.1,y,z,.014,8),s==='mo'||s==='el'?lie(.007,.06,m,x+a*.1,y+.05,z,'z'):[lie(.008,.06,m,x+a*.1,y+.05,z),lie(.008,.06,m,x+a*.1,y+.05,z,'z')]])]};
  const MAKE={
    Loo(s,c){const l=MODEL.toilet(WH).flat(9),seat=s==='st'?'plas:'+bare(c):s==='mo'||s==='el'?'cer:#2b2d31':s==='mi'?homeS.mi.w:s==='se'?'paint:'+homeS.se.cl[0]:c,m=homeS[s].m;l[1].material=l[7].material=mat(seat);
      const old=s==='co'||s==='gr',own=s==='mi'||s==='st',o=own?l:l.filter((_,i)=>![3,4,6].includes(i));
      if(own)o.push(s==='mi'?[R(.52,.03,.22,homeS.mi.w,0,.83,-.33,.012),C(.02,.02,m,0,.86,-.33)]:N(5,i=>rot(B(.07,.05,.004,['paint:#f2673a','paint:#3fa7d6','paint:#f2b84b','paint:#9ccc3c','paint:#e85d9a'][i],-.17+i*.085,.55+i%2*.09,-.232),0,0,(i-2)*.2)));
      if(old)o.push(R(.54,.26,.22,c,0,1.62,-.35,.02),R(.6,.03,.27,sh(c,.85),0,1.88,-.34,.01),s==='gr'&&R(.4,.14,.02,sh(c,1.2),0,1.68,-.235,.01),C(.024,1.1,m,0,.52,-.36),pm(a=>wire([[a*.2,1.62,-.27],[a*.2,1.52,-.34],[a*.2,1.42,-.45]],.011,m,8)),C(.005,.62,m,.3,1.06,-.3),lie(.01,.12,m,.27,1.7,-.3),S(.026,WH,.3,1.04,-.3,1,1.4),R(.3,.09,.07,WH,0,.44,-.36,.02));
      if(!old&&!own)o.push(B(.9,1.02,.13,sh(c,.85),0,0,-.405),wain(s,.9,1.02,c,0,0,-.335),top(s,.94,.17,.04,1.02,0,-.385),R(.2,.12,.014,m,0,.8,-.316,.006),pm(a=>C(.02,.006,s==='wo'?'metal:#c9525a':'cer:#f4f3ef',a*.045,0,0)).map((q,i)=>at(rot(q,PI2),(i-.5)*.09,.86,-.312)),C(.045,.08,WH,.33,1.06,-.385,.05,14),S(.05,'leaf:#5f8a4a',.33,1.17,-.385,1,.9));
      const z=old||own?-.45:-.32;return[...o,lie(.008,.15,m,.36,.72,z+.06),lie(.05,.1,'fab:#fbfaf5',.36,.7,z+.06),C(.008,.02,m,.43,.71,z+.06)]},
    Basi(s,c){const h=homeS[s]?{co:.09,mo:.06,mi:.2,gr:.13,st:.04,el:.14,se:.07,wo:.12}[s]:0,H=.72-h,z=-.2,two=s==='mo'||s==='el';
      return[stand(s,.88,.48,c,z),B(.86,H,.46,c,0,h,z),two?[0,1].map(i=>N(1,()=>front(s,.84,Math.min(.29,H/2-.01),c,0,h+.01+i*H/2,.035))):pm(a=>front(s,.42,H-.02,c,a*.213,h+.01,.035,-a)),top(s,.92,.52,.05,.72,0,-.19),Lt([[0,0],[.09,0],[.18,.05],[.215,.115],[.205,.115],[.16,.05],[0,.02]],WH,0,.77,-.14,32),C(.172,.004,WA,0,.845,-.14),tap(s,0,.77,-.39,.95),glassy(s,c),C(.03,.1,'plas:'+bare(homeS[s].cl[1]),.34,.77,-.3),C(.008,.03,homeS[s].m,.34,.87,-.3),[[0,homeS[s].a],[1,homeS[s].l]].map(([i,q])=>R(.18,.035,.13,q,-.34,.772+i*.036,-.28,.012))]},
    Bath(s,c){const free=s==='co'||s==='gr'||s==='el',m=homeS[s].m,C1='cer:'+bare(c),cut=[[0,.5],[.16,.502],[.33,.502]];
      const o=free?[basin(1.84,.84,[[.16,.16],[.08,.24],[.03,.42],[.02,.56],[0,.59],[.004,.61],[.03,.62],[.05,.61],[.07,.5],[.12,.28],[.2,.2],[.4,.18]],C1),basin(1.76,.76,[[0,.621],[.012,.6],[.03,.5],[.075,.3],[.15,.22],[.34,.2]],WH),basin(1.66,.66,cut,WA),four(s,.6,.27,.21,s==='co'?m:c,1.7)]
        :[basin(1.88,.88,[[.03,.02],[.03,.53],[0,.55],[.004,.575],[.03,.585],[.075,.57],[.1,.3],[.19,.17],[.42,.15]],WH,9),basin(1.7,.7,cut,WA,9),wain(s,1.82,.5,c,0,.02,.424),pm(a=>{const g=G3(...[wain(s,.84,.5,c,0,.02,0)].flat(9).filter(Boolean));g.position.x=a*.924;g.rotation.y=a*PI2;return g})];
      return[...o,foam(1.36,.6,.075,.08,.5,0),pm(a=>C(.014,.2,m,.82,.6,a*.09)),wire([[.82,.78,-.09],[.82,.78,.09]],.014,m,6),wire([[.84,.76,0],[.84,.98,0],[.78,1.02,0],[.68,.95,0]],.015,m,12),pm(a=>lie(.02,.07,WH,.82,.81,a*.09,'z')),
        R(.26,.2,.014,homeS[s].a,.3,.44,free?.43:.452,.005),R(.26,.014,.12,homeS[s].a,.3,.628,free?.385:.4,.005),R(.26,.035,.016,homeS[s].l,.3,.48,free?.434:.456,.005),
        s!=='mo'&&[R(.13,.02,.9,s==='el'?GOLD:s==='st'?'plas:#f2b84b':homeS[s].t,-.02,.632,0,.008),C(.03,.08,glow('#ffe2a0',.7),-.02,.652,.2),R(.09,.03,.13,'paint:'+bare(homeS[s].cl[0]),-.02,.652,-.12,.004)]]},
    Stov(s,c){const m=homeS[s].m,flat=s==='mo'||s==='el',lid='metal:#3a3d42',h=.08;
      return[stand(s,.94,.8,c,-.06),B(.94,.78,.8,c,0,h,-.06),wain(s,.9,.12,c,0,.71,.345),R(.86,.5,.03,s==='st'||s==='mo'?'plas:#2b2d31':s==='wo'?'metal:#8d9298':'cer:'+bare(sh(c,s==='el'||s==='mi'||s==='gr'?1.15:.93)),0,.17,.35,.02),R(.56,.24,.012,'cer:#17181b',0,.26,.368,.02),B(.46,.005,.006,'metal:#a9b0b5',0,.34,.374),lie(.013,.6,m,0,.61,.41),pm(a=>lie(.009,.05,m,a*.27,.61,.385,'z')),
        [-.32,-.16,.16,.32].map(x=>[at(rot(cy(.03,.03,flat?m:WH,0,0,0),PI2),x,.77,.365),B(.006,.026,.006,'plas:#c9382f',x,.77,.397)]),at(rot(C(.036,.014,WH,0,0,0,.036,14),PI2),0,.77,.362),B(.002,.024,.004,'plas:#222',0,.77,.38),
        R(.98,.035,.88,flat?'cer:#17181b':lid,0,.862,-.04,.01),[[-.22,-.22],[.22,-.22],[-.22,.16],[.22,.16]].map(([x,z],i)=>flat?[cy(.125,.002,'cer:#3a3d42',x,.897,z,20),cy(.115,.0025,'cer:#17181b',x,.897,z,20)]:[cy(.12,.014,'metal:#22252a',x,.897,z,18),cy(.05,.018,m,x,.897,z),N(4,k=>rot(B(.24,.012,.012,'metal:#22252a',x,.915,z),0,k*.785))]),
        B(.96,.36,.03,sh(c,.9),0,.89,-.462),wain(s,.96,.36,c,0,.89,-.44),!flat&&[B(.98,.025,.13,homeS[s].t,0,1.25,-.4),N(3,i=>C(.035,.07,'cer:'+bare(homeS[s].cl[i%4]),-.3+i*.12,1.275,-.4,.035,12))],
        C(.115,.12,'cer:'+bare(homeS[s].a),.22,.93,-.22,.115,20),C(.122,.018,'cer:'+bare(homeS[s].a),.22,1.05,-.22,.122,20),S(.018,m,.22,1.08,-.22),pm(a=>lie(.012,.05,m,.22+a*.135,1.01,-.22))]},
    Frid(s,c){const h={co:.09,mo:.06,mi:.2,gr:.13,st:.04,el:.14,se:.07,wo:.12}[s],H=1.84-h,m=homeS[s].m,z=.3;
      return[stand(s,.9,.74,c,-.08),s==='mi'?[R(.92,H,.74,c,0,h,-.08,.11),B(.93,.008,.7,sh(c,.6),0,h+H*.64,-.055),[.2,.72].map(y=>R(.045,.24,.05,m,-.36,h+H*y,.315,.018)),B(.3,.035,.012,m,.16,h+H*.86,.292),R(.94,.03,.03,m,0,h+.05,.285,.01)]:[B(.9,H,.74,c,0,h,-.08),front(s,.88,H*.6,c,0,h+.012,z,1),front(s,.88,H*.38-.03,c,0,h+H*.6+.026,z,1),B(.89,.012,.02,'plas:#22252a',0,h+H*.6+.013,z-.006)],crest(s,.9,.74,c,1.84,-.08),
        s!=='el'&&s!=='mo'&&[B(.12,.15,.006,'paint:#f5d35e',-.2,1.42,z+.03),rot(B(.13,.1,.006,'paint:#fbfaf5',-.03,1.5,z+.028),0,0,.08),B(.03,.03,.012,'plas:#e8604c',-.215,1.55,z+.034),B(.03,.03,.012,'plas:#3fa7d6',-.045,1.58,z+.032)]]},
  };
  for(const s in homeS)for(const k in MAKE){MODEL[s+k]=c=>thin(MAKE[k](s,c));OBJKIND[s+k]=k==='Frid'&&s==='mi'?'cer':homeS[s].kw}
  /* archways: what stands in the opening. 2.1 high and .8 wide between the posts */
  const post=(c,h=2.1,w=.07)=>pm(a=>B(w,h,.18,c,a*(.465-w/2),0)),rod=c=>lie(.012,.9,c,0,2.02,0),swag=(f,t)=>N(12,i=>{const a=i<6?-1:1,j=i%6;return wire([[a*(.41-j*.062),2.02,(i%2-.5)*.05],[a*(.4-j*.022),1.35,(i%2-.5)*.06],[a*(.395-j*.012),1.02,(i%2-.5)*.04],[a*(.4-j*.026),.03,(i%2-.5)*.06]],.03,sh(f,.92+i%3*.06),12,6)}).concat(pm(a=>R(.13,.05,.12,t,a*.36,1,0,.02)));
  homeParts.arch=Object.fromEntries(Object.entries({
    round:()=>{const g=new THREE.Shape();g.moveTo(.4,1.62);g.absarc(0,1.62,.4,0,Math.PI);g.lineTo(-.465,1.62);g.lineTo(-.465,2.16);g.lineTo(.465,2.16);g.lineTo(.465,1.62);const m=put(new THREE.ExtrudeGeometry(g,{depth:.19,bevelEnabled:false,curveSegments:18}),'paint:#f3efe6',0,0,-.095);return[m,post('paint:#f3efe6',1.62,.065),pm(a=>B(.1,.05,.21,'paint:#e4dccb',a*.42,1.58)),R(.1,.16,.22,'paint:#e4dccb',0,1.98,0,.01)]},
    beam:()=>[post('wood:#6e4c2e',2.1,.11),R(1.04,.17,.24,'wood:#6e4c2e',0,2,0,.02),pm(a=>at(rot(B(.09,.5,.11,sh('wood:#6e4c2e',1.1),0,-.25,0),0,0,a*.78),a*.24,1.83,0)),pm(a=>pm(b=>C(.014,.26,'wood:#a9825a',a*.41,1.93,0,.014,8)).slice(0,1))],
    pillar:()=>[pm(a=>[R(.15,.1,.2,'stone:#efebe4',a*.4,0,0,.01),C(.05,1.76,'stone:#efebe4',a*.4,.1,0,.043,20),R(.15,.07,.2,'stone:#efebe4',a*.4,1.86,0,.02)]),R(1,.14,.2,'stone:#efebe4',0,1.93,0,.015),R(1.06,.05,.25,'stone:#e4dfd4',0,2.07,0,.015)],
    beads:()=>[post(homeS.mi.w),B(.93,.08,.18,homeS.mi.w,0,2.1),rod('metal:#c9a24a'),N(15,i=>{const x=(i-7)*.054,l=1.5+Math.abs(i-7)*.055;return[B(.004,l,.004,'fab:#cdb98a',x,2.02-l,0),N(Math.floor(l/.1),j=>put(geo('styBead',()=>new THREE.OctahedronGeometry(.019)),['plas:#d99a2b','plas:#c2562f','plas:#3f7f86','plas:#efe3cc'][(i+j*(i%2?1:3))%4],x,1.98-j*.1,0))]})],
    cloth:()=>[post(CREAM),B(.93,.08,.18,CREAM,0,2.1),rod('metal:#c9a24a'),swag('fab:#6b2440','fab:#dcb75e')],
    linen:()=>[post('wood:#d8ccb2'),B(.93,.08,.18,'wood:#d8ccb2',0,2.1),rod('wood:#8a5732'),swag('fab:#e6ddc8','fab:#7fb5a5')],
  }).map(([k,f])=>[k,()=>geoObj('arch'+k,f)]));
}
