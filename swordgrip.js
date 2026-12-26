/* 칼 쥔 손: 칼은 주먹이 쥔 쪽(엄지 쪽)으로만 뻗음. 모자라는 만큼은 팔뚝을 비틀고 손목을 꺾어 맞추고, 그래도 안 되면 칼이 손을 따라감.
   동작 계산(move.js·fight.js·pose.js·stance.js)이 모두 끝난 뒤에 덧입히고, 다음 계산 전에 되돌려 서로 섞이지 않게 함 */
const SWG={on:1,lim:.30,bend:.80,tw:1.25};
{const A=V(),D=V(),F=V(),Y=V(),X=V(),a_=V(),d_=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),cl=clamp,sm=(x,a,b)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const back=o=>{const l=o.swg;if(!l)return;for(const e of l)if(e.n){for(const[b,w,s]of e.n)if(b.quaternion.equals(w))b.quaternion.copy(s);e.n=null}};
 // 세상 기준 회전을 뼈에 얹음
 const add=(b,q)=>{b.getWorldQuaternion(q1);b.parent.getWorldQuaternion(q3);b.quaternion.copy(q3.invert().multiply(q).multiply(q1));b.updateWorldMatrix(false,false)};
 const nat=(sl,h)=>A.set(0,1,0).applyQuaternion(sl.userData.q).applyQuaternion(h.getWorldQuaternion(q1)).normalize();
 const one=(o,sl,k,dt,rn)=>{const h=sl.parent,B=o.bones,R=h===B.handR,f=R?B.forearmR:B.forearmL;if(!f||h!==(R?B.handR:B.handL)||!sl.children.length)return;const u=sl.userData;if(!u.q)u.q=sl.quaternion.clone();
  const l=o.swg||(o.swg=[{},{}]),e=l[k];f.updateWorldMatrix(true,false);h.updateWorldMatrix(false,false);const sv=[[f,f.quaternion.clone()],[h,h.quaternion.clone()],[sl,sl.quaternion.clone()]];let low_=0;
  if(rn>.02){ // 달리는 팔: 팔뚝이 수평보다 위로 들리지 않고 몸 바깥쪽을 향하게. 칼은 세상 방향을 지킴
   sl.getWorldQuaternion(q2);const w=q2.clone(),ry=o.g.rotation.y,ox=Math.cos(ry)*(R?-1:1),oz=-Math.sin(ry)*(R?-1:1);F.setFromMatrixPosition(h.matrixWorld).sub(X.setFromMatrixPosition(f.matrixWorld)).normalize();Y.copy(F);const up=Y.y+.12;if(up>0)Y.y-=up*.92;const s=Y.x*ox+Y.z*oz;if(s<.30){Y.x+=ox*(.30-s);Y.z+=oz*(.30-s)}Y.normalize();if(Y.dot(F)<.9995){q3.identity().slerp(q2.setFromUnitVectors(F,Y),rn);const d=q3.clone();add(f,d);h.updateWorldMatrix(false,false);h.getWorldQuaternion(q3);sl.quaternion.copy(q3.invert().multiply(w));sl.updateWorldMatrix(false,false);low_=1}}
  D.set(0,1,0).applyQuaternion(sl.getWorldQuaternion(q1)).normalize();nat(sl,h);const a0=Math.acos(cl(A.dot(D),-1,1));
  F.setFromMatrixPosition(h.matrixWorld).sub(X.setFromMatrixPosition(f.matrixWorld)).normalize();
  // 팔뚝 비틀기: 엄지가 칼 갈 쪽을 보게
  a_.copy(A).addScaledVector(F,-A.dot(F));d_.copy(D).addScaledVector(F,-D.dot(F));const la=a_.length(),ld=d_.length();let ph=0;if(la>.05&&ld>.05){a_.divideScalar(la);d_.divideScalar(ld);ph=Math.atan2(X.crossVectors(a_,d_).dot(F),a_.dot(d_));ph*=sm(ld,.12,.45)*sm(la,.15,.45)*(1-sm(Math.abs(ph),2.3,3.05))}
  ph=cl(ph,-SWG.tw,SWG.tw)*sm(a0,SWG.lim*.6,SWG.lim*1.8);e.t=e.t===undefined||!(dt<.2)?ph:e.t+(ph-e.t)*Math.min(1,dt*16);
  if(a0<SWG.lim&&Math.abs(e.t)<.01&&!low_)return;
  sl.getWorldQuaternion(q2);const wq=q2.clone();
  if(Math.abs(e.t)>.001){add(f,q2.setFromAxisAngle(F,e.t*.5));h.updateWorldMatrix(false,false);add(h,q2.setFromAxisAngle(F,e.t*.5))}
  // 손목: 이미 꺾인 만큼을 빼고 남은 만큼만
  nat(sl,h);let a=Math.acos(cl(A.dot(D),-1,1));if(a>SWG.lim*.8){X.crossVectors(A,D);if(X.lengthSq()>1e-6){X.normalize();const w=a-SWG.lim*.8;let g=w;Y.set(0,1,0).applyQuaternion(h.getWorldQuaternion(q1));const b0=Math.acos(cl(Y.dot(F),-1,1)),mx=Math.max(SWG.bend,b0);for(let i=0;i<6;i++){d_.copy(Y).applyAxisAngle(X,g);if(Math.acos(cl(d_.dot(F),-1,1))<=mx)break;g*=.72}if(g>.002)add(h,q2.setFromAxisAngle(X,g))}}
  // 칼: 손이 쥔 쪽에서 lim 넘게 벗어나지 않음
  nat(sl,h);a=Math.acos(cl(A.dot(D),-1,1));X.crossVectors(D,A);if(X.lengthSq()<1e-6)X.copy(F);X.normalize();const z=Math.max(0,a-SWG.lim);q2.setFromAxisAngle(X,z).multiply(wq);h.getWorldQuaternion(q3);sl.quaternion.copy(q3.invert().multiply(q2));sl.updateWorldMatrix(false,true);
  e.n=sv.map(([b,s])=>[b,b.quaternion.clone(),s])};
 SWG.back=back;SWG.run=(o,dt,sp=0)=>{if(!SWG.on||!o||!o.bones||o.opt.cls!==0||o.opt.low||o.opt.mob||o.opt.raw||o.hs||o.dead||!o.slot)return;const rn=clamp((sp-2.5)/2,0,1)*(o.hit||o.lock>0?0:1),z=o.swr=(o.swr||0)+(rn-(o.swr||0))*Math.min(1,(dt||.016)*9);one(o,o.slot,0,dt,z);if(o.opt.job===3&&o.slot2)one(o,o.slot2,1,dt,z)};
 const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{if(o&&o.swg)back(o);const q=c0(o,x,z,r,sp,dt);if(o&&o.slot&&(o===P.m||Math.hypot(x-cam.position.x,z-cam.position.z)<22))SWG.run(o,dt||0,sp||0);return q};
 const w0=globalThis.wpShow;if(w0)globalThis.wpShow=(o,r)=>{back(o);const u=w0(o,r);const z=o.swr;o.swr=0;SWG.run(o,9);o.swr=z;return()=>{back(o);u()}}}
