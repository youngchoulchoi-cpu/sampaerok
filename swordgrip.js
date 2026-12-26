/* 칼 쥔 손: 칼은 주먹이 쥔 쪽(엄지 쪽)으로만 뻗음. 모자라는 만큼은 팔뚝을 비틀고 손목을 꺾어 맞추고, 그래도 안 되면 칼이 손을 따라감.
   동작 계산(move.js·fight.js·pose.js·stance.js)이 모두 끝난 뒤에 덧입히고, 다음 계산 전에 되돌려 서로 섞이지 않게 함 */
const SWG={on:1,lim:.30,bend:.80,tw:1.25,
 // 달릴 때 팔이 뻗는 쪽(앞, 바깥, 위, 걸음 따라 흔들림, 팔 펴기)과 무기가 뻗는 쪽(앞, 바깥, 위). 0 칼 · 1 활 · 2 지팡이
 arm:[[-.62,.40,-.66,.34,.93],[-.50,.42,-.72,.30,.92],[-.42,.44,-.74,.30,.90]],dir:[[-.86,.34,.16],[-.70,.34,.58],[-.72,.36,.52]]};
{const A=V(),D=V(),F=V(),Y=V(),X=V(),a_=V(),d_=V(),S0=V(),E0_=V(),H0=V(),T0=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),cl=clamp,sm=(x,a,b)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const back=o=>{const l=o.swg;if(!l)return;for(const e of l)if(e.n){for(const[b,w,s]of e.n)if(b.quaternion.equals(w))b.quaternion.copy(s);e.n=null}};
 // 세상 기준 회전을 뼈에 얹음
 const add=(b,q)=>{b.getWorldQuaternion(q1);b.parent.getWorldQuaternion(q3);b.quaternion.copy(q3.invert().multiply(q).multiply(q1));b.updateWorldMatrix(false,false)};
 const nat=(sl,h)=>A.set(0,1,0).applyQuaternion(sl.userData.q).applyQuaternion(h.getWorldQuaternion(q1)).normalize();
 const one=(o,sl,k,dt,rn)=>{const h=sl.parent,B=o.bones,R=h===B.handR,f=R?B.forearmR:B.forearmL;if(!f||h!==(R?B.handR:B.handL)||!sl.children.length)return;const u=sl.userData;if(!u.q)u.q=sl.quaternion.clone();
  // 역수: 칼날이 새끼손가락 쪽으로 나감. 고쳐 쥐는 동안은 손안에서 자유롭게 돎
  const rv=k&&u.rv||0,sg=rv>.5?-1:1,LM=SWG.lim+Math.PI*(1-Math.abs(2*rv-1));
  const l=o.swg||(o.swg=[{},{}]),e=l[k];f.updateWorldMatrix(true,false);h.updateWorldMatrix(false,false);const sv=[[f,f.quaternion.clone()],[h,h.quaternion.clone()],[sl,sl.quaternion.clone()]];let low_=0;
  if(rn>.02){ // 달리는 팔: 팔을 뒤로 뻗어 무기를 등 뒤로 끌고 감. 원래 팔의 앞뒤 흔들림은 조금만 남겨 걸음과 맞춤
   const ua=R?B.upper_armR:B.upper_armL,ry=o.g.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry),sd=R?-1:1,ox=fz*sd,oz=-fx*sd,c=WPK(o);sv.unshift([ua,ua.quaternion.clone()]);
   sl.getWorldQuaternion(q2);const w0_=q2.clone();S0.setFromMatrixPosition(ua.matrixWorld);E0_.setFromMatrixPosition(f.matrixWorld);H0.setFromMatrixPosition(h.matrixWorld);const l1=S0.distanceTo(E0_),l2=E0_.distanceTo(H0),L=l1+l2,h0=cl(((H0.x-S0.x)*fx+(H0.z-S0.z)*fz)/L,-.6,.7),A_=SWG.arm[c===0?0:c];
   const cg=o.chg||0,fw=(A_[0]-.55*cg)+A_[3]*h0*(1-.45*cg),sx_=A_[1]*(1+.35*cg);T0.set(fx*fw+ox*sx_,A_[2]+.34*cg,fz*fw+oz*sx_).normalize().multiplyScalar(L*A_[4]).add(S0);T0.lerpVectors(H0,T0,rn);
   // 두 마디 관절: 팔꿈치는 뒤쪽 바깥으로
   X.subVectors(T0,S0);const d=Math.min(X.length(),L*.995);X.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),hh=Math.sqrt(Math.max(0,l1*l1-x*x));Y.set(-fx*.9+ox*.55,.15,-fz*.9+oz*.55);Y.addScaledVector(X,-Y.dot(X)).normalize();const el=S0.clone().addScaledVector(X,x).addScaledVector(Y,hh);
   a_.subVectors(E0_,S0).normalize();d_.subVectors(el,S0).normalize();add(ua,q2.setFromUnitVectors(a_,d_));f.updateWorldMatrix(false,false);h.updateWorldMatrix(false,false);E0_.setFromMatrixPosition(f.matrixWorld);H0.setFromMatrixPosition(h.matrixWorld);a_.subVectors(H0,E0_).normalize();d_.subVectors(T0,E0_).normalize();add(f,q2.setFromUnitVectors(a_,d_));h.updateWorldMatrix(false,false);
   // 무기 방향: 뒤로, 살짝 위와 바깥으로
   const W_=SWG.dir[c];Y.set(fx*W_[0]+ox*W_[1],W_[2]+rv*.12,fz*W_[0]+oz*W_[1]).normalize();a_.set(0,1,0).applyQuaternion(w0_);const dq=q2.setFromUnitVectors(a_,Y).clone();q3.identity().slerp(dq,rn).multiply(w0_);const wq_=q3.clone();h.getWorldQuaternion(q3);sl.quaternion.copy(q3.invert().multiply(wq_));sl.updateWorldMatrix(false,false);low_=1}
  D.set(0,1,0).applyQuaternion(sl.getWorldQuaternion(q1)).normalize();nat(sl,h).multiplyScalar(sg);const a0=Math.acos(cl(A.dot(D),-1,1));
  F.setFromMatrixPosition(h.matrixWorld).sub(X.setFromMatrixPosition(f.matrixWorld)).normalize();
  // 팔뚝 비틀기: 엄지가 칼 갈 쪽을 보게
  a_.copy(A).addScaledVector(F,-A.dot(F));d_.copy(D).addScaledVector(F,-D.dot(F));const la=a_.length(),ld=d_.length();let ph=0;if(la>.05&&ld>.05){a_.divideScalar(la);d_.divideScalar(ld);ph=Math.atan2(X.crossVectors(a_,d_).dot(F),a_.dot(d_));if(rn>.5){if(Math.abs(ph)>2.2&&e.s)ph=Math.abs(ph)*e.s+(e.s*ph<0?e.s*2*(Math.PI-Math.abs(ph)):0);else e.s=Math.sign(ph)||1}else e.s=0;ph*=sm(ld,.12,.45)*sm(la,.15,.45)*(rn>.5?1:1-sm(Math.abs(ph),2.3,3.05))}
  {const m=rv>.5?.8:SWG.tw+rn*1.75;ph=cl(ph,-m,m)*sm(a0,SWG.lim*.6,SWG.lim*1.8)}e.t=e.t===undefined||!(dt<.2)?ph:e.t+(ph-e.t)*Math.min(1,dt*16);
  if(a0<SWG.lim&&Math.abs(e.t)<.01&&!low_)return;
  sl.getWorldQuaternion(q2);const wq=q2.clone();
  if(Math.abs(e.t)>.001){add(f,q2.setFromAxisAngle(F,e.t*.5));h.updateWorldMatrix(false,false);add(h,q2.setFromAxisAngle(F,e.t*.5))}
  // 손목: 이미 꺾인 만큼을 빼고 남은 만큼만
  nat(sl,h).multiplyScalar(sg);let a=Math.acos(cl(A.dot(D),-1,1));if(a>SWG.lim*.8){X.crossVectors(A,D);if(X.lengthSq()>1e-6){X.normalize();const w=a-SWG.lim*.8;let g=w;Y.set(0,1,0).applyQuaternion(h.getWorldQuaternion(q1));const b0=Math.acos(cl(Y.dot(F),-1,1)),mx=Math.max(SWG.bend,b0);for(let i=0;i<6;i++){d_.copy(Y).applyAxisAngle(X,g);if(Math.acos(cl(d_.dot(F),-1,1))<=mx)break;g*=.72}if(g>.002)add(h,q2.setFromAxisAngle(X,g))}}
  // 칼: 손이 쥔 쪽에서 lim 넘게 벗어나지 않음
  nat(sl,h).multiplyScalar(sg);a=Math.acos(cl(A.dot(D),-1,1));X.crossVectors(D,A);if(X.lengthSq()<1e-6)X.copy(F);X.normalize();const z=Math.max(0,a-LM);q2.setFromAxisAngle(X,z).multiply(wq);h.getWorldQuaternion(q3);sl.quaternion.copy(q3.invert().multiply(q2));sl.updateWorldMatrix(false,true);
  e.n=sv.map(([b,s])=>[b,b.quaternion.clone(),s])};
 /* 달릴 때 상체: 허리부터 앞으로 숙이고 고개는 들어 앞을 봄 */
 const LN=['spine001','spine002','neck'],lean=(o,z)=>{const B=o.bones,ry=o.g.rotation.y,X_=X.set(Math.cos(ry),0,-Math.sin(ry)),l=o.swg||(o.swg=[{},{}]),e=l[2]||(l[2]={}),sv=[];o.g.updateMatrixWorld(true);LN.forEach((n,i)=>{const b=B[n];if(!b)return;const s=b.quaternion.clone();b.updateWorldMatrix(true,false);add(b,q2.setFromAxisAngle(X_,([.17,.10,-.20][i]+[.24,.15,-.34][i]*(o.chg||0))*z));sv.push([b,s])});o.g.updateMatrixWorld(true);e.n=sv.map(([b,s])=>[b,b.quaternion.clone(),s])};
 SWG.back=back;SWG.run=(o,dt,sp=0)=>{if(!SWG.on||!o||!o.bones||o.opt.low||o.opt.mob||o.opt.raw||o.hs||o.dead||!o.slot)return;const c=WPK(o),du=o.opt.job===3&&o.slot2;const rn=clamp((sp-2.2)/1.6,0,1)*(o.hit||o.lock>0||o.bow>0||(o.bk||0)>.05||o.rl>0||o.mv||o===P.m&&(P.mt||P.rl>0)?0:1),z=o.swr=(o.swr||0)+(rn-(o.swr||0))*Math.min(1,(dt||.016)*(rn?9:14));
  // 땅을 박차고 나가는 순간: 뒤로 튀는 흙먼지
  if(o===P.m){if(rn>.9&&!o.swd&&dt>0){o.swd=1;const ry=o.g.rotation.y,s=Math.sin(ry),k=Math.cos(ry),y=hgt(P.x,P.z);for(let i=0;i<7*Q;i++)puff(P.x-s*.3+rnd(-.25,.25),y+.08,P.z-k*.3+rnd(-.25,.25),-s*rnd(1,2.6)+rnd(-.5,.5),rnd(.3,1),-k*rnd(1,2.6)+rnd(-.5,.5),rnd(.35,.7),rnd(.45,.8),0x9a8a70)}else if(rn<.05)o.swd=0}
  if(c&&z<.02)return;if(z>.02)lean(o,z);one(o,o.slot,0,dt,z);if(du)one(o,o.slot2,1,dt,z)};
 const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{if(o&&o.swg)back(o);const q=c0(o,x,z,r,sp,dt);if(o&&o.slot&&(o===P.m||Math.hypot(x-cam.position.x,z-cam.position.z)<22))SWG.run(o,dt||0,sp||0);return q};
 // 캐릭터 창은 자세를 저장했다가 되돌림: 덧입힌 것을 먼저 벗겨야 손목 꺾임이 겹겹이 쌓이지 않음
 if(typeof stand==='function'){const s0=stand;stand=m=>{if(m&&m.swg)back(m);const q=s0(m);return()=>{if(m&&m.swg)back(m);q&&q()}}}
 const w0=globalThis.wpShow;if(w0)globalThis.wpShow=(o,r)=>{back(o);const u=w0(o,r);const z=o.swr;o.swr=0;SWG.run(o,9);o.swr=z;return()=>{back(o);u()}}}
