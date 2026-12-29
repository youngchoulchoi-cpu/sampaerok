/* 여자 몸짓: 모델처럼 한 줄로 걷고, 가볍게 뻗어 달리고, 비스듬히 서서 겨눔. 공격할 때도 다리를 모아 길게 뻗음
   (move.js, fight.js, pose.js, lunge.js 다음에 읽힘. 판정과 이동 속도는 건드리지 않음) */
const GRACE={on:1};
if(typeof FIGHT!=='undefined'&&FIGHT.pose&&typeof MOVE!=='undefined'&&MOVE.K){const{F6,sm,cl,mix}=MOVE.K,{sin,cos,PI,min,max}=Math,I=FIGHT.IX,G=FIGHT.GRP,mk=FIGHT.mk,A=FIGHT.A,TAU_=PI*2;
 const put=(a,g,v)=>{const q=G[g];for(let i=0;i<q.length;i++)a[I[q[i]]]=v[i]},L3=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 const typ=o=>{const w=o.wp&&o.wp.parent,b=o.opt;return!w?'no':b.cls===1?'bo':b.cls===2&&WPK(o)?'st':(b.job||0)===3?'du':'sw'};
 /* ── 무기 든 팔: [걸을 때, 달릴 때] 손 자리, 팔꿈치, 무기 방향 ── 칼은 뒤로 길게 끌고, 쌍검은 날개처럼 */
 const TR={sw:[[.32,-.90,-.02],[.44,-.70,-.44],[.5,-.1,-1],[.6,.1,-1],[.30,-.58,-.76],[.34,-.16,-.93]],st:[[.44,-.66,.26],[.46,-.64,-.16],[.8,-.4,-.8],[.8,-.1,-1],[.05,.975,.21],[.20,.52,-.83]],bo:[[.40,-.80,.06],[.46,-.66,-.22],[.7,-.2,-1],[.7,.0,-1],[.06,.95,-.30],[.12,.52,-.84]]};TR.du=TR.sw;
 const FW=[[.17,-.93,.0],[.20,-.60,.10]];// 빈팔이 흔들리는 가운데
 const OUT=F6(FIGHT.KEY.length),FT_=[0,0,0,0];
 // 한 발: ph 0 = 앞에 딛는 순간. [옆, 앞뒤, 뒤꿈치, 높이]
 const step=(ph,f,A_,off,kr)=>{let z,u=0,l,x;if(ph<f){const s=ph/f;z=A_*(1-2*s);const w=s<.14?-.010*(1-s/.14):sm((s-.52)/.48)*.088,r=sm((s-.30)/.70)*.125;l=mix(w,r,kr);x=mix(.004,.016,kr)}
  else{const t=(ph-f)/(1-f),m=-2*A_*(1-f)/f*mix(.75,.45,kr),t2=t*t,t3=t2*t;z=-A_*(2*t3-3*t2+1)+m*(t3-2*t2+t)+A_*(3*t2-2*t3)+m*(t3-t2);const wu=.050*sin(PI*t)**1.2,ru=.36*sin(PI*t**.78)**1.35,wl=mix(.088,-.010,sm(t/.85)),rl=mix(.125,-.004,sm((t-.22)/.70))+.055*sin(PI*min(1,t/.62));u=mix(wu,ru,kr);l=mix(wl,rl,kr);x=mix(.004+.030*sin(PI*t),.016+.012*sin(PI*t),kr)}
  FT_[0]=x;FT_[1]=z+off;FT_[2]=l;FT_[3]=u};
 /* ── 걸음 ── 몸이 간 거리만큼만 다리가 나아가 발이 미끄러지지 않음 */
 const loco=(M,o,p,dt,full)=>{const v=M.s/(o.g.scale.x||1),kr=M.gk=(M.gk===undefined||M.gn!==1?sm((v-2.3)/1.7):M.gk+(sm((v-2.3)/1.7)-M.gk)*min(1,dt*7));M.gn=1;
  const Dw=cl(.42+.62*v,.55,1.42),Dr=1.45+.33*v,D=mix(Dw,Dr,kr),f=mix(.60,.31,kr),A_=D*f/2,off=mix(.005,-.045,kr);M.gf=((M.gf||0)+(o.rev?-1:1)*v*dt/D+1)%1;const ph=M.gf,th=ph*TAU_,c=cos(th-.12),s=sin(th),k=min(1,v/1.1),h2=cos(2*(th-TAU_*mix(.30,.15,kr)));
  step(ph,f,A_,off,kr);put(p,'fL',[FT_[0],FT_[1],FT_[2],mix(.10,.04,kr)]);p[I.uL]=FT_[3];step((ph+.5)%1,f,A_,off,kr);put(p,'fR',[FT_[0],FT_[1],FT_[2],mix(.10,.04,kr)]);p[I.uR]=FT_[3];p[I.kL]=p[I.kR]=-.10;
  put(p,'h',[mix(.026,.010,kr)*s*k,mix(.0,.035,kr),mix(.014-.008*h2,.040+.020*h2,kr)]);
  const hy=-mix(.15,.17,kr)*c*k,hr=mix(.100,.055,kr)*s*k;put(p,'hr',[hy,hr,mix(-.02,.10,kr)]);
  if(!full)return p;
  put(p,'c',[mix(.12,.20,kr)*c*k,-hr*.62,mix(-.02,.12,kr)]);put(p,'n',[0,0,mix(-.02,.03,kr)]);put(p,'sL',[-.03,-mix(.06,.10,kr)*c-.05]);put(p,'sR',[-.03,mix(.06,.10,kr)*c-.05]);
  const ty=typ(o),T_=TR[ty],free=(e,q)=>{// q: 앞으로 나온 정도 -1..1
    const b=L3(FW[0],FW[1],kr),z=mix(.30,.50,kr)*q*k,f0=max(0,q)*k;put(p,'a'+e,[b[0]-mix(.05,.16,kr)*f0,b[1]+mix(.03,.26,kr)*f0+mix(.02,.02,kr),b[2]+z-mix(.02,.06,kr)]);put(p,'e'+e,[mix(.35,.55,kr),mix(-.1,-.55,kr),-1]);put(p,'w'+e,[-.05,mix(-.95,-.15+.55*f0,kr),mix(.28+.3*q,.85,kr)]);if(e==='L'||ty==='bo')put(p,'nL',[-.95,-.05,-.12])},
   hold=(e,q)=>{const a=L3(T_[0],T_[1],kr);a[2]+=mix(.13,.05,kr)*q*k;a[1]+=.02*Math.abs(q);put(p,'a'+e,a);put(p,'e'+e,L3(T_[2],T_[3],kr));put(p,'w'+e,L3(T_[4],T_[5],kr))};
  const qL=-cos(th-.25),qR=-qL;if(ty==='no'){free('L',qL);free('R',qR)}else if(ty==='bo'){hold('L',qL);free('R',qR)}else if(ty==='du'){hold('L',qL);hold('R',qR)}else{hold('R',qR);free('L',qL)}
  p[I.cu]=ty==='du'?1:mix(.30,.55,kr);return p};
 // 달리면서 벨 때: 다리와 골반은 걸음 그대로, 상체는 공격 그대로
 const LG_=F6(FIGHT.KEY.length),LK=['h','fL','fR','k','u'].flatMap(g=>G[g]).map(k=>I[k]);
 FIGHT.legs=(M,o,p,dt)=>{if(!o.f||!GRACE.on||o.rev)return 0;loco(M,o,LG_,dt,0);for(const i of LK)p[i]=LG_[i];p[I.hy]=mix(LG_[I.hy],p[I.hy],.25);p[I.hr]=LG_[I.hr];p[I.hp]=LG_[I.hp];p[I.cp]+=.04;return 1};
 /* ── 겨눔 ── 옆으로 비껴 서서 무게를 뒷다리에 싣고 가슴을 엶 */
 const B0=FIGHT.G0.f,GD={sw:mk(B0,{}),du:mk(B0,{aL:[.42,-.74,-.10],eL:[.6,-.1,-1],wL:[.42,-.40,.80],cu:[1]}),st:mk(B0,{aR:[.46,-.52,.34],eR:[.9,-.7,-.5],wR:[.06,.985,.16]}),bo:mk(B0,{aL:[.42,-.62,.42],eL:[.7,-.6,-.7],wL:[-.04,.97,.22],aR:[.30,-.78,.06],eR:[.6,-.2,-1],wR:[-.1,-.8,.55],nL:[-.9,-.1,-.2],cu:[.3]}),no:mk(B0,{})};
 const guard=(M,o,dt)=>{const p=OUT,w=M.sw;p.set(GD[typ(o)]);p[I.hx]+=.004*sin(w*.7);p[I.hd]+=.003*sin(w*1.7);p[I.cr]-=.012*sin(w*.7);p[I.cp]+=.012*sin(w*1.7);p[I.aRy]+=.010*sin(w*1.7+.6);p[I.aLy]+=.012*sin(w*1.7+1);FIGHT.pose(M,o,p,1);M.fu=null;return 2};
 {const f0=MOVE.fight;MOVE.fight=(M,o,dt,ev)=>{const r=f0(M,o,dt,ev);if(!GRACE.on||!o.f||o.dead||M.free||M.doll||r)return r&&(M.gn=M.s>.3?M.gn:0),r;if(o.hit||o.bow>0||o.tw||o.mv&&(o.mv.h>.05)||o.lock>0||typeof o.hs==='object'&&o.hs){M.gn=0;return r}
  if(M.s>.22){const p=OUT;loco(M,o,p,dt,1);FIGHT.pose(M,o,p,1);M.fu=null;const t=p[I.cu]>.9?0:cl(1-p[I.cu]*1.15,0,.94);M.cop=(M.cop||0)+(t-(M.cop||0))*min(1,dt*10);M.coe=o.opt.cls===1?1:0;return 9}
  M.gn=0;if(o.fgT>.5||o.war&&o.opt.cls===0&&M.s<.12&&o.fgT>0)return guard(M,o,dt);return r}}
 /* ── 공격할 때의 하체 ── 무릎을 모아 한 줄로 길게 내딛고, 끝에서는 바로 일어서 골반 선을 살린 자세로 맺음 */
 if(typeof LUNGE!=='undefined'&&LUNGE.old)for(const n in A){if(!A[n].lg||!LUNGE.old[n])continue;const O=LUNGE.old[n].f;A[n].f=A[n].f.map((k,i,l)=>{if(i===l.length-1)return k;const a=k.a.slice(),old=O[i]&&O[i].a;a[I.hd]=a[I.hd]*.60+.004;for(const s of['L','R']){const z=a[I['f'+s+'z']];a[I['f'+s+'x']]=.010;a[I['f'+s+'z']]=z>0?z*.84:z*1.02;a[I['k'+s]]=-.16;if(z<0)a[I['f'+s+'l']]=max(a[I['f'+s+'l']],.050)}a[I.cp]-=.0;a[I.hx]*=.6;
   if(k.t>=.40&&old&&n[1]!=='3'){const e=sm((k.t-.34)/.22);for(const g of['h','hr','fL','fR','k','u'])for(const q of G[g])a[I[q]]=mix(a[I[q]],old[I[q]],e)}return{t:k.t,a}})}
 // 서 있을 때: 두 다리가 한 덩어리로 겹쳐 보이지 않게 조금 벌리고, 힘 뺀 다리의 무릎만 살짝 안으로
 if(typeof POSES!=='undefined'&&POSES.L){const F=POSES.L.f;for(const n in F){const d=F[n];if(d.gr)continue;d.gr=1;if(n==='side')continue;d.fL=d.fL.slice();d.fR=d.fR.slice();d.fL[0]+=.022;d.fR[0]+=.022;d.k=d.k.map(x=>x*.7);d.c=[d.c[0],d.c[1],d.c[2]*.35]}
  Object.assign(F.calm,{h:[-.040,-.01,.008],hr:[.06,-.105,-.02],c:[-.03,.070,-.02],n:[0,-.03,.02],fL:[.046,.105,.030,.20],fR:[.024,-.020,0,.20],k:[-.34,-.06]});Object.assign(F.calm2,{h:[.040,-.01,.008],hr:[-.05,.100,-.02],c:[.03,-.065,-.02],n:[0,.03,.02],fL:[.024,-.015,0,.20],fR:[.046,.100,.030,.20],k:[-.06,-.34]})}
 /* ── 가만히 서 있을 때 ── 한 손 허리, 팔짱, 머리 넘기기를 번갈아. 팔짱을 낄 때는 무기를 등에 멤 */
 if(typeof POSES!=='undefined'&&POSES.L){const F=POSES.L.f,C=POSES.CTX.field;C.f=['hip','fold','show','hair','hip','plant','toe'];C.t=[8,5];
  Object.assign(F.hip,{h:[-.066,-.01,.010],hr:[.16,-.170,-.02],c:[-.06,.120,-.04],n:[.04,-.075,.01],fL:[.018,.170,.046,.14],fR:[.016,-.035,0,.28],k:[-.52,-.06]});Object.assign(F.show,{h:[.064,-.01,.010],hr:[-.16,.165,-.02],c:[.06,-.115,-.04],n:[-.04,.070,.01],fL:[.016,-.030,0,.28],fR:[.016,.165,.046,.12],k:[-.06,-.50],wa:'back',fh:'hip'});
  F.fold={gr:1,h:[.046,-.01,.008],hr:[-.08,.110,.0],c:[.02,-.070,-.03],n:[.03,.05,.02],fL:[.022,-.025,0,.24],fR:[.044,.120,.030,.18],k:[-.06,-.38],wa:'rest',fh:'down'};
  POSES.FH.hipf={sp:'hip',e:[1,.12,-.30],f:[-.52,-.50,.62],n:[-.92,.05,-.38],cu:.34};for(const n in F)if(F[n].fh==='hip')F[n].fh='hipf';
  const FO=GRACE.FO={aL:[-.42,-.48,.46],eL:[.9,-.7,.2],wL:[-.80,.45,-.35],nL:[-.2,-.1,-.97],aR:[-.46,-.42,.30],eR:[.9,-.75,.3],wR:[-.9,.4,0],cu:[.30],sL:[.02,.05],sR:[.02,.05]},FC_=new Map();GRACE.fc=FC_;
  const X0=POSES.X;POSES.X=(o,n,ty)=>{if(n!=='fold'||!o.f)return X0?X0(o,n,ty):null;let r=FC_.get(ty);if(!r){const d=F.fold;r={n,a:mk(null,{h:d.h,hr:d.hr,c:d.c,n:d.n,fL:d.fL,fR:d.fR,k:d.k,...FO}),sp:[null,null],pl:[0,0],ty};FC_.set(ty,r)}return r};
  const fold=o=>{const Z=o&&o.f&&!o.dead&&o.mvm&&o.mvm.ps;return Z&&Z.on&&Z.B&&Z.B.n==='fold'&&Z.t>Z.T*.12},p0=player;player=dt=>{p0(dt);if(P.m&&fold(P.m))SHEATH(P.m,true);for(const o of peers.values())if(o.m&&fold(o.m))SHEATH(o.m,true)}}
 GRACE.loco=loco;GRACE.GD=GD}
