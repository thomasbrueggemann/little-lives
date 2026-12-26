/* ============================================================
   Rooms: the models of 1d-rooms.js. Built when first shown, like all others.
   ============================================================ */
/** a bent piece of cloth, seen from both sides: f(u, v) gives a point, n by m squares */
const roomSheet=(key,n,m,f,c)=>put(geo('rs'+key,()=>{const p=[],ix=[],N=n+1,g=new THREE.BufferGeometry();for(const s of[0,1])for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(...f(i/n,j/m));for(let s=0;s<2;s++)for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*N+i+s*N*(m+1),q=[a,a+1,a+N,a+1,a+N+1,a+N];ix.push(...(s?q.reverse():q));}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g.toNonIndexed();}),c,0,0,0);
