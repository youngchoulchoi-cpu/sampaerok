/* 무기 쥐는 자세: 싸우지 않을 때 칼은 옆으로 늘어뜨리고, 겨눌 때는 칼끝을 들며, 지팡이는 세워 짚음 */
{const f=V(),l=V(),d=V(),z=V(),M=new T.Matrix4(),Q=new T.Quaternion(),H=new T.Quaternion(),U=V(0,1,0);
 const hold=(o,r,sp,dt)=>{const sl=o.slot,c=o.opt.cls;if(!sl||o.opt.low||o.opt.mob)return;const u=sl.userData;if(!u.q)u.q=sl.quaternion.clone();
  const busy=o.dead||o.hit||o.lock>0||o.bow>0||(o.bk||0)>.02||o.hs||c===2&&sp>3;u.k=clamp((u.k||0)+(busy?-dt*11:dt*4.5),0,1);
  if(u.k<=0){if(c!==1&&u.on){sl.quaternion.copy(u.q);u.on=0}return}
  u.on=1;const k=u.k*u.k*(3-2*u.k),run=clamp((sp-2)/3,0,1),gd=c===0&&o.fgT>0&&sp<.3?1:0;u.g=(u.g||0)+(gd-(u.g||0))*Math.min(1,dt*8);u.r=(u.r||0)+(run-(u.r||0))*Math.min(1,dt*7);
  f.set(Math.sin(r),0,Math.cos(r));l.set(Math.cos(r),0,-Math.sin(r));const g=u.g,n=u.r;
  // d: 무기가 뻗는 방향
  if(c===0)d.set(0,0,0).addScaledVector(f,(.40*(1-n)-.72*n)*(1-g)+.70*g).addScaledVector(U,(-.88*(1-n)-.40*n)*(1-g)+.66*g).addScaledVector(l,(-.24*(1-n)-.34*n)*(1-g)+.10*g);
  else if(c===2)d.set(0,0,0).addScaledVector(f,.10).addScaledVector(U,1).addScaledVector(l,-.05);
  else d.set(0,0,0).addScaledVector(f,.50+.25*n).addScaledVector(U,.86-.30*n).addScaledVector(l,.10);
  d.normalize();const b=sl.parent;b.updateWorldMatrix(true,false);
  if(c===1){z.copy(f).addScaledVector(d,-f.dot(d)).normalize();l.copy(d).cross(z)}else{l.addScaledVector(d,-l.dot(d)).normalize();z.copy(l).cross(d)}
  M.makeBasis(l,d,z);Q.setFromRotationMatrix(M);b.getWorldQuaternion(H);sl.quaternion.copy(u.q).slerp(H.invert().multiply(Q),k)};
 const c0=charAt;charAt=(o,x,z_,r,sp,dt)=>{const q=c0(o,x,z_,r,sp,dt);if(o&&o.wp&&(o===P.m||Math.hypot(x-P.x,z_-P.z)<26))hold(o,r,sp||0,dt||.016);return q};globalThis.wpHold=hold}
