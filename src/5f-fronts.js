/* House fronts: sixteen materials for the outside of a house, most of them in several colours.
   They are kept in PAPERS like every wall covering ('fr' + material + number), but not among the wallpapers of the shop. */
/** name, price of a piece, pattern, colours (main and second) */
const FRONTS={
  clap:['Clapboard',4,'siding',['#f6f3ec','#e0dacb'],['#9c4438','#873a2f'],['#e3c26c','#cfae5b'],['#4b6079','#415468'],['#a9b5a4','#98a493'],['#8c9196','#7c8186']],
  board:['Board and batten',5,'fboard',['#f3efe4'],['#3d4042'],['#96413a'],['#8fa18b'],['#b98e5d']],
  larch:['Larch planks',6,'flarch',['#c08a52'],['#4d433d'],['#a09488']],
  scale:['Wooden shingles',7,'fscale',['#a98862'],['#8b9a97'],['#cdb893']],
  log:['Logs',7,'flog',['#a9743f'],['#7c5634'],['#94897b']],
  brick:['Brick',6,'brick',['#a9523c','#cdbba5'],['#c99c60','#e2d6bd'],['#e4ddd2','#f4f0e8'],['#6f463c','#a59a8d'],['#8d9194','#c5c6c4']],
  band:['Banded brick',8,'fband',['#a5503c','#e8dcc0'],['#d2a665','#8f4a38']],
  plaster:['Plaster',3,'fplaster',['#f6f1e4'],['#eacb90'],['#e2a78d'],['#b5c9d0'],['#c6cfae'],['#d6cfc6']],
  rough:['Roughcast and stone',6,'frough',['#f2ead9','#9a9486'],['#dcb98a','#8f8069'],['#c4cbc6','#6f767b']],
  rubble:['Field stone',9,'frubble',['#a9a18f','#8b8270'],['#bba179','#977c57'],['#828a93','#666d75']],
  ashlar:['Sandstone',11,'fashlar',['#dac59c','#c2a97c'],['#d2cdc3','#b7b1a5'],['#c19678','#a87b5e']],
  timber:['Half-timbered',8,'ftimber',['#f4edda','#57392a'],['#eacf98','#4a3024'],['#e3e6df','#6b7768'],['#dba48c','#4d3329']],
  timbrick:['Timber and brick',9,'ftimber',['#b0624a','#46302a'],['#c79a62','#5b4030']],
  hung:['Slate front',9,'fhung',['#6f7b88'],['#8c6a5e']],
  ivy:['Ivy on brick',10,'fivy',['#a9523c','#cdbba5'],['#8d9194','#c5c6c4']],
  concrete:['Fair-faced concrete',6,'fconcrete',['#bebcb6'],['#8f9294']],
};
{const l={};for(const k in FRONTS){const[n,p,kd,...c]=FRONTS[k];c.forEach(([a,b],i)=>l['fr'+k+i]=[n,p,kd,a,b||a,'front'])}buildHide(PAPERS,l)}
/** draws a front with its heights into two canvases of 1024 × 1331 */
let frontDraw;
{
  const dark=roofHex,T=1024,H=1331;let s=1;const r=()=>(s=s*16807%2147483647)/2147483647,r2=(a,b)=>a+r()*(b-a);
  /** a block with its height; blocks that stick out on the right come in again on the left */
  const pen=(x,hx)=>(X,Y,W,D,c,g)=>{for(const o of X+W>T?[0,-T]:[0]){inkBox(x,c,X+o,Y,W,D);if(g!=null){inkBox(hx,`rgb(${g},${g},${g})`,X+o,Y,W,D)}}};
  const grain=(x,n,up,c='rgba(60,35,15,.1)')=>{x.fillStyle=c;for(let i=0;i<n;i++)up?x.fillRect(r()*T,r()*H,2,r2(40,190)):x.fillRect(r()*T,r()*H,r2(40,190),2)};
  const dust=(hx,n,lo,d)=>{for(let i=0;i<n;i++){const g=r2(lo,255)|0;inkBox(hx,`rgba(${g},${g},${g},.5)`,r()*T,r()*H,d,d)}};
  const bricks=(x,hx,a,b,y0,y1,x0=0,x1=T,alt)=>{const P=pen(x,hx),h=39;P(x0,y0,x1-x0,y1-y0,b,50);for(let j=0,y=y0+3;y<y1-3;y+=h,j++)for(let X=x0-(j%2?64:0);X<x1;X+=128){const l=Math.max(x0,X+4),e=Math.min(x1,X+124);if(e-l>6)P(l,y,e-l,Math.min(h-8,y1-y-2),dark(alt?.(j)||a,r2(.8,1.16)),215)}};
  const stones=(x,hx,a,b,y0,y1)=>{const P=pen(x,hx),rh=[96,74,118,82];inkBox(x,dark(b,.62),0,y0,T,y1-y0);inkBox(hx,'#1c1c1c',0,y0,T,y1-y0);for(let y=y0,j=0;y<y1-6;j++){const h=Math.min(rh[j%4],y1-y);for(let X=0;X<T-20;){const w=Math.min(T-X,r2(70,190)),c=dark(r()<.35?b:a,r2(.76,1.2)),q=r2(6,16);for(const[i,g]of[[0,110],[7,180],[14,235]]){const l=X+5+i+r()*4,t=y+5+i;for(const o of[x,hx]){o.fillStyle=o===x?dark(c,.84+i*.013):`rgb(${g},${g},${g})`;o.beginPath();o.roundRect(l,t,Math.max(8,w-10-2*i),Math.max(8,h-10-2*i),q+12);o.fill()}}X+=w}y+=h}};
  const DRAW={
    fboard(x,hx,a){const P=pen(x,hx);for(let i=0;i<8;i++){const X=i*128;P(X,0,128,H,dark(a,r2(.94,1.03)),110);inkBox(x,'rgba(0,0,0,.22)',X+94,0,6,H);P(X+100,0,28,H,dark(a,1.06),255);inkBox(x,'rgba(0,0,0,.3)',X,0,5,H)}grain(x,300,1)},
    flarch(x,hx,a){const P=pen(x,hx),n=24,h=H/n;for(let j=0;j<n;j++){const c=r()*T;P(0,j*h,T,h,dark(a,.5),20);P(0,j*h+4,T,h-6,dark(a,r2(.82,1.14)),210);P(c,j*h,4,h,dark(a,.5),20)}grain(x,1500,0)},
    fscale(x,hx,a){const P=pen(x,hx),n=14,h=H/n;for(let j=n-1;j>=0;j--)for(let i=0;i<12;i++){const w=T/12,X=i*w+(j%2?w/2:0),c=dark(a,r2(.76,1.16));P(X,j*h,w,h,c,215);for(const o of X+w>T?[0,-T]:[0]){inkBox(x,'rgba(0,0,0,.4)',X+o,j*h,w,9);x.fillRect(X+o,j*h,4,h);inkBox(hx,'#333',X+o,j*h,w,9);hx.fillRect(X+o,j*h,4,h)}}grain(x,500,1)},
    flog(x,hx,a){const n=10,h=H/n;for(let j=0;j<n;j++){const f=r2(.88,1.1);for(let k=0;k<h;k+=4){const q=Math.sin((k+2)/h*Math.PI),g=q*255|0;inkBox(x,dark(a,f*(.42+q*.68)),0,j*h+k,T,5);inkBox(hx,`rgb(${g},${g},${g})`,0,j*h+k,T,5)}}grain(x,700,0);for(let i=0;i<9;i++){x.fillStyle=dark(a,.55);x.beginPath();x.ellipse(r2(30,T-30),(Math.floor(r()*n)+.5)*h,13,9,0,0,7);x.fill()}},
    fband(x,hx,a,b){bricks(x,hx,a,'#cfc3b0',0,H,0,T,j=>[8,9,20,21,32,33].includes(j)?b:null)},
    fplaster(x,hx,a,b,up){inkBox(x,a,0,0,T,H);for(let i=0;i<260;i++){x.fillStyle=`rgba(${i%2?'255,255,255':'90,70,40'},.018)`;x.beginPath();x.ellipse(r()*T,r()*H,r2(40,200),r2(20,90),r2(-.4,.4),0,7);x.fill()}dust(hx,9000,190,9);if(up)return;inkBox(x,dark(a,.82),0,H-88,T,88);inkBox(hx,'#eee',0,H-88,T,88)},
    frough(x,hx,a,b,up){this.fplaster(x,hx,a,b,up);for(let i=0;i<12000;i++){inkBox(x,`rgba(70,55,35,${r()*.1})`,r()*T,r()*H,5,5)}dust(hx,22000,90,7);if(!up)stones(x,hx,b,dark(b,.84),H-356,H)},
    frubble(x,hx,a,b){stones(x,hx,a,b,0,H);dust(hx,5000,120,6)},
    fashlar(x,hx,a,b){const P=pen(x,hx),n=8,h=H/n;for(let j=0;j<n;j++)for(let i=0;i<4;i++){const X=i*256+(j%2?128:0);P(X,j*h,256,h,dark(b,.72),30);P(X+4,j*h+4,248,h-8,dark(r()<.25?b:a,r2(.92,1.07)),225)}for(let i=0;i<2600;i++){inkBox(x,'rgba(110,75,35,.06)',r()*T,r()*H,r2(8,60),3)}dust(hx,7000,170,6)},
    ftimber(x,hx,a,b){const P=pen(x,hx),w=74,brick=a==='#b0624a'||a==='#c79a62';if(brick)bricks(x,hx,a,'#d8cbb6',0,H);else{inkBox(x,a,0,0,T,H);dust(hx,7000,120,8);inkBox(hx,'rgba(0,0,0,.45)',0,0,T,H)}const beam=(l,q=w)=>{for(const o of[x,hx]){o.save();o.lineCap='butt';if(o===x){o.strokeStyle='rgba(40,20,10,.35)';o.lineWidth=q+10;o.beginPath();o.moveTo(l[0],l[1]);o.lineTo(l[2],l[3]);o.stroke()}o.strokeStyle=o===x?dark(b,r2(.9,1.12)):'#fff';o.lineWidth=q;o.beginPath();o.moveTo(l[0],l[1]);o.lineTo(l[2],l[3]);o.stroke();o.restore()}};beam([w/2-20,H*.55,512,44]);beam([T-14,H*.55,512,44]);for(const X of[0,512]){P(X,0,w,H,dark(b,r2(.92,1.1)),255)}P(256+w/2,H*.55,w,H*.45,dark(b,1),255);P(768+w/2,H*.55,w,H*.45,dark(b,1.05),255);for(const[Y,d]of[[0,58],[H*.52,76],[H-84,84]]){P(0,Y,T,d,dark(b,1.04),255);inkBox(x,'rgba(0,0,0,.25)',0,Y+d,T,7)}x.save();x.globalAlpha=.5;grain(x,700,1,'rgba(20,10,5,.12)');x.restore()},
    fhung(x,hx,a){const n=16,h=H/n,w=128;for(let j=n;j>=-1;j--)for(let i=-1;i<9;i++){const X=i*w+(j&1?w/2:0),c=dark(a,.8+((i+8)%8*5+j*3&7)*.05);for(const o of[x,hx]){o.fillStyle=o===x?'rgba(0,0,0,.45)':'#222';o.beginPath();o.roundRect(X+1,j*h,w-2,h*1.5+7,[0,0,62,62]);o.fill();o.fillStyle=o===x?c:'#ddd';o.beginPath();o.roundRect(X+3,j*h,w-6,h*1.5,[0,0,60,60]);o.fill()}}},
    fivy(x,hx,a,b){bricks(x,hx,a,b,0,H);for(let i=0;i<1500;i++){const X=r()*T,Y=H-Math.pow(r(),1.25)*H*(.62+.36*Math.sin(X/T*12.566)),q=r2(9,24),g=r2(120,255)|0,c=dark(['#4f7f3c','#3c6a35','#6f9a48'][i%3],r2(.7,1.2));for(const o of[x,hx]){o.fillStyle=o===x?c:`rgb(${g},${g},${g})`;o.beginPath();for(let k=0;k<5;k++){const t=k*1.257+i;o.lineTo(X+Math.cos(t)*q,Y+Math.sin(t)*q);o.lineTo(X+Math.cos(t+.63)*q*.55,Y+Math.sin(t+.63)*q*.55)}o.fill()}}},
    fconcrete(x,hx,a){inkBox(x,a,0,0,T,H);for(let i=0;i<500;i++){x.fillStyle=`rgba(${i%2?'255,255,255':'40,40,40'},.02)`;x.beginPath();x.ellipse(r()*T,r()*H,r2(20,160),r2(20,160),0,0,7);x.fill()}for(const Y of[0,H/2]){inkBox(x,'rgba(0,0,0,.35)',0,Y,T,5);inkBox(hx,'#222',0,Y,T,6);for(const X of[150,874])for(const q of[90,H/2-90]){x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.arc(X,Y+q,13,0,7);x.fill();hx.fillStyle='#111';hx.beginPath();hx.arc(X,Y+q,13,0,7);hx.fill()}}inkBox(x,'rgba(0,0,0,.35)',0,0,5,H);hx.fillRect(0,0,6,H)},
  };
  frontDraw=(x,hx,id,up)=>{const[,,k,a,b]=PAPERS[id];s=77;k==='brick'?bricks(x,hx,a,b,0,H):k==='siding'?DRAW.flarch(x,hx,a):DRAW[k](x,hx,a,b,up)};
  // 'id^' is the same front without its base, for upper storeys and gables
  buildHook('paperMat',(g,id)=>{const up=id.endsWith('^'),of=up?id.slice(0,-1):id,P=PAPERS[of];if(!P||!DRAW[P[2]])return g(P?of:'siding');if(texMat['w'+id])return texMat['w'+id];const m=texMat['w'+id]=pbr(T,H,(x,hx)=>frontDraw(x,hx,of,up),{fashlar:.8,fhung:.6,fconcrete:.7}[P[2]]||.9,{frubble:.03,flog:.04,frough:.016,fscale:.02,flarch:.012,fboard:.018,fashlar:.012,ftimber:.014,fivy:.03,fplaster:.003,fhung:.012,fconcrete:.004}[P[2]]||.014);m.map.repeat.x=m.bumpMap.repeat.x=.5;return m});
}
/** the front for a wall that does not stand on the ground: the stone or painted base is not repeated there */
function paperUp(id){return paperMat(['frough','fplaster'].includes(PAPERS[id]?.[2])?id+'^':id)}
/** every piece of wall with its outside: [edge, 'a' or 'b']. at: only what belongs to the side of the house one points at */
function frontFaces(at){const l=[];for(const k in L.walls)sides(k).forEach((c,i)=>{const n=lvl(+k.split(',')[1]),z=c[1]-n*STOREY;if(z<0||z>=LD||c[0]<0||c[0]>=LW?!roomAt(...sides(k)[1-i]):roomAt(...c))return;if(roomAt(...sides(k)[1-i])||!at)l.push([k,i?'b':'a',n])});return at?l.filter(at):l}
