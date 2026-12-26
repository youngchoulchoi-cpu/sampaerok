/* 하늘을 나는 탈것: 발 구르기 → 도약 → 날갯짓 → 활공 · 선회 → 착륙. 비행선은 높이(P.fa 절대, P.fh 땅에서)만 새로 두고 나머지는 원래 탈것 움직임을 그대로 씀
   바깥에서 쓰는 이름은 FLY 하나. 다른 접속자에게는 탈것 번호의 소수 자리로 높이를 알림(옛 판은 소수를 버리므로 그대로 동작) */
const FLY=(()=>{const M_=Math,PI=M_.PI,U=V(0,1,0),CAP=45,mix=(a,b,k)=>a+(b-a)*k,sm_=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},X_=V(),F_=V(),A_=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();
 /* 날개가 있는 탈것만: 비호와 주작. 날개 없는 말이나 짐승은 땅에서만 달림 */
 MT.forEach((d,i)=>{if(d&&d.wing)d.fly=1});
 const CAN=id=>!!(id&&MT[id]&&MT[id].fly),kindOf=id=>{const b=MT[id].bst;return b==='phoenix'?'bird':b?'cat':'drake'};
 const G={CAN,up:0,dn:0};P.fh=0;P.fa=0;P.fv=0;P.fs=0;P.fd=0;P.fpt=0;P.fall=0;
 const TWon=()=>typeof TW!=='undefined'&&TW.on,SGon=()=>typeof SG!=='undefined'&&SG.on,ban=()=>RD.on||PV.on||TWon()||SGon()||P.x>490,cap=()=>SGon()?2.2:CAP,air=()=>P.fs>=2,g0=(x,z)=>M_.max(hgt(x,z),-2.4);
 const near_=(x,z)=>typeof PFX!=='undefined'&&PFX.near?PFX.near(x,z):OBS;
 /* 그 자리를 넘으려면 땅에서 얼마나 떠야 하는지: 나무·집·바위는 기록된 높이로, 성벽은 넉넉히 */
 const clear_=(x,z)=>{let c=0;for(const o of near_(x,z)){const dx=o[0]-x,dz=o[1]-z,r=o[2]+1;if(dx*dx+dz*dz<r*r){const h=o[3]===undefined?(o[2]<1.45||o[2]>1.55?9:5.5):o[3];if(h>c)c=h}}if(!walk(x,z)){const d=M_.hypot(x,z);let w=d>28&&d<41;if(!w)for(const k of NK){const q=M_.hypot(x-NAT[k].x,z-NAT[k].z);if(q>18&&q<32)w=true}c=M_.max(c,w?10:1.2)}return c};
 const spotOK=(x,z)=>walk(x,z)&&hgt(x,z)>-2.3&&!near_(x,z).some(o=>M_.hypot(o[0]-x,o[1]-z)<o[2]+.7);
 const landAt=(x,z)=>{if(spotOK(x,z))return[x,z];for(let r=2;r<150;r+=r<24?2:5){const n=M_.max(10,M_.ceil(r*1.1)),a0=P.r;for(let i=0;i<n;i++){const a=a0+(i%2?1:-1)*M_.ceil(i/2)*2*PI/n,X=x+M_.sin(a)*r,Z=z+M_.cos(a)*r;if(M_.abs(X)<XW.MW-20&&M_.abs(Z)<XW.MW-20&&X<480&&spotOK(X,Z))return[X,Z]}}return null};
 const turn=(b,ax,w)=>{if(!b||M_.abs(w)<.0015)return;b.updateWorldMatrix(true,false);b.getWorldQuaternion(q1);b.parent.getWorldQuaternion(q3).invert();q2.setFromAxisAngle(ax,w);b.quaternion.copy(q3.multiply(q2).multiply(q1))};

 /* ── 뜨고 내리기 ── */
 let px_=0,pz_=0,sw_=0,tk=0,FT=null,auto_=0,LP=null,off_=0,dv=null,dvC=-9,lowT=-99,aaT=0,sentH=0,hint=0,edge=-9,fight=-9,thr=0,rt_=null,exH=0;
 const reset=()=>{P.fs=0;P.fh=0;P.fv=0;P.fa=hgt(P.x,P.z);tk=0;FT=null;auto_=0;LP=null;off_=0;dv=null};
 const rise=(a)=>{if(P.fs||!CAN(P.mt)||!P.hs||P.dead||ban())return false;P.fs=1;tk=0;auto_=a?1:0;P.fa=hgt(P.x,P.z);return true};
 const sink_=()=>{if(P.fs!==2)return;FT=null;P.fs=3;LP=null};
 const touch=()=>{const y=hgt(P.x,P.z),big=P.fv<-5;P.fs=0;P.fh=0;P.fv=0;P.fa=y;FT=null;auto_=0;LP=null;dust(P.x,P.z,1.5,big?16:9,0x9a8a70);wave(P.x,P.z,big?4:2.6,MT[P.mt]&&MT[P.mt].glow||0xffffff,.35);if(P.hs)P.hs.sq=.34;SFX.hoof&&SFX.hoof(1);dirty=1;if(off_){off_=0;const c=mountOff,w=sw_;sw_=0;c();if(w)later(()=>{if(!P.mt&&!P.dead&&S.mt===w){mCd=0;mountOn(w)}},.35)}};
 G.rise=rise;G.land=sink_;G.reset=reset;
 const tick_=dt=>{const h=P.hs;P.fd+=((air()?M_.min(8.5,1.2+P.fh*.2):0)-P.fd)*M_.min(1,dt*1.8);P.fpt+=((air()?clamp((P.fh-3)*.0105,0,.36):0)-P.fpt)*M_.min(1,dt*1.6);
  if(P.fall>0){exH+=22*dt;P.fall=M_.max(0,P.fall-exH*dt)}else exH=0;
  if(!P.mt||!CAN(P.mt)||P.dead||ban()){if(P.fs||P.fh){if(P.dead&&P.fh>1&&!ban())P.fall=P.fh;reset()}btns(0);return}
  btns(1);if(!h)return;const g=g0(P.x,P.z),C=cap(),me=G.up?1:G.dn?-1:0,melee=S.cls===0;
  if(me>0&&!P.fs)rise(0);
  // 스스로 날아오르는 일은 없음: 오르기를 누를 때만 뜸. 귀환·이동으로 자리가 확 바뀌거나 탈것을 바꾸면 땅으로
  if(P.fs){if(M_.hypot(P.x-px_,P.z-pz_)>40){reset();px_=P.x;pz_=P.z;return}if(S.mt&&S.mt!==P.mt&&MT[S.mt]&&P.fs===2&&!off_){sw_=S.mt;off_=1;path=[];sink_()}}px_=P.x;pz_=P.z;
  if(P.fs===1){tk+=dt;P.fh=0;if(tk>=.36){P.fs=2;P.fa=g;P.fv=C<5?2.5:8;FT=auto_?14:null;SFX.wind();dust(P.x,P.z,2,16,0x9a8a70);wave(P.x,P.z,4,MT[P.mt].glow||0xffffff,.45)}return}
  if(!P.fs)return;
  let vT=0;const v=P.sp||0,s=M_.sin(P.r),c=M_.cos(P.r);
  if(me){auto_=0;FT=null;if(me>0){if(P.fs===3)P.fs=2;LP=null;off_=0;lowT=-99}}
  if(path.length&&P.fs===2){P.stk=0;const e=path[path.length-1],L=M_.hypot(e[0]-P.x,e[1]-P.z);if(path.length>1&&P.fh>6)path=[e];if(auto_||FT!==null)FT=clamp((L-6)*.55,1.6,14)}
  else if(auto_&&P.fs===2&&!path.length&&!(P.rl>0))sink_();
  if(!dv&&P.fs===2&&!me&&!path.length&&(auto||P.chase||P.hot>now)&&!gone(tgt)&&!tgt.wall&&melee&&td(tgt)<P.fh*.8+4)down_(tgt);
  if(me<0&&P.fs===2&&!spotOK(P.x,P.z)&&P.fh<clear_(P.x,P.z)+2.6)sink_();
  if(!dv&&P.fs===2&&auto&&!me&&FT===null&&lowT>0&&now>lowT+1.5&&P.fh<2.2&&!path.length&&gone(tgt)){lowT=-99;sink_()}
  if(dv)dive(dt);
  else if(P.fs===3){// 착륙: 발 디딜 곳으로 미끄러지듯
   if(!LP)LP=landAt(P.x+s*v*.5,P.z+c*v*.5)||landAt(P.x,P.z);if(!LP){P.fs=2;FT=M_.max(6,P.fh);log('이 근처에는 내려앉을 자리가 없습니다.')}else{const dx=LP[0]-P.x,dz=LP[1]-P.z,L=M_.hypot(dx,dz),sp=clamp(L*1.5,0,11);if(L>.25){const k=M_.min(1,sp*dt/L);P.x+=dx*k;P.z+=dz*k;if(L>2.5&&!(P.aimT>0)){P.r=wrap(P.r+clamp(wrap(M_.atan2(dx,dz)-P.r),-2.4*dt,2.4*dt));P.sp=M_.max(P.sp,sp)}}const t=L>3?M_.max(clear_(P.x,P.z)+1.5,L*.45):0;vT=clamp((t-P.fh)*2.2,-9,5);if(L<=3)vT=M_.min(vT,-1.1)}}
  else if(me)vT=me>0?7.5:-9;
  else if(FT!==null)vT=clamp((FT-P.fh)*1.4,-7,7);
  else if(now<lowT)vT=clamp((1.15-P.fh)*3,-8,4);
  else if((auto||P.chase)&&!melee&&!gone(tgt)&&P.fh>4.2)vT=clamp((4-P.fh)*1.5,-7,0);
  // 앞에 있는 산·나무·지붕을 미리 넘음
  // 가는 쪽을 1.6초 앞까지 촘촘히 살펴, 닿기 전에 넘을 높이까지 올라감. 바로 앞일수록 급하게
  if(!dv&&P.fs===2){const mv=v>3||path.length,lo=me<0||now<lowT?1.1:mv?4:1.6,R_=M_.max(10,v*1.6);let up_=0,nd=g+(me<0?.9:lo);for(let i=0;i<=9;i++){const t=R_*i/9,X=P.x+s*t,Z=P.z+c*t,k=clear_(X,Z),y=g0(X,Z)+M_.max(k?k+1.4:0,lo),tm=M_.max(.12,t/M_.max(6,v));if(y>P.fa){const q=(y-P.fa)/tm*1.15;if(q>up_)up_=q}if(i<4&&y>nd)nd=y}if(up_>.6)vT=M_.max(vT,M_.min(34,up_));else if(vT<0&&P.fa+vT*.35<nd)vT=clamp((nd-P.fa)*3,-9,17)}
  if(P.fa-g>C-1.5&&vT>0)vT=clamp((C-(P.fa-g))*2.5,-6,vT);
  P.fv+=(vT-P.fv)*M_.min(1,dt*(dv?12:vT>P.fv&&vT>4?9:3.4));if(!dv)P.fa+=P.fv*dt;if(P.fa-g>C)P.fa=mix(P.fa,g+C,M_.min(1,dt*2));
  // 땅이 솟아오르면 그 위로
  {const lo=P.fs===2&&me>=0&&v>3?1.2:.02;if(P.fa<g+lo){P.fa=lo>1?M_.max(g+.35,P.fa+M_.min(g+lo-P.fa,dt*40)):g+lo;if(P.fv<0)P.fv=0}}P.fh=P.fa-g;
  if(P.fs===2&&me<0&&P.fh<(spotOK(P.x,P.z)?.5:4)){if(spotOK(P.x,P.z)){P.fv=M_.max(P.fv,-4);touch();return}sink_()}
  if(P.fs===3&&P.fh<.14&&LP&&M_.hypot(LP[0]-P.x,LP[1]-P.z)<1.2){touch();return}
  if(M_.abs(P.fh-sentH)>.25){sentH=P.fh;dirty=1}
  // 바람결
  if(P.sp>9&&P.fh>3&&Math.random()<dt*22*Q){const a=rnd(-3,3),b=rnd(-1,3.2);part(P.x+s*rnd(2,8)+c*a,P.fa+b,P.z+c*rnd(2,8)-s*a,-s*rnd(8,15),0,-c*rnd(8,15),rnd(.25,.5),rnd(.05,.1),0xe6f2ff,0,.2,1)}};
 // 낮게 떠서 싸울 때와 공성에서는 벽에 막힘
 const free=()=>P.fs>=2;/* 떠 있는 동안에는 비탈·벽·나무에 막히지 않음 */
 {const s0=slide;slide=(o,dx,dz,r)=>{if(o!==P||!free())return s0(o,dx,dz,r);const L=XW.MW-18,x=o.x+dx,z=o.z+dz,X=clamp(x,-L,484),Z=clamp(z,-L,L);if((X!==x||Z!==z)&&now-edge>4){edge=now;log('더 나아갈 수 없는 하늘입니다.')}o.x=X;o.z=Z}}
 {const r0=rideStep;rideStep=(vx,vz,sp,dt,coast)=>{const f=free();if(!f)return r0(vx,vz,sp,dt,coast);P.rkT=9;P.rkO=0;r0(vx,vz,coast?sp:M_.min(sp*1.28,21),dt,coast);P.rkT=0}}
 {const r0=route;route=(x,z,s)=>{rt_=[x,z,s||2];if(P.mt&&CAN(P.mt)&&!P.dead&&!ban()&&!SGon()&&(air()?P.fh>3:0)&&x<490){path=[rt_];mWish=0;if(FT===null){FT=M_.max(8,M_.min(16,P.fh));auto_=1}P.stk=0;return}return r0(x,z,s)}}
 // 공중에서 '내리기'를 누르면 내려앉은 다음 내림. 그 밖의 까닭으로 내릴 때는 바로
 {const t0=mountToggle;mountToggle=()=>{if(P.mt&&air()&&!ban()){if(off_){off_=0;P.fs=2;LP=null;return}off_=1;path=[];sink_();return}return t0()}}
 // 공중에서 다른 탈것을 고르면 내려앉은 다음 갈아탐
 {const a0=mountAct;mountAct=(a,k)=>{if(a==='mset'&&P.fs>=2&&P.mt&&(S.mounts||[]).includes(+k)){S.mt=+k;mBtn();return true}return a0(a,k)}}
 {const o0=mountOff;mountOff=q=>{if(P.mt&&P.fs>1&&!P.dead&&!ban()&&P.fh>1){P.fall=P.fh;exH=0}if(P.mt)reset();return o0(q)}}
 {const m0=mountHit;mountHit=d=>{if(P.mt&&air()&&P.fh>1.5){if(d>st.hp*(.17+.05*MT[P.mt].r)){P.fv-=9;num(P.x,hgt(P.x,P.z)+2.6,P.z,'휘청','#ffb080',18);if(P.hs)P.hs.sq=.3}return}return m0(d)}}
 // 공중 회피: 내리지 않고 옆으로 미끄러짐
 const roll=f=>(...a)=>{if(!(P.mt&&air()&&P.fh>1.5)||P.dead||P.dgc>0||!P.m)return f(...a);const r=P.r,id=P.mt;P.mt=0;try{f(...a)}finally{P.mt=id}P.r=r;P.m.hit=null;P.m.lock=0;if(P.hs)P.hs.rlT={t:0,s:wrap(P.ra-r)>=0?1:-1}};dodge=roll(dodge);dodgeTo=roll(dodgeTo);

 /* ── 공중 전투 ── */
 const dive=dt=>{const d=dv,m=d.m;if(gone(m)){dv=null;sink_();return}d.t+=dt;const k=M_.min(1,d.t/d.T),e=k*k*(1.35-.35*k),a=M_.atan2(m.x-d.x,m.z-d.z),L=M_.hypot(m.x-d.x,m.z-d.z),R=M_.max(0,L-(m.boss?1.6+m.scale*.55:1.7)),x=d.x+M_.sin(a)*R*e,z=d.z+M_.cos(a)*R*e,y1=g0(x,z)+(m.fh||0)+1.05;P.x=x;P.z=z;P.r=wrap(P.r+wrap(a-P.r)*M_.min(1,dt*9));P.fa=M_.max(mix(d.y,y1,M_.pow(k,1.7)),g0(x,z)+.9);P.fv=k<1?-d.y0/d.T*1.6:0;P.sp=M_.max(P.sp,R/d.T);P.aimA=a;P.aimT=.5;
  if(k>=1){dv=null;lowT=-99;const sp_=spotOK(P.x,P.z);if(sp_)touch();else sink_();const hi=d.y0>6&&now-dvC>6;P.acd=0;swing(2);P.acd=.45;later(()=>{if(P.dead)return;SFX.boom(hi?1.1:.6);wave(m.x,m.z,hi?6:4,RC(),.45);wave(m.x,m.z,hi?8:5,0xffffff,.5);dust(m.x,m.z,2.4,16,0x9a8a70);shake=M_.max(shake,hi?.5:.25);if(hi){dvC=now;crack(m.x,m.z,3,RC());rocksUp(m.x,m.z,8);area(m.x,m.z,3.8,1.7+M_.min(1.3,d.y0*.04),{hv:1,dv:1});num(P.x,hgt(P.x,P.z)+3,P.z,'내리꽂기','#ffe0a0',22)}else deal(m,1.05,{dv:1})},.1)}};
 const goDive=m=>{if(dv||P.fs!==2&&P.fs!==3||P.fh<2.6)return false;P.fs=2;LP=null;auto_=0;FT=null;path=[];dest=null;dv={m,t:0,T:clamp(.30+P.fh/24,.42,1.5),x:P.x,z:P.z,y:P.fa,y0:P.fh};SFX.wind();SFX.swing(1.6);return true};G.dive=goDive;
 const tooHi=m=>P.fs>=2&&S.cls===0&&m&&!m.wall&&P.fh-(m.fh||0)>2.4;
 // 공중 싸움: 활과 술법은 뜬 채로 쏘고, 근접은 적에게 내리꽂은 다음 땅에서 이어 싸움
 const down_=m=>{if(dv||P.fs===3||P.fs===1)return;if(S.cls===0&&m&&!gone(m)&&tooHi(m)&&M_.hypot(m.x-P.x,m.z-P.z)<P.fh*.9+9&&goDive(m))return;path=[];auto_=0;sink_()};
 {const a0=attack;attack=()=>{if(dv)return false;if(P.fs&&S.cls===0){if(!gone(tgt))down_(tgt);return false}return a0()}}
 {const u0=useSkill;useSkill=i=>{if(dv)return false;if(!P.fs||S.cls!==0)return u0(i);const s=CLS[JB()].sk[i];if(s&&s[4]>=0){down_(gone(tgt)?near():tgt);return false}return u0(i)}}
 /* 땅의 적도 하늘을 노림: 근접 적은 창을 던지고, 우두머리는 기운을 쏘아 올림 */
 const antiAir=dt=>{if(P.fh<2.9||(aaT-=dt)>0)return;aaT=.45;if(now-(P.rfT||-9)>6&&!units.some(u=>u.agr&&!u.dead&&td(u)<20))return;let n=0;for(const u of units){if(n>1)break;if(u.dead||!u.agr||u.peer||u.ally||!u.o||u.stun>0||(u.rng||2)>5||(u.aaT||0)>now||M_.hypot(u.x-P.x,u.z-P.z)>30)continue;n++;u.aaT=now+rnd(2.6,3.8);strike(u.o,'sword',1.25,.1);const a=u.atk;later(()=>{if(u.dead||P.dead)return;SFX.arrow();shot(V(u.x,hgt(u.x,u.z)+1.6,u.z),()=>V(P.x,P.fa+1.5,P.z),0xffc890,{arrow:1,n:2,size:.2,sp:34},()=>{if(P.fs>=2)hurt(a*rnd(.6,.8))})},.28)}
  for(const b of BS){if(b.dead||b.raid||b.shield||!b.o||M_.hypot(b.x-P.x,b.z-P.z)>42||(b.aaT||0)>now||!(b.mine>0)&&td(b)>16)continue;b.aaT=now+rnd(2.2,3);const c=b.col||0xff6030,at=b.atk||st_();strike(b.o,'shoot',1);flare(b.x,hgt(b.x,b.z)+b.h*.8,b.z,3,c,.3);for(let i=0;i<2;i++)later(()=>{if(b.dead||P.dead)return;SFX.fire(1);shot(V(b.x,hgt(b.x,b.z)+b.h*.8,b.z),()=>V(P.x,P.fa+1.4,P.z),c,{r:.3,n:6,size:.55,sp:26},()=>{burst(P.x,P.fa+1.4,P.z,c,18,6,.35,.5);if(P.fs>=2)hurt(at*rnd(.55,.75))})},.35+i*.35)}};
 const st_=()=>M_.round((S.lv+10)*6);

 /* ── 몸짓: 날개 · 다리 · 기울기 ── */
 const legs={fl:[['fl1L','fl2L','fl3L'],['fl1R','fl2R','fl3R']],hl:[['hl1L','hl2L','hl3L'],['hl1R','hl2R','hl3R']]};
 const wings=(h,ph,am,op,dh,k)=>{if(!h.b.wgL)return;const dn=M_.sin(ph)+.22*M_.sin(2*ph+.6),d2=M_.sin(ph-.85);for(const[n,e]of[['L',1],['R',-1]]){const w=h.b['wg'+n],x=h.b['wh'+n],y1=e*(1-op)*1.05,y2=e*(1-op)*1.2,z1=e*(dh+am*dn),z2=e*(-dh*.35+am*.82*d2-am*.12);w.rotation.set(mix(w.rotation.x,am*.18*M_.cos(ph),k),mix(w.rotation.y,y1,k),mix(w.rotation.z,z1,k));x.rotation.set(0,mix(x.rotation.y,y2,k),mix(x.rotation.z,z2,k))}};
 {const a0=mAnim;mAnim=(h,sp,dt)=>{const ow=h.ow;if(!ow||!CAN(h.id))return a0(h,sp,dt);const me=ow===P,fh=me?P.fh:ow.fh||0,fs=me?P.fs:fh>.35?2:0,K=kindOf(h.id),up=fs>=2?1:0;h.fk=clamp((h.fk||0)+(up?dt*3.4:-dt*3.8),0,1);const k=h.fk*h.fk*(3-2*h.fk);
   if(k<=0&&fs!==1&&!(h.sq>0)){a0(h,sp,dt);h.bk=h.pp=0;return}
   const v=sp,fv=me?P.fv:((fh-(h.f0===undefined?fh:h.f0))/M_.max(dt,.001));h.f0=fh;h.fvs=(h.fvs||0)+(clamp(fv,-20,12)-(h.fvs||0))*M_.min(1,dt*6);
   a0(h,up?K==='bird'?M_.max(sp,4.6):K==='cat'?0:clamp(sp*.62,3,8):sp,dt);
   const g=h.g,ry=g.rotation.y,s=M_.sin(ry),c=M_.cos(ry),dr=wrap(ry-(h.fr===undefined?ry:h.fr));h.fr=ry;const bank=dt>0?clamp(-dr/dt*.19*M_.min(1,.25+v/12),-.66,.66):0;h.bk=(h.bk||0)+(bank*k-(h.bk||0))*M_.min(1,dt*3.6);
   const gl=h.fvs,want=k*clamp(M_.atan2(gl,M_.max(v,6))*.75+(v<2.5?.10:0)+(me&&P.fs===3&&fh<4?.22:0),-.85,.5);h.pp=(h.pp||0)+(want-(h.pp||0))*M_.min(1,dt*5);
   if(up)g.position.y=me?P.fa:g0(g.position.x,g.position.z)+fh;
   // 도약 준비: 몸을 낮췄다가 튀어 오름, 내려앉을 때는 무릎을 굽힘
   let cr=0;if(me&&P.fs===1){cr=sm_(0,.2,tk)*(1-sm_(.26,.36,tk));g.position.y-=.20*cr;h.pp=.12*sm_(.24,.36,tk)-.10*cr}if(h.sq>0){h.sq-=dt;const q=M_.sin(clamp(h.sq/.34,0,1)*PI);g.position.y-=.13*q}
   g.rotation.x=mix(g.rotation.x,-h.pp,M_.max(k,cr));g.rotation.z=mix(g.rotation.z,h.bk,k);if(h.rlT){const r=h.rlT;r.t+=dt;const q=clamp(r.t/.5,0,1);g.rotation.z+=-r.s*M_.sin(q*PI)*.75;if(q>=1)h.rlT=null}
   g.updateMatrixWorld(true);X_.set(c,0,-s);
   // 날갯짓: 오를 때와 머물 때는 크게, 빠르게 나아갈 때는 활짝 펴고 활공하다 가끔만
   const climb=clamp(gl/6,0,1),hov=1-clamp(v/7,0,1),dvg=clamp(-gl/14,0,1);h.gb=(h.gb||0)-dt;if(h.gb<-rnd(2.2,3.6))h.gb=1.25;const burst_=h.gb>0?.7:0,amp=mix(.045,.78,clamp(M_.max(climb,hov*.85,burst_),0,1))*(1-dvg),fq=mix(1.15,K==='bird'?1.75:1.95,M_.max(climb,hov*.7,burst_*.6));h.am=(h.am||0)+(amp-(h.am||0))*M_.min(1,dt*4);const p0=h.wp||0;h.wp=p0+dt*fq*PI*2;if(M_.floor((h.wp+PI*.4)/(PI*2))!==M_.floor((p0+PI*.4)/(PI*2))&&h.am>.3){if(me)smp('swh',{v:.16+.16*h.am,r:.55,gap:.2});if(fh<3)for(let i=0;i<4*Q;i++){const a=rnd(TAU);part(g.position.x+M_.cos(a),hgt(g.position.x,g.position.z)+.15,g.position.z+M_.sin(a),M_.cos(a)*4,.5,M_.sin(a)*4,.6,.5,0x9a8a70,0,1.4,3)}}
   if(cr||fs===1)wings(h,0,0,.9,mix(.1,.85,sm_(0,.24,tk)),.9*sm_(0,.15,tk));else if(K!=='drake')wings(h,h.wp,h.am*(K==='bird'?.92:1),mix(1,.42,dvg),mix(.16,.05,hov)+.42*dvg+M_.sin(now*1.7)*.02,k);
   if(K==='cat'){const pd=M_.sin(now*2.3),pe=M_.sin(now*2.3+1.4),r=dvg;for(const[i,l]of legs.fl.entries()){const w=i?pe:pd;turn(h.b[l[0]],X_,(-.62-.45*r+.12*w)*k);turn(h.b[l[1]],X_,(1.05-.75*r+.10*w)*k);turn(h.b[l[2]],X_,.45*k)}for(const[i,l]of legs.hl.entries()){const w=i?pd:pe;turn(h.b[l[0]],X_,(.72+.10*w)*k);turn(h.b[l[1]],X_,(-.30-.10*w)*k);turn(h.b[l[2]],X_,(.55)*k)}turn(h.b.t0,X_,(-.55-.2*dvg)*k);turn(h.b.neck,X_,(h.pp*.55-.05)*k);turn(h.b.head,X_,h.pp*.35*k)}
   else if(K==='drake'){// 구름을 밟으며 몸을 굽이침
    const w=now*3.1;turn(h.b.horse_032,U,M_.sin(w)*.09*k);turn(h.b.horse_02,U,M_.sin(w-1)*.12*k);turn(h.b.horse_03,U,M_.sin(w-1.8)*.10*k);turn(h.b.horse_02,X_,(h.pp*.4+.08)*k);if((h.cl=(h.cl||0)-dt)<0&&k>.3){h.cl=v>3?.05:.13;const f=h.hf[M_.floor(rnd(4))];if(f){f.updateWorldMatrix(true,false);A_.setFromMatrixPosition(f.matrixWorld);for(let i=0;i<2;i++)part(A_.x+rnd(-.15,.15),A_.y-.08,A_.z+rnd(-.15,.15),rnd(-.3,.3),rnd(-.35,.05),rnd(-.3,.3),rnd(.7,1.2),rnd(.4,.8),i?0xeaf6fb:0xb9dcea,0,1,3);if(Math.random()<.35)ringP(A_.x,A_.y-.1,A_.z,.6,0x9fe8ff,.3)}}}
   else turn(h.b.neck,X_,h.pp*.4*k);
   g.updateMatrixWorld(true)}}
 // 타는 사람도 함께 기움
 {const r0=ride;ride=(o,h,dt)=>{const k=h.ow?h.fk||0:0;if(k>0){o.g.rotation.order='YXZ';o.g.rotation.z=(h.g.rotation.z)*.8*k;o.g.rotation.x=-(h.pp||0)*.45*k;o.fz=1;o.g.updateMatrixWorld(true)}else if(o.fz){o.fz=0;o.g.rotation.x=o.g.rotation.z=0}r0(o,h,dt)}}
 {const c0=charAt;charAt=(o,x,z,r,sp,dt)=>{const q=c0(o,x,z,r,sp,dt);if(o===P.m&&P.fall>0)o.g.position.y+=P.fall;return q}}

 /* ── 풀과 작은 물건은 높이 날 때 그리지 않음 ── */
 {let hid=0;const w0=worldTick;worldTick=(dt,t)=>{w0(dt,t);const h=P.fh>20||hid&&P.fh>17?1:0;if(h!==hid||h){hid=h;if(WM.grass)WM.grass.visible=!h;if(typeof CLUT!=='undefined')for(const k in CLUT)if(CLUT[k]&&CLUT[k].isMesh)CLUT[k].visible=!h}}}

 /* ── 다른 접속자의 높이 ── */
 G.v=()=>(P.mt||0)+(P.mt&&P.fh>.1?M_.round(M_.min(.98,P.fh/50)*1000)/1000:0);
 {const m0=mountPeer;mountPeer=(o,v)=>{const f=typeof v==='number'&&isFinite(v)&&v>0?v-M_.floor(v):0,id=M_.floor(+v||0);o.fhT=CAN(id)&&f>.001?M_.min(CAP,f*50):0;return m0(o,v)}}
 {const p0=player;player=dt=>{p0(dt);if(!S||!started)return;if(!CAN(P.mt)&&!P.fs&&!P.fh&&!P.fall&&P.fd<.01)btns(0),P.fd=P.fpt=0;else tick_(dt);for(const o of peers.values())if(o.fhT!==undefined&&(o.fhT||o.fh))o.fh=o.fhT||o.fh>.05?(o.fh||0)+(o.fhT-(o.fh||0))*M_.min(1,dt*5):0}}
 {const n0=num;num=(x,y,z,t,c,s,k)=>n0(x,P.fh>1&&x===P.x&&z===P.z?y+P.fh:y,z,t,c,s,k)}

 /* ── 단추와 키: 오르기(R) · 내려가기(V). 지금 보이는 단추들 사이 빈자리를 찾아 엄지 가까이에 둠 ── */
 const st0=document.createElement('style');st0.textContent='#flu,#fld{position:absolute;width:52px;height:52px;padding:0;touch-action:none;z-index:6}#flu svg,#fld svg{width:30px;height:30px;display:block;margin:auto;fill:none;stroke:#ffe9bc;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px #000)}#flu kbd,#fld kbd{position:absolute;left:-6px;top:-5px;margin:0;padding:0 6px;font:800 13px/18px var(--go);color:#fff;background:#0c1119;border:0;border-radius:6px}@media(max-width:559px),(pointer:coarse){#flu kbd,#fld kbd{display:none}}#flu.dn,#fld.dn{box-shadow:0 0 0 2px #ffe2a0,0 0 16px #6fc8ff}#fla{position:absolute;pointer-events:none;font:800 13px/18px var(--go);color:#eaf6ff;text-align:center;text-shadow:0 1px 2px #000,0 0 4px #000;white-space:nowrap}';document.head.append(st0);
 const mkB=(id,l,k,d,key)=>{const b=document.createElement('button');b.id=id;b.className='orb';b.hidden=true;b.setAttribute('aria-label',l);b.innerHTML=`<kbd>${k}</kbd><svg viewBox="0 0 24 24">${d}</svg>`;const on=e=>{e.preventDefault();G[key]=1;b.classList.add('dn');try{b.setPointerCapture(e.pointerId)}catch{}},off=()=>{G[key]=0;b.classList.remove('dn')};b.addEventListener('pointerdown',on);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off);b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();G[key]=1;setTimeout(()=>G[key]=0,350)}});$('hud').append(b);return b};
 const bu=mkB('flu','날아오르기','R','<path d="M12 20V6M5.500 12.500L12 5l6.500 7.500"/><path d="M5 20c4-2 10-2 14 0" opacity=".55"/>','up'),bd=mkB('fld','내려가기','V','<path d="M12 4v14M5.500 11.500L12 19l6.500-7.500"/>','dn'),la=document.createElement('div');la.id='fla';la.hidden=true;$('hud').append(la);
 addEventListener('keydown',e=>{if(!started||sheet||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code==='KeyR')G.up=1;else if(e.code==='KeyV')G.dn=1});addEventListener('keyup',e=>{if(e.code==='KeyR')G.up=0;else if(e.code==='KeyV')G.dn=0});addEventListener('blur',()=>{G.up=G.dn=0});
 let bOn=0,plT=0,told=0,laS='';const place_=()=>{const H_=$('hud').getBoundingClientRect(),m=$('mnt');if(!m)return;const R0=[];for(const e of $('hud').querySelectorAll('button,#exp,#mini,#map0,#quest,#log,#stick,#joy,#bfs,.orb')){if(e===bu||e===bd||e.closest('[hidden]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)continue;const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.width>H_.width*.8&&r.height>H_.height*.5)continue;R0.push([r.left-H_.left,r.top-H_.top,r.right-H_.left,r.bottom-H_.top])}
   const w=H_.width<380?46:52,g=H_.width<380?1:5,mr=m.getBoundingClientRect(),mx=mr.width?mr.left-H_.left+mr.width/2:H_.width-36,my=mr.width?mr.top-H_.top+mr.height/2:H_.height-290,ok=(x,y)=>x>=4&&y>=60&&x+w<=H_.width-4&&y+w<=H_.height-22&&!R0.some(r=>x<r[2]+g&&x+w>r[0]-g&&y<r[3]+g&&y+w>r[1]-g);let b=null,bs=1e9;
   for(let x=H_.width-w-6;x>H_.width*.42;x-=6)for(let y=H_.height-w-24;y>60;y-=3)for(const[dx,dy]of[[0,-(w+7)],[w+7,0]]){if(!ok(x,y)||!ok(x+dx,y+dy))continue;const cx=x+w/2+dx/2,cy=y+w/2+dy/2,s=M_.hypot(cx-mx,cy-my)+(dx?14:0)+M_.max(0,H_.height*.45-cy)*.8+(cx<H_.width*.66&&cy>H_.height*.28&&cy<H_.height*.66&&H_.width<600?220:0);if(s<bs){bs=s;b=dx?[x+dx,y,x,y]:[x,y+dy,x,y]}}
   if(!b)b=[H_.width-w-6,H_.height*.4-w-7,H_.width-w-6,H_.height*.4];for(const[e,x,y]of[[bu,b[0],b[1]],[bd,b[2],b[3]]]){e.style.cssText=`left:${M_.round(x)}px!important;top:${M_.round(y)}px!important;right:auto!important;bottom:auto!important;width:${w}px!important;height:${w}px!important`}la.style.cssText=`left:${M_.round(M_.min(b[0],b[2])-6)}px;top:${M_.round(M_.min(b[1],b[3])-20)}px;width:${M_.round(M_.abs(b[0]-b[2])+w+12)}px`};G.place=place_;
 const btns=on=>{on=on&&!ban()?1:0;if(on!==bOn){bOn=on;bu.hidden=bd.hidden=!on;la.hidden=true;if(!on)G.up=G.dn=0;else{plT=0;if(!told){told=1;log('하늘을 날 수 있는 탈것입니다. 오르기 단추(R)를 누르실 때만 날아오르고, 내려가기 단추(V)로 내려앉습니다. 맞으면 바로 반격합니다.')}}}if(!on)return;if((plT-=.016)<=0){plT=1.2;place_()}const a=P.fs>=2&&P.fh>.6;if(la.hidden===a)la.hidden=!a;if(a){const t=M_.round(P.fh)+' m';if(t!==laS)la.textContent=laS=t}bd.style.opacity=P.fs?'':'.45'};
 addEventListener('resize',()=>{plT=0});

 /* ── 탈것 창 ── */
 {const v0=mountView;mountView=()=>{let h=v0();for(const d of MT)if(d&&d.fly)h=h.replace(`<small>${d.d}</small>`,`<small>${d.d}</small><small style="color:#8fd8ff">하늘을 날 수 있습니다</small>`);return h}}
 return G})();
