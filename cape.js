/* 망토: 뼈대 흔들기 대신 천 입자 시뮬레이션 (관성·중력·바람·몸 충돌) */
const CAPES=new Set(),cM=new T.Matrix4(),cA=V(),cB=V(),cC=V(),cN=V(),cF=V(),cQ=new T.Quaternion(),cHF=V(),cHP=V(),cHM=new T.Matrix4();
/* 천의 치수는 항상 '원점에 선 기본 자세'에서 잼. 게임 도중 갑옷을 갈아입어 새로 만들 때도 같은 크기가 나옴 */
const restOf=o=>{const l=[];o.g.traverse(q=>l.push([q,q.position.clone(),q.quaternion.clone(),q.scale.clone()]));return l},setPose=l=>{for(const[q,p,r,s]of l){q.position.copy(p);q.quaternion.copy(r);q.scale.copy(s)}};
function mkCape(o){const cur=restOf(o);if(o.rest)setPose(o.rest);o.g.position.set(0,0,0);o.g.quaternion.set(0,0,0,1);o.g.scale.set(1,1,1);o.g.updateMatrixWorld(true);const c=mkCape0(o);setPose(cur);o.g.updateMatrixWorld(true);return c}
function mkCape0(o){const src=o.parts.cape;let top=-9,mx=0;const pts=[];src.traverse(q=>{if(q.isSkinnedMesh&&q.userData.mt!=='gold'){const n=q.geometry.attributes.position.count;for(let i=0;i<n;i+=1){cA.fromBufferAttribute(q.geometry.attributes.position,i);q.boneTransform(i,cA);cA.applyMatrix4(q.matrixWorld);pts.push([cA.x,cA.y,cA.z]);top=Math.max(top,cA.y)}}});
 let zc=-9;for(const p of pts)mx=Math.max(mx,Math.abs(p[0]));for(const p of pts)if(p[1]>top-.03&&Math.abs(p[0])<.03)zc=Math.max(zc,p[2]);if(zc<-5)zc=-.16;const EG_=o.f?.017:.075;if(o.f)zc=-.067; // 여자는 실제 등과 어깨 겉면에 바로 얹음
 const k=mx/.506,NX=o.opt.low?7:11,NY=o.opt.low?9:15,N=NX*NY,H=top-.10,R=[];
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const v=j/(NY-1),x=(i/(NX-1)-.5)*2,w=.43*k*(.385+.6*Math.pow(v,.78));R.push(x*w*(1-.12*x*x*(1-v)),top-v*H*(1-.035*x*x)-.03*x*x*(1-v),zc-.015-.1*v+EG_*x*x*(1-v)+.052*Math.cos(x*11)*Math.pow(v,.7))}
 const c={o,NX,NY,N,R,k,H,top,p:new Float32Array(N*3),q:new Float32Array(N*3),n:new Float32Array(N*3),ac:0,ok:0,cs:[]};
 const L=(a,b,s)=>c.cs.push([a,b,Math.hypot(R[a*3]-R[b*3],R[a*3+1]-R[b*3+1],R[a*3+2]-R[b*3+2]),s]);
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*NX+i;if(i<NX-1)L(a,a+1,.9);if(j<NY-1)L(a,a+NX,1);if(i<NX-1&&j<NY-1){L(a,a+NX+1,.35);L(a+1,a+NX,.35)}if(i<NX-2)L(a,a+2,.22);if(j<NY-2)L(a,a+NX*2,.5);if(j<NY-4)L(a,a+NX*4,.22);if(i<NX-3)L(a,a+3,.1)}
 const B=o.bones,sp=B['spine003'],hp=B.hips;c.sp=sp;c.inv=new T.Matrix4().copy(sp.matrixWorld).invert();c.hpB=hp;c.hInv=new T.Matrix4().copy(hp.matrixWorld).invert();c.root=R.slice(0,NX*3);
 // 몸 충돌 캡슐: 반지름은 쉬는 자세의 망토 안쪽에 맞춤
 const P0=b=>V().setFromMatrixPosition(b.matrixWorld),seg=(a,b,r,t0,t1)=>{if(a&&b)c.cap.push({a,b,r,A:V(),B:V()})};c.cap=[];const s0=P0(sp),h0=P0(hp);let rT=9;for(let i=0;i<N;i++){if(R[i*3+1]<h0.y||Math.abs(R[i*3])>.1)continue;rT=Math.min(rT,Math.abs(R[i*3+2]-s0.z))}c.rT=clamp(rT-.012,.09,.24);
 seg(hp,sp,c.rT);seg(sp,B.head,Math.min(c.rT,.12*k+.02));for(const s of'LR'){seg(B['thigh'+s],B['shin'+s],.135*k);seg(B['shin'+s],B['foot'+s],.095*k);seg(B['upper_arm'+s],B['forearm'+s],.07*k);seg(B['forearm'+s],B['hand'+s],.055*k)}
 // 화면용 표면: 두 배로 촘촘하게 보간, 테두리는 금단
 const X=(NX-1)*2+1,Y=(NY-1)*2+1,g=new T.BufferGeometry(),uv=[],a=[],b=[];c.X=X;c.Y=Y;for(let j=0;j<Y;j++)for(let i=0;i<X;i++)uv.push(i/(X-1)*1.4,j/(Y-1)*2);
 const tj=Math.max(1,Math.round((Y-1)/26)),ti=1;for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const e=j*X+i;(i<ti||i>=X-1-ti||j>=Y-1-tj?b:a).push(e,e+X,e+1,e+1,e+X,e+X+1)}
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(X*Y*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(X*Y*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(new Float32Array(X*Y*3).fill(1),3));g.setIndex([...a,...b]);g.addGroup(0,a.length,0);g.addGroup(a.length,b.length,1);
 c.g=g;typeof ckGeo==='function'&&ckGeo(c,g);const m=c.m=new T.Mesh(g);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=!o.opt.low;m.updateMatrixWorld=function(){this.matrixWorld.identity()};o.g.add(m);return c}
function capeOn(o,on,n,rar,mob){if(on&&!o.cloth)o.cloth=mkCape(o);const c=o.cloth;if(!c)return;c.m.visible=!!on;if(on){c.m.material=[mat('cape',n,o.f,rar,mob),mat('gold',n,o.f,rar,mob)];CAPES.add(c)}else CAPES.delete(c)}
// 긴 치마 바깥선: 골반에서 내려온 높이와 옆자리마다 치마가 뒤로 부푼 거리
function capeHv(c,px,py,pz,S,l2){const H=cHF,D=Math.min((cHP.y+.06*S-py)/S,.95);if(D<=0)return l2;const X=((px-cHP.x)*H.z-(pz-cHP.z)*H.x)/S,R_=.185+c.hv*D,w=clamp(X/.22+.5,0,1),a=c.hvR+(c.hvL-c.hvR)*w,y=R_*R_-X*X;return y>0?Math.min(l2,(.02-Math.sqrt(y)+Math.sin(a)*D)*S):l2}
function capeStep(c,h,s,g0,wx,wz,t){const{p,q,n,N,NX,NY,cs,cap}=c,G=17*Math.max(1,s*.75)*h*h,S=s*c.S0;
 // 바람을 면의 방향대로 받아 부풀고, 뒤로 끌림
 for(let i=NX;i<N;i++){const e=i*3;let vx=(p[e]-q[e])*c.hr,vy=(p[e+1]-q[e+1])*c.hr,vz=(p[e+2]-q[e+2])*c.hr;const m=Math.hypot(vx,vy,vz),mx=5.2*s*h;if(m>mx){const k=mx/m;vx*=k;vy*=k;vz*=k}
  const j=i/NX|0,v=j/(NY-1),ph=t*2.3+p[e]*1.1+p[e+2]*.9-v*3.2,gu=.55+.45*Math.sin(t*.7+p[e]*.05),tw=(Math.sin(ph)*.7+Math.sin(ph*2.7+(i%NX)*.9)*.45)*(.38+.13*Math.min(6,c.v))*gu,ax=wx+wz*.12*tw+tw*n[e]-vx/h/s,ay=.25*tw-vy/h/s,az=wz-wx*.12*tw+tw*n[e+2]-vz/h/s,d=ax*n[e]+ay*n[e+1]+az*n[e+2],k=(1.5+.08*Math.abs(d))*h*h*s*Math.min(1,Math.abs(d)/1.5+.35)*Math.sign(d)*Math.min(Math.abs(d),8);
  q[e]=p[e];q[e+1]=p[e+1];q[e+2]=p[e+2];p[e]+=vx*c.dp+n[e]*k+ax*.3*h*h*s;p[e+1]+=vy*c.dp+n[e+1]*k-G;p[e+2]+=vz*c.dp+n[e+2]*k+az*.3*h*h*s}
 const F=cF;for(let it=0;it<c.it;it++){for(let u=0;u<cs.length;u++){const[a,b,l,st]=cs[u],A=a*3,B=b*3,dx=p[B]-p[A],dy=p[B+1]-p[A+1],dz=p[B+2]-p[A+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-9,wa=a<NX?0:1,wb=b<NX?0:1,w=wa+wb;if(!w)continue;const f=(d-l*S)/d*st/w;p[A]+=dx*f*wa;p[A+1]+=dy*f*wa;p[A+2]+=dz*f*wa;p[B]-=dx*f*wb;p[B+1]-=dy*f*wb;p[B+2]-=dz*f*wb}
  if(it<c.it-2&&it%2)continue;
  for(let i=NX;i<N;i++){const e=i*3,r0=(i%NX)*3,j=i/NX|0,v=j/(NY-1),L=v*c.H*1.05*S,dx=p[e]-p[r0],dy=p[e+1]-p[r0+1],dz=p[e+2]-p[r0+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>L){const f=L/d;p[e]=p[r0]+dx*f;p[e+1]=p[r0+1]+dy*f;p[e+2]=p[r0+2]+dz*f}
   if(!c.dead){const top=p[r0+1]-v*c.H*S*(.50-.10*Math.min(1,c.sw||0)),o=p[e+1]-top;if(o>0)p[e+1]-=o*.35}
   // 앞으로 감기지 않게 등 뒤 평면에서 막음
   const lim=(v<.55?-.55*c.rT:-.55*c.rT+(v-.55)*.12)*S,fd=(p[e]-cA.x)*F.x+(p[e+2]-cA.z)*F.z;if(!c.dead&&fd>lim){p[e]-=F.x*(fd-lim);p[e+2]-=F.z*(fd-lim)}
   // 몸을 돌리거나 숙여도 다리 앞으로 넘어오지 않게 골반 뒤에서 한 번 더 막음. 닿으면 앞으로 가던 힘도 거둠
   // 긴 치마를 입으면 부푼 치맛자락 바깥까지 물러남 (뒤로 뻗은 다리만큼 더)
   if(!c.dead&&v>.34){const H=cHF;let l2=(-.05-.05*Math.min(1,(v-.34)*3))*S;if(c.hv)l2=capeHv(c,p[e],p[e+1],p[e+2],S,l2);const f2=(p[e]-cHP.x)*H.x+(p[e+2]-cHP.z)*H.z;if(f2>l2){const u=f2-l2,w=(p[e]-q[e])*H.x+(p[e+2]-q[e+2])*H.z;p[e]-=H.x*u;p[e+2]-=H.z*u;if(w>0){q[e]+=H.x*(w-u);q[e+2]+=H.z*(w-u)}else{q[e]-=H.x*u;q[e+2]-=H.z*u}}}
   for(let u=0;u<cap.length;u++){const K=cap[u],a=K.A,bx=K.B.x-a.x,by=K.B.y-a.y,bz=K.B.z-a.z,X=p[e]-a.x,Y=p[e+1]-a.y,Z=p[e+2]-a.z,tt=clamp((X*bx+Y*by+Z*bz)/(bx*bx+by*by+bz*bz+1e-9),0,1),ox=X-bx*tt,oy=Y-by*tt,oz=Z-bz*tt,dd=ox*ox+oy*oy+oz*oz,r=K.r*S;if(K.bk&&!c.dead){const oF=ox*F.x+oz*F.z,p2=dd-oF*oF;if(p2<r*r){const s=oF+Math.sqrt(r*r-p2);if(s>0&&oF<.42*S){p[e]-=F.x*s;p[e+2]-=F.z*s;q[e]-=F.x*s*.8;q[e+2]-=F.z*s*.8}}}else if(dd<r*r){const D=Math.sqrt(dd)+1e-6,f=(r-D)/D;p[e]+=ox*f;p[e+1]+=oy*f;p[e+2]+=oz*f;q[e]+=(p[e]-q[e])*.25;q[e+2]+=(p[e+2]-q[e+2])*.25}}
   if(p[e+1]<g0){p[e+1]=g0;q[e]+=(p[e]-q[e])*.5;q[e+2]+=(p[e+2]-q[e+2])*.5}}}}
function capeNorm(p,n,X,Y){for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const e=(j*X+i)*3,l=(j*X+Math.max(0,i-1))*3,r=(j*X+Math.min(X-1,i+1))*3,u=(Math.max(0,j-1)*X+i)*3,d=(Math.min(Y-1,j+1)*X+i)*3,ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[d]-p[u],by=p[d+1]-p[u+1],bz=p[d+2]-p[u+2],x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax,m=Math.hypot(x,y,z)+1e-9;n[e]=x/m;n[e+1]=y/m;n[e+2]=z/m}}
function capeRun(c,dt,t){const o=c.o;if(c.fl===undefined&&(!o.g.visible||!o.g.parent))return;const s=o.g.scale.x,{p,q,NX,N,R}=c;c.S0=1;c.hv=o.hvl&&o.apn&&o.apn.abL?.135:0;if(c.hv){c.hvL=Math.min(0,o.apn.abL.a);c.hvR=Math.min(0,o.apn.abR.a)}c.dead=o.dead;c.it=o.opt.low||c.fl===undefined&&o!==P.m&&Math.hypot(o.g.position.x-cam.position.x,o.g.position.z-cam.position.z)>11?5:9;o.g.updateMatrixWorld(true);cM.multiplyMatrices(c.sp.matrixWorld,c.inv);
 const gx=o.g.position.x,gz=o.g.position.z,ry=o.g.rotation.y,far=c.fl===undefined&&Math.hypot(gx-cam.position.x,gz-cam.position.z)>32;cF.set(0,0,1).transformDirection(cM);cF.y=0;cF.normalize();cHP.setFromMatrixPosition(c.hpB.matrixWorld);cHF.set(0,0,1).transformDirection(cHM.multiplyMatrices(c.hpB.matrixWorld,c.hInv));cHF.y=0;cHF.normalize();
 if(!c.ok||Math.hypot(gx-c.x,gz-c.z)>6||far){for(let i=0;i<N;i++){cC.set(R[i*3],R[i*3+1],R[i*3+2]).applyMatrix4(far||!c.ok?cM:cM);p.set([cC.x,cC.y,cC.z],i*3)}q.set(p);c.x=gx;c.z=gz;c.ry=ry;c.vx=c.vz=c.v=0;c.ok=1;capeNorm(p,c.n,NX,c.NY)}
 // 순간 회전과 돌진은 대부분 따라 돌리고 나머지만 관성으로 남김
 let da=Math.atan2(Math.sin(ry-c.ry),Math.cos(ry-c.ry));c.sw=Math.max(0,(c.sw||0)-dt*2.2,Math.min(1,Math.abs(da)/Math.max(dt,.008)/14));const keep=clamp(da*.3,-.05,.05),rot=da-keep,dx=gx-c.x,dz=gz-c.z,dl=Math.hypot(dx,dz),mv=Math.min(dl*.52,3.7*Math.max(dt,.004)*s),ex=dl>0?(dl-mv)/dl:0,cs=Math.cos(rot),sn=Math.sin(rot);
 for(const a of[p,q])for(let i=0;i<N;i++){const e=i*3,X=a[e]-c.x,Z=a[e+2]-c.z;a[e]=c.x+X*cs+Z*sn+dx*ex;a[e+2]=c.z-X*sn+Z*cs+dz*ex}
 c.x=gx;c.z=gz;c.ry=ry;if(dt>0){const k=Math.min(1,dt*8);c.vx+=(dx*(1-ex)/dt-c.vx)*k;c.vz+=(dz*(1-ex)/dt-c.vz)*k;c.v=Math.hypot(c.vx,c.vz)/s}
 for(const K of c.cap){K.A.setFromMatrixPosition(K.a.matrixWorld);K.B.setFromMatrixPosition(K.b.matrixWorld)}cA.setFromMatrixPosition(c.sp.matrixWorld);
 // 어깨 고정점은 단계별로 나눠 옮겨 떨림을 없앰
 const nx=c.nx||(c.nx=new Float32Array(NX*3)),ox=c.ox||(c.ox=new Float32Array(NX*3));for(let i=0;i<NX;i++){cC.set(R[i*3],R[i*3+1],R[i*3+2]).applyMatrix4(cM);nx[i*3]=cC.x;nx[i*3+1]=cC.y;nx[i*3+2]=cC.z}ox.set(p.subarray(0,NX*3));
 /* 한 화면에 셈하는 횟수에 한도(c.mx)를 둠. 전에는 느려질수록 더 여러 번 셈해 더 느려졌음. 쉬는 차례(c.sk)에는 몸만 따라가고 밀린 시간은 다음에 */const T1=Math.min(dt+(c.debt||0),.066),st=c.sk?0:T1>1e-5?Math.min(c.mx||9,Math.max(1,Math.ceil(T1/.0125))):0,h=st?T1/st:.0125;c.debt=c.sk?T1:0;c.hr=clamp(h/(c.hp||h),.25,3);if(st)c.hp=h;c.dp=Math.exp(-h*2.6);const g0=c.fl!==undefined?c.fl+.03:hgt(gx,gz)+.03,wx=Math.sin(t*.13)*.9+.7,wz=Math.cos(t*.17)*.8;if(!far)for(let k=1;k<=st;k++){for(let i=0;i<NX*3;i++){p[i]=ox[i]+(nx[i]-ox[i])*k/st;q[i]=p[i]}capeStep(c,h,s,g0,wx,wz,t+k*h);c.hr=1;capeNorm(p,c.n,NX,c.NY)}if(!st)for(let i=0;i<NX*3;i++)p[i]=nx[i];
 // 부드러운 보간
 const A=c.g.attributes.position.array,X=c.X,Y=c.Y,NY=c.NY,at=(i,j)=>(clamp(j,0,NY-1)*NX+clamp(i,0,NX-1))*3;for(let j=0;j<Y;j+=2)for(let i=0;i<X;i++){const e=(j*X+i)*3,J=j/2,I=i>>1;for(let d=0;d<3;d++)A[e+d]=i&1?(9*(p[at(I,J)+d]+p[at(I+1,J)+d])-(I?p[at(I-1,J)+d]:2*p[at(0,J)+d]-p[at(1,J)+d])-(I<NX-2?p[at(I+2,J)+d]:2*p[at(NX-1,J)+d]-p[at(NX-2,J)+d]))/16:p[at(I,J)+d]}
 for(let j=1;j<Y;j+=2)for(let i=0;i<X;i++){const e=(j*X+i)*3,u=X*3,a=e-u,b=e+u,z=j>1?a-2*u:-1,w=j<Y-2?b+2*u:-1;for(let d=0;d<3;d++)A[e+d]=(9*(A[a+d]+A[b+d])-(z<0?2*A[a+d]-A[b+d]:A[z+d])-(w<0?2*A[b+d]-A[a+d]:A[w+d]))/16}
 capeNorm(A,c.g.attributes.normal.array,X,Y);c.xt&&ckRun(c);c.g.attributes.position.needsUpdate=c.g.attributes.normal.needsUpdate=true}
/* 망토 차례: 내 것은 늘 제대로, 남의 것은 가까운 순서로 셈을 줄임(셋째까지 두 번, 다섯째까지 한 번, 그 뒤는 두세 화면에 한 번) */
let cTn=0;const cTl=[];function capesTick(dt,t){if(typeof bgRun!=='undefined'&&bgRun)return;cTn++;cTl.length=0;for(const c of CAPES){const g=c.o.g;if(!g.parent){if(c.o!==P.m&&(c.off=(c.off||0)+dt)>(c.ok?20:90)){CAPES.delete(c);c.g.dispose()}continue}c.off=0;if(c.o===P.m){c.mx=3;c.sk=0;capeRun(c,dt,t);continue}if(!g.visible)continue;c.cd=Math.hypot(g.position.x-cam.position.x,g.position.z-cam.position.z);cTl.push(c)}
 if(cTl.length>3)cTl.sort((a,b)=>a.cd-b.cd);for(let i=0;i<cTl.length;i++){const c=cTl[i];c.mx=i<3?2:1;c.sk=c.ok&&i>=5&&(cTn+i)%(i<12?2:3)?1:0;capeRun(c,dt,t)}}
