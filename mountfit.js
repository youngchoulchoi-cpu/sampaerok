/* 탈것 옷과 갑옷이 다리에 뚫리지 않게: 마의와 앞가슴 갑주의 점마다 바로 밑 살갗이 따르는 뼈를 물려받음.
   다리가 앞으로 나오면 그 위의 천도 함께 들려 나옴. 이웃한 점끼리 고르게 펴서 천이 갈라지지 않음. 모형마다 한 번만 셈하고, 달리는 동안 드는 값은 예전과 같음 */
const MFIT={on:1,n:0};
{const PT=/^(robe|robeG|bard|bardG)$/,v=V(),M4=new T.Matrix4();
 const get=(A,i,k)=>k===0?A.getX(i):k===1?A.getY(i):k===2?A.getZ(i):A.getW(i);
 // 두 모형이 같은 뼈를 쓰므로, 뼈를 거쳐 옷의 좌표를 몸의 좌표로 바꾸는 행렬을 얻음
 const map=(a,b)=>{for(let i=0;i<a.bones.length;i++){const j=b.bones.indexOf(a.bones[i]);if(j>=0)return new T.Matrix4().copy(b.boneInverses[j]).invert().multiply(a.boneInverses[i])}return null};
 const calc=(o,B,X,legs)=>{const g=o.geometry,P=g.attributes.position,bp=B.geometry.attributes.position,bi=B.geometry.attributes.skinIndex,bw=B.geometry.attributes.skinWeight,nB=B.skeleton.bones.length,n=P.count;
  // 몸의 점을 칸에 나눠 담아 가까운 점을 빨리 찾음
  const Q=new Float32Array(bp.count*3);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<bp.count;i++){v.fromBufferAttribute(bp,i).applyMatrix4(B.bindMatrix);Q[i*3]=v.x;Q[i*3+1]=v.y;Q[i*3+2]=v.z;for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],Q[i*3+k]);hi[k]=Math.max(hi[k],Q[i*3+k])}}
  const cs=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/34,H=new Map(),ky=(a,b,c)=>a*4096*4096+b*4096+c,ce=(x,k)=>Math.floor((x-lo[k])/cs)+64;for(let i=0;i<bp.count;i++){const k=ky(ce(Q[i*3],0),ce(Q[i*3+1],1),ce(Q[i*3+2],2));let l=H.get(k);l?l.push(i):H.set(k,[i])}
  // 같은 자리의 점(이음매)은 하나로 묶음
  const id=new Int32Array(n),weld=new Map(),R=[];const pos=[];for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).applyMatrix4(X);const k=ky(Math.round((v.x-lo[0])/cs*400)+2e4&0xfffff,Math.round((v.y-lo[1])/cs*400)&0xfffff,0)+'_'+Math.round((v.z-lo[2])/cs*400);let q=weld.get(k);if(q===undefined){q=pos.length;weld.set(k,q);pos.push([v.x,v.y,v.z])}id[i]=q}
  const m=pos.length;let W=new Float32Array(m*nB);
  for(let q=0;q<m;q++){const[x,y,z]=pos[q],cx=ce(x,0),cy=ce(y,1),cz=ce(z,2),nd=[],ni=[];let cnt=0;/* 가까운 여덟 점만 차례를 지켜 담음 (모두 모아 정렬하던 것과 결과가 같음) */for(let r=0;r<9&&(cnt<8||r<2);r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){if(Math.max(Math.abs(a),Math.abs(b),Math.abs(c))!==r)continue;const l=H.get(ky(cx+a,cy+b,cz+c));if(l)for(const i of l){const d=(Q[i*3]-x)**2+(Q[i*3+1]-y)**2+(Q[i*3+2]-z)**2;cnt++;let j=nd.length;if(j===8){if(d>=nd[7])continue;j=7}while(j>0&&nd[j-1]>d){nd[j]=nd[j-1];ni[j]=ni[j-1];j--}nd[j]=d;ni[j]=i}}
   const d0=(nd.length?nd[0]:0)+cs*cs*.02;let s=0;for(let u=0;u<nd.length;u++){const d=nd[u],i=ni[u],e=1/(d+d0*.6);for(let k=0;k<4;k++){const w=get(bw,i,k);if(w<=0)continue;let b=get(bi,i,k);if(legs.has(b))b=legs.get(b);W[q*nB+b]+=w*e;s+=w*e}}for(let b=0;b<nB;b++)W[q*nB+b]/=s||1}
  // 이웃끼리 고르게
  const nb=Array.from({length:m},()=>new Set()),ix=g.index;const F=ix?ix.count:n;for(let i=0;i<F;i+=3){const t=[0,1,2].map(k=>id[ix?ix.getX(i+k):i+k]);for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3];if(a!==b){nb[a].add(b);nb[b].add(a)}}}
  /* 쓰이는 뼈만 골라 셈함: 결과는 같고 몇 배 빠름 */const nl=nb.map(s=>Int32Array.from(s)),ub=[];for(let b=0;b<nB;b++)for(let q=0;q<m;q++)if(W[q*nB+b]){ub.push(b);break}for(let it=0;it<7;it++){const U=new Float32Array(W);for(let q=0;q<m;q++){const l=nl[q],z=l.length;if(!z)continue;const o_=q*nB;for(const b of ub){let s=0;for(let j=0;j<z;j++)s+=W[l[j]*nB+b];U[o_+b]=.45*W[o_+b]+.55*s/z}}W=U}
  const I=new Uint16Array(n*4),K=new Float32Array(n*4);for(let i=0;i<n;i++){const q=id[i]*nB,l=[];for(let b=0;b<nB;b++)if(W[q+b]>.004)l.push([W[q+b],b]);l.sort((a,b)=>b[0]-a[0]);l.length=Math.min(4,l.length);const s=l.reduce((a,b)=>a+b[0],0)||1;l.forEach(([w,b],k)=>{I[i*4+k]=b;K[i*4+k]=w/s})}
  return[new T.BufferAttribute(I,4),new T.BufferAttribute(K,4)]};
 const DONE=new Map(),fit=h=>{const B=h.parts.body;if(!B||!B.isSkinnedMesh||!h.hf||h.hf.some(b=>!b))return;const bn=B.skeleton.bones,legs=new Map();
  // 발굽·발목·정강이는 무릎 위 마디로 올려 셈함: 옷자락이 발의 꺾임까지 따라 접히지 않게
  for(const f of h.hf){const c=[f];while(c.length<5&&c[c.length-1].parent&&c[c.length-1].parent.isBone)c.push(c[c.length-1].parent);const t=bn.indexOf(c[3]||c[c.length-1]);if(t<0)continue;for(let k=0;k<3;k++){const j=c[k]?bn.indexOf(c[k]):-1;if(j>=0)legs.set(j,t)}}
  for(const n in h.parts){const o=h.parts[n];if(!PT.test(n)||!o.isSkinnedMesh||!o.visible||!o.parent)continue;const X=map(o.skeleton,B.skeleton);if(!X)continue;const k=o.geometry.uuid;let g=DONE.get(k);if(!g){g=o.geometry.clone();const[a,b]=calc(o,B,X,legs);g.setAttribute('skinIndex',a);g.setAttribute('skinWeight',b);DONE.set(k,g);DONE.set(g.uuid,g);MFIT.n++}
   if(o.geometry===g)continue;o.geometry=g;const S_=new T.Skeleton(bn,B.skeleton.boneInverses.map(m=>m.clone().multiply(X)));o.bind(S_,o.bindMatrix)}};
 const mk0=makeMount;makeMount=(g,id)=>{const h=mk0(g,id);if(MFIT.on)try{fit(h)}catch(e){console.warn('탈것 옷',e)}return h};MFIT.fit=fit}
