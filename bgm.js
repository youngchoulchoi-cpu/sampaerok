/* 상황별 전투 음악: 나라마다 30곡(b_나라_상황.mp3), 모두 90곡.
   나라 노래의 가락·화음을 뼈대로 새로 짠 연주곡이고, 노래 자체는 본성과 첫 화면에서만 나옴 */
const BGM={L:/*L*/{"k_f1":61.347438,"k_f2":57.74,"k_f3":53.661247,"k_f4":56.628798,"k_f5":58.120748,"k_f6":61.351633,"k_sn1":61.146485,"k_sn2":54.821338,"k_de1":61.02678,"k_de2":58.895692,"k_sw1":60.544898,"k_sw2":59.757234,"k_vo1":56.091134,"k_vo2":54.211746,"k_ka1":57.259705,"k_ka2":61.347438,"k_co1":53.661247,"k_co2":57.181134,"k_el1":62.950816,"k_el2":66.206893,"k_bo1":55.563583,"k_bo2":58.199433,"k_ra1":58.895692,"k_ra2":58.119184,"k_to1":55.743968,"k_to2":57.514535,"k_sg1":68.571429,"k_sg2":60.952381,"k_pv":57.155601,"k_cr":57.120181,"c_f1":58.181814,"c_f2":57.040998,"c_f3":61.844263,"c_f4":55.944036,"c_f5":58.181814,"c_f6":60.606054,"c_sn1":59.196599,"c_sn2":55.262381,"c_de1":60.287075,"c_de2":58.181814,"c_sw1":54.545442,"c_sw2":59.034535,"c_vo1":55.411247,"c_vo2":59.981247,"c_ka1":56.565646,"c_ka2":60.606054,"c_co1":61.844263,"c_co2":56.487188,"c_el1":62.950816,"c_el2":66.206893,"c_bo1":54.888503,"c_bo2":59.504127,"c_ra1":58.181814,"c_ra2":55.475283,"c_to1":55.944036,"c_to2":56.818163,"c_sg1":68.571429,"c_sg2":60.952381,"c_pv":58.441542,"c_cr":56.426327,"j_f1":60.419569,"j_f2":59.234875,"j_f3":57.084603,"j_f4":58.095737,"j_f5":60.419569,"j_f6":55.944036,"j_sn1":54.643016,"j_sn2":59.516417,"j_de1":55.649592,"j_de2":60.419569,"j_sw1":55.207937,"j_sw2":54.488685,"j_vo1":57.542449,"j_vo2":55.367302,"j_ka1":59.673651,"j_ka2":60.419569,"j_co1":57.084603,"j_co2":58.659773,"j_el1":62.950816,"j_el2":66.206893,"j_bo1":56.999592,"j_bo2":59.701474,"j_ra1":60.419569,"j_ra2":58.888458,"j_to1":58.095737,"j_to2":59.940045,"j_sg1":68.571429,"j_sg2":60.952381,"j_pv":58.635896,"j_cr":57.873152},cur:'',s:'',at:0,cand:'',ct:0,cr:0,el:0,seq:{},bad:{},on:1,
 G:{f:['f1','f2','f3','f4','f5','f6'],snow:['sn1','sn2'],desert:['de1','de2'],swamp:['sw1','sw2'],volc:['vo1','vo2'],karst:['ka1','ka2'],coast:['co1','co2'],elite:['el1','el2'],boss:['bo1','bo2'],raid1:['ra1'],raid2:['ra2'],tower:['to1'],tower2:['to2'],siege1:['sg1'],siege2:['sg2'],pvp:['pv'],crisis:['cr']},
 // 숫자가 클수록 먼저. 급한 상황은 기다리지 않고 바로 바뀜
 PRI:{pvp:9,raid2:8,raid1:8,siege2:8,siege1:8,tower2:8,tower:8,boss:6,crisis:5,elite:4}};
for(const k in BGM.L)TRK['b_'+k]=BGM.L[k];
{const T_=()=>performance.now()/1000;let lt=0,nT=0,agr=0,big=0;
 const count=t=>{if(t<nT)return;nT=t+.5;agr=0;big=0;for(const u of units)if(!u.dead&&u.agr&&Math.abs(u.x-P.x)<22&&Math.abs(u.z-P.z)<22){agr++;if(u.horn||u.big||u.elite||u.br)big=1}};
 // 지금 상황의 이름
 BGM.now=t=>{const dt=Math.min(1,t-lt);lt=t;count(t);
  if(PV.on)return'pvp';
  if(RD.on){const b=RD.b;return RD.rage||b&&!b.dead&&b.hp<b.mx*.45?'raid2':'raid1'}
  if(TW.on)return TW.f%10===0||TW.f>50||TW.st==='fight'&&TW.t<=20?'tower2':'tower';
  if(SG.on&&SG.inz)return SG.pn>=4?'siege2':'siege1';
  if(BS.some(b=>!b.dead&&(tgt===b||b.agr)&&Math.hypot(b.x-P.x,b.z-P.z)<30))BGM.bt=t+8;
  if(t<(BGM.bt||0))return'boss';
  // 체력이 바닥이면 위기, 적이 몰리면 난전. 한번 바뀌면 잠시 이어 감
  if(!P.dead&&heat>.4&&P.hp<st.hp*.28)BGM.cr+=dt;else BGM.cr=Math.max(0,BGM.cr-dt*2);if(BGM.cr>1.5)BGM.ce=t+24;if(t<(BGM.ce||0))return'crisis';
  if(typeof WAR!=='undefined'&&WAR.WF&&WAR.WF.on)return'elite';if(heat>.3&&(agr>=4||big&&agr>=2))BGM.el+=dt;else BGM.el=Math.max(0,BGM.el-dt);if(BGM.el>1.5){BGM.el=0;BGM.ee=t+40}if(t<(BGM.ee||0))return'elite';
  const w=bioW(P.x,P.z);if(w){let m=.5,k=-1;w.forEach((v,i)=>{if(v>m){m=v;k=i}});if(k>=0)return AMN[k]}return'f'};
 // 같은 묶음에서 돌아가며 고르되 방금 나온 곡은 피함
 const pick=(n,s)=>{const l=BGM.G[s].filter(x=>TRK[`b_${n}_${x}`]&&!(BGM.bad[`b_${n}_${x}`]>performance.now()));if(!l.length)return'';const k=n+s;if(BGM.seq[k]===undefined)BGM.seq[k]=Math.floor(Math.random()*l.length);return`b_${n}_${l[BGM.seq[k]++%l.length]}`};
 const s0=setMusic;setMusic=function(k){if(!started||!S||!BGM.on||k==='town'&&!(SG.on&&SG.inz)&&!RD.on&&!PV.on&&!TW.on){if(BGM.cur){BGM.cur='';BGM.s='';if(started&&S)OP.pl-=OP.pl%2}return s0(k)}
  const t=T_(),n=mNat(),s=BGM.now(t),p=BGM.PRI[s]||0,q=BGM.PRI[BGM.s]||0;if(s!==BGM.cand){BGM.cand=s;BGM.ct=t}
  const age=t-BGM.at,len=(TRK[BGM.cur]||60)*(p>=6?4:2)-1.2;
  if(!BGM.cur||BGM.n!==n||s!==BGM.s&&(p>q?t-BGM.ct>.8:q>=6?t-BGM.ct>1.5:t-BGM.ct>4&&age>14)||age>len&&BGM.G[s].length>1){const c=pick(n,s)||pick(n,'f');if(!c)return s0(k==='town'?'town':'hunt');if(c!==BGM.cur){BGM.cur=c;BGM.at=t}else BGM.at=t;BGM.s=s;BGM.n=n}
  mWant=BGM.cur};
 // 못 받은 곡은 잠시 빼고 다른 곡으로
 const t0=track;track=async k=>{try{return await t0(k)}catch(e){if(k[0]==='b'&&k[1]==='_'){BGM.bad[k]=performance.now()+6e4;if(BGM.cur===k)BGM.cur=''}throw e}}}
