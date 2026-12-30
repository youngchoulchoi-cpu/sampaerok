/* 사람 같은 움직임: 숨쉬기 · 무게 옮기기 · 시선 · 걸음과 발 붙이기 · 출발과 멈춤의 무게 · 몸이 감겼다 풀리는 공격 · 부드러운 이어짐
   기존 동작과 자세(POSE, STAND, GRIP)가 정한 몸 위에 얹기만 하고, 다음 화면에서 되돌린 뒤 다시 계산함. 판정 시간과 실제 위치는 건드리지 않음 */
const MOVE={on:1,n:0,far:22};
{const M_=Math,{sin,cos,abs,sqrt,exp,atan2,acos,asin,min,max,PI,hypot,random}=M_,TAU_=PI*2,mix=(a,b,k)=>a+(b-a)*k,sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x),cl=(v,a,b)=>v<a?a:v>b?b:v,wr=a=>{a%=TAU_;return a>PI?a-TAU_:a<-PI?a+TAU_:a};
 const H_=(x,z)=>MOVE.flat?0:hgt(x,z);
 const NM=['hips','spine001','spine002','spine003','neck','head','shoulderL','upper_armL','forearmL','handL','shoulderR','upper_armR','forearmR','handR','thighL','shinL','footL','toeL','thighR','shinR','footR','toeR'],PA=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,16,0,18,19,20],N=22,NQ=24,
  HIP=0,S1=1,S2=2,S3=3,NK_=4,HD=5,CLA=[6,10],UA=[7,11],FA=[8,12],HA=[9,13],TH=[14,18],SH=[15,19],FT=[16,20],TO=[17,21];
 // ── 네 숫자로 된 회전 계산 (객체를 만들지 않음)
 const F6=n=>new Float64Array(n),q0=F6(4),q1=F6(4),q2=F6(4),v0=F6(3),v1=F6(3),v2=F6(3),v3=F6(3),v4=F6(3);
 const qm=(o,oi,a,ai,b,bi)=>{const x=a[ai],y=a[ai+1],z=a[ai+2],w=a[ai+3],X=b[bi],Y=b[bi+1],Z=b[bi+2],W=b[bi+3];o[oi]=w*X+x*W+y*Z-z*Y;o[oi+1]=w*Y-x*Z+y*W+z*X;o[oi+2]=w*Z+x*Y-y*X+z*W;o[oi+3]=w*W-x*X-y*Y-z*Z};
 const qcm=(o,oi,a,ai,b,bi)=>{const x=-a[ai],y=-a[ai+1],z=-a[ai+2],w=a[ai+3],X=b[bi],Y=b[bi+1],Z=b[bi+2],W=b[bi+3];o[oi]=w*X+x*W+y*Z-z*Y;o[oi+1]=w*Y-x*Z+y*W+z*X;o[oi+2]=w*Z+x*Y-y*X+z*W;o[oi+3]=w*W-x*X-y*Y-z*Z};
 const qmc=(o,oi,a,ai,b,bi)=>{const x=a[ai],y=a[ai+1],z=a[ai+2],w=a[ai+3],X=-b[bi],Y=-b[bi+1],Z=-b[bi+2],W=b[bi+3];o[oi]=w*X+x*W+y*Z-z*Y;o[oi+1]=w*Y-x*Z+y*W+z*X;o[oi+2]=w*Z+x*Y-y*X+z*W;o[oi+3]=w*W-x*X-y*Y-z*Z};
 const qv=(o,oi,q,qi,x,y,z)=>{const a=q[qi],b=q[qi+1],c=q[qi+2],w=q[qi+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[oi]=x+w*tx+b*tz-c*ty;o[oi+1]=y+w*ty+c*tx-a*tz;o[oi+2]=z+w*tz+a*ty-b*tx};
 const qr=(o,x,y,z)=>{const a=sqrt(x*x+y*y+z*z);if(a<1e-7){o[0]=x/2;o[1]=y/2;o[2]=z/2;o[3]=1;return}const s=sin(a/2)/a;o[0]=x*s;o[1]=y*s;o[2]=z*s;o[3]=cos(a/2)};
 const ql=(o,oi,q,qi)=>{let x=q[qi],y=q[qi+1],z=q[qi+2],w=q[qi+3];if(w<0){x=-x;y=-y;z=-z;w=-w}const s=sqrt(x*x+y*y+z*z);if(s<1e-9){o[oi]=2*x;o[oi+1]=2*y;o[oi+2]=2*z;return}const k=2*atan2(s,w)/s;o[oi]=x*k;o[oi+1]=y*k;o[oi+2]=z*k};
 const q2v=(o,ax,ay,az,bx,by,bz)=>{let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,w=1+ax*bx+ay*by+az*bz;if(w<1e-6){x=1;y=0;z=0;w=0}const n=1/sqrt(x*x+y*y+z*z+w*w);o[0]=x*n;o[1]=y*n;o[2]=z*n;o[3]=w*n};
 const nlerp=(o,oi,b,bi,k)=>{const d=o[oi]*b[bi]+o[oi+1]*b[bi+1]+o[oi+2]*b[bi+2]+o[oi+3]*b[bi+3],s=d<0?-k:k,r=1-k;let x=o[oi]*r+b[bi]*s,y=o[oi+1]*r+b[bi+1]*s,z=o[oi+2]*r+b[bi+2]*s,w=o[oi+3]*r+b[bi+3]*s;const n=1/sqrt(x*x+y*y+z*z+w*w);o[oi]=x*n;o[oi+1]=y*n;o[oi+2]=z*n;o[oi+3]=w*n};
 // 임계감쇠 용수철과 살짝 출렁이는 용수철: [값, 속도]
 const spr=(a,i,g,w,dt)=>{const y=w*dt,e=exp(-y),x=a[i]-g,c=a[i+1]+w*x;a[i]=g+(x+c*dt)*e;a[i+1]=(a[i+1]-w*c*dt)*e},
  bob=(a,i,g,w,z,dt)=>{const n=max(1,M_.ceil(dt*w*1.6)),h=dt/n;for(let k=0;k<n;k++){a[i+1]+=((g-a[i])*w*w-2*z*w*a[i+1])*h;a[i]+=a[i+1]*h}};

 /* ── 걸음 자료: 동작마다 발이 닿는 때와 그때의 속도를 한 번만 재 둠 ── */
 const GAIT={walk:1,run:1,sprint:1},GT=[null,null],gaitOf=o=>{const f=o.f?1:0;if(GT[f])return GT[f];const B=o.bones,G={},Ns=48,nm=['hips','thighL','shinL','footL','toeL','thighR','shinR','footR','toeR'],pa=[-1,0,1,2,3,0,5,6,7],L=F6(36),W=F6(36),X=F6(27),Pq=F6(4),bq=o.mvm.bq;
  for(const k in GAIT){const c=CLIPS[k]&&CLIPS[k]['r'+o.f];if(!c)return null;const I=nm.map(n=>{const t=c.tracks.find(t=>t.name===B[n].name+'.quaternion'||T.PropertyBinding.sanitizeNodeName(t.name.split('.')[0])===B[n].name&&/quaternion/.test(t.name));return t&&t.createInterpolant()}),ht=c.tracks.find(t=>/hips/.test(t.name)&&/position/.test(t.name)),hI=ht&&ht.createInterpolant(),Y=[[],[]],Z=[[],[]];
   for(let s=0;s<Ns;s++){const t=s/Ns*c.duration;for(let i=0;i<9;i++){const b=B[nm[i]],q=I[i]?I[i].evaluate(t):b.userData.q.toArray();for(let j=0;j<4;j++)L[i*4+j]=q[j];if(i===0){const p=hI?hI.evaluate(t):b.position.toArray();qv(X,0,bq,0,p[0],p[1],p[2]);qm(W,0,bq,0,L,0)}else{const p=b.position,a=pa[i];qv(v0,0,W,a*4,p.x,p.y,p.z);for(let j=0;j<3;j++)X[i*3+j]=X[a*3+j]+v0[j];qm(W,i*4,W,a*4,L,i*4)}}for(const e of[0,1]){Y[e].push(X[(e?8:4)*3+1]);Z[e].push(X[(e?8:4)*3+2])}}
   const mn=min(...Y[0],...Y[1]),h=c.duration/Ns,r={d:c.duration,mn,c:[],w:[]},vs=[];for(const e of[0,1]){const v=Z[e].map((z,i)=>(Z[e][(i+1)%Ns]-z)/h),V_=v.filter((q,i)=>Y[e][i]<mn+.03).sort((a,b)=>a-b),md=V_[V_.length>>1]||-1;vs.push(-md);const on=v.map((q,i)=>Y[e][i]<mn+.05&&q<md*(k==='sprint'?.3:k==='walk'?.2:.55));let bs=0,bl=0;for(let i=0;i<Ns;i++){let l=0;while(l<Ns&&on[(i+l)%Ns])l++;if(l>bl){bl=l;bs=i}}r.w.push(k==='sprint'?[bs/Ns-.02,.15]:[bs/Ns,bl/Ns]);r.c.push(((bs+bl/2)/Ns)%1)}r.v=(vs[0]+vs[1])/2;G[k]=r}return GT[f]=G};

 /* ── 과장된 걸음 줄이기: 원래 달리기는 어깨가 좌우로 44도씩 돌고 몸이 30cm씩 들썩였음.
       자세까지 다 잡힌 몸에서 마디마다 '몸 기준 방향'의 평균을 구해 두고(걸음·성별·직업마다 하나),
       그 평균에서 벗어나 흔들리는 폭만 [숙임, 비틀림, 기울기]마다 사람만큼 줄임. 발 자리는 건드리지 않음 ── */
 const CB=[HIP,S1,S2,S3,NK_,HD,CLA[0],UA[0],FA[0],CLA[1],UA[1],FA[1]],CMEAN={},KD=['h','t','t','t','n','n','t','a','a','t','a','a'],
  CALM={walk:{h:[1,1,.8],t:[.7,.45,.45],n:[.5,.5,.4],a:[.68,.6,.6]},run:{h:[.8,.8,.5],t:[.7,.30,.5],n:[.7,.7,.5],a:[.62,.45,.55]},sprint:{h:[.8,.8,.5],t:[.7,.38,.5],n:[.7,.7,.5],a:[.68,.5,.6]}},
  calm=(M,o,dt)=>{if(MOVE.calm===0)return;const w=o.wt;if(!w)return;let s=0,gk=null,gm=0;for(const k in w){s+=w[k];if(CALM[k]&&w[k]>gm){gm=w[k];gk=k}}if(!gk||s<=0)return;const u=gm/s;if(u<.02)return;fk(M);
   const{L,W,bq}=M,nb=CB.length,key=gk+(o.f?1:0)+o.opt.cls+(o.wp?1:0)+(o.rev?1:0),m=CMEAN[key]||(CMEAN[key]={q:F6(nb*4),t:0,by:null}),R_=CALM[gk],tl=TH[0]*4,tr=TH[1]*4;
   // 평균은 한 사람만 갱신하고 모두가 함께 씀
   if(u>.97&&!o.hit&&(m.by===null||m.by===o||now-(m.at||0)>.5||o===P.m)){m.by=o;m.at=now;m.t=min(m.t+dt,2.2);const a=min(1,dt/m.t);for(let n=0;n<nb;n++){const i=CB[n]*4,p=n*4;let d=0;for(let j=0;j<4;j++)d+=W[i+j]*m.q[p+j];const g=d<0?-1:1;let l=0;for(let j=0;j<4;j++){m.q[p+j]+=(W[i+j]*g-m.q[p+j])*a;l+=m.q[p+j]**2}l=1/sqrt(l||1);for(let j=0;j<4;j++)m.q[p+j]*=l}}
   const k=u*sm(m.t/.75);if(k<.01)return;
   for(let n=0;n<nb;n++){const i=CB[n]*4,r=R_[KD[n]];qmc(q0,0,W,i,m.q,n*4);ql(v1,0,q0,0);qr(q1,v1[0]*mix(1,r[0],k),v1[1]*mix(1,r[1],k),v1[2]*mix(1,r[2],k));qm(q0,0,q1,0,m.q,n*4);for(let j=0;j<4;j++)W[i+j]=q0[j]}
   for(const i of CB)qcm(L,i*4,i?W:bq,i?PA[i]*4:0,W,i*4);qcm(L,tl,W,0,W,tl);qcm(L,tr,W,0,W,tr)};
 /* ── 한 사람의 상태 ── */
 const LV=[],mkM=o=>{const B=o.bones,M=o.mvm={o,on:0,lk:o.lk,b:NM.map(n=>B[n]),L:F6(NQ*4),W:F6(NQ*4),X:F6(N*3),P:F6(N*3),S:F6(N),bq:F6(4),raw:F6(NQ*4),rp:F6(3),hp:F6(3),
   a1:F6(NQ*4),a2:F6(NQ*4),in1:F6(NQ*4),iv:F6(NQ*3),ox:F6(NQ*3),ov:F6(NQ*3),oa:new Uint8Array(NQ),om:F6(NQ),hx:F6(3),hv:F6(3),h1:F6(3),
   x:0,z:0,vx:0,vz:0,fx:0,fz:0,s:0,sv:F6(2),yaw:0,yv:0,ts:1,k:1,t:-9,cn:0,hit:null,sn:0,cur:null,
   br:random()*6,rt:.84+random()*.34,ra:.85+random()*.4,ex:0,sw:random()*9,wt:0,wg:0,wT:2+random()*4,wv:F6(2),
   sp:F6(24),ga:F6(8),gT:2,gM:0,gE:0,bk:0,bT:1+random()*3,bN:0,bC:0,sy:0,sq:0,sT:1,gy:0,gp:0,eye:F6(4),fi:null,
   f:[0,1].map(()=>({st:0,lx:0,lz:0,ly:0,dx:0,dz:0,vx:0,vz:0,dy:0,t:0,T:.3,x0:0,z0:0,y0:0,yw:0,dw:0,w0:0,nx:0,nz:0,cw:0,ax:0,az:0,gy:0,ang:0})),dr:0,ms:0,sm:0,wk:0,ty:F6(2),si:F6(8),wh:F6(8)};
  bind(M);return M};
 const bind=M=>{const o=M.o,B=M.b;M.lk=o.lk;const Q=new T.Quaternion(),p=B[0].parent;Q.identity();for(let b=p;b&&b!==o.g;b=b.parent)Q.premultiply(b.quaternion);M.bq.set([Q.x,Q.y,Q.z,Q.w]);for(let i=0;i<N;i++){const b=B[i],a=PA[i];M.P[i*3]=b.position.x;M.P[i*3+1]=b.position.y;M.P[i*3+2]=b.position.z;M.S[i]=(a<0?1:M.S[a])*b.scale.x}
  // 쉬는 자세에서 다리 길이와 손가락 굽히는 축
  const L=M.L;for(let i=0;i<N;i++){const q=B[i].userData.q;L[i*4]=q.x;L[i*4+1]=q.y;L[i*4+2]=q.z;L[i*4+3]=q.w}for(let j=0;j<3;j++)M.hp[j]=M.P[j];fk(M);M.hb=F6(8);for(const e of[0,1])for(let j=0;j<4;j++)M.hb[e*4+j]=M.W[HA[e]*4+j];const X=M.X,d=(a,b)=>hypot(X[a*3]-X[b*3],X[a*3+1]-X[b*3+1],X[a*3+2]-X[b*3+2]);M.l1=d(TH[0],SH[0]);M.l2=d(SH[0],FT[0]);M.hy=X[1];M.gb=o.f?.025:-.019;M.fl=F6(6);for(const e of[0,1]){q0[0]=-M.W[FT[e]*4];q0[1]=-M.W[FT[e]*4+1];q0[2]=-M.W[FT[e]*4+2];q0[3]=M.W[FT[e]*4+3];qv(M.fl,e*3,q0,0,1,0,0)}
  const fi=[];for(const[e,s]of[[0,'L'],[1,'R']])for(const[n,k]of[['f_index0',0],['f_middle0',1],['f_ring0',2],['f_pinky0',3]])for(const j of[1,2,3]){const b=o.bones[n+j+s];if(!b||!b.userData.q)continue;Q.identity();for(let c=b;c&&c!==o.g;c=c.parent)Q.premultiply(c.userData.q||c.quaternion);const ax=new T.Vector3(0,0,e?1:-1).applyQuaternion(Q.invert());fi.push({b,e,k,j,x:ax.x,y:ax.y,z:ax.z,r:F6(4)})}M.fi=fi};
 const fk=M=>{const{L,W,X,P,S,bq,hp}=M;qv(X,0,bq,0,hp[0],hp[1],hp[2]);qm(W,0,bq,0,L,0);for(let i=1;i<N;i++){const a=PA[i],s=S[a],k=i*3;qv(v0,0,W,a*4,P[k]*s,P[k+1],P[k+2]*s);X[k]=X[a*3]+v0[0];X[k+1]=X[a*3+1]+v0[1];X[k+2]=X[a*3+2]+v0[2];qm(W,i*4,W,a*4,L,i*4)}};
 // 부모가 바뀐 뒤 한 마디만 다시: 자리 → 추가 회전(몸 기준 축) → 자기 방향
 const re=(M,i,x,y,z)=>{const{L,W,X,P,S}=M,a=PA[i],k=i*3,s=S[a];qv(v0,0,W,a*4,P[k]*s,P[k+1],P[k+2]*s);X[k]=X[a*3]+v0[0];X[k+1]=X[a*3+1]+v0[1];X[k+2]=X[a*3+2]+v0[2];qm(W,i*4,W,a*4,L,i*4);if(x||y||z){qr(q0,x,y,z);qm(q1,0,q0,0,W,i*4);W[i*4]=q1[0];W[i*4+1]=q1[1];W[i*4+2]=q1[2];W[i*4+3]=q1[3];qcm(L,i*4,W,a*4,W,i*4)}};
 const kin=(M,i)=>{const{L,W,X,P,S}=M,a=PA[i],k=i*3,s=S[a];qv(v0,0,W,a*4,P[k]*s,P[k+1],P[k+2]*s);X[k]=X[a*3]+v0[0];X[k+1]=X[a*3+1]+v0[1];X[k+2]=X[a*3+2]+v0[2]};
 const setW=(M,i,q)=>{const{L,W}=M;W[i*4]=q[0];W[i*4+1]=q[1];W[i*4+2]=q[2];W[i*4+3]=q[3];qcm(L,i*4,W,PA[i]*4,W,i*4)};
 // 두 마디 관절: 지금 굽은 쪽을 지키며 끝을 목표로
 const ik=(M,a,b,c,tx,ty,tz,px,py,pz,pk)=>{const{X,W}=M,A=a*3,B=b*3,C=c*3;let dx=tx-X[A],dy=ty-X[A+1],dz=tz-X[A+2],d=sqrt(dx*dx+dy*dy+dz*dz)||1e-6;const l1=hypot(X[B]-X[A],X[B+1]-X[A+1],X[B+2]-X[A+2]),l2=hypot(X[C]-X[B],X[C+1]-X[B+1],X[C+2]-X[B+2]);dx/=d;dy/=d;dz/=d;d=cl(d,abs(l1-l2)+.01,(l1+l2)*.9995);
  let kx=X[B]-X[A],ky=X[B+1]-X[A+1],kz=X[B+2]-X[A+2],ex=X[C]-X[A],ey=X[C+1]-X[A+1],ez=X[C+2]-X[A+2],en=1/(hypot(ex,ey,ez)||1);ex*=en;ey*=en;ez*=en;let t=kx*ex+ky*ey+kz*ez;kx-=ex*t;ky-=ey*t;kz-=ez*t;let kn=hypot(kx,ky,kz),kw=1-pk;if(kn>1e-4){const g=kw*min(1,kn/.03)/kn;kx*=g;ky*=g;kz*=g}else kx=ky=kz=0;kx+=px*(pk+.02);ky+=py*(pk+.02);kz+=pz*(pk+.02);t=kx*dx+ky*dy+kz*dz;kx-=dx*t;ky-=dy*t;kz-=dz*t;kn=1/(hypot(kx,ky,kz)||1);kx*=kn;ky*=kn;kz*=kn;
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=sqrt(max(0,l1*l1-x*x)),ox=(X[B]-X[A])/l1,oy=(X[B+1]-X[A+1])/l1,oz=(X[B+2]-X[A+2])/l1,nx=(dx*x+kx*h)/l1,ny=(dy*x+ky*h)/l1,nz=(dz*x+kz*h)/l1;q2v(q0,ox,oy,oz,nx,ny,nz);qm(q1,0,q0,0,W,a*4);setW(M,a,q1);
  // 둘째 마디
  const o2x=X[C]-X[B],o2y=X[C+1]-X[B+1],o2z=X[C+2]-X[B+2];X[B]=X[A]+nx*l1;X[B+1]=X[A+1]+ny*l1;X[B+2]=X[A+2]+nz*l1;const mx=(X[A]+dx*d-X[B])/l2,my=(X[A+1]+dy*d-X[B+1])/l2,mz=(X[A+2]+dz*d-X[B+2])/l2;q2v(q0,o2x/l2,o2y/l2,o2z/l2,mx,my,mz);qm(q1,0,q0,0,W,b*4);setW(M,b,q1);X[C]=X[B]+mx*l2;X[C+1]=X[B+1]+my*l2;X[C+2]=X[B+2]+mz*l2};

 // 손의 방향: 손가락이 향하는 쪽 f, 손바닥이 향하는 쪽 n
const mq=(o,ax,ay,az,bx,by,bz,cx,cy,cz)=>{const t=ax+by+cz;let x,y,z,w,s;if(t>0){s=.5/sqrt(t+1);w=.25/s;x=(bz-cy)*s;y=(cx-az)*s;z=(ay-bx)*s}else if(ax>by&&ax>cz){s=2*sqrt(1+ax-by-cz);w=(bz-cy)/s;x=.25*s;y=(bx+ay)/s;z=(cx+az)/s}else if(by>cz){s=2*sqrt(1+by-ax-cz);w=(cx-az)/s;x=(bx+ay)/s;y=.25*s;z=(cy+bz)/s}else{s=2*sqrt(1+cz-ax-by);w=(ay-bx)/s;x=(cx+az)/s;y=(cy+bz)/s;z=.25*s}o[0]=x;o[1]=y;o[2]=z;o[3]=w};
 const palm=(M,e,fx,fy,fz,nx,ny,nz,k)=>{const g=e?-1:1;let n=1/(hypot(fx,fy,fz)||1);fx*=n*g;fy*=n*g;fz*=n*g;let yx=-nx,yy=-ny,yz=-nz,d=yx*fx+yy*fy+yz*fz;yx-=fx*d;yy-=fy*d;yz-=fz*d;n=1/(hypot(yx,yy,yz)||1);yx*=n;yy*=n;yz*=n;mq(q0,fx,fy,fz,yx,yy,yz,fy*yz-fz*yy,fz*yx-fx*yz,fx*yy-fy*yx);qm(q1,0,q0,0,M.hb,e*4);const i=HA[e]*4;for(let j=0;j<4;j++)q2[j]=M.W[i+j];nlerp(q2,0,q1,0,k);setW(M,HA[e],q2)};

 /* ── 이어짐: 동작이 갑자기 바뀌면 그 차이를 기억했다가 부드럽게 없앰 (속도까지 이어받음) ── */
 const slotOf=(o,e)=>e?o.slot2:o.slot;
 const inert=(M,dt,ev,w)=>{const{L,a1,a2,in1,iv,ox,ov,oa,om}=M,r=dt*60,n=N;for(let i=0;i<n;i++){const k=i*4,j=i*3;
   // 들어온 자세의 속도로 튐을 알아챔
   qmc(q0,0,L,k,in1,k);ql(v1,0,q0,0);const ax=v1[0]/dt,ay=v1[1]/dt,az=v1[2]/dt;let jp=0;if(!ev&&M.cn>1&&i<14&&(!M.fg||M.fg===8)&&!(M.hit&&M.hit!=='hit')&&M.at>.08){const g=hypot(ax-iv[j],ay-iv[j+1],az-iv[j+2])*dt,lim=.16*r+.55*hypot(iv[j],iv[j+1],iv[j+2])*dt;jp=g>lim?1:0}
   if((ev||jp)&&M.cn>1){// 바로 앞 결과를 그 속도로 한 걸음 더 보낸 곳에서 출발
    qmc(q0,0,a1,k,a2,k);ql(v2,0,q0,0);const c=jp&&!ev?.5:.7;qr(q1,v2[0]*c,v2[1]*c,v2[2]*c);qm(q2,0,q1,0,a1,k);qmc(q0,0,q2,0,L,k);ql(v3,0,q0,0);ox[j]=v3[0];ox[j+1]=v3[1];ox[j+2]=v3[2];const u=jp&&!ev?0:.6/dt;ov[j]=v2[0]*u;ov[j+1]=v2[1]*u;ov[j+2]=v2[2]*u;oa[i]=1;om[i]=ev?i>5&&i<14&&w>=24?58:w:18;if(om[i]===58)ov[j]=ov[j+1]=ov[j+2]=0}
   iv[j]=jp||ev?0:ax;iv[j+1]=jp||ev?0:ay;iv[j+2]=jp||ev?0:az;for(let c=0;c<4;c++){in1[k+c]=L[k+c];a2[k+c]=a1[k+c]}
   if(oa[i]){if(!(ev||jp)){const W_=om[i],e=exp(-W_*dt);let m=0;for(let c=0;c<3;c++){const x=ox[j+c],q=ov[j+c]+x*W_;ox[j+c]=(x+q*dt)*e;ov[j+c]=(ov[j+c]-q*W_*dt)*e;m+=abs(ox[j+c])}if(m<.0015){oa[i]=0;ox[j]=ox[j+1]=ox[j+2]=ov[j]=ov[j+1]=ov[j+2]=0}}qr(q0,ox[j],ox[j+1],ox[j+2]);qm(q1,0,q0,0,L,k);L[k]=q1[0];L[k+1]=q1[1];L[k+2]=q1[2];L[k+3]=q1[3]}
   // 팔은 아무리 빨라도 한 화면에 쉰 도 남짓까지만 돌게 해 순간이동처럼 보이지 않게 함
   if(i>5&&i<14&&M.cn>1){qmc(q0,0,L,k,a2,k);const a=2*acos(min(1,abs(q0[3]))),lm=.92*r;if(a>lm){for(let c=0;c<4;c++)q1[c]=a2[k+c];nlerp(q1,0,L,k,lm/a);for(let c=0;c<4;c++)L[k+c]=q1[c]}}
   for(let c=0;c<4;c++)a1[k+c]=L[k+c]}
  // 골반 자리도 같은 방법으로
  const{hp,hx,hv,h1}=M;if(ev)M.hw=w>=24?42:w;for(let c=0;c<3;c++){if(ev&&M.cn>1){hx[c]=h1[c]-hp[c];hv[c]=0}else{const W_=M.hw||14,e=exp(-W_*dt),q=hv[c]+hx[c]*W_;hx[c]=(hx[c]+q*dt)*e;hv[c]=(hv[c]-q*W_*dt)*e}hp[c]+=hx[c];h1[c]=hp[c]}};

 // 무기는 손이 아니라 세상 기준으로 이어 붙임 (손과 무기가 따로 돌아 빙그르 도는 일이 없게)
 // 무기가 원래 향하려던 쪽을 이어짐 계산 전에 적어 둠 (손이 늦게 따라와도 무기 방향은 흔들리지 않게)
 const hold_=(M,e)=>{const s=slotOf(M.o,e);if(!s)return-1;const p=s.parent;return p===M.b[HA[0]]?HA[0]:p===M.b[HA[1]]?HA[1]:p===M.b[FA[0]]?FA[0]:-1},want=M=>{for(let e=0;e<2;e++){const b=hold_(M,e);if(b>=0)qm(M.si,e*4,M.W,b*4,M.L,(N+e)*4)}},keep=M=>{for(let e=0;e<2;e++){const b=hold_(M,e);if(b>=0)for(let c=0;c<4;c++)M.wh[e*4+c]=M.W[b*4+c]}};
 const ty_=F6(4),weap=(M,dt,ev,w)=>{const{L,W,a1,a2,in1,iv,ox,ov,oa,om}=M,r=dt*60;for(let e=0;e<2;e++){const i=N+e,k=i*4,j=i*3,b=hold_(M,e);if(b<0)continue;qmc(q0,0,W,b*4,M.wh,e*4);qm(q2,0,q0,0,M.si,e*4);
   qmc(q0,0,q2,0,in1,k);ql(v1,0,q0,0);const ax=v1[0]/dt,ay=v1[1]/dt,az=v1[2]/dt;let jp=0;if(!ev&&M.cn>1&&(!M.fg||M.fg===8)&&!(M.hit&&M.hit!=='hit')&&M.at>.08)jp=hypot(ax-iv[j],ay-iv[j+1],az-iv[j+2])*dt>.16*r+.55*hypot(iv[j],iv[j+1],iv[j+2])*dt?1:0;
   if((ev||jp)&&M.cn>1){// 무기 길이 축 둘레의 돌림과 기울기를 나눠, 활이나 칼이 허공에서 뒹굴지 않게 함
    qcm(q0,0,q2,0,a1,k);const ty=wr(2*atan2(q0[1],q0[3]));ty_[0]=ty_[2]=0;ty_[1]=sin(-ty/2);ty_[3]=cos(ty/2);qm(q0,0,a1,k,ty_,0);qmc(q1,0,q0,0,q2,0);ql(v3,0,q1,0);const an=hypot(v3[0],v3[1],v3[2]);if(an>1.5){// 크게 돌 때는 몸 쪽이 아니라 바깥쪽으로 돌아가게
     qv(v1,0,q2,0,0,1,0);qr(q0,v3[0]/2,v3[1]/2,v3[2]/2);qv(v2,0,q0,0,v1[0],v1[1],v1[2]);if(v2[0]*(b===HA[1]?-1:1)+v2[2]*.35<-.12){const g=(an-TAU_)/an;v3[0]*=g;v3[1]*=g;v3[2]*=g}}for(let c=0;c<3;c++){ox[j+c]=v3[c];ov[j+c]=0}M.ty[e]=ty;oa[i]=1;om[i]=ev?w>=24?52:w:18}
   iv[j]=jp||ev?0:ax;iv[j+1]=jp||ev?0:ay;iv[j+2]=jp||ev?0:az;for(let c=0;c<4;c++){in1[k+c]=q2[c];a2[k+c]=a1[k+c]}
   if(oa[i]){if(!(ev||jp)){const W_=om[i],x=exp(-W_*dt);let m=0;for(let c=0;c<3;c++){const p=ox[j+c],q=ov[j+c]+p*W_;ox[j+c]=(p+q*dt)*x;ov[j+c]=(ov[j+c]-q*W_*dt)*x;m+=abs(ox[j+c])}M.ty[e]*=exp(-W_*.62*dt);if(m+abs(M.ty[e])<.002)oa[i]=0}qr(q0,ox[j],ox[j+1],ox[j+2]);qm(q1,0,q0,0,q2,0);const t=M.ty[e]/2;ty_[0]=ty_[2]=0;ty_[1]=sin(t);ty_[3]=cos(t);qm(q2,0,q1,0,ty_,0)}
   // 칼끝이 땅을 뚫지 않게 눕힘
   if(WPK(M.o)===0&&!M.o.hs&&!M.hit&&b!==FA[0]){const t=M.o.wp&&(M.o.wp.userData.tk||M.o.wp.userData.tip),Ln=t?t.y+.05:1.1;qv(v1,0,q2,0,0,1,0);const lo=-max(0,M.X[b*3+1]-.02)/Ln;if(v1[1]<lo){let h=hypot(v1[0],v1[2]);v2[0]=v1[0];v2[2]=v1[2];if(h<1e-3){v2[2]=1;h=1}const c=sqrt(max(0,1-lo*lo))/h;q2v(q0,v1[0],v1[1],v1[2],v2[0]*c,lo,v2[2]*c);qm(q1,0,q0,0,q2,0);for(let c=0;c<4;c++)q2[c]=q1[c]}}
   if(M.cn>1){qmc(q0,0,q2,0,a2,k);const a=2*acos(min(1,abs(q0[3]))),lm=.95*r;if(a>lm){for(let c=0;c<4;c++)q1[c]=a2[k+c];nlerp(q1,0,q2,0,lm/a);for(let c=0;c<4;c++)q2[c]=q1[c]}}
   for(let c=0;c<4;c++)a1[k+c]=q2[c];qcm(L,k,W,b*4,q2,0)}};

 /* ── 이동 전 준비: 몸이 실제 자리와 방향을 살짝 늦게 따라감 ── */
 const pre=(M,o,x,z,r,sp,dt)=>{const st=MOVE.stage?0:1,dx=x-M.x,dz=z-M.z,jump=now-M.t>.35||hypot(dx,dz)>max(2.6,dt*40);M.x=x;M.z=z;M.t=now;if(jump){M.cn=0;M.vx=M.vz=0;M.fx=M.fz=0;M.s=sp;M.yaw=r;M.yv=0;M.f[0].st=M.f[1].st=-1;M.sp.fill(0);M.dr=0;M.ms=0}
  const free=o.hs||o.dead||o.hit==='roll'||o.rl>0||o===P.m&&(P.mt||P.rl>0),tt=!started||MK.on&&o===P.m;M.free=free;M.tt=tt;
  const lx=dx/dt,lz=dz/dt;if(free||tt||jump){M.vx=jump?0:lx;M.vz=jump?0:lz;const e=exp(-dt*14);M.fx*=e;M.fz*=e;M.s=sp}else{const mv=sp>.2,ra=1-exp(-dt*(mv?12:10)),ox=M.vx,oz=M.vz;M.vx+=(lx-M.vx)*ra;M.vz+=(lz-M.vz)*ra;M.fx+=(M.vx-lx)*dt;M.fz+=(M.vz-lz)*dt;const e=exp(-dt*(o.hit?7:mv?5:1.6)),q=hypot(M.fx,M.fz),lm=q>.24?.24/q:1;M.fx*=e*lm;M.fz*=e*lm;M.s+=(sp-M.s)*ra;if(!mv&&M.s<.12)M.s=0}
  // 방향: 서 있을 때는 천천히, 달리거나 겨눌 때는 빠르게
  if(free||tt||jump){M.yv=wr(r-M.yaw)/dt;M.yaw=r}else{const d=wr(r-M.yaw),w=o.bow>0||o.hit?34:M.s>1?20:12;v0[0]=-d;v0[1]=M.yv;spr(v0,0,0,w,dt);M.yv=v0[1];M.yaw=r+v0[0]}M.dy=wr(r-M.yaw);
  M.ms+=(hypot(lx,lz)-M.ms)*min(1,dt*18);
  // 걸음 빠르기와 보폭: 발이 땅을 미는 속도가 몸의 속도와 같게
  const sc=o.g.scale.x||1,v=max(free?0:M.s,.001),k=sp>8.2?'sprint':sp>3||M.s>3?'run':'walk',G=gaitOf(o);if(G){const g=G[k],vv=min(v,max(M.ms*1.1,v*.25)),q=vv/(g.v*sc);let ts;if(k==='walk')ts=cl(sqrt(q)*1.06,.35,1.75);else if(k==='run')ts=cl(.86+.05*vv,.7,1.25)*cl(vv/2.4,.25,1);else ts=cl(.55+.045*vv,.8,1.2);M.ts=ts;const kk=cl(q/ts,.12,1.45);M.k+=(kk-M.k)*min(1,dt*(M.cn<2?99:16))}
  return tt?sp:sp>3?max(sp>8.2?8.21:3.1,M.s):M.s<3&&sp<=.2?0:M.s};

 /* ── 발: 디딘 자리는 땅에 붙들고, 뗀 발은 부드럽게 다음 자리로 ── */
 const foot=(M,o,e,dt,c)=>{const{X,W}=M,f=M.f[e],i=FT[e]*3,t=TO[e]*3,s=c.sc,sn_=c.sn,cs_=c.cs,g=o.g.position;
  // 걸음의 보폭·폭 고치기
  let ax=X[i],ay=X[i+1],az=X[i+2],bx=X[t]-ax,by=X[t+1]-ay,bz=X[t+2]-az;if(c.gw>0){const h=c.hz;const mx=mix(1,c.nr,c.gw),K=mix(1,M.k,c.gw),u=h+(az+bz-h)*K-bz;az=u;const m0=(X[HIP*3]);ax=m0+(ax-m0)*mx;const lo=M.gb+c.hl;let u_=max(0,ay+by-lo)*mix(1,cl(.30+.72*M.k,.3,1.1),c.gw);if(c.wk>0)u_=mix(u_,.155*(1-exp(-u_/.155)),c.wk);ay=mix(ay,lo-by+u_,c.gw)}
  if(c.gait&&c.g.d<1&&c.gw>.5){const w=c.g.w[e],q=(c.p-w[0]+2)%1;if(q>w[1]*.96){const h=M.gb+c.gw*.05*sm(min(q-w[1]*.96,1-q)/.05+.25);if(ay+by<h)ay=h-by}}
  const by0=ay+by;if(by0<M.gb&&!c.air)ay+=M.gb-by0;
  // 발볼의 세상 자리
  const px=ax+bx,pz=az+bz,wx=g.x+s*(px*cs_+pz*sn_),wz=g.z+s*(-px*sn_+pz*cs_),vw=f.ax===undefined||M.cn<2?0:hypot(wx-f.ax,wz-f.az)/dt;f.ax=wx;f.az=wz;const hi=ay+by-M.gb;qv(v1,0,W,FT[e]*4,M.fl[e*3],M.fl[e*3+1],M.fl[e*3+2]);const yf=atan2(-v1[2],v1[0]);
  if(c.tt&&f.st>0){const a=cos(c.tt),b=sin(c.tt),r=(x,z,n)=>{f[n+'x']=g.x+x*a+z*b;f[n+'z']=g.z-x*b+z*a};r(f.lx-g.x,f.lz-g.z,'l');f.yw+=c.tt;if(f.st===2){const x=f.x0-g.x,z=f.z0-g.z;f.x0=g.x+x*a+z*b;f.z0=g.z-x*b+z*a;f.w0+=c.tt}}
  let on;if(c.raw){f.st=-1;on=0}else if(c.air)on=0;else if(c.gait){const w=c.g.w[e],q=(c.p-w[0]+2)%1;on=q<w[1]*.96}else on=1;
  if(c.raw){f.dx=f.dz=f.dw=f.up=0}else{if(f.st===-1){f.st=on?1:0;f.lx=wx;f.lz=wz;f.dx=f.dz=f.vx=f.vz=0;f.dw=0;f.yw=M.yaw+yf;f.gy=H_(wx,wz)}
  const up=c.quick>1&&M.fu&&M.fu[e]>.03;if(up)on=0;if(c.gait||c.air||up){if(!on)f.sk=0;if(on&&f.st!==1&&!f.sk){f.st=1;f.lx=wx+f.dx;f.lz=wz+f.dz;f.yw=M.yaw+yf+f.dw;const E=.09,y0=H_(f.lx,f.lz);f.gy=y0;f.nx=(H_(f.lx+E,f.lz)-y0)/E;f.nz=(H_(f.lx,f.lz+E)-y0)/E}else if(!on&&f.st!==0){f.st=0;if(M.k<.75)f.lf=.05}
   if(f.st===1){let dx=f.lx-wx,dz=f.lz-wz;const d=hypot(dx,dz);if(d>.27*s){f.st=0;f.sk=1;f.lf=.055}f.dx=dx;f.dz=dz;f.dw=cl(wr(f.yw-M.yaw-yf),-.5,.5)}
   else{const q=exp(-dt*15);f.dx*=q;f.dz*=q;f.dw*=q}f.lf=(f.lf||0)*exp(-dt*9);f.up=f.st===0?f.lf:0}
  else{// 서 있음: 어긋나면 한 발씩 옮겨 디딤
   const oth=M.f[1-e];if(f.st===0){f.st=2;f.t=0;f.T=c.quick?.14:.26;f.x0=f.px;f.z0=f.pz;f.w0=f.pw;f.h0=0;f.h=.035}
   if(f.st===1){f.dx=f.lx-wx;f.dz=f.lz-wz;f.dw=wr(f.yw-M.yaw-yf);const d=hypot(f.dx,f.dz),a=abs(f.dw),m=c.quick>1?.10:c.quick?.17:.055;if(d>m*2.6*s||a>1.1||(d>m*s||a>(c.quick?.5:.30))&&oth.st!==2&&c.el>.02){f.st=2;f.t=0;f.T=c.quick?.15:cl(.24+d*.35+a*.08,.24,.46);f.x0=wx+f.dx;f.z0=wz+f.dz;f.w0=M.yaw+yf+f.dw;f.h0=0;f.h=cl(.028+d*.13+a*.02,.02,.085)}}
   if(f.st===2){f.t+=dt;const u=min(1,f.t/f.T),k=1-sm((u-.14)/.74);f.dx=(f.x0-wx)*k;f.dz=(f.z0-wz)*k;f.dw=wr(f.w0-M.yaw-yf)*k;f.up=f.h*sin(PI*min(1,u*1.04));if(u>=1){f.st=1;f.lx=wx;f.lz=wz;f.yw=M.yaw+yf;f.up=0;const E=.09,y0=H_(wx,wz);f.gy=y0;f.nx=(H_(wx+E,wz)-y0)/E;f.nz=(H_(wx,wz+E)-y0)/E}}else f.up=0}}
  // 땅 높이와 발목
  const fx=f.px=wx+f.dx,fz=f.pz=wz+f.dz;f.pw=M.yaw+yf+f.dw;let gy=f.st===1?f.gy:H_(fx,fz);f.gs=f.gs===undefined||M.cn<2?gy:f.gs+(gy-f.gs)*min(1,dt*(f.st===1?40:26));const dy=cl((f.gs-g.y+c.jy)/s,-.45,.45)*(c.air?0:1),cw=f.cw+=((f.st===1?1:0)-f.cw)*min(1,dt*16);
  const ox=(f.dx*cs_-f.dz*sn_)/s,oz=(f.dx*sn_+f.dz*cs_)/s;c.qf[e*4]=W[FT[e]*4];for(let j=0;j<4;j++)c.qf[e*4+j]=W[FT[e]*4+j];
  let rx=0,rz=0;if(cw>.01){const nx=f.nx*cs_-f.nz*sn_,nz=f.nx*sn_+f.nz*cs_;rx=-atan2(nz,1)*cw;rz=atan2(nx,1)*cw}f.rx=(f.rx||0)+(cl(rx,-.6,.6)-(f.rx||0))*min(1,dt*18);f.rz=(f.rz||0)+(cl(rz,-.5,.5)-(f.rz||0))*min(1,dt*18);
  if(abs(f.dw)+abs(f.rx)+abs(f.rz)>.002){qr(q0,f.rx,0,f.rz);qr(q2,0,f.dw,0);qm(q1,0,q0,0,q2,0);qm(q0,0,q1,0,c.qf,e*4);for(let j=0;j<4;j++)c.qf[e*4+j]=q0[j];qv(v1,0,q1,0,bx,by,bz)}else{v1[0]=bx;v1[1]=by;v1[2]=bz}
  const T_=c.tg,k=e*3;T_[k]=px+ox-v1[0];T_[k+1]=ay+by+dy+(f.up||0)-v1[1];T_[k+2]=pz+oz-v1[2]};

 const C_={raw:0,tt:0,sc:1,sn:0,cs:1,gw:0,gait:0,g:null,p:0,air:0,quick:0,hz:0,hl:0,nr:1,el:0,jy:0,qf:F6(8),tg:F6(6)};
 /* ── 본 계산 ── */
 const post=(M,o,x,z,r,sp,dt)=>{const B=M.b,{L,W,X,raw,rp,hp,sp:Z}=M,f=o.f,hb=B[0],near=o===P.m||M.cd<7;
  // 읽기
  for(let i=0;i<N;i++){const q=B[i].quaternion,k=i*4;raw[k]=L[k]=q.x;raw[k+1]=L[k+1]=q.y;raw[k+2]=L[k+2]=q.z;raw[k+3]=L[k+3]=q.w}for(let e=0;e<2;e++){const s=slotOf(o,e);if(s){const q=s.quaternion,k=(N+e)*4;raw[k]=L[k]=q.x;raw[k+1]=L[k+1]=q.y;raw[k+2]=L[k+2]=q.z;raw[k+3]=L[k+3]=q.w}}
  rp[0]=hp[0]=hb.position.x;rp[1]=hp[1]=hb.position.y;rp[2]=hp[2]=hb.position.z;
  if(!o.dead&&!o.hs&&!M.free)calm(M,o,dt);
  const hit=o.hit||null,atk=hit&&hit!=='hit'&&hit!=='roll',cur=o.cur,sn=o.mvn||0;let ev=0,w=14;if(sn!==M.sn){ev=1;w=hit==='roll'?22:hit==='hit'?20:24;M.at=0;M.ak=hit}else if(hit!==M.hit){ev=1;w=11}M.hit=hit;M.sn=sn;if(M.fr!==M.free){ev=1;w=12}M.fr=M.free;M.at=(M.at===undefined?9:M.at)+dt;
  // 전투 자세(fight.js)가 있으면 읽은 자세를 그것으로 바꿔 넣음. 들고 날 때는 이어짐이 받아 줌
  const fg=MOVE.fight&&!o.hs&&(o.dead||!M.free)?MOVE.fight(M,o,dt,ev)||0:0,ps=fg===8;if(fg!==(M.fg||0)){if(!ev){ev=1;w=ps?6.5:o.dead?20:fg?24:M.fg===8&&M.s>.3?12:9}M.fg=fg}
  if(!fg)fk(M);want(M);inert(M,dt,ev,w);
  if(o.dead&&!fg||o.hs||M.free&&hit==='roll'){M.fg=0;M.fn=null;// 쓰러짐·탈것·구르기는 이어짐만
   M.f[0].st=M.f[1].st=-1;M.dr=0;
   if(o.dead){// 쓰러짐: 맞은 힘에 머리와 가슴이 젖혀지고, 등이 땅에 닿을 때 몸이 한 번 튕김
    const t=M.xt=(M.xt||0)+dt,k=exp(-t*7)*sin(min(PI,t*13)),u=t-1.06,b=u>0?exp(-u*9)*abs(sin(u*12)):0;hp[2]+=.060*b;fk(M);keep(M);re(M,S2,-.16*k+.05*b,0,.05*k);re(M,S3,-.24*k+.06*b,.10*k,.06*k);re(M,NK_,-.22*k+.16*b,0,0);re(M,HD,-.26*k+.14*b,.12*k,0);for(let e=0;e<2;e++){const q=e?-1:1;re(M,CLA[e],0,0,q*.12*k);re(M,UA[e],0,0,q*(.35*k+.10*b));re(M,FA[e],-.20*k,0,0);re(M,HA[e],-.2*k,0,0)}}else{M.xt=0;fk(M);keep(M)}
   weap(M,dt,ev,w);wrt(M,o,0);return}M.xt=0;
  fk(M);keep(M);const c=C_,g=o.g,sc=c.sc=g.scale.x||1,ry=g.rotation.y;c.sn=sin(ry);c.cs=cos(ry);const s=M.s;
  // 걸음의 비중과 때
  let gw=0,ws=0,gk=null,gm=0;for(const k in o.wl){const q=o.wl[k];ws+=q;if(GAIT[k]){gw+=q;if(q>gm){gm=q;gk=k}}}gw=ws>0?gw/ws:0;if(fg===9)gw=0;const G=gaitOf(o),gt=gk&&G?G[gk]:null;let ph=0;if(gt){const a=o.act[gk].lo;ph=((a.time/gt.d)%1+1)%1}
  const rev=o.rev?-1:1,mvg=gt&&M.s>.3&&gw>.35;c.gw=gt?gw:0;c.wk=c.gw*(1-cl((s-2.2)/1.2,0,1));c.gait=mvg?1:0;c.g=gt;c.p=ph;c.air=(o.mv&&(o.mv.h>.05||o.mv.turn))?1:0;c.jy=c.air?g.position.y-H_(g.position.x,g.position.z):0;c.quick=ps?0:fg?2:hit?1:0;c.raw=fg===9?1:0;c.tt=M.tt?wr(M.yaw-(M.py===undefined?M.yaw:M.py)):0;M.py=M.yaw;
  const th=gt?TAU_*(ph-gt.c[0]):0,cT=cos(th),sT=sin(th),run=cl((s-2.2)/3,0,1);
  // 힘든 정도: 달리고 싸우면 숨이 가빠지고 천천히 가라앉음
  M.ex+=((atk?1:run*.8)-M.ex)*(atk||run>.3?1-exp(-dt*.5):1-exp(-dt*.16));const ex=M.ex;
  M.br+=dt*TAU_/(f?3.7:4.5)*M.rt*(1+.10*sin(M.sw*.23+M.rt*40))*(1+1.1*ex);const b0=M.br+.35*sin(M.br),b1=sin(b0),b2=sin(b0-.45),b3=sin(b0-.9),ba=o.dead?0:(1-.75*gw)*(1+1.5*ex)*M.ra*(M.o===P.m&&started?1.25:1.55);
  // 앞뒤로 버티는 무게 (출발 · 멈춤) 와 도는 쪽으로 기울기
  const F0=c.sn,F1=c.cs,vf=M.vx*F0+M.vz*F1,af=(vf-(M.vf===undefined?vf:M.vf))/dt;M.vf=vf;const cm=!M.free&&!M.tt;spr(Z,0,cm?cl(af*.0085,-.20,.17)*(atk?.4:1):0,11,dt);spr(Z,2,cm?cl(-M.yv*min(s,8)*.0062,-.19,.19):0,9,dt);
  // 공격: 감기 → 풀기 → 여운
  let ty=0,tp=0,tz=0,tr=0,td=0;const at=M.at,ck=o.opt.cls;if(fg);else if(atk&&at<.7){const k3=o===P.m&&M.kb||1,D=k3===2?-1:1;
    if(hit==='sword'){if(k3===3){const u=at<.10?-1:at<.30?1:0;tp=u<0?-.16:u>0?.24:.05;td=u<0?.02:u>0?-.07:-.02;tz=u<0?-.03:u>0?.07:0;ty=u<0?-.12:u>0?.14:0}else{const u=at<.055?-1:at<.24?1:at<.4?.25:0;ty=D*(u<0?-.24:.26*u);tz=u<0?-.035:.06*u;tr=D*(u<0?.05:-.05*u);td=-.02*max(0,u)}}
    else if(hit==='shoot'&&ck===1){const bw=o.bow||0;tp=bw>.16?-.045:0;tz=bw>.16?-.03:.015;ty=bw>.16?-.07:.05}
    else if(hit==='shoot'||hit==='spell'){const u=at<.13?-1:at<.36?1:0;tp=u<0?-.09:u>0?.10:0;tz=u<0?-.045:u>0?.065:0;ty=u<0?-.13:u>0?.12:0;td=u<0?-.025:0}
    else if(hit==='punch'){const u=at<.09?-1:at<.28?1:0;ty=-u*.18;tz=u*.05;tp=u*.05}}
  else if(hit==='hit'&&at<.12){tp=-.18;tz=-.05;td=-.03}
  const ks=atk||hit==='hit'?26:13,zt=atk?.62:.78;bob(Z,4,ty,ks,zt,dt);bob(Z,6,tp,ks*.9,zt,dt);bob(Z,8,tz,ks*.85,.75,dt);bob(Z,10,tr,ks*.8,.75,dt);bob(Z,12,td,ks*.8,.75,dt);
  // 어깨와 팔은 허리를 늦게 뒤따라 감
  bob(Z,14,Z[4],19,.55,dt);bob(Z,16,Z[6],17,.55,dt);
  // 무게 옮기기와 미세한 흔들림
  const sd=(1-gw)*(hit||o.dead?0:1);if(s<.2&&!hit){if((M.wT-=dt)<0){M.wT=4+random()*6;M.wg=(o.f?.6:1)*(started?1:1.15)*(M.wg>.3?(random()<.3?0:-1):M.wg<-.3?(random()<.3?0:1):random()<.5?1:-1)}}else{M.wg=0;M.wT=2+random()*3}
  spr(M.wv,0,M.wg,2.6,dt);M.sw+=dt;const q_=M.sw,nx=(sin(q_*1.31)+.6*sin(q_*2.17+1))*.0032,nz=(sin(q_*1.03+2)+.6*sin(q_*1.77))*.0034,wv=M.wv[0]*sd*(ps?.35:1),wd=abs(M.wv[1])*.012*sd;
  spr(Z,18,cl(M.dy,-1.3,1.3)*(o.bow>0?0:1),24,dt);
  // 고개와 시선
  const gz=gaze(M,o,dt,s,hit,near);
  /* 골반 */
  const wk=c.gw*(1-run),rn=c.gw*run,hY=X[1],A_=f?.074*wk+.034*rn:.020*wk+.016*rn,Yw=f?.125*wk+.085*rn:.070*wk+.08*rn,la=f?.019*wk+.006*rn:.006*wk;
  const lnP=Z[0]+Z[6]*.45,lnR=Z[2];
  let hx=la*cT+(nx+wv*(f?.046:.050))*sd,hy=Z[12]+(-wd-.0022*b2*ba)*sd-(f?.004:.011)*c.gw*cos(2*th+.7),hz=Z[8]+nz*sd;
  const pr=lnP*.55,rl=A_*cT+lnR*.75+wv*(f?.074:.054)+Z[10],yw=Yw*sT*rev+Z[4]*.62;
  // 땅을 축으로 기울임
  hx+=-sin(lnR)*hY*.62;hz+=sin(Z[0])*hY*.62;
  // 달리는 높낮이는 보폭에 맞춰 줄임
  if(gt&&gw>0){const m=(M.hm===undefined||M.cn<2)?hY:M.hm+(hY-M.hm)*min(1,dt*2.2);M.hm=m;hy+=(m-hY)*max((1-cl(.35+.65*M.k,.3,1))*.8,MOVE.calm===0?0:gk==='run'?.72:gk==='sprint'?.6:.2)*gw;c.hl=gt.mn-M.gb;hy-=0}else{M.hm=undefined;c.hl=0}
  c.hz=X[2]-.0+.075*0;c.nr=MOVE.calm===0?(f?mix(.62,.86,run):mix(.92,.96,run)):f?mix(.40,.70,run):mix(.74,.86,run); // 모델 걸음: 발을 거의 한 줄로, 엇갈리지는 않게
  // 발은 골반을 움직이기 전의 동작 자리에서 목표를 정함
  c.el=M.el=s<.2&&!c.air?(M.el||0)+dt:0;foot(M,o,0,dt,c);foot(M,o,1,dt,c);
  X[0]+=hx;X[1]+=hy;X[2]+=hz;if(abs(pr)+abs(rl)+abs(yw)>1e-5){qr(q0,pr,yw,rl);qm(q1,0,q0,0,W,0);for(let j=0;j<4;j++)W[j]=q1[j];qcm(L,0,M.bq,0,W,0)}
  // 다리가 닿지 않으면 골반을 낮춤
  let need=0;const Lm=(M.l1+M.l2)*.9965;for(let e=0;e<2;e++){kin(M,TH[e]);const i=TH[e]*3,k=e*3,h=hypot(X[i]-c.tg[k],X[i+2]-c.tg[k+2]),v=X[i+1]-c.tg[k+1],vm=sqrt(max(.04,Lm*Lm-h*h)),d=v-vm;if(d>need&&(M.f[e].st===1||!c.gait))need=d;else if(d>need)need=mix(need,d,.5)}
  need=min(need,.34);M.dr=need>M.dr?M.dr+(need-M.dr)*min(1,dt*34):M.dr+(need-M.dr)*min(1,dt*9);const rest=max(0,need-M.dr);X[1]-=M.dr+rest;
  for(let e=0;e<2;e++){const a=TH[e],b=SH[e],d=FT[e],k=e*3;re(M,a,0,0,0);re(M,b,0,0,0);kin(M,d);const s2=e?-1:1;ik(M,a,b,d,c.tg[k],c.tg[k+1],c.tg[k+2],s2*.10,0,1,.10);for(let j=0;j<4;j++)q2[j]=c.qf[e*4+j];setW(M,d,q2)}
  /* 몸통: 골반과 반대로 풀리고, 급히 돌 때는 고개 → 가슴 → 골반 차례 */
  const bw=1-cl(o.bk||0,0,1),dy=Z[18],cy=-Yw*sT*rev*(f?1.35:1.55),cr=-A_*cT*(f?1.25:1.4),k4=Z[14],k6=Z[16],ss_=wv*(f?-.068:-.048);
  const vb=ba*bw,cx=-(f?.011:.015)*b1*vb,up1=pr*-.35;
  re(M,S1,k6*.18+lnP*.10+up1*.5,cy*.28+k4*.16+dy*.09,cr*.35-lnR*.18+ss_*.45-Z[10]*.4);
  re(M,S2,k6*.22+lnP*.10+up1*.5+cx*.3,cy*.34+k4*.20+dy*.13,cr*.40-lnR*.18+ss_*.35-Z[10]*.3);
  re(M,S3,k6*.26+cx,cy*.38+k4*.22+dy*.17,cr*.25-lnR*.12+ss_*.2);
  // 목과 머리: 흔들림을 받아내 시선을 지킴
  const cY=-(yw+cy+k4*.58)+0,hr=-(rl+cr+ss_)*1,hpc=-(k6*.66+lnP*.3+cx*1.3);
  re(M,NK_,hpc*.45-.004*b3*vb,cY*.42*bw+dy*.16+gz.hy*.35,hr*.4+gz.hr*.4+gz.hp*0);re(M,HD,hpc*.42-gz.hp,cY*.42*bw+dy*.27+gz.hy*.65,hr*.45+gz.hr*.6);
  // 어깨: 숨을 들이쉴 때 늦게 따라 올라감
  const cu=(f?.018:.013)*b2*vb+(f?.002:.004)*ex;for(let e=0;e<2;e++){const q=e?-1:1;re(M,CLA[e],0,q*.006*b2*vb+k4*.05*bw,q*cu+(e?1:1)*-wv*.012);
   const sg=(sin(q_*.9+e*2.1)*.5+sin(q_*1.63+e)*.5)*sd*bw;re(M,UA[e],sg*.012+(-Z[0]*.35)*bw,0,-q*cu*.75+q*(.008*b3*ba)*bw+(-lnR*.25)*bw);re(M,FA[e],-sg*.014-Z[0]*.2*bw,0,0);re(M,HA[e],sg*.02*sd,0,0)}
  swing(M,o,dt,c.wk,cT,sT,rev,f,hit);gest(M,o,dt,s,hit,near,f);weap(M,dt,ev,w);wrt(M,o,near,b1*vb)};
 /* ── 걸을 때 빈손: 허리에 얹었던 손을 내리고, 반대쪽 다리에 맞춰 팔꿈치가 늦게 따라오는 진자처럼 흔듦 ── */
 const swing=(M,o,dt,wk,cT,sT,rev,f,hit)=>{const j=o.opt.job,c1=o.opt.cls===1,e=j===3||j===4?-1:c1?1:0,ok=e>=0&&!hit&&!M.fg&&!(o.bow>0)&&!(M.o.wp&&hold_(M,e?0:1)===HA[e]&&hold_(M,0)<0);M.aw=(M.aw||0)+((ok?wk*sm((M.s-.25)/.6):0)-(M.aw||0))*min(1,dt*(ok&&wk>.3?5:4));const w=sm(M.aw);if(w<.01||e<0)return;
  const{X,W}=M,q=e?-1:1,U_=UA[e]*3,L1=hypot(M.P[FA[e]*3],M.P[FA[e]*3+1],M.P[FA[e]*3+2]),L2=hypot(M.P[HA[e]*3],M.P[HA[e]*3+1],M.P[HA[e]*3+2]),L=(L1+L2)*M.S[UA[e]],sg=(e?-1:1)*rev,a=sg*(cT*.94+sT*.34),b=sg*(cT*.70+sT*.71),an=.06+(f?.36:.32)*a*cl(M.s/1.3,.4,1.2),bd=.24+.16*max(0,b);
  const rch=L*(1-.055-bd*.10),tx=X[U_]+q*L*(f?.17:.20),ty=X[U_+1]-cos(an)*rch*.97,tz=X[U_+2]+sin(an)*rch+L*bd*.12;ik(M,UA[e],FA[e],HA[e],mix(X[HA[e]*3],tx,w),mix(X[HA[e]*3+1],ty,w),mix(X[HA[e]*3+2],tz,w),q*.28,-.1,-1,w*.9);palm(M,e,q*-.04,-1,.10+.35*max(0,an),-q*.96,-.05,-.22,w*.92);M.op=max(M.op||0,w*.55);M.oe=e};
 /* ── 가끔 나오는 짧은 몸짓: 머리 넘기기 · 어깨 풀기 · 무기 고쳐 쥐기 ── */
 const spin_=(M,i,x,y,z)=>{re(M,i,x,y,z)},gest=(M,o,dt,s,hit,near,f)=>{const j=o.opt.job,c1=o.opt.cls===1,fr=j===3||j===4?-1:c1?1:0,wp=c1?0:1;let g=M.gs||(M.gs={k:0,t:0,T:1,w:0,n:9+random()*9});
  if(M.fg||hit||s>.15||M.free||o.bow>0||(o.bk||0)>.05){g.w=max(0,g.w-dt*7);if(g.w<=0)g.k=0;g.n=max(g.n,6+random()*3)}else if(g.k===0){if((g.n-=dt)<0&&near){const l=f&&fr>=0?[1,1,2,3]:[2,2,3,3];g.k=o.wp||l[0]!==3?l[random()*4|0]:2;g.t=0;g.T=[0,2.8,1.9,1.7][g.k];g.w=1;g.n=12+random()*13}}
  if(M.fg&&M.cop>0||!(M.aw>.01))M.op=M.fg&&M.cop>0?M.cop:0;M.oe=M.cop>0?M.coe:M.oe;if(!g.k)return;g.t+=dt;const u=g.t/g.T;if(u>=1){g.k=0;return}const w=sm(u/.24)*sm((1-u)/(g.k===1?.40:.30))*g.w,{X,L,W}=M;
  if(g.k===2){// 어깨 풀기: 두 어깨가 차례로 올라갔다 뒤로 돌아 내려오고 고개를 기울임
   const a=u*TAU_;for(let e=0;e<2;e++){const q=e?-1:1,p=a*1.15-e*.8,up=max(0,sin(p))*.16*w,bk=(1-cos(p))*.10*w;re(M,CLA[e],0,q*bk*(1),q*up);re(M,UA[e],0,0,-q*up*.7);re(M,FA[e],0,0,0);re(M,HA[e],0,0,0)}re(M,NK_,.03*w,0,sin(a)*.12*w);re(M,HD,.02*w,0,sin(a)*.12*w);return}
  if(g.k===3){// 무기 고쳐 쥐기: 손목을 굴리며 무기를 흘끗 봄
   const e=wp,q=e?-1:1,r=sin(u*PI*4)*sm((1-u)*2.2);re(M,UA[e],-.16*w,0,q*.05*w);re(M,FA[e],-.30*w,0,0);re(M,HA[e],(WPK(o)===0?.22:.06)*r*w,0,(WPK(o)===0?.16:.05)*r*w);re(M,NK_,.10*w,q*.12*w,0);re(M,HD,.14*w,q*.18*w,0);M.eye[1]=mix(M.eye[1],-.22,w);return}
  // 머리 넘기기: 관자놀이에서 귀 뒤로 쓸어 넘기며 고개를 그쪽으로 살짝 기울임
  const e=fr,q=e?-1:1,H=HD*3,h=HA[e]*3,k=sm((u-.26)/.36);re(M,NK_,.02*w,-q*.05*w,-q*.05*w);re(M,HD,.03*w,-q*.08*w,-q*.07*w);
  const bx=X[h],by=X[h+1],bz=X[h+2],ho=HD*4,px=q*(.115+.030*sin(k*PI)+.02*k),py=mix(.085,-.045,k),pz=mix(.075,-.085,k);qv(v1,0,W,ho,0,0,0);// 머리 자리에서 몸 기준으로
  const tx=X[H]+px,ty=X[H+1]+py,tz=X[H+2]+pz,ar=u<.5?sin(PI*min(1,u/.24))*.12:sin(PI*min(1,(1-u)/.40))*.20;const wx=mix(bx,tx,w)+q*ar,wy=mix(by,ty,w),wz=mix(bz,tz,w)+ar*.75;
  re(M,CLA[e],0,0,q*.12*w);kin(M,UA[e]);qm(W,UA[e]*4,W,CLA[e]*4,L,UA[e]*4);kin(M,FA[e]);qm(W,FA[e]*4,W,UA[e]*4,L,FA[e]*4);kin(M,HA[e]);qm(W,HA[e]*4,W,FA[e]*4,L,HA[e]*4);
  ik(M,UA[e],FA[e],HA[e],wx,wy,wz,q*.95,-.62,.10,w*.85);qm(W,HA[e]*4,W,FA[e]*4,L,HA[e]*4);palm(M,e,-q*.30,.62,-.62,-q*.92,-.05,-.25,w);M.op=w*.72;M.oe=e};

 /* ── 쓰기 ── */
 const wrt=(M,o,near,b)=>{const B=M.b,{L,hp,X,bq}=M;for(let i=0;i<N;i++){const k=i*4;B[i].quaternion.set(L[k],L[k+1],L[k+2],L[k+3])}for(let e=0;e<2;e++){const s=slotOf(o,e);if(s){const k=(N+e)*4;s.quaternion.set(L[k],L[k+1],L[k+2],L[k+3])}}
  if(near){const x=X[0],y=X[1],z=X[2];q0[0]=-bq[0];q0[1]=-bq[1];q0[2]=-bq[2];q0[3]=bq[3];qv(v0,0,q0,0,x,y,z);B[0].position.set(v0[0],v0[1],v0[2])}else if(b===undefined)B[0].position.set(hp[0],hp[1],hp[2]);else{q0[0]=-bq[0];q0[1]=-bq[1];q0[2]=-bq[2];q0[3]=bq[3];qv(v0,0,q0,0,X[0],X[1],X[2]);B[0].position.set(v0[0],v0[1],v0[2])}
  // 손가락: 저마다 다른 박자로 아주 조금
  M.fo=0;if(near){M.fo=1;const t=M.sw;for(const q of M.fi){const b_=q.b.quaternion,r=q.r;r[0]=b_.x;r[1]=b_.y;r[2]=b_.z;r[3]=b_.w;const a=(sin(t*(.7+.13*q.k)+q.k*1.3+q.e*2)+.7*sin(t*(1.31+.09*q.k)+q.k*.8))*(q.j===1?.034:.045)+(M.cf>0&&q.e===M.coe?M.cf*[0,.75,1.15,.75][q.j]:0);qr(q0,q.x*a,q.y*a,q.z*a);qm(q1,0,r,0,q0,0);if(M.op>0&&q.e===M.oe){const z=q.b.userData.q;q2[0]=z.x;q2[1]=z.y;q2[2]=z.z;q2[3]=z.w;nlerp(q1,0,q2,0,M.op)}b_.set(q1[0],q1[1],q1[2],q1[3])}}
  M.on=1};
 const undo=M=>{const B=M.b,r=M.raw,o=M.o;for(let i=0;i<N;i++){const k=i*4;B[i].quaternion.set(r[k],r[k+1],r[k+2],r[k+3])}for(let e=0;e<2;e++){const s=slotOf(o,e);if(s){const k=(N+e)*4;s.quaternion.set(r[k],r[k+1],r[k+2],r[k+3])}}B[0].position.set(M.rp[0],M.rp[1],M.rp[2]);if(M.fo)for(const q of M.fi)q.b.quaternion.set(q.r[0],q.r[1],q.r[2],q.r[3]);M.fo=0;M.on=0};

 /* ── 시선: 대부분은 앞이나 보는 사람을 보고, 가끔 잠깐 옆을 봤다가 돌아옴. 눈이 먼저, 고개가 뒤따름 ── */
 const GZ={hy:0,hp:0,hr:0},gaze=(M,o,dt,s,hit,near)=>{const g=M.ga;if(hit||s>.6){M.gM=0;M.gT=2.5+random()*3}else if((M.gT-=dt)<0){if(M.gM===0){M.gM=1;M.gT=.7+random()*.9;M.gy=(random()<.5?-1:1)*(.22+random()*.30);M.gp=-.03+random()*.08}else{M.gM=0;M.gT=6+random()*7}}
  if((M.sT=(M.sT||1)-dt)<0){M.sT=.5+random()*1.8;M.sy=(random()-.5)*.09;M.sq=(random()-.5)*.05}
  if(!isFinite(g[0]+g[1]+g[2]+g[3])||!isFinite(M.eye[0]+M.eye[1])){g.fill(0);M.eye.fill(0)}const vw=M.vw===.1?.12:M.vw?.4:o===P.m&&started?.30:1,y=M.gM?(M.gy||0)*vw:0,p=M.gM?(M.gp||0)*vw:0,dy_=isFinite(M.dy)?M.dy:0,sy_=(M.sy||0)*vw,sq_=(M.sq||0)*vw,ex_=isFinite(M.ey)?M.ey||0:0,ep_=isFinite(M.ep)?M.ep||0:0;spr(g,0,y*.62,M.gM?6.5:5,dt);spr(g,2,p*.6,6,dt);const e=M.eye;e[2]=y+sy_+ex_-g[0]+cl(dy_*.5,-.4,.4);e[3]=p+sq_+ep_-g[2];e[0]+=(cl(e[2],-.5,.5)-e[0])*min(1,dt*26);e[1]+=(cl(e[3],-.3,.3)-e[1])*min(1,dt*26);GZ.hy=g[0];GZ.hp=g[2];GZ.hr=g[0]*-.10+sin(M.sw*.43)*.012;
  if(o.dead){M.bk+=((M.xd>.7?1:0)-M.bk)*min(1,dt*7);M.bC=0;return GZ}
  // 깜빡임
  if(M.bC>0){M.bC-=dt;const t=.17-M.bC;M.bk=t<.055?sm(t/.055):t<.08?1:1-sm((t-.08)/.09);if(M.bC<=0){M.bk=0;if(M.bN>0){M.bN--;M.bT=.09}else M.bT=2+random()*4}}else if((M.bT-=dt)<0||hit==='hit'&&M.at<.03&&M.bT<9){M.bC=.17;if(random()<.16&&!M.bN)M.bN=1}
  return GZ};

 /* ── 얼굴: 눈꺼풀 뼈가 없으니 눈알 자리와 눈구멍 테두리에서 꼭짓점마다 움직일 거리를 구해 두고, 셰이더에서 그만큼 옮김.
    깜빡임·눈웃음·시선 값은 사람마다 따로 있는 뼈 자리 그림의 남는 칸에 실어 보냄 (재질을 함께 써도 섞이지 않음) ── */
 const FC_={skin:1,lash:1,brow:1,eye:1};
 {const m0=lkMat;lkMat=(kind,ap,f)=>{const r=m0(kind,ap,f);if(!FC_[kind]||r.userData.fk)return r;r.userData.fk=kind;const k0=r.customProgramCacheKey(),b0=r.onBeforeCompile;
   r.onBeforeCompile=function(q,g){b0.call(r,q,g);q.vertexShader='attribute vec3 mvB;'+(kind==='eye'?'':'attribute vec3 mvS;')+'\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_SKINNING\n{int n_=boneTextureSize-1;'+(kind==='eye'?'if(mvB.y!=0.){vec4 g_=texelFetch(boneTexture,ivec2(n_-1,n_),0);vec3 d=transformed-mvB;float c=cos(g_.x),s=sin(g_.x);d=vec3(d.x*c+d.z*s,d.y,d.z*c-d.x*s);c=cos(g_.y);s=sin(g_.y);d=vec3(d.x,d.y*c+d.z*s,d.z*c-d.y*s);transformed=mvB+d;}':'vec4 e_=texelFetch(boneTexture,ivec2(n_,n_),0);float b_=position.x>0.?e_.x:e_.y;transformed+=mvB*b_+mvS*e_.z;transformed+=normal*(min(1.,length(mvB)*90.)*.0011*sin(3.14159*clamp(b_,0.,1.)));')+'}\n#endif')};
   r.customProgramCacheKey=()=>k0+'|mv'+kind;return r};
  const a0=lkApply;lkApply=(o,ap,r)=>{if(r&&r[0])o.mvf=r[0];return a0(o,ap,r)};
  const g0=merge;merge=(o,key)=>{g0(o,key);if(o.opt.low||!o.lk0||!o.mg)return;try{faceFx(o)}catch(e){console.warn('표정',e)}}}
 const DG=180/PI,NB_=17,faceFx=o=>{const by={};for(const q of o.mg){const k=q.material.userData&&q.material.userData.fk;if(k)by[k]=q}if(!by.eye||!by.skin)return;
  o.mvsk=[...new Set([by.eye,by.skin,by.lash,by.brow].filter(Boolean).map(q=>q.skeleton))];const eg=by.eye.geometry,sg=by.skin.geometry;
  // 두 눈알의 가운데와 크기
  const ep=eg.attributes.position,E=[];for(const e of[0,1]){const b=[9,-9,9,-9,-9];for(let i=0;i<ep.count;i++){const x=ep.getX(i);if(x>0!==!e)continue;const y=ep.getY(i),z=ep.getZ(i);b[0]=min(b[0],x);b[1]=max(b[1],x);b[2]=min(b[2],y);b[3]=max(b[3],y);b[4]=max(b[4],z)}const R_=(b[1]-b[0])/2;E.push({x:(b[0]+b[1])/2,y:(b[2]+b[3])/2,z:b[4]-R_,R:R_})}
  if(!eg.attributes.mvB){const a=new Float32Array(ep.count*3);for(let i=0;i<ep.count;i++){const c=E[ep.getX(i)>0?0:1];a[i*3]=c.x;a[i*3+1]=c.y;a[i*3+2]=c.z}eg.setAttribute('mvB',new T.BufferAttribute(a,3))}
  if(sg.attributes.mvB&&(!by.lash||by.lash.geometry.attributes.mvB)&&(!by.brow||by.brow.geometry.attributes.mvB))return;
  // 얼굴 살갗이 합친 도형의 어디에 들어 있는지
  const hd=o.lk0.head.find(q=>(q.userData.mt0||q.userData.mt)==='skin'),hp=hd.geometry.attributes.position,sp=sg.attributes.position,n=hp.count;let of=-1;for(let i=0;i<=sp.count-n;i++)if(sp.getX(i)===M_.fround(hp.getX(0))&&sp.getY(i)===M_.fround(hp.getY(0))&&sp.getX(i+n-1)===M_.fround(hp.getX(n-1))&&sp.getZ(i+n-1)===M_.fround(hp.getZ(n-1))){of=i;break}if(of<0)return;
  const A=sp.array,um=E[0].R/.0151;
  // 눈구멍의 위아래 테두리: 옆으로 나눈 칸마다 살갗이 비어 있는 틈
  for(const[e,c]of E.entries()){const L=[];for(let i=of;i<of+n;i++){const dx=(A[i*3]-c.x)*(e?-1:1),dy=A[i*3+1]-c.y,dz=A[i*3+2]-c.z;if(dz<0||abs(dx)>c.R*1.4||abs(dy)>c.R*1.4)continue;const h=hypot(dx,dz),r=hypot(h,dy)/c.R;if(r<1.3&&r>.95)L.push([atan2(dx,dz)*DG,atan2(dy,h)*DG])}
   c.u=F6(NB_);c.l=F6(NB_);const ok=[];for(let b=0;b<NB_;b++){const a=(b-8)*9,q=L.filter(p=>abs(p[0]-a)<8).map(p=>p[1]).sort((x,y)=>x-y);let g=0,u=0,l=0;for(let i=1;i<q.length;i++){const w=q[i]-q[i-1],m=(q[i]+q[i-1])/2;if(m>-24&&m<24&&w>g){g=w;u=q[i];l=q[i-1]}}if(g>9){ok.push(b);c.u[b]=u;c.l[b]=l}}
   if(!ok.length)return;const f0=ok[0],f1=ok[ok.length-1];for(let b=0;b<NB_;b++)if(!ok.includes(b)){const p=b<f0?f0:b>f1?f1:ok.filter(k=>k<b).pop(),q=b<f0?f0:b>f1?f1:ok.find(k=>k>b),k=p===q?0:(b-p)/(q-p),s=b<f0?max(0,1-(f0-b)*.6):b>f1?max(0,1-(b-f1)*.6):1,u=mix(c.u[p],c.u[q],k),l=mix(c.l[p],c.l[q],k),m=(u+l)/2;c.u[b]=m+(u-m)*s;c.l[b]=m+(l-m)*s}
   for(const w of[c.u,c.l]){const t=w.slice();for(let b=0;b<NB_;b++)w[b]=(t[max(0,b-1)]+2*t[b]+t[min(NB_-1,b+1)])/4}}
  const at=(w,a)=>{const x=cl(a/9+8,0,NB_-1.001),i=x|0;return mix(w[i],w[i+1],x-i)};
  // 한 점이 눈을 감을 때(B)와 눈웃음 지을 때(S) 옮겨 갈 거리
  const lid=(x,y,z,B,S,j,rig)=>{const e=x>0?0:1,c=E[e],dx=(x-c.x)*(e?-1:1),dy=y-c.y,dz=z-c.z,h=hypot(dx,dz),r=hypot(h,dy)/c.R;if(r>2.6||dz<-.2*c.R)return;const a=atan2(dx,dz)*DG,el=atan2(dy,h)*DG,u=at(c.u,a),l=at(c.l,a),g=u-l,m=(u+l)/2,sd=sm((86-abs(a))/14)*sm((2.5-r)/(rig?.3:1));if(sd<=0||g<=0)return;let tb=0,ts=0;
   if(el>m){const w=rig||r<.95?1:1-sm((el-u-1)/36);tb=-g*.93*w;ts=-g*.17*w}else{const w=rig||r<.95?1:1-sm((l-1-el)/40);tb=g*.07*w;ts=g*.34*w}
   const put=(O,t)=>{t*=sd;if(abs(t)<.02)return;const q=(el+t)/DG,rr=(rig||r<.95?r:max(r,mix(r,1.045,min(1,abs(t)/12))))*c.R,ch=cos(q)*rr,k=h>1e-6?ch/h:0;O[j]+=dx*k*(e?-1:1)+c.x-x;O[j+1]+=sin(q)*rr+c.y-y;O[j+2]+=dz*k+c.z-z};put(B,tb);put(S,ts)};
  const mk=(g,rig,fn)=>{if(!g||g.attributes.mvB)return;const p=g.attributes.position.array,N_=p.length/3,B=new Float32Array(N_*3),S=new Float32Array(N_*3);fn(p,B,S,N_);g.setAttribute('mvB',new T.BufferAttribute(B,3));g.setAttribute('mvS',new T.BufferAttribute(S,3))};
  mk(by.lash&&by.lash.geometry,1,(p,B,S,m)=>{for(let i=0;i<m;i++)lid(p[i*3],p[i*3+1],p[i*3+2],B,S,i*3,1)});
  mk(by.brow&&by.brow.geometry,0,(p,B,S,m)=>{for(let i=0;i<m;i++){S[i*3+1]=.0008*um;B[i*3+1]=-.0006*um}});
  mk(sg,0,(p,B,S)=>{for(let i=of;i<of+n;i++)lid(p[i*3],p[i*3+1],p[i*3+2],B,S,i*3,0);
   // 입꼬리와 볼: 같은 꼭짓점 순서로 된 얼굴 변형 자료를 빌려 씀 (사진 얼굴도 순서가 같음)
   const f=o.mvf;if(!f||!f.p.skin)return;const K=1/lkS_(hd)[0],add=(k,w,fn)=>{const i=f.k.indexOf(k);if(i<0)return;const[s,d]=f.p.skin[i];if(d.length!==n*3)return;for(let v=0;v<n;v++){const x=d[v*3]*s*K,y=d[v*3+1]*s*K,z=d[v*3+2]*s*K;if(x||y||z)fn(S,(of+v)*3,x*w,y*w,z*w)}};
   add('mc+',.62,(S,j,x,y,z)=>{S[j]+=x;S[j+1]+=y;S[j+2]+=z});add('mw+',.42,(S,j,x,y,z)=>{S[j]+=x;S[j+1]+=y;S[j+2]+=z-abs(x)*.35});add('cheek+',1,(S,j,x,y,z)=>{const m=min(1,hypot(x,y,z)/(.0094*K));S[j+1]+=.0030*K*m;S[j+2]+=.0016*K*m})})};
 // 표정 값을 뼈 그림에 실음
 const faceUp=M=>{const l=M.o.mvsk;if(!l)return;const s=M.sm||0,k=1-.45*s,e=M.eye,q=M.o.f?.10:.05,dn=max(0,-e[1])*.9;for(let i=0;i<l.length;i++){const t=l[i].boneTexture,a=l[i].boneMatrices;if(!t||a.length<l[i].bones.length*16+8)continue;const n=a.length;if(!isFinite(M.bk+s+(M.wk||0)+e[0]+e[1])){M.bk=0;M.bC=0;M.sm=0;M.wk=0;e.fill(0);a[n-4]=a[n-3]=a[n-2]=a[n-8]=a[n-7]=a[n-6]=0;a[n-1]=a[n-5]=1;continue}a[n-4]=min(1,(M.bk+(M.wk>0?M.wk:0))*k+dn*(1-M.bk));a[n-3]=min(1,(M.bk+(M.wk<0?-M.wk:0))*k+dn*(1-M.bk));a[n-2]=s;a[n-1]=1;a[n-8]=e[0];a[n-7]=e[1];a[n-6]=0;a[n-5]=1}};

 // 다른 파일이 같은 계산을 쓰도록 내어 놓음
 MOVE.mk=o=>{const k=o.mvm,M=mkM(o);o.mvm=k;return M};MOVE.post=(M,o,dt)=>{M.t=now;M.cn++;post(M,o,0,0,o.g.rotation.y,0,dt)};MOVE.face=faceUp;
 MOVE.K={mkM,F6,qm,qcm,qmc,qv,qr,ql,q2v,mq,nlerp,spr,bob,fk,re,kin,ik,setW,palm,mix,sm,cl,wr,slotOf,PA,N,CLA,UA,FA,HA,TH,SH,FT,TO};
 /* ── 게임에 연결 ── */
 {const p0_=play;play=(o,k,fd,sp=1)=>{const M=o.mvm;if(!M||!M.go||!GAIT[k])return p0_(o,k,fd,sp);const old=o.cur,nw=!(o.wl&&o.wl[k]);const r=p0_(o,k,fd,sp<0?-M.ts:M.ts);if(nw){const G=gaitOf(o),a=o.act[k];if(G&&a){const n=G[k];let p=n.c[0];if(GAIT[old]&&o.act[old]){const g=G[old];p=(((o.act[old].lo.time/g.d)%1)-g.c[0]+n.c[0]+2)%1}else if(M.f)p=(n.w[M.f[1].st===2?1:0][0]+.02)%1;a.time=a.lo.time=p*n.d}}return r};
  const s0_=strike;strike=(o,...a)=>{if(o&&o.bones)o.mvn=(o.mvn||0)+1;return s0_(o,...a)}}
 let cnt=0,fr=-1,lim=MOVE.far;const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{const B=o&&o.bones;if(!MOVE.on||!B||!B.toeL||!B.shoulderL||o.opt.low||o.opt.mob||o.opt.raw){if(o&&o.mvm){if(o.mvm.on)undo(o.mvm);o.mvm.go=0}return c0(o,x,z,r,sp,dt)}
  let M=o.mvm;if(M&&M.on)undo(M);const cd=hypot(x-cam.position.x,z-cam.position.z),me=o===P.m||!started;if(fr!==now){fr=now;lim=cnt>7?max(5,lim*.96):min(MOVE.far,lim*1.02);MOVE.n=cnt;cnt=0}
  if(!me&&(cd>lim||o.cul)){if(M){M.go=0;M.t=-9}return c0(o,x,z,r,sp,dt)}cnt++;if(!M)M=mkM(o);else if(M.lk!==o.lk)bind(M);M.cd=cd;M.go=1;dt=max(dt||0,1e-4);sp=sp||0;
  const s=pre(M,o,x,z,r,sp,dt);const q=c0(o,x+M.fx,z+M.fz,M.yaw,s,dt);if(o===P.m)M.kb=P.cb;M.cn++;post(M,o,x,z,r,sp,dt);faceUp(M);return q};
}
