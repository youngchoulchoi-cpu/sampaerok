/* 양손 대검: 검객이 고를 수 있는 무기 모양. 길고 얇고 날카로우며, 빠르게 크게 벰. 두 손이 정말로 자루를 함께 쥠.
   모형 hvg<갈래>.json, 한손 휜 칼 hvs<1~3>.json (만드는 곳: guide/tools/heaven/great.py). 고른 모양은 S.gs, 남에게는 차림 값 gs 로 보임 */
const GSW={on:1,K:['A','A','B','C','C'],TP:{A:1.412,B:1.492,C:1.492,D:1.492,P:1.492,S:1.49},LH:-.262};
{const isG=o=>!!(o&&o.opt.cls===0&&!o.opt.job&&!o.opt.mob&&!o.opt.sp&&o.wp&&o.wp.userData.gs),mine=()=>S&&S.cls===0&&JB()===0;GSW.is=isG;
 /* ── 모형 ── */
 const w0=weapon,arc=(a,L)=>t=>{const y=.07+t*L-.06;return-a*y*y},SB={k2:['1',.99,.105,.92],k3:['2',1.07,.100,1],j3:['3',1.13,.120,1.06]};
 weapon=(cls,n,r,en=0,th)=>{if(cls!==0||!GSW.on)return w0(cls,n,r,en,th);const cu=MSWD.cur(),lo=cu&&(cu.low||cu.raw||cu.mob||cu.sp);if(lo)return w0(cls,n,r,en,th);
  const g=cu?cu.gsw:mine()&&GSW.ic;if(g){const c=r>3?LG.wcOf([0,n,r,en,th]):0,k=MSWD.kind(c,GSW.K[r]),q=MSWD.make(0,n,r,en,th,'g'+k,GSW.TP[k],{w:.036,cu:k==='S'?arc(.062,1.42):null});q.userData.gs=1;return q}
  // 휜 외날에 곧은 십자 장식이 달려 있던 명장·영웅 칼: 둥근 코등이로 바꾼 새 모형
  const s=SB[n+r];if(s){const q=MSWD.make(0,n,r,en,th,'s'+s[0],s[1],{w:.026,cu:arc(s[2],s[3])});q.userData.wpr=1;return q}return w0(cls,n,r,en,th)};
 const d0=dress;dress=(o,e)=>{o.opt.gsw=o.opt.cls===0&&!o.opt.job&&!o.opt.mob&&!o.opt.sp&&e.gs?1:0;return d0(o,e)};
 /* ── 고르기 ── */
 const e0=ensure;ensure=()=>{e0();S.gs=S.gs===1?1:0;if(S.eq&&S.eq.w)S.eq.w.gs=S.gs&&S.cls===0&&!(S.job>2)?1:0;GSW.ic=S.gs};
 const c0=calc;calc=()=>{if(S&&S.eq&&S.eq.w)S.eq.w.gs=S.gs&&mine()?1:0;GSW.ic=S&&S.gs;c0();if(S&&S.gs&&mine())st.def=Math.round(st.def*.92)};
 const ik0=ikey;
 GSW.view=()=>mine()?`<div class="gsv"><p><b>무기 모양</b><span>${S.gs?'넓게 베어 주위 적까지 함께 벱니다. 방어력이 8% 낮아집니다.':'적 하나를 빠르게 노리고, 방어가 단단합니다.'}</span></p><div><button data-a="gsw" data-k="0" aria-pressed="${!S.gs}">한손검</button><button data-a="gsw" data-k="1" aria-pressed="${!!S.gs}">양손 대검</button></div></div>`:'';
 {const s=document.createElement('style');s.textContent='.gsv{margin:10px 0 4px;padding:10px 12px;border-radius:12px;background:#0a0e17a8;box-shadow:inset 0 0 0 1px #c99a4c66}.gsv p{display:flex;flex-wrap:wrap;gap:2px 9px;align-items:baseline;margin:0 0 8px}.gsv p b{font:900 16px var(--se);color:#ffe9b0}.gsv p span{font:600 13px/1.4 var(--go);color:#c9cfda}.gsv>div{display:flex;gap:8px}#bd .gsv button{flex:1;min-height:46px;margin:0;font:800 15px var(--go);color:#d9d3c4;background:#0a0e17c0;border:1px solid #6b553088;border-radius:23px;box-shadow:none}#bd .gsv button[aria-pressed=true]{color:#fff6dc;border-color:#ffd878;background:linear-gradient(#8a3a18,#4a160a);box-shadow:0 0 0 1px #ffd878 inset}';document.head.append(s)}
 const a0=advAct;advAct=(a,k)=>{if(a!=='gsw')return a0(a,k);if(!mine())return true;S.gs=+k?1:0;ensure();calc();for(const q in icons)if(q.startsWith('w,'))delete icons[q];SFX.equip();if(P.m)dress(P.m,look());open.body=null;open.eq='';save(1);dirty=1;toast(S.gs?'양손 대검으로 바꾸었습니다':'한손검으로 바꾸었습니다');open(sheet||'bag');return true};
 const o0=open;open=w=>{const r=o0(w);if(w==='bag'&&mine()&&!$('bd').querySelector('.gsv')){const q=$('bd').querySelector('.st');if(q){const d=document.createElement('div');d.innerHTML=GSW.view();q.after(d.firstChild)}}return r};for(const k in o0)if(!(k in open))open[k]=o0[k];
 /* ── 넓게 베기 ── 표적 말고도 앞쪽에 있는 적을 함께 벰 */
 const at0=attack;attack=()=>{const m=tgt,r=at0();if(r&&isG(P.m)&&!P.mt){const h3=P.cb===3,f=fR(),x0=P.x,z0=P.z;later(()=>{if(P.dead)return;const y=hgt(P.x,P.z)+(P.fh||0);slash(P.x,y+1.15,P.z,h3?4.4:3.7,fR(),h3?0:-.12,RC(),h3?.30:.20,h3?0:-side*.7);for(const q of all()){if(q===m||q.wall)continue;const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz);if(d>4.3+(q.boss?1.5:0))continue;const a=Math.atan2(dx,dz)-f;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<1.35)deal(q,h3?.5:.6)}},.165)}return r};
 /* ── 동작 ── 두 손이 닿도록 한손검 동작의 손 자리를 몸 가운데로 모음. 빠르기는 한손검과 같음 */
 if(typeof FIGHT!=='undefined'&&FIGHT.A){const A=FIGHT.A,I=FIGHT.IX,mv=n=>{const q=A[n],f=(L,s)=>L.map((k,i)=>{const a=k.a.slice(),x=a[I.aRx],y=a[I.aRy],z=a[I.aRz];a[I.aRx]=-.14+.50*x;a[I.aRy]=.86*y-.04;a[I.aRz]=Math.max(.30,.46+.46*z);a[I.eRx]=.8;a[I.eRy]=-.7;a[I.eRz]=-.3;a[I.cu]=1;if(a[I.wRx]<-.3&&a[I.wRz]<.05){a[I.wRz]=.05+.12*a[I.wRz];a[I.aRx]=Math.max(a[I.aRx],-.34)}return{t:k.t,a}});return{T:q.T,f:f(q.f),m:f(q.m)}};A.g1=mv('s1');A.g2=mv('s2');A.g3=mv('s3')}
 /* ── 두 손으로 쥐기 ── 모든 자세 계산이 끝난 뒤 왼손을 자루 아래쪽으로 데려가 주먹을 쥠 */
 const A_=V(),B_=V(),C_=V(),D_=V(),E_=V(),F_=V(),G_=V(),H_=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),q4=new T.Quaternion(),M4=new T.Matrix4(),UP=V(0,1,0),pos=(b,v)=>v.setFromMatrixPosition(b.matrixWorld);
 const wadd=(b,q)=>{b.getWorldQuaternion(q3);b.parent.getWorldQuaternion(q4);b.quaternion.copy(q4.invert().multiply(q).multiply(q3));b.updateWorldMatrix(false,true)},setW=(b,q)=>{b.parent.getWorldQuaternion(q4);b.quaternion.copy(q4.invert().multiply(q));b.updateWorldMatrix(false,true)};
 // 처음 자세에서 왼손이 칼을 쥐는 기준(쌍검 왼손과 같은 자리)
 const rest=o=>{if(o.gsl)return o.gsl;const h=o.bones.handL;let sk=null;o.m.traverse(m=>{if(!sk&&m.isSkinnedMesh&&m.skeleton.bones.includes(h))sk=m.skeleton});if(!sk)return null;const bi=b=>new T.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(b)]).invert(),H=bi(h),Fm=bi(o.bones.forearmL),p=V().setFromMatrixPosition(H),W=new T.Matrix4().makeRotationX(Math.PI/2);W.setPosition(p.x+(o.f?.075:.09),p.y-.03,p.z+.012);const L=H.clone().invert().multiply(W),g=new T.Group();L.decompose(g.position,g.quaternion,g.scale);g.scale.setScalar(1);g.userData.q=g.quaternion.clone();const c=new T.Object3D();g.add(c);h.add(g);const f=p.clone().sub(V().setFromMatrixPosition(Fm)).normalize().applyQuaternion(new T.Quaternion().setFromRotationMatrix(H).invert());return o.gsl={g,f,on:0,ph:0}};
 const reach=(a,b,c,tg,pole,k)=>{pos(a,A_);pos(b,B_);pos(c,C_);const l1=A_.distanceTo(B_),l2=B_.distanceTo(C_);D_.copy(C_).lerp(tg,k).sub(A_);const d=Math.min(D_.length(),(l1+l2)*.998);D_.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));E_.copy(pole).addScaledVector(D_,-pole.dot(D_)).normalize();F_.copy(A_).addScaledVector(D_,x).addScaledVector(E_,h);G_.copy(A_).addScaledVector(D_,d);wadd(a,q1.setFromUnitVectors(B_.sub(A_).normalize(),H_.copy(F_).sub(A_).normalize()));pos(b,B_);pos(c,C_);wadd(b,q1.setFromUnitVectors(C_.sub(B_).normalize(),H_.copy(G_).sub(B_).normalize()))};
 const BN=['upper_armL','forearmL','handL','upper_armR','forearmR','handR'],FG=[];for(const n of['f_index0','f_middle0','f_ring0','f_pinky0','thumb0'])for(const j of[1,2,3])FG.push(n+j+'L');
 const back=o=>{const l=o.gsv;if(!l)return;for(const[b,w,s]of l)if(b.quaternion.equals(w))b.quaternion.copy(s);o.gsv=null};GSW.back=back;
 const two=(o,dt,sp)=>{const L=rest(o),B=o.bones,sl=o.slot;if(!L||!B.forearmL||!sl.children.length)return;const no=o.dead||o.hs||o.rl>0||o.hit==='roll'||(o===P.m&&(P.mt||P.rl>0))||o.rfw>now||o.mvm&&o.mvm.doll,at=!!(o.mvm&&/^g[123]$/.test(o.mvm.fn||'')),run=sp>2.4&&!at;
  const gd=!no&&!run&&!at&&!o.hit&&(o.fgT>0||o.mvm&&o.mvm.ps&&!o.mvm.ps.on)?1:0,want=no||run?0:at||gd?1:0;L.gd=(L.gd||0)+((gd?1:0)-(L.gd||0))*Math.min(1,dt*8);L.k=(L.k||0)+(want-(L.k||0))*Math.min(1,dt*(want?14:9));if(L.k<.02&&L.gd<.02)return;
  const all=[...BN.map(n=>B[n]),sl,...FG.map(n=>B[n])].filter(Boolean),sv=all.map(b=>b.quaternion.clone());o.g.updateMatrixWorld(true);const ry=o.g.rotation.y,s=o.g.scale.x*(o.m.scale.x||1),fx=Math.sin(ry),fz=Math.cos(ry),lx=fz,lz=-fx;
  // 겨눔: 자루를 배꼽 앞에 두고 칼끝을 적의 눈높이로 (오른손부터)
  if(L.gd>.02){const k=L.gd*L.gd*(3-2*L.gd);pos(B.spine001,A_);const br=Math.sin(now*1.7)*.008,hy=A_.y+(o.f?.13:.14)*s+br;const tg=V(A_.x+fx*.36*s-lx*.02*s,hy,A_.z+fz*.36*s-lz*.02*s);reach(B.upper_armR,B.forearmR,B.handR,tg,V(-fx*.35-lx*.75,-.75,-fz*.35-lz*.75),k);
   const d=V(fx*.80+lx*.10,.62,fz*.80+lz*.10).normalize(),x=V(lx,0,lz);x.addScaledVector(d,-x.dot(d)).normalize();const z=x.clone().cross(d);M4.makeBasis(x,d,z);q1.setFromRotationMatrix(M4);const nq=sl.userData.q||sl.quaternion;q2.copy(q1).multiply(nq.clone().invert());B.handR.getWorldQuaternion(q3);q3.slerp(q2,k);setW(B.handR,q3.clone());sl.quaternion.slerp(nq,k);sl.updateWorldMatrix(false,true)}
  if(L.k>.02){const w=o.wp,l=pos(B.upper_armL,A_).distanceTo(pos(B.forearmL,B_))+B_.distanceTo(pos(B.handL,C_)),off=L.g.position.clone().multiplyScalar(s),SL=pos(B.upper_armL,V());
   // 왼손이 안 닿는 만큼 칼째로 몸 쪽으로 당김 (오른팔을 굽혀서). 칼 방향은 그대로
   for(let i=0;i<4;i++){const h=w.localToWorld(V(0,GSW.LH,0)),d=h.distanceTo(SL)+.045*s-l*.965;if(d<=.004)break;const v=SL.clone().sub(h).normalize().multiplyScalar(d*L.k),hq=B.handR.getWorldQuaternion(new T.Quaternion()),t=pos(B.handR,V()).add(v);
    // 몸통을 뚫지 않게: 척추 앞쪽으로 최소 거리를 둠
    pos(B.spine003||B.spine002,B_);const fw=(t.x-B_.x)*fx+(t.z-B_.z)*fz;if(t.y<B_.y+.22*s&&fw<.26*s){const e=.26*s-fw;t.x+=fx*e;t.z+=fz*e}
    reach(B.upper_armR,B.forearmR,B.handR,t,V(-fx*.45-lx*.75,-.7,-fz*.45-lz*.75),1);setW(B.handR,hq)}
   const H=w.localToWorld(V(0,GSW.LH,0));pos(B.upper_armL,A_);
   // 자루 둘레로 손을 돌려 보며 손목이 가장 덜 꺾이는 자리를 고름
   const sq=w.getWorldQuaternion(new T.Quaternion()),iq=L.g.userData.q.clone().invert(),arm=H.clone().sub(A_).normalize();arm.y-=.25;arm.normalize();let be=-9,bh=0;for(let i=0;i<16;i++){const a=i/16*TAU,q=new T.Quaternion().setFromAxisAngle(UP,a),hq=sq.clone().multiply(q).multiply(iq),v=L.f.clone().applyQuaternion(hq).dot(arm)-(L.on?.10*(1-Math.cos(a-L.ph)):0);if(v>be){be=v;bh=a}}
   if(!L.on)L.ph=bh;else{let d=bh-L.ph;d=Math.atan2(Math.sin(d),Math.cos(d));L.ph+=d*Math.min(1,dt*18)}L.on=1;const hq=sq.multiply(new T.Quaternion().setFromAxisAngle(UP,L.ph)).multiply(iq),tg=H.clone().sub(off.applyQuaternion(hq)),far=tg.distanceTo(A_)/l;L.r=(L.r===undefined?1:L.r)+((far<1.06?1:0)-(L.r===undefined?1:L.r))*Math.min(1,dt*16);const k=L.k*L.k*(3-2*L.k)*L.r;L.far=far;
   if(k>.02){reach(B.upper_armL,B.forearmL,B.handL,tg,V(-fx*.4+lx*.85,-.8,-fz*.4+lz*.85),k);B.handL.getWorldQuaternion(q3);q3.slerp(hq,k);setW(B.handL,q3.clone());if(k>.5){const s2=o.slot2;o.slot2=L.g;try{GRIP.hand(o,'L')}finally{o.slot2=s2}}L.er=pos(B.handL,C_).distanceTo(tg)}}else L.on=0;
  o.gsv=all.map((b,i)=>[b,b.quaternion.clone(),sv[i]])};
 const ch0=charAt;charAt=(o,x,z,r,sp,dt)=>{if(o&&o.gsv)back(o);const q=ch0(o,x,z,r,sp,dt);if(o&&isG(o)&&!o.opt.low&&(o===P.m||Math.hypot(x-cam.position.x,z-cam.position.z)<22))two(o,Math.min(.1,dt||.016),sp||0);return q};
 if(typeof stand==='function'){const s0=stand;stand=m=>{if(m&&m.gsv)back(m);return s0(m)}}
}
