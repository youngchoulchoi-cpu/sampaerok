/* 상황에 맞춘 포즈와 표정: 서 있을 때 · 고르는 화면 · 캐릭터 창 · 상점 · 새 장비 · 승리 · 레벨업 · 쓰러짐 (move.js, fight.js 위에서 돌아감)
   여자는 화보 모델처럼 골반과 허리 선을 살리고 무릎을 모음. 남자는 어깨를 펴고 넓게 디뎌 듬직하게 */
const POSES={on:1};
if(typeof MOVE!=='undefined'&&MOVE.K&&typeof FIGHT!=='undefined'&&FIGHT.pose){const{F6,qcm,qv,qr,qm,spr,sm,cl,wr,mix,UA,HA}=MOVE.K,HD=5,{IX,GRP,mk,at,def}=FIGHT,{sin,cos,abs,min,max,PI,exp,hypot,atan2,random}=Math,NP=FIGHT.KEY.length;
 /* ── 무기 든 팔: 무기 종류마다 여러 가지 드는 법 ── (a 손 자리, e 팔꿈치, w 무기 방향) */
 const WA={sw:{rest:{a:[.26,-.88,.10],e:[.6,-.2,-1],w:[.32,-.72,.62]},sh:{a:[.34,-.34,.44],e:[1,-.7,-.2],w:[.30,.50,-.81]},plant:{a:[-.34,-.70,.52],e:[1,-.4,-.2],w:[0,-1,.07],pl:1},face:{a:[.16,-.10,.56],e:[.9,-.8,-.2],w:[.12,.97,.20]},point:{a:[.10,-.14,.94],e:[.9,-.8,-.2],w:[-.04,.16,.98]},back:{a:[.42,-.80,-.28],e:[.7,-.1,-.8],w:[.46,-.70,-.55]},up:{a:[.20,.92,.12],e:[1,.2,.1],w:[.05,.98,.10]}},
  st:{rest:{a:[.52,-.52,.36],e:[.8,-.8,-.5],w:[.05,.995,.05]},sh:{a:[.30,-.40,.46],e:[1,-.7,-.2],w:[.42,.62,-.66]},plant:{a:[-.20,-.44,.62],e:[1,-.5,-.2],w:[0,.995,.06]},face:{a:[.34,-.10,.58],e:[1,-.7,-.2],w:[.03,.99,.10]},point:{a:[.22,-.02,.92],e:[.9,-.7,-.2],w:[-.04,.66,.74]},back:{a:[.60,-.55,.0],e:[.7,-.4,-.8],w:[.10,.98,-.10]},up:{a:[.42,.74,.30],e:[1,.1,.1],w:[.02,.99,.05]}},
  bo:{rest:{a:[.50,-.78,.16],e:[.7,-.4,-.9],w:[.0,.985,.14]},sh:{a:[.62,-.30,.42],e:[.9,-.9,-.3],w:[.10,.97,-.16]},plant:{a:[.40,-.62,.46],e:[.8,-.7,-.5],w:[-.02,.99,.10]},face:{a:[.86,-.16,.30],e:[.7,-.9,-.4],w:[.10,.98,.10]},point:{a:[.16,.02,.95],e:[.7,-.9,-.1],w:[-.10,.98,.12]},back:{a:[.66,-.62,-.12],e:[.6,-.3,-1],w:[.12,.97,.10]},up:{a:[.50,.78,.22],e:[1,.1,.1],w:[.10,.98,.05]}},
  no:{rest:{a:[.20,-.95,.08],e:[.6,-.2,-1],w:[.0,-.97,.24]}}};
 // 쌍검의 왼손 칼
 const WL={rest:{a:[.28,-.86,.08],e:[.6,-.2,-1],w:[.36,-.72,.60]},sh:{a:[.28,-.86,.08],e:[.6,-.2,-1],w:[.40,-.70,.58]},plant:{a:[.42,-.80,-.20],e:[.7,-.1,-.8],w:[.50,-.62,-.60]},face:{a:[.30,-.66,.34],e:[.9,-.5,-.6],w:[.50,.20,-.84]},point:{a:[.46,-.20,-.10],e:[.4,-.6,-1],w:[.30,.62,.72]},back:{a:[.42,-.80,-.28],e:[.7,-.1,-.8],w:[.46,-.70,-.55]},up:{a:[.62,-.30,.20],e:[.7,-.6,-.7],w:[.75,-.45,.45]}};
 /* ── 빈손이 닿는 자리 ── (f 손가락 쪽, n 손바닥 쪽: 가슴 기준, 바깥이 +) */
 const FH={hip:{sp:'hip',e:[1,.05,-.75],f:[-.45,-.55,.70],n:[-.95,-.05,-.30],cu:.42},fist:{sp:'hip',e:[1,.15,-.35],f:[-.75,-.40,.35],n:[-.3,-.85,-.2],cu:1},hair:{sp:'hair',e:[1,.35,.25],f:[-.30,.55,-.78],n:[-.92,-.10,-.30],cu:.18},neck:{sp:'neck',e:[1,.30,.35],f:[-.72,.35,-.60],n:[-.60,-.10,-.78],cu:.25},chin:{sp:'chin',e:[.35,-1,.35],f:[-.45,.80,-.10],n:[-.35,-.15,-.92],cu:.62},heart:{sp:'heart',e:[.8,-.8,.1],f:[-.92,.30,-.05],n:[-.05,-.05,-1],cu:.18},belt:{sp:'belt',e:[1,-.1,-.35],f:[-.80,-.52,.0],n:[-.05,.05,-1],cu:.62},thigh:{sp:'thigh',e:[.9,-.1,-.7],f:[-.10,-.92,.38],n:[-.96,-.10,-.10],cu:.22},grip:{sp:'grip',e:[1,-.5,-.1],f:[-.86,-.20,.40],n:[-.10,-.92,-.10],cu:.72},
  down:{a:[.24,-.93,.10],e:[.6,-.2,-1],f:[-.05,-.97,.22],n:[-.96,-.05,-.2],cu:.40},back:{a:[.50,-.78,-.36],e:[.6,.1,-.9],f:[.42,-.62,-.55],n:[-.4,-.7,.5],cu:.15},open:{a:[.78,-.34,.38],e:[.6,-.9,-.5],f:[.78,.05,.58],n:[.05,.92,.35],cu:.18},fistup:{a:[.20,-.30,.62],e:[.8,-.9,.0],f:[-.10,.96,-.10],n:[-.2,-.1,-.95],cu:1},pump:{a:[.34,.86,.20],e:[1,.2,.1],f:[.02,.99,.05],n:[-.3,0,.9],cu:1},chestf:{a:[.0,-.30,.62],e:[.9,-.6,-.2],f:[-.70,.66,.05],n:[-.1,-.1,-.95],cu:1},touch:{a:[.02,-.52,.58],e:[.9,-.8,-.4],f:[-.72,.25,.62],n:[-.35,-.85,-.2],cu:.2},wave:{a:[.40,.30,.42],e:[.8,-.9,-.2],f:[.12,.95,.10],n:[-.1,0,.99],cu:.12}};
 /* ── 포즈 ── h 골반 자리(옆·앞·낮춤) hr 골반 돌림(돌기·기울기·숙임) c 가슴 n 고개, wa 무기 든 법, fh 빈손, sm 눈웃음 */
 const L_={f:{
   // 전장에 서 있을 때: 몸과 고개가 앞을 향하고 칼은 옆에 내림
   calm:{h:[-.034,-.01,.012],hr:[.04,-.085,.0],c:[-.03,.055,-.07],n:[.0,-.02,.05],fL:[.012,.120,.012,.12],fR:[.014,-.045,0,.26],k:[-.46,-.12],wa:'rest',fh:'down'},
   calm2:{h:[.030,-.01,.012],hr:[-.05,.075,.0],c:[.02,-.05,-.07],n:[.0,.02,.05],fL:[.016,-.030,0,.24],fR:[.010,.110,.010,.14],k:[-.12,-.44],wa:'rest',fh:'hip'},
   hip:{h:[-.048,-.02,.010],hr:[.16,-.135,-.02],c:[-.04,.10,-.15],n:[.0,-.06,-.03],fL:[.004,.135,.020,.16],fR:[.012,-.035,0,.26],k:[-.62,-.12],wa:'rest',fh:'hip'},
   hair:{h:[-.050,-.01,.008],hr:[.10,-.14,-.03],c:[.06,.13,-.20],n:[.06,-.13,-.02],fL:[.020,.085,.045,.05],fR:[.010,-.025,0,.30],k:[-.80,-.10],wa:'back',fh:'hair'},
   chin:{h:[.044,-.01,.012],hr:[-.18,.12,-.02],c:[-.08,-.09,-.10],n:[.10,.10,.05],fL:[.010,-.030,0,.26],fR:[-.004,.120,.030,.12],k:[-.12,-.66],wa:'rest',fh:'chin'},
   side:{h:[-.030,-.01,.010],hr:[.78,-.10,-.05],c:[.62,.08,-.17],n:[.10,-.05,-.03],fL:[.030,-.070,0,.74],fR:[-.035,.090,.045,-.62],k:[-.10,-.55],wa:'back',fh:'thigh'},
   walk:{h:[-.040,.02,.014],hr:[.24,-.115,-.02],c:[-.10,.09,-.14],n:[.04,-.04,-.06],fL:[-.022,.175,.006,.20],fR:[.006,-.075,.020,.16],k:[-.42,-.20],wa:'sh',fh:'down'},
   plant:{h:[-.036,-.03,.016],hr:[.08,-.10,.04],c:[-.03,.08,-.06],n:[.05,-.10,.02],fL:[.000,.110,.030,.10],fR:[.012,-.045,0,.28],k:[-.66,-.10],wa:'plant',fh:'grip'},
   toe:{h:[.046,.0,.010],hr:[-.12,.13,-.04],c:[.06,-.10,-.17],n:[-.04,.14,-.02],fL:[.008,.030,0,.14],fR:[.0,-.170,.085,.10],k:[-.10,-.40],wa:'rest',fh:'back'},
   soft:{h:[-.040,-.01,.010],hr:[.12,-.11,-.02],c:[-.02,.08,-.13],n:[.02,-.09,.0],fL:[.004,.110,.028,.10],fR:[.010,-.030,0,.24],k:[-.64,-.10],wa:'rest',fh:'heart'},
   face:{h:[-.040,-.01,.010],hr:[.12,-.11,-.02],c:[-.03,.07,-.11],n:[.03,-.13,.02],fL:[.004,.110,.028,.10],fR:[.010,-.030,0,.24],k:[-.64,-.10],wa:'rest',fh:'down'},
   ready:{h:[-.030,-.02,.040],hr:[-.40,-.09,.0],c:[-.50,.09,-.12],n:[.04,-.05,.02],fL:[.020,.190,0,.02],fR:[.030,-.120,.010,.62],k:[-.36,-.14],wa:'face',fh:'touch'},
   look:{h:[-.044,-.01,.012],hr:[.10,-.12,.0],c:[-.10,.07,.02],n:[-.16,-.05,.42],fL:[.004,.120,.024,.12],fR:[.012,-.030,0,.26],k:[-.62,-.10],wa:'point',fh:'touch'},
   show:{h:[-.050,.0,.008],hr:[.20,-.14,-.03],c:[.02,.12,-.19],n:[.02,-.08,-.07],fL:[-.010,.150,.022,.20],fR:[.010,-.045,0,.24],k:[-.56,-.12],wa:'sh',fh:'hip'},
   win:{h:[-.050,.0,.006],hr:[.10,-.14,-.04],c:[.02,.13,-.22],n:[.04,-.08,-.12],fL:[.010,.090,.060,.06],fR:[.010,-.020,0,.26],k:[-.70,-.10],wa:'up',fh:'hip'},
   win2:{h:[.048,.01,.008],hr:[-.16,.135,-.03],c:[-.02,-.11,-.18],n:[.02,.12,-.03],fL:[.008,.010,0,.20],fR:[-.004,-.150,.080,.10],k:[-.10,-.46],wa:'sh',fh:'wave'},
   lv:{h:[0,.0,.0],hr:[.0,-.03,-.05],c:[.0,.02,-.26],n:[.0,.0,-.26],fL:[.012,.040,.055,.08],fR:[.014,-.030,.050,.12],k:[-.40,-.36],wa:'up',fh:'open'}},
  m:{
   calm:{h:[-.012,-.01,.026],hr:[-.06,-.012,.02],c:[-.04,.010,-.02],n:[.0,0,.04],fL:[.105,.085,0,.26],fR:[.110,-.060,0,.40],k:[.10,.14],wa:'rest',fh:'down'},
   calm2:{h:[-.030,-.01,.020],hr:[.06,-.035,.0],c:[-.02,.03,-.05],n:[.0,.01,.04],fL:[.095,.090,0,.30],fR:[.090,-.045,0,.34],k:[.14,.10],wa:'sh',fh:'belt'},
   proud:{h:[0,-.01,.018],hr:[-.05,0,.0],c:[-.02,0,-.12],n:[.0,0,-.06],fL:[.100,.055,0,.28],fR:[.105,-.045,0,.34],k:[.12,.14],wa:'rest',fh:'belt'},
   sh:{h:[-.040,-.01,.020],hr:[.12,-.055,.0],c:[-.04,.05,-.10],n:[.03,.05,-.08],fL:[.095,.120,0,.34],fR:[.085,-.040,0,.32],k:[.14,.10],wa:'sh',fh:'fist'},
   plant:{h:[0,-.02,.030],hr:[.0,0,.02],c:[.0,0,-.02],n:[.0,0,.06],fL:[.115,.030,0,.34],fR:[.115,.000,0,.36],k:[.16,.16],wa:'plant',fh:'grip'},
   chin:{h:[.038,-.01,.020],hr:[-.10,.05,.0],c:[-.06,-.04,-.06],n:[.06,-.05,.02],fL:[.085,-.020,0,.30],fR:[.095,.100,0,.34],k:[.10,.14],wa:'rest',fh:'chin'},
   chestf:{h:[0,-.01,.030],hr:[-.22,0,.02],c:[-.20,0,-.09],n:[.03,0,-.03],fL:[.100,.130,0,.16],fR:[.110,-.110,0,.50],k:[.08,.14],wa:'back',fh:'chestf'},
   side:{h:[-.020,-.01,.016],hr:[.55,-.03,.0],c:[.44,.03,-.10],n:[.06,.0,-.05],fL:[.080,-.060,0,.72],fR:[.085,.080,0,-.26],k:[.10,.10],wa:'sh',fh:'fist'},
   low:{h:[.0,.05,.110],hr:[-.12,0,.10],c:[-.10,0,.20],n:[.02,0,-.02],fL:[.095,.290,0,.12],fR:[.105,-.170,.010,.52],k:[.06,.14],wa:'back',fh:'thigh'},
   neck:{h:[-.040,-.01,.016],hr:[.10,-.06,-.02],c:[.05,.06,-.14],n:[.05,-.12,-.04],fL:[.095,.110,0,.36],fR:[.085,-.030,0,.30],k:[.14,.10],wa:'rest',fh:'neck'},
   face:{h:[-.030,-.01,.018],hr:[.08,-.04,.0],c:[-.03,.03,-.09],n:[.03,.05,-.03],fL:[.095,.090,0,.32],fR:[.085,-.040,0,.32],k:[.14,.10],wa:'rest',fh:'belt'},
   ready:{h:[0,-.02,.090],hr:[-.40,0,.03],c:[-.46,0,.0],n:[.03,0,.0],fL:[.110,.260,0,.06],fR:[.130,-.210,.010,.62],k:[.06,.14],wa:'point',fh:'fistup'},
   look:{h:[-.030,-.01,.020],hr:[.06,-.04,.0],c:[-.10,.03,.04],n:[-.16,.0,.40],fL:[.095,.090,0,.32],fR:[.085,-.040,0,.32],k:[.14,.10],wa:'point',fh:'touch'},
   show:{h:[-.040,-.01,.018],hr:[.10,-.05,.0],c:[.0,.05,-.13],n:[.02,.03,-.10],fL:[.095,.120,0,.34],fR:[.085,-.040,0,.32],k:[.14,.10],wa:'sh',fh:'belt'},
   win:{h:[0,.0,.040],hr:[-.10,0,-.02],c:[-.05,.02,-.20],n:[.03,0,-.18],fL:[.115,.090,0,.26],fR:[.120,-.110,0,.44],k:[.12,.16],wa:'up',fh:'fist'},
   win2:{h:[0,-.02,.030],hr:[.0,0,.0],c:[.0,0,-.10],n:[.0,0,-.10],fL:[.115,.030,0,.34],fR:[.115,.000,0,.36],k:[.16,.16],wa:'plant',fh:'fist'},
   lv:{h:[0,.0,.060],hr:[-.06,0,.0],c:[-.04,0,-.20],n:[.0,0,-.20],fL:[.125,.060,0,.30],fR:[.125,-.060,0,.40],k:[.12,.14],wa:'back',fh:'pump'}}};
 for(const k in L_.m){const c=L_.m[k].c;if(c[2]<0)c[2]*=.35} // 남자는 가슴을 내밀지 않고 등을 곧게
 L_.m.soft=L_.m.sh;L_.m.hip=L_.m.proud;
 const CTX={field:{f:['calm','calm2','plant'],m:['calm','calm2','plant'],t:[14,10],sm:[.30,.08]},view:{f:['ready','hip','hair','walk','side','toe','plant','chin'],m:['ready','sh','proud','plant','low','side','chestf','neck'],t:[5.5,3],sm:[.75,.22]},soft:{f:['soft','hip','toe','walk'],m:['proud','sh','neck'],t:[8,4],sm:[.7,.2]},mk:{f:['face'],m:['face'],t:[9,1],sm:[0,0]},face:{f:['face','soft','face','toe'],m:['face','proud','chin'],t:[7,5],sm:[1,.5]},shop:{f:['chin','hip','soft'],m:['chin','proud'],t:[6,4],sm:[.7,.2]}},
  EVT={win:{f:['win','win2'],m:['win','win2'],t:1.9,sm:[1,.6]},lv:{f:['lv','show'],m:['lv','sh'],t:1.5,sm:[1,.45]},gear:{f:['look','show'],m:['look','show'],t:1.7,sm:[.8,.3]}};
 POSES.FH=FH;POSES.CTX=CTX;const PC=new Map(),typ=o=>{const w=o.wp&&o.wp.parent,b=o.opt,j=b.job||0;return!w?'no':b.cls===1?'bo':b.cls===2&&WPK(o)?'st':j===3?'du':'sw'},build=(o,n)=>{const x_=POSES.X&&POSES.X(o,n,typ(o));if(x_)return x_;const g=o.f?'f':'m',ty=typ(o),d=L_[g][n]||L_[g].proud||L_[g].hip,HK=o.f&&POSES.HP&&(d.fh==='hip'||d.fh==='hipf')?POSES.HP(o,n):null,k=g+n+ty+(HK?HK.id:'');let r=PC.get(k);if(r)return r;const W=WA[ty==='du'?'sw':ty],w=W[d.wa]||W.rest,ws=ty==='bo'?0:1,fs=1-ws,S_=['L','R'],h=HK?{...FH[d.fh],f:HK.f,n:HK.n,cu:HK.cu}:FH[d.fh],q={h:d.h,hr:d.hr,c:d.c,n:d.n,fL:d.fL,fR:d.fR,k:d.k,cu:[h.cu],sL:[0,0],sR:[0,0]};
   q['a'+S_[ws]]=w.a;q['e'+S_[ws]]=w.e;q['w'+S_[ws]]=w.w;const sp=[null,null],pl=[w.pl?1:0,w.pl?1:0];if(ty==='du'){const l=WL[d.wa]||WL.rest;q.aL=l.a;q.eL=l.e;q.wL=l.w;pl[0]=0}else{const a=h.sp==='grip'&&ty==='bo'?FH.hip:h;q['a'+S_[fs]]=a.a||[.3,-.6,.3];q['e'+S_[fs]]=a.e;if(fs)q.wR=a.f;else q.wL=a.f;q.nL=a.n;sp[fs]=a.sp||null;q.cu=[a.cu]}
   if(d.fh==='hair'||d.fh==='neck'||d.fh==='pump')q['s'+S_[fs]]=[.16,.0];r={n,a:mk(null,q),sp,pl,ty,hk:HK};PC.set(k,r);return r};
 /* ── 손이 닿는 자리 구하기 (가슴 기준으로 돌려줌) ── */
 const q0=F6(4),v0=F6(3),v1=F6(3),ic=(o,qC,x,y,z)=>{q0[0]=-qC[0];q0[1]=-qC[1];q0[2]=-qC[2];q0[3]=qC[3];qv(o,0,q0,0,x,y,z)};
 const spot=(M,f,B,e,out,qC,qH)=>{const X=M.X,W=M.W,s=e?-1:1,sh=UA[e]*3,n=B.sp[e],F=M.o.f,a=B.a,I=e?IX.aRx:IX.aLx;if(!n){out[0]=a[I]*s*f.arm;out[1]=a[I+1]*f.arm;out[2]=a[I+2]*f.arm;if(B.pl[e]){const t=M.o.wp&&(M.o.wp.userData.tk||M.o.wp.userData.tip),L=t?t.y:1.05;out[1]=max(-f.arm*.96,L+(B.x?.09:.02)-X[sh+1])}return}
  if(n==='grip'){const w=1-e,J=w?IX.aRx:IX.aLx,sw=w?-1:1,o2=UA[w]*3;v1[0]=a[J]*sw*f.arm;v1[1]=a[J+1]*f.arm;v1[2]=a[J+2]*f.arm;if(B.pl[w]){const t=M.o.wp&&(M.o.wp.userData.tk||M.o.wp.userData.tip),L=t?t.y:1.05;v1[1]=max(-f.arm*.96,L+.02-X[o2+1])}qv(v0,0,qC,0,v1[0],v1[1],v1[2]);const up=B.ty==='st'?-.16:.075;ic(out,qC,X[o2]+v0[0]-X[sh]+s*.015,X[o2+1]+v0[1]+up-X[sh+1],X[o2+2]+v0[2]-X[sh+2]+.01);return}
  let b=0,x=0,y=0,z=0,Q=qH;if(n==='hip'){const H=F?POSES.hipAt&&POSES.hipAt(M.o,e)||B.hk&&B.hk.p:null;x=s*(H?H[0]:F?.158:.205)+(!H&&B.x?s*(F?.014:.042):0);y=H?H[1]:F?.118:.075;z=H?H[2]:F?.030:-.015}else if(n==='belt'){x=s*(F?.10:.125);y=.045;z=(F?.135:.165)+(B.x?.035:0)}else if(n==='thigh'){x=s*(F?.175:.17);y=F?-.17:-.12;z=F?.045:.13}else if(n==='heart'){b=9;Q=qC;x=s*.045;y=.075;z=F?.165:.185}else{b=HD*3;Q=null;if(n==='chin'){x=s*.080;y=-.150;z=F?.120:.135}else if(n==='hair'){x=s*.115;y=.045;z=-.015}else{x=s*(F?.095:.105);y=-.060;z=F?-.075:-.085}}
  if(Q)qv(v0,0,Q,0,x,y,z);else{const qN=FIGHT.qN_;qv(v0,0,qN,0,x,y,z)}ic(out,qC,X[b]+v0[0]-X[sh],X[b+1]+v0[1]-X[sh+1],X[b+2]+v0[2]-X[sh+2])};
 const PG=IX,hk=F6(3);
 FIGHT.hook=(M,f,e,a,p,qC,qH,qN)=>{const X=M.X,sh=UA[e]*3;if(M.xd>0){// 쓰러질 때 손이 땅속으로 들어가지 않게
    const y=X[sh+1]+a[1];if(y<.055)a[1]=.055-X[sh+1];return}const Z=M.ps;if(!Z||!Z.on)return;
  // 고개는 팔보다 늦게 계산되니, 가슴 위에 곧바로 세워 자리를 구함
  if(Z.B.sp[e]&&!/hip|belt|thigh|heart|grip/.test(Z.B.sp[e])){}FIGHT.qN_=qN;spot(M,f,Z.B,e,hk,qC,qH);const u=Z.uh[e],A=Z.A,k=e*3,arc=sin(PI*u)*Z.ar[e],s=e?-1:1;for(let j=0;j<3;j++)hk[j]=mix(A[k+j],hk[j],u);hk[0]+=s*arc;hk[2]+=arc*.7;for(let j=0;j<3;j++)Z.now[k+j]=hk[j];qv(a,0,qC,0,hk[0],hk[1],hk[2])};

 // 칼끝이 땅을 뚫지 않게 눕힘
 FIGHT.hookW=(M,o,e,v)=>{if(M.xd>0&&o.opt.cls){v[1]*=1-sm((M.xd-(o.f?.5:.9))/.5);return}if(o.opt.cls||!(M.xd>0||M.ps&&M.ps.on)||(e?0:o.opt.job!==3))return;const t=o.wp&&(o.wp.userData.tk||o.wp.userData.tip),L=t?t.y+.04:1.1,n=1/(hypot(v[0],v[1],v[2])||1),y=M.X[HA[e]*3+1];v[0]*=n;v[1]*=n;v[2]*=n;const lo=-max(0,y-.025)/L;if(v[1]<lo){let h=hypot(v[0],v[2]);if(h<1e-3){v[2]=1;h=1}const k=Math.sqrt(max(0,1-lo*lo))/h;v[0]*=k;v[2]*=k;v[1]=lo}};

 /* ── 포즈 이어 바꾸기 ── */
 const DLY=F6(NP);for(const[g,d]of[['h',0],['hr',0],['c',.07],['n',.13],['sL',.1],['sR',.1],['aL',.11],['aR',.09],['eL',.11],['eR',.09],['wL',.16],['wR',.14],['nL',.16],['k',0],['u',0],['cu',.2]])for(const k of GRP[g])DLY[IX[k]]=d;
 const q5=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10),mkS=()=>({on:0,A0:F6(NP),cur:F6(NP),A:F6(6),now:F6(6),uh:F6(2),ar:F6(2),B:null,t:9,T:1.2,hold:0,i:0,ctx:'',ev:null,eq:[],vy:F6(2),vp:F6(2),q:0,wk:4,bl:0,last:''});
 const setP=(M,o,Z,n,T,first)=>{const B=build(o,n);Z.rv0=first||!Z.B?null:Z.rvn||null;if(first){Z.cur.set(B.a);Z.A0.set(B.a);Z.first=1}else{Z.A0.set(Z.cur);Z.A.set(Z.now)}Z.B=B;Z.t=first?99:0;Z.T=T;Z.last=n;for(const e of[0,1])Z.ar[e]=B.sp[e]?.10:.05};
 const foe=()=>{for(const u of units)if(!u.dead&&u.agr&&abs(u.x-P.x)<16&&abs(u.z-P.z)<16)return 1;return 0};
 // 지금 상황: 이름, 보는 사람 쪽 각도, 얼마나 가까이
 const V={c:'',y:0,p:0,k:0},where=(M,o)=>{V.k=0;V.y=V.p=0;if(M.doll){const z=DR.z||1,y=DR.fy===undefined?.87+.55*(z-1)/1.8:DR.fy;V.c=z>1.55&&y>1.30?'face':'view';V.y=wr(-(DR.a||0));V.p=-(DR.p||0)*.55;V.k=1;return V.c}
  const g=o.g.position,s=o.g.scale.x||1,dx=cam.position.x-g.x,dz=cam.position.z-g.z,d=hypot(dx,dz);V.y=wr(atan2(dx,dz)-M.yaw);V.p=cl(-atan2(cam.position.y-g.y-1.58*s,max(.4,d)),-.35,.30);
  if(MK.on&&MK.tab==='s'&&(!started||o===P.m)){V.y=V.p=0;V.k=1;return V.c='mk'}if(!started){V.k=1;if(MK.on)V.c=MK.zf?'mk':'soft';else V.c=LB.m==='new'&&LB.st>=3?'soft':'view';return V.c}
  if(o===P.m){if(MK.on){V.k=1;return V.c=MK.zf?'mk':'soft'}V.k=cl((6.5-d)/3.2,0,1);if(sheet==='shop')return V.c='shop';const f=typeof FC!=='undefined'&&dist<2.1;return V.c=f&&abs(V.y)<1.5?'face':'field'}V.k=cl((5-d)/3,0,1);return V.c='field'};
 const EV_=(o,k)=>{const Z=o&&o.mvm&&(o.mvm.ps||(o.mvm.ps=mkS()));if(Z){Z.ev=k;Z.evT=k==='gear'?2.5:5}};POSES.ev=EV_;POSES.L=L_;POSES.setP=(o,n)=>{const M=o.mvm,Z=M.ps||(M.ps=mkS());setP(M,o,Z,n,1.35,!Z.on);Z.on=1;Z.hold=99;Z.q=99;Z.ctx='';Z.fix=1};
 const tick_=(M,o,dt)=>{const Z=M.ps||(M.ps=mkS()),me=o===P.m,v=started&&!M.doll&&!(MK.on&&me);
  // 서 있은 시간과 싸우는 중인지
  const calm=M.s<.12&&!o.hit&&!(o.lock>0)&&!(o.bow>0)&&!M.fn&&!o.mv&&!o.tw;Z.q=calm?Z.q+dt:0;if(Z.evT>0&&(Z.evT-=dt)<=0)Z.ev=null;if((Z.ft=(Z.ft||0)-dt)<0){Z.ft=.4;Z.foe=v&&me?foe():0}
  const vc=typeof GL!=='undefined'&&GL.vc&&GL.vc.on,need=v?(o.fgT>.5&&!Z.ev?99:o.f?(auto&&!Z.ev&&me?1.6:.22):me?(auto&&!Z.ev?6:3.2):4.5):.12;let on=calm&&!Z.foe&&!vc&&Z.q>(Z.ev?.12:need)&&M.cd<(me?99:12);if(M.doll)on=1;
  const f=o.f?0:1;if(!on){Z.on=0;Z.et=0;M.vw=0;M.ey=M.ep=0;let s=0;if(v&&me&&M.s<.12&&!Z.foe&&!o.hit){where(M,o);s=V.k*(abs(V.y)<1.2?1:0)*[.5,.15][f]}M.smT=s;return 0}
  const c=where(M,o),C=CTX[c]||CTX.field,g=o.f?'f':'m',L=POSES.LS&&POSES.LS(o,c,typ(o))||C[g];
  if(Z.et>0&&(Z.et-=dt)<=0){Z.ei++;const E=EVT[Z.ek],l=E[g];if(Z.ei<l.length){setP(M,o,Z,l[Z.ei],.8);Z.et=E.t+.8}else{Z.et=0;Z.hold=0}}
  if(Z.ev){const E=EVT[Z.ev];Z.ek=Z.ev;Z.ei=Z.ev==='win'?random()*2|0:0;setP(M,o,Z,E[g][Z.ei],Z.on?.65:.6,!Z.on);Z.et=E.t;Z.ev=null;Z.on=1;Z.ctx=c}
  else if(!Z.on||!Z.B){Z.i=0;setP(M,o,Z,L[Z.i%L.length],1.2,1);Z.on=1;Z.hold=C.t[0]+random()*C.t[1];Z.ctx=c}
  else if(Z.B.ty!==typ(o)||Z.B.hk&&Z.B.hk!==POSES.HP(o,Z.B.n))setP(M,o,Z,Z.last,.7);
  else if(!Z.fix&&!(Z.et>0)&&(c!==Z.ctx||(Z.hold-=dt)<0)){if(c!==Z.ctx)Z.i=0;else Z.i++;Z.ctx=c;let n=L[Z.i%L.length];if(n===Z.last)n=L[++Z.i%L.length];setP(M,o,Z,n,1.35);Z.hold=C.t[0]+random()*C.t[1]}
  // 표정
  const sm_=Z.et>0?EVT[Z.ek].sm[f]:C.sm[f]*(v?mix(.35,1,V.k):1)*(abs(V.y)<1.6||M.doll?1:.3);M.smT=Z.et>0&&Z.last==='look'?.15:sm_;M.vw=1;
  if(c==='face'&&(Z.wk-=dt)<0){Z.wk=9+random()*9;Z.wv=.34}if(Z.wv>0){Z.wv-=dt;M.wk=(o.f?1:-1)*sin(PI*cl(Z.wv/.34,0,1))}else M.wk=0;
  /* 값 섞기 */
  const p=Z.cur,B=Z.B.a,A=Z.A0,T=Z.T;if(Z.t<9)Z.t+=dt;const u=Z.t/T;if(u<1.3)for(let i=0;i<NP;i++)p[i]=mix(A[i],B[i],q5((u-DLY[i])/(1-DLY[i])));else p.set(B);for(const e of[0,1])Z.uh[e]=q5((u-.1)/.9);
  // 발은 한 발씩 딱 떼어 옮김
  for(const[k,t]of[['fL',.12],['fR',.46]]){const i=IX[k+'x'],s=u>t?B:A;p[i]=s[i];p[i+1]=s[i+1];p[i+3]=mix(A[i+3],B[i+3],sm((u-t+.06)*T/.42))}
  // 살아 있는 느낌: 아주 느린 무게 흐름
  const w=M.sw,O=Z.out||(Z.out=F6(NP));O.set(p);O[IX.hx]+=.0045*sin(w*.61);O[IX.hz]+=.004*sin(w*.47+1);O[IX.hr]+=.010*sin(w*.61+.4);O[IX.cr]-=.013*sin(w*.61);O[IX.cy]+=.018*sin(w*.37);O[IX.nr]+=.020*sin(w*.43+2);O[IX.np]+=.012*sin(w*.53);
  // 보는 사람 쪽으로: 눈 → 고개 → 어깨
  let y=V.y,a=abs(y);y=a>2.5?0:cl(y,-1.55,1.55)*(a>2.1?(2.5-a)/.4:1);const lk=Z.last==='look'?.0:1,k=V.k*lk;spr(Z.vy,0,y*k,4.6,dt);spr(Z.vp,0,V.p*k,4.6,dt);const vy=Z.vy[0],cy=cl(vy*.34,-.45,.45),hr0=O[IX.cy];O[IX.cy]+=cy;O[IX.hy]+=cy*.30;O[IX.ny]=cl(O[IX.ny]+vy*.80,O[IX.cy]-1.0,O[IX.cy]+1.0);O[IX.np]=cl(O[IX.np]+Z.vp[0]*.7,-.5,.55);O[IX.nr]+=-vy*.05;if(c==='field'&&!(Z.et>0)){// 전장: 고개는 늘 가는 쪽 앞을 봄 (멀리 딴 데를 보지 않게)
   const q=IX.ny;O[q]=cl(O[q],-.10+vy*.5,.10+vy*.5);O[IX.np]=cl(O[IX.np],.0,.14);O[IX.nr]=cl(O[IX.nr],-.05,.05);M.vw=.1}
  M.ey=cl(vy-(O[IX.ny]-p[IX.ny]*(1-k))*1,-.45,.45)*k;M.ep=cl(-V.p*.35,-.2,.2)*k;
  const rv_=Z.rvn=Z.B.rv&&Z.rv0&&Z.t<Z.T*.42?Z.rv0:Z.B.rv||null;M.rvs=rv_;if(rv_&&o.slot)for(const e of[0,1]){const s=e===(o.opt.cls===1?0:1)?o.slot:o.opt.job===3?o.slot2:null;if(s){s.userData.rv=rv_[e];s.userData.rvf=1}}
  FIGHT.pose(M,o,O,1);M.fu=null;const du=Z.B.ty==='du',t=du||Z.B.ty==='no'?0:cl(1-O[IX.cu],0,.94);M.cop=(M.cop||0)+(t-(M.cop||0))*min(1,dt*8);M.coe=Z.B.ty==='bo'?1:0;const fi=du||Z.B.ty==='no'?0:cl((O[IX.cu]-.62)/.36,0,1);M.cf=(M.cf||0)+(fi-(M.cf||0))*min(1,dt*8);return 8};

 /* ── 쓰러짐 ── 여자: 젖혀졌다 두 무릎이 꺾이고 옆으로 무너짐. 남자: 한 발 물러나 한 무릎으로 버티다 옆으로 넘어감 */
 const LIE={h:[-.36,.02,.905],hr:[.10,1.42,.06],c:[.12,1.38,.10],n:[.10,1.62,.18],aR:[.05,.62,.62],eR:[.2,.2,1],wR:[.0,.62,.78],aL:[-.62,.02,.66],eL:[.2,.1,1],wL:[-.55,-.2,.8],nL:[-.9,0,-.3],fL:[.46,.04,.02,.0],fR:[-.36,.20,.02,.0],k:[0,0],cu:[.35],sL:[0,.1],sR:[.05,.1]};
 def('xf',1.75,[
  {t:0,h:[0,-.04,.05],hr:[-.05,0,-.06],c:[0,.04,-.26],n:[.05,.06,-.30],aL:[.62,-.35,.30],eL:[.7,-.5,-.6],aR:[.68,-.40,.18],eR:[.7,-.4,-.8],wR:[.45,-.10,.85],wL:[.4,-.5,.6],nL:[0,-.8,.4],cu:[.2],sL:[.08,-.08],sR:[.08,-.08],fL:[.02,.10,0,.1],fR:[.03,-.09,.02,.3],k:[-.3,-.2]},
  {t:.14,h:[-.01,-.07,.09],c:[.05,.06,-.20],n:[.10,.10,-.10]},
  {t:.46,h:[-.03,.02,.53],hr:[.05,.05,.10],c:[.10,.14,.16],n:[.12,.20,.40],aL:[.50,-.78,.18],aR:[.55,-.72,.12],wR:[.45,-.30,.80],fL:[.03,-.30,.15,.02],fR:[.03,-.36,.15,.05],k:[-.1,-.1]},
  {t:.64,h:[-.06,.02,.56],hr:[.05,.16,.06],c:[.10,.34,.10],n:[.12,.36,.34],aR:[.62,-.45,.40],wR:[.30,.10,.94]},
  {t:.98,...LIE,h:[-.34,.02,.90]},{t:1.10,...LIE,h:[-.355,.02,.875],c:[.12,1.30,.10],n:[.10,1.42,.10]},{t:1.26,...LIE},{t:1.75,...LIE}]);
 const LM=(k=>({...LIE,h:[-.40,.02,.725],fL:[.34,.05,.02,0],fR:[-.27,.16,.02,0],hr:[.05,1.44,.0],c:[-.05,1.36,.02],n:[-.02,1.64,.12],...k}))({});
 def('xm',2.0,[
  {t:0,h:[0,-.06,.05],hr:[-.10,0,.04],c:[-.05,0,.34],n:[0,0,.30],aL:[.30,-.45,.55],aR:[.45,-.55,.50],eR:[.9,-.5,-.4],wR:[.2,.2,.95],cu:[.7],fL:[.10,.12,0,.1],fR:[.11,-.12,.01,.5],k:[.05,.1],sL:[.05,.15],sR:[.05,.15]},
  {t:.13,h:[0,-.12,.08],c:[0,0,.40],n:[0,0,.44]},
  {t:.36,h:[0,-.14,.12],hr:[-.05,.0,.0],c:[.05,.03,.10],n:[.05,.0,.05],fR:[.11,-.34,.03,.5],aL:[.55,-.50,.20],wL:[.3,-.7,.5],nL:[-.4,-.6,.5]},
  {t:.70,h:[0,-.06,.385],hr:[-.04,0,.08],c:[.0,.03,.24],n:[0,.03,.30],fL:[.10,.20,0,.1],fR:[.07,-.42,.15,.1],aR:[-.10,-.62,.55],eR:[.9,-.2,-.2],wR:[.10,-.98,.15],aL:[.10,-.78,.45],wL:[0,-.6,.8],nL:[0,-.9,-.3]},
  {t:1.02,h:[-.03,-.06,.415],c:[.0,.12,.34],n:[.02,.10,.52]},
  {t:1.40,...LM,h:[-.38,.02,.725]},{t:1.50,...LM,h:[-.395,.02,.695],c:[-.05,1.27,.02],n:[-.02,1.42,.05]},{t:1.64,...LM},{t:2.0,...LM}]);
 const out=F6(NP),dead_=(M,o,dt)=>{const A=FIGHT.A[o.f?'xf':'xm'],K=o.f?A.f:A.m,t=M.xd=(M.xd||0)+max(dt,1e-4);at(K,min(t,A.T-.001),out);const fall=o.f?sm((t-.60)/.36):sm((t-1.0)/.38);if(t<=dt+1e-4){// 비탈: 눕는 자리의 땅 기울기에 몸을 맞춤
   const g=o.g.position,z=o.g.scale.x||1,c=cos(o.g.rotation.y),n=sin(o.g.rotation.y),h=x=>hgt(g.x+x*c*z,g.z-x*n*z),a=h(-.36),b=h(-.92);M.xs=[cl(atan2(b-a,.56*z),-.5,.5),cl((a-g.y)/z,-.3,.3)]}
  if(M.xs&&fall>0){out[IX.cr]-=M.xs[0]*fall;out[IX.nr]-=M.xs[0]*fall;out[IX.hr]-=M.xs[0]*fall*.8;out[IX.hd]-=M.xs[1]*fall/((M.l1+M.l2)*(o.f?1:1.18))}
  FIGHT.kd=0;FIGHT.fr=fall;FIGHT.pose(M,o,out,1);FIGHT.fr=0;M.fu=null;M.cop=(M.cop||0)+(.55-(M.cop||0))*min(1,dt*6);M.coe=o.opt.cls===1?1:0;M.smT=0;return 9};

 /* ── 연결 ── */
 {const f0=MOVE.fight;MOVE.fight=(M,o,dt,ev)=>{if(!POSES.on)return o.dead?0:f0(M,o,dt,ev);if(o.dead){if(M.ps)M.ps.on=0;M.fn=null;M.sm=0;return dead_(M,o,dt)}M.xd=0;M.rvs=null;if(M.fg!==8)M.cf=0;const r=M.doll?0:f0(M,o,dt,ev);let k=r;if(r){if(M.ps){M.ps.on=0;M.ps.q=0}M.vw=0;M.ey=M.ep=0;M.smT=0;M.wk=0}else k=tick_(M,o,dt);const s=M.smT||0;M.sm+=(s-M.sm)*min(1,dt*(s>M.sm?3.2:5));return k}}
 // 알림: 승리 · 레벨업 · 새 장비
 {const w=(n,f)=>{const g0=globalThis[n]};let lv=0,eqk='';
  if(typeof evWin==='function'){const e0=evWin;evWin=(...a)=>{const r=e0(...a);EV_(P.m,'win');return r}}if(typeof bossWin==='function'){const e0=bossWin;bossWin=(...a)=>{const r=e0(...a);EV_(P.m,'win');return r}}if(typeof pvEnd==='function'){const e0=pvEnd;pvEnd=(...a)=>{const r=e0(...a);if(a[0]===1)EV_(P.m,'win');return r}}
  if(typeof player==='function'){const p0=player;let t=0;player=dt=>{p0(dt);if(!S)return;const l=(S.rb||0)*1e5+S.lv;if(lv&&l>lv)EV_(P.m,'lv');lv=l;if((t-=dt)<0){t=.5;const k=JSON.stringify([S.eq.w,S.eq.a,S.eq.h,S.eq.c].map(i=>i?i.n+i.r:0));if(eqk&&k!==eqk){EV_(P.m,'gear');if(DL.o===P.m)EV_({mvm:DL.M},'gear')}eqk=k}}}}
 /* ── 캐릭터 창의 인물: 멈춘 그림 대신 살아 움직임 ── */
 const DL={M:null,o:null,t:0,q:new T.Quaternion()};POSES.dl=DL;
 if(typeof stand==='function'){const s0=stand,w0=globalThis.wpShow,b0=bodyTick,c0=typeof dollCape==='function'?dollCape:null;
  stand=m=>{if(!POSES.on||!MOVE.on||m!==P.m||!m.bones.toeL)return s0(m);const B=m.bones,l=[];for(const k in B)l.push([B[k],B[k].quaternion.clone()]);const hp=B.hips.position.clone(),sl=[m.slot,m.slot2].filter(Boolean).map(x=>[x,x.quaternion.clone()]),gp=m.g.position.y;
   let M=DL.M;if(!M||DL.o!==m||M.lk!==m.lk){M=DL.M=MOVE.mk(m);M.doll=1;M.cd=0;M.tt=1;DL.o=m}const n=performance.now(),dt=cl((n-DL.t)/1000,.001,.06),re=n-DL.t>900;DL.t=n;if(re&&M.ps){M.ps.on=0;M.cn=0;M.f[0].st=M.f[1].st=-1}
   for(const k in B)if(B[k].userData.q)B[k].quaternion.copy(B[k].userData.q);for(const[x]of sl)if(x.userData.q)x.quaternion.copy(x.userData.q);if(m.slot)m.slot.visible=true;const K=['hit','dead','hs','bow','bk','lock','mv','fgT','run','tw','cul'],sv=K.map(k=>m[k]),wl=m.wl,z=m.g.scale.x;for(const k of K)m[k]=0;m.hit=null;m.hs=null;m.mv=null;m.wl={};
   M.yaw=m.g.rotation.y;M.dy=0;M.s=0;M.free=false;M.x=M.z=0;MOVE.flat=1;const nw=now;let bad=0;try{MOVE.post(M,m,dt);GRIP.run(m);MOVE.face(M)}catch(e){bad=1;console.warn('자세',e)}finally{MOVE.flat=0;K.forEach((k,i)=>m[k]=sv[i]);m.wl=wl}
   if(bad){DL.M=null;for(const[b,q]of l)b.quaternion.copy(q);for(const[x,q]of sl)x.quaternion.copy(q);B.hips.position.copy(hp);return s0(m)}
   m.g.position.y=(m.f?-.040:.011)*z;m.g.updateMatrixWorld(true);DL.on=1;return()=>{for(const[b,q]of l)b.quaternion.copy(q);for(const[x,q]of sl)x.quaternion.copy(q);B.hips.position.copy(hp);m.g.position.y=gp;if(m.mvm)MOVE.face(m.mvm);DL.on=0;m.g.updateMatrixWorld(true)}};
  globalThis.wpShow=(o,r)=>DL.on?()=>{}:w0(o,r);
  // 망토도 가슴을 따라 기울어짐
  if(c0)dollCape=(m,b3)=>{const r=c0(m,b3),d=m.cloth.doll;if(!DL.on||!d)return r;const q=b3.getWorldQuaternion(new T.Quaternion());if(!d.q0)d.q0=q.clone();const n=new T.Vector3().setFromMatrixPosition(b3.matrixWorld),D=q.multiply(d.q0.clone().invert());r.M.makeRotationFromQuaternion(D).setPosition(n).multiply(new T.Matrix4().makeTranslation(-d.o.x,-d.o.y,-d.o.z));return r};
  // 기기가 느리면 인물 그리는 횟수를 스스로 줄임 (한 번 그리는 시간의 다섯 배는 쉼)
  let ft=0,cost=6;bodyTick=()=>{const n=performance.now();if(POSES.on&&MOVE.on&&n-ft>cl(cost*5,38,220)){ft=n;DR.d=1}const d=DR.d,r=b0();if(d)cost+=(performance.now()-n-cost)*.2;return r}}
}
