/* 쥐는 손: 손가락이 손잡이를 감아쥐고, 손목이 무기 방향으로 꺾임 (사람이 꺾을 수 있는 만큼만, 나머지는 손안에서 돌아감) */
const GRIP=(()=>{const A=V(),B=V(),X=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),MAX=.62;
 const FN=['f_index0','f_middle0','f_ring0','f_pinky0'];
 // 손마다 한 번: 굽히는 축을 마디마다 구해 쥔 모양을 미리 계산
 const pose=(o,sd,r)=>{const h=o.bones['hand'+sd],sl=h&&(o.slot&&o.slot.parent===h?o.slot:o.slot2&&o.slot2.parent===h?o.slot2:null);if(!sl)return null;const Y=V(0,1,0),p=sl.position.clone();p.y=0;const hz=V(0,1,0).applyQuaternion(sl.userData.q||sl.quaternion);p.addScaledVector(hz,-p.dot(hz)).normalize();const ax=Y.clone().cross(p).normalize(),L=[],
  add=(b,rel,turns)=>{const q0=b.userData.q.clone(),iv=rel.clone().invert();let q=q0.clone();for(const[a,w]of turns)q=new T.Quaternion().setFromAxisAngle(a.clone().applyQuaternion(iv),w).multiply(q);L.push([b,q]);return rel.clone().multiply(q0)};
  const cu=G.cu;FN.forEach((n,i)=>{let rel=new T.Quaternion();for(let j=1;j<4;j++){const b=o.bones[n+j+sd];if(!b)return;const w=cu[j-1]+(j===1?[-.16,-.04,.04,.10][i]:[-.06,0,0,.02][i])-r*4;rel=add(b,rel,[[ax,w]])}});
  // 엄지: 손바닥 쪽으로 눕힌 뒤 손가락 위를 가로질러 덮음
  const t1=o.bones['thumb01'+sd],t2=o.bones['thumb02'+sd];if(t1&&t2){const dr=t2.position.clone().normalize().applyQuaternion(t1.userData.q),a0=dr.clone().cross(p).normalize(),bx=ax.clone().negate(),hx=dr.clone().addScaledVector(Y,-dr.dot(Y)).addScaledVector(p,-dr.dot(p)).normalize();let rel=new T.Quaternion();G.th.forEach((w,j)=>{const b=o.bones['thumb0'+(j+1)+sd];if(b)rel=add(b,rel,[[a0,w[0]],[bx,w[1]],[p.clone().cross(hx),w[2]]])})}return L};
 const G={cu:[1.02,1.38,.80],th:[[.78,.50,-.16],[0,.55,0],[0,.55,0]],
  wrist(b,sl,d,k){const u=b.userData;if(u.gw&&b.quaternion.equals(u.gw))b.quaternion.copy(u.gb);else{(u.gb||(u.gb=new T.Quaternion())).copy(b.quaternion)}if(k<=0)return;b.updateWorldMatrix(true,false);b.getWorldQuaternion(q1);A.set(0,1,0).applyQuaternion(sl.userData.q).applyQuaternion(q1).normalize();const a=Math.acos(clamp(A.dot(d),-1,1));if(a<.02)return;X.crossVectors(A,d);if(X.lengthSq()<1e-6)return;X.normalize();q2.setFromAxisAngle(X,Math.min(a*.8,MAX)*k);b.parent.getWorldQuaternion(q3);b.quaternion.copy(q3.invert().multiply(q2).multiply(q1));(u.gw||(u.gw=new T.Quaternion())).copy(b.quaternion);if(u.sw)u.sw.copy(b.quaternion)},
  hand(o,sd,open){const k='gp'+sd,h=o.bones['hand'+sd];if(!h)return;const w=(sd==='R'?o.slot&&o.slot.parent===h&&o.slot:o.slot&&o.slot.parent===h?o.slot:o.slot2&&o.slot2.parent===h&&o.slot2);if(!w||!w.children.length||!w.visible)return;let L=o[k];if(!L||o[k+'s']!==w)L=o[k]=pose(o,sd,0),o[k+'s']=w;if(L)for(const[b,q]of L)b.quaternion.copy(q)},
  run(o){if(o.opt.cls===1&&o.wp&&o.wp.parent===o.slot)o.wp.position.z=-.042;if(o.opt.mob||o.dead||(o.bk||0)>.5&&!(o.rfw>now)||o.hs)return;G.hand(o,'R');G.hand(o,'L')},reset(o){o.gpR=o.gpL=null}};return G})();
{const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{const q=c0(o,x,z,r,sp,dt);if(o&&o.slot&&(o===P.m||Math.hypot(x-cam.position.x,z-cam.position.z)<16))GRIP.run(o);return q};
 const w0=globalThis.wpShow;globalThis.wpShow=(o,r)=>{const u=w0(o,r);GRIP.run(o);return u}}

/* 자세: 허리를 곧게 세우고 가슴을 열고 어깨를 뒤로, 턱은 살짝 듦. 달릴 때는 앞으로 조금만 기울고, 벨 때는 동작을 살리려고 약하게 적용 */
const POSE=(()=>{const a=V(),b=V(),d=V(),X=V(),U=V(0,1,0),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),R_=Math.PI/180;
 const base=b=>{const u=b.userData;if(u.pw&&b.quaternion.equals(u.pw))b.quaternion.copy(u.pb);else(u.pb||(u.pb=new T.Quaternion())).copy(b.quaternion)},mark=b=>{const u=b.userData;(u.pw||(u.pw=new T.Quaternion())).copy(b.quaternion);if(u.sw)u.sw.copy(b.quaternion)};
 const turn=(b,ax,w)=>{if(Math.abs(w)<.002)return;b.updateWorldMatrix(true,false);b.getWorldQuaternion(q1);b.parent.getWorldQuaternion(q3);q2.setFromAxisAngle(ax,w);b.quaternion.copy(q3.invert().multiply(q2).multiply(q1))};
 const lean=(p,q,s,c)=>{p.updateWorldMatrix(true,false);q.updateWorldMatrix(true,false);a.setFromMatrixPosition(p.matrixWorld);b.setFromMatrixPosition(q.matrixWorld);d.subVectors(b,a);return Math.atan2(d.x*s+d.z*c,d.y)};
 // 고개: 앞을 똑바로 보고, 가만히 있을 때는 보는 사람 쪽으로 자연스럽게 돌림
 const HF=new WeakMap(),hf=V(),hd=V(),look=(o,h,r,k,run,hit,dt)=>{let w=HF.get(h);if(!w){const q=new T.Quaternion();for(let b=h;b&&b.userData.q;b=b.parent)q.premultiply(b.userData.q);w=V(0,0,1).applyQuaternion(q.invert());HF.set(h,w)}h.updateWorldMatrix(true,false);h.getWorldQuaternion(q1);hf.copy(w).applyQuaternion(q1).normalize();
  let y=0,p=-.035;if(!hit&&run<.1&&!o.war){hd.setFromMatrixPosition(h.matrixWorld);const C=o.vw||cam.position,dx=C.x-hd.x,dz=C.z-hd.z,g=Math.hypot(dx,dz);const a=wrap(Math.atan2(dx,dz)-r);if(g>.4&&Math.abs(a)<1.5){y=clamp(a,-.62,.62)*(Math.abs(a)>1.05?1-(Math.abs(a)-1.05)/.45:1);p=clamp(Math.atan2(C.y-hd.y-.06,g),-.16,.12)}}if(o.f)p=Math.min(p,.07)-.045;
  o.lky=(o.lky||0)+(y-(o.lky||0))*Math.min(1,(dt||.016)*3.5);o.lkp=(o.lkp===undefined?p:o.lkp)+(p-(o.lkp===undefined?p:o.lkp))*Math.min(1,(dt||.016)*3.5);const Y=r+o.lky,cp_=Math.cos(o.lkp);hd.set(Math.sin(Y)*cp_,Math.sin(o.lkp),Math.cos(Y)*cp_);q2.setFromUnitVectors(hf,hd);const ID=q0_.identity().slerp(q2,k*.95);h.parent.getWorldQuaternion(q3);h.quaternion.copy(q3.invert().multiply(ID).multiply(q1))},q0_=new T.Quaternion();
 return(o,sp,dt)=>{STAND(o,sp,dt);const B=o.bones;if(!B||!B.spine003||!B.neck||!B.head||o.opt.mob)return;const L=o.psL||(o.psL=[B.spine001,B.spine002,B.spine003,B.neck,B.shoulderL,B.shoulderR,B.head]);for(const x of L)x&&base(x);
  const off=o.dead||o.rl>0||o.hs||o.mt,hit=o.hit||o.lock>0||o.bow>0,w=off?0:hit?.3:1;o.psw=(o.psw===undefined?w:o.psw)+(w-(o.psw===undefined?w:o.psw))*Math.min(1,(dt||.016)*9);const k=o.psw;if(k<.02)return;
  const r=o.g.rotation.y,s=Math.sin(r),c=Math.cos(r),run=clamp(((sp||0)-2)/4,0,1),f=o.f;X.set(c,0,-s);
  let t=((f?15:-2)+(f?5:9)*run)*R_,e=clamp(t-lean(B.hips,B.spine003,s,c),-.75,.5)*k;turn(B.spine001,X,e*.5);turn(B.spine002,X,e*.5);
  t=((f?-7:-6)+11*run)*R_;e=clamp(t-lean(B.spine003,B.neck,s,c),-.6,.5)*k;turn(B.spine003,X,e);
  t=((f?8:13)+4*run)*R_;e=clamp(t-lean(B.neck,B.head,s,c),-.6,.6)*k;turn(B.neck,X,e*.9);look(o,B.head,r,k,run,hit,dt);
  if(!hit&&run<.5){turn(B.shoulderL,U,(f?.10:.08)*k);turn(B.shoulderR,U,-(f?.10:.08)*k)}
  for(const x of L)x&&mark(x)}})();

/* 서 있는 모습: 여자는 한쪽 다리에 무게를 싣는 화보 자세, 남자는 당당하게 벌린 자세. 겨눌 때는 한 발을 앞으로. 발은 땅에 붙이고 다리 길이에 맞춰 계산 */
const STAND=(()=>{const H=V(),A=V(),K=V(),D=V(),Q=V(),F=V(),L=V(),W=V(),U=V(0,1,0),T1=V(),T2=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),T_L=V(),T_R=V(),PL=V(),RX=V(),q0=new T.Quaternion(),QF=new T.Quaternion();
 const NB=['hips','thighL','shinL','footL','thighR','shinR','footR','spine001','spine003','upper_armL','forearmL','handL','upper_armR','forearmR','handR'];
 const base=b=>{const u=b.userData;if(u.sw&&b.quaternion.equals(u.sw))b.quaternion.copy(u.sb);else(u.sb||(u.sb=new T.Quaternion())).copy(b.quaternion)},mark=b=>{const u=b.userData;(u.sw||(u.sw=new T.Quaternion())).copy(b.quaternion)};
 const wq=(b,q)=>{b.getWorldQuaternion(q1);b.parent.getWorldQuaternion(q3);b.quaternion.copy(q3.invert().multiply(q).multiply(q1));b.updateWorldMatrix(false,true)},turn=(b,ax,w)=>{if(Math.abs(w)>1e-3)wq(b,q2.setFromAxisAngle(ax,w))},pos=(b,v)=>v.setFromMatrixPosition(b.matrixWorld);
 // 두 마디 관절: a→b→c 를 목표점까지, pole 쪽으로 굽힘, tw 는 마디 축 둘레의 비틀림
 const ik=(a,b,c,tg,pole,tw,k)=>{pos(a,H);pos(b,K);pos(c,A);const l1=H.distanceTo(K),l2=K.distanceTo(A);T1.copy(A).lerp(tg,k);D.subVectors(T1,H);const d=Math.min(D.length(),(l1+l2)*.9995);D.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));Q.copy(pole).addScaledVector(D,-pole.dot(D)).normalize();
  // 지금 무릎 방향에서 원하는 방향으로 부드럽게
  T2.subVectors(K,H).addScaledVector(D,-T2.subVectors(K,H).dot(D));if(T2.lengthSq()>1e-5&&k<1){T2.normalize();Q.lerp(T2,1-k).normalize()}
  T2.copy(H).addScaledVector(D,x).addScaledVector(Q,h);K.sub(H).normalize();T2.sub(H).normalize();wq(a,q2.setFromUnitVectors(K,T2));if(tw)turn(a,T2,tw*k);pos(b,K);pos(c,A);A.sub(K).normalize();T2.copy(H).addScaledVector(D,d).sub(K).normalize();wq(b,q2.setFromUnitVectors(A,T2))};
 const S={ // 옆, 앞, 뒤꿈치 들기, 발끝 방향(+바깥)
  // 화보 자세 셋: 골반을 한쪽으로 빼고 무릎은 안으로 모음. 살짝 교차 / 발끝 세우기 / 모델 워킹 멈춤
  f:{L:[.004,.135,.020,.16],R:[-.012,-.035,0,.26],sh:-.046,ro:-.125,st:1,kn:-.62,tw:.16},
  f1:{L:[.040,.060,.052,.02],R:[-.008,-.020,0,.30],sh:-.050,ro:-.135,st:1,kn:-.80,tw:.10},
  f2:{L:[-.022,.165,.006,.22],R:[-.006,-.055,0,.16],sh:-.036,ro:-.105,st:1,kn:-.42,tw:.24},
  m:{L:[.120,.050,0,.30],R:[-.125,-.040,0,.38],sh:-.014,ro:-.022,st:.985,kn:.10},
  g:{L:[.040,.170,0,.06],R:[-.052,-.135,.016,.46],sh:-.012,ro:-.045,st:.968,kn:-.22,tw:.20},
  G:{L:[.125,.240,0,.10],R:[-.150,-.200,.010,.65],sh:0,ro:0,st:.925,kn:.12}};
 const yawOf=(o,s)=>{const f=o.bones['foot'+s],t=o.bones['toe'+s];pos(f,A);pos(t,K);K.sub(A);return Math.atan2(K.dot(L),K.dot(F))};
 return(o,sp,dt)=>{const B=o.bones;if(!B||!B.toeL||o.opt.mob||o.opt.low&&!o.f)return;const Bs=o.sdL||(o.sdL=NB.map(n=>B[n]));for(const b of Bs)base(b);const hp=B.hips,u=hp.userData;if(u.pwo&&hp.position.equals(u.pwp))hp.position.copy(u.pbp);else(u.pbp||(u.pbp=V())).copy(hp.position);
  const ok=!(o.dead||o.rl>0||o.hs||o.mt||o.hit||o.lock>0||o.bow>0||o.mv||(sp||0)>.25)&&!(o===P.m&&P.mt),w0=o.sdw===undefined?+ok:o.sdw,w=o.sdw=clamp(w0+(ok?1:-1)*(dt||.016)*(ok?3.2:9),0,1);if(w<=0){u.pwo=0;return}
  const g=o.sdg=(o.sdg||0)+((o.war?1:0)-(o.sdg||0))*Math.min(1,(dt||.016)*7),k=w*w*(3-2*w),r=o.g.rotation.y,sc=o.g.scale.x*(o.m&&o.m.scale?o.m.scale.x:1),a=S[o.f?['f','f1','f2'][(o.opt.cls||0)%3]:'m'],b=S[o.f?'g':'G'],mix=(x,y)=>x+(y-x)*g;F.set(Math.sin(r),0,Math.cos(r));L.set(Math.cos(r),0,-Math.sin(r));o.g.updateWorldMatrix(true,true);const O=o.g.position,br=Math.sin(performance.now()*.0013+(o.sdp||(o.sdp=Math.random()*6)));
  const yl=pos(B.footL,A).y,yr=pos(B.footR,A).y,tl=yawOf(o,'L'),tr=yawOf(o,'R'),ya=Math.min(yl,yr);
  // 골반: 디딘 다리 위로 옮기고 살짝 기울임
  {const tw_=mix(a.tw||0,b.tw||0)*k;turn(hp,U,tw_);turn(B.spine001,U,-tw_*.45);turn(B.spine003,U,-tw_*.55)}turn(hp,F,(mix(a.ro,b.ro)+(o.f?.010*br:.004*br)*(1-g))*k);pos(hp,H);W.copy(O).addScaledVector(L,(mix(a.sh,b.sh)+(o.f?.006:.003)*br)*sc).addScaledVector(F,.0);W.y=H.y;
  pos(B.thighR,A);const l=(B.shinR.position.length()+B.footR.position.length()),ls=pos(B.thighR,A).distanceTo(pos(B.shinR,K))+K.distanceTo(pos(B.footR,D));T1.copy(O).addScaledVector(L,mix(a.R[0],b.R[0])*sc).addScaledVector(F,mix(a.R[1],b.R[1])*sc);T1.y=ya;const len=ls*mix(a.st,b.st)*.997;
  pos(B.thighR,A);A.x+=W.x-H.x;A.z+=W.z-H.z;const hz=Math.hypot(A.x-T1.x,A.z-T1.z),ty=T1.y+Math.sqrt(Math.max(.01,len*len-hz*hz));W.y+=clamp(ty-A.y,-.2,.45)+(o.f?.002:.0015)*br;
  H.lerp(W,k);hp.parent.worldToLocal(H);hp.position.copy(H);hp.updateWorldMatrix(false,true);
  for(const s of['R','L']){const x=(i)=>mix(a[s][i],b[s][i]),e=s==='L'?1:-1;T2.copy(O).addScaledVector(L,x(0)*sc).addScaledVector(F,x(1)*sc);T2.y=ya+x(2)*sc;const tg=(s==='L'?T_L:T_R).copy(T2);const kn=s==='L'?mix(a.kn,b.kn):.12,want=e*x(3),cur=s==='L'?tl:tr;PL.copy(F).addScaledVector(L,e*kn);
   const ft=B['foot'+s];ft.getWorldQuaternion(q0);ik(B['thigh'+s],B['shin'+s],ft,tg,PL,want-cur,k);
   // 발바닥은 땅과 나란히, 발끝만 원하는 쪽으로. 뒤꿈치를 들면 발끝으로 섬
   QF.setFromAxisAngle(U,want-cur).multiply(q0);const lift=x(2);if(lift>0){RX.copy(L).multiplyScalar(Math.cos(want)).addScaledVector(F,-Math.sin(want));QF.premultiply(q2.setFromAxisAngle(RX,lift*7.5))}ft.parent.getWorldQuaternion(q3);q0.copy(q3).invert().multiply(QF);ft.quaternion.slerp(q0,k)}
  // 몸통은 반대로 휘어 S 모양, 어깨는 디딘 쪽이 내려감
  const ro=mix(a.ro,b.ro)*k;turn(B.spine001,F,-ro*1.25);turn(B.spine003,F,-ro*(o.f?.85:.55));
  // 빈손은 허리에
  if(o.f&&g<.98){const c=o.opt.cls,s=c===1?'R':'L',e=s==='L'?1:-1;if(!(o.opt.job===3)&&!o.sdh0){const q=k*(1-g);pos(B.spine001,A);T_L.copy(A).addScaledVector(L,e*.150*sc).addScaledVector(F,.030*sc);T_L.y+=.012*sc;PL.copy(L).multiplyScalar(e).addScaledVector(F,-.55);ik(B['upper_arm'+s],B['forearm'+s],B['hand'+s],T_L,PL,0,q);
    const h=B['hand'+s];h.getWorldQuaternion(q1);T1.set(0,1,0).applyQuaternion(q1);T2.copy(L).multiplyScalar(-e*.28).addScaledVector(F,.62);T2.y=-.72;T2.normalize();q2.setFromUnitVectors(T1,T2);QF.identity().slerp(q2,q*.85);wq(h,QF)}}
  for(const x of Bs)mark(x);u.pwo=1;(u.pwp||(u.pwp=V())).copy(hp.position)}})();
