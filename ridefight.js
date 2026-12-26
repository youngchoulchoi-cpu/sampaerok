/* 탄 채로 싸우기: 상체만 적 쪽으로 돌려 베고 쏘며, 탈것도 함께 싸움(반격·돌진). 다리와 안장 자세는 mount.js 의 ride 가 정한 그대로 두고 그 위에 얹음
   바깥에서 쓰는 이름은 RIDEF 하나, 저장값은 S.rf 하나 (0 이면 예전처럼 공격할 때 내림) */
const RIDEF=(()=>{const M_=Math,PI=M_.PI,U=V(0,1,0),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
 const G={ver:1,on:()=>!S||S.rf!==0},HOLD=6.5;
 /* ── 계산에 쓰는 그릇 (매 화면 새로 만들지 않음) ── */
 const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),mB=new T.Matrix4(),F=V(),L=V(),fw=V(),lf=V(),A_=V(),B_=V(),C_=V(),D_=V(),N_=V(),X_=V(),TG=V(),PO=V(),H0_=V(),D0_=V(),Z_=V();
 const turn=(b,ax,w)=>{if(!b||M_.abs(w)<.0015)return;b.updateWorldMatrix(true,false);b.getWorldQuaternion(q1);b.parent.getWorldQuaternion(q3).invert();q2.setFromAxisAngle(ax,w);b.quaternion.copy(q3.multiply(q2).multiply(q1))},
  pos=(b,v)=>{b.updateWorldMatrix(true,false);return v.setFromMatrixPosition(b.matrixWorld)},dirA=(v,a)=>v.set(M_.sin(a),0,M_.cos(a)),leftA=(v,a)=>v.set(M_.cos(a),0,-M_.sin(a));
 /* 무기를 원하는 방향으로: d 는 날이 뻗는 쪽, n 은 베는 면에 수직인 쪽. 손목이 꺾일 수 있는 만큼만 꺾고 나머지는 손안에서 */
 const wpn=(sl,d,n,k)=>{if(!sl)return;const u=sl.userData;if(!u.q)u.q=sl.quaternion.clone();d.normalize();const b=sl.parent;if(typeof GRIP!=='undefined'&&GRIP.wrist)GRIP.wrist(b,sl,d,k);b.updateWorldMatrix(true,false);L.copy(n).addScaledVector(d,-n.dot(d));if(L.lengthSq()<1e-5)L.set(1,0,0).addScaledVector(d,-d.x);L.normalize();Z_.copy(L).cross(d);mB.makeBasis(L,d,Z_);q2.setFromRotationMatrix(mB);b.getWorldQuaternion(q1);q3.copy(q1).invert().multiply(q2);k>=.999?sl.quaternion.copy(q3):sl.quaternion.slerp(q3,k)};
 const arm=(o,s,tg,pole)=>ikB(o.bones['upper_arm'+s],o.bones['forearm'+s],o.bones['hand'+s],tg,pole);
 const st_=o=>o.rf||(o.rf={t:9,d:.5,cb:0,k:1,A:0,a:0,w:0,ya:0,sd:-1,th0:0,pt:-.2,cs:0,off:0,fl:0});
 const mineO=o=>o===P.m,ridden=o=>!!o&&o.rht!==undefined&&now-o.rht<.25;

 /* ── 공격 시작: 나도 남도 motion 을 거치므로 여기 한 곳에서 받음 ── */
 {const m0=motion;motion=(o,c,k)=>{if(ridden(o)&&o.rfK){o.rfK=0;const h=o.rhs;if(h)act(h,o.rf?o.rf.A:h.ry||0);return}const r=m0(o,c,k);if(ridden(o))go(o,k);return r}}
 const go=(o,k,cast)=>{const s=st_(o),me=mineO(o),was=o.rfw>now;s.cb=me&&!cast&&k<3?P.cb||1:k>=3?3:s.cb%3+1;s.k=k;s.cs=cast?1:0;if(me)s.A=P.aimA===undefined?P.r:P.aimA;const ry=o.g.rotation.y,a=wrap(s.A-ry);if(s.w<.02||!was)s.a=a;s.sd=a>.22&&a<2.9?1:-1;s.t=0;s.d=cast?.95:k>=3?.72:me?clamp(P.acd*1.05,.36,.62):.5;s.fr=was?0:1;o.rfw=now+HOLD;if(o.trail&&o.opt.cls===0&&!me)o.trail.on=.5};
 G.go=go;

 /* ── 상체 자세 ── */
 const layer=(o,h,dt)=>{const s=st_(o),B=o.bones,me=mineO(o),c=o.opt.cls,ow=h.ow;o.rhs=h;o.rht=now;const armed=o.wp&&o.wp.parent===o.slot&&o.rfw>now;s.t+=dt;if(o.dead||!B.spine003||!B.upper_armR)return;
  const ry=o.g.rotation.y,sc_=o.g.scale.x;dirA(fw,ry);leftA(lf,ry);if(me&&P.aimT>0&&P.aimA!==undefined&&s.t<1.4)s.A=P.aimA;
  const act_=armed&&s.t<M_.max(s.d+.25,me&&P.aimT>0?1.2:.95);s.w=clamp(s.w+(act_?dt*11:-dt*3.2),0,1);const w=s.w*s.w*(3-2*s.w),raw=wrap(s.A-ry);let da=wrap(raw-s.a);s.a=wrap(s.a+da*M_.min(1,dt*16));const a=s.a;
  const y0=pos(B.upper_armR,A_).y;if(ow)ow.rfy=clamp(y0-hgt(o.g.position.x,o.g.position.z)-1.40,0,60);
  if(w<=0&&!armed){s.off=0;return}
  const u=s.t/s.d,cut=sst(.05,.2,s.t),aft=1-sst(.30,s.d,s.t);
  // 몸통을 적 쪽으로 돌림. 활은 옆으로 서서 왼어깨를 앞세움
  let ya=c===1?clamp(a-.80,-1.45,1.05):clamp(a*.85,-1.15,1.2);if(c!==1&&act_)ya+=(s.cs?0:s.cb===2?-1:1)*(s.sd<0?1:-1)*(-.42+.80*cut)*aft*(s.cb===3?.6:1);s.ya+=(ya-s.ya)*M_.min(1,dt*20);ya=s.ya*w;
  turn(B.spine001,U,ya*.26);turn(B.spine002,U,ya*.34);turn(B.spine003,U,ya*.40);
  // 허리를 숙여 땅에 있는 적에게 닿음
  const reach=c===0&&!s.cs?(s.cb===3?-.18+.62*cut:-.06+.42*cut)*aft+.06:c===1?.06:.10*cut*aft,La=clamp(a,-1.5,1.5);leftA(X_,ry+La);turn(B.spine001,X_,reach*.45*w);turn(B.spine002,X_,reach*.35*w);turn(B.spine003,X_,reach*.2*w);
  // 고개는 적을 끝까지 봄
  const hy=clamp(a-s.ya,-1.15,1.15)*w;turn(B.neck,U,hy*.42);turn(B.head,U,hy*.5);leftA(X_,ry+a);turn(B.neck,X_,(.10-reach*.5)*w);turn(B.head,X_,(.08-reach*.35)*w);
  o.g.updateMatrixWorld(true);
  const dual=o.opt.job===3&&o.slot2,shd=o.opt.job===4,free=c===1?'R':'L';
  // 고삐 쥔 손을 다시 고삐로
  if(!(c===1&&act_)){const rn=pos(h.rein[c===1?1:0],TG).addScaledVector(U,.035).addScaledVector(fw,-.03),e=c===1?-1:1;PO.copy(fw).multiplyScalar(-.5).addScaledVector(lf,e*.6).addScaledVector(U,-.7);if(!dual||!armed)arm(o,free,rn,PO)}
  if(c===1){if(armed)bow(o,s,a,w,ry,h);return}
  if(!armed)return;
  // 어느 손으로 베는지: 쌍검은 번갈아, 마지막은 두 손
  const hands=dual?(s.cs||s.cb===3?'RL':s.cb===2?'L':'R'):'R';
  for(const H of dual?'RL':'R')hand(o,s,H,hands.includes(H)?1:0,a,w,ry,cut,sc_,h,act_)};
 const REST={R:[-.24,-.40,.20],L:[.26,-.38,.18]};
 const hand=(o,s,H,on,a,w,ry,cut,sc_,h,act_)=>{const B=o.bones,e=H==='R'?-1:1,sl=H==='R'?o.slot:o.slot2,c=o.opt.cls,sh=pos(B['upper_arm'+H],A_),la=pos(B['forearm'+H],B_).distanceTo(sh)+pos(B['hand'+H],C_).distanceTo(B_),t=s.t;
  // 쉬는 손: 다리 바깥에서 칼끝을 뒤로 늘어뜨림 / 지팡이는 비스듬히 세움
  const r=REST[H];H0_.copy(sh).addScaledVector(lf,-e*0+r[0]*sc_*.0+e*.20).addScaledVector(U,-.40*sc_).addScaledVector(fw,.20);
  if(c===0)D0_.copy(fw).multiplyScalar(-.55).addScaledVector(U,-.38).addScaledVector(lf,e*.66).normalize();else D0_.copy(fw).multiplyScalar(.30).addScaledVector(U,.95).addScaledVector(lf,e*.18).normalize();
  let k=0;N_.copy(lf);PO.copy(fw).multiplyScalar(-.8).addScaledVector(lf,e*.7).addScaledVector(U,-.3);
  if(on&&w>0){
   // 베는 면: 적이 있는 쪽 세로 면. 목 바로 앞이면 옆으로 비켜 벰
   const sd=s.sd,neck=h.beast&&/ele|turt/.test(h.beast.kind)?.62:.46,ph=sd>0?clamp(a,neck,2.3):clamp(a>2.3?a-2*PI:a,-2.6,-neck);dirA(F,ry+ph);leftA(X_,ry+ph);const out=sd;/* 바깥쪽 */
   if(s.cs){// 춤·노래·축복: 무기를 하늘로 들어 올려 빛을 부름
    k=sst(0,.18,t)*(1-sst(s.d-.32,s.d,t));const sw=M_.sin(t*7)*.12;TG.copy(sh).addScaledVector(U,la*.80).addScaledVector(fw,la*.28).addScaledVector(lf,e*.10+sw*.5);D_.copy(U).addScaledVector(fw,.12).addScaledVector(lf,sw);N_.copy(lf);PO.copy(lf).multiplyScalar(e).addScaledVector(fw,.2).addScaledVector(U,-.3)}
   else if(c===2){// 지팡이: 어깨 뒤로 젖혔다가 적에게 내뻗음
    k=sst(0,.06,t)*(1-sst(s.d*.72,s.d+.18,t));const th=sst(.03,.12,t);TG.copy(sh).addScaledVector(F,la*mix(.12,.86,th)).addScaledVector(U,la*mix(.42,.16,th)).addScaledVector(X_,out*.06);D_.copy(F).multiplyScalar(mix(-.35,.80,th)).addScaledVector(U,mix(.92,.62,th));N_.copy(X_);PO.copy(X_).multiplyScalar(e*.8).addScaledVector(U,-.6).addScaledVector(F,-.2)}
   else{const big=s.cb===3,up=s.cb===2&&!s.fr;
    // 0 머리 위, π/2 앞, π 아래. 1타 내려베기 · 2타 올려베기 · 3타 크게 내려찍기. 처음 뽑을 때는 등 뒤에서 그대로 이어짐
    const T0=s.fr?-2.35:big?-1.15:-.75,T1=big?2.45:2.30,p=big?sst(.04,.205,t):sst(.02,.15,t),th=up?mix(2.45,-.55,p):mix(T0,T1,p),low=sst(1.3,2.5,th),bk=1-sst(-.6,.3,th),st0=sst(0,s.fr?.05:.045,t);k=st0*(1-sst(up?.26:.30,s.d+(up?.05:.16),t));
    const ha=th-.42*(1-low),rr=la*mix(.70,.93,sst(.2,1.3,th)*(1-low*.35));TG.copy(sh).addScaledVector(F,M_.sin(ha)*rr).addScaledVector(U,M_.cos(ha)*rr*.92).addScaledVector(X_,out*(.10+.20*low));if(sd>0&&e<0)TG.addScaledVector(U,.06);
    D_.copy(F).multiplyScalar(M_.sin(th)).addScaledVector(U,M_.cos(th)).addScaledVector(X_,out*(.10+.62*low));N_.copy(X_).multiplyScalar(up?-1:1);PO.copy(lf).multiplyScalar(e*mix(.9,.7,low)).addScaledVector(U,mix(-.15,-.55,low)+bk*.5).addScaledVector(fw,-.35)}
   k*=w;H0_.lerp(TG,k);D0_.lerp(D_.normalize(),k);if(D0_.lengthSq()<.02)D0_.copy(D_);D0_.normalize()}
  // 끝나고 넣을 때: 무기를 어깨 너머로 가져감
  const lft=o.rfw-now;if(lft<.42&&(H==='R'||c===1)&&!act_){const p=sst(.42,.10,lft);TG.copy(sh).addScaledVector(U,la*.52).addScaledVector(fw,-la*.16).addScaledVector(lf,e*.08);D_.copy(U).multiplyScalar(c===0?-.75:.9).addScaledVector(fw,-.45).addScaledVector(lf,-e*.35).normalize();H0_.lerp(TG,p);D0_.lerp(D_,p).normalize();PO.copy(lf).multiplyScalar(e).addScaledVector(U,.35)}
  arm(o,H,X2.copy(H0_),PO);if(sl)wpn(sl,D0_,N_,1);if(H==='R')h.slot=sl};
 const X2=V();
 /* 활: 달리면서도 뒤로도 쏘게. 땅의 적을 향해 활대를 기울임 */
 const bow=(o,s,a,w,ry,h)=>{const B=o.bones,W=o.wp,sl=o.slot,me=mineO(o),t=s.t,str=W.getObjectByName('string'),ar=W.getObjectByName('arrow'),k=w*(1-sst(1.0,1.35,t));if(!sl.userData.q)sl.userData.q=sl.quaternion.clone();const u=sl.userData;h.slot=sl;u.mq=u.mq||u.q.clone();if(ar)ar.visible=false;
  // 쉬는 자세: 활을 무릎 옆에 세워 듦
  const sh=pos(B.upper_armL,A_),la=pos(B.forearmL,B_).distanceTo(sh)+pos(B.handL,C_).distanceTo(B_);H0_.copy(sh).addScaledVector(lf,.22).addScaledVector(U,-.40).addScaledVector(fw,.22);
  let pt=-.16;if(me&&tgt&&!gone(tgt)){const d=M_.hypot(tgt.x-P.x,tgt.z-P.z);pt=clamp(M_.atan2(hgt(tgt.x,tgt.z)+(tgt.boss?2.6:1.1)-sh.y,M_.max(.8,d)),-1.1,.7)}s.pt+=(pt-s.pt)*.2;
  dirA(F,ry+a).multiplyScalar(M_.cos(s.pt));F.y=M_.sin(s.pt);TG.copy(sh).addScaledVector(F,la*.97);PO.copy(lf).multiplyScalar(.5).addScaledVector(U,-.8);const lft=o.rfw-now;if(lft<.42&&k<.02){const p=sst(.42,.1,lft);D_.copy(sh).addScaledVector(U,la*.5).addScaledVector(fw,-la*.15);H0_.lerp(D_,p)}
  H0_.lerp(TG,k);arm(o,'L',X2.copy(H0_),PO);
  leftA(L,ry+a);const s0=X_.copy(U).addScaledVector(L,-.46).addScaledVector(F,-F.y).normalize();N_.copy(L);D0_.copy(fw).multiplyScalar(.42).addScaledVector(U,.86).addScaledVector(lf,.12).normalize().lerp(s0,k).normalize();
  // 활대는 위로, 시위는 몸 쪽
  B.handL.updateWorldMatrix(true,false);D_.copy(fw).lerp(F,k).normalize();Z_.copy(D_).addScaledVector(D0_,-D_.dot(D0_)).normalize();L.copy(D0_).cross(Z_);mB.makeBasis(L,D0_,Z_);q2.setFromRotationMatrix(mB);B.handL.getWorldQuaternion(q1);sl.quaternion.copy(q1.invert().multiply(q2));sl.updateWorldMatrix(true,true);
  if(k<=.01){if(str)setStr(str,-.12,0);arm(o,'R',pos(h.rein[1],TG).addScaledVector(U,.035),PO.copy(lf).multiplyScalar(-.6).addScaledVector(fw,-.5).addScaledVector(U,-.7));return}
  // 오른손: 시위를 턱까지 당겼다 놓고, 이어 쏠 때는 다시 메김
  const rel=t>.14&&t<.36,p=t<=.14?1:rel?1:sst(.40,.86,t)*.85,hd=pos(B.head,A_);TG.copy(hd).addScaledVector(F,rel?-.10:.07).addScaledVector(L,rel?-.24:-.07).addScaledVector(U,-.03);D_.set(0,0,-.14);W.localToWorld(D_);D_.lerp(TG,rel?1:p);
  C_.copy(pos(B.handR,C_)).lerp(D_,k);dirA(PO,ry+a).multiplyScalar(-.75).addScaledVector(L,-.75).addScaledVector(U,.18);arm(o,'R',X2.copy(C_),PO);
  if(!rel&&k>.6){pos(B.handR,C_);W.worldToLocal(C_);const z=clamp(C_.z,-.62,-.12);if(str)setStr(str,z,clamp(C_.y,-.1,.1));if(ar&&t<.14||ar&&t>.62){ar.visible=true;ar.position.set(0,clamp(C_.y,-.1,.1)*.5,z)}}else if(str)setStr(str,-.12+(rel&&t<.26?M_.sin(now*90)*.02:0),0)};
 {const r0=ride;ride=(o,h,dt)=>{r0(o,h,dt);if(!h.ow||o.opt.low||o.opt.mob)return;layer(o,h,dt);o.g.updateMatrixWorld(true)}}
 {const d0=mDetach;mDetach=ow=>{const o=ow.m;if(o){o.rhs=null;o.rht=undefined;o.rfw=0;if(o.rf){o.rf.w=0;o.rf.t=9}}ow.rfy=0;return d0(ow)}}
 // 탄 동안에는 뛰어오르기·돌아 베기 같은 온몸 동작이 탈것을 돌리지 않게
 {const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{if(ridden(o)){if(o.mv)o.mv=null;o.tw=0}return c0(o,x,z,r,sp,dt)}}

 /* ── 탈것 움직임 얹기: 앞발 들기 · 뒷발차기 · 할퀴기 · 물기 · 들이받기 · 숨결 ── */
 const HN={fl:[['horse_018','horse_019','horse_020','horse_021'],['horse_023','horse_024','horse_025','horse_026']],hl:[['horse_039','horse_040','horse_041','horse_042'],['horse_034','horse_035','horse_036','horse_037']],nk:'horse_02',nk2:'horse_03',hd:'horse_04'},
  BN={fl:[['fl1L','fl2L','fl3L','fl4L'],['fl1R','fl2R','fl3R','fl4R']],hl:[['hl1L','hl2L','hl3L','hl4L'],['hl1R','hl2R','hl3R','hl4R']],nk:'neck',nk2:null,hd:'head'};
 const KIND=id=>{const b=MT[id].bst;if(!b)return MT[id].fx==='cloud'&&MT[id].scales?'breath':'hoof';return/tiger|lion|haetae/.test(b)?'claw':b==='bear'?'maul':/wolf|fox/.test(b)?'bite':b==='phoenix'?'gust':b==='elephant'?'tusk':b==='turtle'?'ram':b==='girin'?'breath':/camel/.test(b)?'hoof':'ram'},HOOF=/deer|goat|bull|camel|girin/;
 G.kind=KIND;
 // 지금부터 h 가 A 방향의 적에게 반격
 const act=(h,A)=>{const ry=h.g.rotation.y,a=wrap(A-ry),b=MT[h.id].bst;let k=KIND(h.id);if(M_.abs(a)>1.95&&(!b||HOOF.test(b)||/boar|ele/.test(b)))k='kick';h.ca={t:0,k,a,s:a>=0?1:-1,d:k==='maul'||k==='breath'||k==='hoof'?.98:k==='gust'?.95:.78,fx:0};const me=h.me,p=me?{}:{x:h.g.position.x,z:h.g.position.z};if(b)SB&&smp('ro',{...p,v:.6,r:/wolf|fox|boar|goat|deer/.test(b)?1.35:b==='phoenix'?1.6:1,gap:.8});else typeof SFX.neigh==='function'&&me&&SFX.neigh();return h.ca};
 G.act=act;
 const tap=(x,z,k,c)=>{const y=hgt(x,z)+1;flare(x,y,z,k,c,.14);ringP(x,y,z,k*1.2,c,.22);for(let i=0;i<7*Q;i++)part(x,y,z,rnd(-5,5),rnd(0,4),rnd(-5,5),rnd(.18,.34),rnd(.06,.12),c,9,2,1)};
 const bump=(t,a,b,c)=>sst(0,a,t)*(1-sst(b,c,t)),pivot=(h,p,z)=>{// 앞뒤 발굽을 땅에 둔 채 몸을 세움. p 가 +면 앞이 들림
   const g=h.g,s=g.scale.x||1,r=g.rotation.y;g.rotation.x-=p;const y=M_.sin(p)*-z*s,dz=(1-M_.cos(p))*z*s;g.position.y+=y;g.position.x+=M_.sin(r)*dz;g.position.z+=M_.cos(r)*dz};
 const bn=(h,n)=>n?h.b[n]:null;
 const pose=(h,dt)=>{const c=h.ca;if(!c)return;c.t+=dt;const t=c.t,D=c.d;if(t>=D){h.ca=null;return}const g=h.g,ry=g.rotation.y,q=h.beast?BN:HN,W=clamp((D-t)/.12,0,1),i0=c.s>0?0:1,fl=q.fl[i0],f2=q.fl[1-i0],yaw=clamp(c.a,-1.1,1.1);leftA(X2,ry);
  const leg=(l,a,b,cc)=>{turn(h.b[l[0]],X2,a);turn(h.b[l[1]],X2,b);turn(h.b[l[2]],X2,cc||0)},nod=(a,b)=>{turn(bn(h,q.nk),X2,a);if(q.nk2)turn(bn(h,q.nk2),X2,a*.4);turn(bn(h,q.hd),X2,b)},look=k=>{turn(bn(h,q.nk),U,yaw*.55*k);turn(bn(h,q.hd),U,yaw*.4*k)},move=(z,x=0)=>{g.position.x+=M_.sin(ry)*z+M_.cos(ry)*x;g.position.z+=M_.cos(ry)*z-M_.sin(ry)*x};
  if(c.k==='hoof'||c.k==='breath'){// 앞발을 들고 일어섰다가 두 발로 내리찍음
   const e=bump(t,.30,.42,.66),st=sst(.40,.58,t)*(1-sst(.66,.9,t)),pr=c.k==='breath'?.34:.60;pivot(h,pr*e,-.62);g.updateMatrixWorld(true);const pw=M_.sin(t*22)*.16*e;leg(fl,-(1.05+pw)*e-.25*st,1.35*e,.5*e);leg(f2,-(.78-pw)*e-.15*st,1.55*e,.6*e);for(const l of q.hl)leg(l,.30*e,-.34*e,.20*e);nod(.34*e-.18*st,.16*e+(c.k==='breath'?-.32*bump(t,.34,.7,.9):0));look(.8*W*sst(0,.15,t))}
  else if(c.k==='kick'){// 고개를 숙이고 뒷발로 걷어참
   const e=bump(t,.18,.36,.62),x=bump(t-.12,.12,.16,.34);pivot(h,-.34*e,.55);g.updateMatrixWorld(true);for(const[i,l]of q.hl.entries())leg(l,(1.05-.18*i)*x-.45*e*(1-x),(h.beast?-.7:-.75)*e*(1-x)+.10*x,.55*e*(1-x));for(const l of q.fl)leg(l,.20*e,-.22*e,0);nod(.36*e,.10*e)}
  else if(c.k==='claw'||c.k==='maul'){// 앞발을 들어 어깨로 휘둘러 할큄. 곰은 일어서서 두 번
   const m=c.k==='maul',t2=m&&t>.44?t-.36:t,l=m&&t>.44?f2:fl,sg=(m&&t>.44?-1:1)*c.s,r=bump(t,m?.24:.16,m?.66:.40,D-.06),up=bump(t2,.17,.20,.34),sw=sst(.18,.32,t2)*(1-sst(.40,.62,t2));pivot(h,(m?.50:.24)*r,-.60);move(.30*bump(t,.24,.42,D-.05));g.updateMatrixWorld(true);if(m)for(const l of q.hl)leg(l,.32*r,-.3*r,.1*r);turn(h.b.chest,U,sg*(.24*up-.30*sw));if(m)leg(l===fl?f2:fl,-.7*r,.7*r,.2*r);leg(l,-1.45*up-1.15*sw,1.05*up-.15*sw,-.4*up+.25*sw);dirA(F,ry);turn(h.b[l[0]],F,-sg*(.62*up-.75*sw)*-1);nod(-.14*r+.20*sw,-.10*r);look(.9*r)}
  else if(c.k==='bite'){// 낮게 웅크렸다 튀어 나가 물고 흔듦
   const cr=bump(t,.12,.16,.26),l=bump(t-.14,.13,.26,.52),sh=M_.sin((t-.28)*34)*bump(t-.28,.06,.2,.32);pivot(h,.16*l-.05*cr,-.55);move(-.12*cr+.55*l);g.position.y+=.10*M_.sin(clamp((t-.14)/.28,0,1)*PI)-.06*cr;g.updateMatrixWorld(true);leg(fl,-.75*l,.55*l,0);leg(f2,-.55*l,.5*l,0);nod(.30*cr-.10*l,.18*cr-.30*bump(t-.1,.12,.16,.22)+.22*l);look(1*sst(0,.15,t)*W);turn(h.b.head,U,sh*.34);dirA(F,ry);turn(h.b.head,F,sh*.3)}
  else if(c.k==='ram'||c.k==='tusk'){// 뿔을 낮춰 들이받고 치켜올림
   const cr=bump(t,.18,.24,.38),l=bump(t-.18,.14,.26,.5),up=bump(t-.32,.12,.2,.40);if(c.k==='tusk')pivot(h,.20*bump(t,.22,.3,.46),-.9);else pivot(h,-.05*cr+.10*up,-.55);move(-.14*cr+(c.k==='tusk'?.4:.55)*l);g.updateMatrixWorld(true);nod((h.beast&&h.beast.kind==='turt'?.30:.50)*cr+.30*l-(c.k==='tusk'?.42:.72)*up,.40*cr+.20*l-(c.k==='tusk'?.2:.42)*up);look(.9*sst(0,.18,t)*W);if(c.k==='tusk'){leg(fl,-.7*bump(t,.2,.28,.42),.8*bump(t,.2,.28,.42),0)}else{leg(fl,-.4*l,.2*l,0);for(const l_ of q.hl)leg(l_,.22*l,0,0)}}
  else if(c.k==='gust'){// 날개를 활짝 펴 내리쳐 바람을 일으키고 불을 뿜음
   const e=bump(t,.22,.62,D),b1=M_.sin(clamp(t/.5,0,1)*PI*2),z=e;pivot(h,.30*e,-.3);g.position.y+=.35*e;g.updateMatrixWorld(true);if(h.b.wgL)for(const[k,s]of[['L',1],['R',-1]]){const w=h.b['wg'+k],x=h.b['wh'+k];w.rotation.set(0,mix(w.rotation.y,0,z),mix(w.rotation.z,s*(.75*b1+.15),z));x.rotation.set(0,mix(x.rotation.y,0,z),mix(x.rotation.z,s*(.55*M_.sin(clamp(t/.5,0,1)*PI*2-.7)+.1),z))}nod(-.25*bump(t,.2,.3,.45)+.30*bump(t-.3,.12,.4,.6),-.1*e);look(.9*e)}
  if(h.b.wgL&&(c.k==='claw')){const e=bump(t,.18,.42,D);for(const[k,s]of[['L',1],['R',-1]]){const w=h.b['wg'+k],x=h.b['wh'+k];w.rotation.set(0,mix(w.rotation.y,0,e),mix(w.rotation.z,s*(.7-1.2*sst(.2,.4,t)),e));x.rotation.set(0,mix(x.rotation.y,0,e),mix(x.rotation.z,s*.2,e))}}
  h.g.updateMatrixWorld(true);if(!c.fx&&t>=(c.k==='maul'?.28:c.k==='hoof'?.50:c.k==='kick'?.20:c.k==='ram'||c.k==='tusk'?.34:c.k==='breath'?.40:c.k==='gust'?.34:.27)){c.fx=1;hitAt(h,c)}
  if(c.k==='breath'&&t>.38&&t<.82||c.k==='gust'&&t>.36&&t<.8)breath(h,c,dt)};
 const breath=(h,c,dt)=>{const d=MT[h.id],b=h.head||h.b.horse_04;pos(b,A_);const A=h.g.rotation.y+c.a*.9,sc_=h.g.scale.x;A_.x+=M_.sin(A)*.62*sc_;A_.z+=M_.cos(A)*.62*sc_;const cl=d.fx==='fire'?[0xff5a14,0xffb040,0xffe090]:d.fx==='leaf'?[0xffd870,0xfff4c8,0xffb860]:[0x7fe8ff,0xd8f8ff,0xffe08a];const fr_=d.fx==='fire';let n=dt*(fr_?130:110)*Q;while(n>0&&(n>=1||Math.random()<n)){n--;const s=A+rnd(-.22,.22),v=rnd(9,15);part(A_.x,A_.y+rnd(-.05,.1),A_.z,M_.sin(s)*v,rnd(-4.2,-1.8),M_.cos(s)*v,rnd(.22,.38),fr_?rnd(.26,.55):rnd(.14,.38),cl[M_.floor(rnd(3))],0,1.2,fr_?Math.random()<.45?2:0:Math.random()<.3?1:0)}};
 const hitAt=(h,c)=>{const A=h.g.rotation.y+c.a,x=h.g.position.x+M_.sin(A)*2.1,z=h.g.position.z+M_.cos(A)*2.1,y=hgt(x,z),d=MT[h.id],C=d.glow||0xffd8a0,k=c.k;
  if(k==='claw'||k==='maul'||k==='bite'){for(let i=0;i<3;i++)slash(x-M_.sin(A)*.7,y+1.0+(i-1)*.20,z-M_.cos(A)*.7,1.15,A,.08+i*.04,i===1?0xffffff:C,.20,c.s*.75);tap(x,z,1.2,C)}
  else if(k==='hoof'||k==='tusk'){wave(x,z,3,C,.35);dust(x,z,1.5,10,0x9a8a70);for(let i=0;i<8*Q;i++)part(x,y+.1,z,rnd(-3,3),rnd(2,5),rnd(-3,3),rnd(.3,.6),rnd(.06,.13),0x6a5a46,11,.6,4);if(h.me)shake=M_.max(shake,.22)}
  else if(k==='gust'||k==='breath'){wave(x,z,3.6,C,.45);flash(x,y+1,z,C,4,.3);if(k==='gust')for(let i=0;i<18*Q;i++){const a=A+rnd(-.7,.7),v=rnd(6,12);part(h.g.position.x+M_.sin(a),y+rnd(.2,1.6),h.g.position.z+M_.cos(a),M_.sin(a)*v,rnd(0,1.5),M_.cos(a)*v,rnd(.3,.6),rnd(.4,.8),0xcfc4b0,0,1.6,3)}}
  else{tap(x,z,1.4,C);dust(x,z,1.1,6,0x9a8a70)}
  if(h.me)cDmg(h,c,A)};
 // 피해: 주인 공격력이 기준이고 등급이 높을수록 조금 더 셈
 const cDmg=(h,c,A)=>{const r=MT[h.id].r,mul=.70+.13*r,wide=c.k==='gust'||c.k==='breath'||c.k==='hoof'||c.k==='tusk';SFX.hit(0,1,{x:P.x+M_.sin(A)*2,z:P.z+M_.cos(A)*2});let n=0;for(const m of all()){if(m.shield)continue;const d=td(m),a=M_.abs(wrap(M_.atan2(m.x-P.x,m.z-P.z)-A));if(d>(wide?3.9:3.3)||a>(wide?1.0:.75))continue;if(++n>(wide?5:2))break;deal(m,mul,{gu:1,rm:1,s:MT[h.id].fx==='fire'&&wide?'burn':undefined});if(!m.boss&&!m.peer&&!m.dead){m.push=wide?2:1.4;m.stun=M_.max(m.stun||0,.6)}}if(n){num(P.x,hgt(P.x,P.z)+3.1,P.z,'탈것 반격','#ffd9a0',17)}};
 {const a0=mAnim;mAnim=(h,sp,dt)=>{a0(h,h.tsp>sp?h.tsp:sp,dt);if(h.hop>0){h.hop-=dt;h.g.position.y+=M_.sin(clamp(1-h.hop/.46,0,1)*PI)*.55;pivot(h,.16*M_.sin(clamp(1-h.hop/.46,0,1)*PI*2),0)}if(h.ca&&h.ow)pose(h,dt||0)}}

 /* ── 반격 부르기: 맞으면 확률과 쉬는 시간으로 ── */
 let cT=-9;G.counter=(A)=>{const h=P.hs;if(!h||h.ca)return false;cT=now;act(h,A);P.acts=M_.floor(P.acts||0)+1;P.ak=1.5;P.rfa=enc(wrap(A-P.r));dirty=1;return true};
 const enc=a=>M_.round((.5+wrap(a)/(2*PI)*.96)*100)/100,dec=f=>(f-.5)/.96*2*PI;
 {const h0=hurt;hurt=(d,f)=>{const a=P.hp+(P.sh>0?P.sh:0);h0(d,f);if(!P.mt||!P.hs||P.dead||P.fh>2.6||!G.on()||P.hp+(P.sh>0?P.sh:0)>=a)return;P.rfT=now;const r=MT[P.mt].r;if(now-cT<3.4-.2*r||Math.random()>.36+.03*r)return;let n=f&&peers.get(f)||null,b=4.4;if(!n)for(const m of all())if((m.agr||m.boss||m.peer)&&td(m)<b){b=td(m);n=m}if(n&&td(n)<4.4)G.counter(M_.atan2(n.x-P.x,n.z-P.z))}}

 /* ── 떨어지는 규칙: 잔매에는 버티고 강한 한 방에만 ── */
 mountHit=d=>{if(P.mt&&d>st.hp*(.17+.05*MT[P.mt].r)){log('강한 공격에 탈것에서 떨어졌습니다.');mountOff(1)}};

 /* ── 공격: 탄 채 속도 12% 느리게, 달리며 치면 10% 더 ── */
 {const a0=attack;attack=()=>{const r=a0();if(r&&P.mt){P.acd/=.88;P.rfT=now}return r}}
 {const s0=swing;swing=k=>{const r=s0(k);P.rfa=P.mt?enc(wrap((P.aimA===undefined?P.r:P.aimA)-P.r)):0;return r}}
 {const d0=deal;deal=(m,mul,o)=>d0(m,P.mt&&P.sp>3&&!(o&&(o.rm||o.gu||o.tick))?mul*1.1:mul,o)}
 {const u0=useSkill;useSkill=i=>{const r=u0(i);if(r&&P.mt){P.rfT=now;if(S.cls===0&&i===0&&P.sp<2&&tgt&&!gone(tgt)&&P.aimA!==undefined){P.r=wrap(P.aimA+.42);P.rvT=.3}}return r}}
 {const b0=bufCast;bufCast=i=>{const r=b0(i);if(r&&P.mt&&P.m&&ridden(P.m)){P.acts=(P.acts||0)+1;P.ak=2;P.rfa=.5;P.rfT=now;go(P.m,2,1)}return r}}

 /* ── 회피: 직접 누르면 내리면서 구르고, 자동 전투의 장판 피하기는 탈것이 뛰어 비킴 ── */
 let inP=0;const roll=f=>(...a)=>{if(!P.mt||P.dead||P.dgc>0||!P.m)return f(...a);if(inP&&G.on()){const r=P.r;f(...a);P.r=r;if(P.m){P.m.hit=null;P.m.lock=0}if(P.hs)P.hs.hop=.46;return}mountOff();mCd=M_.max(mCd,1.2);return f(...a)};
 dodge=roll(dodge);dodgeTo=roll(dodgeTo);

 /* ── 매 순간: 제자리에서 싸울 때는 적이 무기 쪽 옆에 오게 탈것이 걸어서 돌고, 달릴 때는 부딪힌 적을 넘어뜨림 ── */
 let tv=0,cg=0;const tick_=dt=>{const h=P.hs;if(!P.mt||!h||P.dead){tv=0;return}
  if(P.aimT>0&&!gone(tgt))P.aimA=M_.atan2(tgt.x-P.x,tgt.z-P.z);
  const fight=G.on()&&(P.aimT>0||P.m&&P.m.rf&&P.m.rf.t<1.1&&!gone(tgt)),stay=P.sp<.5&&!(P.rl>0);let want=0;if(fight&&stay&&!h.ca&&P.aimA!==undefined){const id=S.cls===1?.55:-.62,e=wrap(P.aimA-P.r-id),ae=M_.abs(e);if(tv||ae>.55)want=ae<.10?0:clamp(e*3.2,-2.3,2.3)}
  tv+=(want-tv)*M_.min(1,dt*7);if(M_.abs(tv)<.05&&!want)tv=0;if(!stay)tv=0;else if(tv)P.r=wrap(P.r+tv*dt);h.tsp=M_.abs(tv)*.95;
  const r=MT[P.mt].r,c=mTr('charge');cg-=dt;if(P.fh>1.8||!G.on()&&!c||cg>0||P.sp<(c?5:8.2)||path.length&&!c&&!units.some(m=>m.agr&&!m.dead&&td(m)<4))return;const sc_=h.g.scale.x,s=M_.sin(P.r),q=M_.cos(P.r);let n=0;
  for(const m of units){if(m.dead||m.ally||m.peer||m.wall||(m.rfh||0)>now)continue;const x=m.x-P.x,z=m.z-P.z,f=x*s+z*q,l=M_.abs(x*q-z*s);if(f<-.3||f>2.1*sc_+.3||l>.95*sc_)continue;m.rfh=now+1.4;n++;const big=m.boss||m.elite||(m.scale||1)>1.3,mul=(.40+.08*r)*clamp(P.sp/11,.7,1.35)+(c?(60+c*40)/100:0);deal(m,mul,{gu:1,rm:1});tap(m.x,m.z,1.4,0xffd090);if(!m.dead&&!m.boss){m.px=s*.55+(x*q-z*s>0?q:-q)*.8;m.pz=q*.55+(x*q-z*s>0?-s:s)*.8;m.push=big?1.4:3;m.stun=big?.6:1.35;if(!big)down(m)}}
  if(n){cg=.12;SFX.hit(1,1,{x:P.x,z:P.z});dust(P.x+s*1.4,P.z+q*1.4,1.3,7,0x9a8a70);shake=M_.max(shake,.18);if(!c||P.sp>8)num(P.x,hgt(P.x,P.z)+3,P.z,'돌진','#ffe0a0',17)}};
 const DN=new Set(),down=m=>{if(!m.o||m.o.dead||!m.o.act.die)return;strike(m.o,'die',1.7,.05,1.05);DN.add(m)};G.down=down;
 {const u0=unitTick;unitTick=(u,dt)=>{u0(u,dt);if(DN.size&&DN.has(u)){const o=u.o;if(!o||u.dead||!(o.hit==='die')){DN.delete(u);if(o&&!u.dead)o.fd=.5}else u.stun=M_.max(u.stun,.12)}}}
 {const p0=player;player=dt=>{inP=1;try{p0(dt)}finally{inP=0}if(S&&started)tick_(dt)}}

 /* ── 다른 접속자: 공격 번호의 소수 자리에 겨눈 쪽을 담아 보냄. 옛 판은 번호가 바뀐 것만 보므로 그대로 동작 ── */
 G.peer=(o,q,k)=>{const f=typeof q.a==='number'&&isFinite(q.a)?q.a-M_.floor(q.a):0;if(!o.m)return o.r;const r=nn(q.r,-99,99);let A=r;if(o.hs&&f>.005){A=wrap(r+dec(f));const s=st_(o.m);s.A=A;if(M_.abs(k-1.5)<.01)o.m.rfK=1}else if(o.m.rf)o.m.rf.A=A;return A};

 /* ── 탈것 창 ── */
 {const v0=mountView,a0=mountAct;mountView=()=>{const on=G.on();return v0().replace('<div class="row"><button data-a="mauto"',`<p class="stat">${on?'탄 채로 싸웁니다. 공격 속도는 12% 느려지지만 <b>달리며 치면 피해 +10%</b>, 맞으면 <b>탈것이 반격</b>하고, 빠르게 달려 부딪히면 적을 넘어뜨립니다. 아주 강한 공격을 맞거나 회피를 누르시면 내립니다.':'공격하시면 탈것에서 내려 싸웁니다.'}</p><div class="row"><button data-a="mrf" data-k="0" aria-pressed="${on}" ${on?'class="p"':''}>탄 채로 싸우기 ${on?'켜짐':'꺼짐'}</button><button data-a="mauto"`)};
  mountAct=(a,k)=>{if(a!=='mrf')return a0(a,k);S.rf=G.on()?0:1;SFX.ui();save();return true}}
 return G})();
