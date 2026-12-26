/* 무기마다 다른 보여 주기 자세: 캐릭터 고르는 화면 · 캐릭터 창 · 분장실 · 새 캐릭터. (pose.js 위에 얹음)
   손이 자루를 감아쥔 채 손목이 꺾일 수 있는 만큼만 꺾이고, 땅에 짚는 칼은 거꾸로 쥐고, 대검은 두 손이 정말로 닿고, 활은 손가락이 시위를 당김.
   남자는 묵직하고 날카롭게, 여자는 골반과 허리 선을 살려 당당하고 매혹적으로 */
const WPOSE={on:1};
if(typeof POSES!=='undefined'&&POSES.CTX&&typeof SWG!=='undefined'){const FH=POSES.FH,mk=FIGHT.mk,Lb=POSES.L,cl=clamp,q5=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10);
 /* R/L: [손 자리, 팔꿈치, 무기 방향] (어깨에서, 바깥이 +, 팔 길이 1), rv 거꾸로 쥠, pl 칼끝을 땅에, tw 두 손, dr 시위 당긴 길이, fh 빈손 */
 const XP={
  // 한손검: 비껴 내린 칼 · 얼굴 앞에 세움 · 어깨에 걸침 / 거꾸로 짚음
  sw:{f:{
    a:{b:'hair',R:[[.56,-.70,.12],[.7,-.3,-.9],[.74,-.44,.50]],fh:'hair'},
    b:{b:'walk',c:[-.14,.11,-.14],R:[[-.08,-.38,.52],[.9,-.8,-.3],[.17,.97,.10]],fh:'hip'},
    c:{b:'side',R:[[.28,-.38,.50],[1,-.6,-.3],[.62,.60,-.50]],fh:'thigh'}},
   m:{
    a:{b:'ready',R:[[.60,-.62,.24],[.9,-.4,-.7],[.66,-.26,.70]],fh:'fist'},
    b:{b:'proud',R:[[-.06,-.42,.56],[.95,-.7,-.3],[.17,.97,.10]],fh:'fist'},
    c:{b:'plant',R:[[.40,-.60,.40],[.9,-.3,-.5],[.04,-1,.03]],rv:1,pl:1,fh:'fist'}}},
  // 양손 대검: 어깨에 걸침 · 곁에 짚음 · 두 손으로 겨눔
  gs:{f:{
    a:{b:'hip',R:[[.12,-.46,.46],[1,-.6,-.2],[.60,.62,-.50]],fh:'hip'},
    b:{b:'soft',R:[[.46,-.10,.44],[.9,-.7,-.5],[.06,-1,.04]],rv:1,pl:1,fh:'hip'},
    c:{b:'ready',R:[[-.12,-.40,.46],[.9,-.8,-.3],[.20,.95,.20]],tw:1,fh:'grip'}},
   m:{
    a:{b:'sh',R:[[.14,-.44,.48],[1,-.6,-.2],[.60,.60,-.52]],fh:'fist'},
    b:{b:'plant',R:[[.42,-.08,.46],[.95,-.6,-.4],[.05,-1,.03]],rv:1,pl:1,fh:'fist'},
    c:{b:'ready',R:[[-.08,-.46,.62],[.9,-.8,-.3],[.16,.84,.50]],tw:1,fh:'grip'}}},
  // 쌍검 (왼손은 거꾸로 쥠): 앞뒤로 겨눔 · 두 날개처럼 벌림 · 어깨와 허리
  du:{f:{
    a:{b:'ready',R:[[.10,-.26,.70],[.9,-.8,-.2],[.10,.76,.64]],L:[[.60,-.58,-.06],[.7,-.2,-1],[.66,.16,-.72]],lv:1},
    b:{b:'hip',R:[[.52,-.72,.16],[.7,-.3,-.9],[.72,-.42,.52]],L:[[.16,-.32,.52],[1,-.5,-.1],[.82,-.55,.08]],lv:1},
    c:{b:'walk',R:[[.28,-.38,.50],[1,-.6,-.3],[.62,.58,-.52]],L:[[.50,-.72,.08],[.7,-.2,-.9],[.60,-.32,-.72]],lv:1}},
   m:{
    a:{b:'ready',R:[[.12,-.30,.70],[.9,-.8,-.2],[.10,.74,.66]],L:[[.62,-.60,.0],[.8,-.2,-.9],[.62,.10,-.76]],lv:1},
    b:{b:'low',R:[[.62,-.58,.20],[.9,-.2,-.7],[.72,-.22,.65]],L:[[.62,-.58,.20],[.9,-.2,-.7],[.66,-.32,-.66]],lv:1},
    c:{b:'proud',R:[[.28,-.38,.50],[1,-.6,-.3],[.62,.58,-.52]],L:[[.12,-.36,.52],[1,-.4,-.1],[.82,-.55,.06]],lv:1}}},
  // 활: 시위를 당겨 겨눔 · 비껴 듦 · 화살을 메김
  bo:{f:{
    a:{b:'ready',h:[-.030,-.02,.036],hr:[-.24,-.12,.0],c:[-.46,.08,-.12],n:[.16,-.06,.02],L:[[.90,.07,.36],[.3,-.9,-.3],[.10,.985,.06]],R:[[.10,-.10,.42],[1,.0,-.6],[-.80,.0,.60]],nL:[-.5,-.1,-.85],dr:.54,cu:.62},
    b:{b:'hair',L:[[.56,-.70,.26],[.7,-.3,-.9],[.46,.82,.34]],fh:'hair'},
    c:{b:'walk',L:[[.46,-.34,.62],[.8,-.8,-.4],[.12,.98,.10]],R:[[-.30,-.42,.66],[.9,-.7,-.3],[-.70,.10,.70]],nL:[-.5,-.2,-.85],dr:.04,cu:.62}},
   m:{
    a:{b:'ready',hr:[-.26,0,.02],c:[-.48,.02,-.02],n:[.14,0,.02],L:[[.90,.07,.36],[.3,-.9,-.3],[.08,.99,.06]],R:[[.10,-.10,.42],[1,.0,-.6],[-.80,.0,.60]],nL:[-.5,-.1,-.85],dr:.55,cu:.62},
    b:{b:'proud',L:[[.60,-.66,.28],[.8,-.3,-.8],[.46,.80,.38]],fh:'fist'},
    c:{b:'sh',L:[[.46,-.36,.62],[.8,-.8,-.4],[.12,.98,.10]],R:[[-.26,-.44,.66],[.9,-.7,-.3],[-.70,.10,.70]],nL:[-.5,-.2,-.85],dr:.04,cu:.62}}},
  // 술사의 마법검: 칼날에 손바닥을 대고 기운을 모음 · 비껴 내리고 손을 엶 · 어깨 / 짚음
  ms:{f:{
    a:{b:'hip',c:[-.06,.09,-.14],R:[[-.14,-.42,.54],[.9,-.8,-.3],[.20,.97,.10]],L:[[-.24,-.14,.60],[.9,-.8,-.2],[-.05,.94,.30]],nL:[-.96,.02,-.10],cu:.10},
    b:{b:'walk',R:[[.54,-.70,.12],[.7,-.3,-.9],[.74,-.42,.50]],L:[[.52,-.22,.58],[.8,-.9,-.4],[.50,.40,.76]],nL:[-.10,.92,.2],cu:.22},
    c:{b:'side',R:[[.28,-.38,.50],[1,-.6,-.3],[.62,.60,-.50]],fh:'thigh'}},
   m:{
    a:{b:'proud',R:[[-.12,-.44,.56],[.95,-.7,-.3],[.19,.97,.10]],L:[[-.20,-.16,.62],[1,-.7,-.2],[-.05,.94,.30]],nL:[-.96,.02,-.10],cu:.12},
    b:{b:'ready',R:[[.58,-.60,.20],[.9,-.4,-.7],[.70,-.26,.66]],L:[[.30,-.20,.74],[.9,-.8,-.3],[.10,.62,.78]],nL:[-.1,-.55,.83],cu:.14},
    c:{b:'plant',R:[[.40,-.60,.40],[.9,-.3,-.5],[.04,-1,.03]],rv:1,pl:1,fh:'fist'}}},
  // 의선의 지팡이: 곁에 짚음 · 두 손으로 쥠 · 들고 손을 엶
  st:{f:{
    a:{b:'hip',R:[[.52,-.66,.36],[.9,-.6,-.6],[.03,.999,.02]],fh:'hip',gd:1},
    b:{b:'soft',R:[[-.02,-.30,.54],[.9,-.8,-.3],[.24,.96,.06]],tw:1,fh:'grip'},
    c:{b:'walk',R:[[.50,-.36,.40],[.9,-.8,-.5],[.10,.99,.04]],L:[[.50,-.22,.58],[.8,-.9,-.4],[.50,.40,.76]],nL:[-.10,.92,.2],cu:.20}},
   m:{
    a:{b:'proud',R:[[.54,-.78,.34],[.9,-.6,-.6],[.03,.999,.02]],fh:'fist',gd:1},
    b:{b:'plant',R:[[.0,-.32,.58],[.95,-.7,-.3],[.24,.96,.06]],tw:1,fh:'grip'},
    c:{b:'ready',R:[[.52,-.36,.36],[.9,-.8,-.5],[.12,.99,.02]],L:[[.26,-.20,.76],[.9,-.8,-.3],[.08,.62,.78]],nL:[-.1,-.55,.83],cu:.14}}}};
 WPOSE.XP=XP;
 const kind=(o,ty)=>{const w=o.wp;if(!w||!w.parent&&ty==='no')return null;if(ty==='du'||ty==='bo'||ty==='st')return ty;if(ty!=='sw')return null;return w.userData.gs?'gs':o.opt.cls===2?'ms':'sw'};WPOSE.kind=kind;
 const CH=new Map();WPOSE.clear=()=>CH.clear();
 POSES.X=(o,n,ty)=>{if(!WPOSE.on||n[0]!=='$')return null;const k=kind(o,ty),g=o.f?'f':'m',T_=k&&XP[k][g];if(!T_)return null;const id=n.slice(1),d=T_[id]||T_.a,key=k+g+(T_[id]?id:'a');let r=CH.get(key);if(r)return r;
  const b=Lb[g][d.b]||Lb[g].proud||Lb[g].hip,q={};for(const f of['h','hr','c','n','fL','fR','k'])q[f]=(d[f]||b[f]).slice();if(o.f){q.h[0]*=1.25;q.hr[1]*=1.28;q.c[1]*=1.18}q.sL=d.sL||[0,0];q.sR=d.sR||[0,0];const sp=[null,null],pl=[0,0],F=FH[d.fh]||FH.down,bow=ty==='bo';
  const put=(S,a)=>{q['a'+S]=a[0];q['e'+S]=a[1];q['w'+S]=a[2]};q.cu=[d.cu===undefined?F.cu:d.cu];q.nL=d.nL||F.n;
  for(const S of['R','L']){if(d[S]){put(S,d[S]);continue}put(S,[F.a||[.3,-.6,.3],F.e,F.f]);sp[S==='L'?0:1]=F.sp||null}
  if(d.pl)pl[1]=1;const rv=bow||ty==='st'?null:[d.lv?1:0,d.rv?1:0];
  CH.set(key,r={n,a:mk(null,q),sp,pl,ty,x:key,rv,tw:d.tw||0,gd:d.gd||0,dr:bow&&d.dr||0});return r};
 POSES.LS=(o,c,ty)=>{if(!WPOSE.on||c!=='view'&&c!=='soft')return null;const k=kind(o,ty);return k&&['$a','$b','$c']};

 /* ── 마무리: 모든 계산이 끝난 뒤 두 손과 시위를 맞춤 ── */
 const A_=V(),B_=V(),C_=V(),D_=V(),E_=V(),F_=V(),G_=V(),H_=V(),q1=new T.Quaternion(),q3=new T.Quaternion(),q4=new T.Quaternion(),pos=(b,v)=>v.setFromMatrixPosition(b.matrixWorld);
 const wadd=(b,q)=>{b.getWorldQuaternion(q3);b.parent.getWorldQuaternion(q4);b.quaternion.copy(q4.invert().multiply(q).multiply(q3));b.updateWorldMatrix(false,true)},setW=(b,q)=>{b.parent.getWorldQuaternion(q4);b.quaternion.copy(q4.invert().multiply(q));b.updateWorldMatrix(false,true)};
 const reach=(a,b,c,tg,pole,k)=>{pos(a,A_);pos(b,B_);pos(c,C_);const l1=A_.distanceTo(B_),l2=B_.distanceTo(C_);D_.copy(C_).lerp(tg,k).sub(A_);const d=Math.min(D_.length(),(l1+l2)*.998);D_.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));E_.copy(pole).addScaledVector(D_,-pole.dot(D_)).normalize();F_.copy(A_).addScaledVector(D_,x).addScaledVector(E_,h);G_.copy(A_).addScaledVector(D_,d);wadd(a,q1.setFromUnitVectors(B_.sub(A_).normalize(),H_.copy(F_).sub(A_).normalize()));pos(b,B_);pos(c,C_);wadd(b,q1.setFromUnitVectors(C_.sub(B_).normalize(),H_.copy(G_).sub(B_).normalize()))};
 const rR=o=>{if(o.wxr)return o.wxr;const h=o.bones.handR;let sk=null;o.m.traverse(m=>{if(!sk&&m.isSkinnedMesh&&m.skeleton.bones.includes(h))sk=m.skeleton});if(!sk)return null;const H=new T.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(h)]).invert(),p=V().setFromMatrixPosition(H),W=new T.Matrix4().makeRotationX(Math.PI/2);W.setPosition(p.x-(o.f?.080:.095),p.y-.030,p.z+.012);const L=H.clone().invert().multiply(W),g=new T.Group();L.decompose(g.position,g.quaternion,g.scale);g.scale.setScalar(1);g.userData.q=g.quaternion.clone();g.add(new T.Object3D());h.add(g);return o.wxr=g};
 const FR=[];for(const n of['f_index0','f_middle0','f_ring0','f_pinky0','thumb0'])for(const j of[1,2,3])FR.push(n+j+'R');
 const undo=o=>{const l=o.wxv;if(l){for(const[b,w,s]of l)if(b.quaternion.equals(w))b.quaternion.copy(s);o.wxv=null}if(o.wxd){o.wxd=0;const w=o.wp,s=w&&w.getObjectByName('string'),a=w&&w.getObjectByName('arrow');if(s)setStr(s,-.12,0);if(a)a.visible=false}if(o.wxy!==undefined){if(o.wp)o.wp.position.y=o.wxy;o.wxy=undefined}for(const s of[o.slot,o.slot2])if(s&&s.userData.rvf){s.userData.rvf=0;if(s===o.slot)s.userData.rv=0}};
 const HB=['forearmL','handL','forearmR','handR'];
 const fin=(o,M,dt,inst)=>{const Z=M&&M.ps,on=Z&&Z.on&&(M.fg===8||M.doll)&&Z.B&&Z.B.x?Z.B:null,B=o.bones,W=o.wx||(o.wx={});
  // 두 손으로 쥐기
  const tw=on&&on.tw?1:0;W.tw=inst&&Z&&Z.t>9?tw:(W.tw||0)+(tw-(W.tw||0))*Math.min(1,dt*5);if(!tw&&W.tw<.02)W.tw=0;o.tw2=on||W.tw?W.tw:0;
  if(o.tw2&&(GSW.is(o)||WPK(o)===2)){if(o.gsv)GSW.back(o);const h=GSW.LH;if(WPK(o)===2)GSW.LH=-.24;try{GSW.two(o,dt,0)}finally{GSW.LH=h}}o.tw2=0;
  // 지팡이를 땅에 짚음: 손안에서 자루를 내려 밑동이 바닥에 닿게
  {const g=on&&on.gd?1:0;W.gd=inst&&Z&&Z.t>9?g:(W.gd||0)+(g-(W.gd||0))*Math.min(1,dt*4);if(W.gd>.02&&o.wp&&o.wp.parent===o.slot){const w=o.wp;if(w.userData.bt===undefined){const b=new T.Box3(),v=V();let lo=0;w.traverse(q=>{if(q.isMesh&&q.geometry&&!(q.material&&q.material.isShaderMaterial)){q.geometry.computeBoundingBox();b.copy(q.geometry.boundingBox);lo=Math.min(lo,b.min.y*(q.scale.y||1)+q.position.y)}});w.userData.bt=Math.max(-1.1,lo)}
    o.wxy=w.position.y;w.updateWorldMatrix(true,false);const s=o.g.scale.x*(o.m.scale.x||1),y0=w.localToWorld(V(0,w.userData.bt,0)).y,fl=(o.f?o.bones.toeL:o.bones.footL)&&M.doll?0:hgt(o.g.position.x,o.g.position.z);w.position.y-=cl((y0-fl-.01)/s,-.1,.42)*W.gd;w.updateWorldMatrix(true,true)}}
  const L=[...HB.map(n=>B[n]),B.upper_armR,o.slot,o.slot2].filter(Boolean);let sv=null;const save=()=>{if(!sv)sv=L.map(b=>b.quaternion.clone())};
  // 고쳐 쥐기: 바로 쥔 손이 거꾸로 쥔 손으로 바뀌는 순간을 부드럽게 이음
  const rk=on&&Z.rvn?Z.rvn.join(''):'';if(W.rk!==undefined&&rk!==W.rk&&W.q&&!inst0(Z)&&rk&&W.rk){W.f=W.q.map(q=>q.clone());W.ft=0;W.fd=0}W.rk=rk;
  // 목표가 한 번에 크게 튀면(손목이 다른 쪽으로 풀릴 때) 그 차이도 같은 방법으로 이음
  const tq=L.map(b=>b.quaternion.clone());if(on&&!inst&&W.tq&&W.tq.length===tq.length&&W.q&&W.q.length===tq.length&&tq.some((q,i)=>q.angleTo(W.tq[i])>.5)){W.f=W.q.map(q=>q.clone());W.ft=0;W.fd=0}W.tq=on?tq:null;
  if(W.f){W.ft+=dt/.55;if(W.ft>=1||W.f.length!==L.length)W.f=null;else{save();if(!W.fd){W.fd=1;W.f.forEach((q,i)=>q.multiply(q1.copy(L[i].quaternion).invert()))}/* 바뀌는 순간의 차이만큼을 얹고 서서히 뺌 */const k=q5(W.ft);L.forEach((b,i)=>{q1.identity().slerp(W.f[i],1-k);b.quaternion.premultiply(q1)})}}
  W.q=(W.q&&W.q.length===L.length?W.q:L.map(()=>new T.Quaternion()));L.forEach((b,i)=>W.q[i].copy(b.quaternion));
  // 시위: 손가락을 시위에 걸고 당김
  const dr=on&&on.dr||0,u=Z?q5((Z.t/Z.T-.45)/.5):0,w1=on&&on.ty==='bo'&&dr?u:0,want=W.dw=inst&&Z&&Z.t>9?w1:(W.dw||0)+(w1-(W.dw||0))*Math.min(1,dt*7);if(want>.01&&B.handR){const w=o.wp,str=w.getObjectByName('string'),ar=w.getObjectByName('arrow'),g=rR(o);if(str&&g){for(const n of FR)if(B[n])L.push(B[n]);if(sv)for(const b of L.slice(sv.length))sv.push(b.quaternion.clone());save();o.g.updateMatrixWorld(true);const os=o.slot,gp=o.gpR,gs_=o.gpRs;o.slot=g;try{if(o.wxg){o.gpR=o.wxg;o.gpRs=g}GRIP.hand(o,'R');o.wxg=o.gpR}finally{o.slot=os;o.gpR=gp;o.gpRs=gs_}
    o.g.updateMatrixWorld(true);if(dr)W.dr=dr;const z=-.12-(W.dr||0)*want,nk=w.localToWorld(V(0,0,z)),up=V(0,1,0).transformDirection(w.matrixWorld),bk=V(0,0,-1).transformDirection(w.matrixWorld);
    for(let i=0;i<4;i++){const a=V(0,1,0).transformDirection(g.matrixWorld),hq=new T.Quaternion().setFromUnitVectors(a,up);q3.identity().slerp(hq,(i<3?.6:.3)*want);wadd(B.handR,q3.clone());const q=B.handR.getWorldQuaternion(new T.Quaternion()),t=pos(B.handR,V()).add(nk).sub(pos(g,V()));reach(B.upper_armR,B.forearmR,B.handR,t,bk.clone().addScaledVector(up,.12+(dr<.1?-.9:0)),want);setW(B.handR,q);
     // 손은 팔뚝과 거의 일자로
     const fa=pos(B.handR,V()).sub(pos(B.forearmR,V())).normalize(),hd=pos(B.f_middle01R||B.f_index01R,V()).sub(pos(B.handR,V())).normalize(),an=hd.angleTo(fa);if(an>.35){q3.setFromUnitVectors(hd,fa);const q0=new T.Quaternion().slerp(q3,(an-.35)/an*want);wadd(B.handR,q0)}}
    const h=w.worldToLocal(pos(g,V()));setStr(str,want>.9?cl(h.z,-.7,-.12):-.12,want>.9?cl(h.y,-.12,.12):0);if(ar){ar.visible=true;ar.position.set(0,want>.9?cl(h.y,-.12,.12)*.5:0,want>.9?cl(h.z,-.7,-.12):-.12)}o.wxd=1;WPOSE.er=h}}
  if(sv)o.wxv=L.map((b,i)=>[b,b.quaternion.clone(),sv[i]])};const inst0=Z=>!Z||Z.first&&Z.t>=9;
 const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{if(!WPOSE.on||!o||!o.bones||!o.slot)return c0(o,x,z,r,sp,dt);undo(o);const q=c0(o,x,z,r,sp,dt);const M=o.mvm;if(M&&M.ps&&(M.ps.on||o.wx&&(o.wx.tw||o.wx.dw>.02||o.wx.gd>.02))&&!o.dead)fin(o,M,Math.min(.1,dt||.016),0);return q};
 if(typeof stand==='function'){const s0=stand;stand=m=>{if(!m||!WPOSE.on)return s0(m);undo(m);const u2=m.slot2&&m.slot2.userData,rv=u2&&u2.rv,W0=m.wx;m.wx=m.wxs||(m.wxs={});const u=s0(m);if(!POSES.dl.on){m.wx=W0;return u}
   try{SWG.run(m,9,0);fin(m,POSES.dl.M,.05,1)}catch(e){console.warn('자세 마무리',e)}return()=>{undo(m);if(m.gsv)GSW.back(m);SWG.back(m);m.wxs=m.wx;m.wx=W0;if(u2)u2.rv=rv;u&&u()}}}
}
