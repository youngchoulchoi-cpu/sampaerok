/* 무기 쥐는 자세: 싸우지 않을 때 칼은 옆으로 늘어뜨리고, 겨눌 때는 칼끝을 들며, 지팡이는 세워 짚음. 쌍검은 왼손도 따로 다룸 */
{const f=V(),l=V(),d=V(),z=V(),M=new T.Matrix4(),Q=new T.Quaternion(),H=new T.Quaternion(),U=V(0,1,0);
 const put=(sl,k,bow)=>{d.normalize();const b=sl.parent;if(!bow&&typeof GRIP!=='undefined')GRIP.wrist(b,sl,sl.userData.rv>.5?z.copy(d).negate():d,k);b.updateWorldMatrix(true,false);
  if(bow){z.copy(f).addScaledVector(d,-f.dot(d)).normalize();l.copy(d).cross(z)}else{l.addScaledVector(d,-l.dot(d)).normalize();z.copy(l).cross(d)}
  M.makeBasis(l,d,z);Q.setFromRotationMatrix(M);b.getWorldQuaternion(H);sl.quaternion.copy(sl.userData.q).slerp(H.invert().multiply(Q),k)};
 const mix=(a,b,k)=>a+(b-a)*k,dir=(x,y,s)=>d.set(0,0,0).addScaledVector(f,x).addScaledVector(U,y).addScaledVector(l,s);
 const hold=(o,r,sp,dt)=>{const sl=o.slot,c=o.opt.cls;if(!sl||o.opt.low||o.opt.mob)return;const u=sl.userData;if(!u.q)u.q=sl.quaternion.clone();
  const hit=o.hit||o.lock>0,busy=o.dead||hit||o.bow>0||(o.bk||0)>.02||o.hs||c===2&&sp>3;u.k=clamp((u.k||0)+(busy?-dt*11:dt*4.5),0,1);
  const run=clamp((sp-2)/3,0,1),gd=c===0&&o.fgT>0&&sp<.3?1:0;u.g=(u.g||0)+(gd-(u.g||0))*Math.min(1,dt*8);u.r=(u.r||0)+(run-(u.r||0))*Math.min(1,dt*7);const g=u.g,n=u.r,du=o.opt.job===3&&o.slot2;
  const ax=()=>{f.set(Math.sin(r),0,Math.cos(r));l.set(Math.cos(r),0,-Math.sin(r))};
  if(u.k<=0){if(c!==1&&u.on){sl.quaternion.copy(u.q);u.on=0}}
  else{u.on=1;const k=u.k*u.k*(3-2*u.k);ax();
   // 무기가 뻗는 방향: 앞, 위, 왼쪽
   if(c===0)dir(mix(mix(.40,-.34,n),.70,g),mix(mix(-.88,.74,n),.66,g),mix(mix(-.24,-.60,n),du?-.10:.10,g));
   else if(c===2)dir(.10,1,-.05);
   else dir(.50+.25*n,.86-.30*n,.10);
   put(sl,k,c===1)}
  // 왼손 칼: 늘 살아 있게. 벨 때는 앞을 가로질러 휘두름
  if(du){const s2=o.slot2,w=s2.userData;if(!w.q)w.q=s2.quaternion.clone();const off=o.dead||o.hs;w.k=clamp((w.k||0)+(off?-dt*9:dt*6),0,1);const at=hit&&!off?1:0;if(at&&!w.h)w.t=0;w.h=at;{const v=at||g>.35||off?0:1;w.rv=clamp((w.rv===undefined?v:w.rv)+(v?dt*6:-dt*13),0,1)}const V_=w.rv*w.rv*(3-2*w.rv);w.t=(w.t||0)+dt;w.a=(w.a||0)+(at-(w.a||0))*Math.min(1,dt*16);
   if(w.k>0){ax();const p=clamp(w.t/.42,0,1),e=p*p*(3-2*p),th=1.25-2.6*e,a=w.a;
    dir(mix(mix(mix(mix(.40,-.58,V_),mix(-.34,-.80,V_),n),.62,g),.85*Math.cos(th),a),mix(mix(mix(mix(-.88,-.74,V_),mix(.74,.28,V_),n),.72,g),.62-1.05*e,a),mix(mix(mix(.24,.60,n),-.26,g),.95*Math.sin(th),a));put(s2,w.k,0)}}};
 // 캐릭터 창에서 세워 보일 때: 그 자세에 맞춰 한 번에 맞추고, 끝나면 되돌림
 globalThis.wpShow=(o,r)=>{if(typeof POSE!=='undefined')POSE(o,0,1);const L=[o.slot,o.slot2].filter(Boolean),q=L.map(x=>x.quaternion.clone()),c=o.opt.cls;f.set(Math.sin(r),0,Math.cos(r));const ax=()=>l.set(Math.cos(r),0,-Math.sin(r));for(const x of L)if(!x.userData.q)x.userData.q=x.quaternion.clone();if(o.slot){ax();c===0?dir(.34,-.90,-.24):c===2?dir(.08,1,-.05):dir(.46,.88,.10);put(o.slot,1,c===1)}if(o.slot2&&o.opt.job===3){ax();o.slot2.userData.rv=1;dir(-.52,-.80,.30);put(o.slot2,1,0)}return()=>L.forEach((x,i)=>x.quaternion.copy(q[i]))};
 const c0=charAt;charAt=(o,x,z_,r,sp,dt)=>{const q=c0(o,x,z_,r,sp,dt);if(o&&typeof POSE!=='undefined'&&(o===P.m||Math.hypot(x-P.x,z_-P.z)<30))POSE(o,sp,dt);if(o&&o.wp&&(o===P.m||Math.hypot(x-P.x,z_-P.z)<26))hold(o,o.g.rotation.y,sp||0,dt||.016);return q};globalThis.wpHold=hold}
